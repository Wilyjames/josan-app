// ============================================================
//  LE MASQUE À POSER DANS LA PAGE, AVANT CHAQUE CLICHÉ (clause 311).
//
//  POURQUOI IL EXISTE. Le 01.10.2026, une capture de la campagne a montré des
//  noms de personnes RÉELLES dans le tableau « Team des Tages » : les données
//  de démonstration les portaient. La règle des captures du 10.09 vaut donc
//  AUSSI en démonstration : avant chaque cliché, aucun nom ni téléphone de
//  personne réelle, et « Gemeldet als », « Abgerechnet als », « Aufenthalt »
//  masqués.
//
//  CE QUI A CHANGÉ DEPUIS, et pourquoi la liste ne bouge pas (02.10.2026). La
//  clause 350 a remplacé les cinq noms de `src/lib/demoData.js` par des noms
//  inventés (16.11 · NOMS-3e/3f : ils ne sont plus cités ici),
//  et ce fichier n'en porte plus un seul vrai. Mesuré : zéro
//  occurrence des cinq, cinquante et une des inventés.
//
//  On ne retire pourtant AUCUN nom de la liste ci-dessous, et c'est voulu. Les
//  cinq sont des personnes réelles : elles vivent encore dans les sondes de
//  `scripts/v10/`, elles peuvent revenir dans un jeu de données, et un masque
//  qui a cessé de chercher ne prévient de rien le jour où elles reviennent. Le
//  coût de les garder est nul, celui de les retirer ne se paierait qu'une fois.
//  C'est AUSSI pourquoi le masque dit maintenant ce qu'il a CHERCHÉ : sans
//  `gesucht` et `stumm`, « namen: 0 » se lirait comme « rien de sensible » là
//  où il ne dit plus que « ces cinq-là ne sont pas sur cet écran ».
//
//  LES PRÉNOMS DU BUREAU, eux, sont toujours dans les données (huit
//  occurrences au 02.10, dont la page d'accueil « Guten Tag, … ») : cette
//  partie du masque travaille à chaque cliché.
//
//  OÙ IL S'EMPLOIE. Dans la page, par `javascript_tool`, APRÈS chaque
//  navigation et AVANT chaque cliché : l'app re-rend ses nœuds, et un masque
//  posé une fois ne tient pas.
//
//  CE QU'IL N'EST PAS. Il ne remplace pas `scripts/handbuch/maskieren.mjs`,
//  qui travaille sur le document entier d'une planche. Il s'en distingue sur
//  un point mesuré : les colonnes sensibles sont vidées par
//  `visibility:hidden` et non par `display:none`, pour que la MISE EN PAGE ne
//  bouge pas entre un avant et un après. Une colonne retirée décalerait tout,
//  et la comparaison ne vaudrait plus rien.
//
//  CE QU'IL NE COUVRE PAS, et il faut le savoir avant de s'y fier :
//    · il vaut pour la DÉMONSTRATION (`?dev=dispo`) seulement. Sur des données
//      de production, la liste des noms est fausse : il faut une autre source,
//      ou ne pas capturer du tout ;
//    · il ne touche pas les initiales des pastilles d'avatar (« FN », « DH ») ;
//    · il rend un COMPTE par famille (namen, vornamen, telefon, mail,
//      spalten), pas un seul nombre : un masque qui ne compte rien ne prouve
//      pas qu'il a regardé. Et il rend AUSSI ce qu'il a cherché (`gesucht`),
//      combien de noms distincts il a rencontrés (`gefunden`) et combien sont
//      restés muets (`stumm`) : sans ces trois-là, « namen: 0 » se lit comme
//      « rien de sensible » alors qu'il peut dire « la liste ne vaut plus pour
//      ces données » ou « l'écran n'était pas rendu » ;
//    · la liste des noms vient de `src/lib/demoData.js` et doit être relue
//      quand ce fichier change.
//
//  16.11.2026 · NOMS-3f (M4 rr69/mtyf/ixs4). LES NOMS NE SONT PLUS ICI. Ils
//  vivent dans privat/noms/maske-namen.json ({ namen, vornamen }, non suivi,
//  voir scripts/privat/namen.mjs). Le masque les reçoit en argument :
//  `window.__maskieren(liste)`, ou, collé à la main dans une console,
//  `window.__MASKE_NAMEN = <contenu du fichier>` d'abord. Sans liste, il
//  REFUSE (un masque qui ne cherche rien ne prouve rien).
//
//  Écrit par la fenêtre 6, diffusé ici pour toutes les fenêtres.
// ============================================================
window.__maskieren = (liste = window.__MASKE_NAMEN) => {
  if (!liste || !Array.isArray(liste.namen) || !liste.namen.length) throw new Error("masque : liste absente (privat/noms/maske-namen.json) — rien n'est masqué");
  const NAMEN = liste.namen;
  const ERS = NAMEN.map((_, i) => "Person " + "ABCDEFGHIJ"[i]);
  // 01.10.2026 (mesure de la fenêtre 5) : les PRÉNOMS du bureau de
  // demoData.js (dispoprofiles), dont celui de la page d'accueil
  // (« Guten Tag, … »). Remplacés en MOT ENTIER, jamais au milieu d'un mot.
  const VORNAMEN = Array.isArray(liste.vornamen) ? liste.vornamen : [];
  const VORN_ERS = VORNAMEN.map((_, i) => "Büro " + "ABCDEFGHIJ"[i]);
  // Les téléphones (+49 …, 0151 …) et les adresses de courriel, qui nomment
  // une personne aussi sûrement que son nom.
  const TEL = /(\+49[\s\d/-]{6,}\d|\b0\d{2,4}[\s/-]?\d{4,8}\b)/g;
  const MAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
  const VERB = ["gemeldet als", "abgerechnet als", "aufenthalt", "arbeitserlaubnis"];
  const zahl = { namen: 0, vornamen: 0, telefon: 0, mail: 0, spalten: 0 };
  // 02.10.2026 (fenêtre 1, puis fenêtre 5) : le compte des remplacements ne
  // dit pas ce que le masque a CHERCHÉ. « namen: 0 » se lit comme « aucun nom
  // sensible à l'écran » alors qu'il peut aussi dire « la liste ne vaut plus
  // pour ces données » ou « l'écran n'était pas encore rendu ». Le masque tient
  // donc le registre de ce qu'il a trouvé, par famille, et rend trois nombres :
  // combien il cherchait, combien il a rencontré, combien sont restés muets.
  // Les COMPTES seulement : les noms cherchés ne sortent pas d'ici, ils
  // finiraient dans un journal.
  const gefunden = { namen: new Set(), vornamen: new Set(), verben: new Set() };
  // 01.10.2026 . le compteur des champs et des options : la fusion des
  // ecritures des fenetres 4 et 6 l employait sans le declarer, et le masque
  // levait « n is not defined » sur tout ecran qui porte un champ rempli, donc
  // AUCUN cliche ne sortait (mesure sur Kunden et Kombinationen, fenetre 3).
  let n = 0;
  const ersetze = (t) => {
    let r = t;
    NAMEN.forEach((x, i) => {
      if (r.includes(x)) { r = r.split(x).join(ERS[i]); zahl.namen++; gefunden.namen.add(x); }
      const teile = x.split(" ");
      const rev = teile[1] + ", " + teile[0];
      if (r.includes(rev)) { r = r.split(rev).join(ERS[i]); zahl.namen++; gefunden.namen.add(x); }
    });
    VORNAMEN.forEach((x, i) => {
      const re = new RegExp("(^|[^\\p{L}])" + x + "(?![\\p{L}])", "gu");
      if (re.test(r)) { r = r.replace(re, (m, vor) => vor + VORN_ERS[i]); zahl.vornamen++; gefunden.vornamen.add(x); }
    });
    if (MAIL.test(r)) { r = r.replace(MAIL, "Mail ···"); zahl.mail++; }
    MAIL.lastIndex = 0;
    if (TEL.test(r)) { r = r.replace(TEL, "Tel. ···"); zahl.telefon++; }
    TEL.lastIndex = 0;
    return r;
  };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let k;
  while ((k = w.nextNode())) {
    const r = ersetze(k.nodeValue);
    if (r !== k.nodeValue) k.nodeValue = r;
  }
  // 01.10.2026 . REACT RESTAURE LA VALEUR D UN CHAMP, et c est pourquoi le
  // remplacement seul ne suffit pas ici. Ecrire `i.value` marche jusqu au
  // prochain rendu : si le cliche est pris apres, le nom est REVENU, et le
  // masque aura compte un remplacement qu il n a plus. Un masque qui se croit
  // pose est pire qu un masque absent, parce que personne ne verifie ensuite.
  //
  // Le champ est donc AUSSI rendu transparent. La transparence, elle, ne vient
  // pas de l etat de React : elle tient jusqu a la photo. Les deux ensemble,
  // parce que le remplacement protege si le champ reste tel quel et que la
  // transparence protege s il est reecrit. (Constat de la fenetre 6 ; fusion
  // des deux ecritures, fenetres 4 et 6, par la fenetre 1 : le placeholder et
  // la marque data-maskiert viennent de la 6, le selecteur et le compte de la 4.)
  document.querySelectorAll("input,textarea").forEach((i) => {
    const r = ersetze(i.value);
    if (r !== i.value) {
      i.value = r;
      i.style.setProperty("color", "transparent", "important");
      i.style.setProperty("text-shadow", "none", "important");
      i.setAttribute("data-maskiert", "1");
      n++;
    }
    const p = ersetze(i.placeholder || "");
    if (p !== (i.placeholder || "")) { i.placeholder = p; n++; }
  });
  // Le MEME defaut vit ici : `o.text` est aussi restaurable par React, et
  // l option CHOISIE s affiche dans le selecteur ferme. Meme remede, et il
  // porte sur le selecteur entier : une option masquee dans une liste fermee
  // ne se voit pas, mais celle qui est choisie, si.
  document.querySelectorAll("select").forEach((sel) => {
    let touche = false;
    [...sel.options].forEach((o) => {
      const r = ersetze(o.text);
      if (r !== o.text) { o.text = r; touche = true; n++; }
    });
    if (touche) {
      sel.style.setProperty("color", "transparent", "important");
      sel.style.setProperty("text-shadow", "none", "important");
    }
  });
  const norm = (s) => (s || "").toLowerCase().replace(/\s+/g, " ").trim();
  for (const t of document.querySelectorAll("table")) {
    const ths = [...t.querySelectorAll("thead th, tr:first-child th")];
    const idx = [];
    ths.forEach((th, i) => {
      const traf = VERB.filter((v) => norm(th.textContent).includes(v));
      if (traf.length) { idx.push(i); traf.forEach((v) => gefunden.verben.add(v)); }
    });
    for (const row of t.rows) {
      for (const i of idx) {
        if (row.cells[i]) { row.cells[i].style.setProperty("visibility", "hidden", "important"); zahl.spalten++; }
      }
    }
  }
  // Le compte des remplacements, par famille : un masque qui ne compte rien
  // ne prouve pas qu'il a regardé.
  zahl.felder = n;
  // Et le compte de la RECHERCHE, pour que zéro remplacement se laisse lire.
  // « gesucht.namen: 5, gefunden.namen: 0, stumm.namen: 5 » est une phrase
  // complète : le masque a cherché cinq noms et n'en a vu aucun. « gesucht: 5,
  // gefunden: 2, stumm: 3 » en est une autre : il travaille, et trois noms de
  // la liste ne vivent pas sur cet écran. Ce qui n'est PAS cherché ne peut pas
  // être rendu ici ; sur des données de production, la liste est fausse et
  // aucun de ces nombres ne vaut (voir l'en-tête).
  zahl.gesucht = { namen: NAMEN.length, vornamen: VORNAMEN.length, verben: VERB.length };
  zahl.gefunden = { namen: gefunden.namen.size, vornamen: gefunden.vornamen.size, verben: gefunden.verben.size };
  zahl.stumm = {
    namen: NAMEN.length - gefunden.namen.size,
    vornamen: VORNAMEN.length - gefunden.vornamen.size,
    verben: VERB.length - gefunden.verben.size,
  };
  return zahl;
};
if (window.__MASKE_NAMEN) window.__maskieren();
