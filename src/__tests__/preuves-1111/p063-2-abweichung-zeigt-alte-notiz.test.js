// ROUGE VOULU : après « Freigegeben — Korrigieren », le panneau « KRAFTSTOFF — ABWEICHUNGEN » montre l'écart du NOUVEAU montant avec la note de l'ANCIENNE Freigabe — à verdir par la correction dans src/modules/kraftstoff/logic.js (freigabeAbweichungen, l. 1418-1419)
// ============================================================
//  PARCOURS 063 (Geschäftsführung · Kraftstoff) — F2.
//  Joué au navigateur : Anfrage Wörth, Vorschlag 24,80 €, libérée 24,00 €
//  (« Materialfahrt Wörth — freigegeben »), puis corrigée à 30,00 € avec le
//  motif « Umweg nachgewiesen ». Le Bericht → ABWEICHUNGEN affiche
//  « +5,20 € · 📝 Materialfahrt Wörth — freigegeben » : la justification lue
//  par la Geschäftsführung est celle d'un autre montant ; le motif réel de
//  l'écart (la correction) n'apparaît nulle part sur ce panneau.
//  Le chemin est le vrai magasin (MEM/DEMO) : einreichen → annehmen →
//  freigabeKorrigieren → leitstand → freigabeAbweichungen.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { freigabeAbweichungen } from "../../modules/kraftstoff/logic.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

describe("P063-F2 — la note d'un écart est celle du montant affiché", () => {
  it("corrigée à 30 € : le panneau nomme le motif de la correction, pas la note de la Freigabe à 24 €", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: "p063-ma", maName: "P063 Erfunden", name: "P063 Erfunden", schichtId: null,
      besonderheit: true, besonderheitGrund: "Materialfahrt Lager → Baustelle", betragVorschlag: 24.8,
      startAdresse: "Musterweg 1, 11111 Musterstadt", zielAdresse: "Beispielstr. 2, 22222 Beispielort",
    });
    const id = (a && (a.id || (a.anfrage && a.anfrage.id))) || (await kraftstoffRepository.leitstand()).anfragen[0].id;
    await kraftstoffRepository.annehmen({ anfrageId: id, betragFreigegeben: 24, notiz: "Materialfahrt — freigegeben",
      bearbeiter: "Kraftstoff-Erst", rolle: "chefin" });
    await kraftstoffRepository.freigabeKorrigieren({ anfrageId: id, betragNeu: 30, grund: "Umweg nachgewiesen",
      bearbeiter: "Geschäftsführung", rolle: "chefin" });
    const lt = await kraftstoffRepository.leitstand();
    const zeile = freigabeAbweichungen(lt.anfragen).find((x) => x.id === id);
    expect(zeile && zeile.differenz).toBe(5.2);
    expect(zeile.notiz, "l'écart de +5,20 € vient de la correction ; sa justification est « Umweg nachgewiesen »")
      .toContain("Umweg nachgewiesen");
    expect(zeile.bearbeiter, "celui qui a fixé les 30 € est l'auteur de la correction").toBe("Geschäftsführung");
  });
});
