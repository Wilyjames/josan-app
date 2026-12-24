// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LES ABLÄUFE D'AUJOURD'HUI (catalogue 1217 : 700, ou 705 avec fix:planspiel_katalog_d1_1222 ; le nombre vient toujours du catalogue),
//  rangés par métier. PUR. Rien n'est recopié : lesen/katalog1217.js est la source. Les 53 anciens modèles restent la CORRESPONDANCE :
//  ils portent Frist, fin et niveau quand l'Ablauf d'aujourd'hui reprend l'un d'eux (lib/zwilling/entsprechung1216.gen.json).
//  Lohn : le nom seul, jamais un pas.
// ============================================================
import E from "../../../../../lib/zwilling/entsprechung1216.gen.json";
import { id1217, katalog1217Angereichert } from "../../../lesen/katalog1217.js";
import { DOMAENE_NAME } from "../../../lesen/pupitre.js";
import { TRAEGER_TEXT } from "../../../lesen/innen/ablauf.js";
import { modellId } from "../../../../../lib/zwilling/motorId1217.js";
import { werMacht, werMachtText } from "../../../lesen/werMacht1223.js";

export const BEREICHE = Object.freeze(["plan", "terrain", "res", "ln", "projekte", "verw", "komm", "geld", "notation", "netz", "lohn"]);
const norm = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9äöüß]/g, "");

/** Étape d'un ancien modèle → l'Ablauf d'aujourd'hui qui la reprend, seulement s'il n'y en a qu'un. */
const vonFrueher = () => new Map(E.zeilen.filter((z) => Array.isArray(z.nach)).map((z) => [z.alt, [...new Set(z.nach.map((n) => id1217(n.ablauf)).filter(Boolean))]]).filter((x) => x[1].length === 1).map(([k, l]) => [k, l[0]]));

let CACHE = null;
/** → { ablaeufe: [{ id, name, bereich, bereichName, lohn, schritte, folgt[], kommtVon[], frueher[] }], je: Map, bereiche: [{ id, name, ablaeufe }] } */
export function katalogHeute() {
  const K = katalog1217Angereichert();
  if (CACHE && CACHE.K === K) return CACHE.wert;
  const frueher = new Map();
  for (const z of E.zeilen) for (const n of Array.isArray(z.nach) ? z.nach : []) { const id = id1217(n.ablauf); if (!id) continue; if (!frueher.has(id)) frueher.set(id, new Set()); frueher.get(id).add(z.alt.split("#")[0]); }
  const kommt = new Map();
  for (const a of K.ablaeufe) for (const n of a.weiter || []) { if (!kommt.has(n)) kommt.set(n, []); kommt.get(n).push(a.id); }
  const ablaeufe = K.ablaeufe.map((a) => { const lohn = a.paie === true || a.bereich === "lohn" || a.profil === "lohn";
    return { id: a.id, name: a.name, bereich: lohn ? "lohn" : a.bereich, bereichName: DOMAENE_NAME[lohn ? "lohn" : a.bereich] || a.bereich, lohn,
      schritte: lohn ? [] : a.schritte.filter((s) => s.profil !== "lohn").map((s) => ({ nr: s.nr, titel: s.titel, funktion: s.profil, funktionName: TRAEGER_TEXT[s.profil] || s.profil, macht: (werMacht(a.id, s.gesteId, s.profil) || {}).profil || null, machtText: werMachtText(a.id, s.gesteId, s.profil), schirm: s.schirm || null })),
      folgt: a.weiter || [], kommtVon: kommt.get(a.id) || [], frueher: [...(frueher.get(a.id) || [])] }; });
  const wert = { ablaeufe, vonFrueher: vonFrueher(), vonModell: new Map(ablaeufe.map((a) => [modellId(a.id), a.id])), je: new Map(ablaeufe.map((a) => [a.id, a])), bereiche: BEREICHE.map((id) => ({ id, name: DOMAENE_NAME[id], ablaeufe: ablaeufe.filter((a) => a.bereich === id) })) };
  CACHE = { K, wert };
  return wert;
}

/** L'Ablauf d'aujourd'hui d'un Vorgang et son pas (par le titre ; sinon null, jamais deviné) ; sans reprise unique → null. */
export function heuteVon(ablauf, schritt) {
  const id = id1217(ablauf) || katalogHeute().vonFrueher.get(`${ablauf}#${schritt && schritt.nr}`) || katalogHeute().vonModell.get(ablauf) || null, a = id ? katalogHeute().je.get(id) : null;
  if (!a) return null;
  const t = norm(schritt && schritt.titel), s = t ? a.schritte.filter((x) => norm(x.titel) === t) : [];
  return { id, nr: s.length === 1 ? s[0].nr : null };
}

/** Chercher par mots dans les noms et les pas. */
export function suchen(wort, max = 30) {
  const w = String(wort || "").toLowerCase().split(/\s+/).filter(Boolean);
  if (!w.length || w.join("").length < 2) return null;
  const l = katalogHeute().ablaeufe.filter((a) => { const t = `${a.name} ${a.bereichName} ${a.schritte.map((s) => s.titel).join(" ")}`.toLowerCase(); return w.every((x) => t.includes(x)); });
  return { anzahl: l.length, liste: l.slice(0, max) };
}
