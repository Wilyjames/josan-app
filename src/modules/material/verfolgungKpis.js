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
  return VERFOLGUNG_KPI.map((d) => ({ ...d, v: Number(k[d.feld]) || 0, c: farbe[d.id], sprung: VERFOLGUNG_ZIEL[d.ziel] }));
}
