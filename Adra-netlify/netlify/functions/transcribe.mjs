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
export default async req => {
  const Q = process.env.GROQ_API_KEY, G = process.env.GEMINI_API_KEY;
  // فحص سريع: افتح /api/transcribe في المتصفح لتعرف النسخة والمفاتيح الموجودة
  if (req.method === 'GET') return J({ adra: 'transcribe v3', groq_key: !!Q, gemini_key: !!G }, 200);
  if (req.method !== 'POST') return J({ error: 'method' }, 405);
  if (!Q && !G) return J({ error: 'no_key' }, 501);
  let audio; try { audio = (await req.formData()).get('audio'); } catch { return J({ error: 'bad_request' }, 400); }
  if (!audio || audio.size > 5_500_000) return J({ error: 'bad_request' }, 400);
  const { readable, writable } = new TransformStream(); const w = writable.getWriter(), enc = new TextEncoder();
  (async () => {
    await w.write(enc.encode(' '));
    const errs = [];
    for (const [fn, key] of [[groq, Q], [gemini, G]]) {
      if (!key) continue;
      try { await w.write(enc.encode(await fn(audio, key))); errs.length = 0; break; } catch (e) { errs.push(String(e)); }
    }
    if (errs.length) await w.write(enc.encode('\u0000ERR' + errs.join(' | ')));
    await w.close();
  })();
  return new Response(readable, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
export const config = { path: '/api/transcribe' };
