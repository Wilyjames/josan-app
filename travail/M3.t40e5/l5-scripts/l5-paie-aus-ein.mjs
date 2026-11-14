#!/usr/bin/env node
// ============================================================
//  L5 paie · AUS CONTRE EIN, EN LECTURE SEULE (M3.t40e5, 14.11.2026, ordre B1 du propriétaire via M4).
//
//  Pour UNE clé de paie, calcule chaque mois DEUX fois avec le code de l'app, sur un export JSON
//  (export.sql) : clé forcée à AUS, puis clé forcée à EIN ; tout le reste de la carte read_from
//  vaut ce que dit l'export. Compare personne par personne.
//
//  NE SE CONNECTE À RIEN. Lit un fichier, écrit un fichier privé, imprime un résumé.
//    · le résumé (stdout) : le nombre de personnes touchées par mois et les champs en cause.
//      Jamais un nom, jamais un montant : c'est lui seul qui va sur le bus ;
//    · le détail (--sortie-privee) : un CSV avec noms et montants. Le script REFUSE de l'écrire
//      dans un dossier qui est (ou est sous) un dépôt git — donc jamais dans le bus.
//
//  Le calcul suit les mêmes portes que src/modules/lohn/lnAbgleichVergleich.js#rechne
//  (berechneLohnMonat, statusMapAlle, kategorienAusDaten, azkAuszahlungJeMa, bueroLohnMonat).
//  Limites déclarées : voir LISEZMOI.md §Limites (pas d'Ausgleich de mois rouvert, pas de Zeitbefund).
//
//  Aufruf :
//    node l5-paie-aus-ein.mjs --cle <clé> --export <export.json> --app <checkout du code en prod>
//         --sortie-privee <fichier.csv hors dépôt> [--monate 2026-10,2026-11,2026-12] [--bis AAAA-MM-JJ]
// ============================================================
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const opt = (n, std = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : std; };
const stop = (msg) => { console.error("ARRÊT : " + msg); process.exit(2); };

/** Les clés de calcul, leur forceur (true/false force, null rend la main à la carte). */
export const CLES = {
  "lohn:bestaetigt_ein_richter": { mod: "src/modules/lohn/bestaetigtRichter.js", setzen: "bestaetigtEinRichterSetzen" },
  "lohn:feiertag_stundengenau": { mod: "src/lib/lnOptimierung.js", setzen: "feiertagStundengenauSetzen" },
  "lohn:minijob_baustelle_mindest": { mod: "src/modules/lohn/minijobMindest.js", setzen: "minijobBaustelleMindestSetzen" },
  "lohn:urlaub_ohne_vertrag_unbezahlt": { mod: "src/lib/vertrag.js", setzen: "urlaubOhneVertragUnbezahltSetzen" },
};
const GARDES = {
  "lohn:abrechnung_nur_lohn": "garde serveur (déclencheur) : jouer garde-abrechnung-nur-lohn.sql",
  "buero:alter_monat_sperre": "garde serveur (déclencheur) : jouer garde-buero-alter-monat-sperre.sql",
};
const FELDER = ["stunden", "grundlohn", "zuschlaege", "abwesenheiten", "aufstockung", "azk", "brutto", "vma"];
const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Un dossier est-il dans un dépôt git ? (on remonte jusqu'à la racine) */
export function imDepot(datei) {
  let d = dirname(resolve(datei));
  for (;;) { if (existsSync(join(d, ".git"))) return d; const p = dirname(d); if (p === d) return null; d = p; }
}

async function laden(app) {
  const imp = (p) => import(pathToFileURL(join(app, p)).href);
  const [lohn, woche, quelle, logic, nachweis, azk, buero, eb, fmt, flag] = await Promise.all([
    imp("src/lib/lohn.js"), imp("src/lib/woche.js"), imp("src/modules/lohn/lohnMonatQuelle.js"), imp("src/modules/lohn/logic.js"),
    imp("src/modules/lohn/nachweis.js"), imp("src/modules/lohn/azkAuszahlungMonat.js"), imp("src/modules/lohn/buero.js"),
    imp("src/lib/einsatzbereich.js"), imp("src/lib/format.js"), imp("src/data/backendFlag.js")]);
  const forceur = {};
  for (const [k, c] of Object.entries(CLES)) { const m = await imp(c.mod); if (typeof m[c.setzen] !== "function") stop(`${c.mod} n'exporte pas ${c.setzen} : ce checkout n'a pas la clé ${k}`); forceur[k] = m[c.setzen]; }
  if (typeof flag._readFromFuerBank !== "function") stop("src/data/backendFlag.js n'exporte pas _readFromFuerBank");
  return { lohn, woche, quelle, logic, nachweis, azk, buero, eb, fmt, flag, forceur };
}

/** Un passage : toutes les lignes (baustelle + büro) de chaque mois, clé déjà forcée par l'appelant. */
export function rechne(M, keys, monate, heute) {
  const { normSd } = M.lohn, { unpackWeek } = M.woche, { lohnEinsaetzeAus, lohnMonatKonfig } = M.quelle;
  const { berechneLohnMonat, statusMapAlle, zaehltMit } = M.logic, { kategorienAusDaten } = M.nachweis;
  const { azkAuszahlungJeMa } = M.azk, { bueroLohnMonat, bueroKategorienJeMa } = M.buero;
  const { baustellenPersonal } = M.eb, { namensSchluessel } = M.fmt;
  const sd = normSd({ ...(keys["app:stammdaten"] || {}), ...(keys["state:lohnsaetze"] || {}) });
  const weeks = (keys["plan:index"] || []).map((t) => keys["plan:week:" + t]).filter(Boolean).map((w) => (w.blocks && w.blocks[0] && w.blocks[0].days ? w : unpackWeek(w)));
  const data = { weeks, stammdaten: sd };
  const einsaetze = lohnEinsaetzeAus(data).map((e) => ({ ...e }));
  const konfig = lohnMonatKonfig(keys["state:lohnkonfig"] || {}, heute);
  const statusMap = konfig.nurBestaetigt ? statusMapAlle(data, keys["state:conf"] || {}, keys["state:conf2"] || {}) : null;
  const ist = keys["state:ist"] || {}, antraege = keys["state:antraege"] || [];
  const schulungen = ((keys["state:verwaltung"] || {}).schulungen) || [];
  const feiertage = (sd.zuschlaege && sd.zuschlaege.feiertage) || [];
  const gezaehlt = einsaetze.filter((e) => zaehltMit(e, konfig, statusMap));
  const merk = keys["state:nachweis"] || {}, azkKorrekturen = keys["state:azkkorrektur"] || [], azkEinstellungen = keys["state:azkeinstellungen"] || [];
  const buero = keys["state:buero"] || [], bkonfig = keys["state:buerokonfig"] || {};
  const sonderfaelle = keys["state:lohnsonderfall"] || undefined;
  const katCache = new Map();
  const kategorienJeMaFuer = (m) => {
    if (katCache.has(m)) return katCache.get(m);
    const map = new Map();
    for (const ma of baustellenPersonal(sd.mitarbeiter || [])) { const k = kategorienAusDaten({ monat: m, ma, antraege, schulungen, feiertage, einsaetze: gezaehlt, sd }); if (k.length) map.set(namensSchluessel(ma.name), k); }
    katCache.set(m, map); return map;
  };
  const out = {};
  for (const monat of monate) {
    const azk = azkAuszahlungJeMa({ monat, sd, einsaetze: gezaehlt, kategorienJeMaFuer, ist, azkEinstellungen, azkKorrekturen, merk, personal: baustellenPersonal(sd.mitarbeiter || []) });
    const res = berechneLohnMonat({ einsaetze, sd, konfig, ist, monat, statusMap, kategorienJeMa: kategorienJeMaFuer(monat), azkAuszahlungJeMa: azk, sonderfaelle });
    const z = {};
    for (const A of res.rows || []) z["baustelle|" + namensSchluessel(A.name)] = { bereich: "baustelle", name: A.name, stunden: R2((A.netMin || 0) / 60),
      grundlohn: R2(A.grund), zuschlaege: R2(A.zuschlagSum), abwesenheiten: R2(A.katBetrag), aufstockung: R2(A.mindest), azk: R2(A.azkAuszahlung), brutto: R2(A.brutto), vma: R2(A.vma) };
    const bk = bueroKategorienJeMa({ sd, monat, eintraege: buero, antraege, schulungen, konfig: bkonfig, einsaetze: gezaehlt });
    for (const [maId, b] of Object.entries(bueroLohnMonat(buero, sd, monat, bkonfig, bk) || {})) {
      const ma = (sd.mitarbeiter || []).find((m) => m && m.id === maId); const abw = (b.abwesenheit && b.abwesenheit.betrag) || 0;
      z["buero|" + maId] = { bereich: "buero", name: (ma && ma.name) || maId, stunden: R2(b.stunden), grundlohn: R2(b.betrag - abw), zuschlaege: 0, abwesenheiten: R2(abw), aufstockung: 0, azk: 0, brutto: R2(b.betrag), vma: 0 };
    }
    out[monat] = z;
  }
  return out;
}

/** AUS contre EIN pour une clé. Rend { zeilen (privé), resume (bus) }. */
export function ausGegenEin(M, { cle, keys, readFrom, monate, heute }) {
  M.flag._readFromFuerBank(readFrom || {});
  const setzen = M.forceur[cle];
  let aus, ein;
  try { setzen(false); aus = rechne(M, keys, monate, heute); setzen(true); ein = rechne(M, keys, monate, heute); }
  finally { setzen(null); M.lohn.normSd({ ...(keys["app:stammdaten"] || {}), ...(keys["state:lohnsaetze"] || {}) }); }
  const zeilen = [], resume = { cle, carteProd: (readFrom || {})[cle] === "an" ? "an" : "AUS", mois: {} };
  for (const monat of monate) {
    const a = aus[monat] || {}, e = ein[monat] || {}; const touche = new Set(); const champs = new Set(); let lignes = 0;
    for (const k of [...new Set([...Object.keys(a), ...Object.keys(e)])].sort()) {
      const x = a[k] || null, y = e[k] || null; const diff = FELDER.filter((f) => R2(x && x[f]) !== R2(y && y[f]));
      if (!x || !y) diff.push("ligne"); if (!diff.length) continue;
      lignes++; touche.add(k); diff.forEach((f) => champs.add(f));
      const z = { monat, bereich: (x || y).bereich, name: (x || y).name, champs: diff.join(",") };
      for (const f of FELDER) { z[f + "Aus"] = x ? x[f] || 0 : 0; z[f + "Ein"] = y ? y[f] || 0 : 0; }
      z.differenzBrutto = R2(z.bruttoEin - z.bruttoAus); zeilen.push(z);
    }
    resume.mois[monat] = { personnes: touche.size, personnesCalculees: new Set([...Object.keys(a), ...Object.keys(e)]).size, champs: [...champs].sort() };
  }
  return { zeilen, resume };
}

export function csv(zeilen) {
  const K = ["monat", "bereich", "name", "champs", ...FELDER.flatMap((f) => [f + "Aus", f + "Ein"]), "differenzBrutto"];
  const zelle = (v) => (typeof v === "number" ? String(v).replace(".", ",") : `"${String(v == null ? "" : v).replace(/"/g, '""')}"`);
  return "﻿" + [K.join(";"), ...zeilen.map((z) => K.map((k) => zelle(z[k])).join(";"))].join("\n") + "\n";
}

async function main() {
  const cle = opt("--cle"), exportDatei = opt("--export"), app = opt("--app"), privat = opt("--sortie-privee");
  if (!cle) stop("--cle manque. Clés de calcul : " + Object.keys(CLES).join(", "));
  if (GARDES[cle]) stop(`${cle} n'est pas une clé de calcul : ${GARDES[cle]}`);
  if (!CLES[cle]) stop(`clé inconnue ${cle}. Clés de calcul : ${Object.keys(CLES).join(", ")}`);
  if (!exportDatei || !existsSync(exportDatei)) stop("--export <fichier JSON de export.sql> manque ou n'existe pas");
  if (!app || !existsSync(join(app, "src/modules/lohn/logic.js"))) stop("--app <checkout du code EN PROD> manque ou n'est pas un checkout de l'app");
  if (!privat) stop("--sortie-privee <fichier.csv> manque (le détail nominatif n'est jamais imprimé)");
  const depot = imDepot(privat);
  if (depot) stop(`--sortie-privee est dans un dépôt git (${depot}) : choisis un dossier hors dépôt (ex. ~/l5-prive/)`);
  if (existsSync(privat) && statSync(privat).isDirectory()) stop("--sortie-privee est un dossier : donne un nom de fichier");
  const monate = String(opt("--monate", "2026-10,2026-11,2026-12")).split(",").map((s) => s.trim()).filter((m) => /^\d{4}-\d{2}$/.test(m)).sort();
  if (!monate.length) stop("--monate : AAAA-MM[,AAAA-MM…]");
  const heute = opt("--bis", null);
  let roh = readFileSync(exportDatei, "utf8").trim();
  if (!roh.startsWith("{")) roh = (roh.split("\n").find((l) => l.trim().startsWith('{"typ"')) || "").trim();   // psql sans -q : lignes BEGIN / ROLLBACK autour
  let exp; try { exp = JSON.parse(roh); } catch { stop("l'export n'est pas le JSON d'export.sql (psql -qAt -f export.sql -o <fichier>)"); } roh = null;
  const keys = exp && exp.keys ? exp.keys : null; if (!keys || !keys["app:stammdaten"]) stop("l'export n'a pas de clés (app:stammdaten absent) : relancer export.sql");
  const M = await laden(resolve(app));
  const { zeilen, resume } = ausGegenEin(M, { cle, keys, readFrom: exp.read_from || {}, monate, heute });
  writeFileSync(privat, csv(zeilen), { mode: 0o600 });
  // ---- RÉSUMÉ POUR LE BUS : nombres et noms de champs seulement ----
  console.log(`L5 ${cle} · carte de l'export : ${resume.carteProd} · export du ${exp.le || "?"} · bis ${heute || "sans borne"}`);
  for (const m of monate) { const r = resume.mois[m]; console.log(`  ${m} : ${r.personnes} personne(s) touchée(s) sur ${r.personnesCalculees} · champs : ${r.champs.length ? r.champs.join(", ") : "aucun"}`); }
  console.log(`  détail privé : ${zeilen.length} ligne(s) dans le fichier --sortie-privee (hors bus)`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main().catch((e) => { console.error("ERREUR : " + (e && e.message ? e.message.split("\n")[0] : e)); process.exit(1); });
