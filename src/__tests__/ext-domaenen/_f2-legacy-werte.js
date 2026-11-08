// K4-F2-LEGACY (29.10.2026, #43 6492896406) — Plan F2, Legacy ohne Tor :
// je Domäne die Folge anlegen → ändern/entfernen → leeren, in der Form,
// die der Code schreibt (legacy/App.jsx, modules/anschlaege/repository.js,
// modules/durchfuehrung/logic.js dwKey/dsKey). Umlaute, null, Nachkommastellen,
// Felder außerhalb der Spezifikation.
export const F2_LEGACY = ["anwesen", "brett", "brettack", "durchfuehrung", "anschlaege", "anschlag_lesungen"];

export const F2_SCHLUESSEL = Object.freeze({
  anwesen: "state:anwesen", brett: "state:brett", brettack: "state:brettack",
  durchfuehrung: "state:durchfuehrung", anschlaege: "state:anschlaege", anschlag_lesungen: "state:anschlag_lesungen",
});

const T1 = "2026-10-26T07:00:00.000Z";
const T2 = "2026-10-27T15:30:00.000Z";

export const F2_WERTE = Object.freeze({
  // state:anwesen : { <Einsatz-ID tag_bi_d_pi> : { st, ts, grund, von } }
  anwesen: [
    { "26.10-01.11.2026_0_1_0": { st: "anwesend", ts: T1, von: "Jörg Müller" },
      "26.10-01.11.2026_0_1_1": { st: "abwesend", ts: T1, grund: "Stau auf der A3 — Köln", stunden: 7.75 } },
    { "26.10-01.11.2026_0_1_1": { st: "anwesend", ts: T2, grund: null },
      "26.10-01.11.2026_1_2_0": { st: "abwesend", ts: T2, grund: "krank (Ärztin)" } },
    {},
  ],
  // state:brett : das alte Schwarze Brett (Liste mit id)
  brett: [
    [{ id: "b-demo", text: "Sicherheitsunterweisung am Montag 08:00 im Lager — Teilnahme Pflicht.", ts: T1, von: "Geschäftsführung", wichtig: true },
      { id: "b-2", text: "Ölwechsel Fahrzeug 3", ts: T1, von: "Fuhrpark", wichtig: false, km: 12500.5 }],
    [{ id: "b-2", text: "Ölwechsel Fahrzeug 3 erledigt", ts: T2, von: "Fuhrpark", wichtig: false, km: 12500.5 },
      { id: "b-3", text: null, ts: T2, von: "Büro" }],
    [],
  ],
  // state:brettack : { <brettId> : { <leserId> : iso } }
  brettack: [
    { "b-demo": { "dorian-hellmann": T1 }, "b-2": {} },
    { "b-demo": { "dorian-hellmann": T1, "jörg-müller": T2 } },
    {},
  ],
  // state:durchfuehrung : { <Woche>_<Name> : { schichten : { b<block>:t<tag>:p<pi> : { st, … } } } }
  durchfuehrung: [
    { "26.10-01.11.2026_mueller_joerg": { schichten: { "b0:t1:p0": { st: "durchgefuehrt", von: "teamleiter", ts: T1 },
      "b0:t2:p0": { st: "nicht_durchgefuehrt", grund: "Gleissperre aufgehoben", ts: T1 } } },
      "26.10-01.11.2026_oezdemir_ayse": { schichten: { "b1:t1:p2": { st: "offen" } } } },
    { "26.10-01.11.2026_mueller_joerg": { schichten: { "b0:t1:p0": { st: "durchgefuehrt", von: "teamleiter", ts: T2, stunden: 8.25 } } } },
    {},
  ],
  // state:anschlaege : { items : [Anschlag], rufe : [clientRequestId] }
  anschlaege: [
    { items: [{ id: "a-1", titel: "Wichtig", text: "PSA tragen — Größe XL liegt im Lager", von: "Disposition", zielgruppe: "alle", ts: T1, gueltigBis: null },
      { id: "a-2", titel: "Aushang", text: "Grillfest", von: "Büro", zielgruppe: "alle", ts: T1, migriert: true }], rufe: ["r-1"] },
    { items: [{ id: "a-2", titel: "Aushang", text: "Grillfest fällt aus", von: "Büro", zielgruppe: "alle", ts: T2, migriert: true },
      { id: "a-3", titel: "Wichtig", text: "Neue Arbeitszeiten ab 1.11.", von: "Geschäftsführung", zielgruppe: "alle", ts: T2 }],
      rufe: ["r-1", "r-2"] },
    { items: [], rufe: [] },
  ],
  // state:anschlag_lesungen : { <anschlagId> : { <leserId> : iso } }
  anschlag_lesungen: [
    { "a-1": { "ma1": T1, "ma2": T1 }, "a-2": { "ma1": T1 } },
    { "a-1": { "ma1": T1 }, "a-3": { "jörg-müller": T2 } },
    {},
  ],
});
