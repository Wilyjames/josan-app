#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · M2.p-gf-l · du relevé brut de gf-l-sonde.mjs vers (a) un JSON COURT à committer
//  (docs/PROFILS-1111/mesures/gf-l-*.json : médiane [min–max], sans URL entière, sans nom) et
//  (b) un tableau Markdown par écran.
//    node scripts/profils-1111/gf-l-tableau.mjs --in a.json[,b.json] --json <court.json> [--md <tableau.md>] [--apres c.json[,d.json]]
// ============================================================
import fs from "node:fs";
import path from "node:path";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const lies = (l) => String(l || "").split(",").filter(Boolean).map((f) => JSON.parse(fs.readFileSync(f, "utf8")));
const ohneNamen = (s) => String(s).replace(/foto:[^,)\s\]]+/g, "foto:…").replace(/@[a-z0-9.-]+/gi, "@…").slice(0, 110);
const k = (d) => (d == null ? null : d.min === d.max ? d.med : [d.med, d.min, d.max]);   // médiane, ou [médiane, min, max]

function kurz(b) {
  if (!b || b.fehlt) return { absent: true };
  const o = { pret: k(b.pret), calme: k(b.calme), commits: k(b.commits), req: k(b.req_n), octets: k(b.req_octets), doublons: k(b.req_doublons), erreurs: b.req_erreurs && b.req_erreurs.max ? k(b.req_erreurs) : undefined,
    lt_n: k(b.lt_n), lt_somme: k(b.lt_somme), lt_max: k(b.lt_max), chunks: k(b.chunks_n), chunks_gz: k(b.chunks_gz), noeuds: k(b.dom_noeuds), max_enfants: k(b.dom_max_enfants), tr: k(b.dom_tr), parent: b.dom_parent, chemin: b.chemin };
  if (b.frappe) o.frappe = { champ: b.frappe.champ, calme: k(b.frappe.calme), commits: k(b.frappe.commits), lt_somme: k(b.frappe.lt_somme), lt_max: k(b.frappe.lt_max), req: k(b.frappe.req_n) };
  o.fichiers = (b.chunks || []).filter((x) => !/^favicon/.test(x));
  o.requetes = (b.req_liste || []).map(ohneNamen);
  return o;
}
function court(roh) {
  const aus = { quand: roh.quand, tete: roh.tete, commande: roh.commande, passages: roh.passages, cpu_390: roh.cpu_390, mitarbeiter: roh.mitarbeiter, silence_ms: roh.silence_ms, unite: "ms, octets ; valeur = médiane, ou [médiane, min, max]", mesures: {} };
  for (const [wer, m] of Object.entries(roh.mesures)) aus.mesures[wer] = { etranger: m.etranger, etranger_urls: m.etranger_urls, demarrage: { ...kurz(m.boot), masque: k(m.boot.maske), chunks_brut: k(m.boot.chunks_brut) }, ecrans: Object.fromEntries(Object.entries(m.ecrans).map(([v, b]) => [v, kurz(b)])) };
  return aus;
}
const m1 = (x) => (x == null ? "—" : Array.isArray(x) ? `${x[0]} [${x[1]}–${x[2]}]` : String(x));
const m0 = (x) => (x == null ? "—" : Array.isArray(x) ? String(x[0]) : String(x));
const ko = (x) => { const v = Array.isArray(x) ? x[0] : x; return v == null ? "—" : v >= 1e6 ? (v / 1e6).toFixed(1) + " Mo" : v >= 1024 ? Math.round(v / 1024) + " ko" : v + " o"; };

const vor = lies(arg("in")).map(court);
const zusammen = (l) => { const z = { ...l[0], mesures: {} }; for (const x of l) Object.assign(z.mesures, x.mesures); z.commande = l.map((x) => x.commande).join(" ; "); return z; };
const A = zusammen(vor);
if (arg("json")) { fs.mkdirSync(path.dirname(path.resolve(arg("json"))), { recursive: true }); fs.writeFileSync(arg("json"), JSON.stringify(A, null, 1).replace(/\[\n\s+(-?\d+),\n\s+(-?\d+),\n\s+(-?\d+)\n\s+\]/g, "[$1, $2, $3]")); }
if (arg("md")) {
  const z = [];
  for (const [wer, m] of Object.entries(A.mesures)) {
    z.push(`\n### ${wer} — tête ${A.tete}, ${A.passages} passages, ${A.mitarbeiter} Mitarbeiter${/@390/.test(wer) ? `, CPU ×${A.cpu_390}` : ""}\n`);
    const d = m.demarrage;
    z.push(`Démarrage (clic « Anmelden » → menu) : **${m1(d.pret)} ms**, calme ${m1(d.calme)} ms, ${m0(d.req)} requêtes (${ko(d.octets)}, ${m0(d.doublons)} doublons), ${m0(d.chunks)} fichiers (${ko(d.chunks_gz)} gzip, ${ko(d.chunks_brut)} brut), ${m0(d.commits)} rendus, tâches longues ${m0(d.lt_n)} (${m0(d.lt_somme)} ms, max ${m0(d.lt_max)} ms). Requêtes étrangères abandonnées : ${m.etranger}.\n`);
    z.push("| écran | prêt ms | calme ms | req (octets, doublons) | rendus | t. longues n / somme / max ms | fichiers (gzip) | nœuds / max enfants / tr | frappe : calme ms / rendus / t. longue max |");
    z.push("|---|---|---|---|---|---|---|---|---|");
    for (const [v, e] of Object.entries(m.ecrans)) {
      if (e.absent) { z.push(`| ${v} | absent du menu | | | | | | | |`); continue; }
      z.push(`| ${v} | ${m1(e.pret)} | ${m1(e.calme)} | ${m0(e.req)} (${ko(e.octets)}, ${m0(e.doublons)})${e.erreurs ? " ⚠" + m0(e.erreurs) : ""} | ${m0(e.commits)} | ${m0(e.lt_n)} / ${m0(e.lt_somme)} / ${m0(e.lt_max)} | ${e.fichiers.length} (${ko(e.fichiers.reduce((a, x) => a + Number(x.split(" ").pop()), 0))}) | ${m0(e.noeuds)} / ${m0(e.max_enfants)} / ${m0(e.tr)} | ${e.frappe ? `${m0(e.frappe.calme)} / ${m0(e.frappe.commits)} / ${m0(e.frappe.lt_max)}` : "—"} |`);
    }
  }
  fs.writeFileSync(arg("md"), z.join("\n") + "\n");
}
console.error("ok : " + Object.keys(A.mesures).join(", "));
