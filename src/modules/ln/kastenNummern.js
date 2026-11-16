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
//  Die Regel ist rein : sie sagt, welche LN (und Checklisten) durch den
//  Löschplan ihre Kasten-Nummer verlören. Nur `kastenDuplikatZiel` liest
//  (state:dokumente), geschrieben wird hier nichts. Ein Entwurf, den der Plan selbst
//  ableitet (planFolger) und den niemand zugeordnet hat, zählt nicht — er
//  wird aus dem Plan neu abgeleitet, und sonst würde jede Löschung an den
//  automatisch angelegten Entwürfen scheitern.
// ============================================================
import { istLeistungsnachweisVorlage } from "../../lib/lnwVordruck.js";
import { sGet } from "../../lib/storage.js";

// Der Vordruck der Checkliste (lib/checkliste.js, CHECKLISTE_VORLAGE). Nicht
// importiert : checkliste.js zieht Plan- und Projekt-Module nach, und diese
// Datei wird von der Lösch-Kaskade geladen. Ein Test hält beide gleich.
export const CHECKLISTE_VORLAGE_ID = "baustellen-checkliste";

const txt = (v) => String(v == null ? "" : v).trim();
const NUR_ENTWURF = new Set(["Entwurf", "zu ergänzen"]);

/** Hat das LN einen Stand, den eine Verschiebung verfälschen würde? */
export function hatStand(dok) {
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
    // Koordinator-Entscheid (R3.3, b) : Checklisten-Dokumente tragen dieselbe
    // Positions-Clé und werden genauso geschützt.
    const art = istLeistungsnachweisVorlage(dok.vorlage) ? "ln"
      : String(dok.vorlage || "").trim() === CHECKLISTE_VORLAGE_ID ? "checkliste" : null;
    if (!art) continue;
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
    out.push({ id: txt(dok.id), art, key: `${m[1]}|${alt}`, neu: `${m[1]}|${neu}`, bezeichnung });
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
  const was = [
    treffer.some((t) => t.art !== "checkliste") ? "Leistungsnachweise" : null,
    treffer.some((t) => t.art === "checkliste") ? "Checklisten" : null,
  ].filter(Boolean).join(" und ");
  const n = new Set(treffer.map((t) => t.key + "|" + t.bezeichnung)).size; if (n === 1) return `Löschen abgebrochen: 1 ${treffer[0].art === "checkliste" ? "Checkliste" : "Leistungsnachweis"} hängt an einem nachfolgenden Baustellenkasten (${kaesten.join(", ")}) und würde sonst einem anderen Kasten zugeordnet. Es wurde nichts gelöscht. Ausweg: den Kasten leeren statt löschen (Personen, Zeiten und Namen entfernen) — er behält seine Nummer, und die Dokumente der nachfolgenden Kästen bleiben richtig zugeordnet.`; /* MOD-LN 1111 · 32 : on compte les DOCUMENTS, pas leurs versions */ return `Löschen abgebrochen: ${n} ${was} hängen an nachfolgenden Baustellenkästen (${kaesten.join(", ")}) und würden sonst einem anderen Kasten zugeordnet. Es wurde nichts gelöscht. Ausweg: den Kasten leeren statt löschen (Personen, Zeiten und Namen entfernen) — er behält seine Nummer, und die Dokumente der nachfolgenden Kästen bleiben richtig zugeordnet.`;
}

/**
 *  Koordinator-Entscheid (R3.3, a) — KASTEN DUPLIZIEREN. Die Kopie wurde
 *  direkt HINTER die Quelle geschoben (`splice(bi+1)`) : jeder Kasten dahinter
 *  rückte eine Nummer weiter, und seine Dokumente (`<woche>|<bi>`) hingen
 *  danach am Nachbarn. Liegt hinter der Einfügestelle ein Kasten mit LN oder
 *  Checkliste mit Stand, kommt die Kopie ans ENDE der Woche : dann rückt
 *  nichts. Sonst wie bisher. Rend `{ ziel, ansEnde }`.
 */
export function duplikatZiel(week, bi, dokumente) {
  const n = (week && Array.isArray(week.blocks)) ? week.blocks.length : 0;
  const normal = { ziel: bi + 1, ansEnde: false };
  if (!week || bi + 1 >= n) return normal;
  // Der Plan, als würde an bi+1 eingefügt : jeder Kasten ab bi+1 rückt um eins.
  const indexMap = new Map();
  for (let i = 0; i < n; i += 1) indexMap.set(i, i > bi ? i + 1 : i);
  const plan = { maps: new Map([[week.tag, { entfernen: new Set(), indexMap }]]) };
  return lnUmnummerierung(plan, dokumente).length ? { ziel: n, ansEnde: true } : normal;
}

/** Dasselbe, mit den Dokumenten aus dem Magasin (für App.jsx `dupB`). */
export async function kastenDuplikatZiel(week, bi) {
  let dokumente;
  try { dokumente = await sGet("state:dokumente", []); } catch { dokumente = []; }
  return duplikatZiel(week, bi, Array.isArray(dokumente) ? dokumente : []);
}

export const DUPLIKAT_ANS_ENDE_HINWEIS = "Kopie ans Ende gesetzt, damit Leistungsnachweise ihrem Kasten zugeordnet bleiben";
