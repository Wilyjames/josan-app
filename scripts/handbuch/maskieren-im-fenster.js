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
//    · il rend un COMPTE par famille (namen, vornamen, telefon, mail,
//      spalten), pas un seul nombre : un masque qui ne compte rien ne prouve
//      pas qu'il a regardé ;
//    · la liste des noms vient de `src/lib/demoData.js` et doit être relue
//      quand ce fichier change.
//
//  Écrit par la fenêtre 6, diffusé ici pour toutes les fenêtres.
// ============================================================
window.__maskieren = () => {
  const NAMEN = ["Daniel Hebinger", "Franck Nami", "Teddy Noumsi", "Mesut Akbas", "Bertan Bogazkaya"];
  const ERS = NAMEN.map((_, i) => "Person " + "ABCDEFGHIJ"[i]);
  // 01.10.2026 (mesure de la fenêtre 5) : les PRÉNOMS du bureau de
  // demoData.js (dispoprofiles), dont celui de la page d'accueil
  // (« Guten Tag, … »). Remplacés en MOT ENTIER, jamais au milieu d'un mot.
  const VORNAMEN = ["Wilfrid", "Annie", "Thierry", "Medard", "Leo"];
  const VORN_ERS = VORNAMEN.map((_, i) => "Büro " + "ABCDEFGHIJ"[i]);
  // Les téléphones (+49 …, 0151 …) et les adresses de courriel, qui nomment
  // une personne aussi sûrement que son nom.
  const TEL = /(\+49[\s\d/-]{6,}\d|\b0\d{2,4}[\s/-]?\d{4,8}\b)/g;
  const MAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
  const VERB = ["gemeldet als", "abgerechnet als", "aufenthalt", "arbeitserlaubnis"];
  const zahl = { namen: 0, vornamen: 0, telefon: 0, mail: 0, spalten: 0 };
  const ersetze = (t) => {
    let r = t;
    NAMEN.forEach((x, i) => {
      if (r.includes(x)) { r = r.split(x).join(ERS[i]); zahl.namen++; }
      const teile = x.split(" ");
      const rev = teile[1] + ", " + teile[0];
      if (r.includes(rev)) { r = r.split(rev).join(ERS[i]); zahl.namen++; }
    });
    VORNAMEN.forEach((x, i) => {
      const re = new RegExp("(^|[^\\p{L}])" + x + "(?![\\p{L}])", "gu");
      if (re.test(r)) { r = r.replace(re, (m, vor) => vor + VORN_ERS[i]); zahl.vornamen++; }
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
  // MESURÉ le 01.10 : React REMET la valeur d'un champ contrôlé au rendu
  // suivant (un redimensionnement suffit), et le cliché peut arriver après.
  // Un champ qui portait un nom, un téléphone ou un courriel garde donc, EN
  // PLUS de la valeur remplacée, un texte rendu invisible par un style que
  // React ne réécrit pas.
  document.querySelectorAll("input,textarea").forEach((i) => {
    const r = ersetze(i.value);
    if (r !== i.value) {
      i.value = r;
      i.style.setProperty("color", "transparent", "important");
      i.style.setProperty("text-shadow", "0 0 0 transparent", "important");
      i.setAttribute("data-maskiert", "1");
    }
    const p = ersetze(i.placeholder || "");
    if (p !== (i.placeholder || "")) i.placeholder = p;
  });
  document.querySelectorAll("select").forEach((sel) => [...sel.options].forEach((o) => {
    const r = ersetze(o.text);
    if (r !== o.text) o.text = r;
  }));
  const norm = (s) => (s || "").toLowerCase().replace(/\s+/g, " ").trim();
  for (const t of document.querySelectorAll("table")) {
    const ths = [...t.querySelectorAll("thead th, tr:first-child th")];
    const idx = [];
    ths.forEach((th, i) => { if (VERB.some((v) => norm(th.textContent).includes(v))) idx.push(i); });
    for (const row of t.rows) {
      for (const i of idx) {
        if (row.cells[i]) { row.cells[i].style.setProperty("visibility", "hidden", "important"); zahl.spalten++; }
      }
    }
  }
  // Le compte des remplacements, par famille : un masque qui ne compte rien
  // ne prouve pas qu'il a regardé.
  return zahl;
};
window.__maskieren();
