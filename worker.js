// SinyalX – Cloudflare Worker (ücretsiz). Yahoo Finance ve Google Haberler isteklerini CORS izniyle ileten küçük aracı.
const IZIN = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com', 'news.google.com'];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': '*' };

export default {
  async fetch(req) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const hedef = new URL(req.url).searchParams.get('u');
    if (!hedef) return new Response('SinyalX worker çalışıyor', { headers: CORS });
    let u;
    try { u = new URL(hedef); } catch { return new Response('geçersiz adres', { status: 400, headers: CORS }); }
    if (u.protocol !== 'https:' || !IZIN.includes(u.hostname)) return new Response('izin yok', { status: 403, headers: CORS });
    const ttl = u.hostname === 'news.google.com' ? 300 : 60;
    const r = await fetch(u.toString(), {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': '*/*' },
      cf: { cacheTtl: ttl, cacheEverything: true }
    });
    return new Response(r.body, {
      status: r.status,
      headers: { ...CORS, 'Content-Type': r.headers.get('Content-Type') || 'text/plain', 'Cache-Control': 'public, max-age=' + ttl }
    });
  }
};
