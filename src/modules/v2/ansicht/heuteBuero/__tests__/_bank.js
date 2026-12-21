// ============================================================
//  K-HEUTE-BUERO (D9) — le monde de banc INVENTÉ commun aux bancs de concept:v2_heute_buero_1219 (aucune personne réelle).
//  Semaine du lundi 14.12.2026 ; aujourd'hui = mercredi 16.12.2026. Les attendus sont tirés des DONNÉES, pas du code testé.
// ============================================================
// ---------- monde de banc (inventé) : semaine du lundi 14.12.2026, aujourd'hui = mercredi 16.12.2026 ----------
export const JETZT = new Date("2026-12-16T09:00:00.000Z");
export const HEUTE = "2026-12-16";
const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const kasten = (titel, tag, uhr, zellen) => ({
  titles: tage((d) => (d === tag ? titel : "")), days: tage((d) => (d === tag ? { uhrzeit: uhr } : {})),
  soll: [...new Set(zellen.map((z) => z.funktion))].map((f) => ({ funktion: f, anzahl: zellen.filter((z) => z.funktion === f).length })),
  pers: zellen.map((z) => ({ perDay: tage((d) => (d === tag ? z : {})) })),
});
const P = (n) => ({ gemeldet: `MA-00${n}`, maId: `p00${n}`, funktion: "SIPO" });
const OFFEN = (funktion = "SIPO") => ({ funktion });
// Mercredi (tag 2) : Nord plein, Süd 1 poste ouvert, West 1 poste ouvert ; Dienstag (1) et Donnerstag (3) : ouverts, pas aujourd'hui.
export const BLOCKS = [
  kasten("Baustelle Nord", 2, "06:00-14:00", [P(1), P(2)]),
  kasten("Baustelle Süd", 2, "14:00-22:00", [P(3), OFFEN()]),
  kasten("Baustelle West", 2, "08:00-16:30", [OFFEN()]),
  kasten("Baustelle Ost", 3, "06:00-14:00", [OFFEN()]),
  kasten("Baustelle Mitte", 1, "06:00-14:00", [OFFEN()]),
];
export const WEEKS = [{ tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: BLOCKS }];
const LEUTE = [1, 2, 3, 4].map((n) => ({ id: `p00${n}`, name: `Person MA-00${n}`, kuerzel: `MA-00${n}` }));
const TAGE_ISO = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"];
// Anträge : 2 « eingereicht » (dont une absence avec motif et un montant — ni l'un ni l'autre ne doit sortir), 1 genehmigt, 1 abgelehnt.
export const ANTRAEGE = [
  { id: "a-ein-1", typ: "krank", status: "eingereicht", maId: "p004", name: "Person MA-004", von: "2026-12-21", bis: "2026-12-22", grund: "Grippe", betrag: 1234.56 },
  { id: "a-ein-2", typ: "urlaub", status: "eingereicht", maId: "p001", name: "Person MA-001", von: "2026-12-28", bis: "2026-12-30", grund: "Familienfeier" },
  { id: "a-gen-1", typ: "urlaub", status: "genehmigt", maId: "p002", name: "Person MA-002", von: "2026-12-24", bis: "2026-12-24" },
  { id: "a-abg-1", typ: "sonstiges", status: "abgelehnt", maId: "p003", name: "Person MA-003", von: "2026-12-25", bis: "2026-12-25", betrag: 99 },
];
export const STAND = () => ({
  weeks: WEEKS, week: WEEKS[0], sd: { mitarbeiter: LEUTE },
  verf: Object.fromEntries(LEUTE.map((l) => [l.id, Object.fromEntries(TAGE_ISO.map((t) => [t, "ja"]))])),
  antraege: ANTRAEGE,
  qualis: LEUTE.flatMap((l) => ["SIPO", "SAKRA"].map((n) => ({ maId: l.id, name: `Prüfungsschein ${n}`, ablauf: "2027-06-30" }))),
});
// Attendus tirés des DONNÉES (indépendamment du code testé) : cases vides des Kästen du jour ; Anträge « eingereicht ».
export const ERWARTET_SCHICHTEN = BLOCKS.filter((b) => b.titles[2] && b.pers.some((p) => !p.perDay[2].gemeldet)).length;   // = 2
export const ERWARTET_ANTRAEGE = ANTRAEGE.filter((a) => a.status === "eingereicht").length;                               // = 2

