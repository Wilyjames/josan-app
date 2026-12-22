// C2-PLAN-QUELLEN 1222 — R53 : les Tagesberichte et leur compte, dans leur bâtiment (clé fix:planspiel_tagesberichte_1222, AUS par défaut).
// Les lignes par personne sont dessinées par INNEN-W1 (lesen/innen/modell1222/domaenen/berichte.js) ; ici le total de la même lecture
// (tagesbericht_stand), séparé comme sur l'écran Tagesberichte : jours en retard, et aujourd'hui qui n'est pas encore dû. Aucune lecture neuve.
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const TAGESBERICHTE_SCHALTER = "fix:planspiel_tagesberichte_1222";
export function tagesberichteAn(an = schalterAn) { try { return an(TAGESBERICHTE_SCHALTER) === true; } catch { return false; } }

const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const TAG = /^\d{4}-\d{2}-\d{2}/;
const de = (iso) => (TAG.test(iso || "") ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : null);

/** → { soll, erfasst, offen, heuteOffen, ueberfaellig, quote, von, bis } ; null si le compte n'est pas lisible en entier (jamais un total partiel). */
export function tagesberichteSumme(tb) {
  if (!obj(tb) || tb.fehler || !Array.isArray(tb.personen)) return null;
  let soll = 0, erfasst = 0, offen = 0, heuteOffen = 0;
  for (const p of tb.personen) {
    if (!obj(p) || !Number.isInteger(p.soll) || !Number.isInteger(p.erfasst) || !Array.isArray(p.offen)) return null;
    soll += p.soll; erfasst += p.erfasst; offen += p.offen.length;
    if (tb.heute && p.offen.some((d) => String(d).slice(0, 10) === tb.heute)) heuteOffen += 1;
  }
  const heute = TAG.test(tb.heute || "") ? tb.heute.slice(0, 10) : null;
  return { soll, erfasst, offen, heuteOffen: heute ? heuteOffen : null, ueberfaellig: heute ? offen - heuteOffen : null, quote: soll ? Math.round((erfasst / soll) * 100) : null, von: tb.von || null, bis: heute };
}
/** La phrase, ou null si rien n'est lisible. */
export function tagesberichteSatz(tb) {
  const s = tagesberichteSumme(tb); if (!s) return null;
  const zeit = de(s.von) && de(s.bis) ? ` vom ${de(s.von)} bis ${de(s.bis)}` : "";
  if (!s.soll) return `Tagesberichte${zeit}: niemand muss einen Tag eintragen.`;
  const rest = !s.offen ? "alles eingetragen" : s.ueberfaellig == null ? `${s.offen} offen`
    : [s.ueberfaellig ? `${s.ueberfaellig} überfällig` : null, s.heuteOffen ? `${s.heuteOffen} heute noch offen, noch nicht fällig` : null].filter(Boolean).join(", ");
  return `Tagesberichte${zeit}: ${s.erfasst} von ${s.soll} Tagen eingetragen (${s.quote} %), ${rest}.`;
}
/** Le modèle du bâtiment Berichte + sa phrase. AUS, autre bâtiment, refusé ou non lu : le même objet. */
export function tagesberichteDazu(domaene, modell, quellen, { an = schalterAn, rechte = null } = {}) {
  if (domaene !== "berichte" || !tagesberichteAn(an) || !obj(modell) || modell.verweigert === true || !Array.isArray(rechte) || !rechte.includes("berichte")) return modell;
  const satz = tagesberichteSatz(obj(quellen) ? quellen.tbStand : null);
  return satz ? { ...modell, quellenTexte: [satz, ...(modell.quellenTexte || [])] } : modell;
}
