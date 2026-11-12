// ============================================================
//  AGENT PLAN (R8) — LA TRACE (A13) ET LA REPETITION (A6).
//
//  CE QUI A FAIT NAITRE CE BANC. Deux rubriques du dossier R8 :
//   · A13 « qui a pose, qui a retire, qui a copie ; le Verlauf du plan » —
//     et le defaut n°422, ferme le 29.08, avait justement ajoute les deux
//     lignes `schicht_zugewiesen` / `schicht_entfernt` dans `setP` ;
//   · A6 « le meme nom pose deux fois le meme jour ; la suppression double ».
//
//  CE QUI EST MESURE. Ces deux regles vivent dans une fermeture de composant
//  React (`delP`, `meldeEntfernt`, les registres `useRef(new Set())`) :
//  elles ne s'importent pas. On lit donc le TEXTE de la source et on epingle
//  la regle — c'est un test de CHAINE. Aucune phrase n'est paraphrasee : les
//  bornes de decoupe sont des chaines litterales du fichier, et l'echec dit
//  quel fragment manque.
//
//  OU EN EST CE BANC (03.09.2026). Il portait TROIS preuves debout, toutes
//  retournees ce jour-la, dans App.jsx :
//   · A13 — la corbeille de cellule (`delP`) ecrit desormais sa ligne
//     `schicht_entfernt`, la meme que `setP` a vide, marquee
//     `quelle:"zelle_geleert"` ;
//   · A6 — retirer un nom relache sa clef de POSE (`zuweisNotifFreigeben`),
//     reposer un nom relache sa clef de RETRAIT. Les deux registres
//     `useRef(new Set())` ne sont plus des culs-de-sac.
//  Les commentaires de chaque preuve gardent la mesure d'origine : c'est elle
//  qui explique pourquoi le code a la forme qu'il a.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const APP = path.join(process.cwd(), "src", "legacy", "App.jsx");
const SRC = readFileSync(APP, "utf8");

/** Le corps d'une fonction du plan, decoupe entre deux ancres litterales. */
const corps = (debut, fin) => {
  const a = SRC.indexOf(debut);
  expect(a, `ancre introuvable : ${debut}`).toBeGreaterThan(-1);
  const b = SRC.indexOf(fin, a);
  expect(b, `ancre de fin introuvable : ${fin}`).toBeGreaterThan(a);
  return SRC.slice(a, b);
};

describe("PLAN · A13 — la trace de ce qui est retire", () => {
  it("SAIN — setP ecrit au Verlauf les deux sens : pose et retrait", () => {
    const setP = corps("const setP=(bi,pi,d,f,v)=>{", "const delP=(bi,pi,d)=>{");
    expect(setP).toContain('aktion:"schicht_zugewiesen"');
    expect(setP).toContain('aktion:"schicht_entfernt"');
  });

  it("SAIN — meldeEntfernt documente la cascade quand la Schicht etait confirmee", () => {
    // 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (renvoi (b) de la vague 3) : ON PREVIENT
    // PAR IDENTIFIANT, PLUS PAR NOM. `meldeEntfernt` prend un 5e argument
    // (`altId`) et `maByName` n'est plus qu'un repli pour les cellules
    // historiques sans `maId`. Le banc epinglait la forme d'AVANT ; il
    // epingle la forme d'APRES, et la regle qu'il protege — le geste PREVIENT
    // la personne confirmee — n'a pas bouge d'un mot.
    // 30.09.2026 · W1 (clause 241 ①) — la signature gagne un SIXIEME argument,
    // `grund` : le retrait d'un destinataire porte desormais son motif (« ab-
    // gerechnet als geändert »). Le banc epingle la forme d'APRES ; la regle
    // qu'il protege — le geste PREVIENT la personne confirmee — n'a pas bouge.
    const m = corps("const meldeEntfernt=(bi,pi,d,altName,altId,grund)=>{", "// U0.2 — `planbarGrund`");
    expect(m).toContain('aktion:"aus_schicht_entfernt"');
    expect(m).toContain("folgen:imp.folgen");
  });

  // ---- LE DEFAUT, ET SA REPARATION -------------------------------------
  // MESURE D'ORIGINE (02.09). `delP` (App.jsx:3177 d'alors) — la corbeille
  // de la cellule :
  //     const delP=(bi,pi,d)=>{
  //       meldeEntfernt(bi,pi,d,week.blocks[bi]?.pers[pi]?.perDay[d]?.gemeldet);
  //       mut(w=>{ ... Object.assign(b.pers[pi].perDay[d],leereZelle()); ... });};
  // Elle effacait le nom, la fonction et l'identifiant. Elle n'ecrivait AUCUNE
  // ligne de Verlauf. `meldeEntfernt` n'en ecrit une (`aus_schicht_entfernt`)
  // que si la Bestaetigung valait « bestaetigt » ou « geaendert » — elle sort
  // avant, sinon.
  // Scenario mesure : une cellule posee ce matin, pas encore confirmee,
  // effacee par la corbeille l'apres-midi. Le nom disparaissait du plan et
  // RIEN nulle part ne disait qui l'avait retire, ni quand. Vider le meme
  // champ a la main (setP avec une valeur vide) laissait, lui, sa ligne
  // `schicht_entfernt`.
  //
  // REPARE le 03.09.2026 : `delP` ecrit la MEME ligne que `setP` — meme
  // domaine, meme aktion, le nom retire en `vorher` — et `details.quelle`
  // ("zelle_geleert") dit lequel des deux gestes l'a produite. Elle est
  // ecrite sous la meme condition que la donnee (`!nurLesen`, comme `mut`),
  // et detachee : le journal ne bloque jamais la corbeille.
  it("REPARE — la corbeille de cellule (delP) ecrit son schicht_entfernt au Verlauf", () => {
    const del = corps("const delP=(bi,pi,d)=>{", "const addMat=(bi,d)=>");
    expect(del).toContain("logEreignis");
    expect(del).toContain('aktion:"schicht_entfernt"');
    expect(del, "le nom retire est la monnaie de la ligne (A13)").toContain("vorher:altName");
    expect(del, "la corbeille se distingue du champ vide a la main").toContain('quelle:"zelle_geleert"');
    expect(del, "le journal ne bloque pas le geste").toContain(".catch(()=>{})");
    expect(del, "en lecture seule, ni donnee ni trace").toContain("!nurLesen");
  });
});

describe("PLAN · A6 — la pose repetee et le registre qui ne s'efface jamais", () => {
  it("SAIN — les deux registres de dedoublonnage existent et sont clees par cellule", () => {
    expect(SRC).toContain("const zuweisNotifiziert=useRef(new Set())");
    expect(SRC).toContain("const entferntNotifiziert=useRef(new Set())");
  });

  // ---- LE DEFAUT, ET SA REPARATION -------------------------------------
  // MESURE D'ORIGINE (02.09). Les deux Sets etaient remplis (`.add`) et
  // interroges (`.has`) — jamais vides. Leur clef ne porte ni compteur ni
  // horodatage :
  //     zuweis  : `${week.tag}:${bi}:${d}:${maId}`
  //     entfernt: `${week.tag}:${bi}:${d}:${pi}:${id}`
  // Scenario mesurable a l'ecran : Anna est posee lundi sur la cellule
  // (elle recoit « Neue Schicht zugewiesen »), l'Einsatzleiter la retire
  // (elle recoit « Aus Schicht entfernt »), puis la REPOSE sur la meme
  // cellule le meme jour. La clef d'affectation etait deja dans le registre :
  // AUCUNE notification ne repartait. Anna avait ete prevenue qu'elle etait
  // retiree, et jamais qu'elle etait de nouveau attendue — le Verlauf, lui,
  // enregistrait bien les trois gestes. La meme mecanique taisait la deuxieme
  // notification de retrait.
  //
  // REPARE le 03.09.2026, dans les deux sens :
  //  · retirer un nom (setP a vide, ET la corbeille delP) RELACHE sa clef de
  //    pose, via `zuweisNotifFreigeben`. Cette clef ignorant la ligne, elle
  //    n'est rendue que si le nom ne tient plus aucune AUTRE ligne du meme
  //    Kasten ce jour-la — la double pose de A6 ne rouvre pas la notification
  //    de quelqu'un qui reste planifie ;
  //  · reposer un nom RELACHE sa clef de retrait sur cette ligne (la clef
  //    porte `pi`), pour que le deuxieme retrait parle.
  // Le dedoublonnage subsiste — il protege toujours de la double frappe sur
  // une cellule inchangee ; c'est la SORTIE de l'etat qui le remet a zero.
  it("REPARE — retirer un nom rend sa clef de pose : la repose previent de nouveau", () => {
    expect(
      SRC.includes("zuweisNotifiziert.current.delete(")
      || SRC.includes("zuweisNotifiziert.current.clear()"),
    ).toBe(true);
    // la liberation est branchee sur les DEUX chemins de retrait
    const setP = corps("const setP=(bi,pi,d,f,v)=>{", "const delP=(bi,pi,d)=>{");
    expect(setP, "setP a vide ne rend pas la clef").toContain("zuweisNotifFreigeben(bi,pi,d,e.entfernt)");
    const del = corps("const delP=(bi,pi,d)=>{", "const addMat=(bi,d)=>");
    expect(del, "la corbeille ne rend pas la clef").toContain("zuweisNotifFreigeben(bi,pi,d,altName)");
    // …et elle ne se rend PAS tant que le nom tient une autre ligne du Kasten
    const frei = corps("const zuweisNotifFreigeben=(bi,pi,d,altName)=>{", "const setP=(bi,pi,d,f,v)=>{");
    // 30.09.2026 · W1 (clause 241 ①) — la comparaison s'est DURCIE, elle ne
    // s'est pas relâchée : la ligne voisine se juge maintenant sur sa PERSONNE
    // EFFECTIVE (`effektiveZelle` : abgerechnet, repli gemeldet) et sur son
    // identifiant, plus sur sa seule colonne « gemeldet als ». La règle
    // gardée est la même — la clef ne se rend pas tant que le nom tient une
    // autre ligne du Kasten ce jour-là — et elle couvre un cas de plus.
    expect(frei, "la boucle sur les autres lignes du Kasten").toMatch(/pers\.some\(\(r,\s*j\)=>\{?if\(j===pi\)return false;|pers\.some\(\(r,j\)=>j!==pi/);
    expect(frei, "et elle juge la personne EFFECTIVE, pas la colonne gemeldet")
      .toContain("effektiveZelle(r?.perDay?.[d])");
  });

  it("REPARE — reposer un nom rend sa clef de retrait : un deuxieme retrait parle", () => {
    expect(
      SRC.includes("entferntNotifiziert.current.delete(")
      || SRC.includes("entferntNotifiziert.current.clear()"),
    ).toBe(true);
    const setP = corps("const setP=(bi,pi,d,f,v)=>{", "const delP=(bi,pi,d)=>{");
    // la clef de retrait porte la LIGNE (pi) — celle que `meldeEntfernt` bâtit
    expect(setP).toContain("entferntNotifiziert.current.delete(`${week.tag}:${bi}:${d}:${pi}:${e.zugewiesen}`)");
  });
});
