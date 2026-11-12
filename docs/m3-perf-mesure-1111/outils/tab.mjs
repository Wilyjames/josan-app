import fs from "node:fs";
const d = process.argv[2];
const rows = [];
for (const f of fs.readdirSync(d).filter((x) => x.endsWith(".json")).sort()) {
  const j = JSON.parse(fs.readFileSync(d + "/" + f)); const e = (j.ergebnisse || j)[0] || j; const p = e.pfad || {};
  rows.push([f.replace(".json", ""), e.menue_ms, p.ms_klick_bis_letztes, p.statik_kb_gz_gesamt, p.statik_kb_gz_schirm, p.req_schirm, p.kb_schirm, (p.doppelt || []).length, p.knoten, p.lt_n, p.lt_max, p.lt_summe, String(p.titel || "").slice(0, 22), (p.pfad || []).join("").includes("introuvable") ? "INTROUVABLE" : ""].join(" | "));
}
console.log("cas | menu ms | clic→dernier ms | Ko gz total | Ko gz écran | req écran | Ko req écran | doubles | nœuds | LT n | LT max | LT Σ | titre | note");
console.log(rows.join("\n"));
