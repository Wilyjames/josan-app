// ============================================================
//  C2-BLOCKADEN (23.12.2026, ordre du Chef) — UN ORDRE DU ZWILLING NE RESTE PLUS POUR TOUJOURS, côté app (migration 20261223140000).
//   · zwilling:selbst_aufraeumen_1223 : après un passage (lauf.js), l'app dit au serveur quels faits existent encore, une fois par heure ; le
//     serveur retire ensuite seul, avec la raison, ce que plus personne ne voit. Clé AUS : aucun appel.
//   · zwilling:vorschlag_ja_1223 : une personne peut prendre un Vorschlag (« Ja, ausführen ») quand le geste a un exécuteur, et reprendre ou
//     retirer un ordre en erreur. Clé AUS : les boutons d'hier.
//  Migration absente : rien ne casse, le passage reste celui d'hier.
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { gesteDeckel, gesteVon } from "./gesten.js";

export const AUFRAEUMEN_SCHALTER = "zwilling:selbst_aufraeumen_1223";
export const VORSCHLAG_JA_SCHALTER = "zwilling:vorschlag_ja_1223";
const an = (k, lies = schalterAn) => { try { return lies(k) === true; } catch { return false; } };
export const aufraeumenAn = (lies) => an(AUFRAEUMEN_SCHALTER, lies);
export const vorschlagJaAn = (lies) => an(VORSCHLAG_JA_SCHALTER, lies);
export const GESEHEN_MS = 60 * 60 * 1000;

let zuletzt = 0;
/** Les clés de ce passage existent encore. Au plus une fois par heure et par session ; jamais d'exception. → vrai si le serveur l'a pris. */
export async function gesehenMelden(schluessel, porten, { jetzt = Date.now(), lies = schalterAn, ganz = true } = {}) {
  if (!aufraeumenAn(lies) || !porten || typeof porten.gesehen !== "function" || (zuletzt && jetzt - zuletzt < GESEHEN_MS)) return false;
  const keys = [...new Set((schluessel || []).map((k) => String(k || "").trim()).filter(Boolean))];
  if (!keys.length) return false;
  zuletzt = jetzt;
  try {
    for (let i = 0; i < keys.length; i += 1000) { const r = await porten.gesehen({ p_schluessel: keys.slice(i, i + 1000) }); if (!r || r.fehler) { zuletzt = 0; return false; } }
    if (!ganz) zuletzt = 0;   // une lecture est tombée : le passage suivant redit ce qui manquait
    return true;
  } catch { zuletzt = 0; return false; }
}
/** La valeur, une personne seule la connaît : elle la saisit dans les Stammdaten, puis l'ordre se retire seul (le fait a disparu). */
export const IN_STAMMDATEN = Object.freeze(["st.wochenkontingent", "st.feldAendern", "st.entfernen"]);
/** Ce qu'une personne peut faire d'un ordre, en plus des gestes d'hier : "vorschlag_ja" | "stammdaten" | "fehler" | null. `lohn` et « unklar » : jamais ici. */
export function zusatzGeste(a, lies = schalterAn) {
  if (!a || !vorschlagJaAn(lies) || /lohn|vorschuss|gehalt/i.test(String(a.ablauf || ""))) return null;
  if (a.status === "vorschlag") {
    if (IN_STAMMDATEN.includes(a.geste)) return "stammdaten";
    const g = gesteVon(a.geste); return g && g.ausfuehren && gesteDeckel(g) >= 3 ? "vorschlag_ja" : null;
  }
  if (a.status === "fehler") return a.ergebnis && a.ergebnis.fehler === "unklar" ? null : "fehler";
  return null;
}
/** Bancs seulement. */
export function _bancPflegeLeeren() { zuletzt = 0; }
