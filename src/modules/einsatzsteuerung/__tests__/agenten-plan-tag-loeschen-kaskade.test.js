// ============================================================
//  AGENT PLAN (R8) — A10 : LA SUPPRESSION D'UN JOUR ET CE QU'ELLE OUBLIE.
//
//  CE QUI A FAIT NAITRE CE BANC. Le dossier R8 nomme deux exigences que la
//  suppression d'une Schicht doit tenir :
//   · A10 « la suppression d'une Baustelle planifiee : la cascade nommee,
//     comptee, documentee (40, 77, l'etalon n°326) » — et n°326 est
//     precisement « la corbeille promettait une Schicht, elle emportait une
//     Baustelle entiere » : la boite de confirmation ne ment plus JAMAIS sur
//     sa portee, ni en trop, ni en moins ;
//   · A13 « la suppression cascade laisse son proces verbal (40) ».
//  Le code le dit lui-meme, deux lignes au-dessus du geste (App.jsx:2726) :
//  « supprimer le Kasten via la cascade globale au lieu d'un splice local
//  qui laisserait Material/Kosten orphelins ». Cette precaution ne vaut que
//  pour la DERNIERE Schicht du Kasten. Pour toutes les autres, le jour est
//  vide et le materiel de ce jour reste.
//
//  CE QUI EST MESURE. `delSchichtAusfuehren`, `delSchicht` et `toggleDay`
//  vivent dans la fermeture du composant React du plan : elles ne
//  s'importent pas. On lit donc le TEXTE de la source et on epingle la
//  regle — c'est un test de CHAINE. Les bornes de decoupe sont des chaines
//  litterales du fichier ; aucune phrase n'est paraphrasee, et l'echec dit
//  quel fragment manque.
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

const DEL_AUSFUEHREN = () => corps("const delSchichtAusfuehren=(bi,d)=>{", "const delSchicht=(bi,d)=>{");
// 04.09.2026, ronde 7 — `dupB` est devenu ASYNC (confirmation `frage()` posée
// avant la duplication) : c'est l'ancre de FIN de ce découpage, donc elle suit.
const DEL_FRAGE = () => corps("const delSchicht=(bi,d)=>{", "const dupB=async(bi)=>{");
const TOGGLE = () => corps("const toggleDay=async(bi,d)=>{", "// Émission cloche best-effort");

describe("PLAN · A10 — ce que la suppression d'un jour emporte, et ce qu'elle laisse", () => {
  it("SAIN — le materiel du plan est bien attache a UN JOUR (b.mat porte `tag`)", () => {
    // C'est la clef de tout le banc : si le materiel n'etait pas date, il ne
    // pourrait pas devenir orphelin d'un jour.
    expect(SRC).toContain('w.blocks[bi].mat.push({tag:d,');
    expect(SRC).toContain("m=>(+(m.tag??0))===d");
  });

  it("SAIN — la suppression d'un jour previent les personnes confirmees", () => {
    const del = DEL_AUSFUEHREN();
    // 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (renvoi (b) de la vague 3) : ON PREVIENT
    // PAR IDENTIFIANT, PLUS PAR NOM. `meldeEntfernt` prend un 5e argument
    // (`altId`) et `maByName` n'est plus qu'un repli pour les cellules
    // historiques sans `maId`. Le banc epinglait la forme d'AVANT ; il
    // epingle la forme d'APRES, et la regle qu'il protege — le geste PREVIENT
    // la personne confirmee — n'a pas bouge d'un mot.
    // 30.09.2026 · W5 (clause 241 ①) — LA PERSONNE EFFECTIVE, PAS LA COLONNE.
    // La cellule se lit maintenant par `effektiveZelle` (abgerechnet, repli
    // gemeldet) : un substitué doit apprendre que le jour est supprimé, et
    // celui qu'il remplace ne doit pas recevoir un retrait qui ne le concerne
    // plus. La règle gardée est la même — le geste PRÉVIENT la personne
    // confirmée, par son identifiant, jamais par le premier homonyme.
    expect(del, "la cellule se lit par sa personne effective")
      .toContain("const eff=effektiveZelle(p.perDay&&p.perDay[d]);");
    expect(del, "et c'est ELLE qui est prévenue, avec son identifiant")
      .toContain("if(eff.name)meldeEntfernt(bi,pi,d,eff.name,eff.maId);");
  });

  it("SAIN — elle vide bien le jour, son titre et toutes ses cellules", () => {
    const del = DEL_AUSFUEHREN();
    expect(del).toContain('z.titles[d]=""');
    expect(del).toContain("leereZelle()");
  });

  it("SAIN — la derniere Schicht d'un Kasten passe, elle, par la cascade globale", () => {
    expect(DEL_FRAGE()).toContain("if(istLetzteSchicht(b,d)){delB(bi);return;}");
  });

  // ---- LE DEFAUT ------------------------------------------------------
  // App.jsx:2718-2723 · `delSchichtAusfuehren` :
  //     b.pers.forEach(...meldeEntfernt...);
  //     mut(w=>{const z=w.blocks[bi];if(!z)return;
  //       Object.assign(z.days[d],{uhrzeit:"",kunde:"",anr:"", ...});
  //       z.titles[d]="";
  //       z.pers.forEach(p=>Object.assign(p.perDay[d],leereZelle()));});
  // `z.mat` n'est pas touche. Les lignes de materiel gardent leur `tag`.
  //
  // SCENARIO. Une Baustelle a deux Schichten : lundi et mardi. Sur mardi,
  // trois articles sont planifies (`addMat(bi,2)` → `{tag:2, ...}`), dont un
  // deja sorti avec son QR. L'Einsatzleiter supprime la Schicht de mardi (ce
  // n'est PAS la derniere du Kasten, donc `istLetzteSchicht` est faux et
  // `delB` n'est pas appele). Sortie : `days[2]` est vide, `titles[2]` est
  // vide, les cellules sont vides — et `b.mat` contient toujours trois
  // lignes `tag:2`, reservees a une Schicht qui n'existe plus. L'orphelin
  // survit a son parent (A10), et il survit dans le magasin que R11 lira.
  // REPARE le 02.09.2026 (agents, cluster app) : `delSchichtAusfuehren` filtre
  // desormais `z.mat` sur le jour vide (App.jsx:2773). La preuve est retournee
  // ici parce que le banc vit dans ce dossier — la reparation, elle, est dans
  // App.jsx et appartient au cluster « app ».
  it("DEFAUT — le materiel du jour supprime survit au jour : la cascade ne touche jamais `.mat`", () => {
    // On epingle LE GESTE, pas la simple presence du mot « mat » : le proces
    // verbal en parle aussi, et une mention ne vide rien.
    expect(DEL_AUSFUEHREN()).toMatch(/\.mat\b/);
    expect(DEL_AUSFUEHREN()).toContain("z.mat=(z.mat||[]).filter(x=>!(x&&Number(x.tag)===d))");
  });

  // ---- LE DEFAUT ------------------------------------------------------
  // App.jsx:2733-2741 · la boite de confirmation `delSchicht` annonce sa
  // portee en deux phrases :
  //     `${team.length} eingeplante Person(en) werden entfernt und benachrichtigt`
  //     « Die Baustelle selbst bleibt bestehen — nur dieser Tag wird geleert. »
  // Elle compte les personnes. Elle ne compte pas le materiel de ce jour,
  // et ne dit pas ce qu'il devient.
  //
  // SCENARIO. Meme cas que ci-dessus. La boite dit « 3 personnes seront
  // retirees · la Baustelle reste ». L'Einsatzleiter valide en croyant
  // n'avoir perdu que trois affectations ; trois articles restent poses sur
  // un jour disparu, et il ne l'apprendra qu'en cherchant pourquoi le
  // magasin les compte encore dehors. C'est l'etalon n°326 dans l'autre
  // sens : la corbeille promet MOINS qu'elle ne fait.
  it("DEFAUT — la boite de confirmation ne nomme pas le materiel du jour qu'elle vide", () => {
    expect(DEL_FRAGE()).toContain("b.mat");
  });

  // ---- LE DEFAUT ------------------------------------------------------
  // Wortlaut (40) : « LA SUPPRESSION EST UNE CASCADE AUTOMATIQUE,
  // DOCUMENTEE ». A13 : « la suppression cascade laisse son proces verbal ».
  // `delSchichtAusfuehren` n'appelle `logEreignis` nulle part. La seule
  // trace possible vient de `meldeEntfernt`, qui sort AVANT d'ecrire quoi
  // que ce soit quand la Bestaetigung n'est ni « bestaetigt » ni
  // « geaendert » (App.jsx:3043).
  //
  // SCENARIO. Une Schicht de jeudi porte cinq hommes poses le matin meme,
  // aucun n'a encore confirme. A 16 h, quelqu'un supprime la Schicht.
  // Sortie : cinq cellules effacees, cinq noms disparus du plan, et ZERO
  // ligne au Verlauf — ni qui, ni quand, ni quoi. Le meme geste fait
  // cellule par cellule (`setP` avec une valeur vide) laisse, lui, une ligne
  // `schicht_entfernt` par nom (App.jsx:3168).
  it("DEFAUT — supprimer une Schicht entiere n'ecrit aucun proces verbal au Verlauf", () => {
    expect(DEL_AUSFUEHREN()).toContain("logEreignis");
  });

  // ---- LE DEFAUT ------------------------------------------------------
  // App.jsx:2827-2836 · `toggleDay` desactive un jour : meme effacement,
  // meme oubli. Le garde-fou qu'elle affiche ne parle que des personnes
  // (« X eingeplante Person(en) werden von diesem Tag entfernt »).
  //
  // SCENARIO. Le meme mardi, l'Einsatzleiter ne supprime pas la Schicht : il
  // decoche le jour. La confirmation nomme les personnes, le jour se vide,
  // et les trois lignes `tag:2` de `b.mat` restent. Deux chemins, le meme
  // orphelin : c'est la marque d'une regle qui n'a pas d'autorite unique.
  // REPARE le 02.09.2026 — decision de le propriétaire, les 245 : « le materiel du
  // jour desactive part avec lui ». Cela renverse la lecture qui excusait
  // l'oubli (« le materiel est un enfant du KASTEN, `tag` n'est qu'une
  // etiquette libre ») : cet etat reste normal quand un humain le pose, il ne
  // l'est plus quand c'est le geste de desactivation qui le fabrique. Les deux
  // chemins — supprimer et decocher — obeissent maintenant a la MEME regle,
  // avec le meme predicat, et la boite de confirmation le dit (compte =
  // annonce = retire). La reparation est dans App.jsx (cluster « app ») ; la
  // preuve, elle, vit ici, avec son banc.
  it("DEFAUT — desactiver un jour laisse le meme materiel orphelin que le supprimer", () => {
    expect(TOGGLE()).toMatch(/\.mat\b/);
    expect(TOGGLE()).toContain("b.mat=(b.mat||[]).filter(x=>!(x&&Number(x.tag)===d))");
    // n°158 : l'ecriture laisse sa ligne au Verlauf, et elle nomme le materiel.
    expect(TOGGLE()).toContain('aktion:"tag_deaktiviert"');
    expect(TOGGLE()).toContain("material:matDesTages.length");
  });
});

describe("PLAN · U0.2 — l'ecran et l'ecriture jugent bien sur le meme contexte", () => {
  it("SAIN — la porte de l'ecriture recoit EXACTEMENT le contexte de l'ecran", () => {
    // Garde n°1 du dossier : « le cockpit montre vert, l'ecriture refuse ».
    // Deux contextes distincts la rouvriraient sans toucher a la porte.
    expect(SRC).toContain("const tuerKontext=planKontext;");
    // 17.09.2026 : la seconde fonction (Zweitfunktion) part avec la première —
    // même porte, même contexte figé, un argument de plus.
    expect(SRC).toMatch(/darfEingeplantWerden\(ma,\{datum:dd,funktion,name,zweitfunktion(,bis)?\},tuerKontext\)/);   // 11.11 P026-1 : la fin de la Nacht (`bis`) part avec elle — même porte, même contexte, un argument de plus (part App : A.u-app2)
  });
});
