// ============================================================
//  ma:profil_ohne_akte_1223 (livrée AUS) — un Mitarbeiter dont le compte n'a pas de fiche.
//  Avant : l'onglet Profil ne montrait que « Profil nicht gefunden. » : ni conseil, ni mot de passe. Repris de l'audit 04-7
//  (branche m5/t41-p57b-1114, MaOhneAkte, jamais posé). La règle du mot de passe est celle de ProfilMaquette (10 caractères).
//  « Keine Akte gefunden » et non « keine Akte » : l'écran ne sait pas si la fiche manque ou si la lecture a échoué.
// ============================================================
import { useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { supabase } from "../../supabase.js";
import { passwortFehlerText } from "../../ma/profilHilfen.js";

export function ProfilOhneAkte({ toast, nurLesen = false, aendern = (password) => supabase.auth.updateUser({ password }) }) {
  const [p1, setP1] = useState(""); const [p2, setP2] = useState("");
  const [busy, setBusy] = useState(false); const [bad, setBad] = useState(""); const laeuft = useRef(false);
  const speichern = async () => {
    if (nurLesen || laeuft.current) return;
    if (p1.length < 10) { setBad("1"); toast(tt("Passwort: mindestens 10 Zeichen"), "warn"); return; }
    if (p1 !== p2) { setBad("2"); toast(tt("Passwörter stimmen nicht überein"), "warn"); return; }
    laeuft.current = true; setBusy(true);
    let error;
    try { ({ error } = await aendern(p1)); } catch (e) { error = e || {}; } finally { laeuft.current = false; setBusy(false); }
    if (error) { toast(tt(passwortFehlerText(error)), "warn"); return; }
    setP1(""); setP2(""); setBad(""); toast(tt("Passwort geändert"));
  };
  const feld = (nr, titel, wert, setzen) => (
    <label className="mx-fld">
      {tt(titel)}
      <input type="password" autoComplete="new-password" value={wert} aria-invalid={bad === nr ? "true" : undefined}
        onChange={(e) => { setzen(e.target.value); setBad(""); }} />
    </label>);
  return (
    <div className="mx-page mx-prof-page" data-testid="profil-ohne-akte">
      <div className="mx-none">{tt("Zu deinem Konto wurde keine Mitarbeiter-Akte gefunden. Bitte sag der Disposition Bescheid.")}</div>
      {!nurLesen && <section className="mx-card mx-pfs">
        <div className="mx-pfs-h"><span><h3>{tt("Passwort ändern")}</h3></span></div>
        <div className="mx-pfs-b">
          {feld("1", "Neues Passwort", p1, setP1)}
          {feld("2", "Wiederholen", p2, setP2)}
          <small className="mx-hint2">{tt("Mindestens 10 Zeichen. Ändert dein Login-Passwort.")}</small>
          <button className="mx-btn pri full" disabled={busy} onClick={speichern}>{busy ? "…" : tt("Passwort speichern")}</button>
        </div>
      </section>}
    </div>);
}
