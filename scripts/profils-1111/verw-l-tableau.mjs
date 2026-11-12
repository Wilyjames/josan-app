#!/usr/bin/env node
// PROFILS-1111 · verw-l : condensé markdown des relevés de la sonde (médiane [min–max]). OUTIL, PAS DE CODE D'APP.
//   node scripts/profils-1111/verw-l-tableau.mjs docs/PROFILS-1111/mesures/verw-l-avant-*.json
import fs from "node:fs";
const f = (x) => (x == null ? "—" : typeof x === "number" ? String(x) : x.med == null ? "—" : x.min === x.max ? String(x.med) : `${x.med} [${x.min}–${x.max}]`);
const ko = (x) => (x && x.med != null ? Math.round(x.med / 1024) : "—");
const zeilen = [];
for (const datei of process.argv.slice(2)) {
  const j = JSON.parse(fs.readFileSync(datei, "utf8"));
  for (const m of j.messungen) {
    const st = m.start || {};
    zeilen.push(`| ${m.rolle} | ${m.geraet} | **démarrage** | ${f(m.login_bis_bedienbar)} | ${f(st.req_vor_bedienbar_n)} / ${f(st.req_n)} | ${f(st.req_kb_roh)} | ${f(st.vor_bedienbar_kb_roh)} | ${f(st.commits)} | ${f(st.lt_n)} / ${f(st.lt_max)} | — | — |`);
    for (const [id, a] of Object.entries(m.ansichten || {})) {
      const o = a.oeffnen || {}; const t = a.tippen || {}; const l = a.liste || {};
      if (o.fehlt || id === "lage") { if (id !== "lage") zeilen.push(`| ${m.rolle} | ${m.geraet} | ${id} | absent | | | | | | | |`); continue; }
      zeilen.push(`| ${m.rolle} | ${m.geraet} | ${id} | ${f(o.ms)} (warm ${f((a.warm || {}).ms)}) | ${f(o.req)} | ${ko(o.req_roh)} | ${ko(o.chunks_roh)} | ${f(o.commits)} | ${f(o.lt_n)} / ${f(o.lt_max)} | ${t.fehlt ? "—" : `${f(t.commits)} c, lt ${f(t.lt_max)}, ev ${f(t.ev_max)}`} | ${f(l.tr)} tr, ${f(l.knoten)} nœuds, img ${f(l.img)}${l.img_data && l.img_data.med ? ` (data ${f(l.img_data_kb)} Ko)` : ""}${l.pager ? "" : ", sans pager"} |`);
      for (const [n, r] of Object.entries(a.onglets || {})) zeilen.push(`| ${m.rolle} | ${m.geraet} | ${id} › ${n} | ${f(r.ms)} | ${f(r.req)} | ${ko(r.req_roh)} | ${ko(r.chunks_roh)} | ${f(r.commits)} | ${f(r.lt_n)} / ${f(r.lt_max)} | — | ${f((r.liste || {}).tr)} tr, ${f((r.liste || {}).knoten)} nœuds |`);
    }
    if (m.suche && m.suche.tippen) zeilen.push(`| ${m.rolle} | ${m.geraet} | recherche (3 frappes) | ${f(m.suche.offen.ms)} | ${f(m.suche.tippen.req)} | ${ko(m.suche.tippen.req_roh)} | — | ${f(m.suche.tippen.commits_3)} | ${f(m.suche.tippen.lt_n)} / ${f(m.suche.tippen.lt_max)} | ev ${f(m.suche.tippen.ev_max)} | — |`);
  }
}
console.log("| profil | taille | écran | ms jusqu'à utilisable | requêtes | Ko bruts req. | Ko bruts chunks | commits | tâches > 50 ms (n / max ms) | une frappe | liste |");
console.log("|---|---|---|---|---|---|---|---|---|---|---|");
console.log(zeilen.join("\n"));
