// HOTFIX-ECRANS-MA · le TABLEAU écran × taille depuis mesures*.json de ecrans-ma.mjs.
//   node HOTFIX-ECRANS-MA/outils/tableau.mjs <mesures.json> [--details] > tableau.md
// Codes : H défilement horizontal · A coupé au bord · K cible tactile < 44 px · V caché sous une barre fixe ·
//         G texte tronqué sans « … » · U textes chevauchés · D dialogue plus haut que l'écran sans défilement ·
//         B page en colonne étroite (≥ 900 px : largeur utile < 70 % de min(offerte − 64, 960)) · Z saisie < 16 px au doigt (Safari zoome) · S bouton d'envoi inatteignable · T clavier cache la saisie · N navigation inutilisable · R rotation : la nav ne suit pas
import fs from "node:fs";
const j = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const details = process.argv.includes("--details");
const fautes = (e, m, r) => {
  if (!m || typeof m !== "object") return null;
  if (m.fehlt) return ["—"]; if (m.fehler) return ["ERR"];
  const f = [];
  const x = e === "rotation" ? m.nach : m;
  if (!x) return ["ERR"];
  if (x.hscroll) f.push(`H${x.scrollW - x.W}`);
  if (x.abgeschnitten?.length) f.push(`A${x.abgeschnitten.length}`);
  if (x.klein?.length) f.push(`K${x.klein.length}`);
  if (x.verdeckt?.length) f.push(`V${x.verdeckt.length}`);
  if (x.breite && x.W >= 900 && !/^(login|dialog|menu)/.test(e) && x.breite.genutzt < 0.7 * Math.min(x.breite.verf - 64, 960)) f.push(`B${x.breite.genutzt}/${x.breite.verf}`);
  if (x.zoom?.length) f.push(`Z${x.zoom.length}`);
  if (x.gekappt?.length) f.push(`G${x.gekappt.length}`);
  if (x.ueberlapp?.length) f.push(`U${x.ueberlapp.length}`);
  if (x.dialoge?.some((d) => d.zuHoch && !d.scrollbar)) f.push("D");
  if (m.aktion?.some((a) => !a.erreichbar)) f.push("S");
  if (m.tastatur && m.tastatur.sichtbar === false) f.push("T");
  if (e === "login" && m.tastatur && (!m.tastatur.feldSichtbar || !m.tastatur.knopfErreichbar)) f.push("T");
  if (r.touch && x.nav && x.nav.sichtbarBreit < 44 && e !== "rotation") f.push(`N${x.nav.sichtbarBreit}`);
  if (e === "rotation" && x.nav && x.nav.form !== m.erwartetForm) f.push("R");
  if (e === "rotation" && x.nav && x.nav.sichtbarBreit < 44) f.push(`N${x.nav.sichtbarBreit}`);
  return f;
};
const ecrans = [];
for (const r of j.ergebnis) for (const k of Object.keys(r.ecrans || {})) if (!ecrans.includes(k) && typeof r.ecrans[k] === "object") ecrans.push(k);
const kurz = (r) => r.ecrans?.["dialog-0"] ? r : r;
const labels = {};
for (const r of j.ergebnis) for (const [k, m] of Object.entries(r.ecrans || {})) if (m && m.label) labels[k] = m.label.replace(/­/g, "");
console.log(`| taille \\ écran | ${ecrans.map((e) => labels[e] ? `${e} (${labels[e]})` : e).join(" | ")} |`);
console.log(`|---|${ecrans.map(() => "---").join("|")}|`);
let rot = 0, ver = 0;
for (const r of j.ergebnis.map(kurz)) {
  const cells = ecrans.map((e) => { const f = fautes(e, r.ecrans?.[e], r); if (f === null) return " "; if (!f.length) { ver++; return "🟢"; } if (f[0] === "—") return "—"; rot++; return "🔴 " + f.join(" "); });
  console.log(`| ${r.config} | ${cells.join(" | ")} |`);
}
console.log(`\nverts ${ver} · rouges ${rot} · appels hors 127.0.0.1 : ${j.fremd.length}`);
if (details) {
  console.log("\n### détails des rouges\n");
  for (const r of j.ergebnis) for (const [e, m] of Object.entries(r.ecrans || {})) {
    const f = fautes(e, m, r); if (!f || !f.length || f[0] === "—") continue;
    const x = e === "rotation" ? m.nach : m;
    const kl = (x.klein || []).slice(0, 4).map((k) => `${k.t || k.el.split(">").pop()} ${k.w}×${k.h}`).join(" ; ");
    console.log(`- **${r.config} · ${e}${m.label ? " (" + m.label.replace(/­/g, "") + ")" : ""}** : ${f.join(" ")}` +
      (x.abgeschnitten?.length ? ` · coupé : ${x.abgeschnitten.slice(0, 3).map((a) => `${a.t || a.el.split(">").pop()} x=${a.x} w=${a.w}`).join(" ; ")}` : "") +
      (kl ? ` · petites cibles : ${kl}` : "") +
      (x.verdeckt?.length ? ` · sous barre : ${x.verdeckt.slice(0, 3).map((v) => `${v.t || v.el.split(">").pop()} (${v.lage}, sous ${v.unter.split(">").pop()})`).join(" ; ")}` : "") +
      (x.gekappt?.length ? ` · tronqué : ${x.gekappt.slice(0, 3).map((g) => `« ${g.t} » ${g.art}`).join(" ; ")}` : "") +
      (x.ueberlapp?.length ? ` · chevauché : ${x.ueberlapp.slice(0, 2).map((u) => `« ${u.at} » / « ${u.bt} »`).join(" ; ")}` : "") +
      (m.aktion?.some((a) => !a.erreichbar) ? ` · envoi : ${JSON.stringify(m.aktion.filter((a) => !a.erreichbar))}` : "") +
      (m.tastatur && (m.tastatur.sichtbar === false || m.tastatur.feldSichtbar === false) ? ` · clavier : ${JSON.stringify(m.tastatur)}` : "") +
      (x.nav && (x.nav.sichtbarBreit < 44 || e === "rotation") ? ` · nav : ${x.nav.form} visible ${x.nav.sichtbarBreit}px` : "") +
      (m.bild ? ` · capture ${m.bild}` : ""));
  }
}
