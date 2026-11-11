// VERDI le 11.11.2026 par la fenêtre « Correctifs antraege » (branche a/corr-antraege-1111) : le refus ne dit plus
// « bitte diesen ändern » (geste absent) mais « warte auf die Entscheidung oder schreib der Lohnbuchhaltung » —
// src/modules/antraege/timeline.js:389. Banc repris de a/parcours-005-1111 (p005-07-….rouge.test.js), assertions
// inchangées, plus une qui épingle le mot neuf. TRANCHÉ : texte seul, pas de bouton « Betrag ändern ».
// ============================================================
//  PARCOURS 005 (11.11.2026) — Mitarbeiter, téléphone 390×844, Anträge / Abwesenheit.
//
//  GESTE JOUÉ : Vorschuss 300,50 € « Reparatur Auto » → « ✓ Antrag gesendet » ; puis second Vorschuss
//  « 5,5 » → refus « … bitte diesen ändern … (300,50 € um 23:58 Uhr) ». Sous « Meine Vorschüsse (1) » :
//  « 💶 Vorschuss · 300,50 € · beantragt · Reparatur Auto » — aucun bouton. Le dépôt
//  (sonstigeAntraegeRepository) n'offre au Mitarbeiter ni « ändern » ni « zurückziehen » pour un Vorschuss
//  (tauschZurueckziehen n'existe que pour le Tausch).
//
//  LE BANC JOUE LE DÉPÔT (magasin de démo) : premier Vorschuss accepté, second refusé ; il relève le mot
//  du refus et cherche, dans le dépôt, un geste du Mitarbeiter qui modifie ou reprend SON Vorschuss.
//
//  CORRECTION PROPOSÉE (domaine antraege) — la plus petite qui dise vrai : timeline.js:389
//    "Heute läuft schon ein Vorschuss-Antrag — warte auf die Entscheidung oder schreib der Lohnbuchhaltung"
//  (même nombre de lignes). Alternative, décision du propriétaire : offrir au Mitarbeiter un vrai
//  « Betrag ändern » tant que le statut est « beantragt » — alors le banc se verdit par le geste.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { sonstigeAntraegeRepository } = await import("../../modules/antraege/repository.js");

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });
const MA = { mitarbeiterId: "ma-p005", name: "Test Person" };
// Les gestes du dépôt qui touchent une demande DÉJÀ déposée, côté demandeur.
const MA_AENDERN = /^(vorschuss|antrag|betrag)(aendern|ändern|zurueckziehen|zurückziehen|bearbeitenMa|korrigieren)$/i;

describe("P005-07 · le refus d'un second Vorschuss ne promet pas un geste absent", () => {
  it("témoin (vert) : le second Vorschuss du jour est refusé, le premier reste seul", async () => {
    await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", ...MA, betrag: 300.5, grund: "Reparatur Auto" });
    await expect(sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", ...MA, betrag: 5.5, grund: "x" })).rejects.toThrow(/Heute läuft schon ein Vorschuss-Antrag/);
    const { antraege } = await sonstigeAntraegeRepository.uebersicht();
    expect(antraege.filter((a) => a.typ === "vorschuss")).toHaveLength(1);
  });
  it("si le refus dit « ändern », le dépôt offre au Mitarbeiter de modifier son Vorschuss", async () => {
    await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", ...MA, betrag: 300.5, grund: "Reparatur Auto" });
    let wort = "";
    try { await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", ...MA, betrag: 5.5, grund: "x" }); }
    catch (e) { wort = String(e && e.message); }
    const gesten = Object.keys(sonstigeAntraegeRepository).filter((k) => MA_AENDERN.test(k));
    if (/ändern/.test(wort)) expect(gesten, `refus « ${wort} » — gestes MA disponibles : ${gesten.join(", ") || "aucun"}`).not.toEqual([]);
    expect(wort).not.toBe("");
  });
  it("le refus dit quoi faire de vrai : attendre la décision ou écrire à la Lohnbuchhaltung — et nomme le premier", async () => {
    await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", ...MA, betrag: 300.5, grund: "Reparatur Auto" });
    let wort = "";
    try { await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", ...MA, betrag: 5.5, grund: "x" }); }
    catch (e) { wort = String(e && e.message); }
    expect(wort).toMatch(/^Heute läuft schon ein Vorschuss-Antrag — warte auf die Entscheidung oder schreib der Lohnbuchhaltung \(300,50\s?€ um \d{2}:\d{2} Uhr\)$/);
    expect(wort).not.toMatch(/ändern/);
  });
});
