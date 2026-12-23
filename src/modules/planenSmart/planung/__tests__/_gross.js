// Banc S6-PLANEN : une grande semaine INVENTÉE (200 personnes, 25 Baustellen), pour la vitesse et l'égalité des lectures.
export function gross(nMa = 200, nB = 25) {
  const T = Array.from({ length: 9 }, (_, i) => `2026-12-${20 + i}`), ids = Array.from({ length: nMa }, (_, i) => `m${i}`);
  const sd = { mitarbeiter: ids.map((id, i) => ({ id, name: `Person ${String.fromCharCode(65 + i % 26)}${i}`, start: `Weg ${i}, 76870 Ort` })) };
  const blocks = Array.from({ length: nB }, (_, b) => ({ addr: `Str ${b}, 1 Ort`, titles: Array(7).fill(`Bau ${b}`), days: Array.from({ length: 7 }, () => ({ uhrzeit: b % 2 ? "08:00-16:00" : "22:00-06:00", kunde: "K" })), pers: Array.from({ length: 6 }, (_, p) => ({ perDay: Array.from({ length: 7 }, (_, d) => { const i = (b * 6 + p) % nMa; return d < 5 ? { funktion: p % 3 ? "100 SI" : "150 SA", gemeldet: p === 5 ? "" : sd.mitarbeiter[i].name, maId: p === 5 ? "" : ids[i], abgerechnet: "" } : {}; }) })) }));
  const week = { tag: "KW52-2026", monday: new Date(2026, 11, 21), blocks };
  const stand = { weeks: [week], week: null, sd, verf: Object.fromEntries(ids.map((id) => [id, Object.fromEntries(T.map((t) => [t, "ja"]))])), antraege: [], qualis: ids.flatMap((maId) => ["SIPO", "SAKRA"].map((f) => ({ maId, name: `Prüfungsschein ${f}`, ablauf: "2027-12-31" }))), maDokumente: [], dokumentTypen: [], schulungen: [],
    fuhrpark: { fahrzeuge: Array.from({ length: 40 }, (_, i) => ({ id: `f${i}`, kennzeichen: `XX-S ${i}`, status: "verfuegbar", sitze: 9, tuevBis: "2027-12-31" })), zuordnungen: Array.from({ length: 25 }, (_, i) => ({ id: `z${i}`, fahrzeugId: `f${i}`, mitarbeiterId: ids[i * 6], von: "2026-12-20", bis: "2026-12-28" })) },
    unterkuenfte: [], material: { inventar: [], bewegungen: [] }, fuehrerscheine: Object.fromEntries(ids.map((id) => [id, { nummer: "N", klassen: ["B"], gueltigBis: "2030-01-01" }])) };
  return { stand, week };
}
