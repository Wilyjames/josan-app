// M2.audit-verwaltung · AV-07 — BANC .ROUGE. Faute : src/modules/verwaltung/repository.js:~2610-2660
// (dokumentAblaufMelden). La porte lit state:verwaltung SANS h3RegisterGeprueft ; une lecture tombée
// (sGet rend son repli null → registre vide) fait juger « disparues » toutes les pièces, et la porte
// RETIRE toutes les cloches d'échéance déjà posées (bureau et Mitarbeiter).
// ATTENDU APRÈS CORRECTION : une lecture non sûre ne retire rien — la cloche posée reste.
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";
import process from "node:process";

const AN = process.env.VERW_ROUGE === "1";
const F = vi.hoisted(() => ({ fail: false }));
vi.mock("../../lib/storage.js", async (orig) => {
  const m = await orig();
  return { ...m, sGet: async (k, fb, ...r) => (F.fail && k === "state:verwaltung" ? fb : m.sGet(k, fb, ...r)) };
});
const { MEM, setDemo } = await import("../../lib/storage.js");
const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
const { notificationsRepository, _resetDemo } = await import("../../modules/notifications/repository.js");
const bestand = await import("../../modules/verwaltung/ablaufBestand.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const MA = [{ id: "a-erf", name: "Erfunden Anna" }];
const JOUR = new Date("2026-10-20T08:00:00");

describe.skipIf(!AN)("AV-07 .rouge — une lecture tombée retire les cloches d'échéance", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); bestand._ablaufDrosselZuruecksetzen(); F.fail = false; });
  it("la cloche posée survit à un passage sur lecture tombée", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "Erfundener Schein", kategorie: "qualifikation", pflicht: true, warnungTage: [30, 7] });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "a-erf", typId: t.id, ablaufAm: "2026-11-01", pruefung: { status: "geprueft", wer: "P" } });
    setVerlaufAkteur({ name: "Verwalterin V", drole: "verwaltung" });
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: JOUR });
    const vor = await notificationsRepository.meldungenVomTyp(["dokument_ablauf"]);
    expect(vor.length).toBeGreaterThan(0);
    bestand._ablaufDrosselZuruecksetzen();
    F.fail = true;
    try { await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: JOUR }); } catch { /* un refus est acceptable */ }
    F.fail = false;
    const nach = await notificationsRepository.meldungenVomTyp(["dokument_ablauf"]);
    expect(nach.length).toBe(vor.length);   // ROUGE aujourd'hui : 0
  });
});
