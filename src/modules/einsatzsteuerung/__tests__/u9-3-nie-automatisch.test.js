// ============================================================
//  E9 · U9.3 — JAMAIS D'APPLICATION AUTOMATIQUE.
//
//  Contrat, verbatim :
//
//      « JAMAIS d'application automatique. Le bouton doit être `Lösungen
//        vorschlagen`, pas `Probleme automatisch lösen`. L'Einsatzleiter
//        choisit. »
//
//  LE CONTRAT PARLE D'UN LIBELLÉ DE BOUTON, ET CE N'EST PAS ANECDOTIQUE.
//  « Résoudre automatiquement les problèmes » promet que la machine sait
//  mieux. « Proposer des solutions » dit qu'elle aide. Entre les deux il n'y
//  a qu'un mot, et toute la différence entre un outil et une autorité.
//
//  Un Einsatzleiter qui clique sur « résoudre automatiquement » n'a pas
//  décidé — il a accepté. Et quand la proposition était mauvaise, il devra
//  **quand même** l'expliquer à la personne qu'elle a déplacée. On ne lui
//  rend pas service en lui retirant le geste.
//
//  MAIS UN LIBELLÉ NE GARANTIT RIEN. On pourrait écrire le bon texte et
//  laisser une fonction `alleAnwenden()` à côté. La garantie doit être la
//  même qu'en U6.3 : **il n'existe aucune fonction qui applique.**
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  le module n'exporte AUCUNE fonction qui applique.
//   F2  le libellé est fixé, et les interdits sont nommés.
//   F3  accepter exige un Einsatzleiter NOMMÉ.
//   F4  …et une date.
//   F5  accepter ne fait qu'ouvrir le chemin normal (U6.2) — ça n'applique
//       rien.
//   F6  ce qu'il a VU en acceptant est conservé.
//   F7  refuser est un acte aussi, et son motif est obligatoire.
//   F8  aucune fonction de ce module ne prend un écrivain.
// ============================================================
import { describe, it, expect } from "vitest";
import * as mod from "../logic.js";
import {
  OPTIMIERER_BESCHRIFTUNG, OPTIMIERER_VERBOTENE_BESCHRIFTUNG,
  optimierungAnnehmen, optimierungAblehnen, optimierungVorschlag,
  uebernahmePlan, LAGE,
} from "../logic.js";

const VORSCHLAG = optimierungVorschlag({
  titel: "Anna statt Bernd", ersparnis: 42, ersparnisLage: LAGE.BERECHNET,
  bestaetigungenNeu: 2, entfernte: ["Bernd Klein"], hinzugefuegte: ["Anna Weber"],
  aktionen: [{ art: "zuweisen", bi: 0, pi: 1, tag: 2, wert: "Anna Weber", vorher: "Bernd Klein" }],
});

describe("U9.3 — l'Einsatzleiter choisit", () => {
  it("F1 · le module n'exporte AUCUNE fonction qui applique", () => {
    // Un libelle ne garantit rien : on pourrait ecrire le bon texte et
    // laisser un alleAnwenden() a cote. La garantie est structurelle.
    const suspects = Object.keys(mod).filter((k) =>
      /automatisch|alleAnwenden|alleUebernehmen|autoAnwenden|sofortAnwenden/i.test(k));
    expect(suspects, "aucune porte derobee").toEqual([]);
  });

  it("F2 · le libellé est fixé, et les interdits sont nommés", () => {
    expect(OPTIMIERER_BESCHRIFTUNG).toBe("Lösungen vorschlagen");
    expect(OPTIMIERER_VERBOTENE_BESCHRIFTUNG).toContain("Probleme automatisch lösen");
    // le bon libelle n'est jamais dans la liste des interdits
    expect(OPTIMIERER_VERBOTENE_BESCHRIFTUNG).not.toContain(OPTIMIERER_BESCHRIFTUNG);
  });

  it("F3 · accepter exige un Einsatzleiter NOMMÉ", () => {
    // « Accepte par (vide) » est exactement la trace qu'on cherche quand une
    // decision a mal tourne — et celle qu'on ne peut pas relire.
    for (const vide of ["", "   ", null, undefined]) {
      const r = optimierungAnnehmen(VORSCHLAG, { wer: vide, am: "2026-08-15" });
      expect(r.ok, `« ${vide} » n'est pas quelqu'un`).toBe(false);
      expect(r.grund).toBe("kein_einsatzleiter");
      expect(r.aktionen, "et rien ne part").toHaveLength(0);
    }
  });

  it("F4 · …et une date", () => {
    const r = optimierungAnnehmen(VORSCHLAG, { wer: "Sabrina K." });
    expect(r.ok).toBe(false);
    expect(r.grund).toBe("kein_datum");
    expect(optimierungAnnehmen(null, { wer: "x", am: "2026-08-15" }).grund)
      .toBe("kein_vorschlag");
  });

  it("F5 · accepter n'applique rien — ça ouvre le chemin normal", () => {
    const r = optimierungAnnehmen(VORSCHLAG, { wer: "Sabrina K.", am: "2026-08-15" });
    expect(r.ok).toBe(true);
    expect(r.aktionen).toHaveLength(1);
    // Les actions partent vers U6.2, qui les rejouera UNE PAR UNE par le
    // chemin normal. Ici, rien n'est applique : on obtient un VERDICT.
    const plan = uebernahmePlan({ aktionen: r.aktionen },
      { lesen: () => "Bernd Klein", tuer: () => ({ erlaubt: true }) });
    expect(plan.anwendbar).toHaveLength(1);
    expect(plan.gesamt).toBe(1);
  });

  it("F6 · ce qu'il a VU en acceptant est conservé", () => {
    // Si la proposition change ensuite, on saura qu'il n'a pas accepte
    // celle-la.
    const r = optimierungAnnehmen(VORSCHLAG, { wer: "Sabrina K.", am: "2026-08-15" });
    expect(r.angenommen.gewinn).toBe(42);
    expect(r.angenommen.folgen.bestaetigungenNeu).toBe(2);
    expect(r.angenommen.folgen.anzahlPersonen).toBe(2);
    expect(r.angenommen.wer).toBe("Sabrina K.");
    expect(r.angenommen.am).toBe("2026-08-15");
    expect(typeof r.angenommen.mager).toBe("boolean");
  });

  it("F7 · refuser est un acte, et son motif est obligatoire", () => {
    // Un refus repete sur le meme motif dit quelque chose du bareme ou des
    // donnees. « Refuse » sans raison n'apprend rien a personne.
    const sansMotif = optimierungAblehnen(VORSCHLAG, { wer: "Sabrina K.", am: "2026-08-15" });
    expect(sansMotif.ok).toBe(false);
    expect(sansMotif.grund).toBe("kein_motiv");

    const ok = optimierungAblehnen(VORSCHLAG, {
      wer: "Sabrina K.", am: "2026-08-15", grund: "Bernd kennt die Baustelle",
    });
    expect(ok.ok).toBe(true);
    expect(ok.abgelehnt.motiv).toBe("Bernd kennt die Baustelle");
    expect(ok.abgelehnt.wer).toBe("Sabrina K.");
  });

  it("F8 · aucune fonction de ce module ne prend un écrivain", () => {
    // Meme preuve qu'en U6.3 : on tend des ecrivains, ils ne sont pas
    // regardes. `optimierungAnnehmen` n'accepte que `wer` et `am`.
    const appels = [];
    const espion = (n) => (...a) => { appels.push([n, a]); };
    const r = optimierungAnnehmen(VORSCHLAG, {
      wer: "Sabrina K.", am: "2026-08-15",
      anwenden: espion("anwenden"), schreiben: espion("schreiben"),
      benachrichtigen: espion("notif"),
    });
    expect(r.ok).toBe(true);
    expect(appels, "rien n'a ete appele").toHaveLength(0);
    expect(Object.keys(r.angenommen)).not.toContain("anwenden");
  });
});
