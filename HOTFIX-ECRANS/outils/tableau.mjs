// HOTFIX-ECRANS · tableau écran × taille à partir des JSON de ecrans-bureau.mjs.
//   node HOTFIX-ECRANS/outils/tableau.mjs <mesures-1.json> [<mesures-2.json> …] > tableau.md
import fs from "node:fs";
const profile = {};
for (const f of process.argv.slice(2)) { const a = JSON.parse(fs.readFileSync(f, "utf8")); Object.assign(profile, a.profile); }
const ordre = Object.keys(profile).sort((a, b) => { const k = (n) => ["tel-", "telq", "tab-", "tabq", "desk"].findIndex((x) => n.startsWith(x)); return k(a) - k(b) || a.localeCompare(b, "en", { numeric: true }); });
const toast = (m) => (m.verdeckt || []).every((x) => /nbell-ruf|NEUE BENACHRICHTIGUNG/.test(x.von + " " + (x.hit || "")));
const L = ["| profil | vues | défil. horiz. | hors écran | tableau rogné | caché par barre | dialogue/formulaire | navigation | rotation | vues avec cible < 44 px | pire cible |", "|---|---|---|---|---|---|---|---|---|---|---|"];
const fautes = {};
for (const pn of ordre) {
  for (const [rolle, r] of Object.entries(profile[pn].rollen)) {
    if (r.abbruch) { L.push(`| ${pn} (${rolle}) | ABBRUCH | | | | | | | | | |`); continue; }
    const vs = Object.entries(r.vues);
    const z = (f) => vs.filter(([, m]) => f(m)).map(([v]) => v);
    const h = z((m) => m.hscroll > 1), o = z((m) => m.horsN > 0), t = z((m) => m.tabellenN > 0), vd = z((m) => m.verdecktN > 0 && !toast(m)), n = z((m) => m.navFehler);
    const kl = z((m) => m.kleinN > 0);
    const dl = Object.entries(r.dialoge || {}).filter(([, m]) => m.offen && m.fehler && m.fehler.length).map(([v, m]) => `${v} (${m.fehler.join(", ")})`);
    const rot = Object.entries(r.rotation || {}).filter(([, m]) => m.rot.filter((x) => x !== "verdeckt").length || m.navFehler).map(([v]) => v);
    let pire = null; for (const [, m] of vs) for (const k of m.klein || []) { const d = Math.min(k.w, k.h); if (!pire || d < pire.d) pire = { d, e: k.e.replace(/«.*/, "").slice(0, 38) }; }
    const c = (a) => a.length ? `🔴 ${a.length} : ${a.slice(0, 3).join(", ")}${a.length > 3 ? "…" : ""}` : "🟢";
    L.push(`| ${pn}${rolle !== "master" ? " (" + rolle + ")" : ""} | ${vs.length} | ${c(h)} | ${c(o)} | ${c(t)} | ${c(vd)} | ${r.dialoge ? c(dl) : "—"} | ${c(n)} | ${r.rotation ? c(rot) : "—"} | ${kl.length ? "🟠 " + kl.length : "🟢"} | ${pire ? pire.d + " px " + pire.e : ""} |`);
    for (const [v, m] of vs) for (const x of m.rot) { if (x === "klein" || (x === "verdeckt" && toast(m))) continue; (fautes[x + " · " + v] ||= []).push(pn); }
  }
}
L.push("", "Fautes (catégorie · vue → profils) :");
for (const [k, ps] of Object.entries(fautes).sort()) L.push(`- ${k} → ${ps.length} profils : ${ps.slice(0, 8).join(", ")}${ps.length > 8 ? "…" : ""}`);
console.log(L.join("\n"));
