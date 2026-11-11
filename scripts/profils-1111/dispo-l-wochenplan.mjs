#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · Einsatzleitung / Dispo · axe L — SONDE « Wochenplan » (rejouable telle quelle à chaque train).
//
//  Par taille (1440×900, 820×1180, 390×844 + CPU ×4), 5 passages (navigateur neuf, connexion) :
//   ouverture (froid = 1re fois de la session ; chaud = retour depuis Wochenbilanz) · semaine suivante / précédente ·
//   vues Übersicht / Normal / Detail · clic sur un jour · frappe dans la recherche du plan (par caractère) ·
//   frappe dans « Planungsassistent » et « Frage an Josan » (par caractère) · ouvrir une Schicht ·
//   planifier (＋ sur un jour : écriture) · publier (« Plan an alle senden »).
//  Par geste : ms jusqu'à l'écran utilisable, commits React, composants rendus (fibres PerformedWork),
//  tâches longues > 50 ms, requêtes (nombre, Ko, doublons).
//
//    TZ=UTC node scripts/profils-1111/dispo-l-wochenplan.mjs [--tailles …] [--passages 5] [--dist <build>] [--etiquette avant-train30]
//  Sortie : docs/PROFILS-1111/mesures/dispo-l-wochenplan-<étiquette>-<taille>.json ; code 0 toujours (sonde).
// ============================================================
import { arg, banc, ouvrir, demarrerEtConnecter, silence, resumeRequetes, vagues, mesurerGeste, clicMenu, NAV, mp, ecrireJson, tete, TAILLES } from "./dispo-l-lib.mjs";

const tailles = String(arg("tailles", Object.keys(TAILLES).join(","))).split(",");
const PASSAGES = Number(arg("passages", 5));
const ETIQ = arg("etiquette", "avant-train30");
const b = await banc();

const clicSel = (sel) => { const el = document.querySelector(sel); if (!el) return false; el.click(); return true; };
const clicTexte = ({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || "").trim().split("\n")[0] === t); if (!el) return false; el.click(); return true; };
const clicDebut = ({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || "").trim().startsWith(t)); if (!el) return false; el.click(); return true; };
const PLAN = '[data-anker="zentrale.planung.plan"]';
const BILANZ = '[data-anker="zentrale.planung.bilanz"]';

async function unPassage(taille, mesure) {
  const o = await ouvrir(b, { taille });
  const res = {};
  const g = async (nom, geste, a, opt = {}) => { const m = await mesurerGeste(o, nom, geste, a, { fibres: true, ...opt }); if (m.trouve) { await silence(o, { still: 250, max: 3000 }); delete m.noms; m.req = resumeRequetes(o.reqs, nom); m.vagues = vagues(o.cdpReqs, nom); m.req.liste = m.req.liste.slice(0, 16); } if (mesure) res[nom] = m; return m; };
  const frappe = async (nom, selecteur, texte) => {
    const champ = o.page.locator(selecteur).first();
    if (!(await champ.count())) { if (mesure) res[nom] = { trouve: false }; return; }
    await champ.scrollIntoViewIfNeeded().catch(() => {}); await champ.click({ timeout: 5000 }).catch(() => champ.focus()); await o.page.waitForTimeout(300);
    const l = [];
    for (const c of texte) { const m = await mesurerGeste(o, nom, null, null, { fibres: true, still: 200, max: 4000, action: () => o.page.keyboard.type(c) }); l.push(m); }
    if (mesure) res[nom] = { trouve: true, frappes: l.length, par_frappe: { image_ms: l.map((x) => x.image_ms), utilisable_ms: l.map((x) => x.utilisable_ms), commits: l.map((x) => x.commits), rendus: l.map((x) => x.rendus), lt_max: l.map((x) => x.lt_max) }, req: (() => { const r = resumeRequetes(o.reqs, nom); delete r.liste; return r; })(),
      valeur: await champ.inputValue().catch(() => null) };
    // vider le champ (non mesuré)
    await champ.fill("").catch(() => {}); await o.page.waitForTimeout(250);
  };
  try {
    await demarrerEtConnecter(o, b);
    await o.page.evaluate(clicMenu, { sel: NAV, t: "Disposition" }); await o.page.waitForTimeout(400); await silence(o, { still: 400, max: 5000 });
    await o.page.evaluate(clicSel, BILANZ); await o.page.waitForTimeout(400); await silence(o, { still: 400, max: 5000 });
    await g("ouverture froid", clicSel, PLAN);
    await o.page.evaluate(clicSel, BILANZ); await o.page.waitForTimeout(400); await silence(o, { still: 400, max: 5000 });
    await g("ouverture chaud", clicSel, PLAN);
    await g("semaine suivante ›", clicTexte, { sel: ".mainbar button, header button, button", t: "›" });
    await g("semaine précédente ‹", clicTexte, { sel: ".mainbar button, header button, button", t: "‹" });
    await g("vue Übersicht", clicTexte, { sel: ".pa2-chip", t: "Übersicht" });
    await g("vue Normal", clicTexte, { sel: ".pa2-chip", t: "Normal" });
    await g("vue Detail", clicTexte, { sel: ".pa2-chip", t: "Detail" });
    await g("clic jour (2e)", () => { const l = document.querySelectorAll(".wm-tag-knopf"); if (l.length < 2) return false; l[1].click(); return true; }, null);
    await g("clic jour (1er)", () => { const l = document.querySelectorAll(".wm-tag-knopf"); if (!l.length) return false; l[0].click(); return true; }, null);
    await frappe("frappe recherche du plan", 'input[placeholder^="Suchen — Baustelle"], input[placeholder^="Baustelle, Name"]', "karlsr");
    await frappe("frappe Planungsassistent", 'input[placeholder^="Plane Hanau"]', "Plane K");
    await frappe("frappe Frage an Josan", 'input[placeholder^="Wer arbeitet"]', "Wer arb");
    await g("ouvrir une Schicht", () => { const el = document.querySelector(".wm-card .wm-kopf, .wm-card"); if (!el) return false; el.click(); return true; }, null);
    res["ouvrir une Schicht"] && (res["ouvrir une Schicht"].champs_apres = await o.page.evaluate(() => document.querySelectorAll("input,select,textarea").length));
    await o.page.keyboard.press("Escape").catch(() => {}); await o.page.waitForTimeout(300);
    await g("planifier (＋ jour)", () => { const el = document.querySelector(".wm-tag-plus"); if (!el) return false; el.click(); return true; }, null, { max: 15000 });
    await o.page.keyboard.press("Escape").catch(() => {}); await o.page.waitForTimeout(300);
    const pub = await g("publier (Plan an alle senden)", clicDebut, { sel: "button", t: "Plan an alle senden" }, { max: 20000 });
    if (pub.trouve) { // une confirmation ? on la note et on la valide (mesurée à part)
      const conf = await o.page.evaluate(() => { const d = document.querySelector('[role="dialog"], .modal, .dlg, .sheet'); return d ? (d.innerText || "").slice(0, 160) : null; });
      if (conf) { if (mesure) res["publier (Plan an alle senden)"].dialogue = conf.replace(/\n/g, " | ");
        await g("publier : confirmer", () => { const d = document.querySelector('[role="dialog"], .modal, .dlg, .sheet'); const el = d && [...d.querySelectorAll("button")].find((x) => /senden|ja|ok|bestätig/i.test(x.innerText || "")); if (!el) return false; el.click(); return true; }, null, { max: 20000 }); }
    }
    res.etrangeres = o.fremd.length; res.console = o.konsole.slice(0, 6);
  } catch (e) { res.erreur = String(e).slice(0, 300); }
  await o.fermer();
  return res;
}

// tour à vide non mesuré (écritures « une seule fois » du monde neuf)
await unPassage("1440x900", false); console.error("[tour à vide] fait");
for (const taille of tailles) {
  const passages = [];
  for (let p = 0; p < PASSAGES; p++) { const r = await unPassage(taille, true); passages.push(r); console.error(`[${taille}] passage ${p + 1}/${PASSAGES} : ${Object.keys(r).length} gestes${r.erreur ? " ERREUR " + r.erreur : ""}`); }
  const P0 = passages[0]; const aus = { sonde: "dispo-l-wochenplan", etiquette: ETIQ, tete: tete(), taille, cpu: TAILLES[taille].cpu, passages: passages.length, etrangeres: passages.reduce((a, x) => a + (x.etrangeres || 0), 0), console: P0.console, erreurs_passage: passages.filter((x) => x.erreur).map((x) => x.erreur), gestes: {} };
  for (const nom of Object.keys(P0)) {
    const e0 = P0[nom]; if (!e0 || typeof e0 !== "object" || Array.isArray(e0)) continue;
    if (e0.trouve === false) { aus.gestes[nom] = { trouve: false }; continue; }
    const c = (f) => mp(passages.map((x) => (x[nom] && x[nom].trouve ? f(x[nom]) : null)));
    if (e0.par_frappe) {   // par frappe : médiane et pire sur TOUTES les frappes de tous les passages
      const tout = (k) => mp(passages.flatMap((x) => (x[nom] && x[nom].par_frappe ? x[nom].par_frappe[k] : [])));
      aus.gestes[nom] = { frappes_par_passage: e0.frappes, valeur: e0.valeur, image_ms: tout("image_ms"), utilisable_ms: tout("utilisable_ms"), commits_par_frappe: tout("commits"), rendus_par_frappe: tout("rendus"), lt_max: tout("lt_max"), req_n: c((e) => e.req.n), req_ko: c((e) => e.req.ko), doublons_n: c((e) => e.req.doublons_n), req: e0.req };
    } else aus.gestes[nom] = { utilisable_ms: c((e) => e.utilisable_ms), premier_ms: c((e) => e.premier_ms), coupe: passages.filter((x) => x[nom] && x[nom].coupe).length, commits: c((e) => e.commits), rendus: c((e) => e.rendus), lt_n: c((e) => e.lt_n), lt_max: c((e) => e.lt_max), lt_somme: c((e) => e.lt_somme),
      noeuds: c((e) => e.noeuds), champs: c((e) => e.champs), req_n: c((e) => e.req.n), req_ko: c((e) => e.req.ko), doublons_n: c((e) => e.req.doublons_n), vagues: c((e) => e.vagues), req: e0.req, dialogue: e0.dialogue, champs_apres: e0.champs_apres };
  }
  ecrireJson(`dispo-l-wochenplan-${ETIQ}-${taille}.json`, aus);
}
await b.fermer();
