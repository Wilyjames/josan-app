#!/usr/bin/env node
// RECETTE-AN · COMPTE 1 — assemble les sorties JSON de recette.mjs (une par fuseau) en tableau Markdown :
// couverture (écrans où la V2 se voit, par profil) et défauts (clé, profil, écran, propriétaire), fuseaux fusionnés.
//   node scripts/recette-an-c1-1218/bericht.mjs --lauf UTC=<utc.json> --lauf Berlin=<ber.json> [--zuordnung <json>] > tableau.md
// La zuordnung (facultative) attribue un défaut reconnu par un motif de son détail : [{ muster, schluessel, eigner }].
import fs from "node:fs";

const laeufe = [];
for (let i = 0; i < process.argv.length; i++) if (process.argv[i] === "--lauf") { const [tz, f] = process.argv[i + 1].split("="); laeufe.push({ tz, j: JSON.parse(fs.readFileSync(f, "utf8")) }); }
const zi = process.argv.indexOf("--zuordnung");
const ZUORDNUNG = zi > 0 ? JSON.parse(fs.readFileSync(process.argv[zi + 1], "utf8")) : [];
const zuordnen = (m) => ZUORDNUNG.find((z) => new RegExp(z.muster).test(`${m.profil} ${m.schirm} ${m.art} ${m.detail}`)) || { schluessel: m.schluessel, eigner: "?" };
// Un écran est ATTEINT si l'adresse est la sienne (le MA : son onglet a répondu) et que son onglet/geste a répondu.
const ziel = (s) => "/" + s.id.split(">")[0];
const erreicht = (s) => (s.id.startsWith("ma/") || String(s.pfad || "").startsWith(ziel(s))) && (!s.griff || s.griff === "ok");
const kurz = (s) => s.replace("zwilling_regler>", "Steuerung›").replace("mein_zwilling", "Mein Zwilling").replace(">", "›");

const aus = [];
for (const { tz, j } of laeufe) aus.push(`- **${tz}** : ${j.beginn} → ${j.ende}, ${j.ergebnisse.length} passages (profil × largeur), ${j.schluessel.length} clés AN, ${j.maengel.filter((m) => m.schluessel !== "—").length} défaut(s), ${j.maengel.filter((m) => m.schluessel === "—").length} base(s) instable(s).`);
aus.push("", "### Couverture (largeur 1280 ; 390 identique sauf mention)", "", "| Profil | Écrans atteints où la V2 se voit avec les clés AN | Écrans non ouverts au profil (l'app reste ailleurs) |", "|---|---|---|");
const j0 = laeufe[0].j;
for (const e of j0.ergebnisse.filter((x) => x.profil.endsWith("@1280"))) {
  // Un écran est ATTEINT si l'adresse est la sienne et que son onglet/geste a répondu ; sinon le profil n'y a pas droit
  // (l'app reste sur l'écran précédent) — ce n'est pas un défaut de clé.

  const sicht = e.schirme.filter((s) => erreicht(s) && s.v2_sichtbar).map((s) => kurz(s.id));
  const nicht = e.schirme.filter((s) => !erreicht(s)).map((s) => kurz(s.id));
  aus.push(`| ${e.profil.replace("@1280", "")} | ${sicht.join(", ") || "—"} | ${nicht.join(", ") || "—"} |`);
}
aus.push("", "### Défauts", "", "| Clé | Profil | Écran | Constat | Fuseau(x) | Propriétaire |", "|---|---|---|---|---|---|");
const zeilen = new Map();
// Un défaut relevé sur un écran NON atteint est celui de l'écran où l'app est restée (déjà compté là) : il n'est pas répété.
let wiederholt = 0;
for (const { tz, j } of laeufe) for (const m of j.maengel) {
  const e = j.ergebnisse.find((x) => x.profil === m.profil); const sch = e && e.schirme.find((x) => x.id === m.schirm);
  if (sch && !erreicht(sch) && m.art !== "öffnet nicht") { wiederholt++; continue; }
  // Les Kennungen du banc (ERFUNDEN, mais en forme de nom) ne sont pas recopiées dans le rapport.
  const det = m.detail.replace(/\b[a-z]+-[a-z]+(?= \()/g, "‹Kennung›").replace(/localhost:\d+/g, "localhost").replace(/App-[\w-]+\.js:\d+:\d+/g, "App.js");
  const k = `${m.profil}|${m.schirm}|${m.art}|${det}`;
  if (!zeilen.has(k)) zeilen.set(k, { ...m, detail: det, tz: [] });
  zeilen.get(k).tz.push(tz);
}
for (const m of zeilen.values()) { const z = zuordnen(m);
  aus.push(`| ${z.schluessel} | ${m.profil} | ${kurz(m.schirm)} | ${m.art} : ${m.detail.replace(/\|/g, "/").slice(0, 180)} | ${m.tz.join(" + ")} | ${z.eigner} |`); }
if (!zeilen.size) aus.push("| — | — | — | aucun défaut | — | — |");
aus.push("", `(${wiederholt} relevé(s) sur des écrans non ouverts au profil, où l'app restait sur un écran déjà compté : non répétés.)`);
process.stdout.write(aus.join("\n") + "\n");
