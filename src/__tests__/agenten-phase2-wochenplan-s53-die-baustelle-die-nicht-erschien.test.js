// ============================================================
//  05.09.2026 · S53 — « ＋ BAUSTELLE » CLIQUÉ, AUCUNE BAUSTELLE APPARUE.
//
//  CE QUE L'ŒIL A MESURÉ (docs/AUTOPILOT/V10/FEHLER-GESEHEN-2026-09-05.md,
//  S53, ligne « écran/porte manquant ») :
//
//    « non jouée : le semis des Baustellen P-S41-* a échoué dans ce lot
//      (bouton « + Baustelle » cliqué, aucune Baustelle apparue ensuite) —
//      à rejouer avec un instrument qui vérifie l'écriture réelle »
//
//  TROIS CAUSES DISTINCTES SE CACHAIENT SOUS CETTE SEULE PHRASE, et elles
//  ont chacune leur remède :
//
//   ① LE FICHIER NE SE COMPILAIT PLUS. Trouvé en passant l'eslint (S04) :
//      un commentaire JSX de la correction S20 — celle qui a fait de la
//      tuile « ＋ Baustelle » un vrai `<button>` — était posé DANS
//      l'expression de retour du `.map`. Réparé le 05.09 ; ce banc garde la
//      forme (le commentaire au-dessus du `.map`, le bouton seul dedans).
//
//   ② LE GESTE N'ÉTAIT PAS UN BOUTON (S20). Un `div role="button"` qui
//      n'écoutait que la touche Entrée : au clavier la barre d'espace ne
//      créait rien, aucune énumération de boutons ne voyait le geste, et en
//      lecture seule la tuile restait cliquable-en-apparence sans rien
//      faire. Réparé le 05.09.
//
//   ③ LE KASTEN NAISSAIT DANS LA MAUVAISE SEMAINE — la plus ANCIENNE de la
//      fenêtre de chargement, parce que `weekIndexForDate` rendait −1 et que
//      `wi` restait à 0. C'est la lecture que S99 et S100 ont rendue deux
//      fois (« Kasten semé puis introuvable »), et c'est la décision 25 de
//      Wilfrid qui la tranche. La règle et ses bords se mesurent dans
//      `src/lib/__tests__/agenten-phase2-wochenplan-e25-die-laufende-woche.test.js` ;
//      ici on ne vérifie que le CÂBLAGE au démarrage.
//
//   ④ Et le défaut jumeau, à l'autre bout du même geste : « ＋ Baustelle »
//      n'avait AUCUN verrou. Deux taps rapides sur un téléphone poussaient
//      DEUX Kasten vides dans la semaine, et le second s'ouvrait par-dessus
//      le premier — le doublon ne se voyait qu'à la relecture du plan. Son
//      voisin `delB` tient un verrou SYNCHRONE depuis S77 (un `ref`, pas un
//      `useState` : deux clics du même tick lisent la même valeur) ; celui-ci
//      n'en avait pas.
//
//  Le dépôt n'a ni jsdom ni testing-library : ①–④ se prouvent sur la SOURCE,
//  comme le banc S77 juste à côté et comme les n°297/301/303.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.resolve(SRC, "legacy", "App.jsx"), "utf8");

/** Le corps de `addB`, borné par son voisin immédiat `addForDay`. */
const addBQuelle = (() => {
  const a = APP.indexOf("const addB=()=>{");
  const b = APP.indexOf("const addForDay=(d)=>{", a);
  expect(a, "addB doit exister dans App.jsx").toBeGreaterThan(0);
  expect(b, "addForDay doit suivre addB").toBeGreaterThan(a);
  return APP.slice(a, b);
})();

describe("S53 · le geste qui crée une Baustelle aboutit, une fois, et se voit", () => {
  it("① le verrou de création est un useRef — pas un état de rendu (n°118)", () => {
    expect(APP).toContain("const addLaeuft=useRef(false);");
    expect(addBQuelle).toContain("if(addLaeuft.current)return;");
    expect(addBQuelle).toContain("addLaeuft.current=true;");
  });

  it("② l'ordre : le verrou s'arme AVANT l'écriture et se rend dans un finally", () => {
    const iArm = addBQuelle.indexOf("addLaeuft.current=true;");
    const iSchreiben = addBQuelle.indexOf("mut(w=>w.blocks.push(emptyBlock()))");
    const iOeffnen = addBQuelle.indexOf("openKasten(idx)");
    expect(iArm).toBeGreaterThan(-1);
    expect(iSchreiben, "l'écriture existe").toBeGreaterThan(-1);
    expect(iArm, "un verrou posé après l'écriture laisse passer le doublon")
      .toBeLessThan(iSchreiben);
    expect(iSchreiben, "le Kasten neuf s'ouvre — sinon « rien n'apparaît »")
      .toBeLessThan(iOeffnen);
    expect(addBQuelle, "une exception ne laisse pas le bouton mort")
      .toMatch(/finally\{addLaeuft\.current=false;\}/);
  });

  it("③ le refus de lecture seule reste en tête — la porte avant le geste", () => {
    expect(addBQuelle.indexOf("if(nurLesen)return;"))
      .toBeLessThan(addBQuelle.indexOf("addLaeuft.current"));
    // …et le bouton n'est même pas offert en lecture seule.
    // 05.11.2026 — avec l'ancre data-anker="einsatzleiter-plan-kasten-poser" que le train 17 (a8813351a) y a posée :
    // le gabarit, toujours au caractère près, l'inclut ; l'ancre est un contrat (la recette gate-sweep
    // rz-el-schicht la clique en premier pas).
    expect(APP).toContain("{!nurLesen&&<button data-anker=\"einsatzleiter-plan-kasten-poser\" className=\"btn-dark\" onClick={addB}>");
  });

  // Wortlaut 374 (07.10.2026) : la mosaïque est devenue la grille en lignes ;
  // la tuile vit dans la dernière ligne, « ＋ Neue Baustelle », une par jour.
  // Ce qui est gardé ne change pas : un vrai bouton, refusé en lecture seule.
  it("④ S20 — la tuile « ＋ Baustelle » de la grille est un vrai <button>", () => {
    expect(APP).toContain("<button type=\"button\" className=\"wm-slot\" disabled={!onAddDay}");
    expect(APP, "en lecture seule, le navigateur porte le refus lui-même")
      .toContain("onAddDay={nurLesen?null:addForDay}");
  });

  it("⑤ S04 — le commentaire JSX est AU-DESSUS du .map, jamais dans son retour", () => {
    // Wortlaut 374 : le .map de la ligne « ＋ Neue Baustelle ».
    const iMap = APP.indexOf("<div className=\"wm-zl wm-zl-neu\">");
    expect(iMap).toBeGreaterThan(0);
    const retour = APP.slice(iMap, APP.indexOf("</button></div>))}", iMap));
    expect(retour).toContain("days.map(");
    expect(retour, "deux expressions collées dans un `=>( … )` : le fichier ne se parsait plus")
      .not.toContain("{/*");
  });

  it("⑥ le geste du JOUR consulte le mois clos — et ce refus-là, lui, PARLE", () => {
    // ancre recalée, la fin de découpe startResize n'existe plus (08.11.2026, poignée .wm-resize retirée)
    const von = APP.indexOf("const addForDay=(d)=>{"), bis = APP.indexOf("// Wortlaut 25.07 (28) : la miniature demande confirmation");
    expect(von, "l'ancre de début de découpe doit exister").toBeGreaterThanOrEqual(0);
    expect(bis, "l'ancre de fin de découpe doit exister : sans elle, la tranche courrait jusqu'à la fin du fichier et ne prouverait rien").toBeGreaterThan(von);
    const addForDay = APP.slice(von, bis);
    expect(addForDay).toContain("if(monatSperrt(d))return;");
    // `monatSperrt` NOMME le mois avant de rendre `true` : un « rien ne se
    // passe » muet est exactement le défaut que S53 a lu.
    expect(APP).toMatch(/const monatSperrt=\(d\)=>\{[\s\S]{0,220}toast\(/);
  });

  it("⑦ DÉCISION 25 câblée au démarrage : plus jamais la semaine la plus ancienne", () => {
    expect(APP).toContain("laufendeWocheFehlt");
    expect(APP).toContain("indexMitWoche");
    const boot = APP.slice(APP.indexOf("const t=weekIndexForDate({weeks},today0());"),
      APP.indexOf("const [vAntraege,"));
    expect(boot, "la branche « aujourd'hui n'est nulle part » ne se tait plus")
      .toContain("laufendeWocheFehlt(weeks,today0(),idx||[])");
    expect(boot, "l'écran saute DESSUS").toContain("setWi(alle.findIndex(w=>w.tag===neuW.tag))");
    // ------------------------------------------------------------
    //  24.09.2026 — CES TROIS EXIGENCES ONT CHANGÉ D'ADRESSE, PAS DE FORCE.
    //  L'écriture de la semaine née toute seule tenait en six lignes ICI, et
    //  ce banc était le seul à pouvoir en dire quelque chose : par
    //  sous-chaînes, sur la source d'App.jsx. Il ne voyait donc PAS que la
    //  ligne de Verlauf partait À CÔTÉ de `writeWeek` — alors que cette
    //  porte refuse tout profil sans le droit `plan` (mitarbeiter, lohn,
    //  statistiker, kraftstoff…). La séquence vit maintenant dans
    //  `lib/laufendeWoche.js#laufendeWocheAnlegen`, où
    //  `lib/__tests__/agenten-sentinelle-s1-die-woche-die-nie-angelegt-wurde`
    //  la JOUE (droit réel, magasin réel, journal réel). Les trois exigences
    //  d'origine restent, mot pour mot, là où le code est parti ; ici on
    //  vérifie le CÂBLAGE — l'écran appelle bien la séquence, et il n'en
    //  garde pas une copie.
    // ------------------------------------------------------------
    expect(boot, "l'écran délègue la persistance").toContain("laufendeWocheAnlegen(neuW,idx)");
    expect(boot, "plus de seconde écriture en parallèle dans App.jsx")
      .not.toContain("planungRepository.writeWeek(neuW.tag,neuW)");
    const SEQ = fs.readFileSync(path.resolve(SRC, "lib", "laufendeWoche.js"), "utf8");
    // Les trois positions AVANT de les comparer : `indexOf` rend −1 quand il
    // ne trouve rien, et « −1 < n » ferait passer un ordre sur du vide.
    const iWoche = SEQ.indexOf("await planungRepository.writeWeek(neuW.tag, neuW)");
    const iIndex = SEQ.indexOf("await planungRepository.writeIndex(idx)");
    const iSpur = SEQ.indexOf("aktion: \"woche_angelegt\"");
    expect(iWoche, "l'écriture de la semaine a disparu de la séquence").toBeGreaterThan(0);
    expect(iIndex, "l'écriture de l'index a disparu de la séquence").toBeGreaterThan(0);
    expect(iSpur, "la ligne de Verlauf a disparu de la séquence").toBeGreaterThan(0);
    // L'ordre qui ne perd rien : le magasin d'abord, l'index ensuite — une
    // semaine absente de `plan:index` serait balayée par l'hydratation.
    expect(iWoche).toBeLessThan(iIndex);
    // n°158 : la semaine née toute seule laisse sa ligne, avec son motif.
    expect(SEQ).toContain("quelle: \"laufende_woche_fehlte\"");
    // …et 24.09 : elle ne la laisse qu'APRÈS les deux écritures.
    expect(iIndex, "la ligne de Verlauf suit l'index, elle ne le précède jamais")
      .toBeLessThan(iSpur);
  });
});
