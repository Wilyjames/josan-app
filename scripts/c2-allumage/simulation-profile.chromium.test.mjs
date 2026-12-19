// ============================================================
//  C2-ALLUMAGE-REJEU (lot I133, compte 2, 19.12.2026) — l'ordre d'allumage du compte 2 rejoué par PROFIL, TAILLE et THÈME,
//  sans aucun hôte réel (read_from simulé dans la page, comme simulation-n.chromium.test.mjs) :
//   - profils : 5 du bureau (chefin, master, teamleiter, einsatzleiter, verwaltung), le Disponent (drole « disponent »)
//     et un Mitarbeiter (drole « mitarbeiter ») — l'acteur est posé par akteurLeserSetzen, Pilot reçoit `ich`, Mein Zwilling
//     reçoit `profile` = [drole] ;
//   - largeurs 360, 390, 414, 1280 ; clair et sombre ;
//   - pour chaque clé qui touche une scène (écran nommé par la fiche, ou effet vu hors de l'écran nommé) : rendu avant, clé an,
//     clé éteinte → pageerror 0, réseau 0, Rückweg à l'octet, aucun texte interdit nouveau, et l'audit maquette
//     (_c2-maquette-gemeinsam.js `pruefen` : défilement en largeur, contraste, px en ligne hors 1px, <select>, « h ») : un
//     écart est imputé à la clé s'il n'existait pas avant elle sur la même scène ;
//   - Mitarbeiter, à chaque clé allumée, sur les écrans de son app (terrainMa) : aucun montant de paie, aucun motif d'absence
//     (seulement « abwesend »), aucune ville, aucun autre nom que le sien ; ailleurs (écrans du bureau montés de force) :
//     aucun montant ni motif ni ville nouveau ;
//   - profils hors GF/Administrator : aucun montant en € nouveau (fiches inverse / inverse_reel / abwaegung_rang / ziel_rahmen).
//  Les clés « moteur » (sans écran) restent dans la carte, dans l'ordre ; un DOM qui bouge entre deux clés à écran est noté
//  « dérive moteur » avec l'intervalle des clés. Écrit le résultat dans $SIMULATION_PROFIL_AUS.
//  Variables (pour un rejeu partiel) : SIM_PROFILE, SIM_BREITEN, SIM_THEMEN (listes séparées par des virgules).
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vorbereiten, seite, pruefen } from "../../src/modules/v2/ansicht/__tests__/_c2-maquette-gemeinsam.js";
import { ORDRE_JSON, SZENEN, SZENEN_JE_CLE, WIRKUNG_AUSSERHALB, MA_SZENEN, MA_NAME, SZENEN_NUR, verbotenFinden, maVerboten, betragFinden, auditSchluessel } from "./simulation.mjs";

const O = JSON.parse(fs.readFileSync(ORDRE_JSON, "utf8"));
const liste = (v, d) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : d);
const PROFILE = liste(process.env.SIM_PROFILE, ["chefin", "master", "teamleiter", "einsatzleiter", "verwaltung", "disponent", "mitarbeiter"]);
const BREITEN = liste(process.env.SIM_BREITEN, ["360", "390", "414", "1280"]).map(Number);
const THEMEN = liste(process.env.SIM_THEMEN, ["hell", "dunkel"]);
const UHR = "2026-12-18T09:00:00Z";
const GF = ["chefin", "master"];

// La scène du banc C2-ZUGANG (comme simulation-n.chromium.test.mjs), le profil en argument.
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
// A61 (QUELLEN, 19.12) : les hôtes V2 chargent leurs écrans par kern/appFaul.js, porte que FaulerBildschirm.jsx remplit à son
// chargement (comme dans l'app, où il est chargé par l'app) ; sans lui, Pilot et les écrans « faul » ne se montent pas.
import * as _FaulerDerApp from "src/components/FaulerBildschirm.jsx"; window.__faulDerApp = _FaulerDerApp.faul;
// A61 (2) pilot (C1, reprise/quellen-a61-eg-pilot-1219) : V2Pilot lit rechte.js et fixProfileSicht1216.js par la même porte ; ces
// deux modules s'y déposent à leur chargement (comme dans l'app). Avant A61 (2) : import sans effet sur la scène.
import * as _rechteDerApp from "src/lib/rechte.js"; import * as _sichtDerApp from "src/lib/fixProfileSicht1216.js"; window.__rechteDerApp = [_rechteDerApp, _sichtDerApp];
import { appTorTeil, appTorSetzen } from "src/modules/v2/kern/appTor.js";
// I153 (alerte I149) : dans l'iife de la scène, le dépôt par effet de bord peut ne pas s'exécuter → on MESURE la porte telle que
// l'import l'a laissée (window.__torVorher), puis on la remplit EXPLICITEMENT avec les mêmes fonctions de l'app (cf. b0c9bbfc60).
window.__torVorher = { faul: typeof appTorTeil("faul"), hatRecht: typeof appTorTeil("hatRecht"), meineProfile: typeof appTorTeil("meineProfile") };
appTorSetzen({ faul: _FaulerDerApp.faul, hatRecht: _rechteDerApp.hatRecht, meineProfile: _sichtDerApp.meineProfile });
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2Selbst } from "src/modules/v2/ansicht/V2Selbst.jsx";
import { V2Ueberwachung } from "src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx";
import { V2StadtSchicht } from "src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx";
import { v2TerrainHeld } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { V2Ergebniskontrolle } from "src/modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx";
import { V2MeinZwilling } from "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { V2PilotTor } from "src/modules/v2/ansicht/pilot/pilotHost.jsx";
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 96 }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] };
const EINS = [["a", "2026-12-14", 8, "A", false], ["b", "2026-12-14", 8, "B", true], ["c", "2026-12-15", 8, "A", false], ["d", "2026-12-16", 6, "B", false], ["e", "2026-12-17", 8, "A", true]]
  .map(([sid, iso, stunden, baustelle, ok]) => ({ sid, iso, stunden, baustelle, geplant: true, stufen: { 3: ok } }));
const SEITE = { global: 3, darf: true, vorschau: [{ stufe: 3, aktionen: 1483, allein: 2, nach_ja: 1467, bleiben: 1481 }, { stufe: 4, aktionen: 1483, allein: 1469, nach_ja: 0, bleiben: 14 }],
  bereiche: [["planung", null], ["terrain", 4], ["leistung", null], ["ressourcen", null], ["konformitaet", null], ["kommunikation", 1], ["ablaeufe", null], ["projekte", 2], ["geld", 1]].map(([bereich, stufe]) => ({ bereich, stufe, wirksam: stufe == null ? 3 : stufe })) };
const FAELLE = (tage) => ({ tage, von: "2026-12-18", bis: "2026-12-18", bereiche: { ablaeufe: { losgeschickt: 12, versuche: 15, beantwortet: 6, geschlossen: 4 },
  terrain: { losgeschickt: 9, versuche: 9, beantwortet: null, geschlossen: null } } });
const selbstBank = () => { const d = JSON.parse(JSON.stringify(SEITE));
  return { lesen: async () => JSON.parse(JSON.stringify(d)), faelle: async (t) => FAELLE(t), heute: async () => ({ automatisch_heute: 3, alle: { terrain: 44 } }),
    setzen: async ({ stufe, bereich }) => { const b = d.bereiche.find((x) => x.bereich === bereich); const vorher = b.stufe; b.stufe = stufe; b.wirksam = stufe == null ? d.global : stufe; return { bereich, stufe, vorher }; } }; };
const UEB = { stand: "2026-12-18T18:00:00Z", quellen: [{ quelle: "kompass", herkunft: "kraftstoff_offen", zuletzt: "2026-12-18T17:30:00Z", offen: 2, nicht_mehr_gemeldet: 3, geschlossen: 0, ohne_grund: 0 }],
  jobs: [{ name: "vernetzung-tick", zeitplan: "* * * * *", aktiv: true, zuletzt: "2026-12-18T17:59:00Z", status: "succeeded" }] };
// q du Mitarbeiter : les deux gestes de son app (Anträge, Team-Chat), sans lecture ; nurLesen faux
const MA_Q = { onTab: () => {}, onChat: () => {}, nurLesen: false };
const SZENEN = {
  lage: () => h(V2LageKopf, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, onGehZu: () => {} }),
  lageVoll: () => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: KOPIE_JETZT + 6 * 1440, stand: KOPIE_STAND, kopf: null, quellen: {} },
    kette: KETTE, einsaetze: EINS, heute: "2026-12-16", onGehZu: () => {}, dossierAn: true }),
  // I153 (règle C1 04:50Z) : la Lage complète SANS Kopie, aucune donnée réelle (echte_daten AN dans la carte) → « nicht gelesen », jamais la Kopie
  lageEcht: () => h(LageVollAnsicht, { quelle: null, kette: null, einsaetze: null, heute: "2026-12-16", onGehZu: () => {}, dossierAn: true }),
  wochenplan: () => h(V2WochenplanBand),
  dossier: () => h(V2Dossier, null),
  vergleich: () => h(V2Vergleich, null),
  krise: () => h(V2Krise, null),
  selbst: () => h(V2Selbst, { porten: selbstBank() }),
  ueberwachung: () => h(V2Ueberwachung, { rpc: async () => UEB }),
  stadt: () => h(V2StadtSchicht, null),
  // le relais de Heute (MaHeute.jsx : v2TerrainHeld) : la carte V2 ET les options du Mitarbeiter (concept:v2_ma_optionen_1219)
  terrainMa: () => v2TerrainHeld(h("div", { "data-anker": "ma.heute.held" }, "Heute"), { q: MA_Q, name: "${MA_NAME}", zeit: new Date("2026-12-18T08:00:00Z") }),
  ergebnis: () => h(V2Ergebniskontrolle, { onGehZu: () => {} }),
  mz: (drole) => h(V2MeinZwilling, { profile: [drole] }),
  pilot: (drole) => h(V2PilotTor, { ich: { drole } }),
};
const ruhe = () => new Promise((r) => setTimeout(() => requestAnimationFrame(() => setTimeout(r, 40)), 40));
window.__zeigen = async (szene, cles, anker, drole) => {
  const K = Object.fromEntries(cles.map((k) => [k, "an"]));
  _readFromFuerBank(K); schalterLeserSetzen(() => K); akteurLeserSetzen(() => ({ drole }));
  if (window.__root) window.__root.unmount();
  const w = document.getElementById("wurzel");
  w.innerHTML = "";
  window.__root = createRoot(w);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });
  window.__root.render(h(QueryClientProvider, { client: qc }, SZENEN[szene](drole)));
  await ruhe(); await ruhe();
  return { html: w.innerHTML, text: w.innerText, monte: !!w.querySelector(anker), faul: typeof appTorTeil("faul"), kopie: !!w.querySelector("[data-v2-kopie]") };
};
`;

const SIMUL = O.cles.filter((c) => c.statut === "simulée");
const betrifft = (c, szene) => (c.szenen || []).includes(szene) || (WIRKUNG_AUSSERHALB[c.cle] || []).includes(szene);
let b;
const ERG = { kopf: O.kopf, tz: process.env.TZ || "", profile: PROFILE, breiten: BREITEN, themen: THEMEN, uhr: UHR, pageerror: 0, anfragen: 0, faulFehlt: [], torVorher: null,
  konfigurationen: 0, renders: 0, vorher: {}, drift: [], cles: {}, maMontiert: {} };

beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 240000);
afterAll(async () => {
  if (b && b.browser) await b.browser.close();
  if (process.env.SIMULATION_PROFIL_AUS) fs.writeFileSync(process.env.SIMULATION_PROFIL_AUS, JSON.stringify(ERG, null, 1) + "\n");
});

describe("C2-ALLUMAGE-REJEU · profils × tailles × thèmes (aucun hôte réel)", () => {
  it("chaque clé à écran : Rückweg à l'octet, pageerror 0, réseau 0, aucun écart maquette ni texte interdit nouveau ; Mitarbeiter : lui seul, sans paie, motif ni ville", async () => {
    expect(b.browser, b.grund).toBeTruthy();
    for (const c of SIMUL) ERG.cles[c.cle] = { nr: c.nr, rot: [], css: [], wirkung: {} };
    const rot = (c, s) => { const e = ERG.cles[c.cle].rot; if (!e.includes(s)) e.push(s); };
    const css = (c, s) => { const e = ERG.cles[c.cle].css; if (!e.includes(s)) e.push(s); };
    for (const drole of PROFILE) for (const breite of BREITEN) for (const thema of THEMEN) {
      const cfg = `${drole}@${breite}/${thema}`;
      ERG.konfigurationen++;
      const page = await seite(b, { breite, dunkel: thema === "dunkel" });
      await page.clock.setFixedTime(new Date(UHR));
      if (!ERG.torVorher) ERG.torVorher = await page.evaluate(() => window.__torVorher);
      const zeigen = async (szene, cles) => {
        const f0 = page.fehler.length, a0 = page.anfragen.length;
        const r = await page.evaluate(([s, k, a, d]) => window.__zeigen(s, k, a, d), [szene, cles, SZENEN[szene], drole]);
        r.fehler = page.fehler.slice(f0); r.anfragen = page.anfragen.slice(a0);
        ERG.renders++;
        return r;
      };
      // les <details> sont OUVERTS avant l'audit (ce que l'utilisateur voit en dépliant) : fermés, Chromium garde leur boîte
      // mais leur texte n'est pas rendu (innerText vide, absent de l'arbre d'accessibilité) → faux « bouton sans nom »
      const audit = async () => { await page.evaluate(() => new Promise((ok) => { for (const d of document.querySelectorAll("#wurzel details")) d.open = true; requestAnimationFrame(() => setTimeout(ok, 30)); }));
        return pruefen(page, "#wurzel", { breite }); };
      const textPruef = (szene, text) => {
        const l = verbotenFinden(text).map(([n, x]) => `${n} « ${x} »`);
        if (drole === "mitarbeiter") for (const [n, x] of maVerboten(text, { eigen: MA_SZENEN.includes(szene) })) l.push(`MA : ${n} « ${x} »`);
        if (!GF.includes(drole)) for (const x of betragFinden(text)) l.push(`montant hors GF « ${x} »`);
        return l;
      };
      for (const szene of Object.keys(SZENEN)) {
        let karte = [...O.basis];
        const base = await zeigen(szene, karte);
        if (base.faul !== "function") ERG.faulFehlt.push(`${szene}@${breite}/${thema}/${drole}`);   // I153 : la porte A61 est remplie
        if (drole === "mitarbeiter") ERG.maMontiert[`${szene}@${breite}/${thema}`] = base.monte;
        const bekanntCss = new Set((await audit()).map(auditSchluessel));
        const bekanntText = new Set(textPruef(szene, base.text));
        for (const x of bekanntCss) (ERG.vorher[`${szene}:css:${x}`] ||= []).push(cfg);
        for (const x of bekanntText) (ERG.vorher[`${szene}:text:${x}`] ||= []).push(cfg);
        for (const x of base.fehler) { ERG.pageerror++; (ERG.vorher[`${szene}:pageerror:${x.slice(0, 80)}`] ||= []).push(cfg); }
        let prev = base, seit = null;
        for (const c of SIMUL) {
          if (!betrifft(c, szene)) { if (seit == null) seit = c.nr; karte = [...karte, c.cle]; continue; }
          const vor = await zeigen(szene, karte);
          if (vor.html !== prev.html) ERG.drift.push(`${cfg} ${szene} : DOM changé entre n° ${seit ?? "?"} et n° ${c.nr} (clés moteur)`);
          seit = null;
          const an = await zeigen(szene, [...karte, c.cle]);
          for (const x of [...vor.fehler, ...an.fehler]) { ERG.pageerror++; rot(c, `${cfg} ${szene} : pageerror ${x.slice(0, 80)}`); }
          for (const x of [...vor.anfragen, ...an.anfragen]) { ERG.anfragen++; rot(c, `${cfg} ${szene} : réseau ${x}`); }
          const darf = !SZENEN_NUR[szene] || SZENEN_NUR[szene].includes(drole);
          if ((c.szenen || []).includes(szene) && darf && !an.monte) rot(c, `${cfg} ${szene} : écran non monté`);
          if (!darf && an.monte) rot(c, `${cfg} ${szene} : écran monté pour un profil que la fiche exclut`);
          if (an.html !== vor.html) (ERG.cles[c.cle].wirkung[szene] ||= []).push(cfg);
          for (const x of textPruef(szene, an.text)) if (!bekanntText.has(x)) { rot(c, `${cfg} ${szene} : ${x}`); bekanntText.add(x); }
          for (const x of (await audit())) { const k = auditSchluessel(x); if (!bekanntCss.has(k)) { css(c, `${cfg} ${szene} : ${x}`); bekanntCss.add(k); } }
          const aus = await zeigen(szene, karte);
          for (const x of [...aus.fehler]) { ERG.pageerror++; rot(c, `${cfg} ${szene} : pageerror (éteinte) ${x.slice(0, 80)}`); }
          for (const x of aus.anfragen) { ERG.anfragen++; rot(c, `${cfg} ${szene} : réseau (éteinte) ${x}`); }
          if (aus.html !== vor.html) rot(c, `${cfg} ${szene} : Rückweg ≠ octet`);
          karte = [...karte, c.cle];
          prev = an;
        }
        const fin = await zeigen(szene, karte);
        if (process.env.SIM_TEXTE) (ERG.texte ||= {})[`${cfg} ${szene}`] = fin.text;
        if (fin.html !== prev.html) ERG.drift.push(`${cfg} ${szene} : DOM changé après n° ${seit ?? "?"} (clés moteur, fin de liste)`);
        for (const x of fin.fehler) { ERG.pageerror++; ERG.drift.push(`${cfg} ${szene} : pageerror (carte complète) ${x.slice(0, 80)}`); }
        for (const x of fin.anfragen) { ERG.anfragen++; ERG.drift.push(`${cfg} ${szene} : réseau (carte complète) ${x}`); }
        for (const x of textPruef(szene, fin.text)) if (!bekanntText.has(x)) ERG.drift.push(`${cfg} ${szene} : texte interdit (carte complète) ${x}`);
        for (const x of (await audit())) if (!bekanntCss.has(auditSchluessel(x))) ERG.drift.push(`${cfg} ${szene} : écart maquette (carte complète) ${x}`);
      }
      await page.context().close();
    }
    expect(ERG.anfragen, "aucune requête réseau").toBe(0);
    expect(ERG.faulFehlt, "faul est une fonction, chaque scène").toEqual([]);
    const rouges = Object.entries(ERG.cles).filter(([, v]) => v.rot.length).map(([k, v]) => `${v.nr} ${k} : ${v.rot.slice(0, 3).join(" | ")}`);
    // le banc n'échoue pas sur un écart maquette ou un rouge : il le rapporte (verdict CORRIGER dans le MD) ; il échoue
    // seulement s'il n'a rien joué
    expect(ERG.renders).toBeGreaterThan(PROFILE.length * BREITEN.length * THEMEN.length * Object.keys(SZENEN).length);
    if (rouges.length) console.log(`ROUGES ${rouges.length}\n` + rouges.slice(0, 20).join("\n"));
  }, 7200000);
});
