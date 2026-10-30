// ============================================================
//  05.09.2026 (nuit) · S18 — KONF2 · « LA SEULE CRÉATION D'UNE BAUSTELLE NE
//  JOURNALISE RIEN AU VERLAUF ».
//
//  D'OÙ VIENT CE BANC. La confirmation KONF2 de S18 est revenue ROUGE avec un
//  seul acte non lu — le double-clic sur « Korrektur eintragen » — et un motif
//  qui n'accusait pas la garde mais le CHEMIN : pour jouer ce geste il faut
//  une ligne de Verlauf FRAÎCHE, encore corrigeable, et le mesureur n'a pas pu
//  en fabriquer une en quatre tentatives. La troisième porte sa phrase :
//  « j'ai découvert que la seule création d'une Baustelle ne journalise RIEN
//  au Verlauf ». Elle est exacte, et ce n'est pas une sonde qui vise mal.
//
//  LE TROU, MESURÉ. `App.jsx > setTitle` est le seul chemin par lequel une
//  Baustelle reçoit son nom. Il écrit `baustellen_adresse_verschoben` — mais
//  seulement dans le `if` du carnet d'adresses (ancien nom NON vide ET ancienne
//  adresse présente ET nouveau nom sans adresse). Un chantier qu'on BAPTISE
//  (ancien nom vide) ne remplit aucune de ces trois conditions : zéro ligne.
//  Or `verlaufSuchen` cherche dans grund, vorher/nachher, ref et details : un
//  nom qui n'apparaît dans aucun de ces champs est introuvable à l'écran
//  comme à l'archive. Le mesureur ne cherchait pas mal — il n'y avait rien.
//
//  CE QUE CE BANC JOUE, ET CE QU'IL REFUSE DE JOUER. La leçon du passage
//  précédent sur ce même scénario, écrite dans son propre .fix.json : « UN
//  BANC QUI JOUE UN GESTE QUE PERSONNE NE FAIT EST PIRE QU'AUCUN BANC » — le
//  banc du matin enchaînait `await` puis `await` là où une main double-clique.
//  Ici le geste réel est : je clique dans le champ (focus), je tape vingt
//  caractères (vingt `onChange`), je clique ailleurs (blur). C'est CE geste
//  qui est joué, frappe par frappe, et ce qu'on compte c'est le nombre de
//  lignes de journal qu'il produit : UNE, pas vingt, pas zéro.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { namensAkt, baustellenNamensEintrag, namensWaechter, BAUSTELLE_NAME_AKTIONEN }
  from "../baustellenName.js";
import { AKTION_LABEL, aktionLabel } from "../aktionen.js";
import { aktionenBalayen } from "./aktionen-balayage.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HIER, "../../..");
const APP = fs.readFileSync(path.join(SRC, "legacy", "App.jsx"), "utf8");

/** Une fausse traduction : elle prouve que la chaîne EST passée par tt(). */
const ttFalsch = (s) => (s ? `[xx]${s}` : s);

/** LE CHAMP, tel qu'il est réellement branché (`StabilesFeld`, App.jsx l.5188) :
 *  `onChange` à chaque frappe, `onFocus` et `onBlur` aux deux bouts. Le magasin
 *  du plan est simulé par une simple variable — ce qui compte ici n'est pas ce
 *  que le plan retient, c'est ce que le JOURNAL reçoit. */
function feldSpielen({ startwert = "", tippen, bi = 3, woche = "KW37" }) {
  const wache = namensWaechter();
  const journal = [];
  let imFeld = startwert;
  let imPlan = startwert;
  // ① la main entre dans le champ
  wache.fokus(bi, imFeld);
  // ② la main tape — UN onChange PAR CARACTÈRE, comme le vrai champ. Le focus
  //   ayant fait `select()`, la PREMIÈRE frappe remplace la sélection ; les
  //   suivantes s'ajoutent. `setTitle` écrit le plan, JAMAIS le journal.
  let ersteTaste = true;
  for (const zeichen of String(tippen)) {
    imFeld = (ersteTaste ? "" : imFeld) + zeichen;
    ersteTaste = false;
    imPlan = imFeld;
  }
  // ③ la main sort du champ
  const eintrag = wache.blur(bi, imFeld, { woche, block: bi });
  if (eintrag) journal.push(eintrag);
  return { journal, imPlan, imFeld, wache };
}

describe("S18 KONF2 · nommer une Baustelle laisse sa ligne — le trou du ROUGE de confirmation", () => {

  it("① LE DÉFAUT MESURÉ : baptiser un Kasten frais produit UNE entrée, nommée et trouvable", () => {
    // Le geste exact du mesureur : Kasten neuf (nom vide), il tape son témoin.
    const { journal } = feldSpielen({ startwert: "", tippen: "P-KETTE-KONF2-V1-S18-BST" });
    expect(journal, "un baptême écrit exactement une ligne").toHaveLength(1);
    const e = journal[0];
    expect(e.aktion).toBe("baustelle_benannt");
    expect(e.domaene).toBe("plan");
    expect(e.vorher, "avant le baptême il n'y avait rien — jamais un faux ancien nom").toBeNull();
    expect(e.nachher).toBe("P-KETTE-KONF2-V1-S18-BST");
    // LE POINT QUI A COÛTÉ LE ROUGE : le nom doit être dans un champ que
    // `verlaufSuchen` lit (grund, vorher/nachher, ref, details).
    expect(e.details.baustelle).toBe("P-KETTE-KONF2-V1-S18-BST");
    expect(e.ref).toBe("KW37");
    expect(e.details.woche).toBe("KW37");
    expect(e.details.block).toBe(3);
  });

  it("② LE GESTE RÉEL, FRAPPE PAR FRAPPE : 24 caractères tapés → 1 ligne, pas 24", () => {
    // Le champ est un `StabilesFeld` branché en `onChange` : journaliser dans
    // `setTitle` aurait écrit une ligne PAR CARACTÈRE et balayé à lui seul la
    // fenêtre vive du journal (500). C'est la raison d'être du gardien.
    const nom = "P-KETTE-KONF2-V1-S18-BST";
    const { journal, imPlan } = feldSpielen({ startwert: "", tippen: nom });
    expect(nom.length, "le témoin fait bien plusieurs frappes").toBeGreaterThan(20);
    expect(journal).toHaveLength(1);
    // …et le plan, lui, a bien reçu chaque frappe : la trace ne remplace rien.
    expect(imPlan).toBe(nom);
  });

  it("③ RENOMMER dit l'ancien ET le nouveau ; RETIRER le nom dit l'ancien", () => {
    const um = namensAkt("BS-KETTE-NORD", "BS-KETTE-SUED");
    expect(um).toEqual({ aktion: "baustelle_umbenannt", vorher: "BS-KETTE-NORD", nachher: "BS-KETTE-SUED" });
    const weg = namensAkt("BS-KETTE-NORD", "");
    expect(weg).toEqual({ aktion: "baustelle_name_entfernt", vorher: "BS-KETTE-NORD", nachher: null });
    // Trois actes distincts : un lecteur du journal n'a pas à les déduire en
    // comparant deux colonnes.
    expect(new Set([um.aktion, weg.aktion, namensAkt("", "X").aktion]).size).toBe(3);
    expect([...BAUSTELLE_NAME_AKTIONEN].sort())
      .toEqual(["baustelle_benannt", "baustelle_name_entfernt", "baustelle_umbenannt"]);
  });

  it("④ RIEN N'A BOUGÉ → RIEN N'EST ÉCRIT : le journal ne s'encombre pas de non-actes", () => {
    // Le champ fait `select()` au focus : entrer et sortir sans rien changer
    // est le geste le plus fréquent de tous. Il ne doit rien coûter.
    expect(namensAkt("BS-KETTE-NORD", "BS-KETTE-NORD")).toBeNull();
    expect(namensAkt("", "")).toBeNull();
    expect(namensAkt(null, undefined)).toBeNull();
    // Une espace ajoutée puis reprise n'est pas un renommage.
    expect(namensAkt("BS-KETTE-NORD", "  BS-KETTE-NORD  ")).toBeNull();
    expect(baustellenNamensEintrag({ alt: "A", neu: "A", woche: "KW37", block: 0 })).toBeNull();
    // …et le geste complet, joué : focus puis blur sans une frappe.
    const wache = namensWaechter();
    wache.fokus(1, "BS-KETTE-NORD");
    expect(wache.blur(1, "BS-KETTE-NORD", { woche: "KW37", block: 1 })).toBeNull();
  });

  it("⑤ LA MÉMOIRE EST DÉPENSÉE — sœur de la garde du double-clic (S18 ④)", () => {
    // Deux blur d'affilée (React en émet un au démontage, un écran qui se
    // referme en émet aussi) ne doivent pas écrire deux fois le même acte.
    const wache = namensWaechter();
    wache.fokus(2, "");
    const eins = wache.blur(2, "BS-KETTE-NEU", { woche: "KW37", block: 2 });
    const zwei = wache.blur(2, "BS-KETTE-NEU", { woche: "KW37", block: 2 });
    expect(eins).not.toBeNull();
    expect(zwei, "le second blur se sait second").toBeNull();
  });

  it("⑥ UN BLUR SANS FOCUS, ou SUR UN AUTRE KASTEN, n'invente pas un baptême", () => {
    const wache = namensWaechter();
    // ① blur sans focus mémorisé : un rendu qui repasse n'est pas une main.
    expect(wache.blur(0, "BS-KETTE-NORD", { woche: "KW37", block: 0 })).toBeNull();
    // ② la mémoire désigne UNE case, pas « la dernière ».
    wache.fokus(4, "ALT");
    expect(wache.blur(5, "NEU", { woche: "KW37", block: 5 }),
      "le blur d'un autre Kasten ne consomme pas la mémoire du sien").toBeNull();
    // …et la mémoire de la case 4 a bien été rendue au passage (③ de la porte).
    expect(wache.blur(4, "NEU", { woche: "KW37", block: 4 })).toBeNull();
  });

  it("⑦ LES TROIS CODES ONT LEUR LIBELLÉ, ET IL PASSE PAR tt() (K-1676)", () => {
    for (const c of BAUSTELLE_NAME_AKTIONEN) {
      expect(AKTION_LABEL[c], `« ${c} » sans libellé — c'est le défaut K-1676`).toBeTruthy();
      expect(aktionLabel(c, ttFalsch).startsWith("[xx]"), `« ${c} » hors tt()`).toBe(true);
      expect(AKTION_LABEL[c].includes("_"), `« ${c} » : le code déguisé n'est pas un libellé`).toBe(false);
    }
    expect(aktionLabel("baustelle_benannt", ttFalsch)).toBe("[xx]Baustelle benannt");
    expect(aktionLabel("baustelle_umbenannt", ttFalsch)).toBe("[xx]Baustelle umbenannt");
    expect(aktionLabel("baustelle_name_entfernt", ttFalsch)).toBe("[xx]Baustellen-Name entfernt");
  });

  it("⑧ LE BALAYAGE DU DÉPÔT VOIT LES TROIS CODES — sinon ils seraient déclarés morts", () => {
    // La règle est SORTIE du composant pour qu'un banc puisse la jouer ; ce
    // déménagement ne doit pas rendre ses codes invisibles (clause ⑨ de
    // K-1676 : un code de la table que le dépôt n'émet plus est un code mort).
    const balayage = aktionenBalayen(SRC);
    for (const c of BAUSTELLE_NAME_AKTIONEN) {
      expect(balayage.codes, `« ${c} » invisible au balayage`).toContain(c);
    }
  });

  it("⑨ L'ÉCRAN EST BRANCHÉ AUX DEUX BOUTS, et setTitle n'écrit toujours rien", () => {
    // Lecture de source assumée pour ce seul point : le champ vit au fond d'un
    // composant de 10 000 lignes. Tout ce qui est DÉCIDABLE est joué plus haut ;
    // ici on vérifie seulement que la décision est bien appelée par l'écran.
    expect(APP).toMatch(/import \{ namensWaechter \} from "\.\.\/modules\/verlauf\/baustellenName\.js";/);
    expect(APP).toMatch(/const namensWache=useRef\(null\);/);
    expect(APP).toMatch(/if\(!namensWache\.current\)namensWache\.current=namensWaechter\(\);/);
    // Les deux bouts du geste, sur LE champ du nom (`k2-name`).
    expect(APP).toMatch(/onFocus=\{e=>titelFokus\(bi,e\)\} onBlur=\{e=>titelSitzt\(bi,e\)\}/);
    expect(APP).toMatch(/onChange=\{e=>setTitle\(bi,e\.target\.value\)\}/);
    // Le focus garde son ancien service : il sélectionne le contenu.
    expect(APP).toMatch(/const titelFokus=\(bi,e\)=>\{namensWache\.current\.fokus\(bi,e\.target\.value\);e\.currentTarget\.select\(\);\};/);
    // Le blur écrit, et le journal ne bloque jamais une saisie.
    expect(APP).toMatch(/const titelSitzt=\(bi,e\)=>\{[\s\S]{0,400}?logEreignis\(eintrag\)\.catch\(\(\)=>\{\}\);/);
    // Lecture seule : on ne journalise pas un acte qui n'a pas eu lieu.
    expect(APP).toMatch(/if\(!eintrag\|\|nurLesen\)return;/);
    // …et `setTitle` reste muet : aucune écriture par frappe n'a été ajoutée.
    const setTitleKorpus = APP.slice(APP.indexOf("const setTitle=(bi,val)=>{"),
      APP.indexOf("const titelFokus=(bi,e)=>{"));
    expect(setTitleKorpus.length, "le corps de setTitle a bien été retrouvé").toBeGreaterThan(200);
    const schreibungen = setTitleKorpus.match(/logEreignis\(/g) || [];
    // 30.10.2026 · W1-h 06-H1 : le carnet d'adresses suit le nom AU BLUR
    // (titelSitzt) ; setTitle n'écrit plus rien du tout.
    expect(schreibungen.length, "setTitle part à CHAQUE frappe : aucune écriture n'y est tolérée").toBe(0);
    const sitzt = APP.slice(APP.indexOf("const titelSitzt=(bi,e)=>{"), APP.indexOf("const setAddr=(bi,v)=>{"));
    expect(sitzt).toMatch(/"baustellen_adresse_verschoben"/);
  });

  it("⑩ CE QUI N'A PAS ÉTÉ DÉFAIT : la naissance du Kasten garde sa ligne (S01)", () => {
    // S01 a posé `kasten_angelegt` ce matin. La ligne du NOM s'ajoute, elle ne
    // remplace pas : un Kasten naît vide, sa ligne de naissance ne peut pas
    // porter un nom qui n'existe pas encore. Deux actes, deux lignes.
    expect(APP).toMatch(/aktion:"kasten_angelegt"/);
    expect(AKTION_LABEL.kasten_angelegt).toBe("Kasten angelegt");
    expect(AKTION_LABEL.baustelle_geloescht).toBe("Baustelle gelöscht");
  });
});
