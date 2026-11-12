// PROFILS-1111 · off-l — met les relevés docs/PROFILS-1111/mesures/off-l-*.json en tableaux Markdown (médiane [min–max]).
//  node scripts/profils-1111/off-l-tableau.mjs [DOSSIER]   → sortie standard
import fs from "node:fs";
import path from "node:path";
const DIR = path.resolve(process.argv[2] || "docs/PROFILS-1111/mesures");
const v = (s, d = 1) => (s && s.median != null ? `${+(s.median / d).toFixed(d === 1 ? 0 : 1)} [${+(s.min / d).toFixed(d === 1 ? 0 : 1)}–${+(s.max / d).toFixed(d === 1 ? 0 : 1)}]` : "—");
const ko = (s) => v(s, 1024);
const dateien = fs.readdirSync(DIR).filter((f) => /^off-l-.*\.json$/.test(f)).sort();
const dem = dateien.filter((f) => f.includes("demarrage")).map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
if (dem.length) {
  const kopf = dem.map((b) => `${b.rolle} ${b.largeur}px CPU×${b.cpu}`);
  const zeile = (titel, f) => `| ${titel} | ${dem.map(f).join(" | ")} |`;
  const r = (b) => b.resume;
  console.log(`| mesure (médiane [min–max], ${dem[0].passes} passes) | ${kopf.join(" | ")} |\n|---|${kopf.map(() => "---").join("|")}|`);
  console.log([
    zeile("**froid en ligne** — barre de navigation (ms)", (b) => v(r(b).froid.t_nav)),
    zeile("froid — réseau calme (ms)", (b) => v(r(b).froid.t_calme)),
    zeile("froid — première peinture (ms)", (b) => v(r(b).froid.fcp)),
    zeile("froid — requêtes au site", (b) => v(r(b).froid.site_n)),
    zeile("froid — Ko du site, bruts", (b) => ko(r(b).froid.site_octets)),
    zeile("froid — Ko du site, brotli q5", (b) => ko(r(b).froid.site_br)),
    zeile("froid — requêtes Supabase", (b) => v(r(b).froid.supa_n)),
    zeile("froid — Ko reçus de Supabase", (b) => ko(r(b).froid.supa_octets)),
    zeile("froid — localStorage : lectures / Ko", (b) => `${v(r(b).froid.ls_get)} / ${ko(r(b).froid.ls_getOctets)}`),
    zeile("froid — localStorage : écritures / Ko", (b) => `${v(r(b).froid.ls_set)} / ${ko(r(b).froid.ls_setOctets)}`),
    zeile("froid — localStorage : ms bloquantes", (b) => v(r(b).froid.ls_ms)),
    zeile("froid — tâches longues, somme (ms)", (b) => v(r(b).froid.longues_ms)),
    zeile("froid — commits React / composants rendus", (b) => `${v(r(b).froid.commits)} / ${v(r(b).froid.composants)}`),
    zeile("**SW** — register → activated (ms)", (b) => v(r(b).sw.activation_ms)),
    zeile("SW — cache après 1re visite + vorrat : fichiers / Ko", (b) => `${v(r(b).sw.cache_n)} / ${ko(r(b).sw.cache_octets)}`),
    zeile("SW — 1re visite entière : requêtes / Ko bruts / Ko brotli", (b) => `${v(r(b).sw.site_total_n)} / ${ko(r(b).sw.site_total_octets)} / ${ko(r(b).sw.site_total_br)}`),
    zeile("SW — fichiers du build hors cache : n / Ko", (b) => `${v(r(b).sw.horsCache_n)} / ${ko(r(b).sw.horsCache_octets)}`),
    zeile("hors ligne juste après la 1re visite — fichiers refusés (504)", (b) => v(r(b).horsLigne1_504)),
    zeile("**second démarrage** — barre de navigation (ms)", (b) => v(r(b).chaud.t_nav)),
    zeile("second — réseau calme (ms)", (b) => v(r(b).chaud.t_calme)),
    zeile("second — requêtes au site / Ko", (b) => `${v(r(b).chaud.site_n)} / ${ko(r(b).chaud.site_octets)}`),
    zeile("second — requêtes Supabase / Ko", (b) => `${v(r(b).chaud.supa_n)} / ${ko(r(b).chaud.supa_octets)}`),
    zeile("second — localStorage : lectures / écritures / ms", (b) => `${v(r(b).chaud.ls_get)} / ${v(r(b).chaud.ls_set)} / ${v(r(b).chaud.ls_ms)}`),
    zeile("second — tâches longues (ms)", (b) => v(r(b).chaud.longues_ms)),
    zeile("**réseau mort, onLine vrai** — écran utilisable", (b) => (r(b).reseauMort.t_nav ? v(r(b).reseauMort.t_nav) + " ms" : `jamais (${r(b).reseauMort.bloque_n}/${b.passes} bloqué)`)),
    zeile("réseau mort — écran « Keine Verbindung zum Server » à (ms)", (b) => v(r(b).reseauMort.t_bloque)),
    zeile("**froid hors ligne** — écran utilisable", (b) => (r(b).horsLigne.t_nav ? v(r(b).horsLigne.t_nav) + " ms" : "jamais")),
    zeile("hors ligne — déconnecté (passes) à (ms)", (b) => { const n = (b.passes_horsLigne || []).filter((p) => p.t_deconnecte != null); const a = n.map((p) => p.t_deconnecte).sort((x, y) => x - y); return a.length ? `${a.length}/${b.passes} à ${a[a.length >> 1]} [${a[0]}–${a[a.length - 1]}]` : `${r(b).horsLigne.deconnecte_n}/${b.passes} ${v(r(b).horsLigne.t_deconnecte)}`; }),
    zeile("hors ligne — tentatives Supabase en 20 s", (b) => v(r(b).horsLigne.supaTentatives)),
    zeile("**bascule** → hors ligne : commits / composants", (b) => `${v(r(b).bascule.horsLigne_commits)} / ${v(r(b).bascule.horsLigne_composants)}`),
    zeile("bascule → en ligne : commits / composants / requêtes", (b) => `${v(r(b).bascule.enLigne_commits)} / ${v(r(b).bascule.enLigne_composants)} / ${v(r(b).bascule.enLigne_supa)}`),
  ].join("\n"));
}
for (const f of dateien.filter((x) => x.includes("rejeu"))) {
  const b = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); const ns = Object.keys(b.resume);
  console.log(`\n**Rejeu de la file** (${b.rolle}, CPU×${b.cpu}, ${b.passes} passes, ${b.octetsParEntree} o par entrée)\n\n| mesure | ${ns.map((n) => n + " entrées").join(" | ")} |\n|---|${ns.map(() => "---").join("|")}|`);
  const z = (t, g) => console.log(`| ${t} | ${ns.map((n) => g(b.resume[n])).join(" | ")} |`);
  z("durée jusqu'à la file vide (ms)", (x) => v(x.duree_ms)); z("ms par entrée", (x) => v(x.ms_par_entree)); z("requêtes Supabase", (x) => v(x.supa)); z("requêtes par entrée", (x) => v(x.supa_par_entree));
  z("taille de la file (Ko)", (x) => ko(x.tailleFile)); z("réécritures de la file entière", (x) => v(x.fileSet)); z("Ko écrits dans la file (× sa taille)", (x) => `${ko(x.fileSetOctets)} (×${v(x.fileSet_x_taille)})`);
  z("relectures de la file entière", (x) => v(x.fileGet)); z("Ko relus (× sa taille)", (x) => `${ko(x.fileGetOctets)} (×${v(x.fileGet_x_taille)})`); z("localStorage, ms bloquantes", (x) => v(x.ls_ms)); z("tâches longues : somme / la plus longue (ms)", (x) => `${v(x.longues_ms)} / ${v(x.longue_max)}`); z("commits React", (x) => v(x.commits)); z("arrivées au serveur", (x) => v(x.arrivees));
}
for (const f of dateien.filter((x) => x.includes("maj"))) {
  const b = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); const s = b.statique;
  console.log(`\n**Mise à jour quand un seul écran change** (${b.ecranTouche})\n\n- build : ${s.fichiersBuild} fichiers, ${Math.round(s.octetsBuild / 1024)} Ko ; fichiers qui changent de nom : **${s.renommes_n}** → **${Math.round(s.renommes_octets / 1024)} Ko** bruts (${Math.round(s.renommes_br / 1024)} Ko brotli) à retélécharger ; vrai changement : ${s.vraiChangement_octets} o.`);
  for (const d of s.detail) console.log(`  - ${d.fichier} : ${Math.round(d.octets / 1024)} Ko (${Math.round(d.br / 1024)} Ko brotli), ${d.caracteresChanges} caractère(s) différent(s)`);
  if (b.navigateur) { const n = b.navigateur; console.log(`- navigateur (${n.passes} passes) : sur la nouvelle version en ${v(n.t_surB_ms)} ms ; ${v(n.site_n)} requêtes, ${ko(n.site_octets)} Ko bruts (${ko(n.site_br)} Ko brotli) dont /assets ${v(n.assets_n)} fichiers ${ko(n.assets_octets)} Ko ; fichiers périmés restés au cache : ${v(n.perimesRestes_n)} (${ko(n.perimesRestes_octets)} Ko).`); }
}
