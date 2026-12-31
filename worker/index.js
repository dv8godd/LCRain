// Serves LCRain at dv8godd.com/lcrain/. GitHub Pages serves the same files, and there the page sends people here.
const BASE = '/lcrain';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // the app uses relative addresses, so it needs the slash at the end
    if (url.pathname === BASE || url.pathname === '/') { url.pathname = BASE + '/'; return Response.redirect(url.href, 301); }
    if (!url.pathname.startsWith(BASE + '/')) return new Response('Not found', { status: 404 });
    if (url.protocol === 'http:' && url.hostname === 'dv8godd.com') { url.protocol = 'https:'; return Response.redirect(url.href, 301); }

    url.pathname = url.pathname.slice(BASE.length);
    const res = await env.ASSETS.fetch(new Request(url, request));
    const h = new Headers(res.headers);
    h.set('X-Content-Type-Options', 'nosniff');
    if (url.hostname.endsWith('.workers.dev')) h.set('X-Robots-Tag', 'noindex');
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  },
};
