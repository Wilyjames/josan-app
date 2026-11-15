// ============================================================
//  NOMS-A (train 44, décisions M4 cgu2 + anl2, 15.11.2026) — LES 4 TABLES DE
//  NOMS DE L'IMPORT DE LA DISPO SORTENT DU CODE. L'INTERRUPTEUR VIT DANS LA
//  DONNÉE : la ligne app_config « dispo:import_namen » = {"version":1,"an":true,…}.
//  Pas de ligne, an absent ou an ≠ true : AUS = les constantes, mot pour mot.
//  an:true + donnée mal formée : erreur claire — jamais de repli silencieux.
//  Fiche : docs/schalter/dispo-import-alias-aus-daten.md. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  namenTabellen, namenTabellenAusZeilen, inNamenListe, namenZuordnen,
  NAMEN_ENTSCHIEDEN, FICHES_ANLEGEN, OHNE_FICHE, OFFEN_BLEIBEN,
  IMPORT_NAMEN_KEY, IMPORT_KONFIG_SQL,
} from "../wocheErsetzenPlan.js";

const DATEN = {
  version: 1,
  an: true,
  namenEntschieden: [{ von: "Testname Alt", nach: "Testname Neu", maId: "ma-t1", klausel: 1 }],
  fichesAnlegen: [{ name: "Testfiche Eins", klausel: 1 }],
  ohneFiche: ["Ohne Fiche T"],
  offenBleiben: ["Offen Bleibt T"],
};
const zeile = (value) => [{ key: IMPORT_NAMEN_KEY, value }];
const istRepli = (t) => {
  expect(t.namenEntschieden).toBe(NAMEN_ENTSCHIEDEN);
  expect(t.fichesAnlegen).toBe(FICHES_ANLEGEN);
  expect(t.ohneFiche).toBe(OHNE_FICHE);
  expect(t.offenBleiben).toBe(OFFEN_BLEIBEN);
};

describe("NOMS-A · l'interrupteur dans la ligne dispo:import_namen", () => {
  it("la requête ne lit QUE la ligne dispo:import_namen (une requête, une clé, pas read_from)", () => {
    expect(IMPORT_KONFIG_SQL).toBe("select key, value from public.app_config where key = 'dispo:import_namen'");
    expect(IMPORT_KONFIG_SQL).not.toMatch(/read_from/);
  });

  it("① sans ligne : AUS, les constantes du code, les mêmes objets", () => {
    istRepli(namenTabellenAusZeilen([]));
    istRepli(namenTabellenAusZeilen(null));
    istRepli(namenTabellenAusZeilen(zeile(null)));
    istRepli(namenTabellen(null, false));
  });

  it("② « an » absent : AUS, même si la donnée est là", () => {
    const { an, ...ohneAn } = DATEN;
    expect(an).toBe(true);
    istRepli(namenTabellenAusZeilen(zeile(ohneAn)));
  });

  it("③ an:false (ou tout autre chose que true) : AUS", () => {
    istRepli(namenTabellenAusZeilen(zeile({ ...DATEN, an: false })));
    istRepli(namenTabellenAusZeilen(zeile({ ...DATEN, an: "true" })));
    istRepli(namenTabellenAusZeilen(zeile({ ...DATEN, an: 1 })));
  });

  it("④ an:true + donnée valable : la donnée est lue, les constantes ne servent plus", () => {
    const t = namenTabellenAusZeilen(zeile(DATEN));
    expect(t.namenEntschieden).toEqual(DATEN.namenEntschieden);
    expect(t.fichesAnlegen).toEqual(DATEN.fichesAnlegen);
    expect(t.ohneFiche).toEqual(["Ohne Fiche T"]);
    expect(t.offenBleiben).toEqual(["Offen Bleibt T"]);
    expect(t.namenEntschieden).not.toBe(NAMEN_ENTSCHIEDEN);
    expect(Object.isFrozen(t.namenEntschieden)).toBe(true);
    // La valeur jsonb peut arriver en texte : elle est relue.
    expect(namenTabellenAusZeilen(zeile(JSON.stringify(DATEN))).ohneFiche).toEqual(["Ohne Fiche T"]);
    // Le rattachement suit la donnée : « Ohne Fiche T » n'est relié à rien, une constante n'agit plus.
    const woche = { blocks: [{ pers: [{ perDay: [{ gemeldet: "Ohne Fiche T" }, { gemeldet: OHNE_FICHE[OHNE_FICHE.length - 1] }] }] }] };
    const r = namenZuordnen(woche, [], t);
    expect(r.find((x) => x.roh === "Ohne Fiche T").art).toBe("ohne-fiche");
    expect(r.find((x) => x.roh === OHNE_FICHE[OHNE_FICHE.length - 1]).art).not.toBe("ohne-fiche");
    expect(inNamenListe(t.offenBleiben, "  Offen   Bleibt T ")).toBe(true);
  });

  it("⑤ an:true + donnée mal formée : erreur claire, jamais le repli", () => {
    expect(() => namenTabellenAusZeilen(zeile({ ...DATEN, version: 2 }))).toThrow(/dispo:import_namen : Version 2 unbekannt — Import gestoppt/);
    expect(() => namenTabellenAusZeilen(zeile({ ...DATEN, ohneFiche: undefined }))).toThrow(/Feld ohneFiche fehlt/);
    expect(() => namenTabellenAusZeilen(zeile({ ...DATEN, namenEntschieden: [{ von: "x" }] }))).toThrow(/von\/nach fehlt/);
    expect(() => namenTabellenAusZeilen(zeile({ ...DATEN, fichesAnlegen: [{}] }))).toThrow(/name fehlt/);
    expect(() => namenTabellenAusZeilen(zeile({ ...DATEN, offenBleiben: [3] }))).toThrow(/Text erwartet/);
    // Un texte qui n'est pas du JSON ne dit pas son « an » : erreur, pas AUS par défaut.
    expect(() => namenTabellenAusZeilen(zeile("{kaputt"))).toThrow(/Wert unlesbar/);
  });
});
