// VERDI le 11.11.2026 par la fenêtre « Correctifs antraege » (branche a/corr-antraege-1111) — P055-F4 : après un refus de la porte, les deux gestes optimistes relisent (aktionen.js:37, :47).
// Banc repris sans .rouge, assertions inchangées. En-tête d'origine : ROUGE VOULU : deux postes de la paie ouverts sur le même Vorschuss ; le premier l'accorde, le second (écran périmé, « beantragt ») le refuse → toast « von „Genehmigt“ direkt nach „Abgelehnt“ ist nicht vorgesehen » et l'écran RESTE sur « beantragt » avec ses boutons — à verdir par la correction dans src/modules/antraege/aktionen.js:47 (relire après un refus de la porte)
// ============================================================
//  PARCOURS 055 · Lohnbuchhaltung · /antr › VORSCHÜSSE, deux onglets.
//  JOUÉ À L'ÉCRAN : onglet A « ✓ Genehmigen » (tient, version 6 → 7) ;
//  onglet B, notiz « zu hoch », « ✕ Ablehnen » → toast « von „Genehmigt“
//  direkt nach „Abgelehnt“ ist nicht vorgesehen ». La donnée est saine (la
//  porte relit, rien n'est écrasé) MAIS l'onglet B montre toujours
//  « beantragt », « ✓ Genehmigen / ✕ Ablehnen » : la personne lit « von
//  Genehmigt » sur une carte qui dit « beantragt », sans savoir que la
//  collègue a décidé. Elle peut recommencer sans fin.
//  CAUSE : `antragBearbeiten` (aktionen.js:39-48) — en cas de refus, le
//  cache revient à `vorher` (l'état PÉRIMÉ) et `refresh()` n'est appelé que
//  sur le chemin heureux (l. 46).
//  CORRECTION PROPOSÉE (l. 47, remplacement dans la ligne) :
//    catch (e) { if (vorlaeufig) cacheErsetzen(…); try { await refresh(); } catch { /* lecture */ } throw e; }
//  (et `antragStellen` l. 37 de même) — l'écran montre alors « genehmigt »,
//  et le toast se comprend.
// ============================================================
import { describe, it, expect } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { sonstigeAktionen, UEBERSICHT } from "../../modules/antraege/aktionen.js";

const ALT = { id: "v1", typ: "vorschuss", status: "beantragt", mitarbeiterId: "e1", name: "Erfunden, Eins", betrag: 120 };

describe("parcours 055 · F4 — après le refus de la porte, l'écran relit", () => {
  it("témoin : une décision qui tient relit l'écran", async () => {
    const qc = new QueryClient(); qc.setQueryData(UEBERSICHT, { antraege: [ALT], checkins: [] });
    let relu = 0;
    const akt = sonstigeAktionen({ qc, repo: { antragBearbeiten: async () => ({ ...ALT, status: "genehmigt" }) }, refresh: async () => { relu++; } });
    await akt.antragBearbeiten({ id: "v1", status: "genehmigt", bearbeitetVon: "lohn" });
    expect(relu).toBe(1);
  });

  it("l'autre poste a déjà décidé : le refus relit l'écran (sinon il reste « beantragt »)", async () => {
    const qc = new QueryClient(); qc.setQueryData(UEBERSICHT, { antraege: [ALT], checkins: [] });
    let relu = 0;
    const repo = { antragBearbeiten: async () => { throw new Error("von „Genehmigt“ direkt nach „Abgelehnt“ ist nicht vorgesehen"); } };
    const akt = sonstigeAktionen({ qc, repo, refresh: async () => { relu++; qc.setQueryData(UEBERSICHT, { antraege: [{ ...ALT, status: "genehmigt" }], checkins: [] }); } });
    await expect(akt.antragBearbeiten({ id: "v1", status: "abgelehnt", notiz: "zu hoch", bearbeitetVon: "lohn" })).rejects.toThrow("nicht vorgesehen");
    expect(relu).toBe(1);   // ROUGE : 0
    expect(qc.getQueryData(UEBERSICHT).antraege[0].status).toBe("genehmigt");   // ROUGE : « beantragt »
  });
});
