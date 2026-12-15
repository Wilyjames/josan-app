// ============================================================
//  REPRISE (15.12.2026) — hotfix:lager_zuordnen_1215 : LES ARTICLES LES PLUS PROCHES D'ABORD.
//  Fiche : docs/schalter/hotfix-lager-zuordnen-1215.md.
//
//  « Zuordnen » ouvre une petite liste d'articles du Lager. Elle commence par les candidats que le rattachement a déjà
//  trouvés (« passt zu mehreren » : FA Normal, FA Magnet…), puis par la ressemblance d'orthographe : la distance
//  d'édition entre les CLÉS de comparaison (`materialSchluessel` : casse, umlauts, « Sh2 » = « SH 2 », pluriel), puis
//  un mot commun. Le champ de recherche filtre sur le nom plié de l'article. On ne devine rien : la liste propose, la
//  Leitung choisit et confirme.
//  Pur : aucun React, aucun magasin ; ne lève jamais.
// ============================================================
import { materialSchluessel, materialBasis } from "./materialName.js";

const plie = (s) => String(s == null ? "" : s).toLowerCase()
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
  .replace(/[^a-z0-9]+/g, " ").trim();
const kompakt = (s) => s.replace(/ /g, "");
const schluessel = (n) => materialSchluessel(materialBasis(n).basis) || materialSchluessel(n);

/** Distance d'édition (Levenshtein), bornée aux noms courts du Lager. */
export function abstand(a, b) {
  const x = String(a || ""), y = String(b || "");
  if (x === y) return 0;
  if (!x.length) return y.length;
  if (!y.length) return x.length;
  let vor = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const jetzt = [i];
    for (let j = 1; j <= y.length; j++) {
      jetzt[j] = Math.min(vor[j] + 1, jetzt[j - 1] + 1, vor[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
    vor = jetzt;
  }
  return vor[y.length];
}

/** Ressemblance de deux noms entre 0 et 1 (1 = même clé). */
export function aehnlichkeit(planName, artikelName) {
  try {
    const a = kompakt(schluessel(planName)), b = kompakt(schluessel(artikelName));
    if (!a || !b) return 0;
    if (a === b) return 1;
    let s = 1 - abstand(a, b) / Math.max(a.length, b.length);
    if (b.startsWith(a) || a.startsWith(b)) s = Math.max(s, 0.75);
    else if (b.includes(a) || a.includes(b)) s = Math.max(s, 0.6);
    const pa = schluessel(planName).split(" ").filter(Boolean), pb = schluessel(artikelName).split(" ").filter(Boolean);
    const wa = new Set(pa.filter((w) => w.length >= 2));
    if (pb.some((w) => w.length >= 2 && wa.has(w))) s = Math.max(s, 0.5);
    // Le nom du plan contre chaque suite de mots de l'article de même longueur (« GMS-R » contre « … GSM R … ») :
    // une faute dans une partie du nom, pas dans tout le nom.
    for (let i = 0; pa.length && i + pa.length <= pb.length; i++) {
      const f = pb.slice(i, i + pa.length).join("");
      s = Math.max(s, 0.9 * (1 - abstand(a, f) / Math.max(a.length, f.length)));
    }
    return Math.round(s * 1000) / 1000;
  } catch { return 0; }
}

/**
 *  `zuordnungVorschlaege(planNamen, inventar, { kandidaten, suche, max })` → les articles, les plus proches en tête :
 *  [{ artikel, id, name, einheit, wert, kandidat }]. `kandidaten` : les noms d'articles entre lesquels le rattachement
 *  hésite (ils viennent d'abord). `suche` : filtre sur le nom de l'article (tous les mots). `max` : longueur de la liste.
 */
export function zuordnungVorschlaege(planNamen, inventar, { kandidaten = [], suche = "", max = 8 } = {}) {
  try {
    const namen = (Array.isArray(planNamen) ? planNamen : [planNamen]).filter(Boolean);
    const kand = new Set((kandidaten || []).map(plie));
    const woerter = plie(suche).split(" ").filter(Boolean);
    const zeilen = [];
    for (const a of Array.isArray(inventar) ? inventar : []) {
      if (!a || !a.id || !String(a.name || "").trim()) continue;
      const n = plie(a.name);
      if (woerter.length && !woerter.every((w) => n.includes(w) || kompakt(n).includes(w))) continue;
      const wert = namen.reduce((m, p) => Math.max(m, aehnlichkeit(p, a.name)), 0);
      zeilen.push({ artikel: a, id: a.id, name: String(a.name).trim(), einheit: String(a.einheit || "").trim(), wert, kandidat: kand.has(n) });
    }
    zeilen.sort((x, y) => (y.kandidat - x.kandidat) || (y.wert - x.wert) || x.name.localeCompare(y.name) || String(x.id).localeCompare(String(y.id)));
    return zeilen.slice(0, Math.max(1, Number(max) || 8));
  } catch { return []; }
}
