#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · Einsatzleitung / Dispo · axe L — SONDE « écrans » (rejouable telle quelle à chaque train).
//
//  Pour chaque taille (1440×900, 820×1180, 390×844 + CPU ×4) et chaque passage (5) :
//    navigateur neuf (cache HTTP vide = FROID) → démarrage (jusqu'au formulaire) → connexion (jusqu'au menu,
//    puis jusqu'au calme) → CHAQUE entrée du menu de l'Einsatzleitung, 1er tour (froid : le chunk de l'écran
//    vient du réseau) puis 2e tour (chaud) → rechargement (cache HTTP plein, session gardée = démarrage CHAUD).
//  Avant tout : un tour à vide non mesuré (écritures « une seule fois » du monde neuf).
//  Par écran : ms jusqu'à l'écran utilisable (voir mesurerGeste), requêtes (nombre, Ko, doublons, vagues),
//  commits React, tâches longues > 50 ms, chunks JS/CSS venus du réseau (brut / gzip).
//
//    TZ=UTC node scripts/profils-1111/dispo-l-ecrans.mjs [--tailles 1440x900,820x1180,390x844] [--passages 5]
//        [--dist <dossier du build>] [--neu-bauen] [--ecrans <regex>] [--rtt 0] [--etiquette avant-train30]
//  Sortie : docs/PROFILS-1111/mesures/dispo-l-ecrans-<étiquette>-<taille>.json ; code 0 toujours (sonde, pas banc).
// ============================================================
import { arg, banc, ouvrir, demarrerEtConnecter, silence, resumeRequetes, resumeStatique, vagues, mesurerGeste, clicMenu, menu, NAV, mp, ecrireJson, tete, TAILLES } from "./dispo-l-lib.mjs";

const tailles = String(arg("tailles", Object.keys(TAILLES).join(","))).split(",");
const PASSAGES = Number(arg("passages", 5));
const RTT = Number(arg("rtt", 0));
const ETIQ = arg("etiquette", "avant-train30");
const FILTRE = arg("ecrans") ? new RegExp(arg("ecrans"), "i") : null;

const b = await banc();
// Tour à vide (non mesuré) : le monde neuf porte des écritures « une seule fois » (Anschläge, fiches de plan, annuaire…)
// qui sont faites depuis longtemps sur une vraie base ; on mesure l'état durable (comme le « Vorlauf » de bank.mjs).
{ const o = await ouvrir(b, { taille: "1440x900" }); await demarrerEtConnecter(o, b);
  for (const t of await menu(o.page)) { await o.page.evaluate(clicMenu, { sel: NAV, t }); await o.page.waitForTimeout(250); await silence(o, { still: 300, max: 4000 }); }
  await o.fermer(); console.error("[tour à vide] fait"); }

for (const taille of tailles) {
  const passages = [];
  for (let p = 0; p < PASSAGES; p++) {
    const o = await ouvrir(b, { taille });
    const res = { demarrage: null, ecrans: {} };
    try {
      const d = await demarrerEtConnecter(o, b);
      res.demarrage = { ...d, lt_n: d.lt_connexion.length, lt_max: Math.max(0, ...d.lt_connexion), lt_somme: d.lt_connexion.reduce((a, x) => a + x, 0),
        req: resumeRequetes(o.reqs, "connexion"), vagues: vagues(o.cdpReqs, "connexion"), js_demarrage: resumeStatique(o.statisch, "demarrage"), js_connexion: resumeStatique(o.statisch, "connexion") };
      delete res.demarrage.lt_connexion;
      const points = (await menu(o.page)).filter((t) => !FILTRE || FILTRE.test(t));
      for (const tour of ["froid", "chaud"]) {
        for (const t of points) {
          const nom = `${tour}:${t}`;
          const m = await mesurerGeste(o, nom, clicMenu, { sel: NAV, t });
          if (!m.trouve) { res.ecrans[nom] = { trouve: false }; continue; }
          await silence(o, { still: 300, max: 4000 });
          delete m.noms;
          res.ecrans[nom] = { ...m, req: resumeRequetes(o.reqs, nom), vagues: vagues(o.cdpReqs, nom), js: resumeStatique(o.statisch, nom) };
        }
      }
      // démarrage CHAUD : rechargement, cache HTTP plein, session gardée
      o.etat.geste = "rechargement"; o.etat.t0 = performance.now();
      await o.page.reload({ waitUntil: "commit" });
      await o.page.waitForFunction(() => !document.querySelector(".boot") && !!document.querySelector("nav.side-nav, nav.tabbar, nav"), null, { timeout: 120000, polling: 16 });
      const ms = Math.round(performance.now() - o.etat.t0);
      await silence(o, { still: 1500, max: 30000 });
      const lt = await o.page.evaluate(() => window.__lt.map((x) => x.d));
      res.rechargement = { menu_ms: ms, calme_ms: Math.max(ms, ...o.reqs.filter((x) => x.geste === "rechargement").map((x) => x.e)), lt_n: lt.length, lt_max: Math.max(0, ...lt), lt_somme: lt.reduce((a, x) => a + x, 0),
        req: resumeRequetes(o.reqs, "rechargement"), vagues: vagues(o.cdpReqs, "rechargement"), js: resumeStatique(o.statisch, "rechargement") };
      res.etrangeres = o.fremd.length; res.etrangeres_liste = o.fremd.slice(0, 5); res.preflights = o.preflights; res.console = o.konsole.slice(0, 8); res.double_manque = o.rest.fremd.slice(0, 8);
    } catch (e) { res.erreur = String(e).slice(0, 300); }
    await o.fermer();
    passages.push(res);
    console.error(`[${taille}] passage ${p + 1}/${PASSAGES} : démarrage ${res.demarrage && res.demarrage.demarrage_ms} ms, connexion ${res.demarrage && res.demarrage.connexion_ms} ms, ${Object.keys(res.ecrans).length} mesures${res.erreur ? " ERREUR " + res.erreur : ""}`);
  }
  // --- agrégat : médiane et pire sur les passages ; listes (requêtes, chunks, doublons) du 1er passage seulement ---
  const ok = passages.filter((x) => x.demarrage);
  const col = (f) => mp(ok.map(f));
  const P0 = ok[0] || {};
  const reqCourt = (r) => r && ({ n: r.n, ko: r.ko, db_ms: r.db_ms, doublons_n: r.doublons_n, doublons: r.doublons.slice(0, 12), erreurs: r.erreurs.slice(0, 6) });
  const aus = { sonde: "dispo-l-ecrans", etiquette: ETIQ, tete: tete(), taille, cpu: TAILLES[taille].cpu, rtt_ms: RTT, passages: ok.length, compte: "p-rolle-einsatzleiter@bank.test", tz: process.env.TZ || "(locale)",
    etrangeres: ok.reduce((a, x) => a + (x.etrangeres || 0), 0), etrangeres_liste: P0.etrangeres_liste, preflights: P0.preflights, console: P0.console, double_manque: P0.double_manque, erreurs_passage: passages.filter((x) => x.erreur).map((x) => x.erreur),
    demarrage: P0.demarrage && {
      froid_formulaire_ms: col((x) => x.demarrage.demarrage_ms), fcp_ms: col((x) => x.demarrage.fcp), connexion_menu_ms: col((x) => x.demarrage.connexion_ms), connexion_calme_ms: col((x) => x.demarrage.connexion_calme_ms),
      lt_n: col((x) => x.demarrage.lt_n), lt_max: col((x) => x.demarrage.lt_max), lt_somme: col((x) => x.demarrage.lt_somme), commits: col((x) => x.demarrage.commits_connexion),
      req_n: col((x) => x.demarrage.req.n), req_ko: col((x) => x.demarrage.req.ko), doublons_n: col((x) => x.demarrage.req.doublons_n), vagues: col((x) => x.demarrage.vagues),
      js_demarrage: P0.demarrage.js_demarrage, js_connexion: P0.demarrage.js_connexion, req: { ...reqCourt(P0.demarrage.req), liste: P0.demarrage.req.liste },
    },
    rechargement: P0.rechargement && { menu_ms: col((x) => x.rechargement && x.rechargement.menu_ms), calme_ms: col((x) => x.rechargement && x.rechargement.calme_ms), lt_max: col((x) => x.rechargement && x.rechargement.lt_max), lt_somme: col((x) => x.rechargement && x.rechargement.lt_somme),
      req_n: col((x) => x.rechargement && x.rechargement.req.n), req_ko: col((x) => x.rechargement && x.rechargement.req.ko), doublons_n: col((x) => x.rechargement && x.rechargement.req.doublons_n), vagues: col((x) => x.rechargement && x.rechargement.vagues),
      js: P0.rechargement.js, req: reqCourt(P0.rechargement.req) },
    ecrans: {} };
  for (const nom of Object.keys(P0.ecrans || {})) {
    const e0 = P0.ecrans[nom]; if (!e0.trouve) { aus.ecrans[nom] = { trouve: false }; continue; }
    const c = (f) => mp(ok.map((x) => (x.ecrans[nom] && x.ecrans[nom].trouve ? f(x.ecrans[nom]) : null)));
    aus.ecrans[nom] = { utilisable_ms: c((e) => e.utilisable_ms), premier_ms: c((e) => e.premier_ms), coupe: ok.filter((x) => x.ecrans[nom] && x.ecrans[nom].coupe).length,
      lt_n: c((e) => e.lt_n), lt_max: c((e) => e.lt_max), lt_somme: c((e) => e.lt_somme), commits: c((e) => e.commits), noeuds: c((e) => e.noeuds), champs: c((e) => e.champs),
      req_n: c((e) => e.req.n), req_ko: c((e) => e.req.ko), doublons_n: c((e) => e.req.doublons_n), vagues: c((e) => e.vagues), js_brut_ko: c((e) => e.js.brut_ko), js_gzip_ko: c((e) => e.js.gzip_ko),
      chunks: e0.js.liste.slice(0, 8), req: { ...reqCourt(e0.req), liste: e0.req.liste.slice(0, 14) } };
  }
  ecrireJson(`dispo-l-ecrans-${ETIQ}-${taille}.json`, aus);
}
await b.fermer();
