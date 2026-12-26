// ERFAHRUNG 26.12.2026 : eine erfundene Woche und erfundene Lehren in echter Größe. Kein echter Name.
export const MO = "2026-12-28", HEUTE = "2026-12-30";   // Mittwoch der Woche
const tage = (an, kunde, status = "") => Array.from({ length: 7 }, (_, d) => (an.includes(d) ? { uhrzeit: "07:00-15:00", kunde, status } : {}));
export const kasten = (name, an, kunde, funktionen = ["Sakra"], mat = [], status = "") => ({ titles: Array(7).fill(name), days: tage(an, kunde, status), mat,
  pers: funktionen.map((f) => ({ perDay: Array.from({ length: 7 }, (_, d) => (an.includes(d) ? { funktion: f, gemeldet: "Max Muster" } : {})) })) });
export const lehre = (id, bereich, geltung, text, am = "2026-10-01T08:00:00.000Z") => ({ id, bereich, geltung, text, am, aktion: null, autor: "Max Muster", autorRolle: "teamleiter", ereignisse: [], quelle: { verlaufIds: ["v1"], dokumente: [] } });
export const WOCHE = { tag: "KW53-26", monday: MO, blocks: [
  kasten("Musterstadt", [0, 1], "Kunde A"), kasten("Beispielheim", [4], "Kunde A", ["Sakra", "SiPo"]), kasten("Testdorf", [3], "Kunde B", ["SiPo"], [{ tag: 3, name: "Warnleuchte", menge: 4 }]),
  kasten("Beispielheim", [5], "Kunde C"), kasten("Probeort", [2], "Kunde D", ["Sakra"], [], "Storniert")] };
export const LEHREN = [
  lehre("a-ln", "ln", { kunde: "Kunde A" }, "Unterschrift gleich vor Ort holen."), lehre("a-plan", "plan", { kunde: "Kunde A" }, "Immer fünf Leute einplanen."),
  lehre("c-plan", "plan", { kunde: "Kunde C" }, "Zufahrt nur über das Nordtor."), lehre("b-mat", "material", { kunde: "Kunde B", material: "Warnleuchte" }, "Zwei Akkus mehr mitgeben."),
  lehre("sipo", "plan", { funktion: "SiPo" }, "Erst einweisen, dann Gleis betreten."), lehre("d-ln", "ln", { kunde: "Kunde D" }, "Zwei Ausdrucke mitnehmen."),
  lehre("dopp", "unterkunft", { kunde: "Kunde A" }, "Unterschrift gleich vor Ort holen."), lehre("a-alt", "material", { kunde: "Kunde A", material: "Horn" }, "Hörner vorher prüfen."),
];
/** 60 Baustellen, 400 Lehren, 12 Leute je Kasten : mehr, als der Betrieb heute hat. */
export const GROSS = { week: { tag: "KW53-26", monday: MO, blocks: Array.from({ length: 60 }, (_, i) => kasten(`Ort ${i}`, [i % 7, (i + 2) % 7], `Kunde ${i % 25}`, Array(12).fill(0).map((__, j) => (j % 3 ? "SiPo" : "Sakra")))) },
  lehren: Array.from({ length: 400 }, (_, i) => lehre(`g${i}`, ["ln", "unterkunft", "material", "plan"][i % 4], i % 5 ? { kunde: `Kunde ${i % 40}` } : { funktion: i % 2 ? "SiPo" : "Bediener" }, `Lehre Nummer ${i} mit einem Satz.`)) };
