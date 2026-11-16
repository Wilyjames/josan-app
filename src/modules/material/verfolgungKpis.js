// ============================================================
//  r3638 · K1-BAU-MATUX (Inhaber 01.11.2026, 4 Bildschirmfotos Material-QR) —
//  DIE VIER KACHELN DER QR-VERFOLGUNG : WAS SIE ZÄHLEN, UND WOHIN SIE FÜHREN.
//
//  BEFUND (Bank r3638-matux-p1) : `verfolgungKennzahlen` (logic.js) zählt
//   · artikelDraussen = die ARTIKELARTEN, die noch draußen sind
//     (Set der artikelId über die offenen Positionen) — Foto : 1 ;
//   · mengeDraussen   = die STÜCK zusammen, über alle Artikel und Baustellen
//     (Summe der Mengen) — Foto : 4.
//  Die Wörter « Artikel draußen » / « Menge draußen » sagten das nicht. Die
//  Zahlen bleiben, wie sie sind ; die Kacheln sagen jetzt, was sie zählen, und
//  ein Untertitel erklärt es in einem Satz.
//
//  ZIELE (Punkt 2) : ein Klick setzt den passenden Filter oder springt :
//   · offen        → die Liste « RÜCKGABEN OFFEN » (die offenen Positionen) ;
//   · baustellen   → « MATERIAL JE BAUSTELLE », Filter Status = offen ;
//   · ueberfaellig → « MATERIAL JE BAUSTELLE », Filter Status = überfällig.
//  Rein (kein Magasin, kein React) : die Bank liest genau das, was der Schirm malt.
// ============================================================

export const VERFOLGUNG_KPI = [
  { id: "artikel", l: "Artikelarten draußen", sub: "Verschiedene Artikel, die noch nicht zurück sind", feld: "artikelDraussen", ziel: "offen" },
  { id: "baustellen", l: "Baustellen mit Material", sub: "Baustellen, auf denen noch Material liegt", feld: "baustellenMitMaterial", ziel: "baustellen" },
  { id: "menge", l: "Stück draußen gesamt", sub: "Alle Stück zusammen, über alle Artikel", feld: "mengeDraussen", ziel: "offen" },
  { id: "ueberfaellig", l: "Überfällig", sub: "Offene Positionen: Einsatz vorbei oder älter als 7 Tage", feld: "ueberfaellig", ziel: "ueberfaellig" },
];

/** Was ein Ziel auf dem Schirm bewirkt : die Sektion, und ggf. der Status-Filter
 *  der Liste je Baustelle (`baustellenFiltern`, Status "offen" | "ueberfaellig"). */
export const VERFOLGUNG_ZIEL = {
  offen: { sektion: "rueckgaben-offen", status: null },
  baustellen: { sektion: "je-baustelle", status: "offen" },
  ueberfaellig: { sektion: "je-baustelle", status: "ueberfaellig" },
};

// ============================================================
//  11.11.2026 · BUGS-947 · S169-4/6 (fenêtre c-material) — « DES UNITÉS
//  MÉLANGÉES NE FONT PAS UN NOMBRE ».
//
//  La tuile « menge » additionnait les quantités de TOUS les articles dehors
//  et signait la somme du mot « Stück » : dans un parc qui tient des Meter,
//  des Rollen, des Box et des Stück, 20 Stück + 50 Meter + 7 Rollen
//  s'affichaient « 77 Stück » — un fait que personne n'a mesuré. Mesuré le
//  11.11 sur le banc d'écran du module (monde de banc : un article en Meter) :
//  la tuile ET l'anneau du Kopf disaient « 77 Stück ».
//
//  La somme brute n'est pas jetée (`kz.mengeDraussen` la garde, et la tuile
//  l'affiche encore quand tout est en Stück) ; ce qui change, c'est ce que
//  l'écran PRÉSENTE : chaque unité pour elle-même, et le mot « Stück »
//  seulement là où il est vrai. Même doctrine que `schichtBilanz.offen`
//  (bewegung.js) et que la colonne « offen » de Material-Lage.
// ============================================================
export const MENGE_STUECK = Object.freeze({ l: "Stück draußen gesamt", sub: "Alle Stück zusammen, über alle Artikel" });
export const MENGE_EINE = Object.freeze({ l: "Draußen gesamt", sub: "Alle Mengen zusammen, über alle Artikel — eine Einheit" });
export const MENGE_GEMISCHT = Object.freeze({ l: "Draußen gesamt", sub: "Mehrere Einheiten — jede für sich; eine Summe wäre erfunden" });

const deZahl = (x) => (Math.round((Number(x) || 0) * 100) / 100).toLocaleString("de-DE");
const istStueck = (wort) => /^st(ü|u)ck$/i.test(String(wort || "").trim());

/** Was die Mengen-Kachel sagt — je nach den Einheiten, die draußen sind.
 *  `kz.mengenJeEinheit` (logic.js) ist die Quelle ; fehlt sie, bleibt die
 *  Kachel von heute (ein Aufrufer, der nur `mengeDraussen` kennt, ändert nichts). */
export function mengeKachel(kz = {}) {
  const teile = (Array.isArray(kz.mengenJeEinheit) ? kz.mengenJeEinheit : []).filter((t) => t && t.einheit);
  if (teile.length > 1) return { ...MENGE_GEMISCHT, v: teile.map((t) => `${deZahl(t.menge)} ${t.einheit}`).join(" · "), gemischt: true, teile };
  if (teile.length === 1 && !istStueck(teile[0].einheit)) return { ...MENGE_EINE, v: `${deZahl(teile[0].menge)} ${teile[0].einheit}`, gemischt: false, teile };
  return { ...MENGE_STUECK, v: Number(kz.mengeDraussen) || 0, gemischt: false, teile };
}

/** Die vier Kacheln mit Wert und Farbe. `farben` = C (styles.js). */
export function verfolgungKpiKacheln(kz = {}, farben = {}) {
  const k = kz || {};
  const F = farben || {};
  const farbe = {
    artikel: k.artikelDraussen ? F.amber : F.green,
    baustellen: F.blue,
    menge: F.ink,
    ueberfaellig: k.ueberfaellig ? F.red : F.green,
  };
  return VERFOLGUNG_KPI.map((d) => {
    const b = { ...d, v: Number(k[d.feld]) || 0, c: farbe[d.id], sprung: VERFOLGUNG_ZIEL[d.ziel] };
    return d.id === "menge" ? { ...b, ...mengeKachel(k) } : b;
  });
}

// ============================================================
//  11.11.2026 · REVUE c-material §17.17 — CE QU'UNE QUANTITÉ DIT QUAND ELLE
//  EST DITE : chaque unité pour elle-même, et le mot « Stück » seulement là
//  où il est vrai. Même règle que `mengeKachel` au-dessus, pour les endroits
//  qui n'ont pas de tuile : les trois pastilles du « Bericht je Baustelle ».
//  Rien à dire se dit « 0 » — un zéro n'a pas d'unité à mentir.
// ============================================================
export function einheitenWort(teile = []) {
  const t = (Array.isArray(teile) ? teile : []).filter((x) => x && x.einheit && (Number(x.menge) || 0) !== 0);
  if (!t.length) return "0";
  // UNE seule unité, et c'est la pièce : le nombre nu, comme la maison l'écrit
  // depuis toujours. Dès qu'il y en a DEUX, chacune porte son mot — « 20 · 50 m »
  // ne se lit pas, et c'est justement la confusion qu'on vient de retirer.
  if (t.length === 1 && istStueck(t[0].einheit)) return deZahl(t[0].menge);
  return t.map((x) => `${deZahl(x.menge)} ${x.einheit}`).join(" · ");
}
