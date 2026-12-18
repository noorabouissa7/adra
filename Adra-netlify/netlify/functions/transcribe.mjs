// أدرى — تفريغ صوت المقطع إلى نص. يستقبل مقطعًا صوتيًا (WAV) مدته دقيقة تقريبًا من المتصفح.
// يستخدم Groq (whisper-large-v3) إذا وُجد GROQ_API_KEY، وإلا Gemini إذا وُجد GEMINI_API_KEY.
// الرد نص خام ببث، حتى لا تنقطع الدالة عند حد الـ10 ثواني.
const J = (o, s) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
async function groq(audio, key) {
  const fd = new FormData();
  fd.append('file', audio, 'part.wav'); fd.append('language', 'ar'); fd.append('response_format', 'json');
  fd.append('model', process.env.ADRA_STT_MODEL || 'whisper-large-v3');
  const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { authorization: 'Bearer ' + key }, body: fd });
  if (!r.ok) throw r.status; return (await r.json()).text || '';
}
async function gemini(audio, key) {
  const b64 = Buffer.from(await audio.arrayBuffer()).toString('base64');
  const model = process.env.ADRA_GEMINI_MODEL || 'gemini-3.5-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ inline_data: { mime_type: 'audio/wav', data: b64 } }, { text: 'فرّغ هذا المقطع الصوتي العربي كلمة بكلمة كما قيل، بدون تلخيص أو تعليق أو ترجمة. أعد النص فقط. إن لم يوجد كلام فأعد نصًا فارغًا.' }] }], generationConfig: { temperature: 0 } })
  });
  if (!r.ok) throw r.status; const d = await r.json();
  return (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
}
export default async req => {
  if (req.method !== 'POST') return J({ error: 'method' }, 405);
  const Q = process.env.GROQ_API_KEY, G = process.env.GEMINI_API_KEY;
  if (!Q && !G) return J({ error: 'no_key' }, 501);
  let audio; try { audio = (await req.formData()).get('audio'); } catch { return J({ error: 'bad_request' }, 400); }
  if (!audio || audio.size > 5_500_000) return J({ error: 'bad_request' }, 400);
  // نفتح الرد فورًا ثم نكتب النص عند جاهزيته
  const { readable, writable } = new TransformStream(); const w = writable.getWriter(), enc = new TextEncoder();
  (async () => {
    try { await w.write(enc.encode(' ')); await w.write(enc.encode(Q ? await groq(audio, Q) : await gemini(audio, G))); }
    catch (e) { await w.write(enc.encode('\u0000ERR' + e)); }
    await w.close();
  })();
  return new Response(readable, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
export const config = { path: '/api/transcribe' };
