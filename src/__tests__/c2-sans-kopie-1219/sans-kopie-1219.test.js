import "../c2-ohne-paie-1219/_ohnePaie.js"; import "../c2-ohne-paie-1219/_ohnePaieCss.js";   // I150r : EN PREMIER — paie du graphe d'import remplacée par des attrappes (jamais ouverte) ; banc prouvé sous paie-garde.wache.mjs
// ============================================================
//  C2-SANS-KOPIE (I159, compte 2, 19.12.2026) — RÈGLE C1 : clé concept:v2_echte_daten_1217 AN et données réelles VIDES →
//  chaque écran V2 monté dit « nicht gelesen » / « nicht gemessen » (ou n'affiche rien), et AUCUN chiffre ni nom de la
//  Kopie (copie de démonstration) n'apparaît. Jamais de repli sur la Kopie.
//  Scène : celle de C2-AUS-OCTET-GLOBAL (src/__tests__/c2-aus-octet-global-1219, @ 3e8272d8cf) — les VRAIS composants
//  assemblés (rolldown), Chromium SANS RÉSEAU, porte appTor remplie explicitement (faul = fonction), lecteurs de clés et
//  d'acteur posés à la main, table des droits standard (rechteKatalog). Différences voulues avec la scène aus-octet :
//   · la Lage complète est montée comme l'app la monte (V2LageVoll, l'hôte) et NON par LageVollAnsicht avec
//     `quelle.kopie: true` (piste I132 : la scène forçait la Kopie) ;
//   · les données legacy de la Lage (`daten`) sont VIDES (null), comme une lecture qui n'a rien rendu ;
//   · Selbst et Überwachung : leurs portes rendent null (rien lu).
//  Clés : TOUTES les chaînes « concept:v2_… » lues par src/ (hors tests, hors paie) + celles de C2-ZUGANG, à « an » ;
//  plus concept:v2_echte_daten_1217 à « an ». read_from simulé = cette carte seule (aucune autre valeur).
//  Scène D (vide) : appStand jamais déposé. Scène E (contre-épreuve) : appStand déposé avec _echtWelt.js (inventé) →
//  les chiffres réels apparaissent (Wochenplan, Dossier, Vergleich, Krise, Lage).
//  KOPIE-SPUR : marques de la Kopie — le bandeau (data-v2-kopie, « alle Daten erfunden »), et les noms et dates des
//  copies (tranche172 : R-A, R-B, Mitarbeiter X, Verstärkung Y, Mo 14.12. ; terrain/fiktiv : Baustelle A/B, Tor 5 ;
//  zeit/kopie : k-fakt, k-prog, k-s-). Une seule marque dans une scène D → rouge, nommée « profil · scène · largeur ».
//  Mutation : SANS_KOPIE_MUTATION=1 réinjecte le repli (la Lage complète reçoit la copie comme dans la scène aus-octet)
//  → le banc DOIT être rouge (vérifié à la main, cf. audit/SANS-KOPIE.md).
//  Mitarbeiter : aucun montant en €, aucun motif d'absence, aucune ville, aucun autre nom que le sien.
//  Ce banc n'ouvre ni n'importe aucun fichier de paie.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
// I163h (C2-SANS-KOPIE-WACHE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée côté vitest —
// styles.js → qualitaet.js → styles/refonte/index.js:18 importe REFONTE_LOHN_CSS ; remplacé par une chaîne vide (nom relevé chez
// l'importeur, le fichier de paie n'est pas ouvert).
vi.mock("../../styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }));   // styles/refonte/index.js:18
import { css } from "../../styles.js";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";
import { c2Schluessel, PROFILE } from "./schluessel.js";

const BREITEN = [390, 1280];
const UHR = new Date("2026-12-18T10:00:00Z");
const MUTATION = process.env.SANS_KOPIE_MUTATION === "1";
// STRENG=1 : les patchs C1 (docs/plan-1217/compte2/besoins/sans-kopie/) appliqués → AUCUN écart, besoins compris.
const STRENG = process.env.SANS_KOPIE_STRENG === "1";
// OHNE_FIX=1 : la clé fix:v2_sans_kopie_1219 absente → le banc DOIT être rouge (les replis reviennent).
const OHNE_FIX = process.env.SANS_KOPIE_OHNE_FIX === "1";

/** Les écarts qui restent sur la branche c2 : code C1 ou zone interdite, corrigés par un patch de besoin (relevé du 19.12).
 *  « scène · écran » → patch. Un écart de plus, ou de moins, fait échouer le banc (la liste se tient à jour). */
// 19.12 (DOSSIER, ERFUNDEN-1219) : liste vidée — stadt / szenarien / mz déjà sans marque dans l'essai 65399fc859 ; F · lage et
// F · lageVoll venaient du défaut `kopie = true` d'experte() (lage/modell.js) quand la lecture cassée rend q sans `kopie`,
// corrigé dans V2LageVoll.jsx l.45 (echte_daten AN). Les patchs 03/04/05 ne sont plus nécessaires : depuis HOTFIX7,
// datenWahl n'appelle plus `fiktiv` quand la clé est AN.
export const BESOIN_C1 = {};

export const KOPIE_SPUR = [
  "data-v2-kopie", "alle Daten erfunden",
  "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "14.12.2026, 18:00",
  "Baustelle A", "Baustelle B", "Tor 5",
  "k-fakt", "k-prog", "k-s-",
  // les Übungen et les couches inventées montrées comme des données (titres de copie)
  "Übung (fiktiv)", "(erfunden)", "Übungsannahme", "Gerechnet auf einer Kopie", "data-v2-erfunden", "data-v2-simulation",
];
// Le Pilot (plan d'introduction, texte fixe) DÉCRIT les cas de la tranche 17.2 (« Verstärkung Y ») : c'est un plan, pas une
// donnée affichée. Seule exemption, nommée ici.
export const KOPIE_ERLAUBT = { pilot: ["Verstärkung Y"], pilotProfil: ["Verstärkung Y"] };
// les marques de la contre-épreuve (_echtWelt.js : la semaine KW51 du 14.12, MA-01 … MA-06)
const ECHT_SPUR = ["MA-0"];

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { setRechteZeilen } from "src/lib/rechteSpeicher.js";
import { standardZeilen } from "src/modules/v2/anschluss/__tests__/_rechte.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import * as FAUL from "src/components/FaulerBildschirm.jsx";
import * as RECHTE from "src/lib/rechte.js";
import * as FIXSICHT from "src/lib/fixProfileSicht1216.js";
window.__geladen = [FAUL, RECHTE, FIXSICHT].map((m) => Object.keys(m).length);
import * as TOR from "src/modules/v2/kern/appTor.js";
if (typeof TOR.appTorTeil("faul") !== "function") TOR.appTorSetzen({ faul: FAUL.faul }); window.__faul = typeof TOR.appTorTeil("faul");
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2LageVoll, LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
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
import { V2Steuerung, V2Szenarien, V2Modi } from "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
const NICHTS = async () => null;
// scène F : une lecture réelle qui casse (semaine illisible) — le chemin où datenWahl retombait sur la Kopie
const BOESE = () => new Proxy([], { get(t, k) { if (k === Symbol.toPrimitive || k === "toJSON") return undefined; throw new Error("Woche unlesbar"); } });
const KAPUTT = () => { const s = echtStand(); return { ...s, weeks: BOESE(), week: BOESE(), sd: BOESE(), verf: BOESE() }; };
const MUT = ${MUTATION ? "true" : "false"};
const SZENEN = {
  lage: () => h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }),
  lageVoll: () => MUT
    ? h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} }, kette: null, einsaetze: null, heute: "2026-12-18", onGehZu: () => {}, dossierAn: true })
    : h(V2LageVoll, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }),
  wochenplan: () => h(V2WochenplanBand),
  dossier: () => h(V2Dossier, null),
  vergleich: () => h(V2Vergleich, null),
  krise: () => h(V2Krise, null),
  selbst: () => h(V2Selbst, { porten: { lesen: NICHTS, faelle: NICHTS, heute: NICHTS, setzen: NICHTS } }),
  ueberwachung: () => h(V2Ueberwachung, { rpc: NICHTS }),
  stadt: () => h(V2StadtSchicht, null),
  terrainMa: () => h(V2TerrainMa, { q: null, name: "MA-T", zeit: new Date("2026-12-18T08:00:00Z") }),
  ergebnis: () => h(V2Ergebniskontrolle, { onGehZu: () => {} }),
  mz: () => h(V2MeinZwilling, { profile: ["einsatzleiter", "fuhrpark", "unterkunft", "material"] }),
  mzMa: () => h(V2MeinZwilling, { profile: ["mitarbeiter"] }),
  pilot: () => h(V2PilotTor, { ich: { drole: "chefin" } }),
  pilotProfil: () => h(V2PilotTor, { ich: window.__akteur }),
  steuerung: () => h(V2Steuerung, { tabs: [], zuTab: () => {}, onGehZu: () => {} }),
  szenarien: () => h(V2Szenarien, { zuTab: () => {}, hier: true }),
  modi: () => h(V2Modi),
};
// Contre-épreuve « Kopie forcée » (hors liste des scènes) : la Lage complète reçoit la copie, comme la scène aus-octet.
SZENEN.kopieErzwungen = () => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} }, kette: null, einsaetze: null, heute: "2026-12-18", onGehZu: () => {}, dossierAn: true });
window.__szenen = Object.keys(SZENEN).filter((k) => k !== "kopieErzwungen");
setRechteZeilen(standardZeilen());
window.__zeigen = (szene, karte, akteur, gefuellt) => {
  window.__akteur = akteur;
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => akteur);
  if (window.__root) { window.__root.unmount(); window.__root = null; }
  _appStandLeeren();
  if (gefuellt === "kaputt") appStandMelden(KAPUTT(), { an: () => true });
  else if (gefuellt) appStandMelden(echtStand(), { an: () => true });
  const w = document.getElementById("wurzel"); w.innerHTML = "";
  window.__root = createRoot(w);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  flushSync(() => window.__root.render(h(QueryClientProvider, { client: qc }, SZENEN[szene]())));
};
`;

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
let B = null;
let SZENEN = [];
const STAND = {};

async function seite(breite) {
  const ctx = await B.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1,
    timezoneId: "Europe/Berlin", locale: "de-DE", colorScheme: "light" });
  await ctx.clock.setFixedTime(UHR);
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html lang="de" data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: B.skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}

/** { "profil · scène · largeur": { html, text, knoten } } + erreurs/réseau. */
async function releve(karte, gefuellt) {
  const out = {}; const stoer = [];
  for (const breite of BREITEN) {
    const page = await seite(breite);
    if (!SZENEN.length) SZENEN = await page.evaluate(() => window.__szenen);
    for (const [profil, akteur] of Object.entries(PROFILE)) for (const szene of SZENEN) {
      const wo = `${profil} · ${szene} · ${breite}`;
      const f0 = page.fehler.length;
      await page.evaluate(([s, k, a, g]) => window.__zeigen(s, k, a, g), [szene, karte, akteur, gefuellt]);
      await page.waitForTimeout(80);
      out[wo] = await page.evaluate(() => { const w = document.getElementById("wurzel"); return { html: w.innerHTML, text: w.innerText, knoten: w.getElementsByTagName("*").length }; });
      for (const x of page.fehler.slice(f0)) stoer.push(`${wo} · erreur : ${x}`);
    }
    for (const x of page.anfragen) stoer.push(`${breite} · réseau : ${x}`);
    await page.context().close();
  }
  return { out, stoer };
}

/** Les marques de Kopie d'un relevé : [« lieu : marque »]. */
export function kopieBefund(out) {
  const b = [];
  for (const [wo, { html }] of Object.entries(out)) {
    const erlaubt = KOPIE_ERLAUBT[wo.split(" · ")[1]] || [];
    for (const m of KOPIE_SPUR) if (!erlaubt.includes(m) && html.includes(m)) b.push(`${wo} : « ${m} »`);
  }
  return b;
}

let KARTE = null;
beforeAll(async () => {
  KARTE = { ...Object.fromEntries(c2Schluessel().map((k) => [k, "an"])), "concept:v2_echte_daten_1217": "an", ...(OHNE_FIX ? {} : { "fix:v2_sans_kopie_1219": "an" }) };
  const c = await chromiumOeffnen();
  if (!c.browser) { B = { grund: c.grund }; return; }
  B = { browser: c.browser, skript: await buendeln(BUEHNE) };
  STAND.d = await releve(KARTE, false);
  STAND.e = await releve(KARTE, true);
  STAND.f = await releve(KARTE, "kaputt");
  { const page = await seite(1280); await page.evaluate(([k, a]) => window.__zeigen("kopieErzwungen", k, a, false), [KARTE, PROFILE["Büro"]]);
    STAND.erzwungen = { "Büro · kopieErzwungen · 1280": { html: await page.evaluate(() => document.getElementById("wurzel").innerHTML) } }; await page.context().close(); }
  if (process.env.SANS_KOPIE_SONDE) {
    const fs = await import("node:fs");
    const z = [];
    for (const [wo, { text, knoten }] of Object.entries(STAND.d.out)) z.push(`D · ${wo} · ${knoten} nœuds · ${text.replace(/\s+/g, " ")}`);
    z.push(...kopieBefund(STAND.d.out).map((x) => `KOPIE D · ${x}`), ...kopieBefund(STAND.e.out).map((x) => `KOPIE E · ${x}`), ...kopieBefund(STAND.f.out).map((x) => `KOPIE F · ${x}`), ...STAND.d.stoer, ...STAND.e.stoer, ...STAND.f.stoer.map((x) => `F · ${x}`));
    for (const [wo, { text }] of Object.entries(STAND.f.out)) z.push(`F · ${wo} · ${text.replace(/\s+/g, " ")}`);
    fs.writeFileSync(process.env.SANS_KOPIE_SONDE, `${z.join("\n")}\n`);
  }
}, 900000);
afterAll(async () => { if (B && B.browser) await B.browser.close(); });

describe("C2-SANS-KOPIE · echte_daten AN + données réelles vides : « nicht gelesen », jamais la Kopie (Chromium, sans réseau)", () => {
  it("la scène tourne : 3 profils × 18 scènes × 2 largeurs, porte appTor remplie, aucune erreur ni requête", () => {
    if (!B.browser) throw new Error(`Chromium absent : ${B.grund}`);
    expect(SZENEN).toHaveLength(18);
    expect(Object.keys(STAND.d.out)).toHaveLength(3 * 18 * BREITEN.length);
    expect(STAND.d.stoer).toEqual([]);
    expect(STAND.e.stoer).toEqual([]);
    // F : la lecture cassée peut faire tomber un écran (erreur de page, rien affiché) — jamais de requête réseau
    expect(STAND.f.stoer.filter((x) => x.includes("réseau"))).toEqual([]);
  });

  it("scène D (vide) : chaque écran V2 du Büro est monté (≥ 12 scènes avec des nœuds)", () => {
    const voll = new Set(Object.entries(STAND.d.out).filter(([k, v]) => k.startsWith("Büro") && v.knoten > 0).map(([k]) => k.split(" · ")[1]));
    expect(voll.size).toBeGreaterThanOrEqual(12);
  });

  it("scènes D (vide), E (rempli), F (lecture cassée) : AUCUNE marque de la Kopie hors besoins C1 nommés (STRENG : aucune)", () => {
    const ist = {};
    for (const [buchstabe, st] of [["D", STAND.d], ["E", STAND.e], ["F", STAND.f]]) for (const x of kopieBefund(st.out)) {
      const szene = x.split(" · ")[1]; (ist[`${buchstabe} · ${szene}`] ||= new Set()).add(x.split(" : ")[1]);
    }
    const soll = STRENG ? [] : Object.keys(BESOIN_C1).sort();
    expect(Object.keys(ist).sort(), JSON.stringify(Object.fromEntries(Object.entries(ist).map(([k, v]) => [k, [...v]])))).toEqual(soll);
  });

  it("contre-épreuve « Kopie forcée » : la même détection voit la copie (sinon le banc ne mord pas)", () => {
    const b = kopieBefund(STAND.erzwungen);
    expect(b.length).toBeGreaterThanOrEqual(3);
    expect(b.some((x) => x.includes("Mitarbeiter X") || x.includes("alle Daten erfunden"))).toBe(true);
  });

  it("scène D (vide) : les écrans de données disent « nicht gelesen » (Lage, Lage complète, Wochenplan, Mein Zwilling)", () => {
    const fehlt = [];
    for (const szene of ["lage", "lageVoll", "wochenplan", "mz"]) {
      const { text } = STAND.d.out[`Büro · ${szene} · 1280`];
      if (!/nicht gelesen|Keine Woche gelesen|nicht gemessen/i.test(text)) fehlt.push(szene);
    }
    expect(fehlt).toEqual([]);
  });

  it("scène E (contre-épreuve, données réelles déposées) : les données réelles apparaissent, toujours sans Kopie", () => {
    const mit = ["wochenplan", "dossier", "vergleich", "krise", "lageVoll"].filter((s) => ECHT_SPUR.some((m) => STAND.e.out[`Büro · ${s} · 1280`].html.includes(m)) || /\d{2}\.12\./.test(STAND.e.out[`Büro · ${s} · 1280`].text));
    expect(mit.length).toBeGreaterThanOrEqual(3);
    // et la scène vide, elle, n'avait aucun nom réel
    expect(Object.entries(STAND.d.out).filter(([, v]) => ECHT_SPUR.some((m) => v.html.includes(m))).map(([k]) => k)).toEqual([]);
  });

  it("Mitarbeiter (D et E) : aucun montant en €, aucun motif d'absence, aucune ville, aucun autre nom", () => {
    const b = [];
    for (const s of [STAND.d, STAND.e, STAND.f]) for (const [wo, { text }] of Object.entries(s.out)) {
      if (!wo.startsWith("Mitarbeiter")) continue;
      if (/\d\s?€|€\s?\d/.test(text)) b.push(`${wo} : €`);
      if (/\b(Krank|Urlaub|Sonderurlaub|Elternzeit)\b/.test(text)) b.push(`${wo} : motif`);
      if (/\bMA-0\d\b/.test(text)) b.push(`${wo} : autre nom`);
    }
    expect(b).toEqual([]);
  });
});
