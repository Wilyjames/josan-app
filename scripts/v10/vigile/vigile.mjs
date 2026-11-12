// ============================================================
//  V10 · LE VIGILE : LA VORAUSSICHT (concept 9) — version 1.
//
//  « Le futur joue chaque nuit, en local, a zero token, sur le vrai
//  moteur et jamais sur une copie approximative. » Le Vigile importe
//  les MOTEURS DE L'APP (dokumenteVon, tuevInfo) — jamais une
//  reimplementation : deux moteurs finissent par diverger.
//
//  CE QU'IL SURVEILLE, version 1 (le cas fondateur en tete : un regime
//  strict et deux documents au coffre ont bloque les 69 d'un coup,
//  decouvert des semaines trop tard — le Vigile l'aurait dit LE JOUR
//  du reglage, avec les dates) :
//   · les documents PFLICHT : qui devient implanifiable, quand ;
//   · les echelons TÜV des vehicules (l'echelle decidee : 60/30/7) ;
//   · le Verfall des conges au 30.03 (Wortlaut 144).
//  La capacite, les compteurs d'Überzeit, l'argent et le materiel sont
//  les prochains echelons — nommes pour n'etre jamais oublies.
//
//  LA MORGENLAGE : ce qui casse sous SEPT jours (date exacte, geste
//  qui l'evite), ce qui casse sous l'horizon, et ce qui a change
//  depuis hier. Une alerte deja donnee ne se repete pas ; une alerte
//  reglee disparait EN LE DISANT — les deux par le journal de
//  Voraussicht (registre append only du Greffier).
//
//  PREVENIR N'EST PAS DECIDER : le Vigile ne replanifie rien, ne
//  debloque rien, ne regle rien. L'horizon et les destinataires de la
//  Morgenlage appartiennent a le propriétaire (concept 15) — 90 jours est une
//  proposition datee du 27.08.
// ============================================================

import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { dokumenteVon } from "../../../src/modules/verwaltung/logic.js";
import { tuevInfo } from "../../../src/modules/fuhrpark/logic.js";
import { liesRegister, schreibeEintrag, offeneEintraege } from "../greffier/register.mjs";
import { istEinstieg } from "../moteur/einstieg.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");

export const HORIZONT_VORSCHLAG = 90;   // jours — proposition, jamais decision
const TAG_MS = 86400000;

/** LES MURS : chaque fait futur qui cassera quelque chose, avec sa date
 *  exacte et le geste qui l'evite. Pur : un instantane entre, une liste
 *  sort. Le vrai moteur calcule (dokumenteVon, tuevInfo). */
export function mauern(schnappschuss = {}, { jetzt = new Date(), horizont = HORIZONT_VORSCHLAG } = {}) {
  const daten = schnappschuss.daten || schnappschuss;
  const aus = [];
  const grenze = new Date(+jetzt + horizont * TAG_MS);

  // ① Les documents PFLICHT — le vrai moteur dit le statut et les jours.
  const vw = daten["state:verwaltung"] || {};
  const sd = (daten["state:app"] || {}).stammdaten || {};
  const leute = sd.mitarbeiter || [];
  for (const ma of leute) {
    for (const d of dokumenteVon(vw.maDokumente || [], vw.dokumentTypen || [], ma.id, jetzt)) {
      if (!d.istVoraussetzung) continue;
      const ablauf = d.ablaufAm ? new Date(d.ablaufAm) : null;
      if (d.status === "abgelaufen") {
        aus.push({
          schluessel: `dok|${ma.id}|${d.typId || d.typName}`,
          am: d.ablaufAm || "?", tage: 0, wer: ma.name,
          was: `${d.typName} ist ABGELAUFEN — ${ma.name} ist nicht planbar`,
          geste: "Nachweis erneuern oder prüfen lassen (Verwaltung ▸ Unterlagenkasten)",
        });
      } else if (ablauf && ablauf <= grenze) {
        aus.push({
          schluessel: `dok|${ma.id}|${d.typId || d.typName}`,
          am: d.ablaufAm, tage: Math.max(0, Math.floor((ablauf - jetzt) / TAG_MS)), wer: ma.name,
          was: `${d.typName} läuft am ${String(d.ablaufAm).slice(0, 10)} ab — danach ist ${ma.name} nicht planbar`,
          geste: "Vor dem Ablauf erneuern — die Planungs-Tür schließt am Tag danach",
        });
      }
    }
  }

  // ② Les echelons TÜV — le moteur du Fuhrpark juge les jours.
  const fz = (daten["state:fuhrpark"] || {}).fahrzeuge || [];
  for (const f of fz) {
    const t = tuevInfo(f.tuevBis, jetzt);
    if (!t || t.tage == null) continue;
    if (t.tage <= horizont) {
      aus.push({
        schluessel: `tuev|${f.id}`,
        am: String(f.tuevBis).slice(0, 10), tage: Math.max(0, t.tage), wer: f.kennzeichen || f.id,
        was: t.tage < 0 ? `TÜV ${f.kennzeichen} ist ABGELAUFEN` : `TÜV ${f.kennzeichen} läuft in ${t.tage} Tagen ab`,
        geste: "Termin vereinbaren (Fuhrpark ▸ TÜV) — die Echelons 60/30/7 mahnen",
      });
    }
  }

  // ③ Le Verfall du 30.03 (Wortlaut 144) : le reliquat de l'annee
  //    precedente part au 30.03 — dit AVANT, avec le compte de jours.
  const naechster = new Date(jetzt.getFullYear() + (jetzt >= new Date(jetzt.getFullYear(), 2, 30) ? 1 : 0), 2, 30);
  const bisVerfall = Math.floor((naechster - jetzt) / TAG_MS);
  if (bisVerfall <= horizont) {
    for (const ma of leute) {
      const konto = (sd.urlaubKonto || {})[ma.id] || (sd.urlaubKonto || {})[ma.name];
      const rest = konto && +konto.vorjahrRest;
      if (rest > 0) aus.push({
        schluessel: `verfall|${naechster.getFullYear()}|${ma.id}`,
        am: naechster.toISOString().slice(0, 10), tage: bisVerfall, wer: ma.name,
        was: `${rest} Resttag(e) des Vorjahres verfallen am 30.03 (Wortlaut 144)`,
        geste: "Urlaub vor dem 30.03 nehmen oder die Entscheidung der Leitung einholen",
      });
    }
  }

  return aus.sort((a, b) => a.tage - b.tage);
}

/** LA MORGENLAGE : le rapport court, et le journal qui dedouble.
 *  Nouveau mur → une entree au registre (une alerte deja OUVERTE ne se
 *  repete pas) ; mur disparu → une cloture qui LE DIT. */
export function morgenlage(murListe, { schreibe = true } = {}) {
  const offen = new Map(offeneEintraege("voraussicht").map((e) => [e.schluessel, e]));
  const neu = [], weiter = [], geloest = [];
  const jetztSchluessel = new Set(murListe.map((m) => m.schluessel));
  for (const m of murListe) {
    if (offen.has(m.schluessel)) { weiter.push(m); continue; }
    neu.push(m);
    if (schreibe) try { schreibeEintrag("voraussicht", { schluessel: m.schluessel, ...m }); } catch { /* deja ouverte */ }
  }
  for (const [cle, e] of offen) {
    if (jetztSchluessel.has(cle)) continue;
    geloest.push(e);
    if (schreibe) try {
      schreibeEintrag("voraussicht", { schluessel: cle, art: "clot", was: "le mur n'est plus projete — regle ou retire" });
    } catch { /* course improbable */ }
  }
  return { neu, weiter, geloest };
}

// ---- le runner nocturne ----
// 03.09.2026 (Supervision, K-1799) : point d'entree par chemin resolu,
// jamais par suffixe de nom (une sonde nommee *vigile.mjs
// declenchait ce runner au lieu de jouer sa mesure).
if (istEinstieg(import.meta.url, process.argv[1])) {
  const arg = process.argv.indexOf("--schnappschuss");
  if (arg < 0) { console.log("VIGILE: usage — node vigile.mjs --schnappschuss <backup.json>"); process.exit(2); }
  const schnapp = JSON.parse(readFileSync(process.argv[arg + 1], "utf8"));
  const jetzt = new Date();
  const murs = mauern(schnapp, { jetzt });
  const { neu, weiter, geloest } = morgenlage(murs);
  const sieben = murs.filter((m) => m.tage <= 7);
  const doc = [
    `# MORGENLAGE — ${jetzt.toISOString().slice(0, 10)}`,
    "",
    `Horizont : ${HORIZONT_VORSCHLAG} jours (proposition — la decision appartient a le propriétaire).`,
    "",
    "## Ce qui casse sous SEPT jours",
    "",
    ...(sieben.length ? sieben.map((m) => `${m.am} (${m.tage} j) · ${m.wer} : ${m.was}\n  GESTE : ${m.geste}`) : ["(rien)"]),
    "",
    "## Ce qui casse sous l'horizon",
    "",
    ...(murs.length ? murs.map((m) => `${m.am} (${m.tage} j) · ${m.wer} : ${m.was}`) : ["(rien)"]),
    "",
    "## Ce qui a change depuis hier",
    "",
    `${neu.length} mur(s) NOUVEAU(X) · ${weiter.length} deja dit(s), pas repetes au journal · ${geloest.length} regle(s), et c'est dit :`,
    ...geloest.map((e) => `REGLE : ${e.was || e.schluessel}`),
    "",
  ].join("\n");
  writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "MORGENLAGE.md"), doc, "utf8");
  console.log(`VIGILE: ${murs.length} mur(s), ${sieben.length} sous 7 jours, ${neu.length} nouveaux → docs/AUTOPILOT/V10/MORGENLAGE.md`);
}
