// REV-LN 1111 (repris du parcours 062, vert) — était rouge : deux onglets sur le même LN — l'onglet périmé REFUSE un LN que l'autre vient d'ACCEPTER, sans un mot, et la décision acceptée est écrasée — à verdir par la correction dans src/modules/ln/managementRepository.js (ablehnen / akzeptieren)
// ============================================================
//  PARCOURS 062 · Geschäftsführung · Leistungsnachweise (11.11.2026).
//
//  GESTE JOUÉ AU NAVIGATEUR (build local, monde PGlite, compte chefin) :
//   onglet A et onglet B ouverts sur « Eingang & Prüfung › Nach Tag »,
//   le même Nachweis « eingereicht ». A : « ✓ Akzeptieren » → « Ja,
//   akzeptieren » → toast « LN akzeptiert — Haken auf der Baustelle
//   gesetzt ✓ ». B (pas rechargé) : « ✕ Ablehnen » → motif → « Ja,
//   ablehnen » → toast « Abgelehnt — Sakra informiert ». Dans state:ln, le
//   rec finit `abgelehnt` : l'acceptation de A a disparu, personne n'a été
//   prévenu, le Sakra reçoit un refus pour un LN accepté.
//
//  CAUSE : `ablehnen` part du `rec` que l'écran a vu et ne relit pas l'état
//  stocké (seule la garde « double clic » `veraltet` le relit, et seulement
//  pour un refus identique). `akzeptieren` a la même forme dans l'autre sens
//  (un LN refusé par l'autre onglet est accepté sans un mot).
//
//  ATTENDU : une décision prise ailleurs entre-temps se DIT — la porte refuse
//  (« Inzwischen entschieden … ») et ne touche à rien ; la reprise passe par
//  « Entscheidung zurücknehmen », qui existe et demande un motif.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

const KEY = "09.11-15.11.26|1|4";
const EINGEREICHT = { st: "hochgeladen", quelle: "ln_manager", fileId: "f-p062", fname: "ln-p062.pdf",
  wer: "Gf Erfunden", ts: "2026-11-10T23:05:44.349Z" };

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => n);
});

const stand = async () => (await sGet("state:ln", {}))[KEY];

describe("P062 · deux onglets, une décision LN", () => {
  it("A accepte, puis B (écran périmé) refuse : l'acceptation n'est pas écrasée en silence", async () => {
    await sSet("state:ln", { [KEY]: { ...EINGEREICHT } });
    // onglet A
    await lnManagementRepository.akzeptieren({ key: KEY, rec: { ...EINGEREICHT }, akteur: "Gf A (erfunden)", baustelle: "BÜ P062" });
    expect((await stand()).st).toBe("geprueft");
    // onglet B : il croit encore le LN « eingereicht »
    let fehler = null;
    try {
      await lnManagementRepository.ablehnen({ key: KEY, rec: { ...EINGEREICHT }, grundId: "unleserlich",
        note: "Unterschrift fehlt", akteur: "Gf B (erfunden)", baustelle: "BÜ P062", wer: "Gf Erfunden" });
    } catch (e) { fehler = e; }
    expect(fehler, "la porte doit dire que le LN a été décidé entre-temps").not.toBeNull();
    expect((await stand()).st, "l'acceptation de l'onglet A reste").toBe("geprueft");
  });

  it("A refuse, puis B (écran périmé) accepte : le refus n'est pas écrasé en silence", async () => {
    await sSet("state:ln", { [KEY]: { ...EINGEREICHT } });
    await lnManagementRepository.ablehnen({ key: KEY, rec: { ...EINGEREICHT }, grundId: "unleserlich",
      note: "Seite 2 fehlt", akteur: "Gf A (erfunden)", baustelle: "BÜ P062", wer: "Gf Erfunden" });
    expect((await stand()).st).toBe("abgelehnt");
    let fehler = null;
    try {
      await lnManagementRepository.akzeptieren({ key: KEY, rec: { ...EINGEREICHT }, akteur: "Gf B (erfunden)", baustelle: "BÜ P062" });
    } catch (e) { fehler = e; }
    expect(fehler, "la porte doit dire que le LN a été décidé entre-temps").not.toBeNull();
    expect((await stand()).st, "le refus de l'onglet A reste").toBe("abgelehnt");
  });

  it("témoin vert : un LN encore « eingereicht » s'accepte et se refuse comme avant", async () => {
    await sSet("state:ln", { [KEY]: { ...EINGEREICHT } });
    await lnManagementRepository.ablehnen({ key: KEY, rec: { ...EINGEREICHT }, grundId: "unleserlich",
      note: "unscharf", akteur: "Gf (erfunden)", baustelle: "BÜ P062", wer: "Gf Erfunden" });
    expect((await stand()).st).toBe("abgelehnt");
    expect((await stand()).anzahlAblehnungen).toBe(1);
  });
});
