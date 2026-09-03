// ============================================================
//  §5.2 — CORRIGER APRÈS LA CLÔTURE DU MOIS.
//
//  `korrekturPruefen` existait, écrite et testée, mais AUCUN chemin de
//  l'application ne l'appelait : on pouvait retourner un constat de
//  Durchführung dans un mois déjà fermé et payé, sans profil, sans motif,
//  sans trace. Le salaire versé et ce que l'app montre divergeaient en
//  silence — exactement ce que la clôture existe pour empêcher.
//
//  Ce banc vérifie le BRANCHEMENT, pas la fonction pure : un mois ouvert
//  ne change rien, un mois clos exige profil + motif, et la correction
//  entre au Verlauf sous son nom.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { durchfuehrungRepository, korrekturKontext } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { DURCH_KEY, dwKey } from "../logic.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";

const TAG = "03.08-09.08.26";
const SCHICHT = "b0:t0:p0";
const basis = {
  tag: TAG, name: "Anna", maId: null, schichtKey: SCHICHT,
  status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzleitung",
};

const schliesseAugust = () => abschlussRepository.schliessen({ rolle: "master",
  monat: "2026-08", akteur: "Lohnbuchhaltung", schnappschuss: { lohn: { brutto: 1000 } } });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("§5.2 · mois OUVERT — rien ne change", () => {
  it("le constat passe sans profil ni motif, comme avant", async () => {
    const e = await durchfuehrungRepository.setzen({ ...basis, schichtDatum: "2026-08-03" });
    expect(e.st).toBe("nicht_durchgefuehrt");
    expect(korrekturKontext({ schichtDatum: "2026-08-03" })).resolves.toBe(null);
  });

  it("sans date, on ne bloque rien — l'absence de donnée n'est pas une faute", async () => {
    await schliesseAugust();
    const e = await durchfuehrungRepository.setzen({ ...basis, schichtDatum: "" });
    expect(e.st).toBe("nicht_durchgefuehrt");
  });
});

describe("§5.2 · mois CLOS — c'est une correction, pas un constat", () => {
  it("sans motif : refusé, et RIEN n'est écrit", async () => {
    await schliesseAugust();
    await expect(durchfuehrungRepository.setzen({
      ...basis, rolle: "einsatzleiter", notiz: "", grundId: "",
      schichtDatum: "2026-08-05" })).rejects.toThrow(/Grund/);
    expect(MEM[DURCH_KEY]).toBeUndefined();
  });

  it("mauvais profil : refusé même avec un motif", async () => {
    await schliesseAugust();
    await expect(durchfuehrungRepository.setzen({
      ...basis, rolle: "lohn", notiz: "Anna war doch da",
      schichtDatum: "2026-08-05" })).rejects.toThrow(/Profil/);
  });

  it("profil + motif : accepté, et la correction entre au Verlauf sous son nom", async () => {
    await schliesseAugust();
    const e = await durchfuehrungRepository.setzen({
      ...basis, rolle: "einsatzleiter", notiz: "Krankmeldung kam erst später",
      schichtDatum: "2026-08-05" });
    expect(e.st).toBe("nicht_durchgefuehrt");
    const eintraege = await sGet(EVENTLOG_KEY, []);
    const kor = (eintraege || []).find((x) => String(x.aktion || "").startsWith("korrektur_"));
    expect(kor, "la correction doit être identifiée dans le Verlauf").toBeTruthy();
    // §5.2 : « après Monatsabschluss = correction tardive OU Nachtrag ».
    // Un constat de Durchführung touche la paie → c'est un Nachtrag.
    expect(kor.aktion).toBe("korrektur_nachtrag");
    expect(kor.grund).toBe("Krankmeldung kam erst später");
    expect(kor.details.wirktAuf).toContain("Lohn");
  });

  it("le motif peut venir du motif d'absence choisi, pas seulement d'une note libre", async () => {
    await schliesseAugust();
    const e = await durchfuehrungRepository.setzen({
      ...basis, rolle: "einsatzleiter", notiz: "", grundId: "nicht_erschienen",
      schichtDatum: "2026-08-05" });
    expect(e.st).toBe("nicht_durchgefuehrt");
  });
});

describe("§5.2 · le geste de masse ne contourne pas la règle", () => {
  it("« Alle als durchgeführt » saute les Schichten d'un mois clos — et le DIT", async () => {
    await schliesseAugust();
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, akteur: "Einsatzleitung", eintraege: [
        { name: "Anna", schichtKey: "b0:t0:p0", datum: "2026-08-05" },   // mois clos
        { name: "Bernd", schichtKey: "b0:t1:p1", datum: "2026-09-02" },  // mois ouvert
      ] });
    expect(res.anzahl).toBe(1);
    expect(res.uebersprungen.map((e) => e.name)).toEqual(["Anna"]);
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, "Bernd")].schichten["b0:t1:p1"].st).toBe("durchgefuehrt");
    expect(S[dwKey(TAG, "Anna")]).toBeUndefined();
  });

  it("tout dans un mois clos : rien n'est écrit, et le total le dit — pas « 2 faites »", async () => {
    await schliesseAugust();
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, akteur: "Einsatzleitung", eintraege: [
        { name: "Anna", schichtKey: "b0:t0:p0", datum: "2026-08-05" },
        { name: "Bernd", schichtKey: "b0:t1:p1", datum: "2026-08-06" },
      ] });
    expect(res.anzahl).toBe(0);
    expect(res.uebersprungen).toHaveLength(2);
    expect(MEM[DURCH_KEY]).toBeUndefined();
  });
});
