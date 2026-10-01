// ============================================================
//  LE MASQUE À POSER DANS LA PAGE, AVANT CHAQUE CLICHÉ (clause 311).
//
//  POURQUOI IL EXISTE. Les données de DÉMONSTRATION (`src/lib/demoData.js`)
//  portent des noms de personnes RÉELLES. Le 01.10.2026, une capture de la
//  campagne les a montrés dans le tableau « Team des Tages ». La règle des
//  captures du 10.09 vaut donc AUSSI en démonstration : avant chaque cliché,
//  aucun nom ni téléphone de personne réelle, et « Gemeldet als »,
//  « Abgerechnet als », « Aufenthalt » masqués.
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
//    · la liste des noms vient de `src/lib/demoData.js` et doit être relue
//      quand ce fichier change.
//
//  Écrit par la fenêtre 6, diffusé ici pour toutes les fenêtres.
// ============================================================
window.__maskieren = () => {
  const NAMEN = ["Daniel Hebinger", "Franck Nami", "Teddy Noumsi", "Mesut Akbas", "Bertan Bogazkaya"];
  const ERS = NAMEN.map((_, i) => "Person " + "ABCDEFGHIJ"[i]);
  const VERB = ["gemeldet als", "abgerechnet als", "aufenthalt", "arbeitserlaubnis"];
  let n = 0;
  const ersetze = (t) => {
    let r = t;
    NAMEN.forEach((x, i) => {
      if (r.includes(x)) r = r.split(x).join(ERS[i]);
      const teile = x.split(" ");
      const rev = teile[1] + ", " + teile[0];
      if (r.includes(rev)) r = r.split(rev).join(ERS[i]);
    });
    return r;
  };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let k;
  while ((k = w.nextNode())) {
    const r = ersetze(k.nodeValue);
    if (r !== k.nodeValue) { k.nodeValue = r; n++; }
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
  // transparence protege s il est reecrit. (Constat de la fenetre 6.)
  document.querySelectorAll("input,textarea").forEach((i) => {
    const r = ersetze(i.value);
    if (r !== i.value) {
      i.value = r;
      i.style.setProperty("color", "transparent", "important");
      i.style.setProperty("text-shadow", "none", "important");
      n++;
    }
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
    ths.forEach((th, i) => { if (VERB.some((v) => norm(th.textContent).includes(v))) idx.push(i); });
    for (const row of t.rows) {
      for (const i of idx) {
        if (row.cells[i]) { row.cells[i].style.setProperty("visibility", "hidden", "important"); n++; }
      }
    }
  }
  return n;
};
window.__maskieren();
