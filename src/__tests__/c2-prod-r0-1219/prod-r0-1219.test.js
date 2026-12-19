// ============================================================
//  C2-PROD-R0-CONTROLE (I165, compte 2, 19.12.2026) — contrôle indépendant de ce que la PROD (1ec2cda549, hotfix7b) montre
//  avec les 13 clés R0 V2 AN depuis 06:25Z.
//  Liste des 13 clés : docs/plan-1217/PROD-SHA ligne 5 (reprise/plan-1217) — copiée dans karte-prod-r0-1219.json (quelle).
//  Carte R0 EXACTE : relevé prod 00:50Z (ist-prod-1219-0050.json) − les 33 clés éteintes après l'incident
//  (CLES-V2-ETEINTES-INCIDENT-1219.txt) + echte_daten_1217 et v2_namen_verdikt_1219 (AN 05:59Z) + les 13 clés R0.
//  Carte R0+R1 : la même + les 6 clés R1 (AN 06:32Z, PROD-SHA ligne 6) = ce que la prod montre maintenant.
//  Scène : les VRAIS composants assemblés (rolldown), Chromium SANS RÉSEAU (toute requête est coupée et relevée),
//  porte A61 remplie : import * as de FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js ; faul doit être une fonction
//  (si kern/appTor.js existe — tête d'essai — la porte appTor reçoit faul ; il n'existe pas sur 1ec2cda549).
//  4 profils (chefin, disponent = drole teamleiter, einsatzleiter, mitarbeiter) × 390/1280 × 3 états du lecteur
//  (echt = données réelles inventées déposées, leer = rien lu, kaputt = lecture qui lève).
//  Règles vérifiées à chaque rendu : 0 [data-v2-kopie] ni marque de Kopie ; « nicht gelesen » pour leer/kaputt sur un écran
//  monté ; 0 erreur de page ; 0 requête ; MA : lui-même seulement, aucun motif d'absence, aucune ville, aucun montant ;
//  aucun montant hors profil Geld ; « Std. » jamais « h » ; dates TT.MM.JJJJ.
//  Ce banc n'ouvre ni n'importe aucun fichier de paie.
//  Rejeu sur le code prod : git worktree add <dir> 1ec2cda549 ; copier ce dossier ; TZ=UTC puis TZ=Europe/Berlin
//    npx vitest run src/__tests__/c2-prod-r0-1219/prod-r0-1219.test.js --maxWorkers=1
//  PROD_R0_SONDE=<fichier> écrit le relevé complet (texte de chaque rendu + écarts).
// ============================================================
import "./_ohnePaie.js"; import "./_ohnePaieCss.js";   // I150p : sous paie-garde.wache.mjs, aucun fichier de paie ouvert (attrappes, voir ces deux fichiers)
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";

const ICI = "src/__tests__/c2-prod-r0-1219";
const DATEI = JSON.parse(fs.readFileSync(`${ICI}/karte-prod-r0-1219.json`, "utf8"));
export const R0 = DATEI.quelle.an_0625_R0;
export const R1 = DATEI.quelle.an_0632_R1;
// STRENG=1 : les clés des correctifs C1 de la tête d'essai AN, et le besoin docs/plan-1217/compte2/besoins/I165/03-ma-nicht-buero appliqué → AUCUN écart.
const STRENG = process.env.PROD_R0_STRENG === "1";
// fix:ausfuehrung_anzeige_1219 : le correctif des dates de l'Ausführung déjà sur la tête d'essai (RACCORD I158c, ea2ea6ad5d) ; sans effet sur 1ec2cda549
// fix:v2_ueberwachung_datum_1219 : le correctif des dates de l'Überwachung de la tête d'essai (RACCORD I163d, 87669877e8) ; idem, sans effet sur 1ec2cda549
export const PATCH_SCHLUESSEL = ["fix:ausfuehrung_anzeige_1219", "fix:v2_ueberwachung_datum_1219"];
// le plantage de l'Ausführung est corrigé SANS clé sur la tête d'essai (« HOTFIX I165 », a103c886b1) : il n'est attendu que sans ce correctif
const NAMEN_HOTFIX = fs.readFileSync("src/modules/v2/anschluss/namenSicht.js", "utf8").includes("HOTFIX I165");
const MIT_PATCH = STRENG ? Object.fromEntries(PATCH_SCHLUESSEL.map((k) => [k, "an"])) : {};
export const KARTE_R0 = { ...DATEI.karte_r0, ...MIT_PATCH };
export const KARTE_R0R1 = { ...KARTE_R0, ...Object.fromEntries(R1.map((k) => [k, "an"])) };
/** Les écarts relevés sur 1ec2cda549 (19.12, I165) — tous sur des lignes C1 (REPRISE), corrigés par un patch de besoin.
 *  « relevé · scène · état · écart » → patch. Un écart de plus, ou de moins, fait échouer le banc. */
export const BESOIN_C1 = {
  ...(NAMEN_HOTFIX ? {} : {
    "R0 · schirm·ausfuehrung · kaputt · plantage": "C1 a103c886b1 (HOTFIX I165)",
    "R0+R1 · host·ausfuehrung · kaputt · plantage": "C1 a103c886b1 (HOTFIX I165)",
    "R0+R1 · schirm·ausfuehrung · kaputt · plantage": "C1 a103c886b1 (HOTFIX I165)",
  }),
  "R0+R1 · schirm·ausfuehrung · echt · date sans année": "C1 I158c · I163d",
  "R0 · schirm·ueberwachung · echt · date sans année": "C1 I158c · I163d",
  "R0+R1 · schirm·ueberwachung · echt · date sans année": "C1 I158c · I163d",
  // tête d'essai seulement (A63 df327dbc57, garde du bureau) : le MA, rien lu, lit « Keine Entscheidungen gespeichert »
  ...(fs.existsSync("src/modules/v2/ansicht/ausfuehrung/anzeige1219.js") ? {
    "R0+R1 · host·ausfuehrung · leer · leer/kaputt sans": "03-ma-nicht-buero",
    "R0+R1 · schirm·ausfuehrung · leer · leer/kaputt sans": "03-ma-nicht-buero",
    // avec le HOTFIX I165, l'état kaputt ne plante plus : le MA y lit aussi « Keine Entscheidungen gespeichert »
    ...(NAMEN_HOTFIX ? { "R0+R1 · host·ausfuehrung · kaputt · leer/kaputt sans": "03-ma-nicht-buero", "R0+R1 · schirm·ausfuehrung · kaputt · leer/kaputt sans": "03-ma-nicht-buero" } : {}),
  } : {}),
};
const BREITEN = [390, 1280];
const ZUSTAENDE = ["echt", "leer", "kaputt"];
const UHR = new Date("2026-12-18T10:00:00Z");
const MIT_TOR = fs.existsSync("src/modules/v2/kern/appTor.js");

export const PROFILE = {
  chefin: { role: "disposition", drole: "chefin", id: "u-chef", name: "Chefin Test" },
  disponent: { role: "disposition", drole: "teamleiter", id: "u-dispo", name: "Dispo Test" },
  einsatzleiter: { role: "disposition", drole: "einsatzleiter", id: "u-el", name: "EL Test" },
  mitarbeiter: { role: "mitarbeiter", drole: "mitarbeiter", id: "u-ma", maId: "e01", name: "Person MA-01" },
};
const GELD = new Set(["chefin"]);

export const KOPIE_SPUR = ["data-v2-kopie", "alle Daten erfunden", "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "Baustelle A", "Baustelle B<", "Tor 5",
  "k-fakt", "k-prog", "k-s-", "Übung (fiktiv)", "(erfunden)", "Gerechnet auf einer Kopie", "data-v2-erfunden", "data-v2-simulation"];

/** Les hôtes de l'app (ce que l'app appelle réellement) et les écrans que les clés R1 allument. */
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
window.__faul = typeof FAUL.faul;
${MIT_TOR ? `import * as TOR from "src/modules/v2/kern/appTor.js";
if (typeof TOR.appTorTeil("faul") !== "function") TOR.appTorSetzen({ faul: FAUL.faul }); window.__faul = typeof TOR.appTorTeil("faul");` : ""}
import { ausfuehrungDazu, V2Ausfuehrung } from "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2Selbst } from "src/modules/v2/ansicht/V2Selbst.jsx";
import { V2Ueberwachung } from "src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx";
import { V2Steuerung, V2Szenarien, V2Modi } from "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
import { mitV2Mz } from "src/modules/v2/ansicht/mz/host.jsx";
import { v2TerrainHeld } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { V2StadtTor } from "src/modules/v2/ansicht/stadt/stadtHost.jsx";
import { libellDazu } from "src/modules/v2/ansicht/libellen/LibellZeile.jsx";
import { bedingungenLibellDazu } from "src/modules/v2/ansicht/bedingungen/BedingungenLibell.jsx";
import { gesteVon } from "src/lib/vernetzung/gesten.js";
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";

const ALT = () => h("div", { "data-alt": "1" }, "ALT");
const ALT_EL = h(ALT);
const MzHost = mitV2Mz(ALT);
const FEHLER = () => { const e = new Error("Lesung kaputt"); e.code = "XX000"; throw e; };
const BOESE = () => new Proxy([], { get(t, k) { if (k === Symbol.toPrimitive || k === "toJSON") return undefined; throw new Error("Woche unlesbar"); } });
const KAPUTT = () => { const s = echtStand(); return { ...s, weeks: BOESE(), week: BOESE(), sd: BOESE(), verf: BOESE() }; };
// état réel : une absence (motif Krank) pour MA-02, pour voir qu'aucun motif ne passe
const ECHT = () => echtStand({ antraege: [{ id: "a1", maId: "e02", typ: "krank", art: "Krank", grund: "Krank", status: "genehmigt", von: "2026-12-16", bis: "2026-12-17" }] });
const DOSSIER = { id: "ent-0000000000000001", objekt: "Baustelle Nord · Zuschlag 1.200 €", phase: "entschieden", gewaehlt: "var-a", effekt: "ausgefuehrt",
  optionen: [{ id: "var-a", name: "Erinnern (350 €)" }], entschieden_am: "2026-12-18T08:05:00Z", diagnose: { fehlendeLesung: [] },
  auftrag: { id: "a-1", geste: "e.erinnern", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T08:06:00Z" } };
const rpcFuer = (z, echtWert) => async (name) => {
  if (z === "kaputt") FEHLER();
  if (z === "leer") return null;
  return echtWert(name);
};
// Ausführung : le vrai echtesRpc ne lève jamais (V2Ausfuehrung.jsx l.31-38) — l'échec y a la forme { fehler, code }
const dienste = (z) => ({ rpc: z === "kaputt" ? async () => ({ fehler: true, code: "XX000" }) : rpcFuer(z, (n) => (n === "zwilling_entscheidungen_lesen" ? [DOSSIER] : null)), gesteVon,
  ja: async () => ({ lief: false }), nein: async () => ({ lief: false }), rueckgaengig: async () => ({ lief: false }), auftragLesen: async () => null });
const UEB = { stand: "2026-12-18T09:00:00Z", quellen: [{ quelle: "kompass", zuletzt: "2026-12-18T08:00:00Z", offen: 1, nicht_mehr_gemeldet: 0, geschlossen: 2, ohne_grund: 0 }], jobs: [] };
const selbstPorten = (z) => { const f = z === "kaputt" ? async () => FEHLER() : async () => null; return { lesen: f, faelle: f, heute: f, setzen: f }; };

const HOSTS = {
  "host·ausfuehrung": () => ausfuehrungDazu(),
  "host·lageKopf": () => h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }),
  "host·selbst": (z) => h(V2Selbst, { porten: selbstPorten(z) }),
  "host·vergleich": () => h(V2Vergleich, null),
  "host·krise": () => h(V2Krise, null),
  "host·steuerung": () => h(V2Steuerung, { tabs: [], zuTab: () => {}, onGehZu: () => {} }),
  "host·szenarien": () => h(V2Szenarien, { zuTab: () => {}, hier: true }),
  "host·modi": () => h(V2Modi),
  "host·mz": () => h(MzHost, {}),
  "host·terrain": () => v2TerrainHeld(ALT_EL, { q: null, name: "Person MA-01", zeit: new Date("2026-12-18T08:00:00Z") }),
  "host·stadt": () => h(V2StadtTor),
  "host·libellen": () => libellDazu(ALT_EL, { titel: "x" }),
  "host·bedingungen": () => bedingungenLibellDazu({}),
};
const SCHIRME = {
  "ausfuehrung": (z) => h(V2Ausfuehrung, { dienste: dienste(z), adresse: "" }),
  "selbst": (z) => h(V2Selbst, { porten: selbstPorten(z) }),
  "ueberwachung": (z) => h(V2Ueberwachung, { rpc: rpcFuer(z, () => UEB) }),
};
// contre-épreuve (hors liste) : la vraie Lage complète nourrie de la copie, comme avant le hotfix7 — la détection DOIT la voir
const PROBE = () => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} }, kette: null, einsaetze: null, heute: "2026-12-18", onGehZu: () => {}, dossierAn: true });
window.__probe = (karte, akteur) => { _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => akteur);
  if (window.__root) { window.__root.unmount(); window.__root = null; }
  const w = document.getElementById("wurzel"); w.innerHTML = ""; window.__root = createRoot(w); flushSync(() => window.__root.render(h(PROBE))); };
window.__szenen = { hosts: Object.keys(HOSTS), schirme: Object.keys(SCHIRME) };
setRechteZeilen(standardZeilen());
window.__zeigen = (art, szene, karte, akteur, z) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => akteur);
  if (window.__root) { window.__root.unmount(); window.__root = null; }
  _appStandLeeren();
  if (z === "kaputt") appStandMelden(KAPUTT(), { an: () => true });
  else if (z === "echt") appStandMelden(ECHT(), { an: () => true });
  const w = document.getElementById("wurzel"); w.innerHTML = "";
  window.__root = createRoot(w);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const el = (art === "host" ? HOSTS : SCHIRME)[szene](z);
  flushSync(() => window.__root.render(h(QueryClientProvider, { client: qc }, el)));
};
`;

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
let B = null;
let SZ = null;
const PROBE = { html: "" };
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

/** { "karte · art·szene · profil · zustand · breite": { html, text, knoten } } + erreurs/réseau. */
async function releve(name, karte, art) {
  const out = {}; const stoer = [];
  for (const breite of BREITEN) {
    const page = await seite(breite);
    if (!SZ) SZ = await page.evaluate(() => ({ ...window.__szenen, faul: window.__faul, geladen: window.__geladen, fehler: window.__buendelFehler || null }));
    for (const szene of art === "host" ? SZ.hosts : SZ.schirme) for (const [profil, akteur] of Object.entries(PROFILE)) for (const z of ZUSTAENDE) {
      const wo = `${name} · ${art === "host" ? "" : "schirm·"}${szene} · ${profil} · ${z} · ${breite}`;
      const f0 = page.fehler.length;
      try { await page.evaluate(([a, s, k, ak, zz]) => window.__zeigen(a, s, k, ak, zz), [art, szene, karte, akteur, z]); }
      catch (e) { stoer.push(`${wo} · plantage : ${String(e && e.message).split("\n")[0]}`); }
      await page.waitForTimeout(120);
      out[wo] = await page.evaluate(() => { const w = document.getElementById("wurzel"); return { html: w.innerHTML, text: w.innerText, knoten: w.getElementsByTagName("*").length }; });
      for (const x of page.fehler.slice(f0)) stoer.push(`${wo} · erreur : ${x}`);
    }
    for (const x of page.anfragen) stoer.push(`${name} · ${art} · ${breite} · réseau : ${x}`);
    await page.context().close();
  }
  return { out, stoer };
}

const ALT_HTML = '<div data-alt="1">ALT</div>';
const MOTIF = /\b(Krank|krank|Urlaub|Sonderurlaub|Elternzeit|Kind krank|AU)\b/;
const STADT = /\b(Berlin|Hamburg|München|Köln|Leipzig|Dresden|Frankfurt|Stuttgart|Hannover|Nürnberg)\b/;
const BETRAG = /\d\s?€|€\s?\d/;
const STUNDE_H = /\b\d+(?:[.,]\d+)?\s?h\b/;
const DATUM_KURZ = /\b\d{1,2}\.\d{1,2}\.(?!\d{4})(?!\d)/;
const DATUM_ISO = /\b\d{4}-\d{2}-\d{2}\b/;

/** Les écarts d'un rendu, en clair. */
export function befund(wo, { html, text, knoten }) {
  const [, szene, profil, z] = wo.split(" · ");
  const b = [];
  for (const m of KOPIE_SPUR) if (html.includes(m)) b.push(`Kopie « ${m} »`);
  const montiert = knoten > 0 && html !== ALT_HTML;
  if (montiert && (z === "leer" || z === "kaputt") && !/nicht gelesen|nicht gemessen/i.test(text)) b.push("leer/kaputt sans « nicht gelesen »");
  if (profil === "mitarbeiter") {
    if (MOTIF.test(text)) b.push(`MA : motif « ${text.match(MOTIF)[0]} »`);
    if (STADT.test(text)) b.push(`MA : ville « ${text.match(STADT)[0]} »`);
    if (/MA-0[2-6]/.test(text)) b.push("MA : autre personne");
  }
  if (!GELD.has(profil) && BETRAG.test(text)) b.push(`montant hors Geld « ${text.match(BETRAG)[0]} »`);
  if (STUNDE_H.test(text)) b.push(`« h » au lieu de « Std. » : « ${text.match(STUNDE_H)[0]} »`);
  if (DATUM_KURZ.test(text)) b.push(`date sans année : « ${text.match(DATUM_KURZ)[0]} »`);
  if (DATUM_ISO.test(text)) b.push(`date ISO : « ${text.match(DATUM_ISO)[0]} »`);
  return b;
}
export function alleBefunde(out) {
  const r = {};
  for (const [wo, v] of Object.entries(out)) { const b = befund(wo, v); if (b.length) r[wo] = b; }
  return r;
}

beforeAll(async () => {
  const c = await chromiumOeffnen();
  if (!c.browser) { B = { grund: c.grund }; return; }
  B = { browser: c.browser, skript: await buendeln(BUEHNE) };
  STAND.r0host = await releve("R0", KARTE_R0, "host");
  STAND.r0schirm = await releve("R0", KARTE_R0, "schirm");
  STAND.r1host = await releve("R0+R1", KARTE_R0R1, "host");
  STAND.r1schirm = await releve("R0+R1", KARTE_R0R1, "schirm");
  { const page = await seite(1280); await page.evaluate(([k, a]) => window.__probe(k, a), [KARTE_R0R1, PROFILE.chefin]);
    PROBE.html = await page.evaluate(() => document.getElementById("wurzel").innerHTML); await page.context().close(); }
  if (process.env.PROD_R0_SONDE) {
    const z = [`porte A61 : faul=${SZ.faul} geladen=${JSON.stringify(SZ.geladen)} tor=${MIT_TOR}`];
    for (const st of Object.values(STAND)) {
      z.push(...st.stoer);
      for (const [wo, v] of Object.entries(st.out)) z.push(`${wo} · ${v.knoten} nœuds · ${(befund(wo, v).join(" | ") || "OK")} · ${v.text.replace(/\s+/g, " ").slice(0, 600)}`);
    }
    fs.writeFileSync(process.env.PROD_R0_SONDE, `${z.join("\n")}\n`);
  }
}, 1800000);
afterAll(async () => { if (B && B.browser) await B.browser.close(); });

describe("C2-PROD-R0 · 13 clés R0 AN sur le code prod : ce que la prod montre (Chromium, sans réseau)", () => {
  it("la liste des 13 clés vient de PROD-SHA ; la carte R0 les porte toutes à « an », avec echte_daten AN", () => {
    expect(R0).toHaveLength(13);
    for (const k of R0) expect(KARTE_R0[k]).toBe("an");
    expect(KARTE_R0["concept:v2_echte_daten_1217"]).toBe("an");
    for (const k of R1) expect(KARTE_R0[k]).toBeUndefined();
  });

  it("porte A61 : les 3 déposants importés, faul est une fonction, la scène s'assemble", () => {
    if (!B.browser) throw new Error(`Chromium absent : ${B.grund}`);
    expect(SZ.fehler).toBeNull();
    expect(SZ.faul).toBe("function");
    expect(SZ.geladen.every((n) => n > 0)).toBe(true);
  });

  it("0 requête réseau ; plantages et écarts = exactement les besoins C1 nommés (STRENG : aucun)", () => {
    const stoer = [...STAND.r0host.stoer, ...STAND.r0schirm.stoer, ...STAND.r1host.stoer, ...STAND.r1schirm.stoer];
    expect(stoer.filter((x) => x.includes("réseau"))).toEqual([]);
    const ist = new Set();
    for (const x of stoer) { const [r, sz, , z] = x.split(" · "); ist.add(`${r} · ${sz} · ${z} · plantage`); }
    for (const st of Object.values(STAND)) for (const [wo, b] of Object.entries(alleBefunde(st.out))) {
      const [r, sz, , z] = wo.split(" · ");
      for (const x of b) ist.add(`${r} · ${sz} · ${z} · ${x.split(" : ")[0].replace(/ «.*$/, "")}`);
    }
    expect([...ist].sort()).toEqual(STRENG ? [] : Object.keys(BESOIN_C1).sort());
  });

  it("carte R0 EXACTE : aucun hôte de l'app n'allume d'écran V2 (rien, ou l'élément d'hier à l'octet)", () => {
    const an = Object.entries(STAND.r0host.out).filter(([, v]) => v.knoten > 0 && v.html !== ALT_HTML).map(([k]) => k);
    expect(an).toEqual([]);
  });

  it("carte R0+R1 : les écrans R1 sont montés (non vides) pour la Chefin", () => {
    for (const s of ["ausfuehrung", "selbst", "ueberwachung"]) expect(STAND.r1schirm.out[`R0+R1 · schirm·${s} · chefin · echt · 1280`].knoten, s).toBeGreaterThan(0);
  });

  it("chaque rendu (R0 et R0+R1, hôtes et écrans) : 0 Kopie, « nicht gelesen », MA = soi, aucun motif, ville ni montant", () => {
    const alle = {};
    for (const st of Object.values(STAND)) for (const [wo, b] of Object.entries(alleBefunde(st.out))) {
      const [r, sz, , z] = wo.split(" · ");
      const hart = b.filter((x) => !x.startsWith("date sans année") && (STRENG || !BESOIN_C1[`${r} · ${sz} · ${z} · ${x.split(" : ")[0].replace(/ «.*$/, "")}`]));
      if (hart.length) alle[wo] = hart;
    }
    expect(alle).toEqual({});
  });

  it("contre-épreuve : la Lage complète nourrie de la copie est vue par la même détection (sinon le banc ne mord pas)", () => {
    const b = befund("probe · kopie · chefin · echt · 1280", { html: PROBE.html, text: "", knoten: 1 });
    expect(b.filter((x) => x.startsWith("Kopie")).length).toBeGreaterThanOrEqual(2);
  });
});
