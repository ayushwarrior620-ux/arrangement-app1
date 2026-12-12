// Cloudflare Pages Function: POST /api/ai
// Needs: Workers AI binding "AI" and a secret "ACCESS_CODE".
export async function onRequestPost({ request, env }) {
  const say = (body, status = 200) => Response.json(body, { status });
  if (!env.ACCESS_CODE || request.headers.get('x-access-code') !== env.ACCESS_CODE)
    return say({ error: 'Wrong AI access code.' }, 401);
  let b;
  try { b = await request.json(); } catch { return say({ error: 'Bad request.' }, 400); }
  const system = String(b.system || ''), prompt = String(b.prompt || '');
  if (!prompt || system.length + prompt.length > 12000) return say({ error: 'Request is empty or too long.' }, 400);
  try {
    const r = await env.AI.run(env.AI_MODEL || '@cf/meta/llama-3.1-8b-instruct-fp8', {
      messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }],
      max_tokens: 600, temperature: 0.2
    });
    return say({ text: typeof r.response === 'string' ? r.response : JSON.stringify(r.response) });
  } catch {
    return say({ error: 'AI is unavailable or today’s free limit is used up.' }, 503);
  }
}
