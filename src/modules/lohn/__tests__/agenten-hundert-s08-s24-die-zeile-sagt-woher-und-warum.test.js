// ============================================================
//  05.09.2026 · SUPERVISEUR DES CENT — CONFIRMATION À BLANC.
//
//  DEUX CORRECTIONS D'ÉCRAN DE LA PAIE, DEUX SCÉNARIOS, ZÉRO BANC.
//
//   · S08 (08.fix ③ et ④) — « Ohne Satz, mit Funktionszusatz ». La colonne
//     Grundlohn du Lohn-Monat n'affichait QUE des euros : un 16,50 € composé
//     (15,00 € hérité du Grundlohn + 1,50 € posé sur CET homme pour le code
//     325) ressemblait trait pour trait à un 16,50 € saisi en dur. Rien à
//     l'écran ne permettait de vérifier que le +1,50 n'avait pas été posé sur
//     la CATÉGORIE — c'est la seconde signature d'échec du scénario, mot pour
//     mot : « le Funktionszusatz de Marek apparaît chez Ali ».
//     Beweis d'origine : « eslint propre ; 1353 tests verts » — c'est-à-dire
//     des bancs qui passaient déjà avant la correction.
//
//   · S24 (24.fix ③) — « Der abgelaufene Schein sperrt die Lohn-Freigabe ».
//     Le cadenas ne vivait que dans le bandeau du haut : sur un mois à
//     soixante-six lignes, savoir si CETTE ligne est payable obligeait à
//     relire une liste. Le scénario lit l'impact « Lohn 09/2026, ligne Frei :
//     🔒 » — sur la LIGNE. Beweis d'origine : « 1092 tests VERTS », les mêmes
//     qu'avant.
//
//  CE QUE CE BANC TIENT, ET RIEN D'AUTRE : (A) la règle qui alimente les deux
//  cellules rend bien la composition attendue, avec les chiffres du scénario ;
//  (B) l'écran l'appelle, à CET endroit, et le motif voyage avec le signe —
//  un cadenas muet ne vaut pas mieux qu'un cadenas absent (n°403).
//
//  À BLANC : aucune sonde, aucun navigateur, aucun rendu. La règle est jouée
//  sur `lib/lohn.js` ; la chaîne est lue dans le texte de l'écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { satzHerkunft, rateFor, normSd } from "../../../lib/lohn.js";

const ECRAN = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");

// Le sol de S08, au centime, sur la fonction que le scénario nomme (325 BÜP).
// Ali n'a PAS de taux propre : son 16,50 €/h est 15,00 € hérités du Grundlohn
// + 1,50 € de Funktionszusatz posé sur LUI SEUL. Marek affiche le MÊME nombre,
// mais son +1,50 vient du barème de la maison. Uwe, lui, porte un taux FIXE.
const FN = "325 BÜP";
const SD = normSd({
  mitarbeiter: [
    { id: "P-MA-ALI", name: "Ali Demir" },
    { id: "P-MA-MAREK", name: "Marek Nowak" },
    { id: "P-MA-FEST", name: "Uwe Fest" },
  ],
  funktionsZusaetze: { 325: 1.5 },                    // le barème de la MAISON
  loehne: {
    "P-MA-ALI": { std: 15, zusaetze: { 325: 1.5 } },  // +1,50 posé sur CET homme
    "P-MA-MAREK": { std: 15 },                        // +1,50 hérité du barème
    "P-MA-FEST": { std: 15, [FN]: 19 },               // un taux FIXE pour la fonction
  },
});

describe("S08 — la colonne Grundlohn dit D'OÙ VIENT le taux", () => {
  it("(A) le 16,50 € d'Ali se décompose : 15,00 € hérités + 1,50 € PROPRE à lui", () => {
    const h = satzHerkunft(SD, "P-MA-ALI", FN);
    expect(h.art).toBe("zusammengesetzt");
    expect(h.satz).toBe(16.5);
    expect(h.grund).toBe(15);
    expect(h.zusatz).toBe(1.5);
    expect(h.zusatzQuelle, "posé sur l'homme, pas sur la catégorie").toBe("eigen");
  });

  it("(A) le MÊME 16,50 € chez Marek vient du barème de la maison — et le DIT", () => {
    // Les deux hommes affichent le même nombre. Sans la provenance, l'écran ne
    // permettait pas de distinguer les deux cas : c'est tout le scénario.
    const h = satzHerkunft(SD, "P-MA-MAREK", FN);
    expect(h.satz).toBe(16.5);
    expect(h.zusatz).toBe(1.5);
    expect(h.zusatzQuelle, "hérité du barème, pas posé sur l'homme").toBe("global");
  });

  it("(A) un taux FIXE se dit « fest » — jamais une addition inventée", () => {
    const h = satzHerkunft(SD, "P-MA-FEST", FN);
    expect(h.art).toBe("fest");
    expect(h.satz).toBe(19);
    expect(h.zusatz).toBe(0);
  });

  it("(A) UNE SEULE AUTORITÉ : satzHerkunft.satz est exactement ce que rateFor paie", () => {
    // Deux calculs pour un euro, c'est deux vérités possibles sur la même
    // ligne. La provenance relit le nombre, elle ne le refait pas.
    for (const id of ["P-MA-ALI", "P-MA-MAREK", "P-MA-FEST"]) {
      expect(satzHerkunft(SD, id, FN).satz)
        .toBe(rateFor(SD, id, FN));
    }
  });

  it("(A) sans aucun taux, la cellule n'invente rien : « kein_satz »", () => {
    expect(satzHerkunft(SD, "P-MA-INCONNU", FN).art).toBe("kein_satz");
  });

  it("(B) KETTE : la cellule Grundlohn appelle satzHerkunft et se tait sur « kein_satz »", () => {
    expect(ECRAN).toContain("satzHerkunft");
    expect(ECRAN).toContain("const h = satzHerkunft(sd || {}, A.maId, r.funktion, r.date);");   // Inhaber 30.10.2026 : der Satz des Tages
    expect(ECRAN).toContain('if (h.art === "kein_satz") return null;');
  });

  it("(B) KETTE : elle NOMME les deux origines — « eigen » ou « Ausgangswert »", () => {
    expect(ECRAN).toContain('tt(h.zusatzQuelle === "eigen" ? "eigen" : "Ausgangswert")');
    expect(ECRAN).toContain('{tt("fest")}');
    // Et `sd` voyage jusqu'à la ligne : sans lui, la provenance serait vide.
    expect(ECRAN).toMatch(/<FragmentRow[^>]*[\s\S]{0,400}?\n\s*sd=\{sd\}/);
  });
});

describe("S24 — le cadenas se lit SUR LA LIGNE de l'homme", () => {
  it("(B) KETTE : la garde documentaire descend jusqu'à FragmentRow", () => {
    // Une seule source : le même `lohnSperren` (nichtPlanbar) qui alimente déjà
    // le bandeau. Un second calcul aurait pu diverger du refus de la porte.
    //
    // 05.09.2026 · KONF2 — CETTE LIGNE DEMANDAIT `lohnSperren.get(A.name)`,
    // c'est-à-dire le NOM BRUT, sur la ligne même où la Freigabe demande
    // l'IDENTITÉ (`maIdVon`, décision 27 : « deux "Müller" ne partagent pas
    // une Freigabe »). Deux hommes du même nom n'avaient qu'UNE entrée dans
    // la carte, et celui dont le dossier est propre portait le cadenas de
    // l'autre. La lecture passe désormais par `sperrGruende`, seule autorité
    // pour les TROIS lecteurs (pré-contrôle du clic, bandeau, jeton) :
    // l'exigence d'origine — une seule source — est tenue plus fort, pas
    // relâchée. Banc : agenten-konf2-S24-das-schloss-sprach-ohne-datum.
    expect(ECRAN).toContain("dokSperre={sperrGruende(A.name, A)}");   // M3.w9 : + la ligne A (lohn:gruppe_maid_1122)
    expect(ECRAN).toContain("const s = lohnSperren.get(maIdVon(name, A));");   // M3.w9 : + la ligne A
    expect(ECRAN, "la carte s'indexe sur l'homme, jamais sur son nom")
      .not.toContain("lohnSperren.get(A.name)");
    expect(ECRAN).toContain("dokSperre = null,");
  });

  it("(B) KETTE : le jeton ne paraît que sur une ligne NON libérée, et porte son motif", () => {
    expect(ECRAN).toContain("{!frei && dokSperre && dokSperre.length > 0 &&");
    expect(ECRAN).toContain("title={lohnDokumentSperrText(A.name, dokSperre)}");
  });

  it("(B) KETTE : il nomme le TYPE du document, et compte les autres", () => {
    // « 🔒 Führerschein +2 » : le premier document nommé, les suivants comptés.
    // Un cadenas nu obligerait à rouvrir le dossier pour savoir lequel manque.
    expect(ECRAN).toContain('{dokSperre[0].typName || tt("Dokument")}');
    expect(ECRAN).toContain('{dokSperre.length > 1 ? ` +${dokSperre.length - 1}` : ""}');
  });

  it("(B) KETTE : le cadenas VERT de la libération reste distinct du cadenas ROUGE du blocage", () => {
    // Deux faits opposés ne portent pas le même vêtement : « freigegeben » est
    // vert, la serrure documentaire est rouge.
    expect(ECRAN).toContain('<span className="wchip green" title={tt("Der Lohn ist freigegeben")}>');
    expect(ECRAN).toContain('<span className="wchip red" style={{ marginRight: 6 }}');
  });
});
