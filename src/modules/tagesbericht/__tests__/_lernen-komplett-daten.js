// M10 (04.12) lot T10 « Apprendre complet » — les DONNÉES des bancs : l'extrait prod du 28.11 (ids, noms, titres, fonctions des 48
// modèles ; src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json) + des délais, des noms de fonctions et une mesure
// INVENTÉS, déterministes. Aucun nom de personne, aucune donnée de paie. Sans React : lu aussi par le banc pglite.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json"), "utf8"));

/** Les fonctions de l'extrait (ids de la prod), noms génériques (« Funktion <id> ») : aucun libellé réel requis. */
export const PF = Object.freeze([...new Set(PROD.ablaeufe.flatMap((a) => a.schritte.map((s) => s.funktion_id)))].sort()
  .map((id) => Object.freeze({ id, name: `Funktion ${id}` })));
/** Les 48 modèles de l'extrait, avec un délai déterministe (1 à 3 jours ouvrés). */
export const PM = Object.freeze(PROD.ablaeufe.map((a, i) => Object.freeze({ id: a.id, name: a.name, version: 1 + (i % 3),
  schritte: a.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: 1 + ((i + s.nr) % 3) })) })));

/** Une mesure inventée sur l'extrait : toutes les étapes (au plus 50, l'ordre du serveur : n décroissant), n de 2 à 12. */
function mess() {
  const alle = [];
  PM.forEach((m, i) => m.schritte.forEach((s) => {
    const n = 2 + ((i * 7 + s.nr * 3) % 11);
    const median = (i + s.nr * 2) % 6;
    const mf = n - ((i + s.nr) % 2);
    alle.push({ ablauf_id: m.id, nr: s.nr, funktion_id: s.funktion_id, n, median_wt: median, mittel_wt: median, mit_frist: mf, im_soll: Math.max(0, mf - ((i * 5 + s.nr) % (mf + 1))) });
  }));
  alle.sort((a, b) => b.n - a.n || a.ablauf_id.localeCompare(b.ablauf_id) || a.nr - b.nr);
  const fn = PF.map((f, k) => ({ funktion_id: f.id, n: 10 + k, median_wt: k % 5, mittel_wt: k % 5, mit_frist: 10 + k, im_soll: 5 + (k % 4), offen: 3 + (k % 7), ueberfaellig: k % 4 }));
  const engpaesse = [...fn].filter((f) => f.ueberfaellig > 0 || f.median_wt > 0).sort((a, b) => b.ueberfaellig - a.ueberfaellig || b.median_wt - a.median_wt || a.funktion_id.localeCompare(b.funktion_id))
    .slice(0, 3).map((f) => ({ funktion_id: f.funktion_id, ueberfaellig: f.ueberfaellig, median_wt: f.median_wt }));
  return { tage: 30, von: "2026-11-04", bis: "2026-12-03", gekappt: false, gesamt: { n: 400, median_wt: 2, mit_frist: 380, im_soll: 250 },
    schritte: alle.slice(0, 50), funktionen: fn, engpaesse, auto_geschlossen: 3, auto_gruende: { fakt_da: 3 }, auto_vorschlaege: 1 };
}
export const PMESS = Object.freeze(mess());
/** Des dossiers en cours (forme de laufend : kette.id « funktion_folge:<ablauf>:… », lage) sur l'extrait. */
export const PLAUFEND = Object.freeze(PM.slice(0, 30).map((m, i) => ({ kette: { id: `funktion_folge:${m.id}:v${i}`, abgebrochen: null },
  lage: m.schritte.map((s, j) => ({ nr: s.nr, funktion_id: s.funktion_id, stand: j < i % m.schritte.length ? "erledigt" : "offen" })) })));

/** Une mesure « tout en retard » sur l'extrait : chaque fonction a des étapes en retard ; Engpässe donnés ; médiane = délai + `plus`
 *  (0 : aucun délai à allonger — le porteur, puis la Vertretung). Les 50 étapes du serveur : celles des goulots d'abord (n = 9),
 *  puis les autres (n = 6). */
export function messungAlle({ engpaesse = ["einsatzleitung", "qm", "verwaltung"], plus = 0 } = {}) {
  const alle = [];
  for (const m of PM) for (const s of m.schritte) {
    const n = engpaesse.includes(s.funktion_id) ? 9 : 6;
    alle.push({ ablauf_id: m.id, nr: s.nr, funktion_id: s.funktion_id, n, median_wt: s.frist_werktage + plus, mittel_wt: s.frist_werktage + plus, mit_frist: n, im_soll: 2 });
  }
  alle.sort((a, b) => b.n - a.n || a.ablauf_id.localeCompare(b.ablauf_id) || a.nr - b.nr);
  return { tage: 30, von: "2026-11-04", bis: "2026-12-03", gekappt: false, gesamt: { n: 900, median_wt: 2, mit_frist: 900, im_soll: 300 },
    schritte: alle.slice(0, 50), funktionen: PF.map((f) => ({ funktion_id: f.id, n: 20, median_wt: 2, mittel_wt: 2, mit_frist: 20, im_soll: 8, offen: 6, ueberfaellig: 3 })),
    engpaesse: engpaesse.map((f, i) => ({ funktion_id: f, ueberfaellig: 9 - i, median_wt: 3 })), auto_geschlossen: 0, auto_gruende: {}, auto_vorschlaege: 0 };
}
