// rev-mateam : repris du parcours 005 (a/parcours-005-1111 @f66782c), renommé sans .rouge — VERT depuis rev-mateam 6.
// (avant) ROUGE VOULU : le Vorschuss (et le Schicht-Tausch) que le Mitarbeiter dépose n'apparaît jamais sous
// « Für dich › Gesendet », alors que la feuille « Antrag stellen » promet « Die Antwort kommt … unter
// „Für dich › Gesendet“ » — à verdir par la correction dans src/modules/maTeamB1/useTeamMaGesendet.js:9-35
// (Gesendet ne lit que `state:antraege` ; les Vorschüsse/Tauschanfragen vivent dans `state:sonstige_antraege`).
// ============================================================
//  PARCOURS 005 (11.11.2026) — Mitarbeiter, téléphone 390×844, Anträge / Abwesenheit.
//
//  GESTE JOUÉ : Team › Antrag stellen › Vorschuss (« Abzug am 15. · an Lohnbuchhaltung ») ; 300,50 €,
//  « Reparatur Auto » ; « ✓ Antrag gesendet », la demande est bien dans state:sonstige_antraege et quatre
//  cloches sont parties. Retour : Team › Für dich › Gesendet = 6 cartes (Urlaub, Krank, Sonstige,
//  Gespräch) — le Vorschuss n'y est pas. Le pied de la feuille dit pourtant, pour toutes ses entrées :
//  « Die Antwort kommt im Chat der zuständigen Stelle und unter „Für dich › Gesendet“. »
//  gesendetAnsicht connaît déjà ce magasin (TITEL vorschuss/tausch ; ERGEBNIS abgezogen/umgesetzt/
//  entfallen, les statuts de sonstige_antraege) : seule la LECTURE oublie la seconde source.
//
//  CORRECTION PROPOSÉE (domaine maTeamB1) : teamMaGesendetLesen lit aussi
//  sonstigeAntraegeRepository.uebersicht() (ou sGet(SONSTIGE_KEY)) et concatène ses `antraege` (champ
//  `createdAt` → `erstellt` pour le tri, `mitarbeiterId` pour istEigenerAntrag) ; useTeamMaGesendet fait
//  de même sur le chemin « hôte » (antraege de l'hôte + sonstige lus une fois).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { sonstigeAntraegeRepository } = await import("../../modules/antraege/repository.js");
const { teamMaGesendetLesen } = await import("../../modules/maTeamB1/useTeamMaGesendet.js");
const { gesendetZahl } = await import("../../modules/maTeamB1/gesendetGruppen.js");

const NAME = "Test Person";
const MA_ID = "ma-p005";
const karten = (gruppen) => (gruppen || []).flatMap((g) => g.eintraege);

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("P005-03 · Für dich › Gesendet montre tout ce que le Mitarbeiter a envoyé", () => {
  it("témoin (vert) : un Urlaub déposé (state:antraege) est dans Gesendet", async () => {
    await S.sSet("state:antraege", [{ id: "u1", typ: "urlaub", name: NAME, von: "2026-12-07", bis: "2026-12-08", status: "eingereicht", erstellt: "2026-11-10T10:00:00.000Z" }]);
    const g = await teamMaGesendetLesen(NAME);
    expect(gesendetZahl(g)).toBe(1);
  });
  it("un Vorschuss déposé par le Mitarbeiter est dans Gesendet", async () => {
    const v = await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", mitarbeiterId: MA_ID, name: NAME, betrag: 300.5, grund: "Reparatur Auto" });
    expect(v && v.id, "témoin : le Vorschuss est bien déposé").toBeTruthy();
    const k = karten(await teamMaGesendetLesen(NAME));
    expect(k.map((x) => x.id)).toContain(v.id);
    expect(k.find((x) => x.id === v.id).titel).toBe("Vorschuss");
  });
  it("Urlaub ET Vorschuss : les deux cartes, la plus récente d'abord", async () => {
    await S.sSet("state:antraege", [{ id: "u1", typ: "urlaub", name: NAME, von: "2026-12-07", status: "eingereicht", erstellt: "2020-01-01T10:00:00.000Z" }]);
    const v = await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", mitarbeiterId: MA_ID, name: NAME, betrag: 120, grund: "Miete" });
    const k = karten(await teamMaGesendetLesen(NAME));
    expect(k.map((x) => x.id)).toEqual([v.id, "u1"]);
  });
});
