#!/usr/bin/env node
// =============================================================================
// SIGNALE SICHTBAR (fenêtre DOSSIER, 18.12.2026, ordre du Chef « tous les Signale visibles ») — pour CHAQUE type de
// src/modules/signale1216/signalPlan.js (source unique, entrées C2 déjà fusionnées comprises) :
//  (a) qui le reçoit (an, 1er palier ; paliers +vertretung +GF) ;
//  (b) où il apparaît : Glocke (seulement s'il a un ÉMETTEUR : une source d'avant reprise — `vorher` —, ou son type cité par une
//      migration ou par le code client hors signalPlan.js), « Meine Signale » de Mein Zwilling (anbindung.js meinZwillingSignale :
//      signaleFuerProfil, profils du bureau seulement), l'intérieur « Signale » du Planspiel (planspiel1215/lesen/innen/signale.js,
//      tout le catalogue hors paie), et les écrans qui citent le type en clair ;
//  (c) ouvre-t-il un intérieur (pas du catalogue posé → intérieur du pas dans le Planspiel) ou un dossier (`link`) ;
//  (d) la clé qui le porte (concept:signale_v2_1216 pour tous, + `schalter` propre), son état en prod (relevé du bus) et sa
//      présence dans une liste d'allumage (pose l, pose l reste, pose m ; pose n : nicht gelesen tant qu'absente du bus).
// Écrit docs/plan-1217/audit/SIGNALE-SICHTBAR.md. Lecture seule : aucune écriture ailleurs, aucun réseau.
// PAIE : aucun fichier de paie n'est ouvert (lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, src/lib/woche.js,
// vertretungQuelle.js, lohnPruefung.js : sautés SANS lecture) ; un signal de Lohn est écrit « Lohn: manuell ».
// Usage : node scripts/signale-1218/sichtbarkeit.mjs [--check]
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { SIGNALE, SIGNALE_V2_SCHALTER, BUERO, paliersVon } from "../../src/modules/signale1216/signalPlan.js";
import { zeilen } from "../adapt-jumeau-1216/katalog-sql.mjs";
import { motorId } from "../../src/lib/zwilling/motorId1217.js";

const R = process.cwd();
const ZIEL = path.join(R, "docs/plan-1217/audit/SIGNALE-SICHTBAR.md");
const BUS = "origin/reprise/plan-1217";
const PLANSPIEL_SCHALTER = "planspiel:innen_signale_1218";

// ---------- fichiers lus (jamais la paie) ----------
const PAIE_NOM = /^(lohn|lohnsaetze|lohnPruefung)|^AbwesenheitenView\.jsx$|^vertretungQuelle\.js$|^maLohnSicht\.js$/i;   // I154j : maLohnSicht.js manquait
const paie = (rel) => PAIE_NOM.test(path.basename(rel)) || /^src\/modules\/lohn\//.test(rel) || /^src\/lib\/lohn/.test(rel) || rel === "src/lib/woche.js";
function dateien(dir, endungen) {
  const out = [];
  const lauf = (d) => {
    for (const e of fs.readdirSync(path.join(R, d), { withFileTypes: true })) {
      const rel = `${d}/${e.name}`;
      if (e.isDirectory()) { if (!["node_modules", "__tests__", "dist"].includes(e.name)) lauf(rel); continue; }
      if (paie(rel)) continue;                                   // jamais ouvert
      if (endungen.some((x) => e.name.endsWith(x)) && !/\.test\./.test(e.name)) out.push(rel);
    }
  };
  lauf(dir);
  return out.sort();
}
const MIG = dateien("supabase/migrations", [".sql"]).map((f) => [f, fs.readFileSync(path.join(R, f), "utf8")]);
const QUELLE = "src/modules/signale1216/signalPlan.js";
const SRC = dateien("src", [".js", ".jsx"]).filter((f) => f !== QUELLE && !f.includes("/signale1216/signalPlan")).map((f) => [f, fs.readFileSync(path.join(R, f), "utf8")]);

// ---------- états de clés (bus, lecture seule) ----------
const bus = (p) => { try { return execFileSync("git", ["show", `${BUS}:${p}`], { cwd: R, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return null; } };
const prodRoh = bus("docs/plan-1217/einstellung/read_from-prod.json");
let PROD = null;
try { let j = prodRoh ? JSON.parse(prodRoh) : null; if (Array.isArray(j)) j = j[0]; PROD = j && typeof j === "object" ? (j.value && typeof j.value === "object" ? j.value : j) : null; } catch { PROD = null; }
const LISTEN = [["pose l", "docs/plan-1217/allumage-pose-l.md"], ["pose l reste", "docs/plan-1217/allumage-pose-l-reste.md"], ["pose m", "docs/plan-1217/allumage-pose-m.md"], ["pose n", "docs/plan-1217/allumage-pose-n.md"]]
  .map(([n, p]) => { const t = bus(p); return { n, gelesen: t != null, keys: new Set(t ? [...t.matchAll(/`([a-z0-9_]+:[a-z0-9_]+)`/g)].map((m) => m[1]) : []) }; });
const prodWert = (k) => (PROD == null ? "nicht gelesen" : PROD[k] === "an" ? "an" : "AUS");
const listenVon = (k) => LISTEN.filter((l) => l.keys.has(k)).map((l) => l.n);

// ---------- pas du catalogue posé (même porte que K6) ----------
const SCHRITTE = new Set(zeilen().map((r) => `${r.ablauf_id}#${r.nr}`));
const mSchritt = (ref) => { const [a, n] = String(ref).split("#"); return `${motorId(a)}#${n}`; };

// ---------- écrans (le chemin dit l'écran) ----------
function ecran(f) {
  const m = f.match(/^src\/modules\/v2\/ansicht\/([a-z0-9]+)\//); if (m) return `V2 ${m[1]}`;
  if (f.startsWith("src/modules/planspiel1215/host/pupitre/")) return "Pupitre";
  if (f.startsWith("src/modules/planspiel1215/")) return "Planspiel";
  if (f.startsWith("src/modules/notifications/")) return "Glocke";
  if (f.startsWith("src/modules/zwillingRegler/")) return "Zwilling-Regler";
  if (f.startsWith("src/modules/v2/")) return null;              // moteurs V2 (pas un écran)
  if (/\.jsx$/.test(f)) return path.basename(f, ".jsx");
  return null;
}
const wort = (typ) => new RegExp(`["'\`]${typ}["'\`]`);

const istLohn = (s) => s.an.includes("lohn");
const zeilenOut = SIGNALE.map((s) => {
  const re = wort(s.typ);
  const mig = MIG.filter(([, t]) => re.test(t)).map(([f]) => path.basename(f, ".sql"));
  const cli = SRC.filter(([, t]) => re.test(t)).map(([f]) => f);
  const emitter = (s.vorher || []).length ? "vorher" : mig.length ? "serveur" : cli.some((f) => !ecran(f)) ? "client" : null;
  const buero = s.an.filter((p) => BUERO.includes(p));
  const mz = s.ablauf === "*" ? ["tout le bureau (« * »)"] : buero.filter((p) => p !== "lohn");
  const screens = [...new Set(cli.map(ecran).filter(Boolean))].filter((x) => !(emitter && x === "Glocke"));
  const pas = s.ablauf && s.ablauf !== "*" ? SCHRITTE.has(mSchritt(s.ablauf)) : null;
  const innen = s.link ? "dossier" : s.ablauf === "*" ? "pas (tout pas qui attend)" : pas ? "pas" : null;
  const schluessel = [SIGNALE_V2_SCHALTER, ...(s.schalter ? [s.schalter] : [])];
  const plaetze = [emitter ? "Glocke" : null, mz.length ? "Mein Zwilling" : null, ...screens].filter(Boolean);
  return { s, emitter, mz, screens, innen, schluessel, plaetze, lohn: istLohn(s), stufen: paliersVon(s).stufen.map((x) => x.an) };
});

// ---------- rendu ----------
const L = [];
const code = (x) => `\`${x}\``;
L.push("# SIGNALE · jeder Signaltyp hat einen sichtbaren Platz ? (GÉNÉRÉ)");
L.push("");
L.push("> Généré par `node scripts/signale-1218/sichtbarkeit.mjs` — ne pas modifier à la main. `--check` vérifie qu'il est à jour.");
L.push(`> Source : ${code(QUELLE)} (${SIGNALE.length} types). États : ${code(`${BUS}:docs/plan-1217/einstellung/read_from-prod.json`)} (${PROD ? "lu" : "nicht gelesen"}) ; listes d'allumage : ${LISTEN.map((l) => `${l.n} ${l.gelesen ? "lue" : "nicht gelesen"}`).join(", ")}.`);
L.push("> Places comptées : **Glocke** (seulement avec un émetteur : source d'avant `vorher`, type cité par une migration ou par le code client) · **Mein Zwilling** « Meine Signale » (profils du bureau de `an`, Lohn exclu) · écrans qui citent le type. L'intérieur « Signale » du Planspiel montre tout le catalogue hors paie sous `planspiel:innen_signale_1218` (" + prodWert(PLANSPIEL_SCHALTER) + " en prod) : il n'est pas compté comme place, c'est un catalogue.");
L.push("> Paie : aucun fichier de paie ouvert ; un signal qui va à Lohn est écrit « Lohn: manuell ».");
L.push("");
const ohnePlatz = zeilenOut.filter((z) => !z.plaetze.length);
const ohneInnen = zeilenOut.filter((z) => !z.innen);
const nurSonder = zeilenOut.filter((z) => !z.mz.length && z.s.an.some((p) => !BUERO.includes(p)));
const ohneSender = zeilenOut.filter((z) => !z.emitter);
L.push("## Bilan");
L.push("");
L.push(`- ${SIGNALE.length} types · **${ohnePlatz.length} sans aucune place visible** · ${ohneInnen.length} sans intérieur ni dossier · ${ohneSender.length} sans émetteur (ne sonnent jamais) · ${nurSonder.length} adressés seulement à un rôle (traeger, jedes, mitarbeiter, auftraggeber) : absents de « Meine Signale ».`);
L.push(`- Clé maîtresse ${code(SIGNALE_V2_SCHALTER)} : ${prodWert(SIGNALE_V2_SCHALTER)} en prod.`);
L.push("");
const PROPRIO = (z) => {
  if (z.s.schalter) {
    const k = z.s.schalter;
    if (/v2_ausfuehrung_1218/.test(k)) return "DOSSIER (R4)";
    if (/_1219$/.test(k)) return "compte 2 (montage de l'émetteur, pose n)";
    if (/signal_trous/.test(k)) return "C8 K7";
    return "propriétaire de la clé";
  }
  return "SIGNALE 1216 (signalPlan / anbindung)";
};
const trou = (z) => [!z.plaetze.length ? "aucune place" : null, !z.emitter ? "aucun émetteur (ne sonne jamais)" : null, !z.innen ? "sans intérieur ni dossier" : null].filter(Boolean).join(" · ");
const istTrou = (z) => !z.plaetze.length || !z.innen || !z.emitter;
L.push("## Trous (à router vers le propriétaire)");
L.push("");
L.push("| Type | Reçu par | Trou | Clé (prod · listes) | Propriétaire |");
L.push("|---|---|---|---|---|");
for (const z of zeilenOut.filter(istTrou)) {
  const k = z.s.schalter ? `${code(z.s.schalter)} (${prodWert(z.s.schalter)} · ${listenVon(z.s.schalter).join(", ") || "aucune liste"})` : `${code(SIGNALE_V2_SCHALTER)} seule`;
  L.push(`| ${code(z.s.typ)}${z.lohn ? " (Lohn: manuell)" : ""} | ${z.s.an.join(", ")} | ${trou(z)} | ${k} | ${PROPRIO(z)} |`);
}
L.push("");
L.push("### Lecture des trous (relue dans le code, rien corrigé hors de mes fichiers)");
L.push("");
const LECTURE = {
  entscheidung_auftrag: "Place : la ligne de SON dossier dans « Ausführung der Entscheidungen » (V2Ausfuehrung.jsx, data-signal, fenêtre DOSSIER, clé AUS). Reste : AUCUNE ligne de Glocke n'est créée — aucun émetteur serveur. À faire (fond, hors de ce lot) : émettre une notification au porteur du pas quand un ordre de clé « v2dossier:% » passe à wartet_ja, einspruch_frist ou fehler (Vernetzung / migration signaux). Propriétaire : VERNETZUNG + SIGNALE serveur.",
  bg_anzeige_frist: "Sonne (n3-bg-frist) ; sans pas par construction : la BG-Anzeige se fait hors de l'app. Intérieur possible : la fiche de l'accident (Verwaltung). Propriétaire : SIGNALE 1216.",
  push_fehlt: "Sonne ; technique, chaque compte pour lui-même : l'intérieur naturel est le réglage Push du compte. Propriétaire : SIGNALE 1216 / Komm.",
  kv_spiegel_fehler: "Sonne (alarme serveur) ; technique, Admin seul : l'intérieur naturel est l'écran de diagnostic KV. Propriétaire : SIGNALE 1216 / Admin.",
  dauerauftrag: "Sonne (smart-dauerauftraege) ; un ordre posé par soi-même, sans Ablauf : l'intérieur naturel est la liste des Daueraufträge. Propriétaire : SIGNALE 1216.",
  nachricht: "Sonne (chat, team, dispo, WhatsApp) ; communication sans Ablauf : l'intérieur naturel est la conversation. Propriétaire : SIGNALE 1216 / Komm.",
};
for (const z of zeilenOut.filter(istTrou)) L.push(`- ${code(z.s.typ)} : ${LECTURE[z.s.typ] || "nicht gelesen (aucune lecture écrite pour ce type) : à relire par son propriétaire."}`);
L.push("");
L.push("## À noter (pas un trou) : adressés à un rôle, pas à un profil du bureau");
L.push("");
L.push("« Meine Signale » (Mein Zwilling) liste les signaux par PROFIL du bureau : un signal adressé à `traeger`, `auftraggeber`, `jedes` ou `mitarbeiter` n'y figure pour aucun profil. La personne le reçoit dans sa Glocke (émetteur présent) ; un Mitarbeiter n'a pas Mein Zwilling.");
L.push("");
L.push(nurSonder.map((z) => `${code(z.s.typ)} (${z.s.an.join(", ")}${z.emitter ? "" : " — SANS émetteur"})`).join(" · "));
L.push("");
L.push("## Tous les types");
L.push("");
L.push("| Type | (a) Reçu par · paliers | (b) Places | (c) Intérieur | (d) Clés |");
L.push("|---|---|---|---|---|");
for (const z of zeilenOut) {
  const b = [z.emitter ? `Glocke (${z.emitter})` : null, z.mz.length ? `Mein Zwilling: ${z.mz.join(", ")}` : null, ...z.screens].filter(Boolean).join(" · ") || "—";
  const c = z.innen === "dossier" ? `dossier ${code(z.s.link)}` : z.innen ? `${z.innen} ${code(z.s.ablauf)}` : z.s.ablauf ? `pas absent du catalogue ${code(z.s.ablauf)}` : "— (sans pas : " + (z.s.ohneAblauf || "").slice(0, 80) + ")";
  const d = z.schluessel.map((k) => `${code(k)} ${prodWert(k)}${listenVon(k).length ? ` [${listenVon(k).join(", ")}]` : ""}`).join(" + ");
  L.push(`| ${code(z.s.typ)}${z.lohn ? " (Lohn: manuell)" : ""} | ${z.s.an.join(", ")} · ${z.stufen.join(" → ")} | ${b} | ${c} | ${d} |`);
}
L.push("");
const inhalt = `${L.join("\n")}\n`;
if (process.argv.includes("--check")) {
  const ist = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : "";
  if (ist !== inhalt) { console.error("SIGNALE-SICHTBAR.md n'est pas à jour : node scripts/signale-1218/sichtbarkeit.mjs"); process.exit(1); }
  console.log("à jour"); process.exit(0);
}
fs.mkdirSync(path.dirname(ZIEL), { recursive: true });
fs.writeFileSync(ZIEL, inhalt);
console.log(`${SIGNALE.length} types · ${ohnePlatz.length} sans place · ${ohneInnen.length} sans intérieur · ${ohneSender.length} sans émetteur · ${nurSonder.length} rôle seul`);
