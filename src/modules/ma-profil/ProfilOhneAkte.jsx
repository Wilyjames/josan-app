// ============================================================
//  ma:profil_ohne_akte_1223 (livrée AUS) — un Mitarbeiter dont le compte n'a pas de fiche.
//  Avant : l'onglet Profil ne montrait que « Profil nicht gefunden. » : ni conseil, ni mot de passe. Repris de l'audit 04-7
//  (branche m5/t41-p57b-1114, MaOhneAkte, jamais posé). La règle du mot de passe est celle de ProfilMaquette (10 caractères).
//  « Keine Akte gefunden » et non « keine Akte » : l'écran ne sait pas si la fiche manque ou si la lecture a échoué.
// ============================================================
import { tt } from "../../i18n.js";
import { supabase } from "../../supabase.js";
import { usePasswortNeu } from "./passwortNeu.js";

export function ProfilOhneAkte({ toast, nurLesen = false, aendern = (password) => supabase.auth.updateUser({ password }) }) {
  const { feld: eingabe, busy, speichern } = usePasswortNeu({ aendern, melden: toast, gesperrt: nurLesen });
  const feld = (nr, titel) => (
    <label className="mx-fld">
      {tt(titel)}
      <input type="password" autoComplete="new-password" {...eingabe(nr)} />
    </label>);
  return (
    <div className="mx-page mx-prof-page" data-testid="profil-ohne-akte">
      <div className="mx-none">{tt("Zu deinem Konto wurde keine Mitarbeiter-Akte gefunden. Bitte sag der Disposition Bescheid.")}</div>
      {!nurLesen && <section className="mx-card mx-pfs">
        <div className="mx-pfs-h"><span><h3>{tt("Passwort ändern")}</h3></span></div>
        <div className="mx-pfs-b">
          {feld("1", "Neues Passwort")}
          {feld("2", "Wiederholen")}
          <small className="mx-hint2">{tt("Mindestens 10 Zeichen. Ändert dein Login-Passwort.")}</small>
          <button className="mx-btn pri full" disabled={busy} onClick={speichern}>{busy ? "…" : tt("Passwort speichern")}</button>
        </div>
      </section>}
    </div>);
}
