// ============================================================
//  V10 · LA RONDE — les trois couloirs paralleles, 24h/24, zero token
//  (KONZEPT-MOTEUR, fige le 27.08 : « les test doivent se faire 24h/24
//  ne doivent jamais s aretter »).
//
//  UN processus, quatre boucles entrelacees :
//   Couloir A : les sondes SCHIRM sur la PRODUCTION, toutes les 10 min.
//   Couloir B : l'Oeil et le volet mobile, a CHAQUE BUILD NEUF.
//   Couloir C : le calcul pur (balayages, couverture, docket du Juge,
//               Vigile et Confronteur quand un instantane existe),
//               toutes les 30 min.
//   Couloir D (l'ecluse) : toutes les 5 min, si la voie est libre, le
//               Greffier ingere les boites de sortie et rafraichit le
//               digest — SEUL ecrivain des registres.
//  La Porte rejoue le patrimoine toutes les 2 heures (decision 2 de
//  Wilfrid) ; elle prend elle-meme la fenetre de mesure, et chaque
//  couloir la respecte avant de lancer un outil qui lit le build ou la
//  production.
//
//  La ronde MESURE et CONSTATE ; elle ne corrige rien, ne decide rien,
//  ne deploie rien. Le fichier STOP (USERPROFILE JosanV10) la couche
//  proprement ; la tache planifiee la releve. Chaque tour est
//  journalise : un moteur qui ne dit pas ce qu'il fait n'est pas un
//  moteur, c'est un fantome.
// ============================================================

import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { lege, einlesen, schliesse, schliesseAlle } from "./ausgang.mjs";
import { pruefe, nimm, gib } from "./schleuse.mjs";
import { buildKennungAusIndex, RONDE_A_TAKT_MIN, RONDE_C_TAKT_MIN, PORTE_TAKT_MIN } from "./logik.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const MAISON = join(homedir(), "JosanV10");
const STOP = join(MAISON, "STOP");
const JOURNAL = join(MAISON, "ronde.log");
const HERZSCHLAG = join(MAISON, "ronde.herzschlag");
mkdirSync(MAISON, { recursive: true });

const log = (was) => {
  const zeile = `${new Date().toISOString().slice(0, 19)} ${was}`;
  console.log(zeile);
  try { appendFileSync(JOURNAL, zeile + "\n", "utf8"); } catch { /* journal best effort */ }
};

const stopGesetzt = () => existsSync(STOP);

// LE PARALLELISME ETAIT EN TROMPE-L'OEIL (mesure du 28.08). Promise.all
// lance bien les quatre couloirs ensemble, mais `spawnSync` BLOQUE la
// boucle d'evenements de Node, qui est mono-thread : des qu'un couloir
// lancait un outil — SCHIRM ~60 s, l'Oeil ~30 s — les trois autres
// etaient FIGES. Le journal le montrait : les couloirs ne se
// chevauchaient jamais. Ils etaient serialises depuis le premier jour,
// sous un mot qui promettait le contraire — la famille du n368.
// `spawn` asynchrone rend au concept ce que le code lui devait.
// `umgebung` : ce que le couloir veut dire a l'outil sans passer par la
// ligne de commande — aujourd'hui le NOM DU RAPPORT que l'outil doit
// ecrire, pour qu'aucun couloir n'ecrase la preuve d'un autre (K-0087).
function werkzeug(nom, args, timeoutMin = 20, umgebung = null) {
  return new Promise((fertig) => {
    const p = spawn("node", args, { cwd: repo, shell: false, env: umgebung ? { ...process.env, ...umgebung } : process.env });
    let aus = "", tot = false;
    const uhr = setTimeout(() => { tot = true; try { p.kill(); } catch { /* deja mort */ } }, timeoutMin * 60000);
    const sammle = (d) => { aus += d; if (aus.length > 65536) aus = aus.slice(-65536); };
    p.stdout.on("data", sammle);
    p.stderr.on("data", sammle);
    p.on("error", (e) => { clearTimeout(uhr); fertig({ ok: false, code: -1, ausgabe: String(e).slice(-4000) }); });
    p.on("close", (code) => {
      clearTimeout(uhr);
      fertig({ ok: code === 0 && !tot, code, ausgabe: aus.slice(-4000) + (tot ? `\n[abattu : ${timeoutMin} min]` : "") });
    });
  });
}

const liesJson = (p) => { try { return JSON.parse(readFileSync(join(repo, p), "utf8")); } catch { return null; } };

/** Attendre la fenetre de mesure : si la Porte build ou deploie, le
 *  couloir patiente au lieu de mesurer un sol qui bouge. */
async function messfensterFrei() {
  for (; ;) {
    if (stopGesetzt()) return false;
    if (pruefe("MESS").frei) return true;
    await new Promise((r) => setTimeout(r, 10000));
  }
}

// ---------- Couloir A : les sondes de production ----------
// K-0087 (29.08) — LE COULOIR A SON RAPPORT A LUI. Il tourne toutes les
// 10 minutes ; tant qu'il ecrivait dans SCHIRM-LETZTER-LAUF.json, sa
// course suivante effacait le P7 de la Porte, et la Porte relisait la
// sienne. Le 28.08, un P7 ROUGE de 10:17 a disparu sous la ronde de
// 11:00 : le detail de la sonde qui avait rougi est perdu pour de bon.
// Un verdict qu'on ne peut plus relire n'est pas une preuve.
const SCHIRM_RONDE_A = "SCHIRM-RONDE-A.json";
// DECISION DE WILFRID (02.09) : LA RONDE JOUE AUSSI LES SONDES AUTHENTIFIEES.
// Le couloir A tournait sans --profil : les sondes « sitzung » (lohn-*,
// chrome-handy-daumen) ne pouvaient etre mesurees qu'au P7 d'un deploiement,
// et cinq d'entre elles restaient rouges depuis le 29.08 sans que personne
// ne les rejoue. Comme la Porte au P7, la ronde prend le profil MAITRE
// (celui que Wilfrid connecte a la main) — la fenetre MESS garantit qu'elle
// ne le partage jamais avec une Porte en cours ; les mesureurs, eux, ont
// leurs couloirs (copies). Sans maitre connecte, on joue le public seulement,
// et on le dit.
const PROFIL_MAITRE = join(homedir(), "JosanV10", "profil");
let ohneProfilGesagt = false;
async function couloirA() {
  while (!stopGesetzt()) {
    if (await messfensterFrei()) {
      const args = ["scripts/v10/schirm/schirm.mjs", "--produktion"];
      if (existsSync(PROFIL_MAITRE)) args.push("--profil", PROFIL_MAITRE);
      else if (!ohneProfilGesagt) { ohneProfilGesagt = true; log("A: pas de profil maitre (" + PROFIL_MAITRE + ") — sondes publiques seulement, jusqu'a fenetre-anmeldung"); }
      const r = await werkzeug("schirm", args, 20, { JOSAN_V10_SCHIRM_RAPPORT: SCHIRM_RONDE_A });
      const rapport = liesJson(`docs/AUTOPILOT/V10/${SCHIRM_RONDE_A}`);
      let rouges = 0;
      for (const s of (rapport && rapport.sondes) || []) {
        if (s.verdict === "VERT") {
          // 02.09 : CE QUI S'OUVRE AU ROUGE SE FERME AU VERT (voir ausgang.mjs).
          try {
            if (schliesse("A", { schluessel: `schirm|${s.nom}`, was: `la sonde ${s.nom} est VERTE en production au rejeu de la ronde (${(rapport && rapport.joue_le) || new Date().toISOString()}) — la clef ouverte au rouge se ferme sur cette mesure` }))
              log(`A: ${s.nom} verte — clef fermee`);
          } catch (e) { log(`A: cloture impossible — ${e.message}`); }
          continue;
        }
        if (s.verdict === "UEBERSPRUNGEN") continue;
        rouges += 1;
        // n°381 (28.08) — UN CONSTAT DOIT SAVOIR DIRE POURQUOI IL EST
        // ROUGE. `fehl` ne se recopiait que des ASSERTIONS ratees. Or une
        // sonde rougit aussi par la CONSOLE (n°365) : elle deposait alors
        // un constat parfaitement muet sur sa propre cause, et le moteur
        // recevait « la sonde X est ROUGE », fehl: [] — inexploitable.
        // C'est exactement K-0042. Les trois causes possibles entrent donc
        // toutes les trois dans le constat, et le constat ne peut plus
        // naitre vide.
        const fehl = [
          ...(s.assertions || []).filter((a) => !a.ok).map((a) => a.phrase),
          ...(s.console_ueberzaehlig || []).map((u) => `refus declare AU-DELA du plafond (${u.plafond}) : ${u.zeile}`),
          ...(s.console_erreurs || []).map((z) => `erreur console jamais declaree : ${z}`),
        ].slice(0, 5);
        if (!fehl.length) fehl.push(`verdict ROUGE sans cause nommee au rapport de SCHIRM `
          + `— sonde ${s.nom}, ${(s.assertions || []).length} assertion(s) toutes vertes, `
          + `console: ${(s.console_erreurs || []).length} erreur(s), `
          + `${(s.console_absorbiert || []).length} refus absorbe(s)`);
        try {
          lege("A", {
            schluessel: `schirm|${s.nom}`,
            was: `la sonde ${s.nom} est ${s.verdict} en production`,
            origine: s.origine || "",
            fehl,
          });
        } catch (e) { log(`A: depot impossible — ${e.message}`); }
      }
      log(`A: sondes production ${r.ok ? "vertes" : "ROUGES"} (${rouges} constat(s) depose(s))`);
    }
    await schlafen(RONDE_A_TAKT_MIN * 60000);
  }
}

// ---------- Couloir B : l'Oeil a chaque build neuf ----------
let dernierBuild = null;
async function couloirB() {
  while (!stopGesetzt()) {
    const index = join(repo, "dist", "index.html");
    const kennung = existsSync(index) ? buildKennungAusIndex(readFileSync(index, "utf8")) : null;
    if (kennung && kennung !== dernierBuild && await messfensterFrei()) {
      log(`B: build neuf (${kennung}) — l'Oeil regarde`);
      const oeil = await werkzeug("oeil", ["scripts/v10/oeil/oeil.mjs", "--serveur"], 10);
      const mobil = await werkzeug("mobil", ["scripts/v10/oeil/mobil.mjs"], 10);
      dernierBuild = kennung;
      const rapport = liesJson("docs/AUTOPILOT/V10/OEIL-LETZTER-LAUF.json");
      for (const c of (rapport && rapport.cellules) || []) {
        const v = c.verdicts || {};
        const rouges = Object.entries(v).filter(([k, ok]) => /^L\d$/.test(k) && ok === false).map(([k]) => k);
        if (c.pixels === "ECART") rouges.push("pixels");
        // n426 (K-0085) — une cellule NON GELEE n'a pas mesure l'ecran :
        // elle a photographie le poster de la video de fond. Trois
        // konstats du 28.08 sont nes de ce silence. Elle se NOMME au
        // journal, elle ne se depose plus au registre.
        if (c.pixels === "GEL_IMPOSSIBLE") log(`B: ${c.cle} NON GELEE (poster photographie) — non mesuree, aucun konstat depose`);
        for (const loi of rouges) {
          try {
            lege("B", { schluessel: `oeil|${c.cle}|${loi}`, was: `l'Oeil voit ${loi} rouge sur ${c.cle} (build ${kennung})` });
          } catch (e) { log(`B: depot impossible — ${e.message}`); }
        }
      }
      log(`B: Oeil ${oeil.ok ? "vert" : "ROUGE"} · mobile ${mobil.ok ? "vert" : "ROUGE"}`);
    }
    await schlafen(60000);
  }
}

// ---------- Couloir C : le calcul pur ----------
async function couloirC() {
  while (!stopGesetzt()) {
    const schnapp = join(MAISON, "schnappschuss.json");
    const outils = [
      ["balayage (i)", ["scripts/v10/balayage/familie-i.mjs"]],
      ["balayage (ii)", ["scripts/v10/balayage/familie-ii.mjs"]],
      ["balayage (iii)", ["scripts/v10/balayage/familie-iii.mjs"]],
      // Wortlaut 184, etage 1 : la derive des migrations surveillee en
      // continu — liste depot<->base et empreinte des droits effectifs
      // (GRANTs, RLS, policies, fonctions). Rouge = constat depose,
      // dedup par le Greffier (§39) ; la lecon n371 en mecanisme,
      // plus jamais neuf jours d'angle mort sur un reglage change.
      ["garde-migrations", ["scripts/v10/balayage/migrations-wache.mjs"]],
      ["couverture", ["scripts/v10/loi/wortlaut-abdeckung.mjs"]],
      ["docket", ["scripts/v10/richter/richter.mjs"]],
    ];
    if (existsSync(schnapp)) {
      outils.push(["vigile", ["scripts/v10/vigile/vigile.mjs", "--schnappschuss", schnapp]]);
      outils.push(["confronteur", ["scripts/v10/confronteur/confronteur.mjs", "--schnappschuss", schnapp]]);
    } else {
      log("C: pas d'instantane (schnappschuss.json) — Vigile et Confronteur sautes, avec motif");
    }
    for (const [nom, args] of outils) {
      if (stopGesetzt()) break;
      const r = await werkzeug(nom, args, 15);
      if (!r.ok) {
        log(`C: ${nom} ROUGE (exit ${r.code})`);
        try { lege("C", { schluessel: `outil|${nom}`, was: `l'outil ${nom} sort rouge (exit ${r.code})`, queue: r.ausgabe.slice(-600) }); }
        catch (e) { log(`C: depot impossible — ${e.message}`); }
      } else {
        // 02.09 : l'outil revenu vert ferme sa propre clef (voir ausgang.mjs).
        try {
          if (schliesse("C", { schluessel: `outil|${nom}`, was: `l'outil ${nom} sort vert (exit 0) au tour de calcul — la clef ouverte au rouge se ferme sur cette mesure` }))
            log(`C: ${nom} vert — clef fermee`);
        } catch (e) { log(`C: cloture impossible — ${e.message}`); }
      }
    }
    // Le docket du Juge : chaque prediction echue devient un constat.
    const richter = await werkzeug("docket", ["scripts/v10/richter/richter.mjs"]);
    for (const ligne of richter.ausgabe.split("\n").filter((l) => l.includes("a juger :"))) {
      const m = ligne.match(/\((\d+)\).*echue le (\d{4}-\d{2}-\d{2})/);
      if (m) try { lege("C", { schluessel: `urteil|${m[1]}|${m[2]}`, was: ligne.trim() }); } catch { /* deja depose */ }
    }
    log("C: tour de calcul fini");
    await schlafen(RONDE_C_TAKT_MIN * 60000);
  }
}

// ---------- Couloir D : l'ingestion du Greffier ----------
async function couloirD() {
  while (!stopGesetzt()) {
    const d = nimm("D", "ronde-einlesen");
    if (d.genommen) {
      try {
        const r = einlesen();
        if (r.gelesen) {
          await werkzeug("greffier", ["scripts/v10/greffier/greffier.mjs"], 5);
          log(`D: ingere ${r.versetzt} constat(s) neuf(s), ${r.doppelt} deja connus`);
        }
      } finally { gib("D", "ronde-einlesen"); }
    } else if (d.wer && d.wer !== "ronde-einlesen") {
      log(`D: voie occupee par ${d.wer} (${d.alterMin} min) — l'ingestion attend`);
    }
    await schlafen(5 * 60000);
  }
}

// ---------- La Porte, toutes les deux heures ----------
async function porteTakt() {
  while (!stopGesetzt()) {
    await schlafen(PORTE_TAKT_MIN * 60000);
    if (stopGesetzt()) break;
    log("PORTE: rejeu du patrimoine (cadence 2 h)");
    const r = await werkzeug("porte", ["scripts/v10/porte/porte.mjs"], 30);
    if (!r.ok) {
      log(`PORTE: ROUGE (exit ${r.code}) — constat depose`);
      // 02.09 : UNE clef stable, pas une par jour — six clefs porte|<date>
      // ouvertes pour la meme Porte rouge coutaient six ticks de jugement.
      try { lege("C", { schluessel: "porte|rouge-au-rejeu", was: `la Porte est ROUGE au rejeu de cadence (${new Date().toISOString().slice(0, 10)})`, queue: r.ausgabe.slice(-600) }); }
      catch { /* deja depose */ }
    } else {
      log("PORTE: verte");
      // 02.09 : la Porte revenue verte ferme la clef stable ET les anciennes
      // clefs datees encore ouvertes — sur SA mesure, pas sur une lecture.
      try {
        const jour = new Date().toISOString().slice(0, 10);
        const zu = schliesseAlle("C", /^porte\|(rouge-au-rejeu|\d{4}-\d{2}-\d{2})$/,
          (e) => `la Porte est VERTE au rejeu de cadence du ${jour} — la clef ${e.schluessel} ouverte au rouge se ferme sur cette mesure`);
        if (zu.length) log(`PORTE: verte — ${zu.length} clef(s) fermee(s) : ${zu.join(", ")}`);
      } catch (e) { log(`PORTE: cloture impossible — ${e.message}`); }
    }
  }
}

// ---------- le sommeil interruptible et le coeur ----------
async function schlafen(ms) {
  const bis = Date.now() + ms;
  while (Date.now() < bis) {
    if (stopGesetzt()) return;
    try { writeFileSync(HERZSCHLAG, new Date().toISOString(), "utf8"); } catch { /* rien */ }
    await new Promise((r) => setTimeout(r, Math.min(15000, bis - Date.now())));
  }
}

log(`RONDE: demarrage (pid ${process.pid}) — couloirs A/B/C/D + Porte 2 h. STOP: ${STOP}`);
await Promise.all([couloirA(), couloirB(), couloirC(), couloirD(), porteTakt()]);
log("RONDE: STOP vu — extinction propre.");
