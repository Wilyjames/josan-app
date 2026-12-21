// DISSECTION-2 · assemble les lots (d2-lots/*.json) en D2.json, registre-lecture.json
// et perimetre-d2.txt. Usage : node docs/ablaeufe-1216/dissection/d2-zusammenfuehren.mjs
// Contrôle de lecture : node scripts/lecture/registre-pruefen.mjs docs/ablaeufe-1216/dissection/registre-lecture.json $(cat docs/ablaeufe-1216/dissection/perimetre-d2.txt)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fichiersLecture } from "../../../tests/ablaeufe-1216/d2-appels.mjs";
import { LOTS } from "./d2-lot-pruefen.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(HIER, "../../..");
const REIHE = Object.keys(LOTS);
const lots = readdirSync(path.join(HIER, "d2-lots")).filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(path.join(HIER, "d2-lots", f), "utf8")))
  .sort((a, b) => REIHE.indexOf(a.lot) - REIHE.indexOf(b.lot));

const gestes = [], ablaeufe = [], techniques = [], lectures = [], doutes = [], bugs = [];
const G = new Map(), T = new Map(), A = new Set();
const AUTO = { regler_ohne_wirkung: [], schutz: [], stufen_befunde: [] };
const uniq = (a) => [...new Set(a)];
for (const l of lots) {
  for (const g of [...(l.gestes || []), ...(l.gestes_hors_extracteur || []), ...(l.gestes_sans_ligne_extracteur || []), ...(l.ausloeser_fremd || [])]) {   // D2bis : les gestes hors extracteur rejoignent les gestes
    const alt = G.get(g.id);
    if (alt) {
      doutes.push(`id ${g.id} rendu par ${alt.lot} et ${l.lot} — fusionné`);
      alt.appels = uniq([...alt.appels, ...g.appels]); alt.autres_lieux = uniq([...(alt.autres_lieux || []), ...(g.autres_lieux || [])]);
      alt.suivants = uniq([...(alt.suivants || []), ...(g.suivants || [])]); alt.signaux = [...(alt.signaux || []), ...(g.signaux || [])];
      alt.peutAussi = uniq([...(alt.peutAussi || []), ...(g.peutAussi || [])]).filter((p) => p !== alt.profil);
      if (g.doutes) alt.doutes = [alt.doutes, `[${l.lot}] ${g.doutes}`].filter(Boolean).join(" · ");
      continue;
    }
    const n = { ...g, lot: l.lot }; G.set(g.id, n); gestes.push(n);
  }
  for (const t of l.techniques || []) {
    const alt = T.get(t.id) || (G.has(t.id) ? null : undefined);
    if (alt) { alt.appels = uniq([...alt.appels, ...t.appels]); continue; }
    const id = G.has(t.id) ? `${t.id}.tech` : t.id;
    const n = { ...t, id, lot: l.lot }; T.set(id, n); techniques.push(n);
  }
  for (const x of l.lectures || []) lectures.push({ ...x, lot: l.lot });
  for (const a of l.ablaeufe || []) { let id = a.id; let k = 2; while (A.has(id)) id = `${a.id}.${k++}`; A.add(id); ablaeufe.push({ ...a, id, lot: l.lot }); }
  for (const d of l.doutes || []) doutes.push(`[${l.lot}] ${d}`);
  for (const k of ["regler_ohne_wirkung", "schutz", "stufen_befunde"]) for (const x of l[k] || []) AUTO[k].push(typeof x === "string" ? { lot: l.lot, text: x } : { ...x, lot: l.lot });
  for (const b of l.bugs || []) bugs.push({ lot: l.lot, text: typeof b === "string" ? b : [b.was, b.ou].filter(Boolean).join(" — ") || JSON.stringify(b) });
}
// corrections de la coordination (d2-korrekturen.json), relues dans le code
const KORR = JSON.parse(readFileSync(path.join(HIER, "d2-korrekturen.json"), "utf8"));
for (const [id, k] of Object.entries(KORR.gestes || {})) { const g = G.get(id); if (!g) { doutes.push(`[korrektur] ${id} inconnu`); continue; } Object.assign(g, k); doutes.push(`[korrektur] ${id} : ${Object.keys(k).join(", ")} corrigé(s)`); }
// suivants et pas vers des gestes inexistants : retirés et signalés
for (const g of gestes) {
  const faux = (g.suivants || []).filter((s) => !G.has(s));
  if (faux.length) { doutes.push(`[assemblage] ${g.id} : suivant(s) inconnu(s) ${faux.join(", ")} — retirés (geste d'un autre périmètre ou nom non rendu)`); g.suivants = g.suivants.filter((s) => G.has(s)); }
}
for (const a of ablaeufe) {
  const vor = a.schritte.length;
  a.schritte = a.schritte.filter((s) => G.has(s.geste)).map((s) => ({ ...s, teile: (s.teile || []).map((t) => [].concat(t).filter((x) => G.has(x))).filter((t) => t.length) }));
  for (const s of a.schritte) if (!s.teile.length) delete s.teile;
  if (a.schritte.length < vor) doutes.push(`[assemblage] ${a.id} : ${vor - a.schritte.length} pas vers un geste inconnu retiré(s)`);
  a.weiter = (a.weiter || []).filter((w) => A.has(w));
}
for (let i = ablaeufe.length - 1; i >= 0; i--) if (!ablaeufe[i].schritte.length) { doutes.push(`[assemblage] ${ablaeufe[i].id} vide après contrôle — retiré`); ablaeufe.splice(i, 1); }
// rattachements de la coordination (d2-korrekturen.json « rattachements ») : un geste orphelin devient un pas d'un Ablauf existant
for (const r of KORR.rattachements || []) {
  const a = ablaeufe.find((x) => x.id === r.ablauf); const g = G.get(r.geste);
  if (!a || !g) { doutes.push(`[korrektur] rattachement ${r.geste} → ${r.ablauf} impossible (inconnu)`); continue; }
  if (!a.schritte.some((s) => s.geste === r.geste)) a.schritte.push({ geste: g.id, profil: g.profil, ecran: g.ecran });
  doutes.push(`[korrektur] ${r.geste} rattaché à ${r.ablauf} : ${r.grund}`);
}
// tout geste dans au moins un Ablauf
const imAblauf = new Set(ablaeufe.flatMap((a) => a.schritte.flatMap((s) => [s.geste, ...(s.teile || []).flat()])));
for (const g of gestes) if (!imAblauf.has(g.id)) {
  ablaeufe.push({ id: `D2.${g.id}`, titre_de: g.titre_de, schritte: [{ geste: g.id, profil: g.profil, ecran: g.ecran }], weiter: [], lot: g.lot });
  doutes.push(`[assemblage] ${g.id} n'était dans aucun Ablauf — Ablauf d'un pas créé`);
}
// le profil d'un pas est celui du geste (règle : le droit fait le profil)
for (const a of ablaeufe) for (const s of a.schritte) if (G.get(s.geste).profil !== s.profil) { doutes.push(`[assemblage] ${a.id} : pas ${s.geste} annoncé ${s.profil}, le geste est ${G.get(s.geste).profil} — profil du geste retenu`); s.profil = G.get(s.geste).profil; }
// un Ablauf à profils mêlés est coupé : chaque segment de même profil devient un Ablauf relié par weiter
const coupes = [];
for (const a of ablaeufe) {
  const seg = []; for (const s of a.schritte) { const d = seg[seg.length - 1]; if (d && d[0].profil === s.profil) d.push(s); else seg.push([s]); }
  if (seg.length === 1) { coupes.push(a); continue; }
  doutes.push(`[assemblage] ${a.id} mêlait ${uniq(seg.map((x) => x[0].profil)).join(", ")} — coupé en ${seg.length}`);
  seg.forEach((s, i) => coupes.push({ ...a, id: i ? `${a.id}.${i + 1}` : a.id, titre_de: i ? `${a.titre_de} (${s[0].profil})` : a.titre_de, schritte: s, weiter: i < seg.length - 1 ? [`${a.id}.${i + 2}`] : a.weiter }));
}
const decompte = {}; for (const g of gestes) decompte[g.profil] = (decompte[g.profil] || 0) + 1;
const decompteAbl = {}; for (const a of coupes) decompteAbl[a.schritte[0].profil] = (decompteAbl[a.schritte[0].profil] || 0) + 1;
const D2 = {
  meta: {
    dissection: "D2", stand: "2026-12-16",
    perimetre: "src/modules/tagesbericht, projektierung, projekte, ln, anschlaege, bautagebuch, dokumentation, notation (hors tests ; paie exclue : src/modules/dokumentation/buecher/lohn.js non ouvert)",
    regle_profil: "profil = le profil métier le plus spécifique de la liste standard du droit (roles.js SCHREIB_BEREICHE / garde locale / droit serveur) ; master et chefin en peutAussi sauf s'ils sont seuls (→ chefin).",
    regle_ablauf: "un Ablauf ne contient que les pas d'UN profil ; quand le profil change, l'Ablauf suivant est cité dans weiter.",
    extracteur: "tests/ablaeufe-1216/d2-appels.mjs (banc tests/ablaeufe-1216/d2-banc.test.mjs)",
    lots: lots.map((l) => l.lot),
    paie: "hors dissection (lohn* non lus) ; ABL garde les titres existants",
    n_gestes: gestes.length, n_ablaeufe: coupes.length, n_techniques: techniques.length, n_lectures: lectures.length,
    decompte_profils: decompte, decompte_ablaeufe_profils: decompteAbl,
  },
  gestes, ablaeufe: coupes, techniques, lectures, doutes, bugs,
  ...AUTO,
};
const kl = {}; for (const g of gestes) { const k = (g.auto && g.auto.klasse) || "?"; kl[k] = (kl[k] || 0) + 1; }
D2.meta.decompte_klassen = kl;
D2.meta.n_trous = coupes.reduce((s, a) => s + (a.trous || []).length, 0);
D2.meta.n_regler_ohne_wirkung = AUTO.regler_ohne_wirkung.length;
writeFileSync(path.join(HIER, "D2.json"), JSON.stringify(D2, null, 1) + "\n");
// registre de lecture
const fichiers = {};
for (const l of lots) for (const [f, e] of Object.entries(l.fichiers || {})) {
  const z = fichiers[f] || (fichiers[f] = { lignes: e.lignes, tranches: [] }); z.tranches.push(...e.tranches.map((t) => [t[0], t[1], t[2]]));
}
for (const z of Object.values(fichiers)) z.tranches.sort((a, b) => a[0] - b[0]);
const perimetre = fichiersLecture(RACINE);
writeFileSync(path.join(HIER, "registre-lecture.json"), JSON.stringify({
  perimetre: "DISSECTION-2 — voir perimetre-d2.txt (fichiers non-tests des 8 modules ; paie exclue : src/modules/dokumentation/buecher/lohn.js — exclue (paie), non ouverte)",
  fichiers: Object.fromEntries(Object.keys(fichiers).sort().map((k) => [k, fichiers[k]])),
}, null, 1) + "\n");
writeFileSync(path.join(HIER, "perimetre-d2.txt"), perimetre.join("\n") + "\n");
console.log(`D2 : ${lots.length} lots ; ${gestes.length} gestes, ${coupes.length} Abläufe, ${techniques.length} techniques, ${lectures.length} lectures ; registre ${Object.keys(fichiers).length}/${perimetre.length} fichiers`);
console.log(JSON.stringify(decompte));
