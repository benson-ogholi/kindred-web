/**
 * App links on www.kokohorcircle.com (Cloudflare Pages Function).
 *
 * Shared links — posts, referral invites, family invites, notes, … — are
 * answered by the Kokohor server: it serves the iOS association file and a
 * small landing page that opens the app (or the store). Cloudflare Pages
 * cannot proxy to another origin from _redirects, and vercel.json is not
 * used here, so this function forwards those paths; everything else is the
 * website as before.
 *
 * Keep the list in step with Kokohor/app.json (android.intentFilters) and
 * kindred-server/routes/kokohor/shareLinks.js (APP_LINK_PREFIXES).
 */
const UPSTREAM = "https://kindred-server.onrender.com";

const PREFIXES = [
  "/post",
  "/p",
  "/r",
  "/invite",
  "/referrals",
  "/family",
  "/notes",
  "/safety-net",
  "/calls",
  "/open",
];
const EXACT = new Set([
  "/.well-known/apple-app-site-association",
  "/apple-app-site-association",
]);

const isAppLink = (path) =>
  EXACT.has(path) ||
  PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  if (!isAppLink(url.pathname) || request.method !== "GET") {
    return context.next();
  }

  const headers = new Headers();
  for (const name of ["user-agent", "accept", "accept-language"]) {
    const v = request.headers.get(name);
    if (v) headers.set(name, v);
  }
  // The server matches app installs to referral-link clicks by the visitor's
  // network, so pass the real visitor address on.
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) {
    headers.set("x-forwarded-for", ip);
    headers.set("cf-connecting-ip", ip);
  }

  try {
    const upstream = await fetch(`${UPSTREAM}${url.pathname}${url.search}`, {
      headers,
      redirect: "manual",
    });
    const out = new Response(upstream.body, upstream);
    if (url.pathname.endsWith("apple-app-site-association")) {
      out.headers.set("content-type", "application/json");
    }
    return out;
  } catch {
    // Server unreachable (cold start): fall back to the website.
    return context.next();
  }
}
