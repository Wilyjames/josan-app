#!/usr/bin/env node
// ============================================================
//  n°723 (M8 · nuit 22.11.2026, OUI CODER de M3, condition 4) — LE LEISTUNGSNACHWEIS AN / AUS DE
//  zeit:lnw_pause_deklariert_1122, EN LECTURE SEULE, SANS AUCUN MONTANT.
//
//  Le pendant LNW de scripts/daten/cmp-paie-nov.mjs. La paie ne lit pas lib/lnw.js (elle garde sa Pausenregel) :
//  le cmp-paie AN/AUS de cette clé doit dire IDENTIQUE (--apres-an zeit:lnw_pause_deklariert_1122 ; le calcul pose
//  la carte par lib/schalterKarte.js, que la clé lit). CET outil-ci regarde ce que la clé change VRAIMENT : les
//  lignes du LNW. Même discipline : aucune écriture, aucun nom, aucun maId, aucun montant ; les pauses elles-mêmes
//  ne s'impriment pas — seulement des NOMBRES de lignes et des md5.
//
//  USAGE : node scripts/daten/cmp-lnw-pause.mjs <eingabe.json> [--wurzel <arbre>]
//    eingabe.json = { einsaetze: [...], kunde: {...}, ist: { <id de l'Einsatz>: { von, bis, st|abgleich, pause } },
//                     heute: "AAAA-MM-JJ" } — DONNÉES INVENTÉES (banc) ; les lignes passent par lib/lnw.js#lnwZeilen
//    de l'arbre donné (défaut : ce dépôt), une fois clé absente (AUS), une fois clé « an » (AN).
//  CE QUI S'IMPRIME : lignes ; lignes avec une pause déclarée lisible sur un Ist « ok » ; déclarée ≠ règle ; dont
//  ramenées à la règle par le plancher légal ; lignes dont le DOCUMENT change (toute la ligne hors pauseQuelle /
//  pauseRegel / pauseAbweichung, champs d'information propres à AN) ; changées HORS « déclarée ≠ règle » (doit être
//  0) ; md5 AUS / AN ; VERDICT « SEULES LES LIGNES À PAUSE DÉCLARÉE ≠ RÈGLE CHANGENT : OUI | NON ».
//  Sortie : 0 OUI · 1 NON · 2 usage · 3 erreur (étape · classe, jamais le message).
// ============================================================
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO_STD = resolve(ICI, "..", "..");
export const SCHALTER = "zeit:lnw_pause_deklariert_1122";
export const INFO = ["pauseQuelle", "pauseRegel", "pauseAbweichung"];
const md5 = (s) => createHash("md5").update(s).digest("hex");
const txt = (v) => String(v == null ? "" : v).trim();
const istOk = (r) => !!r && txt(r.st != null ? r.st : r.abgleich) === "ok";

/** Le document d'une ligne : la ligne entière, sans les champs d'information propres à AN. */
export function dokumentZeile(z) { const o = { ...(z || {}) }; for (const k of INFO) delete o[k]; return o; }

/** Le calcul AUS / AN sur un arbre. Rend les nombres et les md5 — aucune valeur de ligne. */
//  `karte` : la carte des DEUX côtés (défaut : vide) ; `nurAn` : des clés EN PLUS du seul côté AN (témoin du banc :
//  une autre clé qui change le LNW doit rendre NON). La carte se pose par les deux lecteurs que lib/lnw.js lit
//  (lib/schalterKarte.js, et lib/lohn.js#lohnSchalterLeserSetzen pour lohn:lnw_bis_2400 / lohn:lnw_zuschlaege_wie_paie).
export async function cmpLnwPause({ einsaetze = [], kunde = null, ist = null, heute = null, wurzel = REPO_STD, karte = {}, nurAn = {} } = {}) {
  const imp = (p) => import(pathToFileURL(join(wurzel, p)).href);
  const { lnwZeilen, bruttoMinuten } = await imp("src/lib/lnw.js");
  const { schalterLeserSetzen } = await imp("src/lib/schalterKarte.js");
  const { lohnSchalterLeserSetzen } = await imp("src/lib/lohn.js");
  const { arbzgMindestPause, lnwPauseAbGilt } = await imp("src/lib/lnwPauseDeklariert.js");   // lnwPauseAbGilt : la borne du 01.12.2026 (M3 dsqm)
  const datumJe = new Map((einsaetze || []).map((e) => [e && e.id, e && e.datum]));
  const rechne = (k) => {
    schalterLeserSetzen(() => k); lohnSchalterLeserSetzen((n) => k[n] === "an");
    try { return lnwZeilen(einsaetze, { kunde, ist, heute }); } finally { schalterLeserSetzen(null); lohnSchalterLeserSetzen(null); }
  };
  const basis = { ...(karte || {}) }; delete basis[SCHALTER];
  const aus = rechne(basis), an = rechne({ ...basis, ...(nurAn || {}), [SCHALTER]: "an" });
  const anJe = new Map(an.zeilen.map((z) => [z.id, z]));
  let erklaert = 0, ungleich = 0, mindestGleich = 0, geaendert = 0, ausserhalb = 0;
  for (const za of aus.zeilen) {
    const zn = anJe.get(za.id);
    const rec = ist && za.id ? ist[za.id] : null;
    const regel = za.pause == null ? null : +za.pause;
    const brutto = za.von && za.bis ? bruttoMinuten(za.von, za.bis) : null;
    const d = rec && istOk(rec) && kunde && kunde.lnwMitIstzeiten === true && za.helfer !== true && regel != null && (typeof lnwPauseAbGilt !== "function" || lnwPauseAbGilt(datumJe.get(za.id)))
      && rec.pause != null && txt(rec.pause) !== "" && Number.isInteger(+rec.pause) && +rec.pause >= 0 && brutto != null && +rec.pause < brutto ? +rec.pause : null;
    const istUngleich = d != null && d !== regel;
    if (d != null) erklaert++;
    if (istUngleich) { ungleich++; if (Math.max(d, arbzgMindestPause(brutto)) === regel) mindestGleich++; }
    const anders = JSON.stringify(dokumentZeile(za)) !== JSON.stringify(dokumentZeile(zn));
    if (anders) { geaendert++; if (!istUngleich) ausserhalb++; }
  }
  const zeilenZahlGleich = aus.zeilen.length === an.zeilen.length && aus.zeilen.every((z) => anJe.has(z.id));
  const ok = zeilenZahlGleich && ausserhalb === 0 && geaendert === ungleich - mindestGleich && aus.blockiert === an.blockiert;
  return {
    lignes: aus.zeilen.length, erklaert, ungleich, mindestGleich, geaendert, ausserhalb, zeilenZahlGleich,
    blockiertGleich: aus.blockiert === an.blockiert,
    signale: an.offen.filter((o) => String(o && o.feld).startsWith("pause_")).length,
    md5Aus: md5(JSON.stringify(aus.zeilen.map(dokumentZeile))), md5An: md5(JSON.stringify(an.zeilen.map(dokumentZeile))),
    verdict: ok ? "OUI" : "NON",
  };
}

/** Le rapport, texte : des nombres et des md5, rien d'autre. */
export function bericht(r) {
  return [
    `cmp-lnw-pause · clé ${SCHALTER} · AUS (absente) contre AN (« an »)`,
    `lignes ${r.lignes} · pause déclarée lisible sur Ist « ok » ${r.erklaert} · déclarée ≠ règle ${r.ungleich} (dont ramenées à la règle par le plancher légal ${r.mindestGleich})`,
    `lignes dont le document change ${r.geaendert} · hors « déclarée ≠ règle » ${r.ausserhalb} · signaux « Pause prüfen » ${r.signale} · blocage identique ${r.blockiertGleich ? "oui" : "non"}`,
    `md5 AUS ${r.md5Aus} · md5 AN ${r.md5An}`,
    `VERDICT : SEULES LES LIGNES À PAUSE DÉCLARÉE ≠ RÈGLE CHANGENT : ${r.verdict}`,
  ].join("\n");
}

const klasse = (e) => { const n = (e && e.constructor && e.constructor.name) || "Error"; return /^[A-Za-z][A-Za-z0-9_]{0,40}$/.test(n) ? n : "Error"; };
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const wi = args.indexOf("--wurzel");
  const wurzel = wi >= 0 ? resolve(args[wi + 1] || "") : REPO_STD;
  const datei = args.filter((a, i) => !(wi >= 0 && (i === wi || i === wi + 1)) && !a.startsWith("--"))[0];
  if (!datei || args.includes("--help")) { process.stdout.write("usage : node scripts/daten/cmp-lnw-pause.mjs <eingabe.json> [--wurzel <arbre>]\n  Lecture seule ; aucun nom, aucun montant, aucune pause imprimée : nombres de lignes, md5, verdict.\n  Sortie : 0 OUI · 1 NON · 2 usage · 3 erreur.\n"); process.exit(datei ? 0 : 2); }
  let etappe = "lecture";
  try {
    const ein = JSON.parse(readFileSync(datei, "utf8"));
    etappe = "calcul";
    for (const m of ["log", "info", "warn", "error", "debug"]) console[m] = () => {};
    const r = await cmpLnwPause({ ...ein, wurzel });
    process.stdout.write(bericht(r) + "\n");
    process.exit(r.verdict === "OUI" ? 0 : 1);
  } catch (e) { process.stdout.write(`VERDICT : NON / ERREUR — étape ${etappe} · ${klasse(e)}\n`); process.exit(3); }
}
