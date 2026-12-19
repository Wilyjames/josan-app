// I110 : table des 49 « lecteur mort » — verdict par clé (kette.jsonl + vérifications à la main nommées)
const fs = require("fs");
const st = require("./stage1.json");
const K = fs.readFileSync("kette.jsonl", "utf8").trim().split("\n").map((l) => JSON.parse(l));
const L = fs.readFileSync("../mort.txt", "utf8").trim().split("\n").map((l) => l.split("|")).filter((x) => x[0].startsWith("lecteur"));
const HAND = {
  "dispo:import_namen": ["script seulement", "`namenTabellenAusZeilen` n'est appelé que par `scripts/dispo/woche-ersetzen.mjs:416` et `scripts/dispo/woche-ersetzen-tabellen.mjs:270` (CLI d'import) ; aucun écran"],
  "lies_zeile:zeile_fehlt_1122": ["vivant — démarrage", "`zeilenLesenUmhuellen` est installé par `src/supabase.js:1070` (`import(\"./lib/liesZeile.js\").then((m) => … m.zeilenLesenUmhuellen(…))`) : toute session ; l'outil ne suit pas `m.nom`"],
  "perf:ma_katalog_marke_sofort": ["vivant — écran", "`maDokumenteLesen` appelé dans `src/legacy/App.jsx:19585` (partie MA d'App)"],
  "rechte:rt_wieder_lesen_1204": ["vivant — démarrage", "`starteRechte` appelé par `src/supabase.js:604` (`m.starteRechte(supabase)`, import dynamique) : toute session"],
  "zwilling:verteilung_1204": ["mort", "`verteilungAn`/`verteilungHier` de `tagesbericht/zwillingVerteilung.js` n'ont aucun appelant ; tous les `verteilungAn` importés viennent de `zwillingRegler/stand.js` (autre clé, `zwilling:katalog_verteilung_1213`)"],
  "planspiel:ablauf_innen_1218": ["mort", "`lesen/innen/ablauf.js` et `liste/stadt.js` n'ont aucun importeur atteignable depuis `src/main.jsx` (seuls `_kw.js` les nomme, en commentaire)"],
  "planspiel:liste_1218": ["mort", "`liste/tor.js` ← `liste/PlanspielListe.jsx` ← `liste/schicht.js`, qui n'a aucun importeur (nommé seulement en commentaire, `PlanspielListe.jsx:35`)"],
};
const rows = [];
for (const [, key, fiche] of L) {
  const r = st.find((x) => x.fiche === fiche);
  const ks = K.filter((k) => k.arg.endsWith("@" + key));
  const leser = (r && r.leser || []).join(", ");
  let verdict, beleg;
  if (HAND[key]) [verdict, beleg] = HAND[key];
  else {
    const ends = ks.map((k) => k.erstes_jsx_oder_oben).filter(Boolean).sort((a, b) => (/#[A-Z_]+$/.test(a) ? 1 : 0) - (/#[A-Z_]+$/.test(b) ? 1 : 0));
    if (!ends.length) { verdict = "?"; beleg = ks.map((k) => k.stufen.map((s) => s.join(",")).join(" → ")).join(" | "); }
    else {
      const e = ends[0].replace(/^src\//, "");
      verdict = /<oben/.test(e) ? "vivant — démarrage" : "vivant — écran";
      const kette = ks.find((k) => k.erstes_jsx_oder_oben === ends[0]).stufen.map((s) => s[0]).join(" → ");
      beleg = `${/<oben/.test(e) ? "exécuté au chargement du module" : "atteint"} \`${e.replace(/#<oben:\w+>/, "")}\` ; chaîne : ${kette}`;
      if (/planspiel1215/.test(e)) verdict += " (hôte Planspiel)";
    }
  }
  rows.push({ key, fiche, leser, verdict, beleg });
}
let md = "| # | Clé | Fiche | Lecteur (fichier:ligne) | Verdict | Preuve |\n|---|-----|-------|-------------------------|---------|--------|\n";
rows.forEach((x, i) => { md += `| ${i + 1} | \`${x.key}\` | \`${x.fiche}\` | \`${x.leser.replace(/src\//g, "")}\` | ${x.verdict} | ${x.beleg.replace(/\|/g, "\\|")} |\n`; });
fs.writeFileSync("../tab-mort.md", md);
const c = {}; for (const x of rows) { const v = x.verdict.replace(/ \(.*/, ""); c[v] = (c[v] || 0) + 1; } console.log(rows.length, c);
console.log(rows.filter((x) => x.verdict === "?").map((x) => x.key + " : " + x.beleg).join("\n"));
