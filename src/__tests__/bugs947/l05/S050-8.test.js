//  S050-8 (LOW) — le motif disait le contraire de ce qui s'etait passe.
//
//  Le `catch` du chemin de retour de `unterschreiben` rendait
//  `ohne_unterschrift_kein_rueckweg` — « Ohne Unterschrift geht nichts an den
//  Leistungsnachweis-Manager zurueck » — pour TOUTE panne du retour (le tirage
//  du PDF, la cloche), alors que la signature venait d'etre enregistree. Le
//  lecteur partait chercher une signature qui etait la. Un refus dit SON
//  motif, pas celui du voisin.
//
//  Le libelle est la phrase TAILLEE pour ce cas : elle dit les DEUX faits a la
//  fois — la signature est enregistree, le retour a echoue. Les cinq
//  traductions ont ete routees a la coordination (rapport §2.1) et posees dans
//  src/i18n.auto.js sur bugs947/coordination (664fe5fd1), donc la cle est vive.
import { describe, it, expect } from "vitest";
import { DOKUMENT_REFUS, refus } from "../../../lib/dokument/objekt.js";

describe("S050-8 — un echec du retour n'est pas une signature manquante", () => {
  it("les deux motifs existent, et ils ne disent pas la meme chose", () => {
    expect(DOKUMENT_REFUS.ohne_unterschrift_kein_rueckweg).toBeTruthy();
    expect(DOKUMENT_REFUS.rueckweg_fehlgeschlagen).toBeTruthy();
    expect(DOKUMENT_REFUS.rueckweg_fehlgeschlagen)
      .not.toBe(DOKUMENT_REFUS.ohne_unterschrift_kein_rueckweg);
  });

  it("le motif de l'echec ne parle PAS d'une signature manquante", () => {
    expect(DOKUMENT_REFUS.rueckweg_fehlgeschlagen).not.toMatch(/Ohne Unterschrift/);
  });

  //  Le generique « Aktion fehlgeschlagen » ne disait que la moitie de
  //  l'histoire : il laissait croire que rien n'avait abouti, alors que la
  //  signature etait rangee. La phrase taillee dit les deux faits.
  it("le motif dit que la signature est gardee ET que le retour a echoue", () => {
    const t = DOKUMENT_REFUS.rueckweg_fehlgeschlagen;
    expect(t).toMatch(/Unterschrift/);
    expect(t).toMatch(/gespeichert/);
    expect(t).toMatch(/R(ü|ue)ckweg/);
    expect(t).toMatch(/fehlgeschlagen/);
    expect(t).not.toBe("Aktion fehlgeschlagen");
  });

  it("le refus porte sa cause ET dit que la signature est rangee", () => {
    const r = refus("rueckweg_fehlgeschlagen", { grund: "PDF-Motor gefallen", unterschrift: "gespeichert" });
    expect(r.code).toBe("rueckweg_fehlgeschlagen");
    expect(r.grund).toBe("PDF-Motor gefallen");
    expect(r.unterschrift).toBe("gespeichert");
    expect(r.text).toBe(DOKUMENT_REFUS.rueckweg_fehlgeschlagen);
  });

  it("et le motif de la signature manquante, lui, reste pour son propre cas", () => {
    expect(DOKUMENT_REFUS.ohne_unterschrift_kein_rueckweg).toMatch(/Ohne Unterschrift/);
  });
});
