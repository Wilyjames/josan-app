// ROUGE VOULU : Durchführung › Präsenz-Kontrolle — « 🔒 Kontrolle abschließen » accepté sur une Schicht qui n'a pas encore eu lieu — à verdir par la correction dans src/modules/durchfuehrung/kontrolle.js (setzen, l.104-111)
// ============================================================
//  PARCOURS 052 (Lohnbuchhaltung · heures), 11.11.2026 — mesuré au
//  navigateur : mercredi 11.11.2026, la Präsenz-Kontrolle de la semaine
//  montre aussi les jours À VENIR (vendredi, samedi, dimanche) avec
//  « 🟢 anwesend / 🔴 abwesend », « ✓ Situation bestätigen » et
//  « 🔒 Kontrolle abschließen ». Profil Lohn : « anwesend » sur la Schicht du
//  dimanche → statut « vom SAKRA gemeldet » ; « Kontrolle abschließen » →
//  boîte « Die Ist-Zeiten und die Anwesenheiten dieser Schicht werden
//  gesperrt und gehen so in den Lohn » → « Gespeichert — im Verlauf
//  dokumentiert », carte « abgeschlossen · P-Rolle-Lohn ». Une présence ne
//  se constate pas avant la Schicht (le Durchführungs-Board, lui, ne montre
//  que les « BEENDETE SCHICHTEN »).
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { kontrolleRepository, kontrollKey, KONTROLLE_KEY } from "../../modules/durchfuehrung/kontrolle.js";

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur(null);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-11T10:00:00+01:00"));   // mercredi 11.11.2026, Berlin
});
afterEach(() => { vi.useRealTimers(); });

describe("P052-2 · la Präsenz-Kontrolle ne se ferme pas sur l'avenir", () => {
  it("dimanche 15.11 (dans 4 jours) : « abgeschlossen » est refusé, rien n'est écrit", async () => {
    await expect(kontrolleRepository.setzen({ tag: "09.11-15.11.26", bi: 0, d: 6, status: "abgeschlossen",
      wer: "Lohnbüro", baustelle: "Musterstrecke", schichtDatum: "2026-11-15", rolle: "lohn" }))
      .rejects.toThrow(/Zukunft|noch nicht|nach der Schicht/i);
    const S = await sGet(KONTROLLE_KEY, {});
    expect(S[kontrollKey("09.11-15.11.26", 0, 6)]).toBeUndefined();
  });

  it("« bestaetigt » sur l'avenir est refusé aussi", async () => {
    await expect(kontrolleRepository.setzen({ tag: "09.11-15.11.26", bi: 0, d: 4, status: "bestaetigt",
      wer: "Lohnbüro", schichtDatum: "2026-11-13", rolle: "lohn" })).rejects.toThrow();
  });

  it("garde-fou : la Schicht d'hier se ferme, et « offen » reste toujours possible", async () => {
    const r = await kontrolleRepository.setzen({ tag: "09.11-15.11.26", bi: 0, d: 1, status: "abgeschlossen",
      wer: "Lohnbüro", schichtDatum: "2026-11-10", rolle: "lohn" });
    expect(r.status).toBe("abgeschlossen");
    await kontrolleRepository.setzen({ tag: "09.11-15.11.26", bi: 0, d: 6, status: "offen",
      wer: "Lohnbüro", schichtDatum: "2026-11-15", rolle: "lohn" });
  });
});
