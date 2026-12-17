// D3.json → D3.md (une section par module)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ICI = path.dirname(fileURLToPath(import.meta.url));
const D3 = JSON.parse(fs.readFileSync(path.join(ICI, "..", "D3.json"), "utf8"));
const esc = (s) => String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/\n/g, " ");
const kurz = (o) => String(o || "").replace(/^src\/modules\//, "").replace(/^src\//, "");
const L = [];
L.push("# DISSECTION-3 — kraftstoff · material · unterkunft · fuhrpark · fahrgemeinschaft · autopilotRessourcen · geraet", "");
L.push("Tiré du code réel uniquement. Données complètes : `D3.json`. Banc : `node --test docs/ablaeufe-1216/dissection/D3.banc.mjs`.", "");
L.push(`**${D3.gestes.length} gestes · ${D3.ablaeufe.length} Abläufe · ${D3.techniques.length} groupes techniques (hors catalogue).**`, "");
L.push("## Décompte global par profil", "", "| Profil | Gestes |", "|---|---|");
for (const [p, n] of Object.entries(D3.decompte).sort((a, b) => b[1] - a[1])) L.push(`| ${p} | ${n} |`);
L.push("", "## Comment le profil est lu", "",
  "- Le droit d'un geste de repository est la garde `torWache(bereich)` (src/lib/torwache.js:61-86) qui juge `darfSchreiben(bereich, drole)` contre `SCHREIB_BEREICHE[bereich].standard` (src/lib/roles.js). Le profil retenu est le profil métier titulaire du domaine ; `peutAussi` liste les autres profils du standard.",
  "- La garde se tait pour un `drole` qui n'est pas un profil Dispo (torwache.js:77) : les gestes faits depuis l'écran du Mitarbeiter sont attribués au profil `mitarbeiter`.",
  "- Les gestes `ohneWache` ou en cascade portent le profil du geste qui les appelle ; les rattrapages et les démarrages portent `system`.",
  "- Le droit serveur (app_state_schreibmatrix, RPC) est cité dans `recht` quand il existe.", "");
const MODULE = ["kraftstoff", "material", "unterkunft", "fuhrpark", "fahrgemeinschaft", "autopilotRessourcen", "geraet"];
for (const m of MODULE) {
  const gs = D3.gestes.filter((g) => g.modul === m);
  const as = D3.ablaeufe.filter((a) => String(a.id).split(".")[0] === m);
  L.push(`## ${m}`, "");
  if (!gs.length) { L.push("Aucun geste d'écriture dans ce module (lu en entier) : voir les doutes et les techniques.", ""); }
  else {
    const z = {}; for (const g of gs) z[g.profil] = (z[g.profil] || 0) + 1;
    L.push(`${gs.length} gestes, ${as.length} Abläufe. Par profil : ${Object.entries(z).map(([p, n]) => `${p} ${n}`).join(" · ")}.`, "");
    L.push("### Gestes", "", "| id | Titel | écrit | écran · bouton | déclencheur | profil (droit) | peutAussi | signaux | suivants |", "|---|---|---|---|---|---|---|---|---|");
    for (const g of gs) {
      const w = (g.schreibt || []).map((s) => `${s.art}:${s.ziel}`).filter((v, i, a) => a.indexOf(v) === i).join("<br>");
      const e = g.ecran ? `${esc(g.ecran.komponente)} · ${esc(g.ecran.knopf_de || "—")}<br><sub>${esc(kurz(g.ecran.datei))}</sub>` : "—";
      const s = (g.signale || []).filter((x) => x.art !== "verlauf").map((x) => `${x.art}${x.typ ? ":" + x.typ : ""}→${(x.an || []).join("/")}`).filter((v, i, a) => a.indexOf(v) === i).join("<br>");
      const f = (g.folgende || []).map((x) => esc(String(x).split(" ")[0])).join("<br>");
      L.push(`| \`${g.id}\`<br><sub>${esc(kurz(g.definition))}</sub> | ${esc(g.titel_de)} | ${esc(w)} | ${e} | ${esc(g.ausloeser)} | **${g.profil}**<br><sub>${esc(kurz(g.recht))}</sub> | ${esc((g.peutAussi || []).join(", "))} | ${esc(s) || "—"} | ${f || "—"} |`);
    }
    L.push("");
    if (as.length) {
      L.push("### Abläufe", "");
      for (const a of as) {
        L.push(`**${a.titre_de}** — \`${a.id}\` · profil **${a.profil || (a.schritte[0] && a.schritte[0].profil)}**`, "");
        a.schritte.forEach((s, i) => {
          const teile = s.teile && s.teile.length ? ` — teile : ${s.teile.map((t) => "[" + t.join(", ") + "]").join(" ∥ ")}` : "";
          L.push(`${i + 1}. \`${s.geste || "—"}\` · ${s.ecran || ""}${s.frist ? " · Frist : " + esc(s.frist) : ""}${teile}`);
        });
        if (a.weiter && a.weiter.length) L.push("", `→ weiter : ${a.weiter.map((w) => "`" + w + "`").join(", ")}`);
        L.push("");
      }
    }
    const zg = gs.filter((g) => g.zweifel);
    if (zg.length) { L.push("### Doutes par geste", ""); for (const g of zg) L.push(`- \`${g.id}\` : ${esc(g.zweifel)}`); L.push(""); }
  }
}
L.push("## Doutes généraux", "");
for (const z of D3.zweifel) L.push(`- (${z.teil}) ${esc(typeof z.zweifel === "string" ? z.zweifel : JSON.stringify(z.zweifel))}`);
L.push("", "## Gestes techniques (hors catalogue)", "", "| raison | lignes |", "|---|---|");
for (const t of D3.techniques) L.push(`| ${esc(t.raison)} | ${t.fundstellen.length} : ${esc(t.fundstellen.slice(0, 4).map(kurz).join(", "))}${t.fundstellen.length > 4 ? " …" : ""} |`);
fs.writeFileSync(path.join(ICI, "..", "D3.md"), L.join("\n") + "\n");
console.log("D3.md", L.length, "lignes");
