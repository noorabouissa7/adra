// أدرى — دالة الفحص بالذكاء الاصطناعي على Netlify.
// تستخدم Gemini (مجاني) إذا وُجد GEMINI_API_KEY، وإلا Claude إذا وُجد ANTHROPIC_API_KEY.
// ترد بالبث (streaming) لأن التحليل قد يتجاوز حد الـ10 ثواني للدوال العادية.
import P from '../../prompts.js';
const J = (o, s) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
const dec = new TextDecoder(), enc = new TextEncoder();
// يحوّل بث SSE من المزوّد إلى نص خام
const sse = (body, pick) => { let buf = ''; return body.pipeThrough(new TransformStream({ transform(chunk, ctl) {
  buf += dec.decode(chunk, { stream: true }); const lines = buf.split('\n'); buf = lines.pop();
  for (const l of lines) if (l.startsWith('data:')) { try { const t = pick(JSON.parse(l.slice(5))); if (t) ctl.enqueue(enc.encode(t)); } catch {} }
} })); };
// fetch بحد زمني لوصول الرد الأول فقط (البث بعدها يكمل عادي)
async function tfetch(url, opt, ms) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, { ...opt, signal: c.signal }); }
  catch (e) { return new Response(JSON.stringify({ error: c.signal.aborted ? 'timeout ' + ms + 'ms' : String(e && e.message || e) }), { status: c.signal.aborted ? 504 : 599 }); }
  finally { clearTimeout(t); }
}
const MODELS = () => [...new Set([process.env.ADRA_GEMINI_MODEL || 'gemini-3.5-flash', 'gemini-2.5-flash'])];
async function geminiTest(G) {
  const out = [];
  for (const model of MODELS()) {
    const r = await tfetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': G }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'قل: تمام' }] }], generationConfig: { maxOutputTokens: 20 } }) }, 4000);
    let t = ''; try { t = await r.text(); } catch (e) { t = String(e); }
    out.push({ model, status: r.status, reply: t.replace(/\s+/g, ' ').slice(0, 200) });
    if (r.ok) break;
  }
  return out;
}
export default async req => {
  try { return await handle(req); }
  catch (e) { return J({ error: 'crash', detail: String(e && (e.message || e)).slice(0, 200) }, 500); }
};
async function handle(req) {
  if (req.method === 'GET') {
    const G = process.env.GEMINI_API_KEY, test = new URL(req.url).searchParams.has('test');
    return J({ adra: 'check v4', gemini_key: !!G, gemini_key_start: G ? G.slice(0, 3) + '…' : null, anthropic_key: !!process.env.ANTHROPIC_API_KEY, test: G && test ? await geminiTest(G) : 'أضف ?test في آخر الرابط لتجربة Gemini' }, 200);
  }
  if (req.method !== 'POST') return J({ error: 'method' }, 405);
  let body; try { body = await req.json(); } catch { return J({ error: 'bad_request' }, 400); }
  const { task, args } = body || {};
  if (!['extract', 'analyze'].includes(task) || !args || typeof args !== 'object') return J({ error: 'bad_request' }, 400);
  const prompt = P[task](args), G = process.env.GEMINI_API_KEY, A = process.env.ANTHROPIC_API_KEY;
  let up;
  if (G) {
    for (const model of MODELS()) {
      up = await tfetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': G },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 16000, temperature: 0.2 } })
      }, 9000);
      if (![429, 500, 503, 504, 599, 404].includes(up.status)) break;
    }
  } else if (A) {
    const model = P.tier[task] === 'quick' ? (process.env.ADRA_MODEL_QUICK || 'claude-haiku-5-5') : (process.env.ADRA_MODEL || 'claude-sonnet-5-5');
    up = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': A, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: 6000, stream: true, messages: [{ role: 'user', content: prompt }] })
    });
  } else return J({ error: 'no_key' }, 501);
  if (up.status === 429) return J({ error: 'rate_limited' }, 429);
  if (!up.ok) return J({ error: 'upstream', status: up.status, detail: (await up.text()).slice(0, 300) }, 502);
  const pick = G ? e => (e.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('')
                 : e => e.type === 'content_block_delta' ? e.delta?.text : '';
  return new Response(sse(up.body, pick), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
export const config = { path: '/api/check' };
