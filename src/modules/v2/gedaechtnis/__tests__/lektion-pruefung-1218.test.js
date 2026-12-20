// V2 · R9.3 (fenêtre V2, 18.12.2026) — contrôle de charge, règle « pas de groupe de comparaison artificiel », première leçon
// réelle « départs de nuit » en lecture. Concept 15.2 ; E2-250 à E2-255.
import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { lastKontrolle, planPruefen, KEINE_KONTROLLGRUPPE, nachtAbfahrtLektion, NACHT_FRAGE } from "../lektionPruefung.js";
import { berlinMinuten } from "../../kern/zeit.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

describe("① la charge de la période est une condition comparable (E2-254)", () => {
  it("plus calme après → le gain peut venir de là ; comparable ; non mesuré → non confirmable", () => {
    expect(lastKontrolle({ vorher: [{ last: 40 }, { last: 44 }], nachher: [{ last: 30 }, { last: 32 }], toleranz: 0.1 }))
      .toEqual({ zustand: "ruhiger", vorher: 42, nachher: 31, text: "Nachher weniger Last (42 → 31): der Gewinn kann aus der ruhigeren Zeit kommen" });
    expect(lastKontrolle({ vorher: [{ last: 40 }], nachher: [{ last: 42 }], toleranz: 0.1 }).zustand).toBe("vergleichbar");
    expect(lastKontrolle({ vorher: [{ last: 40 }], nachher: [{ last: 60 }], toleranz: 0.1 }).zustand).toBe("belasteter");
    expect(lastKontrolle({ vorher: [{ last: 40 }], nachher: [{}], toleranz: 0.1 }).zustand).toBe("nicht_gemessen");
    expect(lastKontrolle({ vorher: [{ last: 40 }], nachher: [{ last: 40 }] }).text).toBe("Last der Zeiträume nicht gemessen – Lektion nicht bestätigbar");
  });
});

describe("② jamais de groupe de comparaison artificiel (E2-255)", () => {
  it("un plan qui retarde une mesure nécessaire est refusé, avec la règle", () => {
    expect(planPruefen({ massnahmeVerzoegert: true })).toEqual({ ok: false, grund: KEINE_KONTROLLGRUPPE });
    expect(planPruefen({ kontrollgruppeKuenstlich: true }).ok).toBe(false);
    expect(planPruefen({})).toEqual({ ok: true, grund: null });
  });
});

describe("③ première leçon réelle : départs de nuit (E2-250…253)", () => {
  const n = (tag, uhr) => berlinMinuten(tag, uhr);
  const A = [
    { id: "a1", abfahrt: n("2026-12-14", "21:30"), bestaetigtVorMin: 600, umgeplant: false, abgeschlossen: true, ortTyp: "Autobahn", transport: "Bus" },
    { id: "a2", abfahrt: n("2026-12-15", "21:30"), bestaetigtVorMin: 700, umgeplant: false, abgeschlossen: true, ortTyp: "Autobahn", transport: "Bus" },
    { id: "a3", abfahrt: n("2026-12-16", "21:30"), bestaetigtVorMin: 30, umgeplant: true, abgeschlossen: true, ortTyp: "Autobahn", transport: "Bus" },
    { id: "a4", abfahrt: n("2026-12-17", "21:30"), bestaetigtVorMin: 20, umgeplant: null, abgeschlossen: true, ortTyp: "Autobahn", transport: "Bus" },
    { id: "a5", abfahrt: n("2026-12-17", "22:00"), bestaetigtVorMin: 600, umgeplant: false, abgeschlossen: false, ortTyp: "Autobahn", transport: "Bus" },
    { id: "a6", abfahrt: n("2026-12-17", "23:00"), bestaetigtVorMin: null, umgeplant: true, abgeschlossen: true, ortTyp: "Autobahn", transport: "Bus" },
    { id: "a7", abfahrt: n("2026-12-18", "05:00"), bestaetigtVorMin: 300, umgeplant: true, abgeschlossen: true, ortTyp: "Stadt", transport: "Pkw" },
    { id: "t1", abfahrt: n("2026-12-18", "12:00"), bestaetigtVorMin: 600, umgeplant: false, abgeschlossen: true, ortTyp: "Stadt", transport: "Pkw" },
  ];
  it("sans données de transport → « nicht gelesen », aucune leçon ; sans seuil « früh » → aucune leçon", () => {
    expect(nachtAbfahrtLektion(null)).toEqual({ gelesen: false, frage: NACHT_FRAGE, gruppen: [], text: "Transportdaten nicht gelesen – keine Lektion" });
    expect(nachtAbfahrtLektion(A).text).toBe("Grenze für „früh bestätigt“ nicht festgelegt – keine Lektion");
  });
  it("par type de site et transport ; jour exclu ; cas ouverts ou sans donnée jamais comptés comme succès", () => {
    const r = nachtAbfahrtLektion(A, { fruehMin: 120, revisionAm: n("2027-01-15", "09:00") });
    expect(r.gruppen.map((g) => g.text)).toEqual([
      "Autobahn · Bus: früh bestätigt 2 von 2 ohne Umplanung · spät bestätigt 0 von 1 ohne Umplanung · Zusammenhang, kein Beleg für eine Wirkung",
      "Stadt · Pkw: früh bestätigt 0 von 1 ohne Umplanung · spät bestätigt keine auswertbaren Fälle · Zusammenhang, kein Beleg für eine Wirkung",
    ]);
    const bus = r.gruppen[0];
    expect(bus.frueh.ausgeschlossen).toEqual([{ id: "a5", grund: "nicht abgeschlossen" }]);
    expect(bus.spaet.ausgeschlossen).toEqual([{ id: "a4", grund: "ohne Daten" }]);
    expect(bus.ohneBestaetigung).toEqual(["a6"]);
    expect(bus.frueh.vollstaendig).toBe(true);
    expect(bus.frueh.verantwortlich).toBe("einsatzleiter");
    expect(r.regel).toBe(KEINE_KONTROLLGRUPPE);
  });
  it("pur", () => expect(reinheit(resolve(__dirname, "../lektionPruefung.js"), { erlaubtUnter: resolve(__dirname, "../..") }).verboten).toEqual([]));
});
