// DISSECTION-2 · contrôle d'un lot (outil des agents de lecture, docs-only).
// Usage : node docs/ablaeufe-1216/dissection/d2-lot-pruefen.mjs <lot>
// Vérifie d2-lots/<lot>.json : ① lecture intégrale des fichiers du lot (tranches
// sans trou, constat réel, nombre de lignes exact) ; ② chaque ligne d'appel de
// l'extracteur canonique (tests/ablaeufe-1216/d2-appels.mjs) tombant dans le lot
// est citée dans gestes[].appels, techniques[].appels ou lectures[].appels ;
// ③ forme des gestes et des Abläufe.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { appels } from "../../../tests/ablaeufe-1216/d2-appels.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(HIER, "../../..");
export const LOTS = JSON.parse(readFileSync(path.join(HIER, "d2-lots.json"), "utf8"));
export const PROFILE = new Set(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm", "mitarbeiter"]);
export const lignesDe = (f) => { const s = readFileSync(path.join(RACINE, f), "utf8"); return s.split("\n").length - (s.endsWith("\n") ? 1 : 0); };
export function citees(j) {
  const s = new Set();
  for (const k of ["gestes", "techniques", "lectures"]) for (const e of j[k] || []) for (const a of e.appels || []) s.add(a);
  return s;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const lot = process.argv[2];
  if (!LOTS[lot]) { console.error("lot inconnu :", Object.keys(LOTS).join(" ")); process.exit(2); }
  const F = new Set(LOTS[lot].fichiers);
  const p = path.join(HIER, "d2-lots", `${lot}.json`);
  const j = existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : {};
  const fautes = [];
  // ① lecture
  for (const f of F) {
    const e = (j.fichiers || {})[f]; const n = lignesDe(f);
    if (!e) { fautes.push(`LECTURE ${f} : absent (${n} lignes)`); continue; }
    if (e.lignes !== n) fautes.push(`LECTURE ${f} : lignes ${e.lignes} ≠ ${n}`);
    let att = 1;
    for (const [d, fin, c] of [...(e.tranches || [])].sort((a, b) => a[0] - b[0])) {
      if (d > att) fautes.push(`LECTURE ${f} : ${att}-${d - 1} sautées`);
      if (!c || String(c).trim().length < 12 || /^(ok|rien|idem|r\.a\.s\.?|-)$/i.test(String(c).trim())) fautes.push(`LECTURE ${f} : tranche ${d}-${fin} sans constat réel`);
      att = Math.max(att, fin + 1);
    }
    if (att <= n) fautes.push(`LECTURE ${f} : ${att}-${n} sautées`);
  }
  for (const f of Object.keys(j.fichiers || {})) if (!F.has(f)) fautes.push(`LECTURE ${f} : hors du lot`);
  // ② couverture
  const inv = appels(RACINE).filter((x) => F.has(x.ref.replace(/:\d+$/, "")));
  const vivants = new Set(inv.map((x) => x.ref));
  const da = citees(j);
  for (const x of inv) if (!da.has(x.ref)) fautes.push(`FEHLT ${x.ref} ${x.appels.join(" ")}`);
  for (const r of da) if (!vivants.has(r)) fautes.push(`MORT ${r} : cité mais pas une ligne de l'extracteur (mauvais numéro ? autre lot ?)`);
  // ③ forme
  const ids = new Set();
  for (const g of j.gestes || []) {
    if (!g.id || ids.has(g.id)) fautes.push(`FORME id manquant/double ${g.id}`); ids.add(g.id);
    for (const k of ["titre_de", "appels", "ecrit", "ecran", "declencheur", "profil", "droit", "fichier_ligne"]) if (g[k] == null || g[k] === "" || (Array.isArray(g[k]) && !g[k].length)) fautes.push(`FORME ${g.id} : ${k} manquant`);
    if (!PROFILE.has(g.profil)) fautes.push(`FORME ${g.id} : profil ${g.profil}`);
    for (const q of g.peutAussi || []) if (!PROFILE.has(q)) fautes.push(`FORME ${g.id} : peutAussi ${q}`);
    if (!/:\d+/.test(g.droit || "")) fautes.push(`FORME ${g.id} : droit sans fichier:ligne`);
    if (!/:\d+$/.test(g.fichier_ligne || "")) fautes.push(`FORME ${g.id} : fichier_ligne`);
  }
  for (const t of j.techniques || []) { if (!t.id || ids.has(t.id)) fautes.push(`FORME technique id ${t.id}`); if (!t.raison) fautes.push(`FORME technique ${t.id} sans raison`); }
  for (const t of j.lectures || []) if (!t.raison) fautes.push(`FORME lecture sans raison`);
  for (const a of j.ablaeufe || []) {
    const pr = new Set((a.schritte || []).map((s) => s.profil));
    if (!a.id || !a.titre_de || !(a.schritte || []).length) fautes.push(`FORME Ablauf ${a.id} incomplet`);
    if (pr.size > 1) fautes.push(`FORME Ablauf ${a.id} mélange ${[...pr]}`);
    for (const s of a.schritte || []) { if (!PROFILE.has(s.profil)) fautes.push(`FORME ${a.id} profil ${s.profil}`); if (!ids.has(s.geste)) console.log(`NOTE ${a.id} : geste ${s.geste} hors lot (vérifié à l'assemblage)`); }
  }
  const nl = [...F].reduce((s, f) => s + lignesDe(f), 0);
  console.log(`${lot} : ${F.size} fichiers, ${nl} lignes ; ${inv.length} lignes d'appel ; ${(j.gestes || []).length} gestes, ${(j.techniques || []).length} techniques, ${(j.lectures || []).length} lectures, ${(j.ablaeufe || []).length} Abläufe ; ${fautes.length} faute(s)`);
  fautes.slice(0, 150).forEach((x) => console.log(x));
  if (!fautes.length) console.log("LOT CONFORME");
  process.exit(fautes.length ? 1 : 0);
}
