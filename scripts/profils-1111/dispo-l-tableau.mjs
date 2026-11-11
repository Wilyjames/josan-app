#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · Einsatzleitung / Dispo · axe L — écrit les TABLEAUX de docs/PROFILS-1111/dispo-l.md
//  depuis les relevés docs/PROFILS-1111/mesures/dispo-l-*.json (entre les deux marques TABLEAUX).
//  Une section par étiquette (avant-train30, puis apres-train-NN…) : « avant » et « après » se lisent côte à côte.
//    node scripts/profils-1111/dispo-l-tableau.mjs
// ============================================================
import fs from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "docs", "PROFILS-1111", "mesures");
const DOC = path.join(process.cwd(), "docs", "PROFILS-1111", "dispo-l.md");
const lire = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
const fichiers = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => /^dispo-l-.*\.json$/.test(f)) : [];
const f = (v) => (v && v.med != null ? `${v.med} / ${v.pire}` : "–");
const TAILLES = ["1440x900", "820x1180", "390x844"];
const etiquettes = [...new Set(fichiers.map((x) => (/^dispo-l-(?:ecrans|wochenplan|serveur|demarrage)-(.+?)(?:-\d+x\d+)?\.json$/.exec(x) || [])[1]).filter(Boolean))]
  .sort((a, b) => (a.startsWith("avant") ? -1 : b.startsWith("avant") ? 1 : a.localeCompare(b, "fr", { numeric: true })));
const L = [];
for (const et of etiquettes) {
  L.push(`## Relevé « ${et} »`, "");
  // --- démarrage ---
  const dem = TAILLES.map((t) => [t, fichiers.includes(`dispo-l-ecrans-${et}-${t}.json`) ? lire(`dispo-l-ecrans-${et}-${t}.json`) : null]).filter(([, j]) => j && j.demarrage);
  if (dem.length) {
    L.push(`Tête mesurée : \`${dem[0][1].tete}\` · ${dem[0][1].passages} passages · médiane / pire · ms sauf mention · requêtes étrangères : ${dem.reduce((a, [, j]) => a + j.etrangeres, 0)}.`, "",
      "### Démarrage et connexion", "",
      "| mesure | " + dem.map(([t, j]) => t + (j.cpu > 1 ? ` (CPU ×${j.cpu})` : "")).join(" | ") + " |", "|---|" + dem.map(() => "---:").join("|") + "|");
    const lg = (nom, fn) => L.push(`| ${nom} | ` + dem.map(([, j]) => fn(j)).join(" | ") + " |");
    lg("FROID : navigation → formulaire de connexion", (j) => f(j.demarrage.froid_formulaire_ms));
    lg("FROID : first-contentful-paint", (j) => f(j.demarrage.fcp_ms));
    lg("JS + CSS avant le formulaire, brut / gzip (Ko)", (j) => `${j.demarrage.js_demarrage.brut_ko} / ${j.demarrage.js_demarrage.gzip_ko} (${j.demarrage.js_demarrage.fichiers} fichiers)`);
    lg("connexion → menu debout", (j) => f(j.demarrage.connexion_menu_ms));
    lg("connexion → calme (dernière requête finie)", (j) => f(j.demarrage.connexion_calme_ms));
    lg("JS + CSS de plus à la connexion, brut / gzip (Ko)", (j) => `${j.demarrage.js_connexion.brut_ko} / ${j.demarrage.js_connexion.gzip_ko}`);
    lg("requêtes à la connexion (nombre)", (j) => f(j.demarrage.req_n));
    lg("poids des réponses (Ko)", (j) => f(j.demarrage.req_ko));
    lg("requêtes en double", (j) => f(j.demarrage.doublons_n));
    lg("vagues (requêtes en cascade)", (j) => f(j.demarrage.vagues));
    lg("commits React", (j) => f(j.demarrage.commits));
    lg("tâches longues : la plus longue", (j) => f(j.demarrage.lt_max));
    lg("tâches longues : somme", (j) => f(j.demarrage.lt_somme));
    lg("CHAUD : rechargement → menu (cache HTTP plein)", (j) => (j.rechargement ? f(j.rechargement.menu_ms) : "–"));
    lg("CHAUD : rechargement → calme", (j) => (j.rechargement ? f(j.rechargement.calme_ms) : "–"));
    lg("CHAUD : requêtes / Ko / doubles", (j) => (j.rechargement ? `${f(j.rechargement.req_n)} · ${f(j.rechargement.req_ko)} · ${f(j.rechargement.doublons_n)}` : "–"));
    L.push("");
    // --- écrans ---
    L.push("### Écrans (clic dans le menu → écran utilisable)", "", "froid = 1re ouverture de la session (le chunk vient du réseau) · chaud = 2e ouverture. Colonnes ms : médiane / pire.", "",
      "| écran | " + dem.map(([t]) => `${t} froid | ${t} chaud`).join(" | ") + " | req froid (n · Ko · doubles · vagues) | commits froid | tâche longue max froid (" + dem.map(([t]) => t.split("x")[0]).join(" · ") + ") | chunk brut / gzip Ko |", "|---|" + dem.map(() => "---:|---:").join("|") + "|---|---:|---|---:|");
    const J0 = dem[0][1];
    for (const nom of Object.keys(J0.ecrans).filter((n) => n.startsWith("froid:"))) {
      const ecran = nom.slice(6); const e0 = J0.ecrans[nom]; if (e0.trouve === false) continue;
      const cel = dem.map(([, j]) => { const a = j.ecrans["froid:" + ecran]; const c = j.ecrans["chaud:" + ecran]; return `${a && a.utilisable_ms ? f(a.utilisable_ms) : "–"} | ${c && c.utilisable_ms ? f(c.utilisable_ms) : "–"}`; }).join(" | ");
      L.push(`| ${ecran.replace(/\d+$/, "")} | ${cel} | ${e0.req_n.med} · ${e0.req_ko.med} · ${e0.doublons_n.med} · ${e0.vagues.med} | ${e0.commits.med} | ${dem.map(([, j]) => { const a = j.ecrans[nom]; return a && a.lt_max ? a.lt_max.pire : "–"; }).join(" · ")} | ${e0.js_brut_ko.med} / ${e0.js_gzip_ko.med} |`);
    }
    L.push("");
  }
  // --- Wochenplan ---
  const wp = TAILLES.map((t) => [t, fichiers.includes(`dispo-l-wochenplan-${et}-${t}.json`) ? lire(`dispo-l-wochenplan-${et}-${t}.json`) : null]).filter(([, j]) => j);
  if (wp.length) {
    L.push("### Wochenplan / Einsatzsteuerung, geste par geste", "", `Tête : \`${wp[0][1].tete}\` · ${wp[0][1].passages} passages · médiane / pire.`, "",
      "| geste | " + wp.map(([t]) => `${t} ms`).join(" | ") + " | commits | composants rendus | tâche longue max (" + wp.map(([t]) => t.split("x")[0]).join(" · ") + ") | req (n · Ko · doubles) |", "|---|" + wp.map(() => "---:").join("|") + "|---:|---:|---|---|");
    for (const [nom, e0] of Object.entries(wp[0][1].gestes)) {
      if (e0.trouve === false) { L.push(`| ${nom} | ` + wp.map(() => "absent").join(" | ") + " | | | | |"); continue; }
      const fr = !!e0.frappes_par_passage;
      L.push(`| ${nom}${fr ? " (par frappe : frappe → image suivante)" : ""} | ` + wp.map(([, j]) => { const e = j.gestes[nom]; return e && e.trouve !== false ? f(fr ? e.image_ms : e.utilisable_ms) : "–"; }).join(" | ") +
        ` | ${f(fr ? e0.commits_par_frappe : e0.commits)} | ${f(fr ? e0.rendus_par_frappe : e0.rendus)} | ${wp.map(([, j]) => { const e = j.gestes[nom]; return e && e.lt_max ? e.lt_max.pire : "–"; }).join(" · ")} | ${e0.req_n.med} · ${e0.req_ko.med} · ${e0.doublons_n.med} |`);
    }
    L.push("");
  }
  // --- serveur ---
  if (fichiers.includes(`dispo-l-serveur-${et}.json`)) {
    const s = lire(`dispo-l-serveur-${et}.json`);
    L.push("### Serveur derrière l'écran (PGlite du banc)", "", `Tête : \`${s.tete}\` · ${s.requetes_http} requêtes HTTP, ${s.sql_captures} requêtes SQL captées, ${s.formes} formes.`, "",
      "| lecture REST (forme) | fois | octets max | index utilisé (parcours séquentiel interdit) | reste séquentiel |", "|---|---:|---:|---|---|");
    for (const p of s.plans) L.push(`| ${p.forme.replace(/\|/g, "·")} | ${p.n} | ${p.octets_max ?? "–"} | ${(p.index || []).join(", ") || "–"} | ${p.erreur ? "erreur : " + p.erreur : (p.seq_scan_force || []).map((x) => x.table).join(", ") || "non"} |`);
    L.push("", "| RPC | appels | lecture ? | médiane ms | pire ms | octets max |", "|---|---:|---|---:|---:|---:|");
    for (const r of s.rpc) L.push(`| ${r.rpc} | ${r.appels} | ${r.lecture ? "oui (rejouée 5×)" : "écrit (ms captées)"} | ${r.med_ms} | ${r.pire_ms} | ${r.octets_max || "–"} |`);
    L.push("", `select * : ${s.select_etoile.length ? s.select_etoile.join(", ") : "aucun"} · même SQL ≥ 3 fois dans un geste : ${s.n_plus_1.length ? s.n_plus_1.map((x) => `${x.n}× (${x.geste})`).join(", ") : "aucun"}.`, "");
  }
}
const DEB = "<!-- TABLEAUX:début (écrit par scripts/profils-1111/dispo-l-tableau.mjs — ne pas éditer à la main) -->"; const FIN = "<!-- TABLEAUX:fin -->";
let doc = fs.existsSync(DOC) ? fs.readFileSync(DOC, "utf8") : `# Einsatzleitung / Dispo — axe L (lenteur mesurée)\n\n${DEB}\n${FIN}\n`;
if (!doc.includes(DEB)) doc += `\n${DEB}\n${FIN}\n`;
doc = doc.slice(0, doc.indexOf(DEB) + DEB.length) + "\n\n" + L.join("\n") + "\n" + doc.slice(doc.indexOf(FIN));
fs.writeFileSync(DOC, doc);
console.log(`${path.relative(process.cwd(), DOC)} : ${etiquettes.length} relevé(s), ${L.length} lignes`);
