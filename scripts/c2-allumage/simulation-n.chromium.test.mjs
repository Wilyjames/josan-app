// ============================================================
//  C2-ALLUMAGE-SIMULATION (lot I113, compte 2, 19.12.2026) — l'ordre d'allumage du compte 2 joué dans Chromium sur la
//  tête de la pose n, bloc par bloc et clé par clé, SANS aucun hôte réel :
//   - read_from simulé dans la page (_readFromFuerBank + schalterLeserSetzen : le chemin des bancs), jamais une base ;
//   - les VRAIS écrans (scène du banc C2-ZUGANG, données INVENTÉES), 390 et 1280 ;
//   - pour chaque clé : rendu avant / clé an (remontage) / clé éteinte → pageerror 0, requêtes 0, écran monté, aucun texte
//     interdit nouveau, Rückweg à l'octet (DOM éteint = DOM d'avant).
//  Lit scripts/c2-allumage/simulation-ordre.json (simulation.mjs --ordre). Écrit le résultat dans $SIMULATION_AUS si posé.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vorbereiten, seite } from "../../src/modules/v2/ansicht/__tests__/_c2-maquette-gemeinsam.js";
import { ORDRE_JSON, SZENEN, verbotenFinden, PAIE_NOM, JAMAIS } from "./simulation.mjs";

const O = JSON.parse(fs.readFileSync(ORDRE_JSON, "utf8"));
const BREITEN = [390, 1280];
// C3 (A1, ordre COORD3 12:54Z) — liste FERMÉE des écrans qui ne se montent pas sur la carte complète PAR CONCEPTION de l'app.
// Une entrée ne vaut que pour un rendu VIDE (html === "") : si l'écran rend quoi que ce soit, le contrôle redevient le même.
// Preuve et contre-épreuve : scripts/c2-allumage/stadt-ausnahme.test.mjs (vitest, sous le surveillant de paie).
const NICHT_MONTIERBAR = Object.freeze({stadt: "HOTFIX7, V2StadtSchicht.jsx:80 : kopieGesperrt() → null ; la base porte concept:v2_echte_daten_1217, donc Krise A · B · C (copie seulement) ne s'affiche pas ; stadt reste AUS en vrai (décision du Chef)"});
const UHR = "2026-12-18T09:00:00Z";

// La scène du banc C2-ZUGANG (src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx), carte passée en argument.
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
import { V2TerrainMa } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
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
  terrainMa: () => h(V2TerrainMa, { q: null, name: "MA-T", zeit: new Date("2026-12-18T08:00:00Z") }),
  ergebnis: () => h(V2Ergebniskontrolle, { onGehZu: () => {} }),
  mz: () => h(V2MeinZwilling, { profile: ["einsatzleiter", "fuhrpark", "unterkunft", "material"] }),
  pilot: () => h(V2PilotTor, { ich: { drole: "chefin" } }),
};
const ruhe = () => new Promise((r) => setTimeout(() => requestAnimationFrame(() => setTimeout(r, 40)), 40));
window.__zeigen = async (szene, cles, anker) => {
  const K = Object.fromEntries(cles.map((k) => [k, "an"]));
  _readFromFuerBank(K); schalterLeserSetzen(() => K); akteurLeserSetzen(() => ({ drole: "chefin" }));
  if (window.__root) window.__root.unmount();
  const w = document.getElementById("wurzel");
  w.innerHTML = "";
  window.__root = createRoot(w);
  // un QueryClient neuf par rendu (comme l'app, qui en pose un à la racine) : aucun cache d'un rendu à l'autre
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });
  window.__root.render(h(QueryClientProvider, { client: qc }, SZENEN[szene]()));
  await ruhe(); await ruhe();
  return { html: w.innerHTML, text: w.innerText, monte: !!w.querySelector(anker), faul: typeof appTorTeil("faul"), kopie: !!w.querySelector("[data-v2-kopie]") };
};
`;

const SIMUL = O.cles.filter((c) => c.statut === "simulée");
let b;
const ERG = { kopf: O.kopf, tz: process.env.TZ || "", breiten: BREITEN, uhr: UHR, build: process.env.SIMULATION_BUILD || "", pageerror: 0, anfragen: 0, instabil: [], nonMonte: [], faulFehlt: [], torVorher: null, kopie: { lageEcht: "", sichtbar: [] }, vorher: [], cles: [] };

beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 240000);
afterAll(async () => {
  if (b && b.browser) await b.browser.close();
  if (process.env.SIMULATION_AUS) fs.writeFileSync(process.env.SIMULATION_AUS, JSON.stringify(ERG, null, 1) + "\n");
});

describe("C2-ALLUMAGE-SIMULATION · l'ordre du compte 2 joué sur la tête de la pose n (aucun hôte réel)", () => {
  it("① la carte ne contient jamais : paie/projets, pont, wirkung_*, « Ne PAS allumer », dossier_1218, « Pas à poser »", () => {
    const toutes = [...O.basis, ...SIMUL.map((c) => c.cle)];
    expect(toutes.filter((k) => PAIE_NOM.test(k))).toEqual([]);
    for (const k of [...JAMAIS, "concept:v2_dossier_1218", ...O.nieAn]) expect(toutes, k).not.toContain(k);
    expect(SIMUL.length).toBeGreaterThan(30);
  });

  it("② chaque clé simulée, bloc par bloc, 390 et 1280 : pageerror 0, réseau 0, écran monté, aucun texte interdit nouveau, Rückweg à l'octet", async () => {
    expect(b.browser, b.grund).toBeTruthy();
    const je = new Map(O.cles.map((c) => [c.cle, { 390: [], 1280: [] }]));
    const wirkung = new Map(O.cles.map((c) => [c.cle, { 390: [], 1280: [] }]));
    for (const breite of BREITEN) {
      const page = await seite(b, { breite, dunkel: false });
      await page.clock.setFixedTime(new Date(UHR));
      if (!ERG.torVorher) ERG.torVorher = await page.evaluate(() => window.__torVorher);
      const zeigen = async (szene, cles) => {
        const f0 = page.fehler.length, a0 = page.anfragen.length;
        const r = await page.evaluate(([s, k, a]) => window.__zeigen(s, k, a), [szene, cles, SZENEN[szene]]);
        r.fehler = page.fehler.slice(f0); r.anfragen = page.anfragen.slice(a0);
        return r;
      };
      for (const szene of Object.keys(SZENEN)) {
        let karte = [...O.basis];
        let vor = await zeigen(szene, karte);
        const nochmal = await zeigen(szene, karte);
        if (nochmal.html !== vor.html) ERG.instabil.push(`${szene}@${breite}`);
        // I153 : la porte A61 est remplie (« faul est une fonction ») à chaque scène
        if (vor.faul !== "function") ERG.faulFehlt.push(`${szene}@${breite}`);
        for (const [name, extrait] of verbotenFinden(vor.text)) ERG.vorher.push({ szene, breite, name, extrait });
        for (const x of [...vor.fehler, ...nochmal.fehler]) { ERG.pageerror++; je.get(SIMUL[0].cle)[breite].push(`${szene} (base) : pageerror ${x.slice(0, 80)}`); }
        for (const c of SIMUL) {
          const an = await zeigen(szene, [...karte, c.cle]);
          const aus = await zeigen(szene, karte);
          const rot = je.get(c.cle)[breite];
          for (const x of [...an.fehler, ...aus.fehler]) { ERG.pageerror++; rot.push(`${szene} : pageerror ${x.slice(0, 80)}`); }
          for (const x of [...an.anfragen, ...aus.anfragen]) { ERG.anfragen++; rot.push(`${szene} : réseau ${x}`); }
          if (c.szenen.includes(szene) && !an.monte && !(NICHT_MONTIERBAR[szene] && an.html === "")) rot.push(`${szene} : écran non monté`);
          const alt = new Set(verbotenFinden(vor.text).map(([n]) => n));
          for (const [name, extrait] of verbotenFinden(an.text)) if (!alt.has(name)) rot.push(`${szene} : ${name} « ${extrait} »`);
          if (aus.html !== vor.html) rot.push(`${szene} : Rückweg ≠ octet`);
          if (an.html !== vor.html) wirkung.get(c.cle)[breite].push(szene);
          karte = [...karte, c.cle];
          vor = an;
        }
        // I153 : « écran monté », chaque écran, sur la carte complète (base + toute la liste c2 : Pilot n'existe qu'avec n° 38)
        if (!vor.monte && !(NICHT_MONTIERBAR[szene] && vor.html === "")) ERG.nonMonte.push(`${szene}@${breite}`);
        // I153 (règle C1) : echte_daten AN → aucun bandeau Kopie ; lageEcht → « nicht gelesen », sans Kopie
        if (vor.kopie) ERG.kopie.sichtbar.push(`${szene}@${breite}`);
        if (szene === "lageEcht") ERG.kopie.lageEcht = ERG.kopie.lageEcht && !ERG.kopie.lageEcht.startsWith("OK") ? ERG.kopie.lageEcht
          : (!vor.kopie && /nicht gelesen/.test(vor.text) ? "OK (« nicht gelesen », sans Kopie)" : `rouge@${breite} (${vor.kopie ? "Kopie affichée" : "« nicht gelesen » absent"})`);
      }
      await page.context().close();
    }
    for (const c of O.cles) {
      const r = je.get(c.cle);
      const ergebnis = c.statut !== "simulée" ? "non simulée" : (r[390].length || r[1280].length ? "rouge" : "OK");
      ERG.cles.push({ ...c, ergebnis, je: { 390: [...new Set(r[390])], 1280: [...new Set(r[1280])] }, wirkung: wirkung.get(c.cle) });
    }
    const rouges = ERG.cles.filter((c) => c.ergebnis === "rouge").map((c) => `${c.nr} ${c.cle} : ${[...c.je[390], ...c.je[1280]].slice(0, 3).join(" | ")}`);
    expect(ERG.anfragen, "aucune requête réseau").toBe(0);
    expect(ERG.faulFehlt, "faul est une fonction, chaque scène").toEqual([]);
    expect(ERG.kopie.lageEcht, "lageEcht : « nicht gelesen », sans Kopie").toMatch(/^OK/);
    expect(ERG.nonMonte, "écran monté, chaque écran (carte complète)").toEqual([]);
    expect(rouges).toEqual([]);
    // la simulation agit vraiment : des clés à écran changent le DOM de l'écran que leur fiche nomme
    const sichtbar = ERG.cles.filter((c) => c.szenen.some((s) => c.wirkung && c.wirkung[1280].includes(s))).map((c) => c.cle);
    expect(sichtbar.length, "clés à effet visible").toBeGreaterThan(5);
  }, 3600000);
});
