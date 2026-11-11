// Le refus de vue de `go` (App.jsx, autour de `aktion:"zugriff_verweigert",ref:v`) exécuté tel quel :
// rend le toast et la ligne que `logEreignis` reçoit. Sert aux bancs P040-04 et P037-F3.
import { APP, zeileNr, ausfuehren } from "./_app.js";
import { DROLE_LABEL, KEIN_PROFIL } from "../../lib/roles.js";

export function refus(drole, nom = "Fahrzeugliste") {
  const i = zeileNr('aktion:"zugriff_verweigert",ref:v');
  const code = APP.slice(i - 2, i + 5).join("\n");   // du `props.toast&&props.toast(` au `.catch(…);`
  if (!code.startsWith("    props.toast&&props.toast(") || !code.includes(".catch(")) throw new Error("le refus de `go` a changé de forme");
  const toasts = []; const zeilen = [];
  ausfuehren(code, { props: { toast: (t, a) => toasts.push([t, a]) }, tt: (s) => s, DROLE_LABEL, KEIN_PROFIL, drole, nom, v: "fahrzeuge", view: "konto",
    // même texte que src/lib/navigation/adresse.js (Lot C, P019-F6) — absent du train 30, donc porté ici
    ansichtVerweigertText: ({ label, profil }) => (label ? `${label} — Diese Ansicht ist für dein Profil nicht freigegeben (${String(profil == null ? "" : profil)})` : "Diese Seite gibt es nicht (mehr)."),
    logEreignis: (e) => { zeilen.push(e); return Promise.resolve(); }, console });
  return { toast: toasts[0], zeile: zeilen[0] };
}
