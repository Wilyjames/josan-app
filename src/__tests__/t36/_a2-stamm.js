// T36 → a2-stamm (train 39, m2/a2-stamm-39-1114 @a485d738d5, ajout a01e95f809) — LA CORRECTION VOULUE APRÈS LE DÉPLACEMENT.
// E2 prouve que Stammdaten a quitté App.jsx À COMPORTEMENT ÉGAL (HTML de la base, fixtures/stammdaten-e2.json).
// a2-stamm change ensuite, EXPRÈS, trois tableaux de StammdatenSchirm.jsx en cartes à 390 px :
//   « Funktionen — eigene ergänzen », « Doppelfunktionen » (paires) et « Kombinationen » (data-anker stammdaten.kombinationen) :
//   · l'enveloppe `table-scroll` reçoit ` ts-karten`, le tableau `tbl` reçoit ` tbl-karten` ;
//   · chaque cellule de ligne reçoit `data-lbl="…"` (son libellé de colonne).
// Comme design-stamm-5 (t36/_design-stamm-5.js), ce module ramène CES TROIS tableaux, et SEULEMENT eux, à leur forme
// d'avant ; le reste du HTML est jugé octet pour octet. Chaque tableau se reconnaît à son en-tête exact et ne peut
// apparaître qu'une fois ; une enveloppe en cartes sans l'un de ces en-têtes n'est pas touchée.
const TABELLEN = [
  "<thead><tr><th>Code</th><th>Kürzel</th><th>Bezeichnung</th><th>Herkunft</th><th></th></tr></thead>",
  "<thead><tr><th>Erste Funktion (zählt für den Lohn)</th><th>Zweite Funktion</th><th>Im Menü</th><th></th></tr></thead>",
  '<thead><tr><th class="num">Code</th><th>Kürzel</th><th>Erste Funktion (zählt für den Lohn)</th>',
  // HOTFIX 21.11 (M8, m8/nuit-schreibrechte-karten-1121) : « Schreibrechte », vide au téléphone, en cartes à son tour ;
  // son tableau porte en plus la classe tbl-schreibrechte (ramenée aussi : la base n'en avait pas).
  "<thead><tr><th>Bereich</th><th>Rollen</th><th></th></tr></thead>",
];
const OEFFNUNG = /<div class="table-scroll ts-karten"([^>]*)><table class="tbl tbl-karten(?: tbl-schreibrechte)?">/g;

/** E2 : le DOM rendu → la forme d'avant a2-stamm pour les trois tableaux. */
export function a2StammHtml(html) {
  const gesehen = TABELLEN.map(() => 0);
  let aus = "", ab = 0;
  for (const m of html.matchAll(OEFFNUNG)) {
    const ende = html.indexOf("</table></div>", m.index);
    if (ende < 0) throw new Error("a2-stamm : tableau en cartes sans fin");
    const stueck = html.slice(m.index, ende);
    const k = TABELLEN.findIndex((t) => stueck.startsWith(m[0] + t));
    if (k < 0) continue;   // une autre table en cartes (déjà en cartes dans la base) : intacte
    if (++gesehen[k] > 1) throw new Error(`a2-stamm : le tableau ${k + 1} apparaît deux fois`);
    const alt = `<div class="table-scroll"${m[1]}><table class="tbl">` + stueck.slice(m[0].length).replace(/ data-lbl="[^"]*"/g, "");
    aus += html.slice(ab, m.index) + alt;
    ab = ende;
  }
  return aus + html.slice(ab);
}
