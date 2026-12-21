// ============================================================
//  REPRISE (15.12.2026) — hotfix:einsatz_ruhig_1215 : « les 2 ci c est fait too much.. trouver une façon de donner
//  l'info sans surmener le einsatzplanung » ; « ça a sa place, l'info est essentielle... mais on ne doit pas trop
//  souffrir pour arriver au planning » (propriétaire).
//   ① la clé : seul « an » allume ;
//   ② AUS (absente, « aus », « AN », vide) : PlanZwilling (les 4 panneaux au-dessus du Wochenplan) et ZwillingBefund
//      rendus À L'OCTET comme à la base 44cd4f079a (copies temporaires à côté des fichiers, effacées ensuite), sous la
//      carte de prod d'aujourd'hui, pour 5 mondes ;
//   ③ AN : le HTML AN moins les deux cartes (Abdeckung, Ablauf) = le HTML AUS moins les deux cartes d'aujourd'hui,
//      octet pour octet — rien d'autre ne bouge ;
//   ④ AN : les phrases (exactes, mêmes chiffres), le détail replié mais entier, « nicht prüfbar » seulement dans le
//      détail, le bouton crème et or, 478 ≠ 439 + 60 dit sans addition fausse ;
//   ⑤ lignes complétées seulement ; fichiers épinglés ; interface (pas de px hors 1px, pas de #000, pas de « h ») ;
//      fiche et générés à jour.
//  Carte : src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json (prod du 15.12). DONNÉES INVENTÉES.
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
const ER = "hotfix:einsatz_ruhig_1215";
const BASIS_SHA = "44cd4f079a";
const PROD = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const AUS_WERTE = [undefined, "aus", "AN", ""];
const karte = (v) => { const k = { ...PROD }; if (v !== undefined) k[ER] = v; return k; };

async function lade(k) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (x) => (ls.has(x) ? ls.get(x) : null), setItem: (x, v) => ls.set(x, String(v)), removeItem: (x) => ls.delete(x), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

// ---- copies de la base (effacées à la fin) ---------------------------------------------------------------
const KOPIEN = [];
function basisKopie(rel, ersetzen = []) {
  let alt = execFileSync("git", ["show", `${BASIS_SHA}:${rel}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
  for (const [a, b] of ersetzen) { expect(alt).toContain(a); alt = alt.split(a).join(b); }
  const ext = path.extname(rel);
  const ziel = path.join(WURZEL, path.dirname(rel), `.basis-ruhig-${process.pid}-${path.basename(rel, ext)}${ext}`);
  fs.writeFileSync(ziel, alt);
  KOPIEN.push(ziel);
  return ziel;
}
afterAll(() => { for (const f of KOPIEN) try { fs.unlinkSync(f); } catch { /* déjà effacée */ } });
const VZ = "src/modules/zwillingRegler/verhalten";

// ---- les mondes (inventés) ---------------------------------------------------------------------------------
const plusTag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tagVon = (mo) => { const so = plusTag(mo, 6); return `${mo.slice(8, 10)}.${mo.slice(5, 7)}-${so.slice(8, 10)}.${so.slice(5, 7)}.${so.slice(2, 4)}`; };
const woche = (mo, schichten) => ({ tag: tagVon(mo), monday: mo, blocks: schichten.map(([d, bst, wer]) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === d ? bst : "")),
  days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? "Erfolgreich" : "", uhrzeit: i === d ? "07:00-15:00" : "" })),
  pers: wer.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: "100 SiPo", gemeldet: n, abgerechnet: "", maId: id || "" } : {})) })),
})) });
const KW51 = woche("2026-12-14", [[0, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"]]]]);
const KW52 = woche("2026-12-21", [[0, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"]]], [2, "Baustelle Süd (erfunden)", [["", ""]]]]);
const KW52_FERTIG = woche("2026-12-21", [[0, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"]]]]);
const personen = (n) => Array.from({ length: n }, (_, i) => ({ k: `p${i + 1}`, name: `Person ${String(i + 1).padStart(2, "0")} (erfunden)`, maId: `p${i + 1}`, tage: ["2026-12-14"] }));
// la capture de la propriétaire : KW 51, 156 Schichttage, 104 verfügbar, 478 offen (439 + 60 : 21 se recouvrent), 89 sans réponse
const KAPTUR = { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 156, kapazitaet: 104, defizit: 52, defizitSicher: 0, unsicher: 478, funktionen: [], funktionenSicher: [], nachGrund: {}, unsicherGrund: { verfuegbarkeit_nicht_erklaert: 439, schein_offen: 60 }, ohneRueckmeldung: personen(89) }] };
const LUECKE = { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 40, kapazitaet: 20, defizit: 20, defizitSicher: 12, unsicher: 8, funktionen: [], funktionenSicher: [{ funktion: "SI", code: "100 SiPo", defizit: 12 }], nachGrund: { abwesend: 3 }, unsicherGrund: { verfuegbarkeit_nicht_erklaert: 8, schein_offen: 2 }, ohneRueckmeldung: personen(4) }] };
const GUT = { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 20, kapazitaet: 30, defizit: 0, defizitSicher: 0, unsicher: 0, funktionen: [], funktionenSicher: [], nachGrund: {}, unsicherGrund: {} }] };
const ID52 = `${KW52_FERTIG.tag}_0_0_0`;
const WELTEN = {
  kaptur: { weeks: [KW51], week: KW51, abdeckung: KAPTUR, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: {}, statusMap: new Map(), fristen: null },
  luecke: { weeks: [KW51, KW52], week: KW51, abdeckung: LUECKE, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: {}, statusMap: new Map(), fristen: null },
  gut: { weeks: [KW51, KW52_FERTIG], week: KW51, abdeckung: GUT, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: { [`${KW52_FERTIG.tag}_anna beispiel`]: "2026-12-15T08:00:00Z" }, statusMap: new Map([[ID52, { st: "bestaetigt" }]]), fristen: null },
  verspaetet: { weeks: [KW51, KW52_FERTIG], week: KW51, abdeckung: GUT, heute: "2026-12-16", jetzt: "2026-12-17T12:00:00Z", waState: { [`${KW52_FERTIG.tag}_anna beispiel`]: "2026-12-15T08:00:00Z" }, statusMap: new Map([[ID52, { st: "offen" }]]), fristen: null },
  ungelesen: { weeks: null, week: null, abdeckung: { stand: "nicht_gemessen", wochen: [] }, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: null, statusMap: null, fristen: null },
};
const waehlen = () => {};

async function planHtml(appPfad, welt) {
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const { PlanZwilling } = await import(/* @vite-ignore */ appPfad);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, h(PlanZwilling, { ...WELTEN[welt], waehlen }))).replace(/ id="[^"]*"| aria-controls="[^"]*"/g, "");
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
const ohneKarten = (html) => schneide(schneide(html, "zwilling.plan-abdeckung").rest, "zwilling.plan-ablauf");
const sichtbar = (karte) => karte.replace(/<div class="zer-detail"[^>]*hidden=""[\s\S]*$/, "").replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// ------------------------------------------------------------------------------------------------
describe("① la clé", () => {
  it("seul « an » allume", async () => {
    for (const v of AUS_WERTE) { await lade(karte(v)); expect((await import("../../lib/hotfixEinsatzRuhig1215.js")).einsatzRuhigAn(), String(v)).toBe(false); }
    await lade(karte("an")); expect((await import("../../lib/hotfixEinsatzRuhig1215.js")).einsatzRuhigAn()).toBe(true);
    expect(PROD[ER]).toBeUndefined();   // la prod d'aujourd'hui ne la connaît pas
    expect(PROD["zwilling:modul_verhalten_1213"]).toBe("an");   // les cartes sont montées en prod
  });
});

describe("② AUS = la base 44cd4f079a, à l'octet", () => {
  it("PlanZwilling (5 mondes) et ZwillingBefund, pour chaque valeur éteinte", async () => {
    const zbAlt = basisKopie(`${VZ}/ZwillingBefund.jsx`);
    const appAlt = basisKopie(`${VZ}/AppZwilling.jsx`, [['import ZwillingBefund from "./ZwillingBefund.jsx";', `import ZwillingBefund from "./${path.basename(zbAlt)}";`]]);
    const appNeu = path.join(WURZEL, `${VZ}/AppZwilling.jsx`);
    for (const v of AUS_WERTE) {
      for (const welt of Object.keys(WELTEN)) {
        await lade(karte(v)); const alt = await planHtml(appAlt, welt);
        await lade(karte(v)); const neu = await planHtml(appNeu, welt);
        expect(alt.length, welt).toBeGreaterThan(200);
        expect(neu, `${String(v)} · ${welt}`).toBe(alt);
      }
    }
    // ZwillingBefund seul (un Befund quelconque, un Befund calme)
    const befund = () => ({ titel: "T (erfunden)", sub: "S", zahlen: [{ n: 2, text: "x" }], zeilen: [{ tag: "KW 51", wer: "a", grund: "b", warum: ["c"] }], aktion: { text: "Los", los: () => {} } });
    const zb = async (p) => { const Z = (await import(/* @vite-ignore */ p)).default; return [r(h(Z, { an: true, rechne: befund, daten: {}, ueber: "Zwilling · Test" })), r(h(Z, { an: true, rechne: () => ({ titel: "Nichts", ruhig: true }), daten: {} }))].join("\n"); };
    await lade(karte(undefined)); const a = await zb(zbAlt);
    await lade(karte(undefined)); expect(await zb(path.join(WURZEL, `${VZ}/ZwillingBefund.jsx`))).toBe(a);
  });
});

describe("③ AN : la page moins les deux cartes = la page AUS moins les deux cartes", () => {
  it("5 mondes : rien d'autre ne bouge (Ausfälle, Gewohnheit, ordre)", async () => {
    const app = path.join(WURZEL, `${VZ}/AppZwilling.jsx`);
    for (const welt of Object.keys(WELTEN)) {
      await lade(karte(undefined)); const aus = await planHtml(app, welt);
      await lade(karte("an")); const an = await planHtml(app, welt);
      expect(an, welt).not.toBe(aus);
      const A = ohneKarten(aus), N = ohneKarten(an);
      expect(N.rest, welt).toBe(A.rest);
      // les deux cartes sont au même endroit qu'aujourd'hui (même ordre des ancres)
      const ordre = (x) => [...x.matchAll(/data-anker="(zwilling\.plan-[a-z]+)"/g)].map((m) => m[1]).filter((v, i, l) => l.indexOf(v) === i);
      expect(ordre(an), welt).toEqual(ordre(aus));
      expect(schneide(an, "zwilling.plan-abdeckung").karte).toContain('data-ruhig1215=""');
    }
  });
});

describe("④ AN : les phrases, le détail, les chiffres", () => {
  const app = () => path.join(WURZEL, `${VZ}/AppZwilling.jsx`);
  const karten = async (welt) => { await lade(karte("an")); const html = await planHtml(app(), welt); return { ab: schneide(html, "zwilling.plan-abdeckung").karte, au: schneide(schneide(html, "zwilling.plan-abdeckung").rest, "zwilling.plan-ablauf").karte }; };

  it("la capture : « besetzbar » d'abord, puis les Rückmeldungen ; KW 52 « noch nicht angelegt » ; un bouton chacune", async () => {
    const { ab, au } = await karten("kaptur");
    expect(sichtbar(ab)).toBe("Abdeckung der nächsten Wochen KW 51: alle 156 Schichttage besetzbar · 89 Personen haben ihre Verfügbarkeit noch nicht bestätigt Sicher verfügbar: 104 Personen-Tage · noch offen: 478 Personen-Tage (KW 51) KW 51 im Plan öffnen Details");
    expect(sichtbar(au)).toBe("Ablauf der nächsten Woche KW 52 ist noch nicht angelegt Zu „+ Woche“ Details");
    // le détail est replié, mais entier : tuiles, ligne KW, modèle, les 4 étapes, Warum?
    expect(ab).toMatch(/<div class="zer-detail" hidden="">/); expect(au).toMatch(/<div class="zer-detail" hidden="">/);
    for (const t of ["Schichttage ohne Person", "0 von 1", "Personen ohne Rückmeldung zur Verfügbarkeit", "Gebraucht: 156 Schichttage", "Verfügbar: 104 Personen-Tage", "Warum?"]) expect(ab, t).toContain(t);
    for (const t of ["1. Angelegt", "2. Besetzt", "3. Gesendet", "4. Zugesagt", "nicht prüfbar — kein Plan für diese Woche", "nicht prüfbar — niemand eingeplant", "angelegt → jede Schicht mit Person", "Schritte offen", "verspätet", "zugesagt"]) expect(au, t).toContain(t);
    // « nicht prüfbar » jamais hors du détail
    expect(sichtbar(au)).not.toMatch(/nicht prüfbar/); expect(sichtbar(ab)).not.toMatch(/nicht prüfbar/);
    // 478 ≠ 439 + 60 : « darunter », et la raison (21) dans Warum? — jamais une addition fausse
    expect(ab).toContain("nicht sicher besetzt: 478 Personen-Tage noch offen (darunter keine Rückmeldung zur Verfügbarkeit 439, kein Schein eingetragen 60)");
    expect(ab).toContain("Die Gründe überschneiden sich: 21 Personen-Tage haben zwei Gründe oder zählen an dem Tag für eine andere Funktion schon als verfügbar. In „noch offen“ zählt jede Person je Tag nur einmal (478 Personen-Tage).");
    expect(ab).not.toMatch(/499/);
    // le bouton : crème et or (zer-k), plus le bouton noir d'aujourd'hui (data-haupt)
    expect(ab).toContain('class="zer-k" data-anker="zwilling.plan-abdeckung-oeffnen"'); expect(ab).not.toMatch(/<button[^>]*data-haupt/); expect(au).not.toMatch(/<button[^>]*data-haupt/);
    expect(au).toContain('data-anker="zwilling.plan-ablauf-anlegen" disabled=""');   // côté serveur, le champ « + Woche » n'est pas encore là
  });

  it("une vraie lacune, une Zusage en retard, tout bon, non lu", async () => {
    let k = await karten("luecke");
    expect(sichtbar(k.ab)).toBe("Abdeckung der nächsten Wochen KW 51: 12 Schichttage noch nicht besetzt 4 Personen haben ihre Verfügbarkeit noch nicht bestätigt KW 51 im Plan öffnen Details");
    expect(sichtbar(k.au)).toBe("Ablauf der nächsten Woche KW 52: 1 Schicht ohne Person 3 Schritte offen KW 52 im Plan öffnen Details");
    // une vraie lacune : la ligne « — dazu … noch offen » dit aussi « darunter » quand les motifs se recouvrent
    expect(k.ab).toContain("— dazu 8 Personen-Tage noch offen (darunter keine Rückmeldung zur Verfügbarkeit 8, kein Schein eingetragen 2)");
    expect(k.ab).toContain("Die Gründe überschneiden sich: 2 Personen-Tage haben zwei Gründe");
    k = await karten("gut");
    expect(sichtbar(k.ab)).toBe("Abdeckung der nächsten Wochen Die nächste Woche ist besetzbar Details");
    expect(k.ab).toContain('data-ton="ok"');
    expect(sichtbar(k.au)).toBe("Ablauf der nächsten Woche KW 52 läuft nach Plan — angelegt, besetzt, gesendet, zugesagt Details");
    expect(k.au).toContain('data-ton="ok"');
    k = await karten("verspaetet");
    expect(sichtbar(k.au)).toBe("Ablauf der nächsten Woche KW 52: Zusage verspätet — 1 Person ohne Zusage nach der Frist KW 52 im Plan öffnen Details");
    expect(k.au).toContain('data-ton="rot"');
    k = await karten("ungelesen");
    expect(sichtbar(k.ab)).toBe("Abdeckung der nächsten Wochen Abdeckung der nächsten Wochen: nicht gemessen Details");
    expect(k.ab).toContain('data-ton="neutral"');
    expect(sichtbar(k.au)).toBe("Ablauf der nächsten Woche Ablauf der nächsten Woche: nicht gemessen Details");
  });

  it("pures : aucune exception, aucun chiffre sans base", async () => {
    const { abdeckungRuhig, ablaufRuhig, ueberschneidung } = await import("../../lib/hotfixEinsatzRuhig1215.js");
    expect(abdeckungRuhig(null)).toBe(null); expect(ablaufRuhig(undefined)).toBe(undefined);
    expect(ueberschneidung(KAPTUR.wochen[0])).toBe(21); expect(ueberschneidung(LUECKE.wochen[0])).toBe(2); expect(ueberschneidung(GUT.wochen[0])).toBe(0); expect(ueberschneidung({})).toBe(0);
  });
});

describe("⑤ les règles du dépôt", () => {
  const basis = (f) => execFileSync("git", ["show", `${BASIS_SHA}:${f}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
  it("fichiers épinglés et touchés : nombre de lignes de la base, aucune ligne ajoutée", () => {
    const EPINGLE = { "src/legacy/App.jsx": 22520, "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": 236, "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx": 195,
      "src/modules/zwillingRegler/premium/BandPremium.jsx": 91, "src/modules/dispoteam/komm/KommTeam.jsx": 1270, "src/modules/zwillingRegler/verhalten/ZwillingBefund.jsx": 131 };
    for (const [f, n] of Object.entries(EPINGLE)) expect(lies(f).split("\n").length - 1, f).toBe(n);
    for (const f of ["src/legacy/App.jsx", "src/modules/assistent/components/AssistentFrage.jsx", "src/modules/tagesbericht/components/NetzCockpit.jsx", "src/styles.js", "src/lib/lohn.js", "src/lib/lohnsaetze.js", "src/modules/zwillingRegler/verhalten/planZwilling.js", "src/modules/zwillingRegler/verhalten/abdeckungBefund1214.js", "src/modules/zwillingRegler/verhalten/appZwilling.js"]) {
      if (istPaieName(f)) { expect(geaendertSeit(BASIS_SHA, WURZEL).has(f), `${f} (paie : nom seul, jamais lu)`).toBe(false); continue; }   // C3 K-BANCS-ATTRAPE
      if (fs.existsSync(path.join(WURZEL, f))) expect(ohneWochenplan1215(f, lies(f)) === basis(f), f).toBe(true);
    }
    expect(lies(`${VZ}/AppZwilling.jsx`).split("\n").length).toBe(basis(`${VZ}/AppZwilling.jsx`).split("\n").length);
  });
  it("le neuf : aucun <select>, aucun champ date / time, aucun px hors 1px, aucun #000, aucun « h » pour les heures", () => {
    for (const f of ["src/lib/hotfixEinsatzRuhig1215.js", `${VZ}/EinsatzRuhig1215.jsx`]) {
      const t = lies(f);
      expect(t, f).not.toMatch(/<select|type=["'](date|time)/);
      expect(t.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px/);
      expect(t, f).not.toMatch(/#000\b/);
      expect(t, f).not.toMatch(/\d\s?h\b/);
      expect(t, f).not.toMatch(/import\.meta\.env|process\.env/);
    }
  });
  it("fiche, index des fiches et manifeste à jour", () => {
    const fiche = lies("docs/schalter/hotfix-einsatz-ruhig-1215.md");
    expect(fiche).toContain(ER); expect(fiche).toMatch(/Rückweg/);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[ER]).toBe(true);
    skriptLauf("scripts/zwilling-fichen-index.mjs", ["--pruefen"], WURZEL);
    skriptLauf("scripts/messung-schalter-manifest.mjs", ["--pruefen"], WURZEL);
  });
});
