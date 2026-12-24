// ============================================================
//  JUMEAU-3 (24.12.2026) — « Leistungsnachweise: wie schnell kommen sie zurück? » dans l'onglet « Glieder » du Regler.
//  Deux moteurs existaient et n'étaient appelés par aucun écran : v2/ln/ruecklauf.js (délai médian, parts à 7, 14, 28 jours) et
//  lernenLn1220.js du même gedaechtnis (par semaine de prestation). Leurs clés (concept:v2_ln_ruecklauf_1219, concept:v2_lernen_ln_1220)
//  sont allumées en production ; la lecture du serveur (v2_ln_ruecklauf_lesen) n'était jamais demandée.
//  Clé zwilling:ln_ruecklauf_karte_1224 (éteinte : rien n'est lu, la carte ne rend rien). Lecture seule ; ni nom, ni montant.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { lnRuecklauf, lnRuecklaufLesen } from "../../v2/ln/ruecklauf.js";
import { lernenLn } from "../../v2/gedaechtnis/lernenLn1220.js";

export const LN_KARTE_SCHALTER = "zwilling:ln_ruecklauf_karte_1224";
export const lnKarteAn = (an = schalterAn) => { try { return an(LN_KARTE_SCHALTER) === true; } catch { return false; } };
export const WOCHEN_OBEN = 4;

const tageText = (n) => (n === 1 ? "1 Tag" : `${String(n).replace(".", ",")} Tage`);
const mehr = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** La réponse lue (ou son refus) → ce que la carte montre. PUR. */
export function lnKarteBild(roh, { heute, karte = schalterAn } = {}) {
  if (!roh || roh.fehler || !Array.isArray(roh.zeilen)) return { gelesen: false, text: (roh && roh.text) || "nicht gelesen" };
  const r = lnRuecklauf(roh, { heute }), l = lernenLn({ ln: roh }, { karte });
  const wochen = l.gelesen && l.ln && l.ln.gelesen ? l.ln.wochen.slice(-WOCHEN_OBEN).reverse().map((w) => ({
    montag: w.montag, kw: `KW ${String(w.woche).padStart(2, "0")}/${w.jahr}`,
    medianText: typeof w.medianTage === "number" ? `Median ${tageText(w.medianTage)}` : "",
    eingang: `${w.empfangen} von ${mehr(w.stuecke, "Nachweis", "Nachweisen")} eingegangen`,
    satz: `${mehr(w.stuecke, "Nachweis", "Nachweise")}, ${w.empfangen} eingegangen${typeof w.medianTage === "number" ? `, Median ${tageText(w.medianTage)}` : ""}${w.ohneEmpfang ? `, ${w.ohneEmpfang} ohne Eingang` : ""}`,
  })) : [];
  return {
    gelesen: true, stuecke: r.stuecke, median: r.median, medianText: r.median == null ? null : tageText(r.median), satz: r.text,
    offen: r.offen, korrigiertText: r.korrigiertText || null, horizonte: r.horizonte.map((h) => ({ tage: h.horizont, text: h.text, drin: h.drin, bewertbar: h.bewertbar })),
    wochen, wochenGelesen: l.gelesen && !!(l.ln && l.ln.gelesen), schreibt: false,
  };
}

/** La lecture, clé allumée seulement ; `rpc` injecté. */
export async function lnKarteLesen(rpc, { heute, an = schalterAn } = {}) {
  if (!lnKarteAn(an)) return null;
  return lnKarteBild(await lnRuecklaufLesen(rpc, { karte: an }), { heute, karte: an });
}
