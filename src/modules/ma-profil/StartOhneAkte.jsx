// ============================================================
//  ma:start_ohne_akte_1224 (livrée AUS) — ein Mitarbeiter meldet sich an, und sein Konto hat keine Akte.
//  Bisher : « Kein Mitarbeiter-Datensatz » und « Abmelden », sonst nichts. ma:profil_ohne_akte_1223 half hier nicht : ohne Akte
//  öffnet sich keine Seite, auch nicht das Profil. Der Satz selbst steht in App.jsx (er ist da, auch wenn dieses Stück nicht lädt).
//  Kein Recht mehr : die Anmeldung ändert ihr eigenes Passwort, sonst liest und schreibt dieser Schirm nichts.
//  Die Meldung steht im Schirm : die Hinweise der App (toasts) gibt es vor der Sitzung nicht.
// ============================================================
import { useState } from "react";
import { tt } from "../../i18n.js";
import { supabase } from "../../supabase.js";
import { usePasswortNeu } from "./passwortNeu.js";

export default function StartOhneAkte({ email = "", aendern = (password) => supabase.auth.updateUser({ password }) }) {
  const [meldung, setMeldung] = useState(null);
  const { feld, busy, speichern } = usePasswortNeu({ aendern, melden: (text, art = "ok") => setMeldung({ text, art }) });
  const zeile = (nr, titel) => (
    <label style={{ display: "grid", gap: "var(--sp-1)", fontSize: "var(--fs-md)" }}>
      {tt(titel)}
      <input className="inp" type="password" autoComplete="new-password" {...feld(nr)} />
    </label>);
  return (
    <form data-anker="mitarbeiter-sans-fiche.passwort" style={{ display: "grid", gap: "var(--sp-3)", width: "100%", maxWidth: 340, textAlign: "left" }}
      onSubmit={(e) => { e.preventDefault(); setMeldung(null); speichern(); }}>
      <b style={{ fontSize: "var(--fs-lg)" }}>{tt("Passwort ändern")}</b>
      {email ? <input type="email" autoComplete="username" value={email} readOnly hidden /> : null}
      {zeile("1", "Neues Passwort")}
      {zeile("2", "Wiederholen")}
      <small>{tt("Mindestens 10 Zeichen. Ändert dein Login-Passwort.")}</small>
      <button className="btn-prim" type="submit" disabled={busy}>{busy ? "…" : tt("Passwort speichern")}</button>
      <div role="status" aria-live="polite" style={{ minHeight: "1.5em", fontWeight: 600, ...(meldung && meldung.art === "warn" ? { color: "var(--st-gefahr)" } : null) }}>
        {meldung ? meldung.text : ""}</div>
    </form>);
}
