// ============================================================
//  DISSECTION-4bis · assemble les lots (d4-teile/*.json) en D4.json, D4.md,
//  registre-lecture-d4.json et perimetre-d4.txt. Docs seulement, aucun src/.
//  Usage : node docs/ablaeufe-1216/dissection/d4-rassembler.mjs [--check]
//  --check : refuse (exit 1) si un lot a des fautes ou si les fichiers générés diffèrent.
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LOSE, pruefen, dateienDes } from "./d4-teil-pruefen.mjs";
import { dateien, pausiert, inventar } from "./d4-inventar.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REL = "docs/ablaeufe-1216/dissection";
const check = process.argv.includes("--check");

const lose = Object.keys(LOSE);
const out = { meta: {}, gestes: [], ablaeufe: [], techniques: [], nonEcritures: [], doutes: [], bugs: [], manques: [],
  regler_ohne_wirkung: [], schutz: [], alt_katalog: [], zaehlung: {}, lecture: {} };
const registre = { fichiers: {} };
const fautenJeLot = {};
for (const lot of lose) {
  const { j, fautes } = pruefen(lot);
  fautenJeLot[lot] = fautes.length;
  for (const [f, e] of Object.entries(j.fichiers || {})) registre.fichiers[f] = e;
  for (const k of ["gestes", "ablaeufe", "techniques"]) for (const x of j[k] || []) {
    // Deux lots d'un même module (verwaltungA/B, statistikA/B) voient le même geste depuis l'écran et depuis le
    // repository : même id → UNE entrée, lieux et suites réunis, le premier lot garde le reste, l'écart va aux doutes.
    const da = x.id ? out[k].find((y) => y.id === x.id) : null;
    if (!da) { out[k].push({ ...x, lot }); continue; }
    const u = (a, b) => [...new Map([...(a || []), ...(b || [])].map((v) => [JSON.stringify(v), v])).values()];
    for (const f of ["appels", "ecrit", "suivants", "signaux", "peutAussi", "weiter", "weiter_extern", "trous", "alt", "schutz", "signal_aus"]) if (x[f] || da[f]) da[f] = u(da[f], x[f]);
    if (k === "ablaeufe") {
      const schon = new Set((da.schritte || []).map((s) => s.geste));
      for (const s of x.schritte || []) if (!schon.has(s.geste)) da.schritte.push(s);
      if (!da.endSignal && x.endSignal) da.endSignal = x.endSignal;
    }
    for (const f of Object.keys(x)) if (da[f] == null) da[f] = x[f];
    if (x.doutes && x.doutes !== da.doutes) da.doutes = [da.doutes, `[${lot}] ${x.doutes}`].filter(Boolean).join(" | ");
    da.lot = `${da.lot}+${lot}`;
  }
  for (const k of ["nonEcritures", "manques", "regler_ohne_wirkung", "schutz"]) for (const x of j[k] || []) out[k].push(typeof x === "object" ? { ...x, lot } : { text: x, lot });
  for (const k of ["doutes", "bugs"]) for (const x of j[k] || []) out[k].push(typeof x === "string" ? `[${lot}] ${x}` : { ...x, lot });
}

// Ancien catalogue : verdicts tranchés par le coordinateur (d4-alt.json), complétés par les `alt` des lecteurs.
const altPfad = path.join(HIER, "d4-alt.json");
const altEntscheid = existsSync(altPfad) ? JSON.parse(readFileSync(altPfad, "utf8")) : { verdikte: [] };
out.alt_katalog = altEntscheid.verdikte;
const altVonLesern = {};
for (const a of out.ablaeufe) for (const id of a.alt || []) (altVonLesern[id] = altVonLesern[id] || []).push(a.id);
out.meta.alt_von_lesern = altVonLesern;

// Décompte
const pas = out.ablaeufe.flatMap((a) => a.schritte || []);
const z = (re) => pas.filter((s) => re.test(String(s.auto || ""))).length;
const row = out.regler_ohne_wirkung.length;
const ohneWirkungPas = pas.reduce((n, s) => n + Object.values(s.ausfuehrung || {}).filter((v) => /Regler ohne Wirkung/.test(String(v))).length, 0);
const profile = {};
for (const g of out.gestes) profile[g.profil] = (profile[g.profil] || 0) + 1;
const ohneSuite = out.ablaeufe.filter((a) => !((a.weiter || []).length + (a.weiter_extern || []).length) && !a.endSignal);
out.zaehlung = {
  fichiers: dateien().length, lignes: Object.values(registre.fichiers).reduce((n, e) => n + (e.lignes || 0), 0),
  paie_exclue: pausiert().length, inventaire_grep: inventar().length,
  gestes: out.gestes.length, ablaeufe: out.ablaeufe.length, pas: pas.length,
  automatisch: z(/^automatisch$/), automatisierbar: z(/^automatisierbar$/), paie: z(/Paie|Lohn/),
  regler_ohne_wirkung_eintraege: row, regler_ohne_wirkung_stufen: ohneWirkungPas,
  ablaeufe_ohne_weiter_ohne_endsignal: ohneSuite.length,
  trous: out.ablaeufe.reduce((n, a) => n + (a.trous || []).length, 0),
  alt_ersetzt: out.alt_katalog.filter((v) => v.verdikt === "ersetzt").length,
  alt_identisch: out.alt_katalog.filter((v) => v.verdikt === "identisch").length,
  alt_veraltet: out.alt_katalog.filter((v) => v.verdikt === "veraltet").length,
  profile, fautes_par_lot: fautenJeLot,
};
out.meta = {
  dissection: "D4", stand: "2026-12-16", reprise: "DISSECTION-4bis",
  perimetre: "src/modules/{verwaltung, statistik, notifications, chat, datencenter, dateien, antraege, smart, audit, todo, verlauf, stammdaten, arbeitsunfall, anforderungen, pflichten, papierkorb, postfachDomaenen, zeitbefund, zeitMeldung, rechte, konto, mitteilungen, assistent, rueckgaengig, suche, navigation, pwa, tutorial, tutorial-integriert, demo, schale, phasec, abschluss, gemeinsam, kennzahlenSchirm, cockpitMetier} — sans tests, paie exclue et jamais ouverte",
  regle_profil: "profil = le profil métier le plus spécifique de la liste standard du droit ; master et chefin en peutAussi sauf s'ils sont seuls (→ chefin).",
  regle_ablauf: "un Ablauf = un profil ; la suite d'un autre profil va dans weiter / weiter_extern.",
  regle_auto: "pas : automatisch (cité) | automatisierbar (règle : acteur, données, seuil, visible, retour) | Entscheidung (Paie) | Lohn — à disséquer après décision de la Chefin. Niveaux 1–5 = STUFEN src/modules/zwillingRegler/etape7/stand.js:95 ; chemin d'exécution réel par niveau, sinon « Regler ohne Wirkung ».",
  consignes: [`${REL}/PROMPT-D4.md`, `${REL}/d4-consigne-lecteur.md`, `${REL}/d4-consigne-lecteur-2.md`],
  alt_von_lesern: altVonLesern,
};
out.lecture = { registre: `${REL}/registre-lecture-d4.json`, perimetre: `${REL}/perimetre-d4.txt`,
  controle: `node scripts/lecture/registre-pruefen.mjs ${REL}/registre-lecture-d4.json $(cat ${REL}/perimetre-d4.txt)` };

// D4.md
const L = [];
L.push("# DISSECTION 4 — bureau et transverses (D4, reprise 4bis, 16.12.2026)", "");
L.push("Généré par `node docs/ablaeufe-1216/dissection/d4-rassembler.mjs` à partir de `d4-teile/*.json` : ne pas modifier à la main.", "");
L.push("## Chiffres", "", "| mesure | valeur |", "|---|---|");
for (const [k, v] of Object.entries(out.zaehlung)) if (typeof v !== "object") L.push(`| ${k} | ${v} |`);
L.push("", "Gestes par profil : " + Object.entries(profile).sort((a, b) => b[1] - a[1]).map(([p, n]) => `${p} ${n}`).join(", ") + ".", "");
L.push("Preuve de lecture : `" + out.lecture.controle + "` → « LECTURE INTÉGRALE PROUVÉE ».", "");
L.push("## Abläufe par lot", "");
for (const lot of lose) {
  const as = out.ablaeufe.filter((a) => a.lot === lot);
  L.push(`### ${lot} (${dateienDes(lot).length} fichiers, ${out.gestes.filter((g) => g.lot === lot).length} gestes, ${as.length} Abläufe)`, "");
  for (const a of as) {
    const s = a.schritte || [];
    L.push(`- **${a.id}** — ${a.titre_de} · ${s[0] ? s[0].profil : "?"} · Domäne ${a.domaene || "?"} · Ereignis : ${a.ereignis ? `${a.ereignis.art} — ${a.ereignis.quoi}` : "?"}`);
    L.push(`  - Erkennung : ${a.erkennung ? (a.erkennung.heute || "keine") + (a.erkennung.brancher ? ` ; brancher : ${a.erkennung.brancher}` : "") : "?"}`);
    s.forEach((x, i) => L.push(`  - ${i + 1}. \`${x.geste}\` — ${x.auto || "?"}${x.auto_beleg ? ` (${x.auto_beleg})` : ""}${x.regel ? ` · Regel : ${x.regel.akteur}, ${x.regel.schwelle}` : ""}`));
    L.push(`  - weiter : ${[...(a.weiter || []), ...(a.weiter_extern || [])].join(" ; ") || "—"} · endSignal : ${a.endSignal || "—"} · Kette : ${a.kette || "?"}`);
    for (const t of a.trous || []) L.push(`  - TROU : ${t}`);
  }
  L.push("");
}
L.push("## Regler ohne Wirkung", "");
for (const r of out.regler_ohne_wirkung) L.push(`- ${r.ablauf || "?"} pas ${r.schritt ?? "?"} niveau ${r.stufe ?? "?"} — ${r.fall || ""} — brancher : ${r.brancher || r.text || ""}`);
L.push("", "## Plafonds « Schutz » vus dans le code", "");
for (const s of out.schutz) L.push(`- ${s.ou || ""} — ${s.plafond || ""} — ${s.quoi || s.text || ""}`);
L.push("", "## Ancien catalogue (katalog-v2-1216)", "", "| id | verdict | par | raison |", "|---|---|---|---|");
for (const v of out.alt_katalog) L.push(`| ${v.id} | ${v.verdikt} | ${(v.durch || []).join(", ")} | ${v.grund || ""} |`);
L.push("", "## Doutes", "");
for (const d of out.doutes) L.push(`- ${typeof d === "string" ? d : JSON.stringify(d)}`);
L.push("", "## Défauts vus dans le code", "");
for (const b of out.bugs) L.push(`- ${typeof b === "string" ? b : `[${b.lot}] ${b.text || b.ort || JSON.stringify(b)}`}`);
L.push("");

const dateienAus = {
  "D4.json": JSON.stringify(out, null, 1) + "\n",
  "D4.md": L.join("\n"),
  "registre-lecture-d4.json": JSON.stringify(registre, null, 1) + "\n",
  "perimetre-d4.txt": dateien().join("\n") + "\n",
};
let diff = 0;
for (const [n, s] of Object.entries(dateienAus)) {
  const p = path.join(HIER, n);
  if (check) { if (!existsSync(p) || readFileSync(p, "utf8") !== s) { console.log(`DIFF ${n}`); diff++; } }
  else writeFileSync(p, s);
}
// Contrôles d'ensemble (après fusion des lots) : un profil par Ablauf, chaque verdict de l'ancien catalogue
// cite des Abläufe D4 existants et un id de l'ancien catalogue, chaque ligne de l'inventaire grep est citée.
const ganz = [];
const abIds = new Set(out.ablaeufe.map((a) => a.id));
for (const a of out.ablaeufe) { const pr = new Set((a.schritte || []).map((s) => s.profil)); if (pr.size !== 1) ganz.push(`Ablauf ${a.id} : profils ${[...pr]}`); }
const altKat = new Set(JSON.parse(readFileSync(path.join(HIER, "../katalog-v2-1216.json"), "utf8")).ablaeufe.map((a) => a.id));
for (const v of out.alt_katalog) {
  if (!altKat.has(v.id)) ganz.push(`alt ${v.id} : inconnu de l'ancien catalogue`);
  if (!/^(ersetzt|identisch|veraltet|ausserhalb_D4)$/.test(v.verdikt)) ganz.push(`alt ${v.id} : verdict ${v.verdikt}`);
  for (const d of v.durch || []) if (!abIds.has(d)) ganz.push(`alt ${v.id} : Ablauf D4 inconnu ${d}`);
}
for (const id of Object.keys(altVonLesern)) if (!out.alt_katalog.find((v) => v.id === id)) ganz.push(`alt ${id} : noté par un lecteur, sans verdict`);
const orte = new Set();
for (const g of out.gestes) { for (const a of g.appels || []) orte.add(a); for (const x of g.signaux || []) if (x && x.ou) orte.add(x.ou); }
for (const t of [...out.techniques, ...out.nonEcritures]) for (const a of t.appels || []) orte.add(a);
for (const x of inventar()) if (!orte.has(x.ort)) ganz.push(`FEHLT ${x.ort}`);
for (const x of ganz.slice(0, 50)) console.log("ENSEMBLE", x);
const fautesTot = Object.values(fautenJeLot).reduce((a, b) => a + b, 0) + ganz.length;
console.log(JSON.stringify({ ...out.zaehlung, profile: undefined, fautes_par_lot: undefined, fautes: fautesTot }));
if (check && (diff || fautesTot)) process.exit(1);
