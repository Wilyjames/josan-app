// ============================================================
//  T44 · ticket écran (c) de la garde mois clos — le refus se dit AVANT le motif.
//  Clé `ui:monat_zu_klartext_1119` (AUS). Rouge sur e27d61b295 avec le seul
//  module greffé : la porte écrit encore, les deux écrans demandent le motif.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { durchfuehrungRepository } from "../../durchfuehrung/repository.js";
import { abschlussRepository } from "../repository.js";
import { DURCH_KEY } from "../../durchfuehrung/logic.js";
import { MONAT_ZU_KLARTEXT, MONAT_ZU_SERVER, monatZuVorab, monatZuSatz, monatZuKlartextSetzen } from "../monatZuKlartext.js";

const SATZ = "Monat 2026-08 ist abgeschlossen — zuerst den Monat wieder öffnen";
const basis = { tag: "03.08-09.08.26", name: "Anna", maId: null, schichtKey: "b0:t0:p0",
  status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzleitung",
  rolle: "einsatzleiter", notiz: "Krankmeldung kam erst später", schichtDatum: "2026-08-05" };
const karte = (k) => schalterLeserSetzen(() => k);
const schliesseAugust = () => abschlussRepository.schliessen({ rolle: "master",
  monat: "2026-08", akteur: "Lohnbuchhaltung", schnappschuss: { lohn: { brutto: 1000 } } });
const quelle = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); monatZuKlartextSetzen(null); });
afterEach(() => { schalterLeserSetzen(null); monatZuKlartextSetzen(null); });

describe("T44 · (c) mois clos — le refus du serveur, dit avant le motif", () => {
  it("① la phrase est celle du serveur, mot pour mot", () => {
    expect(monatZuSatz("2026-08-05")).toBe(SATZ);
    const mig = "supabase/migrations/20261118140000_lohn_monat_zu_conf2_durchfuehrung.sql";
    let sql; try { sql = quelle("../../../../" + mig); } catch { sql = ""; }
    if (sql) expect(sql).toContain("ist abgeschlossen — zuerst den Monat wieder öffnen");
  });

  it("② AUS : rien, même garde serveur AN ; AN sans garde serveur : rien", () => {
    karte({ [MONAT_ZU_SERVER]: "an" });
    expect(monatZuVorab("2026-08")).toBe("");
    karte({ [MONAT_ZU_KLARTEXT]: "an" });
    expect(monatZuVorab("2026-08")).toBe("");
    karte({ [MONAT_ZU_KLARTEXT]: "an", [MONAT_ZU_SERVER]: "an" });
    expect(monatZuVorab("2026-08")).toBe(SATZ);
    expect(monatZuVorab("")).toBe("");
  });

  it("③ AUS : la correction motivée d'un mois clos s'écrit, comme aujourd'hui", async () => {
    karte({ [MONAT_ZU_SERVER]: "an" });
    await schliesseAugust();
    const e = await durchfuehrungRepository.setzen({ ...basis });
    expect(e.st).toBe("nicht_durchgefuehrt");
  });

  it("④ AN + garde serveur AN : la porte dit la phrase du serveur et n'écrit RIEN", async () => {
    karte({ [MONAT_ZU_KLARTEXT]: "an", [MONAT_ZU_SERVER]: "an" });
    await schliesseAugust();
    await expect(durchfuehrungRepository.setzen({ ...basis })).rejects.toThrow(SATZ);
    expect(MEM[DURCH_KEY]).toBeUndefined();
  });

  it("⑤ AN : un mois OUVERT s'écrit sans question", async () => {
    karte({ [MONAT_ZU_KLARTEXT]: "an", [MONAT_ZU_SERVER]: "an" });
    const e = await durchfuehrungRepository.setzen({ ...basis, notiz: "", rolle: "" });
    expect(e.st).toBe("nicht_durchgefuehrt");
  });

  it("⑥ Zeiterfassung : le refus passe AVANT la boîte du motif", () => {
    const s = quelle("../../zeitbefund/components/Zeiterfassung.jsx");
    const zeile = s.split("\n").find((l) => l.includes("const durchfuehrungSetzen ="));
    expect(zeile, "durchfuehrungSetzen").toBeTruthy();
    const i = zeile.indexOf("monatZuVorab("), j = zeile.indexOf("spaeterGrund(z)");
    expect(i, "le refus n'est pas monté").toBeGreaterThan(-1);
    expect(i).toBeLessThan(j);
  });

  it("⑦ Durchführung : « ✓ Durchgeführt 🔒 » dit le refus au lieu d'ouvrir le motif", () => {
    const s = quelle("../../durchfuehrung/components/DurchfuehrungBoard.jsx");
    const a = s.indexOf('data-anker="df.durchgefuehrt"');
    const bloc = s.slice(a, s.indexOf("</button>", a));
    const i = bloc.indexOf("monatZuVorab("), j = bloc.indexOf("setKorrFuer(");
    expect(i, "le refus n'est pas monté").toBeGreaterThan(-1);
    expect(i).toBeLessThan(j);
  });
});
