import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * "Open in Kokohor" page for shared app links (/post/:id, /r/:code,
 * /invite/:code, /family/..., /notes, /safety-net, /calls, /open/...).
 *
 * With the app installed and the domain verified, Android / iOS open the
 * app directly and this page is never shown. Otherwise (a desktop browser,
 * an in-app browser that ignores app links, or no app yet) it tries the app
 * once and offers the store. The server can also answer these paths (see
 * functions/_middleware.js); this page is the fallback when it doesn't.
 */
const PACKAGE = "com.kokohor.app";
const PLAY_STORE = `https://play.google.com/store/apps/details?id=${PACKAGE}`;
const API = "https://kindred-server.onrender.com";

type PostPreview = {
  restricted: boolean;
  title?: string;
  body?: string;
  image?: string;
  author?: string;
  createdAt?: string;
};

function describe(path: string) {
  const head = path.split("/").filter(Boolean)[0] || "";
  if (head === "post" || head === "p")
    return { title: "A post on Kokohor", desc: "Open it in the Kokohor app to read it and join the conversation." };
  if (head === "r" || head === "invite")
    return { title: "You're invited to Kokohor", desc: "Join your family circle on Kokohor. Your invite is applied automatically when you open the app from this link." };
  if (head === "family" && path.includes("/join/"))
    return { title: "You're invited to a family", desc: "Open this in the Kokohor app to join. Don't have it yet? Install it, then tap this link again." };
  return { title: "Open in Kokohor", desc: "This link opens in the Kokohor app. Sign in there to view it." };
}

export default function OpenInApp() {
  const { pathname, search } = useLocation();
  const clean = `${pathname.replace(/^\/+/, "")}${search}`;
  const appUrl = `kokohor://${clean}`;
  const intentUrl = `intent://${clean}#Intent;scheme=kokohor;package=${PACKAGE};S.browser_fallback_url=${encodeURIComponent(PLAY_STORE)};end`;
  const { title, desc } = useMemo(() => describe(pathname), [pathname]);
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const isAndroid = /android/i.test(ua);
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  const parts = pathname.split("/").filter(Boolean);
  const postId = (parts[0] === "post" || parts[0] === "p") && parts[1] ? parts[1] : "";
  const [post, setPost] = useState<PostPreview | null>(null);
  const [postState, setPostState] = useState<"idle" | "loading" | "done" | "missing">(postId ? "loading" : "idle");

  // Public posts can be read right here; family-only posts stay private.
  useEffect(() => {
    if (!postId) return;
    let alive = true;
    setPostState("loading");
    fetch(`${API}/api/v1/share/post/${encodeURIComponent(postId)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        if (!alive) return;
        setPost(d?.preview || null);
        setPostState(d?.preview ? "done" : "missing");
      })
      .catch(() => alive && setPostState("missing"));
    return () => {
      alive = false;
    };
  }, [postId]);

  const showPost = !!post && !post.restricted;
  useEffect(() => {
    if (showPost) document.title = `${post!.title || `${post!.author || "Someone"} on Kokohor`} | Kokohor`;
  }, [showPost]);

  useEffect(() => {
    document.title = `${title} | Kokohor`;
    // Count referral link clicks the same way the server page does.
    const ref = new URLSearchParams(search).get("ref");
    const head = pathname.split("/").filter(Boolean);
    const code = head[0] === "r" || head[0] === "invite" ? head[1] : ref;
    if (code) {
      fetch(`${API}/api/v1/referrals/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, type: "open", platform: isAndroid ? "android" : isIOS ? "ios" : "web" }),
      }).catch(() => {});
    }
    // A shared post is shown here first so it can be read without the app;
    // other links still try to open the app straight away.
    if (postId) return;
    if (isAndroid) window.location.href = intentUrl;
    else if (isIOS) setTimeout(() => (window.location.href = appUrl), 50);
  }, [pathname, search]);

  const btn: React.CSSProperties = {
    display: "block",
    textAlign: "center",
    padding: 14,
    borderRadius: 999,
    textDecoration: "none",
    fontWeight: 700,
    marginTop: 10,
  };

  return (
    <div style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 16px" }}>
      <div style={{ background: "#fff", borderRadius: 28, padding: 28, maxWidth: 420, width: "100%", boxShadow: "0 8px 30px rgba(0,0,0,.08)", color: "#0f172a" }}>
        {postState === "loading" ? (
          <div aria-busy="true" style={{ marginBottom: 18 }}>
            {[60, 100, 90, 70].map((w, i) => (
              <div key={i} style={{ height: i === 0 ? 14 : 12, width: `${w}%`, background: "#eef0f3", borderRadius: 8, marginBottom: 10 }} />
            ))}
          </div>
        ) : showPost ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <div style={{ width: 38, height: 38, borderRadius: 19, background: "#FFC107", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                {(post!.author || "K").trim().charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700 }}>{post!.author || "Kokohor member"}</div>
                {post!.createdAt && (
                  <div style={{ color: "#64748b", fontSize: 13 }}>
                    {new Date(post!.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
                  </div>
                )}
              </div>
            </div>
            {post!.image && <img src={post!.image} alt="" style={{ width: "100%", borderRadius: 16, marginBottom: 14 }} />}
            {post!.title && <h1 style={{ fontSize: 20, margin: "0 0 8px", lineHeight: 1.3 }}>{post!.title}</h1>}
            {post!.body && (
              <p style={{ color: "#334155", lineHeight: 1.55, margin: "0 0 6px", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                {post!.body}
                {post!.body.length >= 280 ? "…" : ""}
              </p>
            )}
            <p style={{ color: "#64748b", fontSize: 14, margin: "10px 0 14px" }}>
              Open Kokohor to read the rest, react and join the conversation.
            </p>
          </>
        ) : (
          <>
            <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>{title}</h1>
            <p style={{ color: "#475569", lineHeight: 1.5, margin: "0 0 18px" }}>
              {post?.restricted
                ? "This post is shared within a family circle. Open it in the Kokohor app to view it."
                : postState === "missing"
                  ? "This post isn't available any more, or it was removed. You can still open Kokohor to see what's new."
                  : desc}
            </p>
          </>
        )}
        <a style={{ ...btn, background: "#FFC107", color: "#0f172a" }} href={isAndroid ? intentUrl : appUrl}>
          Open in Kokohor
        </a>
        <a style={{ ...btn, background: "#0f172a", color: "#fff" }} href={PLAY_STORE}>
          {isIOS ? "iPhone app coming soon" : "Get the app"}
        </a>
      </div>
    </div>
  );
}
