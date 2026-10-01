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
  document.querySelectorAll("input,textarea").forEach((i) => {
    const r = ersetze(i.value);
    if (r !== i.value) { i.value = r; n++; }
  });
  document.querySelectorAll("select").forEach((sel) => [...sel.options].forEach((o) => {
    const r = ersetze(o.text);
    if (r !== o.text) { o.text = r; n++; }
  }));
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
