// ============================================================
//  AUDIT 04.11.2026 · LOT A2 perf · AUD-D07-G2-008 (suite) — la décision de
//  l'Einsatzleitung (`kontrolleRepository.setzen`) n'enregistre jamais
//  l'adresse de connexion comme auteur : nom, ou à défaut le PROFIL
//  (autorAnzeige, modules/anschlaege/autorAnzeige.js). Une décision déjà
//  écrite avec une adresse se LIT sous le nom du profil. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { kontrolleRepository, kontrollKey, KONTROLLE_KEY } from "../../modules/durchfuehrung/kontrolle.js";

const WOCHE = "15.06-21.06.26";
const ADRESSE = "p-rolle-einsatzleiter@josan-test.invalid";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: ADRESSE, rolle: "einsatzleiter" });
});

describe("AUD-D07-G2-008 · kontrolle.js — l'auteur n'est jamais une adresse", () => {
  // NB : l'auteur du VERLAUF vient de l'acteur de session (lib/verlauf.js#eintragBauen) — hors de ce banc.
  it("setzen avec une adresse : le magasin porte le profil", async () => {
    await kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status: "bestaetigt", wer: ADRESSE,
      baustelle: "AUDIT-A2-B", schichtDatum: "2026-06-15", rolle: "einsatzleiter" });
    const S = await sGet(KONTROLLE_KEY, {});
    const e = S[kontrollKey(WOCHE, 0, 0)];
    expect(e.wer).toBe("Einsatzleitung");
    expect(JSON.stringify(S)).not.toContain("@");
  });
  it("un nom reste le nom", async () => {
    await kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 1, status: "abgeschlossen", wer: "Probe Leitung",
      schichtDatum: "2026-06-16", rolle: "einsatzleiter" });
    expect((await kontrolleRepository.liste(WOCHE))[kontrollKey(WOCHE, 0, 1)].wer).toBe("Probe Leitung");
  });
  it("une décision déjà écrite avec une adresse se lit sans l'adresse (liste)", async () => {
    MEM[KONTROLLE_KEY] = { [kontrollKey(WOCHE, 1, 2)]: { status: "bestaetigt", wer: ADRESSE, ts: "2026-06-17T08:00:00.000Z", bemerkung: null } };
    const l = await kontrolleRepository.liste(WOCHE);
    expect(l[kontrollKey(WOCHE, 1, 2)].wer).not.toContain("@");
    const alle = await kontrolleRepository.liste();
    expect(alle[kontrollKey(WOCHE, 1, 2)].wer).not.toContain("@");
    expect(MEM[KONTROLLE_KEY][kontrollKey(WOCHE, 1, 2)].wer, "le magasin n'est pas réécrit").toBe(ADRESSE);
  });
});
