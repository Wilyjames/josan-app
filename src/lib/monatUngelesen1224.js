// ============================================================
//  24.12.2026 · Z5 (RECETTE, R30) — UN MONATSABSCHLUSS PAS LU N'EST PAS UN MOIS CLOS.
//  Clé `fix:monat_ungelesen_1224` (AUS). Fiche : docs/schalter/fix-monat-ungelesen-1224.md.
//
//  `istGeschlossen` rend vrai quand le stand n'a pas pu être lu (`lohn:sperre_failclosed`) : bloquer est juste, mais
//  chaque porte disait « Monat abgeschlossen » et demandait même un motif. Ici : l'autorité retient les mois « unbekannt »
//  (abschluss/repository.js#sperrStandVon) ; la phrase est corrigée là où tout refus passe — `zuFehler` (le refus levé),
//  `toast` (App.jsx) et `frage` (la boîte) — avec « Erneut laden ». Le blocage ne change pas : seul le texte change.
//  Un mois que la copie de l'appareil sait CLOS reste dit « abgeschlossen ».
//  Banc : __tests__/monat-ungelesen-1224.test.jsx
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const MONAT_UNGELESEN = "fix:monat_ungelesen_1224";
export const monatUngelesenAn = () => { try { return schalterAn(MONAT_UNGELESEN) === true; } catch { return false; } };
export const UNGELESEN_TITEL = "Monatsabschluss nicht gelesen";
export const UNGELESEN_SATZ = "Monatsabschluss nicht gelesen. Die Änderung ist gesperrt, bis er gelesen ist.";

const offen = new Set(), hoerer = new Set();
let letzter = null;   // le dernier mois demandé, s'il n'a pas pu être lu : pour une phrase qui ne nomme pas son mois
let runde = 0, laden = null;

/** L'autorité dit ce qu'elle vient d'apprendre : « zu », « offen » ou « unbekannt ». */
export function monatStandMerken(monat, stand) {
  if (stand === "unbekannt") { offen.add(monat); letzter = monat; return; }
  letzter = null; offen.delete(monat);
  if (stand === "offen") monatGelesen();
}
/** Une lecture sûre répond pour tous les mois (une seule clé) : les écrans qui attendaient redemandent. */
export function monatGelesen() {
  if (!offen.size) return;
  offen.clear(); letzter = null; runde += 1;
  for (const f of [...hoerer]) { try { f(); } catch { /* un écran parti */ } }
}
export const monatRunde = () => runde;
export function aufMonatGelesen(f) { hoerer.add(f); return () => hoerer.delete(f); }
/** L'autorité n'a pas pu lire ce mois (sans la clé : la porte de korrekturPruefen s'en sert pour ne pas accuser le profil). */
export const standFehlt = (monat) => !!monat && offen.has(String(monat).slice(0, 7));
/** Sans mois : le dernier demandé. */
export const istUngelesen = (monat) => monatUngelesenAn() && (monat ? offen.has(String(monat).slice(0, 7)) : !!letzter);

const NAMEN = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
/** « 2026-12 » ou « Dezember 2026 » dans une phrase → « 2026-12 », sinon "". */
export function monatAusSatz(text) {
  const t = String(text || ""), iso = /\b(\d{4}-(?:0[1-9]|1[0-2]))(?!\d)/.exec(t); if (iso) return iso[1];
  const m = /(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\s+(\d{4})/i.exec(t);
  return m ? `${m[2]}-${String(NAMEN.indexOf(m[1].toLowerCase()) + 1).padStart(2, "0")}` : "";
}
const ZU = /\bMonat\b(?:(?!nicht)[^.]){0,24}\b(?:ab)?geschlossen\b|abgeschlossenen Monat\b|Monatsabschlusses nicht lesbar|Sperrstand nicht lesbar|Monatsabschluss nicht gelesen\. /;
/** La phrase parle-t-elle d'un mois clos alors que ce mois n'est pas lu ? */
export const behauptetZu = (text) => typeof text === "string" && monatUngelesenAn() && !/Büro-Monat/.test(text) && ZU.test(text) && istUngelesen(monatAusSatz(text));
/** Le refus d'une porte : la phrase d'hier, ou la vraie quand le mois n'est pas lu. */
export const monatSatz = (text) => (behauptetZu(text) ? UNGELESEN_SATZ : text);
export const zuFehler = (text) => { const satz = monatSatz(text); return satz === text ? new Error(text) : Object.assign(new Error(satz), { monatUngelesen: true }); };
/** Le mot court d'un bouton grisé : `zu` = le mot d'hier. */
export const monatWort = (monat, zu) => (istUngelesen(monat) ? UNGELESEN_SATZ : zu);

/** abschluss/repository.js pose la relecture (pas de cycle). Rend « zu », « offen » ou « unbekannt ». */
export function monatLadenSetzen(fn) { laden = fn; }
export async function monatNeuLaden(monat = letzter) {
  if (!laden) return "unbekannt";
  try { return await laden(monat || [...offen][0] || ""); } catch { return "unbekannt"; }
}

const NOCH = "Der Server antwortet noch nicht. Bitte in einem Moment erneut laden.";
const JETZT = "Monatsabschluss gelesen. Der Monat ist offen: Bitte die Änderung noch einmal speichern.";
export const nachLadenSatz = (stand) => (stand === "offen" ? JETZT : stand === "zu" ? "Monatsabschluss gelesen. Der Monat ist abgeschlossen." : NOCH);

/** `frage()` passe ici : une boîte « Monat abgeschlossen … Grund » sur un mois pas lu devient « nicht gelesen · Erneut laden ».
 *  Relu et clos : la boîte d'hier revient. Relu et ouvert : rien n'est écrit, la boîte dit de réessayer. Rend null = boîte inchangée. */
export function frageStattGrund(o, stellen) {
  if (!o || o.monatUngelesen || !(behauptetZu(o.titel) || behauptetZu(o.text))) return null;
  const monat = monatAusSatz(`${o.titel || ""} ${o.text || ""}`) || letzter, nein = o.eingabe ? { ok: false, text: "" } : false;
  return (async () => {
    let text = "";
    for (;;) {
      const ja = await stellen({ monatUngelesen: true, titel: UNGELESEN_TITEL, text: behauptetZu(o.text) ? "" : o.text || "", details: text || "Die Änderung ist gesperrt, bis er gelesen ist.", okLabel: "Erneut laden", gefahr: false });
      if (!ja) return nein;
      const stand = await monatNeuLaden(monat);
      if (stand === "zu") return stellen({ ...o, monatUngelesen: true });
      if (stand === "offen") { await stellen({ monatUngelesen: true, titel: "Monatsabschluss gelesen", text: "Der Monat ist offen. Bitte die Änderung noch einmal speichern.", okLabel: "OK", gefahr: false }); return nein; }
      text = NOCH;
    }
  })();
}

/** Bancs seulement. */
export function _monatUngelesenVergessen() { offen.clear(); hoerer.clear(); letzter = null; }
