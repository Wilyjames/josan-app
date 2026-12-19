// ============================================================
//  KASTEN OHNE PAIE (K-WELT-OHNE-PAIE, 19.12.2026) — monde de banc ÉCRIT À LA MAIN, sans module de paie.
//  Aucun module de paie n'est ouvert, importé ni simulé d'après son contenu : `namen.json` ne contient que les NOMS
//  que les importeurs HORS paie demandent à chaque module (relevés dans le texte de ces importeurs).
//  Valeur d'un nom : CONSTANTE MAJUSCULES → [] ; sinon une fonction neutre (rend undefined). Un banc qui a besoin d'une
//  VRAIE valeur de paie ne la reçoit pas : cette partie du banc est NON PROUVÉE (voir son en-tête). Aucun montant de paie.
//  Usage : `import "./_kasten-ohne-paie/<banc>.js"` EN PREMIER dans le banc ; ce fichier appelle kastenSetzen().
// ============================================================
import { vi } from "vitest";
import NAMEN from "./namen.json" with { type: "json" };

const neutral = () => undefined;
// Valeurs écrites à la main (fonction de LISTE → liste vide, comme la règle des bouchons). Aucun montant.
// emptyBlock : forme déduite des semaines que les bancs bâtissent eux-mêmes (addr, titles[7], days[7], pers[]) — le vrai module n'est pas lu.
const STANDARD = {
  "src/modules/lohn/klaerung.js": { offeneFaelleLesen: async () => [] },
  // weekEinsaetze : UNE ligne par (bloc, jour, personne) dont `funktion` ou `gemeldet` est rempli — forme déduite des
  // semaines écrites à la main dans les bancs et des lecteurs hors paie (block, tag, name, fn). Pas la vraie fonction.
  "src/lib/woche.js": { weekEinsaetze: (w) => { const out = []; ((w && w.blocks) || []).forEach((b, bi) => { if (!b) return; (b.pers || []).forEach((r, pi) => { ((r && r.perDay) || []).forEach((z, d) => { if (z && (z.funktion || z.gemeldet)) out.push({ block: bi, tag: d, zeile: pi, name: z.gemeldet || "", fn: z.funktion || "", funktion: z.funktion || "", gemeldet: z.gemeldet || "", abgerechnet: z.abgerechnet || "", auto: z.auto || "", maId: z.maId, titel: (b.titles || [])[d] || "", addr: b.addr || "", day: (b.days || [])[d] || {} }); }); }); }); return out; },
    emptyBlock: () => ({ addr: "", titles: Array(7).fill(""), days: Array.from({ length: 7 }, () => ({})), pers: [] }) },
};
const IST_KONSTANTE = /^[A-Z][A-Z0-9_]*$/;
/** Fabrique le module-Kasten d'un module de paie : noms de l'importeur seulement ; `eigene` = valeurs écrites à la main. */
export function kastenModul(pfad, eigene = {}) {
  const e = NAMEN[pfad];
  if (!e) throw new Error(`Kasten : module inconnu (${pfad})`);
  const m = {};
  for (const n of e.noms) m[n] = IST_KONSTANTE.test(n) ? [] : neutral;
  m.default = neutral;
  const basis = { __esModule: true, ...m, ...eigene };
  // import() dynamique : un nom que seul `await import(...)` demande n'est pas dans namen.json → même règle que ci-dessus.
  return new Proxy(basis, {
    has: (t, k) => typeof k === "string" && k !== "then" ? true : k in t,
    get: (t, k) => (k in t ? t[k] : typeof k === "string" && k !== "then" ? (IST_KONSTANTE.test(k) ? [] : neutral) : undefined),
  });
}
/** Pose le Kasten sur `pfade` (chemins relatifs à la racine du dépôt) ; `eigene[pfad]` surcharge des noms. */
export function kastenSetzen(pfade, eigene = {}) {
  eigene = { ...STANDARD, ...eigene };
  for (const p of pfade) vi.doMock("/" + p, () => kastenModul(p, eigene[p] || {}));
}
export const KASTEN_PFADE = Object.keys(NAMEN);

export const KASTEN_AKTIV = true;
/** `it` qui exige le VRAI module de paie (règle de paie, forme de semaine de woche.js…) : jamais enregistré sous le Kasten →
 *  NON PROUVÉ (ni vert simulé, ni « skipped »). Sans Kasten, le banc d'origine le ferait tourner. */
export const itMitPaie = (...a) => { if (!KASTEN_AKTIV) throw new Error("itMitPaie : pas de monde réel dans ce dépôt (" + a[0] + ")"); };
export const describeMitPaie = (...a) => { if (!KASTEN_AKTIV) throw new Error("describeMitPaie : pas de monde réel (" + a[0] + ")"); };
