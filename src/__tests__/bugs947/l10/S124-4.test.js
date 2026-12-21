// ============================================================
//  BUGS-947 / L10 · S124-4 et S124-6 — DEUX PROMESSES DU NACHWEIS-PANEL.
//
//  S124-4 · UN RANG DE LISTE N'IDENTIFIE PAS UNE LIGNE. Le selecteur de
//  statut du jour se souvenait du RANG `i` de la ligne depliee. Si la liste
//  du materiel change pendant qu'il est ouvert — une position retiree du
//  Baustellenkasten, le plan relu — le rang 3 designe un AUTRE article, et
//  `eigenerStatus` (un seul etat partage) part avec lui : le mot qu'on etait
//  en train d'ecrire pour « Schienenprofil » se posait sur « Kleineisen ».
//  La ligne se designe desormais par la MEME cle que son ecriture
//  (`planStatusSetzen` par article, `materialStatusSetzen` par indice de
//  stockage), et une cle qui a quitte la liste vaut « ferme ».
//
//  S124-6 · LE REFUS DE L'HOTE A SON CHAMP. Le champ « Buchstabe » appelait
//  `onPersonAendern` a nu : un refus (mois clos, droit manquant, place
//  inconnue) levait dans un gestionnaire d'evenement React, rien n'arrivait
//  dans `fehler`, la lettre semblait prise et seule la console le savait.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/NachweisPanel.jsx", import.meta.url), "utf8");

// Le harnais : la cle de ligne et la deduction « encore ouverte ? », telles
// qu'elles sont ecrites dans le panneau.
const zeilenKey = (m) => (m && m.quelle === "plan"
  ? "plan|" + String((m && m.artikel) || (m && m.name) || "")
  : "schicht|" + String(m && m.index));
const offenVon = (material, statusOffen) => (statusOffen
  && material.some((m) => zeilenKey(m) === statusOffen) ? statusOffen : "");

const A = { quelle: "plan", artikel: "schienenprofil" };
const B = { quelle: "plan", artikel: "kleineisen" };
const C = { quelle: "plan", artikel: "schwelle" };

describe("S124-4 · le selecteur suit sa ligne, pas son rang", () => {
  it("la cle est celle de l'ECRITURE, pas celle de l'affichage", () => {
    expect(zeilenKey(A)).toBe("plan|schienenprofil");
    expect(zeilenKey({ quelle: "schicht", index: 2 })).toBe("schicht|2");
  });

  it("une ligne retiree AVANT la ligne ouverte n'y deplace pas le selecteur", () => {
    const offen = zeilenKey(C);
    // Avant : [A, B, C] — C est au rang 2. Apres : [B, C] — le rang 2 n'existe
    // plus, et le rang de C a change.
    expect(offenVon([B, C], offen)).toBe(zeilenKey(C));
    // L'ancien code comparait le rang : 2 designait alors... rien, ou pire,
    // une autre ligne.
    const altRang = 2;
    expect([B, C][altRang]).toBeUndefined();
  });

  it("l'ancien code posait le mot sur l'autre article", () => {
    const vorher = [A, B, C], nachher = [A, C, B];
    const altRang = 1;                       // B etait deplie
    expect(vorher[altRang]).toBe(B);
    expect(nachher[altRang]).toBe(C);        // le meme rang, un autre article
    // La cle, elle, ne bouge pas.
    expect(offenVon(nachher, zeilenKey(B))).toBe(zeilenKey(B));
  });

  it("une cle qui a quitte la liste vaut « ferme »", () => {
    expect(offenVon([A, B], zeilenKey(C))).toBe("");
    expect(offenVon([], zeilenKey(A))).toBe("");
    expect(offenVon([A], "")).toBe("");
  });

  it("deux lignes du meme article partagent leur selecteur — et leur statut", () => {
    expect(zeilenKey(A)).toBe(zeilenKey({ ...A, index: 9 }));
  });

  it("le mot a demi ecrit ne voyage pas vers l'autre article", () => {
    // 16.10.2026 · mesure demandee par la coordination (lecon de L02 : « la
    // symetrie apparente est un mauvais guide ») — j'ai REJOUE mon propre
    // oubli d'etat au lieu de repondre de memoire, et j'ai trouve qu'il
    // n'etait mesure par AUCUN banc : en retirant `setEigenerStatus("")` du
    // bascule, les 1035 cas de ce module restaient verts. Voici la mesure qui
    // manquait.
    //
    // La cle de ligne (plus haut) empeche le SELECTEUR de se deplacer. Elle
    // n'empeche pas le MOT : `eigenerStatus` est un seul etat partage par
    // toutes les lignes, donc ouvrir le selecteur d'un autre article le
    // retrouvait pre-rempli — et le poser l'ecrivait sur CET article. C'est
    // le scenario meme du defaut S124-4 (« le mot qu'on ecrivait pour
    // Schienenprofil se posait sur Kleineisen »), et il reste atteignable
    // sans cet oubli.
    const schirm = (mitVergessen) => {
      let statusOffen = "", eigenerStatus = "";
      const geschrieben = [];
      return {
        tippen: (w) => { eigenerStatus = w; },
        umschalten: (zKey) => {
          const offen = statusOffen && [A, B, C].some((m) => zeilenKey(m) === statusOffen) ? statusOffen : "";
          statusOffen = offen === zKey ? "" : zKey;
          if (mitVergessen) eigenerStatus = "";
        },
        posen: () => geschrieben.push([statusOffen, eigenerStatus]),
        lire: () => ({ eigenerStatus, geschrieben }),
      };
    };

    // Sans l'oubli : le mot de A se pose sur B.
    const ohne = schirm(false);
    ohne.umschalten(zeilenKey(A));
    ohne.tippen("Sonderaufbau");
    ohne.umschalten(zeilenKey(B));
    ohne.posen();
    expect(ohne.lire().geschrieben).toEqual([[zeilenKey(B), "Sonderaufbau"]]);

    // Avec : l'autre article commence vide, et rien ne s'ecrit en son nom.
    const mit = schirm(true);
    mit.umschalten(zeilenKey(A));
    mit.tippen("Sonderaufbau");
    mit.umschalten(zeilenKey(B));
    expect(mit.lire().eigenerStatus).toBe("");
    mit.posen();
    expect(mit.lire().geschrieben).toEqual([[zeilenKey(B), ""]]);
  });

  it("le panneau porte cette forme, deduite au rendu et sans effet", () => {
    expect(SRC).toMatch(/const zeilenKey = \(m\) => \(m && m\.quelle === "plan"/);
    expect(SRC).toMatch(/const offenKey = statusOffen && material\.some\(\(m\) => zeilenKey\(m\) === statusOffen\) \? statusOffen : "";/);
    expect(SRC).toMatch(/const zKey = zeilenKey\(m\);/);
    expect(SRC.match(/offenKey === zKey/g).length).toBeGreaterThanOrEqual(4);
    // Plus de rang, et pas d'effet qui poserait l'etat apres coup.
    expect(SRC).not.toMatch(/statusOffen === i\b/);
    expect(SRC).not.toMatch(/useEffect\(\(\) => \{ setStatusOffen/);
    // Et l'oubli du mot vit bien sur le bascule — la mesure du cas precedent
    // dit pourquoi il ne doit pas disparaitre.
    expect(SRC).toMatch(/onClick=\{\(\) => \{ setStatusOffen\(offenKey === zKey \? "" : zKey\); setEigenerStatus\(""\); \}\}/);
  });
});

describe("S124-6 · le refus de la lettre arrive a l'ecran", () => {
  it("le geste est garde, et le motif part dans le champ d'erreur", () => {
    expect(SRC).toMatch(/try \{\s*\n\s*onPersonAendern\(schreibPlatz, \{ lnwBuchstabe: lnwBuchstabeSetzen\(p, e\.target\.value\)\.lnwBuchstabe \|\| "" \}\);\s*\n\s*\} catch \(err\) \{\s*\n\s*setFehler\(klartextBreit\(tt\(err && err\.message \? err\.message : "Unbekannter Fehler"\)\)\);/);   // T44-I1 (16.11, M6.DIAG) : enveloppe fehler:klartext_breit
  });

  it("le harnais montre ce que l'ancienne forme perdait", () => {
    let fehler = "";
    const porte = () => { throw new Error("Dieser Monat ist abgeschlossen"); };
    const neu = () => { try { porte(); } catch (err) { fehler = err.message; } };
    neu();
    expect(fehler).toBe("Dieser Monat ist abgeschlossen");
    // L'ancienne forme : l'exception quittait le gestionnaire, `fehler` restait vide.
    expect(() => porte()).toThrow("Dieser Monat ist abgeschlossen");
  });
});
