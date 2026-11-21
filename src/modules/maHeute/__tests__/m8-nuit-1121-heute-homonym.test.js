// ============================================================
//  M8.planung · nuit 21.11.2026 — « HEUTE » MONTRAIT LA SCHICHT DE L'HOMONYME.
//
//  Deux fiches portent le même nom (ma-1 et ma-2). Le Plan du Mitarbeiter
//  (ma/MaPlan.jsx:206) ne garde, sous mae:client, que les cases de SA fiche
//  (`istMeineSchicht` : le maId de la case contre celui de la session).
//  « Heute » (`heuteSchichten`, `wocheMoSo`) filtrait par le NOM seul : ma-2
//  voyait la Schicht de ma-1 comme la sienne, avec son bouton de check-in, et
//  son vrai collègue homonyme manquait dans « Team ».
//  Sous mae:client AUS : rien ne change (le nom, comme avant).
//  Verdict M6 (21.11) : le correctif passe SOUS UNE CLÉ NEUVE, AUS par défaut,
//  maheute:homonym_maid_1121. Clé AUS = la base, mae:client allumée ou non.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const AN = { wert: true }, KLE = { wert: true };
vi.mock("../../bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => AN.wert }));
vi.mock("../homonymSchalter.js", () => ({ HEUTE_HOMONYM: "maheute:homonym_maid_1121", heuteHomonymAn: () => KLE.wert }));

import { emptyBlock } from "../../../lib/woche.js";
import * as logik from "../logic.js";
import { weekEinsaetze } from "../../../lib/woche.js";
const { heuteSchichten, wocheMoSo } = logik;

const N = "Erfunden, Hans";
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (maId, d) => ({ perDay: Array(7).fill(null).map((_, i) => (i === d ? { ...leer(), funktion: "300 SAS", gemeldet: N, maId } : leer())) });
function kasten(titel, d, uhrzeit, maIds) {
  const b = emptyBlock();
  b.titles[d] = titel;
  b.days[d] = { ...b.days[d], uhrzeit, kunde: "Erfunden" };
  for (const id of maIds) b.pers.push(zeile(id, d));
  return b;
}
// mercredi 25.11.2026, 10:00 ; semaine du lundi 23.11
const JETZT = new Date(2026, 10, 25, 10, 0, 0);
const daten = (blocks) => ({ stammdaten: { mitarbeiter: [{ id: "ma-1", name: N }, { id: "ma-2", name: N }] },
  weeks: [{ tag: "23.11-29.11.26", monday: new Date(2026, 10, 23).toISOString(), blocks }] });

beforeEach(() => { AN.wert = true; KLE.wert = true; });

describe("Heute — deux fiches du même nom (clé du lot an, mae:client an)", () => {
  it("heuteSchichten ne rend que la Schicht de SA fiche", () => {
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1"]), kasten("ERFUNDEN-SUED", 2, "14:00-22:00", ["ma-2"])]);
    expect(heuteSchichten(d, N, "ma-2", JETZT).map((s) => s.baustelle)).toEqual(["ERFUNDEN-SUED"]);
    expect(heuteSchichten(d, N, "ma-1", JETZT).map((s) => s.baustelle)).toEqual(["ERFUNDEN-NORD"]);
  });

  it("l'homonyme du même Kasten est un collègue de l'équipe, pas moi", () => {
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1", "ma-2"])]);
    const meine = heuteSchichten(d, N, "ma-2", JETZT);
    expect(meine).toHaveLength(1);
    expect(meine[0].team.map((t) => t.name)).toEqual([N]);
  });

  it("wocheMoSo ne compte que SES Schichten du jour", () => {
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1"]), kasten("ERFUNDEN-SUED", 2, "14:00-22:00", ["ma-2"])]);
    const mi = wocheMoSo(d, N, JETZT, "ma-2").find((t) => t.idx === 2);
    expect(mi.schichten.map((s) => s.baustelle)).toEqual(["ERFUNDEN-SUED"]);
  });

  it("témoin : une case sans maId (import ancien) reste rendue par le nom", () => {
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [""])]);
    expect(heuteSchichten(d, N, "ma-2", JETZT)).toHaveLength(1);
  });

  it("témoin : mae:client AUS — le nom seul, comme avant", () => {
    AN.wert = false;
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1"]), kasten("ERFUNDEN-SUED", 2, "14:00-22:00", ["ma-2"])]);
    expect(heuteSchichten(d, N, "ma-2", JETZT)).toHaveLength(2);
    expect(wocheMoSo(d, N, JETZT, "ma-2").find((t) => t.idx === 2).schichten).toHaveLength(2);
  });
});

describe("Heute — clé du lot AUS (défaut) : la base, mae:client allumée", () => {
  beforeEach(() => { KLE.wert = false; AN.wert = true; });

  it("heuteSchichten rend les deux Schichten du nom, comme la base", () => {
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1"]), kasten("ERFUNDEN-SUED", 2, "14:00-22:00", ["ma-2"])]);
    expect(heuteSchichten(d, N, "ma-2", JETZT).map((s) => s.baustelle)).toEqual(["ERFUNDEN-NORD", "ERFUNDEN-SUED"]);
  });

  it("l'homonyme du même Kasten n'est pas dans l'équipe, comme la base", () => {
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1", "ma-2"])]);
    const meine = heuteSchichten(d, N, "ma-2", JETZT);
    expect(meine).toHaveLength(2);
    expect(meine[0].team).toEqual([]);
  });

  it("wocheMoSo compte les deux Schichten du nom, avec ou sans maId passé", () => {
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1"]), kasten("ERFUNDEN-SUED", 2, "14:00-22:00", ["ma-2"])]);
    const mit = wocheMoSo(d, N, JETZT, "ma-2"), ohne = wocheMoSo(d, N, JETZT);
    expect(mit.find((t) => t.idx === 2).schichten).toHaveLength(2);
    expect(JSON.stringify(mit)).toBe(JSON.stringify(ohne));
  });
});

// R9 local (21.11) : sous la clé, la carte « weitere Schichten » de Heute montrait encore la Schicht de l'homonyme —
// elle vient de la Mappe (lib/sakra-mappe.js), lue par le nom. Heute retire de CETTE liste les Schichten de l'autre fiche.
describe("Heute — la liste de la Mappe (lue par le nom) sans les Schichten de l'autre fiche", () => {
  const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1"]), kasten("ERFUNDEN-SUED", 2, "14:00-22:00", ["ma-2"]), kasten("ERFUNDEN-ALT", 2, "18:00-20:00", [""])]);
  const mappe = () => weekEinsaetze(d.weeks[0]).filter((e) => e.name === N).map((e) => ({ einsatz: { id: e.id, weekTag: e.weekTag, baustelle: e.baustelle } }));

  it("clé an : la Schicht de l'autre fiche tombe ; la mienne et la case sans maId restent", () => {
    const liste = mappe();
    expect(liste.map((s) => s.einsatz.baustelle)).toEqual(["ERFUNDEN-NORD", "ERFUNDEN-SUED", "ERFUNDEN-ALT"]);
    expect(logik.ohneHomonymSchichten(liste, d, N, "ma-1").map((s) => s.einsatz.baustelle)).toEqual(["ERFUNDEN-NORD", "ERFUNDEN-ALT"]);
    expect(logik.ohneHomonymSchichten(liste, d, N, "ma-2").map((s) => s.einsatz.baustelle)).toEqual(["ERFUNDEN-SUED", "ERFUNDEN-ALT"]);
  });

  it("clé AUS, mae:client AUS, session sans fiche : la MÊME liste (même référence)", () => {
    const liste = mappe();
    KLE.wert = false; expect(logik.ohneHomonymSchichten(liste, d, N, "ma-1")).toBe(liste);
    KLE.wert = true; AN.wert = false; expect(logik.ohneHomonymSchichten(liste, d, N, "ma-1")).toBe(liste);
    AN.wert = true; expect(logik.ohneHomonymSchichten(liste, d, N, "")).toBe(liste);
    expect(logik.ohneHomonymSchichten(null, d, N, "ma-1")).toBe(null);
  });
});

describe("l'interrupteur lu pour de vrai", () => {
  it("absent = AUS ; seule la valeur « an » allume", async () => {
    const { _readFromFuerBank } = await vi.importActual("../../../data/backendFlag.js");
    const echt = await vi.importActual("../homonymSchalter.js");
    expect(echt.HEUTE_HOMONYM).toBe("maheute:homonym_maid_1121");
    _readFromFuerBank({}); expect(echt.heuteHomonymAn()).toBe(false);
    _readFromFuerBank({ [echt.HEUTE_HOMONYM]: "true" }); expect(echt.heuteHomonymAn()).toBe(false);
    _readFromFuerBank({ [echt.HEUTE_HOMONYM]: "an" }); expect(echt.heuteHomonymAn()).toBe(true);
    _readFromFuerBank({});
  });
});
