// L9b · SCHICHT-KERN statusVon (21.12.2026) — données INVENTÉES du banc d'égalité ancien/nouveau (« (erfunden) », aucun nom réel, aucun montant).
//  Les confirmations (state:conf v1, state:conf2 tri-état) d'une semaine inventée, et des empreintes à comparer.
export { WOCHEN } from "./schicht-kern-1221.daten.js";

export const LEGACY = [null, undefined, "", "2026-08-01T10:00:00Z", "2026-08-01T10:00:00Z|whatsapp", "2026-12-01T10:00:00Z|telefon", "|", 42];
export const ZEITEN = ["07:00-15:00", "7:00-15:00", "07:00 - 15:00", "07.00–15.00", "7.00—15.00 P45", "", null, undefined, 700];
export const ORTE = ["Baustelle A (erfunden)", " baustelle  a (erfunden) ", "BAUSTELLE A (ERFUNDEN)", "Strecke 1 | km 2 (erfunden)", "", null];
export const FELDER = ["d", "u", "b", "t", "f", "x"];
export const FUNKTIONEN = ["SiPo", "sipo", " SIPO ", "BüP", "HFE", "", null];
/** Paires d'empreintes : identiques, normalisées, autre lieu, autre heure, autre fonction, 4 champs, champ avec « | », ancien format. */
export const SNAPS = [
  { d: "2026-10-19", u: "07:00-15:30", b: "Baustelle A (erfunden)", t: "Treffpunkt (erfunden)", f: "SiPo" },
  { d: "2026-10-19", u: "7:00 - 15:30", b: " baustelle a (erfunden)", t: "TREFFPUNKT (erfunden)", f: "sipo" },
  { d: "2026-10-19", u: "07:00-15:30", b: "Baustelle B (erfunden)", t: "Treffpunkt (erfunden)", f: "SiPo" },
  { d: "2026-10-19", u: "09:00-17:00", b: "Baustelle A (erfunden)", t: "Treffpunkt (erfunden)", f: "SiPo" },
  { d: "2026-10-19", u: "07:00-15:30", b: "Baustelle A (erfunden)", t: "Treffpunkt (erfunden)", f: "BüP" },
  { d: "2026-10-20", u: "07:00-15:30", b: "Baustelle A (erfunden)", t: "Treffpunkt (erfunden)", f: "SiPo" },
  { d: "2026-10-19", u: "07:00-15:30", b: "Strecke 6340 | km 12 (erfunden)", t: "Treffpunkt (erfunden)", f: "SiPo" },
  { d: "", u: "", b: "", t: "", f: "" },
];
export const ROH_FP = ["2026-10-19|07:00-15:30|Baustelle A (erfunden)|Treffpunkt (erfunden)", "2026-10-19|07:00-15:30|Strecke 6340 | km 12 (erfunden)|Treffpunkt (erfunden)|SiPo", "", "a\\|b|c"];
/** Formes d'une entrée tri-état ; `v`/`snap` se calculent à partir d'un SNAPS (index) — ou restent absents. */
export const EINTRAEGE = [
  null,
  { st: "bestaetigt", ts: "2026-09-01T10:00:00Z", snapIdx: 0 },
  { st: "bestaetigt", ts: "2026-09-01T10:00:00Z", snapIdx: 2 },
  { st: "bestaetigt", ts: "2026-09-01T10:00:00Z", snapIdx: 3 },
  { st: "bestaetigt", ts: "2026-07-01T10:00:00Z" },
  { st: "bestaetigt", ts: "2026-09-01T10:00:00Z", snapIdx: 0, aktuelleIdx: 2 },
  { st: "abgelehnt", ts: "2026-09-02T10:00:00Z", snapIdx: 0, grund: "Grund (erfunden)" },
  { st: "abgelehnt", ts: "2026-09-02T10:00:00Z", snapIdx: 3 },
  { st: "pendeln", ts: "2026-09-02T10:00:00Z", snapIdx: 2 },
  { st: "abgelehnt", ts: "2026-09-02T10:00:00Z" },
  { st: "offen", ts: null },
];
/** Une semaine de confirmations pour wochenStatus (clés par nom de cellule, comme `wKey`). */
export const CONF = { "KW43-2026_person b (erfunden)": "2026-10-18T10:00:00Z|whatsapp", "KW32-2026_person e (erfunden)": "2026-08-02T10:00:00Z" };
export const CONF2 = {
  "KW43-2026_person a (erfunden)": { schichten: { "b0:t0:p0": { st: "bestaetigt", ts: "2026-10-18T09:00:00Z" }, "b0:t2:p0": { st: "abgelehnt", ts: "2026-10-18T09:00:00Z", grund: "Grund (erfunden)" }, "b0:t6": { st: "pendeln", ts: "2026-10-18T09:00:00Z" } } },
  "KW32-2026_person d (erfunden)": { schichten: { "b0:t0:p0": { st: "bestaetigt", ts: "2026-08-01T10:00:00Z" } } },
};
