// ============================================================
//  05.09.2026 (21 h) · KONF2 · S08 — « DER MANN OHNE SATZ UND DER
//  FUNKTIONSZUSATZ ». Confirmation d'écran REJUGÉE.
//
//  CE QUE LE MESUREUR A RENDU (S08.confirm.json) — verdikt ROUGE, trois
//  cellules, dont une avec `ecran_manquant:true` :
//
//   rot② « Marek Nowak porte Grundlohn 15,00 €/h + Funktionszusatz eigen
//         1,50 €/h sur 325 BÜP »
//         wo      : VERWALTUNG > Stundenlöhne, cases FUNKTIONEN
//         gelesen : « les 14 title lus sont exactement les 14 libellés de
//                   Funktion BRUTS (100 SI, 150 SA, ..., 325 BUEP, ...,
//                   425 WS HFE) — jamais un texte composé »
//
//   rot③ « la ligne Marek Nowak dépliée montre sous le Grundlohn de chaque
//         Einsatz sa composition geerbt/eigen »
//         wo      : VERWALTUNG > Lohn-Monat, ligne tr.lm-row + tr.lm-det
//         gelesen : « aucune ligne tr.lm-row ni tr.lm-det trouvée »
//         ecran_manquant : TRUE
//
//  LE MESUREUR LISAIT LE BON ÉCRAN. C'EST L'ÉCRAN QUI NE DISAIT PAS.
//
//  (a) LE MENU PORTE DEUX ENTRÉES, PAS UNE (App.jsx l.1790) :
//        ["lohnauto","Lohn (automatisch)"]  → LohnBereich.jsx (le module)
//        ["lohnmonat","Lohn-Monat"]         → LohnMonatView  (App.jsx)
//      Le correctif du 05.09 (08.fix.json ③) avait posé la composition
//      geerbt/eigen dans le MODULE seul. L'écran qui porte le NOM du
//      scénario — celui où l'on va quand on lit « Lohn-Monat » dans le
//      tableau d'impact — affichait encore des euros nus. Deux écrans, deux
//      vérités : la faute même que S08 existe pour tuer, rejouée par son
//      propre correctif. `ecran_manquant` est donc FAUX (les deux vues
//      rendent bien `tr.lm-row`/`tr.lm-det`) et le ROUGE est JUSTE.
//
//  (b) LE TITLE DES STUNDENLÖHNE NE POUVAIT PAS SE COMPOSER DANS DEUX CAS.
//      Il ne s'armait que sur `erbt != null`, c'est-à-dire un Grundlohn
//      présent ET aucun taux explicite. Un taux EXPLICITE retombait donc sur
//      `f` — le libellé BRUT. C'est mot pour mot ce que la mesure a lu ; et
//      un Zusatz NUL écrivait « + 0,00 € Ausgangswert », qui NOMME un barème
//      là où il n'y en a aucun (la cellule « Ali/Elena inchangés, et c'est
//      la preuve » du tableau d'impact). Le title recomposait en outre le
//      taux à la main (`rateFor` + `zusatzFuer` + `L.std`) et n'empruntait à
//      `satzHerkunft` que le MOT : trois lectures du même barème pour une
//      seule addition — l'inverse de ce que le correctif annonçait
//      (« une seule autorité pour le nombre et pour sa provenance »).
//
//  TROIS ÉTAGES :
//   PORTE  — `satzHerkunft` sur les chiffres EXACTS du scénario.
//   SOURCE — le dépôt n'a ni jsdom ni testing-library : le branchement des
//            deux écrans se prouve sur la source, comme n°297/301/302/303.
//   SONDE  — ce que le mesureur a lu, relu contre le code : `ecran_manquant`
//            démenti, et le motif réel du ROUGE nommé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { satzHerkunft, rateFor } from "../../../lib/lohn.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const BEREICH = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");

// Le sol du scénario, aux chiffres du tableau d'impact — jamais de la
// production : Marek porte le +1,50 €/h sur LUI, Ali ne l'a pas.
const SD = {
  funktionsZusaetze: {},
  loehne: {
    "ma-marek": { std: 15, zusaetze: { 325: 1.5 } },
    "ma-ali": { std: 16.5 },
    "ma-elena": { std: 13.5 },
    "ma-piotr": {},
    "ma-fix": { std: 15, "325 BÜP": 19 },
  },
};

describe("KONF2 · S08 ① PORTE — la provenance du taux, aux chiffres du scénario", () => {
  it("Marek : 16,50 €/h = 15,00 geerbt + 1,50 eigen sur 325 BÜP", () => {
    const h = satzHerkunft(SD, "ma-marek", "325 BÜP");
    expect(h).toMatchObject({ satz: 16.5, art: "zusammengesetzt", grund: 15, zusatz: 1.5, zusatzQuelle: "eigen" });
    // Le total et sa provenance viennent de la MÊME autorité.
    expect(h.satz).toBe(rateFor(SD, "ma-marek", "325 BÜP"));
    expect(h.grund + h.zusatz).toBe(h.satz);
  });

  it("Ali : LE MÊME 16,50 €/h, pour une tout autre raison — et le +1,50 ne l'a pas suivi", () => {
    const h = satzHerkunft(SD, "ma-ali", "325 BÜP");
    expect(h.satz).toBe(16.5);
    expect(h.grund).toBe(16.5);
    // Cellule « Ali/Elena inchangés, et c'est la preuve » : le +1,50 posé sur
    // MAREK n'a pas fui vers la CATÉGORIE. Zusatz nul → AUCUN barème n'est
    // nommé : `zusatzQuelle` est null, jamais « Ausgangswert ».
    expect(h.zusatz).toBe(0);
    expect(h.zusatzQuelle).toBeNull();
    expect(satzHerkunft(SD, "ma-elena", "325 BÜP")).toMatchObject({ satz: 13.5, zusatz: 0, zusatzQuelle: null });
  });

  it("un barème GLOBAL se nomme `global` — et ne recouvre pas le `eigen` de Marek", () => {
    const sd = { ...SD, funktionsZusaetze: { 325: 0.5 } };
    expect(satzHerkunft(sd, "ma-ali", "325 BÜP")).toMatchObject({ satz: 17, zusatz: 0.5, zusatzQuelle: "global" });
    expect(satzHerkunft(sd, "ma-marek", "325 BÜP")).toMatchObject({ satz: 16.5, zusatz: 1.5, zusatzQuelle: "eigen" });
  });

  it("un taux EXPLICITE se déclare `fest` — c'est le cas que le title taisait", () => {
    const h = satzHerkunft(SD, "ma-fix", "325 BÜP");
    expect(h).toMatchObject({ satz: 19, art: "fest", grund: 19, zusatz: 0, zusatzQuelle: null });
  });

  it("Piotr, sans Grundlohn : `kein_satz` — jamais un taux de zéro", () => {
    expect(satzHerkunft(SD, "ma-piotr", "100 SI").art).toBe("kein_satz");
    expect(satzHerkunft(SD, "ma-inconnu", "100 SI").art).toBe("kein_satz");
  });
});

describe("KONF2 · S08 ② SOURCE — les DEUX écrans du Lohn-Monat disent la même phrase", () => {
  it("le menu VERWALTUNG porte bien DEUX entrées, et elles rendent deux vues différentes", () => {
    expect(APP).toMatch(/\["lohnauto","Lohn \(automatisch\)"/);
    expect(APP).toMatch(/\["lohnmonat","Lohn-Monat"/);
    // 27.10.2026 (W4 A12, coordination) : le bandeau des montants précède la vue (même vue, mêmes props).
    // 08.11.2026 (A) : B.r33 R3.3 (696b304854, jeton A) monte le dépôt des coûts salariaux entre le bandeau et la vue,
    // même agrégat que Statistik ; la vue reste la même, le bandeau la précède toujours.
    expect(APP).toMatch(/view==="lohnmonat"&&<><LohnBetragHinweis drole=\{drole\}\/>(?:<UrlaubArbeitHinweis antraege=\{props\.antraege\} data=\{data\}\/>)?<LohnkostenAblage \{\.\.\.props\} drole=\{drole\}\/><LohnMonatView/);   // audit 10.11 Urlaub B1 : l'avertissement « Arbeit geht vor » peut suivre le bandeau
    expect(APP).toMatch(/view==="lohnauto"&&<><LohnBetragHinweis drole=\{drole\} schirm="lohnauto"\/>(?:<UrlaubArbeitHinweis antraege=\{props\.antraege\} data=\{data\}\/>)?<LohnBereich/);   // 27.10.2026 A12 : bandeau des montants devant
  });

  it("la vue « Lohn-Monat » (legacy) porte enfin la composition — même autorité que le module", () => {
    // La cellule Grundlohn du détail : euros, PUIS d'où vient le taux.
    const zelle = APP.match(/\{r\.L\.rate\?euro\(r\.L\.grund\):tt\("kein Satz"\)\}[\s\S]{0,700}?<\/td>/);
    expect(zelle, "cellule Grundlohn de tr.lm-det introuvable dans LohnMonatView").toBeTruthy();
    expect(zelle[0]).toContain("satzHerkunft(sd,id,r.funktion,r.date)");
    expect(zelle[0]).toContain('tt("geerbt")');
    expect(zelle[0]).toContain('tt("fest")');
    expect(zelle[0]).toContain('h.zusatzQuelle==="eigen"?"eigen":"Ausgangswert"');
    // Sans taux, la cellule ne parle pas : pas de « 0,00 €/h » fabriqué.
    expect(zelle[0]).toContain('h.art==="kein_satz")return null');
  });

  it("les deux écrans emploient les MÊMES mots, dans le MÊME ordre", () => {
    // Les deux fichiers n'ont pas la même mise en page (le module espace ses
    // opérateurs, le legacy les serre) : on compare la PHRASE, pas les blancs.
    const ohneRaum = (s) => s.replace(/\s+/g, "");
    const A = ohneRaum(APP); const B = ohneRaum(BEREICH);
    for (const wort of ['tt("geerbt")', 'tt("fest")', 'h.zusatzQuelle==="eigen"?"eigen":"Ausgangswert"']) {
      expect(B, `le module a perdu ${wort}`).toContain(ohneRaum(wort));
      expect(A, `l'écran legacy a perdu ${wort}`).toContain(ohneRaum(wort));
    }
    // Les deux rendent le TOTAL d'abord, sa composition ensuite.
    // 16.10.2026 : la machine i18n (complete-i18n.cjs) a enrôlé le « /h » nu
    // du module en tt("/h") — les MOTS affichés ne bougent pas, la source si.
    expect(BEREICH).toMatch(/\{eur\(h\.satz\)\}\{tt\("\/h"\)\}/);
    expect(APP).toMatch(/\{eurKurz\(h\.satz\)\} €\/h/);
  });

  it("Stundenlöhne : le title lit `satzHerkunft` SEUL — plus de recomposition à la main", () => {
    const bloc = APP.match(/const h=satzHerkunft\(sd,m\.id,f\);[\s\S]{0,1200}?title=\{titel\}/);
    expect(bloc, "le title composé des cases FUNKTIONEN est introuvable").toBeTruthy();
    // rot② : un taux fixe ne retombe plus sur le libellé brut de la fonction.
    expect(bloc[0]).toContain('h.art==="fest"');
    // et un Zusatz nul n'écrit plus « + 0,00 € Ausgangswert ».
    expect(bloc[0]).toContain("h.zusatz?");
    // `kein_satz` seul garde le libellé brut : sans Grundlohn il n'y a rien à dire.
    expect(bloc[0]).toContain('h.art==="kein_satz"?f');
    // L'ancienne addition à trois lectures a disparu — `zusatzFuer` n'est plus
    // appelée sur cet écran, et l'import ne la traîne plus.
    expect(APP).not.toContain("zusatzFuer(f,L,sd)");
    expect(APP).not.toMatch(/import \{[^}]*\bzusatzFuer\b[^}]*\} from "\.\.\/lib\/lohn\.js"/);
  });
});

describe("KONF2 · S08 ③ SONDE — `ecran_manquant:true` est démenti par la source", () => {
  it("tr.lm-row ET tr.lm-det existent dans LES DEUX vues du Lohn-Monat", () => {
    expect(APP).toContain('<tr className="lm-row" onClick={()=>setOpen(');
    // fix tranche3 (bd391de374, AUS app:fix_tranche3_1208) : AN trie une COPIE des lignes (ft3), AUS trie v.rows comme avant
    expect(APP).toMatch(/\(ft3\(\)\?\[\.\.\.v\.rows\]:v\.rows\)\.sort\([\s\S]{0,80}?<tr key=\{i\} className="lm-det">/);
    expect(BEREICH).toContain('<tr className="lm-row"');
    expect(BEREICH).toContain('<tr key={i} className="lm-det">');
  });

  it("la barre des mois `.mp` existe dans les deux vues : une mesure peut changer de mois", () => {
    expect(APP).toContain('<div className="mp">');
    expect(BEREICH).toContain('<div className="mp">');
  });

  it("le Prüfassistent se rend TOUJOURS — la tuile Null-Euro-Schicht ne s'efface pas à 0", () => {
    const panel = readFileSync("src/modules/lohn/components/PruefassistentPanel.jsx", "utf8");
    // Le panneau n'a AUCUNE sortie anticipée : sitôt `bereit` calculé, il rend
    // sa section. Le mesureur de la 1ʳᵉ confirmation avait cru l'inverse
    // (« la garde `!anomalien.length && !nullEuro.length` → le panneau ne se
    // rend PAS du tout ») ; cette garde ne choisit qu'entre la ligne « ✓ » et
    // la liste, à l'INTÉRIEUR de la section.
    expect(panel).toMatch(/const bereit = blocker\.gesamt === 0;\s*return \(/);
    expect(panel).toMatch(/!anomalien\.length && !nullEuro\.length\s*\?\s*<div className="okrow"/);
    expect(panel).toContain('{zahlOderStrich(blocker.ohneSatz, QUELLE.lohn)}');
    expect(panel).toContain('{tt("Null-Euro-Schicht")}');
    // et il est monté sans condition en tête du Lohn-Monat automatique.
    expect(BEREICH).toMatch(/<PruefassistentPanel res=\{res\} monat=\{mk\}/);
  });
});
