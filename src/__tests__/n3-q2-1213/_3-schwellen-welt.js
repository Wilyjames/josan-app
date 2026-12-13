// N3 · Q2 reste (13.12.2026), point 3 — une réponse INVENTÉE de zwilling_regler_ziel (forme exacte du serveur).
const rj = (schritte) => {
  const anzahl = schritte.reduce((s, x) => s + x.anzahl, 0);
  const spaet = schritte.reduce((s, x) => s + x.spaet, 0);
  return { schritte, anzahl, spaet, quote: anzahl ? Math.round((1000 * (anzahl - spaet)) / anzahl) / 10 : null, tage: 28 };
};
const s = (nr, frist, anzahl, spaet) => ({ nr, frist, anzahl, spaet });
export const IST = rj([s(1, 5, 12, 0), s(2, 2, 12, 6), s(3, 3, 5, 1)]);
const WOCHEN_Q = [70, 72, 80, 84, 78, 76, 82, 74, 79, 81];
export function ziel({ sollHerkunft = "leitung", sollWert = 95, wochen = WOCHEN_Q } = {}) {
  return {
    objektiv: "ablauf_fristgerecht:aufnahme", modell: "aufnahme", name: "Baustellenaufnahme", ist: IST,
    wochen: wochen.map((q, i) => ({ woche: `2026-${String(9 + Math.floor(i / 4)).padStart(2, "0")}-${String(1 + (i % 4) * 7).padStart(2, "0")}`, anzahl: 5, quote: q })),
    erreichbar: 81.5, soll: { wert: sollWert, herkunft: sollHerkunft },
    parameter: [
      { art: "schritt", element: "aufnahme#1", nr: 1, titel: "Unterlagen prüfen", frist: { wert: 5, einheit: "werktage", herkunft: "leitung" },
        varianten: [{ wert: 4, rejeu: rj([s(1, 4, 12, 1), s(2, 2, 12, 6), s(3, 3, 5, 1)]) }, { wert: 6, rejeu: rj([s(1, 6, 12, 0), s(2, 2, 12, 6), s(3, 3, 5, 1)]) }, { wert: 7, rejeu: rj([s(1, 7, 12, 0), s(2, 2, 12, 6), s(3, 3, 5, 1)]) }] },
      { art: "schritt", element: "aufnahme#2", nr: 2, titel: "Freigeben", frist: { wert: 2, einheit: "werktage", herkunft: "abgeleitet" },
        varianten: [{ wert: 1, rejeu: rj([s(1, 5, 12, 0), s(2, 1, 12, 9), s(3, 3, 5, 1)]) }, { wert: 3, rejeu: rj([s(1, 5, 12, 0), s(2, 3, 12, 2), s(3, 3, 5, 1)]) }, { wert: 4, rejeu: rj([s(1, 5, 12, 0), s(2, 4, 12, 0), s(3, 3, 5, 1)]) }] },
      { art: "schritt", element: "aufnahme#3", nr: 3, titel: "Abschließen", frist: { wert: 3, einheit: "werktage", herkunft: "abgeleitet" },
        varianten: [{ wert: 2, rejeu: rj([s(3, 2, 5, 3)]) }, { wert: 4, rejeu: rj([s(3, 4, 5, 0)]) }, { wert: 5, rejeu: rj([s(3, 5, 5, 0)]) }] },
    ],
    gemessen_am: "2026-12-13T08:00:00Z",
  };
}
export const LESEN = (darf) => ({ ziele: [{ modell: "aufnahme", name: "Baustellenaufnahme", ist: IST, soll: 95 }], matrix: [], fristen: [], szenarien: [], verlauf: [], darf_regeln: darf, darf_autonomie: darf, tag: "2026-12-13" });
export { rj, s };
