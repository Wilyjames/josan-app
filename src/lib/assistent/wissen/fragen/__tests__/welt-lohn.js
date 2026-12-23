// S1-FRAGEN · monde inventé du LOHN (forme de la source lohnPruefung) : clés des Schichten « semaine_bloc_jour_poste ». Aucun montant.
export const quellen = () => ({
  lohnPruefung: {
    conf: {}, conf2: {}, durchfuehrung: {}, zeitbefunde: {}, konfig: { nurBestaetigt: true }, lnState: { "KW50|0|0": { st: "geprueft", ts: "2026-12-08T08:00:00Z", fileId: "x1" } },
    ist: {
      KW50_0_0_0: { von: "06:00", bis: "14:00", st: "ok", ts: "2026-12-07T15:00:00Z" }, KW50_0_1_0: { von: "06:00", bis: "13:00", st: "ok", ts: "2026-12-08T15:00:00Z" },
      KW50_0_2_0: { von: "06:00", bis: "12:00", st: "offen", ts: "2026-12-09T15:00:00Z" },
    },
    anwesen: {},
    klaerungen: [{ id: "k1", nummer: "K-2026-12-001", name: "Max Muster", monat: "2026-12", status: "offen", verworfen: false }, { id: "k2", nummer: "K-2026-11-001", name: "Beispiel Ben", monat: "2026-11", status: "offen", verworfen: false }],
    abschluss: { "2026-11": { status: "geschlossen", geschlossenAm: "2026-12-05T10:00:00Z", erzwungen: false } }, konstatPflicht: false, lnNachBox: false,
  },
  lohnExporte: [
    { typ: "DATEV", monat: "2026-12", mitarbeiter: "", personen: 2, ohneFreigabe: 1, kanal: "baustelle", ts: "2026-12-08T12:00:00Z" },
    { typ: "Nachweis", monat: "2026-12", mitarbeiter: "Max Muster", personen: null, ohneFreigabe: null, kanal: "baustelle", ts: "2026-12-09T12:00:00Z" },
  ],
});
