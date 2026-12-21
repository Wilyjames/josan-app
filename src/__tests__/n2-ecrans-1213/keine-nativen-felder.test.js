// ============================================================
//  N2 ÉCRANS (13.12.2026) — PLUS DE CHAMP NATIF PEINT PAR LE NAVIGATEUR.
//
//  Règle de la maison (REGLES-SESSIONS) : « pas de <select>, pas de <input type="date"> » ; les audits app-A/B/C
//  ajoutent la même famille : `datetime-local`, `time`, `month` (gabarit « mm/dd/yyyy », « --:-- », « October 2026 »
//  peint dans la langue de l'appareil). Les champs de la maison COUVRENT l'input natif (DatumFeld, MonatFeld, ZeitFeld,
//  DatumZeitFeld) : ce sont les seuls fichiers qui peuvent l'écrire.
//
//  Ce banc lit toute la source (hors bancs) et rougit sur une balise neuve. Les seules exceptions sont NOMMÉES :
//   · la paie, intouchable (src/modules/lohn/**, AbwesenheitenView.jsx) : signalées dans docs/z1-rapports/n2-ecrans-1213.md ;
//   · (le <select> « Funktion » du Wochenplan dans legacy/App.jsx est parti avec la couche Z1AUDIT de la fusion : exception retirée, plafond 4)
//     lauf4 (ecran-spieler) : sa conversion est un lot à part (rapport n2, « reste »).
//  Le nombre d'exceptions ne peut que BAISSER.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const HAUS = new Set(["components/DatumFeld.jsx", "components/MonatFeld.jsx", "components/ZeitFeld.jsx", "components/DatumZeitFeld.jsx"]);
const AUSNAHMEN = {
  "modules/lohn/components/AzkAuszahlungFelder.jsx": { date: 1 },   // paie intouchable (GeduldigesFeld type="date")
  "modules/lohn/components/LohnBereich.jsx": { date: 1 },           // paie intouchable
  "modules/lohn/einstellungen/LohnEinstellungen.jsx": { month: 1 }, // paie intouchable
  "modules/abwesenheit/components/AbwesenheitenView.jsx": { month: 1 },   // fichier intouchable (règles de la propriétaire)
};
const PLAFOND = 4;

function lister(d) {
  const aus = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!["__tests__", "node_modules"].includes(e.name)) aus.push(...lister(p)); }
    else if (/\.(jsx|js)$/.test(e.name)) aus.push(p);
  }
  return aus;
}
/** Balises réelles, commentaires retirés : <select …> et un `type="date|datetime-local|time|month"` porté par un <input> ou un
 *  <GeduldigesFeld> (qui le rend tel quel). Un champ de la maison qui reçoit `type` (ZeitFeld, MonatFeld) peint son calque. */
export function nativeFelder(quelle) {
  const src = quelle.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  const n = { select: 0, date: 0, "datetime-local": 0, time: 0, month: 0 };
  n.select = (src.match(/<select(?=[\s>])/g) || []).length;
  for (const m of src.matchAll(/<(?:input|GeduldigesFeld)\b[^>]*?\btype=\{?"(date|datetime-local|time|month)"/g)) n[m[1]]++;
  return n;
}

describe("N2 · aucun champ natif hors des champs de la maison", () => {
  const gefunden = {};
  for (const f of lister(SRC)) {
    const rel = path.relative(SRC, f).split(path.sep).join("/");
    if (HAUS.has(rel) || rel.includes("JosanWahl")) continue;
    const n = nativeFelder(fs.readFileSync(f, "utf8"));
    const da = Object.fromEntries(Object.entries(n).filter(([, v]) => v));
    if (Object.keys(da).length) gefunden[rel] = da;
  }
  it("chaque champ natif restant est une exception nommée, sans en avoir plus", () => {
    for (const [rel, n] of Object.entries(gefunden)) {
      const a = AUSNAHMEN[rel];
      expect(a, `${rel} : champ natif ${JSON.stringify(n)} sans exception nommée — DatumFeld, ZeitFeld, MonatFeld, DatumZeitFeld ou JosanWahl`).toBeTruthy();
      for (const [t, k] of Object.entries(n)) expect(k, `${rel} ${t}`).toBeLessThanOrEqual(a[t] || 0);
    }
  });
  it("le plafond ne se relève jamais", () => {
    const total = Object.values(gefunden).reduce((s, n) => s + Object.values(n).reduce((a, b) => a + b, 0), 0);
    expect(total).toBeLessThanOrEqual(PLAFOND);
    expect(Object.values(AUSNAHMEN).reduce((s, n) => s + Object.values(n).reduce((a, b) => a + b, 0), 0)).toBe(PLAFOND);
  });
  it("chaque exception nommée est encore là (sinon : la retirer et baisser le plafond)", () => {
    for (const [rel, a] of Object.entries(AUSNAHMEN)) expect(gefunden[rel], rel).toEqual(a);
  });
  it("le détecteur voit ce qu'il doit voir (mutants)", () => {
    expect(nativeFelder('<input className="inp" type="month" value={m} />').month).toBe(1);
    expect(nativeFelder('<select className="inp">').select).toBe(1);
    expect(nativeFelder('<input\n  className="x" type="time" />').time).toBe(1);
    expect(nativeFelder('<ZeitFeld className="inp" type="time" />').time).toBe(0);
    expect(nativeFelder('// <select> natif\n  {/* <input type="date"> */}').select + nativeFelder('{/* x\n <select> y */}').select).toBe(0);
  });
});
