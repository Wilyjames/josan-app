#!/usr/bin/env node
// ============================================================
//  HOTFIX LN-ZEITRAUM · 11.11.2026 — INVENTAIRE DU MÉNAGE, EN LECTURE SEULE.
//
//  Compte les LN vorbereitet et les Checklisten nés AUTOMATIQUEMENT du
//  Wochenplan et jamais utilisés (pas ouverts au sens « remplis », pas
//  signés, pas sortis, aucune décision, aucune affectation Tankbeleg / LN /
//  Rechnungsnummer) : combien, leur taille, la liste des ids.
//
//  N'ÉCRIT RIEN, NE SUPPRIME RIEN, N'APPELLE AUCUN RÉSEAU. Il lit des
//  FICHIERS d'export que A lui donne (copie de la valeur `state:dokumente`,
//  et facultativement le Verlauf et les cartes d'affectation). Le nettoyage
//  lui-même passe par l'app, derrière l'interrupteur `ln:menage` (AUS), avec
//  une confirmation explicite ; c'est A qui décide.
//
//  Usage :
//    node scripts/ln-menage-inventar.mjs --dokumente <dokumente.json>
//         [--verlauf <verlauf.json>] [--tankbeleg <tankbelegzuordnung.json>]
//         [--rechnung <rechnungzuordnung.json>] [--ln <ln.json>] [--ids]
// ============================================================
import { readFileSync } from "node:fs";
import process from "node:process";
import { menageInventar } from "../src/lib/lnZeitraum.js";

const args = process.argv.slice(2);
const arg = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const json = (p) => (p ? JSON.parse(readFileSync(p, "utf8")) : null);

const rohDok = json(arg("--dokumente"));
if (!rohDok) { console.error("--dokumente <datei.json> fehlt (Export der Valeur state:dokumente)"); process.exit(2); }
const dokumente = Array.isArray(rohDok) ? rohDok : (Array.isArray(rohDok.value) ? rohDok.value : Object.values(rohDok));

// Les ids que le Verlauf dit nés « Wochenplan (automatisch) » ou sous un motif du planFolger.
const autoIds = new Set();
const verlauf = json(arg("--verlauf"));
for (const e of Array.isArray(verlauf) ? verlauf : []) {
  const akteur = String((e && (e.akteur || (e.details && e.details.akteur))) || "").toLowerCase();
  const grund = String((e && e.details && e.details.grund) || "");
  const ref = e && (e.ref || (e.details && e.details.id));
  if (ref && (akteur === "wochenplan (automatisch)" || /aus dem aktuellen Wochenplan abgeleitet/i.test(grund))) autoIds.add(String(ref));
}

// Les ids de documents cités par une affectation (une pièce citée n'est jamais « unbenutzt »).
const zugeordneteIds = new Set();
const sammle = (x) => {
  if (!x || typeof x !== "object") return;
  for (const [k, v] of Object.entries(x)) {
    if (typeof v === "string" && /^dok-/.test(v) && /(dok|dokument|lnid|ln_id|id)$/i.test(k)) zugeordneteIds.add(v);
    else if (v && typeof v === "object") sammle(v);
  }
};
for (const f of ["--tankbeleg", "--rechnung", "--ln"]) sammle(json(arg(f)));

const inv = menageInventar(dokumente, { autoIds, zugeordneteIds });
const aus = { ...inv, unbenutzt: { ...inv.unbenutzt, ids: args.includes("--ids") ? inv.unbenutzt.ids : `(${inv.unbenutzt.ids.length} ids — mit --ids ausgeben)` } };
console.log(JSON.stringify(aus, null, 2));
