// ============================================================
//  R3.3 · Inhaber-Entscheid — KASTEN LÖSCHEN DARF LN NICHT UMNUMMERIEREN.
//
//  Ein Leistungsnachweis der Dokumentenablage (`state:dokumente`) hängt an
//  seinem Kasten über die Positions-Clé `<woche>|<bi>`. Die Lösch-Kaskade
//  (lib/baustelleCascade.js) zieht die Kästen HINTER dem gelöschten nach
//  vorn und indiziert `state:ln`, Rechnungs-Zuordnungen, Fotos … neu — die
//  Dokumente aber nicht: das LN von Kasten B zeigte danach auf Kasten C,
//  das von C auf nichts. Der Inhaber hat entschieden: nicht umnummerieren,
//  sondern sauber abbrechen.
//
//  REINE DATEI. Sie liest und schreibt nichts: sie sagt, welche LN durch den
//  Löschplan ihre Kasten-Nummer verlören. Ein Entwurf, den der Plan selbst
//  ableitet (planFolger) und den niemand zugeordnet hat, zählt nicht — er
//  wird aus dem Plan neu abgeleitet, und sonst würde jede Löschung an den
//  automatisch angelegten Entwürfen scheitern.
// ============================================================
import { istLeistungsnachweisVorlage } from "../../lib/lnwVordruck.js";

const txt = (v) => String(v == null ? "" : v).trim();
const NUR_ENTWURF = new Set(["Entwurf", "zu ergänzen"]);

/** Hat das LN einen Stand, den eine Verschiebung verfälschen würde? */
function hatStand(dok) {
  if (!NUR_ENTWURF.has(txt(dok.zustand) || "Entwurf")) return true;
  return (Array.isArray(dok.entscheidungen) ? dok.entscheidungen : [])
    .some((e) => e && e.art === "zuordnung");
}

/**
 *  Die LN, die der Löschplan umnummerieren würde: `[{ id, key, neu, bezeichnung }]`.
 *  `plan` ist das Ergebnis von `baustellenLoeschplan` (maps: woche →
 *  { entfernen, indexMap }). Ein LN des gelöschten Kastens selbst ist nicht
 *  dabei — das archiviert die Kaskade.
 */
export function lnUmnummerierung(plan, dokumente) {
  if (!plan || !(plan.maps instanceof Map) || !Array.isArray(dokumente)) return [];
  const out = [];
  for (const dok of dokumente) {
    if (!dok || txt(dok.zustand) === "archiviert") continue;
    if (!istLeistungsnachweisVorlage(dok.vorlage)) continue;
    const m = txt(dok.baustelle).match(/^(.+)\|(\d+)$/);
    if (!m) continue;
    const map = plan.maps.get(m[1]);
    if (!map) continue;
    const alt = Number(m[2]);
    if (map.entfernen.has(alt)) continue;
    const neu = map.indexMap.get(alt);
    if (neu == null || neu === alt) continue;
    if (!hatStand(dok)) continue;
    const nr = dok.felder && dok.felder.lnNr;
    const bezeichnung = txt(dok.anr) || txt(nr && typeof nr === "object" ? nr.wert : nr) || txt(dok.id);
    out.push({ id: txt(dok.id), key: `${m[1]}|${alt}`, neu: `${m[1]}|${neu}`, bezeichnung });
  }
  return out;
}

/** Der Satz für den Abbruch, oder `null` wenn nichts im Weg steht. */
export function lnUmnummerierungText(treffer) {
  if (!Array.isArray(treffer) || !treffer.length) return null;
  const kaesten = [...new Set(treffer.map((t) => {
    const [woche, bi] = t.key.split("|");
    return `${woche} · Kasten ${Number(bi) + 1}`;
  }))];
  return `Löschen abgebrochen: ${treffer.length} Leistungsnachweis(e) hängen an nachfolgenden Baustellenkästen (${kaesten.join(", ")}) und würden sonst einem anderen Kasten zugeordnet. Es wurde nichts gelöscht.`;
}
