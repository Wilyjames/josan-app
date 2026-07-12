// Verrou d'app : demande UNE fois par appareil un email + mot de passe (compte Supabase).
// Une fois déverrouillé, la session est mémorisée et l'app habituelle (Name + PIN) s'affiche.
import React, { useState, useEffect } from "react";
import { supabase } from "./supabase.js";
import App from "./App.jsx";

const inp = {
  width: "100%", boxSizing: "border-box", padding: "12px 14px", margin: "6px 0",
  border: "1.5px solid #E3E7ED", borderRadius: 10, fontSize: 15, fontFamily: "inherit",
};

export default function AuthGate() {
  const [session, setSession] = useState(undefined); // undefined = en cours, null = déconnecté
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined)
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#76828F", fontFamily: "Inter, sans-serif" }}>
        Lädt …
      </div>
    );

  if (session) return <App />;

  const login = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw });
    setBusy(false);
    if (error) setErr("Zugang verweigert: " + error.message);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0C1826", fontFamily: "Inter, sans-serif", padding: 16 }}>
      <form onSubmit={login} style={{ background: "#fff", padding: "32px 28px", borderRadius: 16, width: 350, maxWidth: "100%", boxShadow: "0 24px 70px rgba(0,0,0,.45)" }}>
        <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 1, color: "#B99A56" }}>JOSAN-BAHNBETRIEB</div>
        <h2 style={{ margin: "4px 0 4px", color: "#12253D", fontSize: 22 }}>App-Zugang</h2>
        <p style={{ margin: "0 0 18px", fontSize: 13, color: "#76828F" }}>
          Einmalig pro Gerät freischalten. Danach wie gewohnt mit <b>Name &amp; PIN</b>.
        </p>
        <input type="email" placeholder="E-Mail" value={email} onChange={(e) => setEmail(e.target.value)} required style={inp} autoComplete="username" />
        <input type="password" placeholder="Passwort" value={pw} onChange={(e) => setPw(e.target.value)} required style={inp} autoComplete="current-password" />
        {err && <div style={{ color: "#8B1E1E", fontSize: 13, margin: "8px 0", fontWeight: 600 }}>{err}</div>}
        <button type="submit" disabled={busy} style={{ width: "100%", padding: "13px", marginTop: 10, border: "none", borderRadius: 10, background: "#12253D", color: "#fff", fontSize: 15, fontWeight: 800, cursor: "pointer", opacity: busy ? 0.6 : 1 }}>
          {busy ? "…" : "Freischalten"}
        </button>
      </form>
    </div>
  );
}
