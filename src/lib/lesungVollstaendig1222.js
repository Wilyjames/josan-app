// ============================================================
//  C2-PLAN-QUELLEN · 22.12.2026 — UNE SEMAINE, UN CHIFFRE (clé fix:lesung_vollstaendig_1222, AUS par défaut).
//  CAUSE (rejouée : scripts/c2-lesung/reihenfolge.mjs) : les heures « Bestätigt » viennent de lib/woche.js, qui juge avec un état GLOBAL
//  posé par l'App en fin de démarrage (porte de confirmation, Durchführung). La lecture du Leitstand ne l'attendait pas : revenue
//  avant, toute Schicht comptait comme bestätigt (82,5 au lieu de 75), et le résultat restait en mémoire.
//  AN : une lecture n'est rendue qu'avec cet état ; sinon elle dit « Wochenplan nicht gelesen » (weeks: null), jamais un chiffre provisoire.
//  Elle porte l'empreinte (`welt`) de l'état qui la juge : si l'état change (une confirmation arrive), les écrans recalculent.
//  Rien n'est lu ni écrit ici. AUS : chaque fonction rend ce qu'elle reçoit.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { leseFehlerFuer, aufLeseFehler, zustandNeuLesen } from "./leseFehler.js";
import { isoDay, weekTagFor } from "./dates.js";
import { weltSchlecht, weltSchlechteKeys } from "./weltGuete1222.js";
import { einsatzWeltWert, einsatzWeltStand, einsatzWeltAbonnieren } from "./einsatzWelt.js";

export const LESUNG_VOLLSTAENDIG_SCHALTER = "fix:lesung_vollstaendig_1222";
export function lesungVollstaendigAn(an = schalterAn) { try { return an(LESUNG_VOLLSTAENDIG_SCHALTER) === true; } catch { return false; } }
export const WELT_FRIST_MS = 11000;   // sous les 12 s de plan1222/quellen/halten.js : la source dit elle-même ce qui manque
export const WELT_RUHE_MS = 300;

/** Ce dont dépend « bestätigt » et « durchgeführt » : [source de lib/einsatzWelt.js, nom à l'écran, posé ?]. */
const TEILE = [
  ["tor:conf", "Bestätigungen", () => einsatzWeltWert("tor") === true],
  ["tor:conf2", "Bestätigungen", () => einsatzWeltWert("tor") === true],
  ["durchfuehrung", "Durchführung", () => einsatzWeltWert("durchfuehrung:geladen") === true],
];
const voll = (v) => !!v && typeof v === "object" && Object.keys(v).length > 0;
const GUT = new Set();
/** Les noms de ce qui manque encore ; [] = l'état est là. Posée sur une lecture tombée, une valeur ne vaut que si une bonne l'a précédée et qu'elle n'est pas vide. */
export function weltFehlt({ schlecht = weltSchlecht } = {}) {
  const aus = new Set();
  for (const [quelle, name, da] of TEILE) {
    const wert = einsatzWeltWert(quelle);
    if (!da() || wert === undefined) { aus.add(name); continue; }
    if (!schlecht(quelle)) { GUT.add(quelle); continue; }
    if (!(GUT.has(quelle) && voll(wert))) aus.add(name);
  }
  return [...aus];
}
/** Une valeur posée sur une lecture tombée : l'App relit ces clés (sa relecture ciblée, « Erneut laden ») ; une seule à la fois. */
let NEU_LESEN = null;
export function weltNeuLesen({ nurFrei = false, neuLesen = zustandNeuLesen } = {}) {
  if (NEU_LESEN || !weltFehlt().length) return NEU_LESEN;
  const keys = weltSchlechteKeys();
  if (!keys.length || (nurFrei && leseFehlerFuer(keys))) return null;
  NEU_LESEN = Promise.resolve(neuLesen(keys)).catch(() => false).finally(() => { NEU_LESEN = null; });
  return NEU_LESEN;
}
/** Attendre l'état, au plus `frist`. → ce qui manque ([] = tout est là). */
export function weltAbwarten({ frist = WELT_FRIST_MS, fehlt = weltFehlt } = {}) {
  const f = fehlt(); if (!f.length) return Promise.resolve(f);
  weltNeuLesen();
  return new Promise((ok) => {
    let ab = () => {}, uhr = null; const ende = (x) => { ab(); clearTimeout(uhr); ok(x); };
    const pruefen = () => { if (!fehlt().length) ende([]); };
    ab = einsatzWeltAbonnieren(() => { Promise.resolve().then(pruefen); });   // la porte se pose en plusieurs pas : juger après
    uhr = setTimeout(() => ende(fehlt()), frist);
  });
}

const QUELLEN = ["tor", "tor:conf", "tor:conf2", "tor:ab", "durchfuehrung", "durchfuehrung:geladen", "pausenregel", "pausenregelAb", "schichtPausen", "funktionen", "kombinationen", "ausfallZuschlaege", "lohnEinstellungen"];
let ZEICHEN = { stand: -1, text: "" };
/** L'empreinte de l'état (contenu, pas identité : l'App repose les mêmes cartes à chaque cycle). */
export function weltZeichen() {
  const stand = einsatzWeltStand(); if (ZEICHEN.stand === stand) return ZEICHEN.text;
  let s; try { s = JSON.stringify(QUELLEN.map((q) => { const v = einsatzWeltWert(q); return v === undefined ? null : v; })); } catch { s = `stand:${stand}`; }
  let a = 0x811c9dc5, b = 5381; for (let i = 0; i < s.length; i += 1) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = (Math.imul(b, 33) + c) | 0; }
  ZEICHEN = { stand, text: `${s.length}:${(a >>> 0).toString(36)}:${(b >>> 0).toString(36)}` };
  return ZEICHEN.text;
}
/** Appelle `f` quand l'état a changé pour de bon (regroupé). → se désabonner */
export function beiNeuerWelt(f, { ruhe = WELT_RUHE_MS } = {}) {
  const lage = () => `${weltFehlt().join()}|${weltZeichen()}`;   // un vide enfin lu a le même contenu qu'un repli : ce qui manque compte aussi
  let uhr = null, zuletzt = lage();
  const ab = einsatzWeltAbonnieren(() => { if (uhr) return; uhr = setTimeout(() => { uhr = null; const z = lage(); if (z !== zuletzt) { zuletzt = z; f(z); } }, ruhe); });
  const abFehler = aufLeseFehler(() => { weltNeuLesen({ nurFrei: true }); });   // la lecture remarche : l'état est relu, l'écran suit
  return () => { clearTimeout(uhr); ab(); abFehler(); };
}

/** Les magasins qui jugent « Durchgeführt » et plus loin, ensemble : un seul tombé et le chiffre serait partiel. */
export const NACHWEIS_KEYS = Object.freeze({ durch: "state:durchfuehrung", ist: "state:ist", anwesen: "state:anwesen", ln: "state:ln" });
export function nachweisGefallen(teile, { mitIst = true, fehler = leseFehlerFuer } = {}) {
  return Object.entries(NACHWEIS_KEYS).filter(([n, k]) => (n !== "ist" || mitIst) && teile[n] == null && !!fehler([k])).map(([n]) => n);
}
/** Les lundis (ISO) dont la semaine du plan est tombée : absente de la liste, et sa lecture en échec — jamais « 0 Std. ». */
export function wochenGefallen(weeks, heute, { von = -26, bis = 8, fehler = leseFehlerFuer } = {}) {
  if (!Array.isArray(weeks) || !heute || !fehler(["plan:week:*"])) return [];
  const da = new Set(weeks.map((w) => w && w.tag)), [y, m, t] = String(heute).slice(0, 10).split("-").map(Number), d = new Date(y, m - 1, t), aus = [];
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + 7 * von);
  for (let i = von; i <= bis; i += 1, d.setDate(d.getDate() + 7)) { const tag = weekTagFor(d); if (!da.has(tag) && fehler([`plan:week:${tag}`])) aus.push(isoDay(d)); }
  return aus;
}
/** La lecture du Leitstand, achevée : attend l'état, ou dit ce qui manque. AUS : le même objet. */
export async function lesungFertig(daten, { an = schalterAn, abwarten = weltAbwarten, mitIst = true, heute = null, fehler = leseFehlerFuer } = {}) {
  if (!lesungVollstaendigAn(an) || !daten || typeof daten !== "object") return daten;
  const wochen = wochenGefallen(daten.weeks, heute, { fehler }), w = daten.wahr || null;   // jugé avant d'attendre : l'échec de CETTE lecture
  const gefallen = w ? nachweisGefallen({ durch: w.durch, ist: w.ist, anwesen: w.anwesen, ln: daten.lnState }, { mitIst, fehler }) : [];
  const fehlt = await abwarten();
  return { ...daten, welt: weltZeichen(), ...(fehlt.length ? { weeks: null, weltFehlt: fehlt } : {}), ...(gefallen.length ? { gefallen } : {}), ...(wochen.length ? { wochenGefallen: wochen } : {}) };
}
/** Avant le calcul : une preuve tombée (et pas gardée depuis) → aucune des quatre ne juge : « nicht gemessen », jamais un partiel. */
export function ohneHalbeNachweise(daten) {
  if (!daten || !Array.isArray(daten.gefallen) || !daten.gefallen.length) return daten;
  const w = daten.wahr || {}, wert = { durch: w.durch, ist: w.ist, anwesen: w.anwesen, ln: daten.lnState };
  if (!daten.gefallen.some((n) => wert[n] == null)) return daten;
  return { ...daten, lnState: null, istState: null, wahr: { ...w, durch: null, ist: null, anwesen: null } };
}
