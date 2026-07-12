// Écran d'accueil premium (verrou d'app). Demande UNE fois email + mot de passe par appareil.
// Fond : superbe dégradé animé navy/or (aucune vidéo, aucun poids).
import React, { useState, useEffect } from "react";
import { supabase } from "./supabase.js";
import App from "./App.jsx";

const LOGO_GOLD = "data:image/png;base64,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";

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
/* 100svh = plus petite hauteur visible (barre d'URL affichée) : plein écran mobile
   SANS débordement/scroll. 100vh en repli pour les vieux navigateurs. */
.jg-root{min-height:100vh;min-height:100svh}
.jg-wrap{min-height:100vh;min-height:100svh}
/* Vidéo de fond : couvre tout l'écran (desktop + mobile), sans son, en boucle. */
.jg-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
/* Onglets Disposition / Mitarbeiter (choix cosmetique — les droits viennent du compte) */
.jg-tabs{display:flex;gap:6px;margin-bottom:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:4px}
.jg-tab{flex:1;padding:10px 8px;border:none;border-radius:9px;background:transparent;color:#B9C4D2;font-weight:800;font-size:13.5px;cursor:pointer;font-family:inherit;transition:all .15s}
.jg-tab.on{background:linear-gradient(135deg,#D4BC85,#B99A56);color:#12253D;box-shadow:0 6px 16px rgba(185,154,86,.3)}
.jg-link{display:block;width:100%;background:none;border:none;color:#AEB9C6;font-size:12px;font-weight:700;text-decoration:underline;cursor:pointer;font-family:inherit;margin-top:12px}
.jg-link:hover{color:#fff}
`;

export default function AuthGate() {
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(undefined);   // undefined = en cours, null = aucun, objet = trouvé
  const [mode, setMode] = useState("mitarbeiter");       // onglet choisi Disposition / Mitarbeiter
  const [activeMode, setActiveMode] = useState(null);    // onglet effectivement utilisé pour SE connecter (null = session déjà ouverte)
  const [recovery, setRecovery] = useState(false);       // arrivé via un lien « mot de passe oublié »
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [np, setNp] = useState("");                      // nouveau mot de passe (mode recovery)
  const [showPw, setShowPw] = useState(false);           // afficher / masquer le mot de passe
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // Lien d'invitation ou de réinitialisation → écran "définir mon mot de passe"
    const hash = window.location.hash || "";
    if (hash.includes("type=invite") || hash.includes("type=recovery")) setRecovery(true);
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Charge le profil (rôle) du compte connecté — SEULE source de vérité des droits
  useEffect(() => {
    if (!session) { setProfile(undefined); return; }
    let cancel = false;
    supabase.from("profiles").select("role,drole,mitarbeiter_id,email,aktiv").eq("id", session.user.id).maybeSingle()
      .then(({ data, error }) => { if (!cancel) setProfile(error ? null : (data || null)); });
    return () => { cancel = true; };
  }, [session]);

  const login = async (e) => {
    e.preventDefault();
    setErr(""); setInfo(""); setBusy(true);
    setActiveMode(mode); // onglet réellement utilisé pour cette connexion
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw });
    setBusy(false);
    if (error) setErr("E-Mail oder Passwort falsch.");
  };
  const signOut = async () => { setProfile(undefined); setRecovery(false); setActiveMode(null); await supabase.auth.signOut(); };
  const forgot = async () => {
    if (!email.trim()) { setErr("Bitte zuerst deine E-Mail eingeben."); return; }
    setErr(""); setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setBusy(false);
    if (error) setErr(error.message);
    else setInfo("Falls ein Konto existiert, wurde eine E-Mail zum Zurücksetzen gesendet.");
  };
  const setNewPassword = async (e) => {
    e.preventDefault();
    if (np.length < 6) { setErr("Passwort: mindestens 6 Zeichen."); return; }
    setErr(""); setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: np });
    if (error) { setBusy(false); setErr(error.message); return; }
    // Sortie propre de la session "recovery" : on nettoie l'URL, on déconnecte,
    // puis l'utilisateur se reconnecte normalement avec son nouveau mot de passe.
    setRecovery(false); setNp("");
    try { window.history.replaceState(null, "", window.location.pathname); } catch (_) {}
    await supabase.auth.signOut();
    setBusy(false);
    setInfo("Passwort gesetzt. Bitte melde dich jetzt mit deinem neuen Passwort an.");
  };

  const loadingScreen = (txt) => (
    <div style={{ minHeight: "100vh", background: "#0C1826", display: "flex", alignItems: "center", justifyContent: "center", color: "#8894A2", fontFamily: "Inter, sans-serif" }}>{txt}</div>
  );

  // 1) Session en cours de chargement
  if (session === undefined) return loadingScreen("Lädt …");

  // 2) Retour d'un lien « mot de passe oublié » → définir un nouveau mot de passe
  if (recovery && session) return (
    <div className="jg-root" style={{ position: "relative", overflow: "hidden", background: "#0A1523", fontFamily: "Inter, system-ui, sans-serif" }}>
      <style>{CSS}</style>
      <video className="jg-video" autoPlay muted loop playsInline poster="/rail-bg.jpg" aria-hidden="true"><source src="/rail-bg.mp4" type="video/mp4" /></video>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,16,28,.8) 0%, rgba(8,16,28,.72) 50%, rgba(8,16,28,.9) 100%)" }} />
      <div className="jg-wrap" style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "clamp(20px,4vh,40px) 20px", textAlign: "center" }}>
        <form onSubmit={setNewPassword} className="jg-in3" style={formStyle}>
          <div style={{ color: "#fff", fontWeight: 900, fontSize: 19, marginBottom: 10 }}>Neues Passwort</div>
          <div style={{ position: "relative" }}>
            <input className="jg-inp" type={showPw ? "text" : "password"} placeholder="Neues Passwort" value={np} onChange={(e) => setNp(e.target.value)} required autoComplete="new-password" style={{ ...inp, paddingRight: 46 }} />
            <button type="button" onClick={() => setShowPw((s) => !s)} title={showPw ? "Passwort verbergen" : "Passwort anzeigen"} style={eyeBtn}>{showPw ? "🙈" : "👁"}</button>
          </div>
          {err && <div style={errStyle}>{err}</div>}
          <button className="jg-btn" type="submit" disabled={busy} style={btnStyle(busy)}>{busy ? "…" : "Speichern"}</button>
          <button type="button" className="jg-link" onClick={signOut}>Abbrechen</button>
        </form>
      </div>
    </div>
  );

  // 3) Connecté → router selon le RÔLE DU COMPTE (profiles), jamais selon le bouton choisi
  if (session) {
    if (profile === undefined) return loadingScreen("Profil wird geladen …");
    if (!profile || profile.aktiv === false) return (
      <div style={{ minHeight: "100vh", background: "#0A1523", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, textAlign: "center", color: "#D8DFE9", fontFamily: "Inter, sans-serif" }}>
        <div style={{ fontSize: 44 }}>🔒</div>
        <div style={{ fontWeight: 800, fontSize: 18 }}>Konto noch nicht freigeschaltet</div>
        <div style={{ color: "#8A97A6", maxWidth: 340, fontSize: 14, lineHeight: 1.5 }}>Dieses Konto ist noch keiner Rolle zugeordnet. Bitte wende dich an die Disposition.</div>
        <button onClick={signOut} style={{ marginTop: 8, padding: "11px 22px", border: "1px solid rgba(255,255,255,.2)", borderRadius: 12, background: "rgba(255,255,255,.08)", color: "#fff", fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>Abmelden</button>
      </div>
    );
    // L'onglet utilisé POUR SE CONNECTER doit correspondre au rôle du compte.
    // (activeMode = null pour une session déjà ouverte / un rechargement → aucun blocage)
    if (activeMode && profile.role !== activeMode) {
      const gewaehlt = activeMode === "disposition" ? "Disposition" : "Mitarbeiter";
      const konto = profile.role === "disposition" ? "Disposition" : "Mitarbeiter";
      return (
        <div style={{ minHeight: "100vh", background: "#0A1523", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, textAlign: "center", color: "#D8DFE9", fontFamily: "Inter, sans-serif" }}>
          <div style={{ fontSize: 44 }}>🚫</div>
          <div style={{ fontWeight: 800, fontSize: 18 }}>Kein Zugriff auf „{gewaehlt}"</div>
          <div style={{ color: "#8A97A6", maxWidth: 360, fontSize: 14, lineHeight: 1.5 }}>
            Dieses Konto ({profile.email}) ist ein <b style={{ color: "#C7D0DB" }}>{konto}</b>-Zugang und hat keinen Zugriff auf den Bereich „{gewaehlt}". Bitte über „{konto}" anmelden.
          </div>
          <button onClick={() => { setMode(profile.role); signOut(); }} style={{ marginTop: 8, padding: "11px 22px", border: "none", borderRadius: 12, background: "linear-gradient(135deg,#D4BC85,#B99A56)", color: "#12253D", fontWeight: 900, cursor: "pointer", fontFamily: "inherit" }}>Zurück zur Anmeldung</button>
        </div>
      );
    }
    return <App account={profile} onSignOut={signOut} />;
  }

  return (
    <div className="jg-root" style={{ position: "relative", overflow: "hidden", background: "#0A1523", fontFamily: "Inter, system-ui, sans-serif" }}>
      <style>{CSS}</style>

      {/* Vidéo de fond (train sur voie ferrée) — muette, en boucle, autoplay ; poster affiché le temps du chargement */}
      <video className="jg-video" autoPlay muted loop playsInline poster="/rail-bg.jpg" aria-hidden="true">
        <source src="/rail-bg.mp4" type="video/mp4" />
      </video>

      {/* Fond animé navy/or (par-dessus la vidéo) */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 30% 30%, rgba(185,154,86,.20), transparent 45%), radial-gradient(circle at 75% 70%, rgba(49,89,138,.28), transparent 50%)", animation: "josanGlow 16s ease-in-out infinite" }} />
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(100deg, rgba(185,154,86,.06) 0 2px, transparent 2px 46px)", animation: "josanRails 9s linear infinite", opacity: .7 }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,16,28,.68) 0%, rgba(8,16,28,.5) 42%, rgba(8,16,28,.86) 100%)" }} />

      {/* Contenu */}
      <div className="jg-wrap" style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "clamp(20px, 4vh, 40px) 20px", textAlign: "center" }}>
        <img className="jg-in" src={LOGO_GOLD} alt="Josan-Bahnbetrieb" style={{ width: "min(250px, 62vw)", height: "auto", display: "block", margin: "0 auto 14px", filter: "drop-shadow(0 14px 24px rgba(0,0,0,.62)) drop-shadow(0 3px 6px rgba(0,0,0,.5))" }} />
        <h1 className="jg-in" style={{ margin: 0, lineHeight: .92, fontWeight: 900, letterSpacing: -2, color: "#fff", fontSize: "clamp(40px, 10.5vw, 84px)" }}>
          <span style={{ color: "#B99A56" }}>Josan</span> Cockpit
        </h1>
        <p className="jg-in2" style={{ color: "#C7D0DB", fontSize: "clamp(15px, 3.5vw, 19px)", fontWeight: 500, margin: "14px 0 3px", maxWidth: 480 }}>
          Willkommen zurück.
        </p>
        <p className="jg-in2" style={{ color: "#8A97A6", fontSize: "clamp(12.5px, 3vw, 14.5px)", fontWeight: 600, letterSpacing: .3, margin: "0 0 20px" }}>
          Planung · Sicherheit · Team — alles im Blick.
        </p>

        <form onSubmit={login} className="jg-in3" style={formStyle}>
          <div className="jg-tabs">
            <button type="button" className={"jg-tab" + (mode === "mitarbeiter" ? " on" : "")} onClick={() => { setMode("mitarbeiter"); setErr(""); }}>Mitarbeiter</button>
            <button type="button" className={"jg-tab" + (mode === "disposition" ? " on" : "")} onClick={() => { setMode("disposition"); setErr(""); }}>Disposition</button>
          </div>
          <input className="jg-inp" type="email" placeholder="E-Mail" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" style={inp} />
          <div style={{ position: "relative" }}>
            <input className="jg-inp" type={showPw ? "text" : "password"} placeholder="Passwort" value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="current-password" style={{ ...inp, paddingRight: 46 }} />
            <button type="button" onClick={() => setShowPw((s) => !s)} title={showPw ? "Passwort verbergen" : "Passwort anzeigen"} style={eyeBtn}>{showPw ? "🙈" : "👁"}</button>
          </div>
          {err && <div style={errStyle}>{err}</div>}
          {info && <div style={infoStyle}>{info}</div>}
          <button className="jg-btn" type="submit" disabled={busy} style={btnStyle(busy)}>
            {busy ? "…" : "Anmelden"}
          </button>
          <button type="button" className="jg-link" onClick={forgot}>Passwort vergessen?</button>
          <div style={{ color: "#7E8B9C", fontSize: 12, marginTop: 12, lineHeight: 1.5 }}>
            Anmeldung mit E-Mail und Passwort.
          </div>
        </form>
      </div>
    </div>
  );
}

const inp = {
  width: "100%", boxSizing: "border-box", padding: "13px 15px", margin: "6px 0",
  border: "1.5px solid rgba(255,255,255,.18)", borderRadius: 12, fontSize: 15,
  fontFamily: "inherit", background: "rgba(255,255,255,.09)", color: "#fff",
};

const eyeBtn = { position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 17, opacity: .75, padding: 4, lineHeight: 1 };
const formStyle = {
  width: "100%", maxWidth: 380, background: "rgba(255,255,255,.07)",
  backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
  border: "1px solid rgba(255,255,255,.16)", borderRadius: 20, padding: 24,
  boxShadow: "0 30px 80px rgba(0,0,0,.5)",
};
const errStyle = { color: "#F1B0AB", background: "rgba(139,30,30,.35)", fontSize: 12.5, fontWeight: 600, padding: "9px 12px", borderRadius: 10, margin: "4px 0 10px" };
const infoStyle = { color: "#B9E6C8", background: "rgba(30,110,60,.30)", fontSize: 12.5, fontWeight: 600, padding: "9px 12px", borderRadius: 10, margin: "4px 0 10px" };
const btnStyle = (busy) => ({ width: "100%", padding: 14, marginTop: 8, border: "none", borderRadius: 12, background: "linear-gradient(135deg,#D4BC85,#B99A56)", color: "#12253D", fontSize: 15.5, fontWeight: 900, cursor: "pointer", opacity: busy ? .6 : 1, boxShadow: "0 8px 24px rgba(185,154,86,.35)" });
