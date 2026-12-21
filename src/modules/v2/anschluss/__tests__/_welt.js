// V2-RACCORD · aide de banc : l'état « déjà chargé » d'une app FICTIVE (sites A et B, personnes m1 et m2). Tout inventé.
export function woche({ kompakt = false } = {}) {
  const kasten = (titel, leute, soll) => {
    const days = Array.from({ length: 7 }, () => ({}));
    days[0] = { uhrzeit: "22:00-06:00" };
    const titles = Array(7).fill(""); titles[0] = titel;
    return { titles, days, soll, pers: leute.map(([gemeldet, funktion, maId]) => ({ perDay: [{ gemeldet, funktion, maId }, {}, {}, {}, {}, {}, {}] })) };
  };
  const w = { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [
    kasten("A", [["P1", "100 SI", "m1"]], [{ funktion: "100 SI", anzahl: 1 }]),
    kasten("B", [["P2", "100 SI", "m2"]], [{ funktion: "100 SI", anzahl: 1 }]),
  ] };
  if (!kompakt) return w;
  // forme stockée (plan:week:<tag>) : t/d/p/sl, positions de woche.js:596-650
  return { tag: w.tag, monday: w.monday, blocks: w.blocks.map((b) => ({
    t: b.titles, d: b.days.map((d) => (d.uhrzeit ? [d.uhrzeit, "", "", "", "", "", ""] : null)),
    p: b.pers.map((p) => p.perDay.map((z) => (z.gemeldet ? [z.funktion, z.gemeldet, "", "", z.maId, "", ""] : null))), sl: b.soll })) };
}
export const richter = {
  qualifikationFuer: () => "ja", abwesenheitAm: () => null, schulungAm: () => null, maPlanbar: () => ({ planbar: true }),
};
export const werkzeuge = {
  artikelStand: (a) => ({ imLager: Number(a.bestand) || 0, jeBaustelle: {}, defekt: 0, bestand: Number(a.bestand) || 0 }),
  materialVerlauf: () => [], fuehrerscheinStatus: () => ({ fahrbereit: true }), fahrzeugNutzungssperre: () => null, sitzplaetze: () => 5,
};
export function app(extra = {}) {
  return {
    weeks: [woche()], sd: { mitarbeiter: [{ id: "m1", name: "P1", kuerzel: "P1" }, { id: "m2", name: "P2", kuerzel: "P2" }] },
    qualis: [], antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [],
    verf: { m1: { "2026-12-14": "ja" }, m2: { "2026-12-14": "ja" } },
    fuhrpark: { fahrzeuge: [{ id: "V1", kennzeichen: "V-1", status: "verfuegbar" }], zuordnungen: [] }, fuehrerscheine: { m1: {}, m2: {} },
    unterkuenfte: [{ id: "H1", name: "Haus 1", baustelle: "A", plaetze: 2, status: "Aktiv", belegungen: [] }],
    material: { inventar: [{ id: "a1", name: "Kegel", bestand: 10 }], bewegungen: [] },
    vertretungsplan: { von: "2026-12-14", bis: "2026-12-20", funktionen: [], tage: [] },
    katalog: { zeilen: [{ id: "k1", stufe: 2 }], gelesen_am: "2026-12-14T08:00:00Z" },
    ...extra,
  };
}
export const OPT = { von: "2026-12-14", bis: "2026-12-14", richter, werkzeuge };
