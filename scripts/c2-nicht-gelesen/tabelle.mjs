// ============================================================
//  C2-NICHT-GELESEN (22.12.2026) — regroupe les relevés de bank.mjs (--json) en familles : même texte (chiffres, dates et
//  semaines effacés) et même ancre. Pour chaque famille : où (page ou tiroir), profils, largeurs, fuseaux, nombre de cas,
//  course ou reste. Les causes viennent de ursachen.json (motif → cause, explication), relu à la main dans le code.
//    node scripts/c2-nicht-gelesen/tabelle.mjs <z-*.json…> [--ursachen ursachen.json] [--md] [--json f]
// ============================================================
import fs from "node:fs";

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf("--" + n); return i < 0 ? null : args[i + 1]; };
const dateien = args.filter((a, i) => a.endsWith(".json") && args[i - 1] !== "--ursachen" && args[i - 1] !== "--json");
const ursachen = opt("ursachen") ? JSON.parse(fs.readFileSync(opt("ursachen"), "utf8")) : [];
const ROLLE = { chefin: "GF", einsatzleiter: "Einsatzleitung", verwaltung: "Verwaltung", mitarbeiter: "Mitarbeiter" };
const norm = (s) => String(s || "").replace(/\d{1,2}\.\d{1,2}\.\d{2,4}( \d{1,2}:\d{2})?/g, "‹d›").replace(/KW \d+\/\d+/g, "KW ‹n›").replace(/\d+([.,]\d+)?/g, "‹n›").slice(0, 110);

const fam = new Map();
function rein(ort, fall, r, art) {
  if (!/nicht gelesen|wird gelesen|werden gelesen/i.test(r.text)) return;   // « 1 ungelesen » = un compteur de messages, pas une lecture
  // faux positifs : un compteur à 0 (« 0 nicht gelesen »), une QUESTION du catalogue (« Wer hat … noch nicht gelesen? »),
  // la légende (« steht „nicht gelesen“ »)
  const ohne = r.text.replace(/\b0 nicht gelesen/g, "").replace(/[^.?!]*nicht gelesen\?/g, "").replace(/„nicht gelesen“/g, "");
  if (!/nicht gelesen|wird gelesen|werden gelesen/i.test(ohne)) return;
  const [rolle, breite, tz] = fall.split("|");
  const k = ort.replace(/\/kw‹n›.*/, "") + "§" + norm(r.text) + "§" + (r.anker[0] || "");
  const sauber = r.text.replace(/[.#][a-zA-Z][\w-]*(?:[ >.:#\w-]*)\{[^}]*(?:\}|$)/g, " ").replace(/\s+/g, " ").trim();   // le CSS d'une image (<style>) n'est pas du texte affiché
  if (!fam.has(k)) fam.set(k, { ort, text: sauber.slice(0, 140), roh: r.roh, anker: r.anker.slice(0, 3).join(" › "), rollen: new Set(), breiten: new Set(), zonen: new Set(), bleibt: 0, course: 0, netz: new Set() });
  const f = fam.get(k); f.rollen.add(ROLLE[rolle] || rolle); f.breiten.add(breite); f.zonen.add(tz); f[art]++;
}
for (const d of dateien) {
  const j = JSON.parse(fs.readFileSync(d, "utf8"));
  for (const [fall, v] of Object.entries(j)) {
    if (!v || v.fehler) continue;
    for (const [s, r] of Object.entries(v.seiten || {})) {
      const ort = "/" + s;
      for (const x of r.bleibt) rein(ort, fall, x, "bleibt");
      for (const x of r.course) rein(ort, fall, x, "course");
      for (const n of r.netz || []) if (r.bleibt.length) for (const x of r.bleibt) { const k = ort + "§" + norm(x.text) + "§" + (x.anker[0] || ""); if (fam.has(k)) fam.get(k).netz.add(`${n.s} ${n.p}`); }
    }
    const p = v.planspiel; if (!p) continue;
    for (const x of (p.stadt && p.stadt.bleibt) || []) rein("Planspiel › Stadt", fall, x, "bleibt");
    for (const x of (p.stadt && p.stadt.course) || []) rein("Planspiel › Stadt", fall, x, "course");
    for (const [o, s] of Object.entries(p.schubladen || {})) {
      const ort = s.tiroir === false ? "Planspiel › (hors tiroir : fiche « Einstellen »)" : `Planspiel › ${s.titel ? s.titel.replace(/^Inneres: /, "") : o} [${o}]`;
      for (const x of s.bleibt || []) rein(ort, fall, x, "bleibt");
      for (const x of s.course || []) rein(ort, fall, x, "course");
    }
  }
}
const ursache = (f) => { for (const u of ursachen) if (new RegExp(u.motiv, "i").test(f.ort + " " + f.text + " " + f.anker)) return u; return { ursache: "?", erklaerung: "" }; };
const zeilen = [...fam.values()].map((f) => ({ ...f, rollen: [...f.rollen].join(", "), breiten: [...f.breiten].sort().join("/"), zonen: [...f.zonen].length === 2 ? "UTC+Berlin" : [...f.zonen].join(""), netz: [...f.netz].join("; "), u: ursache(f) }))
  .sort((a, b) => (a.u.ursache > b.u.ursache ? 1 : a.u.ursache < b.u.ursache ? -1 : a.ort.localeCompare(b.ort)));
if (opt("json")) fs.writeFileSync(opt("json"), JSON.stringify(zeilen, null, 1));
const zahl = {}; for (const z of zeilen) zahl[z.u.ursache] = (zahl[z.u.ursache] || 0) + z.bleibt + z.course;
if (args.includes("--md")) {
  const e = (s) => String(s).replace(/\|/g, "∣").replace(/\n/g, " ");
  console.log("| # | Lieu | Texte affiché | Ancre | Profils | Largeurs | Cas reste / course | Cause | Explication |");
  console.log("|---|---|---|---|---|---|---|---|---|");
  zeilen.forEach((z, i) => console.log(`| ${i + 1} | ${e(z.ort)} | ${e(z.text.slice(0, 100))} | ${e(z.anker)} | ${z.rollen} | ${z.breiten} | ${z.bleibt} / ${z.course} | ${e(z.u.ursache)} | ${e(z.u.erklaerung)}${z.netz ? " (réseau : " + e(z.netz) + ")" : ""} |`));
} else console.log(JSON.stringify({ familien: zeilen.length, faelle: zahl }, null, 1));
