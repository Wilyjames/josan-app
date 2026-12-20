// V2-RACCORD LOT 4 · aide de banc : un état « déjà chargé » RÉALISTE et INVENTÉ (aucune personne réelle) — semaine KW 51/2026,
// quatre Kästen (Baustellen Nord, Süd, Ost, West), équipes SIPO + SAKRA, une personne planifiée deux fois la même nuit,
// un poste ouvert, une Schicht de jour à 6 Std. de repos d'une nuit.
const kasten = (titel, tage, leute, soll) => {
  const days = Array.from({ length: 7 }, () => ({}));
  const titles = Array(7).fill("");
  for (const [t, uhr] of tage) { days[t] = { uhrzeit: uhr }; titles[t] = titel; }
  return { titles, days, soll, pers: leute.map(([funktion, wer]) => ({ perDay: Array.from({ length: 7 }, (_, i) => {
    const z = tage.find(([t]) => t === i);
    if (!z) return {};
    const w = typeof wer === "function" ? wer(i) : wer;
    return w ? { gemeldet: w[0], maId: w[1], funktion } : { funktion };
  }) })) };
};
export const PERSONEN = [["MA-01", "e01"], ["MA-02", "e02"], ["MA-03", "e03"], ["MA-04", "e04"], ["MA-05", "e05"], ["MA-06", "e06"]];
export function echtWoche() {
  return { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [
    kasten("Nord", [[0, "22:00-06:00"], [1, "22:00-06:00"]], [["SIPO", PERSONEN[0]], ["SAKRA", PERSONEN[1]]], [{ funktion: "SIPO", anzahl: 1 }, { funktion: "SAKRA", anzahl: 1 }]),
    kasten("Süd", [[0, "22:00-06:00"]], [["SIPO", PERSONEN[0]], ["SAKRA", PERSONEN[2]]], [{ funktion: "SIPO", anzahl: 1 }, { funktion: "SAKRA", anzahl: 1 }]),
    kasten("Ost", [[2, "06:00-14:00"]], [["SIPO", PERSONEN[3]], ["SAKRA", null]], [{ funktion: "SIPO", anzahl: 1 }, { funktion: "SAKRA", anzahl: 1 }]),
    kasten("West", [[3, "08:00-16:30"]], [["SIPO", PERSONEN[4]], ["SAKRA", PERSONEN[5]]], [{ funktion: "SIPO", anzahl: 1 }, { funktion: "SAKRA", anzahl: 1 }]),
  ] };
}
// LOT 4b : le registre des titres (juges sans paie) — SIPO pour MA-01/04/05, SAKRA pour MA-02/03/06, valables jusqu'en 2027.
export const QUALIS = [["e01", "SIPO"], ["e04", "SIPO"], ["e05", "SIPO"], ["e02", "SAKRA"], ["e03", "SAKRA"], ["e06", "SAKRA"]]
  .map(([maId, name]) => ({ maId, name: `Prüfungsschein ${name}`, ablauf: "2027-06-30" }));
export function echtStand(extra = {}) {
  const weeks = [echtWoche()];
  return {
    weeks, week: weeks[0], sd: { mitarbeiter: PERSONEN.map(([k, id]) => ({ id, name: `Person ${k}`, kuerzel: k })) },
    verf: Object.fromEntries(PERSONEN.map(([, id]) => [id, { "2026-12-14": "ja", "2026-12-15": "ja", "2026-12-16": "ja", "2026-12-17": "ja" }])),
    antraege: [], qualis: QUALIS.map((q) => ({ ...q })), ...extra,
  };
}
