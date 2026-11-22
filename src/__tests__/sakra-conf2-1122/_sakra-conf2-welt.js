// ============================================================
//  n°81 (M8, 22.11.2026) — LE MONDE COMMUN des deux bancs du lot : le Sakra (Anna Arndt, 150 SA) et ses collègues
//  de la même Schicht (Block 0, mardi : Bernd Baum, Dora Dorn, Emil Ernst), un collègue d'un autre chantier (Carl Cohn).
//  Une valeur de state:conf2 et de state:durchfuehrung avec TOUS les champs qu'écrivent les portes du client
//  (bestaetigung/repository.js l.190-206, durchfuehrung/repository.js l.301-313), et les DEUX parts attendues
//  du Sakra :
//    TEIL_AUS — ce que la fonction prod rend aujourd'hui (la Schicht du collègue ENTIÈRE) ;
//    TEIL_AN  — sous read_from["sakra:conf2_team_projektion_1122"] = "an" (les champs lus seulement).
//  Le banc PGlite vérifie que le serveur rend exactement ces deux parts ; le banc client, que la Präsenz et la
//  Zeiterfassung du Sakra lues sur l'une ou l'autre sont identiques. DONNÉES INVENTÉES.
// ============================================================
import { unpackWeek, weekEinsaetze, schnappschuss, fingerprint } from "../../lib/woche.js";

export const SCHALTER = "sakra:conf2_team_projektion_1122";
export const TAG = "KW47";
// lundi de la semaine prochaine (00:00 UTC) : la Schicht est due (porte de confirmation armée), jamais passée
const jetzt = new Date();
export const MONTAG = new Date(Date.UTC(jetzt.getUTCFullYear(), jetzt.getUTCMonth(), jetzt.getUTCDate() + 8 - (jetzt.getUTCDay() || 7))).toISOString();
export const DIENSTAG = new Date(Date.parse(MONTAG) + 86400000).toISOString().slice(0, 10);

export const ANNA = { maId: "anna-a", name: "Anna Arndt" };     // le Sakra (compte « ma » de m2-s-droits/_welt.js)
export const BERND = { maId: "bernd-b", name: "Bernd Baum" };   // collègue de sa Schicht (compte « ma2 »)
export const DORA = { maId: "dora-d", name: "Dora Dorn" };      // collègue de sa Schicht, sans compte
export const EMIL = { maId: "emil-e", name: "Emil Ernst" };     // collègue de sa Schicht, sans compte
export const CARL = { maId: "carl-c", name: "Carl Cohn" };      // autre chantier

const z = (fn, p, d = 1) => Array.from({ length: 7 }, (_, i) => (i === d ? [fn, p.name, "", "", p.maId, ""] : ["", "", "", "", "", ""]));
const tag = (uhr) => [uhr, "Kunde N81", "", "", "", "", "", "", "", "", "", "", "", ""];
/** La semaine STOCKÉE (plan:week:KW47, forme compacte de packWeek). Bernd travaille aussi le mercredi, sans Anna. */
export const WOCHE_ROH = { tag: TAG, monday: MONTAG, blocks: [
  { a: "Baustelle A", rn: "", t: ["", "Baustelle A", "Baustelle A", "", "", "", ""], m: [],
    d: [null, tag("07:00-15:00"), tag("07:00-15:00"), null, null, null, null],
    p: [z("150 SA", ANNA), z("200 ARB", BERND), z("200 ARB", DORA), z("200 ARB", EMIL),
      Array.from({ length: 7 }, (_, i) => (i === 2 ? ["200 ARB", BERND.name, "", "", BERND.maId, ""] : ["", "", "", "", "", ""]))] },
  { a: "Baustelle B", rn: "", t: ["", "Baustelle B", "", "", "", "", ""], m: [],
    d: [null, tag("06:00-14:00"), null, null, null, null, null],
    p: [z("200 ARB", CARL)] }] };

export const STAMMDATEN = { firma: "Josan", schreibrechte: {}, mitarbeiter: [ANNA, BERND, DORA, EMIL, CARL].map((p, i) => ({ id: p.maId, name: p.name, email: `${p.maId}@n81.test`, tel: String(i + 1) })) };

/** La Schicht telle que le client la voit (unpackWeek → weekEinsaetze), pour l'empreinte de la confirmation. */
function einsatz(p, block, d) {
  const w = unpackWeek(WOCHE_ROH);
  const e = weekEinsaetze(w).find((x) => x.name === p.name && x.block === block && x.tag === d);
  if (!e) throw new Error(`n81 : Schicht ${p.name} b${block}:t${d} absente`);
  return e;
}
const best = (p, block, d, extra = {}) => {
  const snap = schnappschuss(einsatz(p, block, d), MONTAG);
  return { st: "bestaetigt", ts: "2026-11-21T10:00:00.000Z", quelle: "app", v: fingerprint(snap), snap, ...extra };
};
const T0 = "2026-11-21T08:00:00.000Z";

export const CONF2 = {
  [`${TAG}_anna arndt`]: { ts: T0, schichten: { "b0:t1:p0": best(ANNA, 0, 1) } },
  // Bernd : confirmé PAR la Dispo (stellvertretend, un refus rattrapé) — tout ce que la porte écrit
  [`${TAG}_bernd baum`]: { ts: T0, gedeckt: { am: T0, schluessel: ["b0:t1:p1"] }, schichten: {
    "b0:t1:p1": best(BERND, 0, 1, { quelle: "whatsapp", stellvertretend: true, erfasst_von: "Einsatzplanung N81",
      grund: "telefonisch-n81", notiz: "notiz-geheim-n81",
      ablehnung_korrigiert: { st: "abgelehnt", ts: T0, grund: "arzt-geheim-n81", quelle: "app" } }),
    "b0:t2:p4": { st: "abgelehnt", ts: T0, quelle: "app", grund: "mittwoch-geheim-n81" } } },   // mercredi : pas la Schicht d'Anna
  // Dora : refus avec motif, et une valeur qui n'est pas un objet (fail-closed sous AN)
  [`${TAG}_dora dorn`]: { ts: T0, schichten: {
    "b0:t1:p2": { ...best(DORA, 0, 1), st: "abgelehnt", grund: "privat-geheim-n81" },
    "b0:t1:p9": "bestaetigt" } },
  // Emil : refus avec motif, pas de constat (la question de la confirmation reste posée)
  [`${TAG}_emil ernst`]: { ts: T0, schichten: { "b0:t1:p3": { ...best(EMIL, 0, 1), st: "abgelehnt", grund: "emil-geheim-n81" } } },
  [`${TAG}_carl cohn`]: { ts: T0, schichten: { "b1:t1:p0": { st: "abgelehnt", ts: T0, quelle: "app", grund: "carl-geheim-n81" } } },
};

const constat = (st, p, extra = {}) => ({ st, ts: T0, akteur: "Einsatzplanung N81", grundId: "", notiz: "", maId: p.maId,
  zugeordnetVon: "Einsatzplanung N81", zugeordnetAm: T0, ...extra });
export const DURCH = {
  [`${TAG}_anna arndt`]: { ts: T0, schichten: { "b0:t1:p0": constat("durchgefuehrt", ANNA) } },
  [`${TAG}_bernd baum`]: { ts: T0, schichten: {
    "b0:t1:p1": constat("durchgefuehrt", BERND, { notiz: "durch-notiz-geheim-n81" }),
    "b0:t2:p4": constat("durchgefuehrt", BERND, { notiz: "mittwoch-notiz-n81" }) } },
  [`${TAG}_dora dorn`]: { ts: T0, schichten: { "b0:t1:p2": constat("nicht_durchgefuehrt", DORA, { grundId: "krank", notiz: "dora-notiz-geheim-n81" }) } },
  [`${TAG}_carl cohn`]: { ts: T0, schichten: { "b1:t1:p0": constat("nicht_durchgefuehrt", CARL, { grundId: "sonstiges", notiz: "carl-n81" }) } },
};

/** Les champs gardés sous AN (la liste de la migration 20261122080000). */
export const FELDER = ["st", "ts", "v", "snap", "aktuelleVersion", "grundId", "maId"];
const nur = (v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([k]) => FELDER.includes(k))) : {});

/** Aujourd'hui (AUS) : ses entrées entières ; des collègues de SA Schicht, les Schichten de ce Block-Tag, ENTIÈRES. */
export const TEIL_AUS = {
  "state:conf2": {
    [`${TAG}_anna arndt`]: CONF2[`${TAG}_anna arndt`],
    [`${TAG}_bernd baum`]: { schichten: { "b0:t1:p1": CONF2[`${TAG}_bernd baum`].schichten["b0:t1:p1"] } },
    [`${TAG}_dora dorn`]: { schichten: CONF2[`${TAG}_dora dorn`].schichten },
    [`${TAG}_emil ernst`]: { schichten: CONF2[`${TAG}_emil ernst`].schichten },
  },
  "state:durchfuehrung": {
    [`${TAG}_anna arndt`]: DURCH[`${TAG}_anna arndt`],
    [`${TAG}_bernd baum`]: { schichten: { "b0:t1:p1": DURCH[`${TAG}_bernd baum`].schichten["b0:t1:p1"] } },
    [`${TAG}_dora dorn`]: { schichten: DURCH[`${TAG}_dora dorn`].schichten },
  },
};
/** Sous AN : la même part, chaque Schicht de collègue réduite aux FELDER (une valeur non-objet → {}). */
export const TEIL_AN = Object.fromEntries(Object.entries(TEIL_AUS).map(([key, karte]) => [key, Object.fromEntries(Object.entries(karte).map(([k, e]) =>
  [k, k.endsWith("_anna arndt") ? e : { schichten: Object.fromEntries(Object.entries(e.schichten).map(([s, v]) => [s, nur(v)])) }]))]));

/** Ce qui ne doit JAMAIS atteindre le Sakra sous AN (les champs retirés, par leurs valeurs uniques). */
export const GEHEIM = /geheim-n81|telefonisch-n81|Einsatzplanung N81|whatsapp|mittwoch|carl/i;
