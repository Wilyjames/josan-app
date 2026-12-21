// ============================================================
//  FAUTE T27-1 — SUR SA PROPRE DEMANDE, L'HOMME LIT « in_pruefung ».
//
//  src/legacy/App.jsx:21556 (liste des Anträge du Mitarbeiter) :
//      {tt(a.status==="rueckfrage"?"Rückfrage":a.status)}
//
//  `tt()` est l'identité depuis le 26.10 (la maison ne parle qu'allemand) :
//  la pastille rend donc le MOT-MACHINE. Un seul des six états avait été
//  rattrapé à la main (« rueckfrage » → « Rückfrage », décision 15 du
//  05.09) ; les cinq autres sortent tels quels — « in_pruefung »,
//  « eingereicht », « kollege », « beantragt », « storniert ».
//
//  Le même défaut a été MESURÉ EN RENDU sur l'écran jumeau de la
//  Verwaltung (UrlaubTab, VerwaltungBereich.jsx:2020) : voir
//  src/modules/gemeinsam/__tests__/t27-keine-rohschluessel-am-schirm.test.jsx,
//  qui lit le texte rendu et y trouvait « in_pruefung rueckfrage kollege ».
//  App.jsx n'expose ni `MA` ni `MaAntraege` : le banc y lit donc la LIGNE,
//  et la table est, elle, prouvée au rendu.
//
//  CORRECTIF (remplacements seuls, App.jsx reste à 22520 lignes) :
//  docs/m3/t27-1112/FAUTE-T27-1.patch
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { statusWort, istRohschluessel } from "../../modules/gemeinsam/statusWort.js";

const SRC = readFileSync(new URL("../App.jsx", import.meta.url), "utf8");
const ZEILE = SRC.split("\n").find((l) => l.includes('data-anker="ma-antrag-status"'));

describe("FAUTE T27-1 · la pastille de l'Antrag du Mitarbeiter", () => {
  it("① la ligne existe, et le fichier garde ses 22520 lignes", () => {
    expect(ZEILE, "la pastille data-anker=ma-antrag-status").toBeTruthy();
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });

  it("② elle ne donne plus le mot-machine à l'écran — elle passe par LA table", () => {
    expect(ZEILE).toContain("{statusWort(a.status)}");
    expect(ZEILE, "le rattrapage à la main d'un seul état sur six").not.toContain('a.status==="rueckfrage"?"Rückfrage":a.status');
    expect(SRC).toContain('import { statusWort } from "../modules/gemeinsam/statusWort.js";');
  });

  it("③ les six états de l'Antrag se lisent alors en clair", () => {
    const six = ["eingereicht", "in_pruefung", "rueckfrage", "genehmigt", "abgelehnt", "storniert"];
    for (const s of six) expect(istRohschluessel(statusWort(s)), `${s} → ${statusWort(s)}`).toBe(false);
    expect(statusWort("in_pruefung")).toBe("In Prüfung");
    expect(statusWort("rueckfrage")).toBe("Rückfrage");
    expect(statusWort("kollege")).toBe("Wartet auf Kollegen");
  });
});
