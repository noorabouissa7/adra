// أدرى — تفريغ صوت المقطع إلى نص. يستقبل مقطعًا صوتيًا (WAV) مدته دقيقة تقريبًا من المتصفح.
// الأولوية لـ Groq (Whisper، مجاني ومتخصص في الصوت) إذا وُجد GROQ_API_KEY، ثم Gemini إذا وُجد GEMINI_API_KEY.
// إذا فشل مزوّد يُجرَّب الثاني. الرد نص خام ببث، حتى لا تنقطع الدالة عند حد الـ10 ثواني.
const J = (o, s) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
async function groq(audio, key) {
  const fd = new FormData();
  fd.append('file', audio, 'part.wav'); fd.append('language', 'ar'); fd.append('response_format', 'json'); fd.append('temperature', '0');
  fd.append('model', process.env.ADRA_STT_MODEL || 'whisper-large-v3');
  const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { authorization: 'Bearer ' + key }, body: fd });
  if (!r.ok) throw 'groq ' + r.status + ' ' + (await r.text()).slice(0, 120);
  const t = ((await r.json()).text || '').trim();
  if (!t) throw 'groq empty';
  return t;
}
async function gemini(audio, key) {
  const b64 = Buffer.from(await audio.arrayBuffer()).toString('base64');
  const models = [process.env.ADRA_GEMINI_STT_MODEL || process.env.ADRA_GEMINI_MODEL || 'gemini-3.5-flash', 'gemini-3.5-flash-lite'];
  let last = '';
  for (const model of [...new Set(models)]) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'هذا مقطع صوتي باللغة العربية (قد يكون باللهجة السعودية). اكتب الكلام المنطوق فيه حرفيًا كما قيل، بدون تلخيص أو تعليق أو ترجمة. أعد النص فقط.' }, { inlineData: { mimeType: 'audio/wav', data: b64 } }] }], generationConfig: { temperature: 0, maxOutputTokens: 4096 } })
    });
    if (!r.ok) { last = 'gemini ' + model + ' ' + r.status + ' ' + (await r.text()).slice(0, 100); if ([429, 500, 503, 404].includes(r.status)) continue; throw last; }
    const d = await r.json();
    const t = (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
    if (t) return t;
    last = 'gemini ' + model + ' empty ' + (d.candidates?.[0]?.finishReason || d.promptFeedback?.blockReason || 'NO_TEXT');
  }
  throw last;
}
// قراءة النص الظاهر في الصورة (منشور، لقطة شاشة، إنفوجرافيك)
const IMG_PROMPT = 'هذه صورة من محتوى رقمي (منشور أو لقطة شاشة أو إنفوجرافيك). اكتب كل النص المكتوب الظاهر فيها حرفيًا بالترتيب الطبيعي للقراءة، بدون تلخيص أو تعليق أو ترجمة. إذا ما فيها نص مكتوب، صف في جملة واحدة ما تعرضه الصورة. أعد النص فقط.';
async function groqImage(img, key) {
  const b64 = Buffer.from(await img.arrayBuffer()).toString('base64'), url = `data:${img.type || 'image/jpeg'};base64,${b64}`;
  let last = '';
  for (const model of [...new Set([process.env.ADRA_GROQ_VISION || 'meta-llama/llama-4-scout-17b-16e-instruct', 'meta-llama/llama-4-maverick-17b-128e-instruct'])]) {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({ model, temperature: 0, max_completion_tokens: 2048, messages: [{ role: 'user', content: [{ type: 'text', text: IMG_PROMPT }, { type: 'image_url', image_url: { url } }] }] }) });
    if (!r.ok) { last = 'groq ' + model + ' ' + r.status + ' ' + (await r.text()).slice(0, 100); if ([400, 404, 429, 500, 503].includes(r.status)) continue; throw last; }
    const t = ((await r.json()).choices?.[0]?.message?.content || '').trim();
    if (t) return t; last = 'groq ' + model + ' empty';
  }
  throw last;
}
async function geminiImage(img, key) {
  const b64 = Buffer.from(await img.arrayBuffer()).toString('base64');
  let last = '';
  for (const model of [...new Set([process.env.ADRA_GEMINI_MODEL || 'gemini-3.5-flash', 'gemini-3.5-flash-lite'])]) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: IMG_PROMPT }, { inlineData: { mimeType: img.type || 'image/jpeg', data: b64 } }] }], generationConfig: { temperature: 0, maxOutputTokens: 2048 } }) });
    if (!r.ok) { last = 'gemini ' + model + ' ' + r.status + ' ' + (await r.text()).slice(0, 100); if ([429, 500, 503, 404].includes(r.status)) continue; throw last; }
    const d = await r.json(), t = (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
    if (t) return t; last = 'gemini ' + model + ' empty';
  }
  throw last;
}
export default async req => {
  const Q = process.env.GROQ_API_KEY, G = process.env.GEMINI_API_KEY;
  // فحص سريع: افتح /api/transcribe في المتصفح لتعرف النسخة والمفاتيح الموجودة
  if (req.method === 'GET') return J({ adra: 'transcribe v4 (صوت + صور)', groq_key: !!Q, gemini_key: !!G }, 200);
  if (req.method !== 'POST') return J({ error: 'method' }, 405);
  if (!Q && !G) return J({ error: 'no_key' }, 501);
  let audio, image; try { const f = await req.formData(); audio = f.get('audio'); image = f.get('image'); } catch { return J({ error: 'bad_request' }, 400); }
  const file = audio || image;
  if (!file || file.size > 5_500_000) return J({ error: 'bad_request' }, 400);
  const steps = image ? [[groqImage, Q], [geminiImage, G]] : [[groq, Q], [gemini, G]];
  const { readable, writable } = new TransformStream(); const w = writable.getWriter(), enc = new TextEncoder();
  (async () => {
    await w.write(enc.encode(' '));
    const errs = [];
    for (const [fn, key] of steps) {
      if (!key) continue;
      try { await w.write(enc.encode(await fn(file, key))); errs.length = 0; break; } catch (e) { errs.push(String(e)); }
    }
    if (errs.length) await w.write(enc.encode('\u0000ERR' + errs.join(' | ')));
    await w.close();
  })();
  return new Response(readable, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
export const config = { path: '/api/transcribe' };
