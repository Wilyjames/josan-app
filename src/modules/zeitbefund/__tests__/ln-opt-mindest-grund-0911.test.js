// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG ⑨ — UNTER DEM 8-H-MINIMUM BRAUCHT DAS DECOMPTE DES LOHN-MANAGERS EINEN GRUND.
//  Wilfrid (QCM) : « sa saisie gagne, MAIS il faut un RAPPEL et un MOTIF OBLIGATOIRE pour que ça passe ».
//  Die Kette : die Porte (zeitbefundRepository.abrechnungSetzen / abrechnungNachtragen) verweigert ohne Grund ;
//  mit Grund : gespeichert, im Verlauf, und die Paie zahlt 6 h (kein Boden). Datiert ab 09.11.2026 wie der Boden (« mindestGrundAb » verschiebt).
//  Mutant : MINDEST_GRUND_PFLICHT = false.
//  MONDE INVENTÉ : « Testperson Fiktiv », Baustelle « OT-PRÜFSTAND », Woche 14.12.2026.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { normSd, netMinutes, statusWirkung } from "../../../lib/lohn.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { emptyBlock } from "../../../lib/woche.js";
import { eKey } from "../adapter.js";
import { zeitbefundId } from "../logic.js";
import { befundKarte } from "../leser.js";
import { abrechnungVon } from "../abrechnung.js";
import { zeitbefundRepository } from "../repository.js";
import { berechneLohnMonat } from "../../lohn/logic.js";
import { MINDEST_OHNE_GRUND, mindestGrundPflicht, mindestGrundFehler } from "../../lohn/mindestGrund.js";

const TAG = "14.12-20.12.26";
const MONTAG_D = new Date(2026, 11, 14).toISOString();
const MONTAG = "2026-12-14";
const NAME = "Testperson Fiktiv";
const MA = { id: "ot-v", name: NAME, vertrag: "vollzeit_168" };
const MJ = { id: "ot-m", name: "Testperson Minijob", vertrag: "geringfuegig_40" };
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const K = eKey(TAG, 0, 0, 0);
const sd = normSd({ mitarbeiter: [MA, MJ], loehne: { [MA.id]: { std: 15 }, [MJ.id]: { std: 15 } }, funktionsZusaetze: {} });
const b = emptyBlock();
const SID = b.days[0].sid;
const ID = zeitbefundId({ sid: SID, tag: MONTAG, person: { name: NAME } });
const abrechnen = (zusatz = {}) => zeitbefundRepository.abrechnungSetzen({
  sid: SID, tag: MONTAG, person: { name: NAME, maId: MA.id }, ort: ORT, minuten: 360, kategorie: "schicht_vor_ort_geaendert",
  text: "Vor Ort früher beendet", vorschlagMinuten: 480, satzCentProStunde: 1500, funktion: "100 SI",
  akteur: "Lohn (erfunden)", rolle: "lohn", ...zusatz });
const sidecar = () => sGet("state:zeitbefunde", {});
const schicht = () => { const d = new Date(MONTAG + "T00:00:00");
  return { id: K, name: NAME, funktion: "100 SI", von: "07:00", bis: "15:30", net: netMinutes("07:00", "15:30", d), date: d, weekTag: TAG, block: 0, tag: 0, pi: 0, sid: SID,
    monday: MONTAG_D, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "OT-PRÜFSTAND" }; };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" });
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("P9 · Decompte unter 8 h : Rappel und Grund Pflicht (MINDEST_GRUND_PFLICHT)", () => {
  it("die Regel : ab 09.11.2026 (wie der Boden), Baustelle, 0 < Minuten < 480 ; nicht 999, nicht davor ; Minijob der Baustelle auch (T47 d) ; ein Stammdaten-Feld verschiebt", () => {
    expect(mindestGrundPflicht({ tag: MONTAG, minuten: 360, funktion: "100 SI" })).toBe(true);
    expect(mindestGrundPflicht({ tag: MONTAG, minuten: 480 })).toBe(false);
    expect(mindestGrundPflicht({ tag: MONTAG, minuten: 0 })).toBe(false);
    expect(mindestGrundPflicht({ tag: "2026-11-05", minuten: 360 })).toBe(false);
    expect(mindestGrundPflicht({ tag: "2026-11-09", minuten: 360 })).toBe(true);
    expect(mindestGrundPflicht({ tag: "2026-11-26", minuten: 360 })).toBe(true);
    expect(mindestGrundPflicht({ tag: "2026-11-08", minuten: 360 })).toBe(false);
    expect(mindestGrundPflicht({ tag: "2026-11-26", minuten: 360, sd: { mindestGrundAb: "2026-12-01" } })).toBe(false);
    expect(mindestGrundPflicht({ tag: "2026-11-26", minuten: 360, sd: { mindestGrundAb: "aus" } })).toBe(false);
    expect(mindestGrundPflicht({ tag: "2026-11-05", minuten: 360, sd: { mindestGrundAb: "2026-11-01" } })).toBe(false);
    expect(mindestGrundPflicht({ tag: "2026-11-26", minuten: 360, sd: { lnAbgleichAb: "aus" } })).toBe(true);   // der Abgleich « aus » schwächt ihn nicht
    expect(mindestGrundPflicht({ tag: MONTAG, minuten: 360, funktion: "999 Büro" })).toBe(false);
    expect(mindestGrundPflicht({ tag: MONTAG, minuten: 360, sd, name: MJ.name })).toBe(true);   // T47 d) : le Minijob de chantier a le plancher, donc le Grund
    expect(mindestGrundPflicht({ tag: MONTAG, minuten: 360, funktion: "999 Büro", sd, name: MJ.name })).toBe(false);
    expect(mindestGrundFehler({ tag: MONTAG, minuten: 360 })).toBe(MINDEST_OHNE_GRUND);
    expect(mindestGrundFehler({ tag: MONTAG, minuten: 360, mindestGrund: "Kunde hat früher beendet" })).toBe("");
  });
  it("der 26.11.2026 (nach dem Boden, vor Dezember) : ohne Grund verweigert, mit Grund geschrieben", async () => {
    const nov = { sid: SID, tag: "2026-11-26", person: { name: NAME, maId: MA.id }, ort: { ...ORT, weekTag: "23.11-29.11.26" }, minuten: 360,
      kategorie: "schicht_vor_ort_geaendert", text: "Vor Ort früher beendet", vorschlagMinuten: 480, satzCentProStunde: 1500, funktion: "100 SI", akteur: "Lohn (erfunden)", rolle: "lohn" };
    await expect(zeitbefundRepository.abrechnungSetzen(nov)).rejects.toThrow(MINDEST_OHNE_GRUND);
    const e = await zeitbefundRepository.abrechnungSetzen({ ...nov, mindestGrund: "Gleissperre früher aufgehoben" });
    expect(e.mindestGrund).toBe("Gleissperre früher aufgehoben");
  });
  it("die Porte : ohne Grund verweigert, und NICHTS ist geschrieben", async () => {
    await expect(abrechnen()).rejects.toThrow(MINDEST_OHNE_GRUND);
    await expect(abrechnen({ mindestGrund: "   " })).rejects.toThrow(MINDEST_OHNE_GRUND);
    expect((await sidecar())[ID]).toBeUndefined();
    expect((await sGet("state:eventlog", [])).some((x) => x.aktion === "zeitbefund_abgerechnet")).toBe(false);
    await expect(zeitbefundRepository.abrechnungNachtragen({ sid: SID, tag: MONTAG, person: { name: NAME, maId: MA.id }, ort: ORT, minuten: 360,
      kategorie: "schicht_vor_ort_geaendert", text: "Vor Ort früher beendet", grund: "nachgetragen", vorschlagMinuten: 480, satzCentProStunde: 1500,
      funktion: "100 SI", akteur: "GF (erfunden)", rolle: "chefin" })).rejects.toThrow(MINDEST_OHNE_GRUND);
  });
  it("mit Grund : gespeichert in der Abrechnung, im Verlauf (grund + details) — und die Paie zahlt 6 h, kein Boden", async () => {
    await abrechnen({ mindestGrund: "Kunde hat die Schicht um 13 Uhr beendet" });
    const z = (await sidecar())[ID];
    const abr = abrechnungVon(z);
    expect(abr.minuten).toBe(360);
    expect(abr.mindestGrund).toBe("Kunde hat die Schicht um 13 Uhr beendet");
    const l = (await sGet("state:eventlog", [])).find((x) => x.aktion === "zeitbefund_abgerechnet");
    expect(l.grund).toMatch(/8-h-Minimum : Kunde hat die Schicht um 13 Uhr beendet/);
    expect(l.details.mindestGrund).toBe("Kunde hat die Schicht um 13 Uhr beendet");
    const karte = befundKarte({ anwesen: {}, ist: {}, durchfuehrung: {}, antraege: [], conf: {}, zusatz: await sidecar() });
    const res = berechneLohnMonat({ einsaetze: [schicht()], sd, konfig: { nurBestaetigt: false }, monat: "2026-12", befund: karte });
    expect(res.rows[0].rows[0].L.netMin).toBe(360);
    expect(res.rows[0].mindest || 0).toBe(0);
    expect(res.rows[0].grund).toBe(90);
  });
  it("kein Grund nötig : 8 h, 999 (Büro), vor dem 09.11. — Minijob der Baustelle (Stammdaten gelesen) : Grund nötig (T47 d)", async () => {
    await abrechnen({ minuten: 480 });
    await abrechnen({ minuten: 300, funktion: "999 Büro" });
    await sSet(STAMMDATEN_KEY, { mitarbeiter: [MA, MJ] });
    const mj = { sid: SID, tag: MONTAG, person: { name: MJ.name, maId: MJ.id }, ort: ORT, minuten: 240,
      kategorie: "schicht_vor_ort_geaendert", text: "Minijob, kurzer Tag", vorschlagMinuten: 480, satzCentProStunde: 1500, funktion: "100 SI",
      akteur: "Lohn (erfunden)", rolle: "lohn" };
    await expect(zeitbefundRepository.abrechnungSetzen(mj)).rejects.toThrow(MINDEST_OHNE_GRUND);
    await zeitbefundRepository.abrechnungSetzen({ ...mj, mindestGrund: "Kunde hat früher beendet (fiktiv)" });
    await zeitbefundRepository.abrechnungSetzen({ sid: SID, tag: "2026-11-05", person: { name: NAME, maId: MA.id }, ort: { ...ORT, weekTag: "02.11-08.11.26" }, minuten: 360,
      kategorie: "schicht_vor_ort_geaendert", text: "Vor dem Boden, kurzer Tag", vorschlagMinuten: 480, satzCentProStunde: 1500, funktion: "100 SI",
      akteur: "Lohn (erfunden)", rolle: "lohn" });
    expect((await sGet("state:eventlog", [])).filter((x) => x.aktion === "zeitbefund_abgerechnet").length).toBe(4);
  });
});
