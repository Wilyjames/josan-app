// F-080-1 — repris par rev-verlauf, vert (sans .rouge).
// ROUGE VOULU : le QM (qui LIT tout le Verlauf) reçoit « nur wer den ganzen Verlauf liest, darf ihn richtigstellen » — un refus qui ment sur sa cause — à verdir par la correction dans src/modules/verlauf/repository.js (l.151-152)
// ============================================================
//  PARCOURS 080 (QM · Verlauf) — F-080-1, moitié PORTE.
//
//  Joué au navigateur (build local, QM) : Verlauf → « ✎ Diese Eintragung
//  richtigstellen » → motif → « Korrektur eintragen » → toast :
//    « Richtigstellung nicht erlaubt — nur wer den ganzen Verlauf liest, darf ihn richtigstellen. »
//  Or le QM a la vue `verlauf` (roles.js, DISPO_ALLOW.qm) : il lit le journal
//  global. Ce qui lui manque, c'est l'ÉCRITURE (`schreiben.verlauf`, roles.js
//  l.1743 : master, chefin, teamleiter ; Inhaber 27.10 « QM sieht alles, nur
//  lesend »). La porte refuse à juste titre ; c'est la PHRASE qui est fausse.
//  (La moitié ÉCRAN — le bouton offert au QM — est dans p080-qm-navigateur.rouge.test.js.)
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { logEreignis, verlaufListe, setVerlaufAkteur } from "../../lib/verlauf.js";
import { verlaufRepository, darfRichtigstellen } from "../../modules/verlauf/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { LOHNSATZ_SCHALTER } from "../../modules/verlauf/lohnMaske.js";   // 32b : F-080-1 vit derrière verlauf:lohnsatz_maske — ce banc joue AN (le cas AUS : verlauf/__tests__/f080-schalter-aus-an.test.js)

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "Test Leitung", rolle: "master" }); _readFromFuerBank({ [LOHNSATZ_SCHALTER]: "an" }); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); _resetDemo(); _readFromFuerBank(null); });

async function eineZeile() {
  await logEreignis({ domaene: "planung", aktion: "schicht_bestaetigt", akteur: "Erfundene Person", grund: "Testwelt" });
  const log = await verlaufListe();
  return log[0];
}

describe("P080 · F-080-1 — le refus du QM dit sa vraie cause", () => {
  it("le QM lit le journal global (c'est bien lui que la phrase prétend exclure)", () => {
    expect(darfRichtigstellen("qm")).toBe(true);
  });

  it("le QM est refusé (garde-fou, vert) — mais pas au motif qu'il ne lirait pas le Verlauf", async () => {
    const orig = await eineZeile();
    setVerlaufAkteur({ name: "Test QM", rolle: "qm" });
    const r = await verlaufRepository.richtigstellen({ original: orig, grund: "Akteur falsch" });
    expect(r.ok).toBe(false);
    expect((await verlaufListe()).filter((e) => e.aktion === "eintrag_richtiggestellt")).toHaveLength(0);
    expect(r.fehler).not.toMatch(/nur wer den ganzen Verlauf liest/);
    expect(r.fehler).toMatch(/Nur lesen|nur lesend|kein Schreibrecht|Schreibrecht/i);
  });

  it("garde-fou : un profil SANS le journal global garde la phrase d'aujourd'hui", async () => {
    const orig = await eineZeile();
    setVerlaufAkteur({ name: "Test Lohn", rolle: "lohn" });
    const r = await verlaufRepository.richtigstellen({ original: orig, grund: "x" });
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/nicht erlaubt/);
  });
});

import { richtigstellenErlaubt } from "../../modules/verlauf/repository.js";
import { readFileSync } from "node:fs";
describe("F-080-1 · rev-verlauf : l'écran n'offre « richtigstellen » qu'à qui la porte l'accepte", () => {
  it("QM et Lohn : non ; Master : oui", () => {
    expect(richtigstellenErlaubt("qm")).toBe(false);
    expect(richtigstellenErlaubt("lohn")).toBe(false);
    expect(richtigstellenErlaubt("master")).toBe(true);
    expect(richtigstellenErlaubt("")).toBe(false);
  });
  it("l'écran lit cette règle", () => {
    const VUE = readFileSync(new URL("../../modules/verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");
    expect(VUE).toContain("const darfKorrigieren = !erlaubt && (!lsm || richtigstellenErlaubt(drole));");
  });
});
