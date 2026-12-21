// ============================================================
//  QUELLEN (19.12) · croisement « rien d'inventé » sur la V2 R2 — chaque écran V2 rendu dans Chromium, clés R2 AN,
//  deux mondes : LEER (rien lu : appStand vide, aucune lecture) et ECHT (monde inventé _echtWelt.js, déposé par le
//  vrai relais appStandMelden). Relevé du texte visible + title/aria-label. Classes :
//   ID        : identifiant technique visible (v2·…, uuid, maId e01…, Kennung)
//   NULL0     : « 0 » qui tient lieu de « nicht gelesen » (LEER : tout 0 ; ECHT : 0 dans un bloc qui dit « nicht gelesen »)
//   ZAHL_LEER : chiffre métier affiché alors que RIEN n'est lu (monde LEER) — hors dates, heures, KW, Std.-règles listées
//   OHNE_ZEIT : écran qui affiche un chiffre métier sans bandeau de sources portant une heure de lecture
//   ARTEFAKT  : null / undefined / NaN / [object Object]
//  CSS       : texte de style dans l'innerText (« container-name », « { … : … } », @media, --var:)
//  STRICT par défaut : ID, ARTEFAKT, NULL0, CSS (hors ERLAUBT, liste nommée des cas arbitrés légitimes), requête réseau ou erreur
//  JS → rouge. ZAHL_LEER et OHNE_ZEIT sont rapportés seulement (heuristiques). KREUZ_BERICHT=1 : relevé sans échec.
//  Carte : R2 de V2 (19.12, 07:46 UTC : 21 clés AN sur la prod, R0+R1, hôtes ; vergleich/krise/stadt/modi/szenarien/steuerung et R3
//  AUS) + les deux clés V2 de la prod qui touchent ces écrans (lage_null, geld_sicht). KREUZ_KARTE (JSON) remplace la carte.
//  Données INVENTÉES (anschluss/__tests__/_echtWelt.js). Aucune paie ouverte. Relevé JSON dans $KREUZ_OUT (jamais versé).
//  KREUZ_VOLL=1 : le relevé garde chaque bloc (texte, title, aria-label) — preuve « AUS à l'octet » d'une clé par comparaison.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { css } from "../../styles.js";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";

const C = (x) => `concept:v2_${x}`;
const R2_AN = ["echte_daten_1217", "dossier_1216", "gedaechtnis_1216", "l0_1216", "personal_1216", "propagation_1216", "resilienz_1216", "ressourcen_1216",
  "szenario_1216", "zeit_1216", "ziel_1216", "ausfuehrung_1216", "quellen_1218", "modell_1218",                                   // R0
  "dossier_1218", "ausfuehrung_1218", "audit_19_1218", "ueberwachung_1218", "ecran_selbst_1217", "selbst_faelle_1217",            // R1
  "lage_kopf_details_1218", "lage_gesten_1218", "libellen_1218", "bedingungen_libell_1218", "signale_1218", "signal_zustaende_1218",
  "assistent_1218", "quellen_zeit_1218", "warum_1218",                                                                            // R2
  "ecran_lage_1217", "ecran_lage_voll_1218", "ecran_wochenplan_1217", "ecran_dossier_1217", "ecran_mz_1217", "ecran_terrain_1217",
  "zwilling_echt_1218", "audit_terrain_1218", "terrain_l1_1218"].map(C)                                                           // hôtes + avec R2
  .concat(["fix:v2_leitung_kennung_1219", "fix:v2_bestaetigt_ungelesen_1219", "fix:v2_namen_verdikt_1219", "fix:v2_lage_null_1219", "fix:v2_geld_sicht_1218"])
  .concat([C("ohne_id_null_1219")])
  .concat(["fix:v2_mz_rechte_ungelesen_1219"]);   // C2-ROUGES-SUITE (21.12) : AN en prod (app_config lu par COORD2 à 19:16Z) ; sans elle, « Geprüft: 0 Einsätze … nicht gelesen »   // K-OHNE-ID-NULL (ORDRE N°12) : aucune Kennung, « nicht gelesen » au lieu de 0 ; contre-épreuve = KREUZ_KARTE sans elle
const R2_AUS = ["ecran_vergleich_1217", "ecran_krise_1217", "ecran_stadt_1217", "ecran_modi_1218", "ecran_szenarien_1218", "ecran_steuerung_1218",
  "zwilling_suite_1218", "ergebnis_1218", "ergebnis_echt_1219", "krise_voll_1218", "vergleich_tranche_1218"].map(C);
const KARTE = process.env.KREUZ_KARTE ? JSON.parse(process.env.KREUZ_KARTE)
  : Object.fromEntries([...R2_AN.map((k) => [k, "an"]), ...R2_AUS.map((k) => [k, "aus"])]);
const STRENG = process.env.KREUZ_BERICHT !== "1";
// cas ARBITRÉS légitimes (QUELLEN → COORD 19.12) : un 0 CALCULÉ sur une source LUE, pas un « nicht gelesen » déguisé
const ERLAUBT = [
  { k: "NULL0", welt: "echt", re: /^V1 \(Machbarkeit\): \d+ offene Posten · 0 Lücken/, warum: "V1 calculée sur le Wochenplan lu" },
  { k: "NULL0", welt: "echt", re: /^0 Einsätze?$/, warum: "horizon de la Lage : plan lu, aucun Einsatz dans la fenêtre (V2LageVoll.jsx l.131, « nicht gelesen » sinon)" },
  { k: "NULL0", welt: "echt", re: /^0 %$/, kz: "dokument", nah: /^Dokumentdeckung 0 % 0 von [1-9]\d* Einsätzen bestimmbar$/, warum: "Dokumentdeckung : Einsätze LUS, aucun bestimmbar = vrai compte (ordre n°20 COORD2 ; lecture échouée → « nicht gelesen », clé ohne_id_null) — lié au SEUL bloc [data-v2l-kz=dokument] (K-REVUE-2 R1)" },
];
const erlaubt = (f, welt) => ERLAUBT.some((e) => e.k === f.k && e.welt === welt && e.re.test(f.t) && (!e.kz || f.kz === e.kz) && (!e.nah || e.nah.test(f.nah || "")));   // kz/nah : le bloc Kennzahl exact (K-REVUE-2 R1), pas toute la carte
const PROFILE = (process.env.KREUZ_PROFILE || "chefin,master,teamleiter,einsatzleiter,verwaltung").split(",");
const BREITEN = (process.env.KREUZ_BREITEN || "1280,390").split(",").map(Number);
const SCHIRME = (process.env.KREUZ_SCHIRME || "lage,wochenplan,dossier,selbst,mz,terrainLeitung,ausfuehrung,ueberwachung").split(",");   // écrans allumés en R2 (lage = Lage voll, clé ecran_lage_voll AN)
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "src/lib/rechteSpeicher.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2LageVoll } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2Selbst } from "src/modules/v2/ansicht/V2Selbst.jsx";
import { V2MeinZwilling } from "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { V2Ergebniskontrolle } from "src/modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx";
import { V2TerrainLeitung } from "src/modules/v2/ansicht/terrain/V2TerrainLeitung.jsx";
import { V2Ausfuehrung } from "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx";
import { V2Ueberwachung } from "src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx";
const KARTE = ${JSON.stringify(KARTE)};
const HEUTE = "2026-12-16";
const leer = { liste: () => null, abonnieren: () => () => {}, version: () => 0 };   // LEER : liste commune non chargée (null, comme gemeinsamOffen en prod) ; ECHT : lue et vide
const gelesenLeer = { liste: () => [], abonnieren: () => () => {}, version: () => 0 };
window.__zeigen = (schirm, welt, profil) => {
  _readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
  akteurLeserSetzen(() => ({ name: "", rolle: profil, drole: profil }));
  const rolle = DROLE_ZU_ROLLE[profil] || profil; setRechteZeilen([{ rolle, permission: "ansicht.plan" }, { rolle, permission: "ansicht.antr" }]);
  _appStandLeeren();
  if (welt === "echt") appStandMelden(echtStand());
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  const el = schirm === "lage" ? h(V2LageKopf, { daten: null, faelle: [], heute: HEUTE })
    : schirm === "lagevoll" ? h(V2LageVoll, { daten: null, faelle: [], heute: HEUTE })
    : schirm === "wochenplan" ? h(V2WochenplanBand, null)
    : schirm === "dossier" ? h(V2Dossier, null)
    : schirm === "vergleich" ? h(V2Vergleich, null)
    : schirm === "krise" ? h(V2Krise, null)
    : schirm === "selbst" ? h(V2Selbst, null)
    : schirm === "mz" ? h(V2MeinZwilling, { ich: { profil }, daten: { fehler: "nicht gelesen" }, gemeinsamQuelle: welt === "echt" ? gelesenLeer : leer })
    : schirm === "ergebnis" ? h(V2Ergebniskontrolle, null)
    : schirm === "terrainLeitung" ? h(V2TerrainLeitung, null)
    : schirm === "ausfuehrung" ? h(V2Ausfuehrung, { dienste: {}, karte: KARTE, adresse: "" })
    : h(V2Ueberwachung, { rpc: () => Promise.resolve(null) });
  window.__root.render(el);
};
window.__lesen = () => {
  const w = document.getElementById("wurzel");
  const bloecke = [];
  const sel = "p,li,h1,h2,h3,h4,td,th,span,b,button,a,summary,label,div";
  for (const e of w.querySelectorAll(sel)) {
    if (e.children.length && [...e.children].some((c) => c.matches(sel) && (c.innerText || "").trim())) continue;   // feuilles textuelles
    if (typeof e.checkVisibility === "function" && !e.checkVisibility({ checkVisibilityCSS: true })) continue;   // masqué (CSS) : pas à l'écran
    const t = (e.innerText || "").replace(/\\s+/g, " ").trim();
    if (!t) continue;
    const karte = e.closest(".v2e-karte,[data-zustand],section,article") || w;
    const kzEl = e.closest("[data-v2l-kz]");   // K-REVUE-2 R1 : le bloc Kennzahl exact (clé + son texte), pour l'ERLAUBT de la Dokumentdeckung
    bloecke.push({ kz: kzEl ? kzEl.getAttribute("data-v2l-kz") : null, nah: kzEl ? (kzEl.innerText || "").replace(/\\s+/g, " ").trim() : null, t, wo: e.tagName.toLowerCase() + (e.className ? "." + String(e.className).split(" ").join(".") : "") + " < " + (e.parentElement ? e.parentElement.tagName.toLowerCase() + "." + String(e.parentElement.className).split(" ").join(".") : ""), ctx: (karte.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 400), lesen: /nicht gelesen|nicht gemessen|nicht geprüft/.test(karte.innerText || "") });
  }
  for (const e of w.querySelectorAll("[title],[aria-label]")) for (const a of ["title", "aria-label"]) { const v = e.getAttribute(a); if (v && v.trim()) bloecke.push({ t: v.trim(), ctx: "@" + a, attr: true }); }
  const band = w.querySelector("[data-v2-quellen]");
  return { bloecke, band: band ? { gelesen: band.getAttribute("data-gelesen"), text: band.innerText.replace(/\\s+/g, " ").slice(0, 500), zeit: !!w.querySelector("[data-v2-quellen-zeit]") } : null, leer: !w.innerText.trim() };
};
`;

const DATUM = /\b\d{1,2}\.\s?\d{1,2}\.(?:\d{2,4})?|\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}:\d{2}\b|\bKW\s?\d{1,2}\b|\b20\d{2}\b/g;
const ID = /\bv2[·.:][\w.-]+|\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-|\be0[1-9]\b|\bKW\d+-\d{4}\|\d|Kennung\s*[:·]?\s*\S+\d/;
const ART = /\b(null|undefined|NaN)\b|\[object Object\]/;
const CSS = /container-name|container-type|@media|@container|\{[^}]*[a-z-]+\s*:[^}]*\}|\{\s*$|^\s*\}|--[a-z][a-z0-9-]*\s*:/;   // COORD 19.12 : texte de style visible
const NULL0 = /(^|[^\d,.:/-])0(?![\d,.:%])(?=\s|$|[^\w])/;

function klassieren(r, welt) {
  const f = [];
  for (const b of r.bloecke) {
    const ohneDatum = b.t.replace(DATUM, " ");
    if (ID.test(b.t)) f.push({ k: "ID", t: b.t, ctx: b.ctx, wo: b.wo });
    if (ART.test(b.t)) f.push({ k: "ARTEFAKT", t: b.t, ctx: b.ctx });
    if (!b.attr && CSS.test(b.t)) f.push({ k: "CSS", t: b.t, ctx: b.ctx });
    if (b.attr) continue;
    if (NULL0.test(ohneDatum) && (welt === "leer" || b.lesen)) f.push({ k: "NULL0", t: b.t, ctx: b.ctx, kz: b.kz, nah: b.nah });
    else if (welt === "leer" && /\d/.test(ohneDatum)) f.push({ k: "ZAHL_LEER", t: b.t, ctx: b.ctx });
  }
  const zahlen = r.bloecke.filter((b) => !b.attr && /\d/.test(b.t.replace(DATUM, " ")));
  if (welt === "echt" && zahlen.length && !(r.band && r.band.zeit)) f.push({ k: "OHNE_ZEIT", t: `${zahlen.length} blocs chiffrés, bandeau ${r.band ? (r.band.zeit ? "avec heure" : "sans heure") : "absent"}`, ctx: zahlen.slice(0, 4).map((b) => b.t).join(" | ") });
  return f;
}

let c, skript;
const ERG = [];
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 300000);
afterAll(async () => {
  if (c && c.browser) await c.browser.close();
  if (process.env.KREUZ_OUT) fs.writeFileSync(process.env.KREUZ_OUT, JSON.stringify(ERG, null, 1));
});

describe("QUELLEN · croisement V2 R2 « rien d'inventé »", () => {
  for (const profil of PROFILE) for (const breite of BREITEN) {
    it(`${profil} · ${breite}`, async () => {
      if (!c.browser) throw new Error(`Chromium absent : ${c.grund}`);
      const page = await c.seite(skript, { breite, css: `${css}\n${SCHRIFT}`, touch: breite < 600 });
      const anfragen = [];
      page.on("request", (q) => { if (/^https?:/.test(q.url())) anfragen.push(q.url()); });
      for (const schirm of SCHIRME) for (const welt of ["leer", "echt"]) {
        await page.evaluate(([s, w, p]) => window.__zeigen(s, w, p), [schirm, welt, profil]);
        await page.waitForTimeout(400);
        // ouvrir tout ce qui se replie (details, boutons d'onglets aria-expanded=false), une passe
        await page.evaluate(() => { for (const d of document.querySelectorAll("#wurzel details")) d.open = true; });
        await page.waitForTimeout(150);
        const r = await page.evaluate(() => window.__lesen());
        const funde = klassieren(r, welt);
        ERG.push({ profil, breite, schirm, welt, leer: r.leer, band: r.band, bloecke: process.env.KREUZ_VOLL === "1" ? r.bloecke : r.bloecke.length, funde, fehler: [...page.fehler] });
        page.fehler.length = 0;
      }
      ERG.push({ profil, breite, anfragen });
      await page.context().close();
      const hier = ERG.filter((e) => e.schirm && e.profil === profil && e.breite === breite);
      const rot = hier.flatMap((e) => e.funde.filter((f) => ["ID", "ARTEFAKT", "NULL0", "CSS"].includes(f.k) && !erlaubt(f, e.welt)).map((f) => `[${f.k}] ${e.schirm}/${e.welt} « ${f.t.slice(0, 120)} »`));
      const fehler = hier.flatMap((e) => e.fehler.map((x) => `${e.schirm}/${e.welt} : ${x}`));
      if (STRENG) {
        expect([...new Set(rot)], `${profil} · ${breite} : rien d'inventé`).toEqual([]);
        expect(anfragen, "aucune requête réseau").toEqual([]);
        expect(fehler, "aucune erreur JS").toEqual([]);
      }
    }, 600000);
  }
});

// K-REVUE-2 R1 · contre-épreuve de l'ERLAUBT « 0 % » : lié au SEUL bloc [data-v2l-kz=dokument], texte ancré.
describe("ERLAUBT Dokumentdeckung : lié au bloc, pas à la carte", () => {
  const f = (kz, nah) => ({ k: "NULL0", t: "0 %", kz, nah });
  it("Dokumentdeckung, Einsätze lus, 0 bestimmbar → permis", () => {
    expect(erlaubt(f("dokument", "Dokumentdeckung 0 % 0 von 5 Einsätzen bestimmbar"), "echt")).toBe(true);
  });
  it("un « 0 % » de Bedarfsdeckung ou d'Einsatzbereitschaft dans la MÊME carte → ROUGE", () => {
    expect(erlaubt(f("bedarf", "Bedarfsdeckung 0 % Basis Plan"), "echt")).toBe(false);
    expect(erlaubt(f("bereitschaft", "Einsatzbereitschaft 0 % 8 Std. Teilteams · 16 Std. Quelle unbekannt"), "echt")).toBe(false);
    expect(erlaubt(f(null, null), "echt")).toBe(false);   // hors de tout bloc Kennzahl
  });
  it("bloc dokument mais texte non ancré ou sans Einsatz → ROUGE ; monde leer → ROUGE", () => {
    expect(erlaubt(f("dokument", "Dokumentdeckung 0 % 0 von 0 Einsätzen bestimmbar"), "echt")).toBe(false);
    expect(erlaubt(f("dokument", "Dokumentdeckung 0 % 0 von 5 Einsätzen bestimmbar · Bedarfsdeckung 0 %"), "echt")).toBe(false);
    expect(erlaubt(f("dokument", "Dokumentdeckung 0 % 0 von 5 Einsätzen bestimmbar"), "leer")).toBe(false);
  });
});
