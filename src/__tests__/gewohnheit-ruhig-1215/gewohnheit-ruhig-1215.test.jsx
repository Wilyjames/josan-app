// ============================================================
//  REPRISE (15.12.2026) — hotfix:gewohnheit_ruhig_1215 : « et ça pourquoi tu n'as pas fait pareil ? » ; « non tu ne
//  touches que ce que je te demande de faire, juste ça » (propriétaire). SEULEMENT la carte « Gewohnheit der Woche ».
//   ① la clé : seul « an » allume ;
//   ② AUS (absente, « aus », « AN », vide) : PlanZwilling (les panneaux au-dessus du Wochenplan) rendu À L'OCTET comme
//      à la base cea39e9d30 (copie temporaire à côté du fichier, effacée ensuite), sous la carte de prod d'aujourd'hui
//      (einsatz_ruhig AN), pour 5 mondes ;
//   ③ AN : le HTML AN moins la carte Gewohnheit = le HTML AUS moins la carte Gewohnheit, octet pour octet ;
//   ④ AN : la phrase, le contexte, le bouton, le détail replié mais entier, 13/15 dit sans contradiction ;
//   ⑤ lignes complétées seulement ; fichiers épinglés ; interface ; fiche et générés à jour.
//  Carte : fixtures/carte-prod-d1215.json (prod du 15.12 après la pose d). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ohneWochenplan1215 } from "../hotfix-wochenplan-1215/rueckbau.js";   // hotfix:wochenplan_1215 : App.jsx sans ses 3 compléments
import { istPaieName, geaendertSeit, skriptLauf } from "../_c3-paie/bancGarde.js";   // C3 K-BANCS-ATTRAPE 19.12 : paie par le NOM, scripts interdits = NON PROUVÉ

vi.setConfig({ testTimeout: 180000 });
const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
const lies = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8");
const GR = "hotfix:gewohnheit_ruhig_1215";
const BASIS_SHA = "cea39e9d30";
const PROD = JSON.parse(fs.readFileSync(path.join(HIER, "fixtures/carte-prod-d1215.json"), "utf8"));
const AUS_WERTE = [undefined, "aus", "AN", ""];
const karte = (v) => { const k = { ...PROD }; if (v !== undefined) k[GR] = v; return k; };

async function lade(k) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (x) => (ls.has(x) ? ls.get(x) : null), setItem: (x, v) => ls.set(x, String(v)), removeItem: (x) => ls.delete(x), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const KOPIEN = [];
function basisKopie(rel) {
  const alt = execFileSync("git", ["show", `${BASIS_SHA}:${rel}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
  const ext = path.extname(rel);
  const ziel = path.join(WURZEL, path.dirname(rel), `.basis-gewohnheit-${process.pid}-${path.basename(rel, ext)}${ext}`);
  fs.writeFileSync(ziel, alt);
  KOPIEN.push(ziel);
  return ziel;
}
afterAll(() => { for (const f of KOPIEN) try { fs.unlinkSync(f); } catch { /* déjà effacée */ } });
const VZ = "src/modules/zwillingRegler/verhalten";

// ---- les mondes (inventés) ---------------------------------------------------------------------------------
const plusTag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tagVon = (mo) => { const so = plusTag(mo, 6); return `${mo.slice(8, 10)}.${mo.slice(5, 7)}-${so.slice(8, 10)}.${so.slice(5, 7)}.${so.slice(2, 4)}`; };
/** schichten : [[tag 0..6, Baustelle, [[Name, maId]]]] — une Schicht de 8 Std. par personne. */
const woche = (mo, schichten) => ({ tag: tagVon(mo), monday: mo, blocks: schichten.map(([d, bst, wer]) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === d ? bst : "")),
  days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? "Erfolgreich" : "", uhrzeit: i === d ? "07:00-15:00" : "" })),
  pers: wer.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: "100 SiPo", gemeldet: n, abgerechnet: "", maId: id || "" } : {})) })),
})) });
const P = Array.from({ length: 7 }, (_, i) => [`Person ${String(i + 1).padStart(2, "0")} (erfunden)`, `p${i + 1}`]);
const NORD = "Baustelle Nord (erfunden)", OST = "Baustelle Ost (erfunden)", WEST = "Baustelle West (erfunden)", NEU = "Baustelle Neu (erfunden)";
const Q1 = ["Person Ost (erfunden)", "q1"], Q2 = ["Person West (erfunden)", "q2"], N1 = ["Person Neu (erfunden)", "n1"];
const MO51 = "2026-12-14";
const ueblich = (mo) => woche(mo, [[0, NORD, P], [1, OST, [Q1]], [2, OST, [Q1]], [3, OST, [Q1]], [1, WEST, [Q2]], [2, WEST, [Q2]], [3, WEST, [Q2]]]);
const REFS = Array.from({ length: 8 }, (_, i) => ueblich(plusTag(MO51, -7 * (8 - i))));
// KW 51 : chaque personne de Nord 3 Schichten (1 Nord, 2 Neu) = +200 % ; Ost et West manquent ; une nouvelle personne
const ABW51 = woche(MO51, [[0, NORD, P], [3, NEU, P], [4, NEU, P], [3, NORD, [N1]]]);
const GUT51 = ueblich(MO51);
const FEHLT51 = woche(MO51, [[0, NORD, P], [1, WEST, [Q2]], [2, WEST, [Q2]], [3, WEST, [Q2]]]);
const WELTEN = {
  abw: { weeks: [...REFS, ABW51], week: ABW51 },
  gut: { weeks: [...REFS, GUT51], week: GUT51 },
  fehlt: { weeks: [...REFS, FEHLT51], week: FEHLT51 },
  kurz: { weeks: [...REFS.slice(6), ABW51], week: ABW51 },
  ungelesen: { weeks: null, week: ABW51 },
};
const GEMEINSAM = { abdeckung: { stand: "nicht_gemessen", wochen: [] }, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: {}, statusMap: new Map(), fristen: null };
const waehlen = () => {};

async function planHtml(appPfad, welt) {
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const { PlanZwilling } = await import(/* @vite-ignore */ appPfad);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, h(PlanZwilling, { ...GEMEINSAM, ...WELTEN[welt], waehlen }))).replace(/ id="[^"]*"| aria-controls="[^"]*"/g, "");
}

/** Retire la section (et ses sections intérieures) dont la balise ouvrante porte `data-anker="<anker>"`. */
function schneide(html, anker) {
  const re = new RegExp(`<section[^>]*data-anker="${anker.replace(/\./g, "\\.")}"`);
  const m = re.exec(html);
  if (!m) return { rest: html, karte: "" };
  const tag = /<\/?section\b/g;
  tag.lastIndex = m.index;
  let tiefe = 0, t;
  while ((t = tag.exec(html))) {
    tiefe += t[0] === "<section" ? 1 : -1;
    if (tiefe === 0) { const ende = html.indexOf(">", t.index) + 1; return { rest: html.slice(0, m.index) + html.slice(ende), karte: html.slice(m.index, ende) }; }
  }
  throw new Error("section ohne Ende");
}
const AN_KARTE = "zwilling.plan-auffaellig";
const sichtbar = (k) => k.replace(/<div class="zer-detail"[^>]*hidden=""[\s\S]*$/, "").replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const text = (k) => k.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// ------------------------------------------------------------------------------------------------
describe("① la clé", () => {
  it("seul « an » allume", async () => {
    for (const v of AUS_WERTE) { await lade(karte(v)); expect((await import("../../lib/hotfixGewohnheitRuhig1215.js")).gewohnheitRuhigAn(), String(v)).toBe(false); }
    await lade(karte("an")); expect((await import("../../lib/hotfixGewohnheitRuhig1215.js")).gewohnheitRuhigAn()).toBe(true);
    expect(PROD[GR]).toBeUndefined();   // la prod d'aujourd'hui ne la connaît pas
    expect(PROD["hotfix:einsatz_ruhig_1215"]).toBe("an");   // … mais les deux autres cartes sont déjà compactes
    expect(PROD["zwilling:modul_verhalten_1213"]).toBe("an");
  });
});

describe("② AUS = la base cea39e9d30, à l'octet", () => {
  it("PlanZwilling (5 mondes), pour chaque valeur éteinte", async () => {
    const appAlt = basisKopie(`${VZ}/AppZwilling.jsx`);
    const appNeu = path.join(WURZEL, `${VZ}/AppZwilling.jsx`);
    for (const v of AUS_WERTE) {
      for (const welt of Object.keys(WELTEN)) {
        await lade(karte(v)); const alt = await planHtml(appAlt, welt);
        await lade(karte(v)); const neu = await planHtml(appNeu, welt);
        expect(alt, welt).toContain(`data-anker="${AN_KARTE}"`);
        expect(neu, `${String(v)} · ${welt}`).toBe(alt);
      }
    }
  });
});

describe("③ AN : la page moins la carte Gewohnheit = la page AUS moins la carte Gewohnheit", () => {
  it("5 mondes : rien d'autre ne bouge (Abdeckung, Ablauf, ordre)", async () => {
    const app = path.join(WURZEL, `${VZ}/AppZwilling.jsx`);
    for (const welt of Object.keys(WELTEN)) {
      await lade(karte(undefined)); const aus = await planHtml(app, welt);
      await lade(karte("an")); const an = await planHtml(app, welt);
      expect(an, welt).not.toBe(aus);
      expect(schneide(an, AN_KARTE).rest, welt).toBe(schneide(aus, AN_KARTE).rest);
      const ordre = (x) => [...x.matchAll(/data-anker="(zwilling\.plan-[a-z]+)"/g)].map((m) => m[1]).filter((v, i, l) => l.indexOf(v) === i);
      expect(ordre(an), welt).toEqual(ordre(aus));
      expect(schneide(an, AN_KARTE).karte).toContain('data-ruhig1215=""');
    }
  });
});

describe("④ AN : la phrase, le détail, 13 / 15", () => {
  const app = () => path.join(WURZEL, `${VZ}/AppZwilling.jsx`);
  const karten = async (welt, v = "an") => { await lade(karte(v)); return schneide(await planHtml(app(), welt), AN_KARTE).karte; };

  it("des écarts : une ligne, un contexte, « Liste zeigen » et « Details » ; le détail entier, replié", async () => {
    const k = await karten("abw");
    expect(sichtbar(k)).toBe("Gewohnheit der Woche KW 51: 7 Personen deutlich über ihrer üblichen Planung · 0 Baustellen auffällig dazu 2 übliche Baustellen diese Woche ohne Stunden · 2 ohne Gewohnheit (nicht gemessen) Liste zeigen Details");
    expect(k).toMatch(/<div class="zer-detail" hidden="">/);
    expect(k).toContain('class="zer-k" data-anker="zwilling.plan-auffaellig-liste"');
    expect(k).not.toMatch(/<button[^>]*data-haupt/);
    expect(k).toContain('data-ton="orange"');
    // le détail d'aujourd'hui : méthode, tuiles, liste, « Alle zeigen », « Warum? »
    for (const t of ["Geplante Stunden je Baustelle und je Person gegen den Median", "Baustellen auffällig", "Personen über Gewohnheit", "nicht gemessen", "Warum?", "Alle zeigen", "(9)", "weit über der eigenen Gewohnheit"]) expect(k, t).toContain(t);
  });

  it("13 / 15 : le titre du détail dit ce que compte chaque nombre (AUS : la contradiction d'aujourd'hui)", async () => {
    const aus = await karten("abw", "aus");
    expect(text(aus)).toContain("KW 51: 7 Abweichungen von der Gewohnheit");
    expect(text(aus)).toContain("Alle zeigen (9)");
    const an = await karten("abw");
    expect(text(an)).toContain("KW 51: 9 Hinweise in der Liste — 7 Personen über ihrer Gewohnheit, 0 Baustellen auffällig, 2 übliche Baustellen diese Woche ohne Stunden");
    expect(text(an)).not.toContain("7 Abweichungen von der Gewohnheit");
    expect(text(an)).toContain("Alle zeigen (9)");
  });

  it("calme et mesuré : vert ; seulement des Baustellen qui manquent : la phrase d'aujourd'hui ; non mesuré : neutre", async () => {
    let k = await karten("gut");
    expect(sichtbar(k)).toBe("Gewohnheit der Woche KW 51 entspricht der Gewohnheit der letzten 8 Wochen Details");
    expect(k).toContain('data-ton="ok"');
    k = await karten("fehlt");
    expect(sichtbar(k)).toBe("Gewohnheit der Woche KW 51: 1 Baustelle fehlt gegenüber der Gewohnheit Liste zeigen Details");
    k = await karten("kurz");
    expect(sichtbar(k)).toBe("Gewohnheit der Woche Gewohnheit KW 51: nicht gemessen Details");
    expect(k).toContain('data-ton="neutral"');
    k = await karten("ungelesen");
    expect(sichtbar(k)).toBe("Gewohnheit der Woche Gewohnheit der Woche: nicht gemessen Details");
    expect(k).toContain('data-ton="neutral"');
  });

  it("pure : aucune exception", async () => {
    const { gewohnheitRuhig } = await import("../../lib/hotfixGewohnheitRuhig1215.js");
    expect(gewohnheitRuhig(null)).toBe(null); expect(gewohnheitRuhig(undefined)).toBe(undefined);
    expect(gewohnheitRuhig({}).kurz1215.ton).toBe("neutral");
  });
});

describe("⑤ les règles du dépôt", () => {
  const basis = (f) => execFileSync("git", ["show", `${BASIS_SHA}:${f}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
  it("fichiers épinglés et touchés : nombre de lignes de la base, aucune ligne ajoutée", () => {
    const EPINGLE = { "src/legacy/App.jsx": 22520, "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": 236, "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx": 195,
      "src/modules/zwillingRegler/premium/BandPremium.jsx": 91, "src/modules/dispoteam/komm/KommTeam.jsx": 1270, "src/modules/tagesbericht/components/NetzCockpit.jsx": 717, "src/modules/zwillingRegler/verhalten/ZwillingBefund.jsx": 131 };
    for (const [f, n] of Object.entries(EPINGLE)) if (fs.existsSync(path.join(WURZEL, f))) expect(lies(f).split("\n").length - (f.endsWith("NetzCockpit.jsx") ? 0 : 1), f).toBe(n);   // NetzCockpit : 717 compté comme ses propres bancs (split)
    for (const f of ["src/legacy/App.jsx", "src/modules/assistent/components/AssistentFrage.jsx", "src/modules/tagesbericht/components/NetzCockpit.jsx", "src/styles.js", "src/lib/lohn.js", "src/lib/lohnsaetze.js",
      `${VZ}/planZwilling.js`, `${VZ}/ZwillingBefund.jsx`, `${VZ}/EinsatzRuhig1215.jsx`, "src/lib/hotfixEinsatzRuhig1215.js"]) {
      if (istPaieName(f)) { expect(geaendertSeit(BASIS_SHA, WURZEL).has(f), `${f} (paie : nom seul, jamais lu)`).toBe(false); continue; }   // C3 K-BANCS-ATTRAPE
      if (fs.existsSync(path.join(WURZEL, f))) expect(ohneWochenplan1215(f, lies(f)) === basis(f), f).toBe(true);
    }
    expect(lies(`${VZ}/AppZwilling.jsx`).split("\n").length).toBe(basis(`${VZ}/AppZwilling.jsx`).split("\n").length);
  });
  it("le neuf : aucun <select>, aucun champ date / time, aucun px, aucun #000, aucun « h » pour les heures", () => {
    const t = lies("src/lib/hotfixGewohnheitRuhig1215.js");
    expect(t).not.toMatch(/<select|type=["'](date|time)/);
    expect(t.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
    expect(t).not.toMatch(/#000\b/);
    expect(t).not.toMatch(/\d\s?h\b/);
    expect(t).not.toMatch(/import\.meta\.env|process\.env/);
  });
  it("fiche, index des fiches et manifeste à jour", () => {
    const fiche = lies("docs/schalter/hotfix-gewohnheit-ruhig-1215.md");
    expect(fiche).toContain(GR); expect(fiche).toMatch(/Rückweg/);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[GR]).toBe(true);
    skriptLauf("scripts/zwilling-fichen-index.mjs", ["--pruefen"], WURZEL);
    skriptLauf("scripts/messung-schalter-manifest.mjs", ["--pruefen"], WURZEL);
  });
});
