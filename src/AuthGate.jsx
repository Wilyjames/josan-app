// Écran d'accueil premium (verrou d'app). Demande UNE fois email + mot de passe par appareil.
// Fond : vidéo optionnelle (déposer /public/train.mp4) + superbe fond animé navy/or par défaut.
import React, { useState, useEffect, useRef } from "react";
import { supabase } from "./supabase.js";
import App from "./App.jsx";

const CSS = `
@keyframes josanGlow { 0%{transform:translate(-8%,-6%) scale(1)} 50%{transform:translate(8%,6%) scale(1.15)} 100%{transform:translate(-8%,-6%) scale(1)} }
@keyframes josanRails { 0%{background-position:0 0} 100%{background-position:-1400px 0} }
@keyframes josanUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
.jg-in{animation:josanUp .7s cubic-bezier(.2,.7,.2,1) both}
.jg-in2{animation:josanUp .7s .12s cubic-bezier(.2,.7,.2,1) both}
.jg-in3{animation:josanUp .7s .24s cubic-bezier(.2,.7,.2,1) both}
.jg-inp::placeholder{color:rgba(255,255,255,.5)}
.jg-inp:focus{outline:none;border-color:#B99A56;background:rgba(255,255,255,.14)}
.jg-btn:hover{filter:brightness(1.06)}
`;

export default function AuthGate() {
  const [session, setSession] = useState(undefined);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasVideo, setHasVideo] = useState(true);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined)
    return <div style={{ minHeight: "100vh", background: "#0C1826", display: "flex", alignItems: "center", justifyContent: "center", color: "#8894A2", fontFamily: "Inter, sans-serif" }}>Lädt …</div>;
  if (session) return <App />;

  const login = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw });
    setBusy(false);
    if (error) setErr("Zugang verweigert: " + error.message);
  };
  const toggleSound = () => {
    const v = videoRef.current; if (!v) return;
    v.muted = !v.muted; setMuted(v.muted);
    if (!v.muted) v.play().catch(() => {});
  };

  return (
    <div style={{ position: "relative", minHeight: "100vh", overflow: "hidden", background: "#0A1523", fontFamily: "Inter, system-ui, sans-serif" }}>
      <style>{CSS}</style>

      {/* Fond animé (toujours présent) */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 30% 30%, rgba(185,154,86,.20), transparent 45%), radial-gradient(circle at 75% 70%, rgba(49,89,138,.28), transparent 50%)", animation: "josanGlow 16s ease-in-out infinite" }} />
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(100deg, rgba(185,154,86,.06) 0 2px, transparent 2px 46px)", animation: "josanRails 9s linear infinite", opacity: .7 }} />

      {/* Vidéo optionnelle : déposer /public/train.mp4 */}
      {hasVideo && (
        <video ref={videoRef} autoPlay muted loop playsInline onError={() => setHasVideo(false)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: .45 }}>
          <source src="/train.mp4" type="video/mp4" />
        </video>
      )}

      {/* Voile pour la lisibilité */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,21,35,.55) 0%, rgba(10,21,35,.35) 40%, rgba(10,21,35,.82) 100%)" }} />

      {/* Contenu */}
      <div style={{ position: "relative", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", textAlign: "center" }}>
        <div className="jg-in" style={{ color: "#D4BC85", fontSize: 12.5, fontWeight: 900, letterSpacing: 4, marginBottom: 10 }}>JOSAN · BAHNBETRIEB</div>
        <h1 className="jg-in" style={{ margin: 0, lineHeight: .92, fontWeight: 900, letterSpacing: -2, color: "#fff", fontSize: "clamp(52px, 12vw, 92px)" }}>
          <span style={{ color: "#B99A56" }}>Josan</span> Cockpit
        </h1>
        <p className="jg-in2" style={{ color: "#C7D0DB", fontSize: "clamp(15px, 3.5vw, 19px)", fontWeight: 500, margin: "18px 0 4px", maxWidth: 480 }}>
          Willkommen zurück.
        </p>
        <p className="jg-in2" style={{ color: "#8A97A6", fontSize: "clamp(12.5px, 3vw, 14.5px)", fontWeight: 600, letterSpacing: .3, margin: "0 0 30px" }}>
          Planung · Sicherheit · Team — alles im Blick.
        </p>

        <form onSubmit={login} className="jg-in3" style={{ width: "100%", maxWidth: 380, background: "rgba(255,255,255,.07)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,.16)", borderRadius: 20, padding: 24, boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}>
          <input className="jg-inp" type="email" placeholder="E-Mail" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username"
            style={inp} />
          <input className="jg-inp" type="password" placeholder="Passwort" value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="current-password"
            style={inp} />
          {err && <div style={{ color: "#F1B0AB", background: "rgba(139,30,30,.35)", fontSize: 12.5, fontWeight: 600, padding: "9px 12px", borderRadius: 10, margin: "4px 0 10px" }}>{err}</div>}
          <button className="jg-btn" type="submit" disabled={busy}
            style={{ width: "100%", padding: 14, marginTop: 8, border: "none", borderRadius: 12, background: "linear-gradient(135deg,#D4BC85,#B99A56)", color: "#12253D", fontSize: 15.5, fontWeight: 900, cursor: "pointer", opacity: busy ? .6 : 1, boxShadow: "0 8px 24px rgba(185,154,86,.35)" }}>
            {busy ? "…" : "Freischalten"}
          </button>
          <div style={{ color: "#7E8B9C", fontSize: 12, marginTop: 14, lineHeight: 1.5 }}>
            Einmalig pro Gerät. Danach wie gewohnt mit <b style={{ color: "#AEB9C6" }}>Name &amp; PIN</b>.
          </div>
        </form>
      </div>

      {/* Bouton son (apparaît si une vidéo est présente) */}
      {hasVideo && (
        <button onClick={toggleSound} title="Ton" style={{ position: "fixed", bottom: 18, right: 18, width: 44, height: 44, borderRadius: 999, border: "1px solid rgba(255,255,255,.2)", background: "rgba(10,21,35,.6)", backdropFilter: "blur(8px)", color: "#fff", fontSize: 18, cursor: "pointer" }}>
          {muted ? "🔇" : "🔊"}
        </button>
      )}
    </div>
  );
}

const inp = {
  width: "100%", boxSizing: "border-box", padding: "13px 15px", margin: "6px 0",
  border: "1.5px solid rgba(255,255,255,.18)", borderRadius: 12, fontSize: 15,
  fontFamily: "inherit", background: "rgba(255,255,255,.09)", color: "#fff",
};
