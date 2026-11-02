// ============================================================
//  E7 · U7.4 — LE BARÈME S'AFFICHE, ET TOUT CHANGEMENT S'ANNONCE.
//
//  Contrat, verbatim :
//
//      « Afficher le barème actif dans le cockpit. Tout changement doit être
//        annoncé, daté et attribué afin que le classement ne change JAMAIS
//        SILENCIEUSEMENT. »
//
//  LE DÉFAUT QUE ÇA FERME NE PRODUIT AUCUNE ERREUR. Un barème modifié sans
//  annonce ne casse rien : l'assistant continue de proposer, les écrans
//  s'affichent, et les propositions changent — sans que personne puisse
//  relier le changement à sa cause. Un planificateur qui remarque
//  « l'assistant propose n'importe quoi depuis quelques jours » n'a aucun
//  moyen de savoir que quelqu'un a déplacé un poids. **Il conclura que
//  l'outil s'est dégradé.**
//
//  C'est la troisième famille de cette campagne — le déclencheur manquant —
//  vue depuis la confiance : la règle est juste, elle s'applique, et rien ne
//  DIT qu'elle a changé.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  le cockpit dit QUOI, DEPUIS QUAND et PAR QUI — les trois.
//   F2  aucun barème enregistré → il le dit, il n'invente pas.
//   F3  un changement sans auteur est REFUSÉ.
//   F4  un changement sans date est REFUSÉ.
//   F5  l'annonce dit ce qui a bougé, de combien.
//   F6  un « changement » qui ne change rien se voit comme tel.
//   F7  le changement porte l'empreinte du nouveau barème (U7.2).
//   F8  un GF ne peut pas glisser un verrou dans un changement de barème.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  baremAnzeige, baremWechsel, baremWechselText, baremId,
  STRATEGIE, STRATEGIE_LABEL, GEWICHT_SCHLUESSEL,
} from "../logic.js";

const HISTORIE = [
  { abIso: "2026-08-01", strategie: STRATEGIE.AUSGEWOGEN, wer: "Geschäftsführung" },
  { abIso: "2026-08-10", strategie: STRATEGIE.GUENSTIG, wer: "Geschäftsführung" },
];

describe("U7.4 — le classement ne change jamais silencieusement", () => {
  it("F1 · le cockpit dit QUOI, DEPUIS QUAND et PAR QUI", () => {
    // Un seul des trois ne suffit pas a rendre un classement explicable.
    const a = baremAnzeige(HISTORIE, "2026-08-15");
    expect(a.strategie).toBe(STRATEGIE.GUENSTIG);
    expect(a.seit).toBe("2026-08-10");
    expect(a.wer).toBe("Geschäftsführung");
    expect(a.text).toContain(STRATEGIE_LABEL[STRATEGIE.GUENSTIG]);
    // 16.10.2026 · BUGS-947 S127-6 — LE « DEPUIS QUAND » SE MESURE ENCORE,
    // DANS LA LANGUE DE L'ECRAN. Cette ligne exigeait la forme ISO dans le
    // TEXTE, alors que le commentaire de `baremAnzeige` promet
    // « Günstig · seit 10.08.2026 · Geschäftsführung » : elle gardait le
    // defaut. Le fait qu'elle mesure — la date de prise d'effet EST dans le
    // texte — est garde tel quel, et la forme ISO reste exigee la ou elle est
    // une donnee (`a.seit`, deux lignes plus haut).
    expect(a.text).toContain("10.08.2026");
    expect(a.text).toContain("Geschäftsführung");
  });

  it("F2 · aucun barème enregistré → il le dit, il n'invente pas", () => {
    const a = baremAnzeige([], "2026-08-15");
    expect(a.aktiv).toBe(null);
    expect(a.text, "l'ecran doit dire qu'il n'y a rien").toBeTruthy();
    expect(a.strategie, "…et sur quoi il retombe").toBe(STRATEGIE.AUSGEWOGEN);
    // avant toute entree d'historique, meme chose
    expect(baremAnzeige(HISTORIE, "2026-07-01").aktiv).toBe(null);
  });

  it("F3 · un changement sans auteur est REFUSÉ", () => {
    // Un classement qui change sans qu'on puisse dire qui l'a decide n'est
    // pas defendable devant la personne qu'il declasse.
    const r = baremWechsel({ nach: { strategie: STRATEGIE.GUENSTIG }, abIso: "2026-08-15" });
    expect(r.ok).toBe(false);
    expect(r.grund).toBe("kein_urheber");
    expect(r.eintrag, "rien n'est enregistre").toBe(null);
  });

  it("F4 · un changement sans date est REFUSÉ", () => {
    const r = baremWechsel({ nach: { strategie: STRATEGIE.GUENSTIG }, wer: "GF" });
    expect(r.ok).toBe(false);
    expect(r.grund).toBe("kein_datum");
    // …et un changement sans barème non plus
    expect(baremWechsel({ wer: "GF", abIso: "2026-08-15" }).grund).toBe("kein_barem");
  });

  it("F5 · l'annonce dit ce qui a bougé, de combien", () => {
    const r = baremWechsel({
      von: { strategie: STRATEGIE.AUSGEWOGEN },
      nach: { strategie: STRATEGIE.GUENSTIG },
      wer: "Geschäftsführung", abIso: "2026-08-15",
    });
    expect(r.ok).toBe(true);
    expect(r.eintrag.geaendert.map((g) => g.schluessel)).toEqual(["satz"]);
    const txt = baremWechselText(r.eintrag);
    // 01.10.2026 · clause 306 ② : l'annonce parle métier. Le poids est nommé
    // (« Stundensatz ») et sa direction dite (« zählt stärker ») ; les nombres
    // restent dans `eintrag.geaendert`, pour le jour d'une contestation.
    expect(txt).toContain("Stundensatz zählt stärker");
    expect(r.eintrag.geaendert[0]).toMatchObject({ schluessel: "satz" });
    expect(txt).toContain("Geschäftsführung");
    expect(txt).toContain("2026-08-15");
  });

  it("F6 · un « changement » qui ne change rien se voit comme tel", () => {
    // Sinon l'historique se remplit de bruit, et le vrai changement s'y noie.
    const r = baremWechsel({
      von: { strategie: STRATEGIE.AUSGEWOGEN },
      nach: { strategie: STRATEGIE.AUSGEWOGEN },
      wer: "GF", abIso: "2026-08-15",
    });
    expect(r.ok).toBe(true);
    expect(r.eintrag.ohneWirkung).toBe(true);
    expect(r.eintrag.geaendert).toHaveLength(0);
    expect(baremWechselText(r.eintrag)).toMatch(/keine Auswirkung/);
  });

  it("F7 · le changement porte l'empreinte du nouveau barème", () => {
    const r = baremWechsel({
      nach: { strategie: STRATEGIE.WENIGSTE_AENDERUNGEN },
      wer: "GF", abIso: "2026-08-15",
    });
    expect(r.eintrag.baremId).toBe(baremId(r.eintrag.gewichte));
    expect(r.eintrag.baremId).toMatch(/^barem:/);
  });

  it("F8 · un verrou ne se glisse pas dans un changement de barème", () => {
    // La frontiere de U7.3 tient aussi ici : le chemin d'entree du barème
    // passe par `gewichteFuer`, donc un verrou n'a nulle part ou aller.
    const r = baremWechsel({
      nach: { strategie: STRATEGIE.BENUTZERDEFINIERT,
        gewichte: { satz: -2, dokument: -50, darfEingeplantWerden: false } },
      wer: "GF", abIso: "2026-08-15",
    });
    expect(r.ok).toBe(true);
    expect(r.eintrag.gewichte.satz).toBe(-2);
    expect(r.eintrag.gewichte.dokument).toBeUndefined();
    expect(r.eintrag.gewichte.darfEingeplantWerden).toBeUndefined();
    expect(Object.keys(r.eintrag.gewichte).sort())
      .toEqual([...GEWICHT_SCHLUESSEL].sort());
  });
});
