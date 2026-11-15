// ============================================================
//  NOMS-A (train 44, décision M4 cgu2, 15.11.2026) — LES 4 TABLES DE NOMS
//  DE L'IMPORT DE LA DISPO SORTENT DU CODE, DERRIÈRE UN INTERRUPTEUR.
//  read_from["dispo:import_alias_aus_daten"] : AUS (défaut) = les constantes
//  du code, mot pour mot ; EIN = la ligne app_config « dispo:import_namen »
//  (JSON, version 1), ou une erreur claire — jamais de repli silencieux.
//  Fiche : docs/schalter/dispo-import-alias-aus-daten.md. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  namenTabellen, namenTabellenAusZeilen, inNamenListe, namenZuordnen,
  NAMEN_ENTSCHIEDEN, FICHES_ANLEGEN, OHNE_FICHE, OFFEN_BLEIBEN,
  IMPORT_ALIAS_SCHALTER, IMPORT_NAMEN_KEY, IMPORT_KONFIG_SQL,
} from "../wocheErsetzenPlan.js";

const DATEN = {
  version: 1,
  namenEntschieden: [{ von: "Testname Alt", nach: "Testname Neu", maId: "ma-t1", klausel: 1 }],
  fichesAnlegen: [{ name: "Testfiche Eins", klausel: 1 }],
  ohneFiche: ["Ohne Fiche T"],
  offenBleiben: ["Offen Bleibt T"],
};
const zeilen = (an, daten) => [
  { key: "read_from", value: an ? { [IMPORT_ALIAS_SCHALTER]: "an" } : {} },
  ...(daten === undefined ? [] : [{ key: IMPORT_NAMEN_KEY, value: daten }]),
];

describe("NOMS-A · dispo:import_alias_aus_daten", () => {
  it("① AUS : les 4 tables sont les constantes du code, mot pour mot (le repli)", () => {
    const t = namenTabellen(null, false);
    expect(t.namenEntschieden).toBe(NAMEN_ENTSCHIEDEN);
    expect(t.fichesAnlegen).toBe(FICHES_ANLEGEN);
    expect(t.ohneFiche).toBe(OHNE_FICHE);
    expect(t.offenBleiben).toBe(OFFEN_BLEIBEN);
    // AUS même si une donnée existe : la donnée n'est pas lue.
    const z = namenTabellenAusZeilen(zeilen(false, DATEN));
    expect(z.namenEntschieden).toBe(NAMEN_ENTSCHIEDEN);
    // Aucune ligne du tout = AUS.
    expect(namenTabellenAusZeilen([]).ohneFiche).toBe(OHNE_FICHE);
    expect(namenTabellenAusZeilen(null).offenBleiben).toBe(OFFEN_BLEIBEN);
    expect(IMPORT_KONFIG_SQL).toContain("public.app_config");
  });

  it("② EIN + donnée : la donnée est lue, et les constantes ne servent plus", () => {
    const t = namenTabellenAusZeilen(zeilen(true, DATEN));
    expect(t.namenEntschieden).toEqual(DATEN.namenEntschieden);
    expect(t.fichesAnlegen).toEqual(DATEN.fichesAnlegen);
    expect(t.ohneFiche).toEqual(["Ohne Fiche T"]);
    expect(t.offenBleiben).toEqual(["Offen Bleibt T"]);
    expect(t.namenEntschieden).not.toBe(NAMEN_ENTSCHIEDEN);
    expect(Object.isFrozen(t.namenEntschieden)).toBe(true);
    // La valeur jsonb peut arriver en texte : elle est relue.
    expect(namenTabellenAusZeilen([{ key: "read_from", value: JSON.stringify({ [IMPORT_ALIAS_SCHALTER]: "an" }) },
      { key: IMPORT_NAMEN_KEY, value: JSON.stringify(DATEN) }]).ohneFiche).toEqual(["Ohne Fiche T"]);
    // Le rattachement suit la donnée : « Ohne Fiche T » n'est relié à rien, une constante n'agit plus.
    const woche = { blocks: [{ pers: [{ perDay: [{ gemeldet: "Ohne Fiche T" }, { gemeldet: OHNE_FICHE[OHNE_FICHE.length - 1] }] }] }] };
    const r = namenZuordnen(woche, [], t);
    expect(r.find((x) => x.roh === "Ohne Fiche T").art).toBe("ohne-fiche");
    expect(r.find((x) => x.roh === OHNE_FICHE[OHNE_FICHE.length - 1]).art).not.toBe("ohne-fiche");
    expect(inNamenListe(t.offenBleiben, "  Offen   Bleibt T ")).toBe(true);
  });

  it("③ EIN sans donnée valable : erreur claire, jamais de repli silencieux", () => {
    expect(() => namenTabellenAusZeilen(zeilen(true))).toThrow(/dispo:import_namen : Daten fehlen — Import gestoppt/);
    expect(() => namenTabellenAusZeilen(zeilen(true, { ...DATEN, version: 2 }))).toThrow(/Version 2 unbekannt/);
    expect(() => namenTabellenAusZeilen(zeilen(true, { ...DATEN, ohneFiche: undefined }))).toThrow(/Feld ohneFiche fehlt/);
    expect(() => namenTabellenAusZeilen(zeilen(true, { ...DATEN, namenEntschieden: [{ von: "x" }] }))).toThrow(/von\/nach fehlt/);
    expect(() => namenTabellenAusZeilen(zeilen(true, { ...DATEN, fichesAnlegen: [{}] }))).toThrow(/name fehlt/);
    expect(() => namenTabellenAusZeilen(zeilen(true, { ...DATEN, offenBleiben: [3] }))).toThrow(/Text erwartet/);
    expect(() => namenTabellenAusZeilen([{ key: "read_from", value: { [IMPORT_ALIAS_SCHALTER]: "an" } }, { key: IMPORT_NAMEN_KEY, value: "{kaputt" }]))
      .toThrow(/Daten fehlen/);
  });
});
