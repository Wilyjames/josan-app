// ============================================================
//  VERDICT CSS des 20 clés R2 avant allumage (COORD2 10:40Z, ORGANISATION-ZERO-OUBLI §3.5) — prod b1eebe51f3.
//  Carte = clés AN en prod (cssverdict/clesAnProd.txt) + les 20 clés R2 AN (echte_daten déjà AN en prod).
//  Écrans : Lage (kopf + voll), Wochenplan, Dossier, Mein Zwilling, Terrain (MA). 360/390/414/1280, clair et sombre.
//  Profils : 5 bureau (chefin, einsatzleiter, teamleiter, verwaltung, fuhrpark) + 1 MA (maId e01 → « Du »).
//  États : voll (semaine inventée _echtWelt.js) et null (rien de lu). Données INVENTÉES, aucun nom réel.
//  Relevés : id technique, code technique, 0 inventé (état null), montant, motif d'absence, Planspiel/noms chez le MA,
//  chevauchement de textes, texte coupé, débordement horizontal, cibles < 2.75rem, erreurs de page.
//  PAIE : jamais lue. Côté nœud, styles/refonte/lohn.js est remplacé par nom ; côté assemblage, chaque module de paie
//  est une attrape par nom (cssverdict/buendelnOhnePaie.mjs, noms tirés des importeurs hors paie : paieNamen.json).
//  Sorties : VERDICT_OUT=<fichier.json> écrit tous les relevés ; VERDICT_AUS=<clé> rejoue la carte avec cette clé AUS.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { it, expect, beforeAll, afterAll, vi } from "vitest";
vi.mock("../../../../styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }));
import { css } from "../../../../styles.js";
import { chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { buendelnOhnePaie, ZAEHLER } from "../cssverdict/buendelnOhnePaie.mjs";

export const R2_20 = ["concept:v2_lage_kopf_details_1218", "concept:v2_lage_gesten_1218", "concept:v2_libellen_1218", "concept:v2_bedingungen_libell_1218", "concept:v2_signale_1218", "concept:v2_signal_zustaende_1218", "concept:v2_assistent_1218", "concept:v2_quellen_zeit_1218", "concept:v2_warum_1218",
  "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217", "concept:v2_ecran_mz_1217", "concept:v2_ecran_terrain_1217", "concept:v2_zwilling_echt_1218", "fix:v2_leitung_kennung_1219",
  "fix:v2_bestaetigt_ungelesen_1219", "concept:v2_audit_terrain_1218", "concept:v2_terrain_l1_1218"];
const PROD = fs.readFileSync(path.resolve(__dirname, "../cssverdict/clesAnProd.txt"), "utf8").split("\n").map((x) => x.trim()).filter(Boolean);
const AUS = process.env.VERDICT_AUS || "";
export const KORREKTUREN = ["fix:v2_r2_cibles_1219", "fix:v2_r2_datum_1219"];   // les correctifs du verdict, allumés avec R2 (VERDICT_CIBLES=aus : contre-épreuve)
const KARTE = Object.fromEntries([...PROD, ...R2_20, ...(process.env.VERDICT_CIBLES === "aus" ? [] : KORREKTUREN)].filter((k) => k !== AUS).map((k) => [k, "an"]));
const BREITEN = [360, 390, 414, 1280];
const THEMEN = ["light", "dark"];
const ZUSTAENDE = ["voll", "null"];
const NUR = process.env.VERDICT_NUR ? new RegExp(process.env.VERDICT_NUR) : null;   // débogage : ne rendre que les scènes dont le nom correspond
const BUERO = { chefin: "chefin", einsatzleiter: "einsatzleiter", teamleiter: "teamleiter", verwaltung: "verwaltung", fuhrpark: "fuhrpark" };
const PROFILE = { ...Object.fromEntries(Object.entries(BUERO).map(([k, d]) => [k, { role: "disposition", drole: d }])), MA: { role: "mitarbeiter", drole: "mitarbeiter", maId: "e01", mitarbeiterId: "e01" } };
const SZENEN_JE = (profil) => (profil === "MA" ? ["lage", "wochenplan", "wochenplanOffen", "mzMa", "terrainMa"] : ["lage", "lageOffen", "lageVoll", "lageVollOffen", "wochenplan", "wochenplanOffen", "dossier", "mz"]);   // « …Offen » : tous les <details> ouverts + la première pastille de verdict cliquée (SignalMarken, Bedingungen, Experte, Warum)
const UHR = new Date("2026-12-18T10:00:00Z");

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
import * as TOR from "src/modules/v2/kern/appTor.js";
if (typeof TOR.appTorTeil("faul") !== "function") TOR.appTorSetzen({ faul: FAUL.faul });
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2LageVoll } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2TerrainMa } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { V2MeinZwilling } from "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx";
const SZENEN = {
  lage: () => h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }),
  lageVoll: () => h(V2LageVoll, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }),
  wochenplan: () => h(V2WochenplanBand),
  dossier: () => h(V2Dossier, null),
  terrainMa: () => h(V2TerrainMa, { q: null, name: "MA-01", zeit: new Date("2026-12-18T08:00:00Z") }),
  mz: () => h(V2MeinZwilling, { profile: [window.__akteur.drole] }),
  mzMa: () => h(V2MeinZwilling, { profile: ["mitarbeiter"] }),
};
setRechteZeilen(standardZeilen());
window.__zeigen = (szene, karte, akteur, zustand, thema) => {
  window.__akteur = akteur;
  document.documentElement.setAttribute("data-theme", thema);
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => akteur);
  if (window.__root) { window.__root.unmount(); window.__root = null; }
  _appStandLeeren(); TOR.appTorSetzen({ supabase: null });
  if (zustand === "voll") appStandMelden(echtStand(), { an: () => true });
  const w = document.getElementById("wurzel"); w.innerHTML = "";
  window.__root = createRoot(w);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  flushSync(() => window.__root.render(h(QueryClientProvider, { client: qc }, SZENEN[szene.replace(/Offen$/, "")]())));
};
window.__oeffnen = () => { const w = document.getElementById("wurzel"); const b = w.querySelector("button.v2e-vd"); if (b) b.click(); for (const d of w.querySelectorAll("details")) d.open = true; return !!b; };
// les relevés, dans la page
window.__messen = () => {
  const w = document.getElementById("wurzel");
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const versteckt = (e) => { for (let x = e; x && x !== w; x = x.parentElement) { const s = getComputedStyle(x); const r = x.getBoundingClientRect(); if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0 || (s.clip && s.clip !== "auto") || (s.clipPath && s.clipPath !== "none") || r.width <= 1 || r.height <= 1) return true; if (x.parentElement && x.parentElement.tagName === "DETAILS" && !x.parentElement.open && x.tagName !== "SUMMARY") return true; } return false; };
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !versteckt(e); };
  const anker = (e) => { const a = e.closest("[data-anker],[data-tabelle],[data-v2l-stand],section,details"); const z = []; for (let x = e; x && x !== w; x = x.parentElement) { for (const n of x.getAttributeNames()) if (/^data-(anker|v2|tabelle)/.test(n)) z.push(n + (x.getAttribute(n) ? "=" + x.getAttribute(n).slice(0, 40) : "")); if (z.length > 3) break; } return (a ? (a.getAttribute("data-anker") || a.getAttribute("aria-label") || a.tagName) : "") + (z.length ? " [" + z.join(" ") + "]" : ""); };
  const kurz = (e) => ((e.innerText || e.getAttribute("aria-label") || "").replace(/\\s+/g, " ").trim().slice(0, 50) || "<" + e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : "") + ">");
  // feuilles de texte : éléments avec un nœud texte non vide en propre
  const blaetter = [...w.querySelectorAll("*")].filter((e) => sichtbar(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const textRects = blaetter.map((e) => { const rs = []; for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 1 && q.height > 1) rs.push(q); } return { e, rs }; });
  const ueber = [];
  for (let i = 0; i < textRects.length; i += 1) for (let j = i + 1; j < textRects.length; j += 1) {
    const A = textRects[i], B = textRects[j];
    if (A.e.contains(B.e) || B.e.contains(A.e)) continue;
    for (const a of A.rs) for (const b of B.rs) {
      const dx = Math.min(a.right, b.right) - Math.max(a.left, b.left), dy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (dx > 2 && dy > 2) { ueber.push(kurz(A.e) + " ⟂ " + kurz(B.e) + " · " + anker(A.e)); break; }
    }
  }
  const geschnitten = [];
  for (const e of w.querySelectorAll("*")) {
    if (!sichtbar(e)) continue;
    const s = getComputedStyle(e);
    const clip = /hidden|clip/.test(s.overflowX) || /hidden|clip/.test(s.overflow) || s.textOverflow === "ellipsis";
    if (clip && e.scrollWidth > e.clientWidth + 1 && (e.innerText || "").trim()) geschnitten.push(kurz(e) + " (" + e.scrollWidth + ">" + e.clientWidth + ") · " + anker(e));
    if (clip && /hidden|clip/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1 && (e.innerText || "").trim() && s.webkitLineClamp === "none") geschnitten.push("vertical: " + kurz(e) + " · " + anker(e));
  }
  const vw = document.documentElement.clientWidth;
  const raus = [...w.querySelectorAll("*")].filter((e) => sichtbar(e) && e.getBoundingClientRect().right > vw + 1 && !e.closest("[class*=scroll],[style*=overflow]")).filter((e) => { for (let x = e.parentElement; x && x !== w; x = x.parentElement) { const s = getComputedStyle(x); if (/auto|scroll|hidden|clip/.test(s.overflowX)) return false; } return true; }).map((e) => kurz(e) + " · " + anker(e)).slice(0, 5);
  const klein = [...w.querySelectorAll("button,a[href],[role=button],input:not([type=hidden]),summary,select,[tabindex='0']")].filter(sichtbar)
    .map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => r.height < 2.75 * rem - 0.5 || r.width < 2.75 * rem - 0.5).map(({ e, r }) => kurz(e) + " (" + Math.round(r.width) + "×" + Math.round(r.height) + ") · " + anker(e));
  return { text: w.innerText, knoten: w.getElementsByTagName("*").length, ueber, geschnitten, raus, klein, hScroll: document.documentElement.scrollWidth > vw + 1 };
};
`;

export const MUSTER = {
  id: [["UUID", /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i], ["Kennung v2·", /v2·[0-9a-f]{4}/], ["maId", /(^|[^\w])e0\d([^\w]|$)/], ["engagementId", /KW\d\d-\d{4}\|/], ["Schlüssel", /\b(concept|fix|hotfix|lohn|planspiel):[a-z0-9_]+/]],
  code: [["feuille de style", /container-name|[.#][\w-]+\s*\{|\{\s*[a-z-]+\s*:[^}]*\}/], ["undefined/null/NaN", /\b(undefined|NaN)\b|\[object Object\]|(^|\s)null(\s|$)/], ["code brut", /(^|[^\d.,:])(1[05]0|[2-9]00|4[0-9]5)(?= ·| \+|$)/m]],
  montant: [["Betrag", /\d+(?:[.,]\d{1,2})?\s?(?:€|EUR\b)/]],
  format: [["date ISO (TT.MM.JJJJ attendu)", /\b20\d\d-\d\d-\d\d\b/], ["« h » au lieu de « Std. »", /\b\d+(?:[.,]\d+)?\s?h\b/]],
  motiv: [["Abwesenheitsgrund", /\b(Krank|krankgeschrieben|Urlaub|Elternzeit|Sonderurlaub|Kur|Abwesend)\b/]],
};
export const NULL_NULLEN = [["0 inventé", /(^|[^\d,.%])0 (offen|Einsätze?|Schichten|Personen|Posten|von \d|Std\.)/], ["100 %", /100\s?%/], ["alle bereit", /alle bereit/i]];

let B = null; let SKRIPT = ""; const STAND = {}; const STOER = [];
async function releve() {
  for (const thema of THEMEN) for (const breite of BREITEN) {
    const ctx = await B.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1, timezoneId: "Europe/Berlin", locale: "de-DE", colorScheme: thema });
    await ctx.clock.setFixedTime(UHR);
    const anfragen = [];
    await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
    const page = await ctx.newPage(); const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e && e.message) + (process.env.VERDICT_STACK ? " @ " + String(e && e.stack).split("\n").slice(1, 6).join(" | ") : "")));
    await page.setContent(`<!doctype html><html lang="de" data-theme="${thema}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\nhtml,body{margin:0;background:var(--grund)}#wurzel{padding:1rem;display:flex;flex-direction:column;gap:1rem}</style></head><body><div id="wurzel"></div></body></html>`);
    await page.addScriptTag({ content: SKRIPT });
    for (const zustand of ZUSTAENDE) for (const [profil, akteur] of Object.entries(PROFILE)) for (const szene of SZENEN_JE(profil)) {
      const wo = `${zustand} · ${profil} · ${szene} · ${breite} · ${thema}`;
      if (NUR && !NUR.test(wo)) continue;
      const f0 = fehler.length;
      await page.evaluate(([s, k, a, z, t]) => window.__zeigen(s, k, a, z, t), [szene, KARTE, akteur, zustand, thema]);
      await page.waitForTimeout(250);
      if (szene.endsWith("Offen")) { await page.evaluate(() => window.__oeffnen()); await page.waitForTimeout(150); await page.evaluate(() => { for (const d of document.querySelectorAll("#wurzel details")) d.open = true; }); await page.waitForTimeout(100); }
      STAND[wo] = await page.evaluate(() => window.__messen());
      for (const x of fehler.slice(f0)) STOER.push(`${wo} · erreur : ${x}`);
    }
    for (const x of anfragen) STOER.push(`${breite} · réseau : ${x}`);
    await ctx.close();
  }
}
export function befunde(stand) {
  const out = [];
  for (const [wo, m] of Object.entries(stand)) {
    const [zustand, profil, szene] = wo.split(" · ");
    const t = m.text || "";
    for (const [art, liste] of Object.entries(MUSTER)) for (const [n, re] of liste) { const x = re.exec(t); if (x) out.push({ wo, art, n, beleg: t.slice(Math.max(0, x.index - 50), x.index + 50).replace(/\s+/g, " ") }); }
    if (zustand === "null") for (const [n, re] of NULL_NULLEN) { const x = re.exec(t); if (x) out.push({ wo, art: "null0", n, beleg: t.slice(Math.max(0, x.index - 50), x.index + 50).replace(/\s+/g, " ") }); }
    if (profil === "MA") {
      if (/Planspiel/.test(t)) out.push({ wo, art: "ma", n: "Digitaler Zwilling", beleg: "" });
      const fremd = /Person MA-0[2-6]/.exec(t); if (fremd) out.push({ wo, art: "ma", n: "fremder Name", beleg: t.slice(Math.max(0, fremd.index - 40), fremd.index + 40).replace(/\s+/g, " ") });
      if (/Person MA-01/.test(t)) out.push({ wo, art: "ma", n: "eigener Name statt « Du »", beleg: "" });
    }
    for (const x of m.ueber) out.push({ wo, art: "chevauchement", n: "", beleg: x });
    for (const x of m.geschnitten) out.push({ wo, art: "coupé", n: "", beleg: x });
    for (const x of m.raus) out.push({ wo, art: "déborde", n: "", beleg: x });
    if (m.hScroll) out.push({ wo, art: "déborde", n: "défilement horizontal de la page", beleg: "" });
    for (const x of m.klein) out.push({ wo, art: "cible", n: "< 2.75rem", beleg: x });
  }
  return out;
}

beforeAll(async () => {
  const c = await chromiumOeffnen();
  if (!c.browser) { B = null; STOER.push(c.grund); return; }
  B = c.browser;
  SKRIPT = await buendelnOhnePaie(BUEHNE);
  await releve();
  if (process.env.VERDICT_OUT) fs.writeFileSync(process.env.VERDICT_OUT, JSON.stringify({ aus: AUS, attrapen: [...ZAEHLER.attrapen].sort(), stoer: STOER, befunde: befunde(STAND), texte: Object.fromEntries(Object.entries(STAND).map(([k, v]) => [k, { text: v.text, knoten: v.knoten }])) }, null, 1));
}, 3600000);
afterAll(async () => { if (B) await B.close(); });

it("Chromium et assemblage sans paie", () => {
  expect(B, STOER.join(" | ")).toBeTruthy();
  expect(SKRIPT).not.toMatch(/__buendelFehler/);
  // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie retirée — plus d'attrape de paie à compter.
});
it("toutes les scènes rendues, aucune erreur de page", () => {
  const n = ZUSTAENDE.length * THEMEN.length * BREITEN.length * Object.keys(PROFILE).reduce((s, p) => s + SZENEN_JE(p).length, 0);
  if (!NUR) expect(Object.keys(STAND).length).toBe(n);
  expect(STOER.filter((x) => !/réseau/.test(x))).toEqual([]);
});
it("relevé : aucun id, code, montant, motif ; MA : « Du », sans Planspiel ; aucun chevauchement, coupe, débordement ; cibles ≥ 2.75rem", () => {
  const b = befunde(STAND);
  const zusammen = {}; for (const x of b) { const k = `${x.art} · ${x.n} · ${x.beleg}`; (zusammen[k] ||= []).push(x.wo); }
  expect(Object.entries(zusammen).map(([k, w]) => `${k} — ${w.length}× (${w[0]})`)).toEqual([]);
});
it("contre-épreuve du détecteur", () => {
  const faux = { "null · MA · lage · 390 · light": { text: "Person MA-02 · 0 offen · 12,50 € · Urlaub · v2·16b2 · Team 150 + 100 · undefined · 2026-12-14 · 8 h", ueber: ["a ⟂ b"], geschnitten: ["c"], raus: [], klein: ["d (20×20)"], hScroll: true } };
  const arten = new Set(befunde(faux).map((x) => x.art));
  expect([...arten].sort()).toEqual(["chevauchement", "cible", "code", "coupé", "déborde", "format", "id", "ma", "montant", "motiv", "null0"].sort());
  expect(befunde({ "voll · chefin · lage · 1280 · dark": { text: "Baustelle Nord · Mo 14.12., 22–6 Uhr · 150 SA · Person MA-02 · 18.12.2026 · 8 Std.", ueber: [], geschnitten: [], raus: [], klein: [], hScroll: false } })).toEqual([]);
});
