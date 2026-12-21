// ============================================================
//  REPRISE (15.12.2026) — hotfix:uhrzeit_lesen_1215 : les heures de Schicht que `splitUhrzeit` ne lisait pas
//  (« 00: 00 - 08:00 », « Ab 09h00 - 17h30 », « Ab 08:50-17:00 »…) — propriétaire : « corrige toi-même et mets en prod ».
//   ① la clé : seul « an » allume ;
//   ② AUS (absente, « aus », « AN », vide) : `splitUhrzeit` rend À L'OCTET ce que rend celui de la base 68cdb3a561
//      (copie temporaire à côté du fichier, effacée ensuite), sur TOUTES les heures de l'audit et un large échantillon
//      de formes (valides, invalides, bizarres) ; PlanZwilling rendu à l'octet comme à la base, 4 mondes ;
//   ③ AN : toute heure déjà lisible à la base garde EXACTEMENT sa valeur ; les heures de l'audit : ce qui a un début ET
//      une fin devient lisible, le reste reste [null, null] (rien inventé) ; netMinutes suit ;
//   ④ AN : la ligne « … ohne vollständige Uhrzeit (Ende fehlt) — zählen 0 Std., auch im Lohn » au-dessus du Wochenplan,
//      la liste KW / date / Baustelle / texte, sans nom ; la page AN moins la ligne = la page AUS ;
//   ⑤ lignes complétées seulement ; fichiers épinglés ; paie intouchée ; interface ; fiche et générés à jour.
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
const UL = "hotfix:uhrzeit_lesen_1215";
const BASIS_SHA = "68cdb3a561";
const PROD = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const AUS_WERTE = [undefined, "aus", "AN", ""];
const karte = (v) => { const k = { ...PROD }; if (v !== undefined) k[UL] = v; return k; };
const VZ = "src/modules/zwillingRegler/verhalten";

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
const basis = (rel) => execFileSync("git", ["show", `${BASIS_SHA}:${rel}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
function basisKopie(rel) {
  const ext = path.extname(rel);
  const ziel = path.join(WURZEL, path.dirname(rel), `.basis-uhrzeit-${process.pid}-${path.basename(rel, ext)}${ext}`);
  fs.writeFileSync(ziel, basis(rel));
  KOPIEN.push(ziel);
  return ziel;
}
afterAll(() => { for (const f of KOPIEN) try { fs.unlinkSync(f); } catch { /* déjà effacée */ } });

// ---- les heures ------------------------------------------------------------------------------------------
//  TOUTES les heures illisibles de l'audit (/home/user/audit-chiffres/heures-illisibles.md, 66 Schichten, texte exact),
//  avec ce que la clé AN doit en lire. null = reste illisible (début ou fin manque, ou vide).
const AUDIT = [
  ["Ab 08:30", null], ["Ab 09h00 - 17h30", ["09:00", "17:30"]], ["Ab 07:00", null], ["AB 09h00", null], ["21:00", null], ["", null],
  ["Ab 14h00", null], ["Ab 10h00", null], ["Ab 18:00", null], ["07:00", null], ["Ab 09h00", null], ["AB 08:00", null],
  ["AB 09H00", null], ["Ab 08:50-17:00", ["08:50", "17:00"]], ["Ab 08h00", null], ["Ab 09h30", null],
  ["00: 00 - 08:00", ["00:00", "08:00"]], ["Ab 11h30", null], ["Ab 07h00", null],
];
//  Les 66 Schichten de l'audit, dans l'ordre du tableau (texte de l'heure seulement).
const AUDIT_66 = [
  "Ab 08:30", "Ab 08:30", "Ab 09h00 - 17h30", "Ab 09h00 - 17h30", "Ab 07:00", "Ab 07:00", "AB 09h00", "AB 09h00", "21:00", "21:00", "21:00", "21:00", "21:00", "", "", "",
  "Ab 14h00", "Ab 14h00", "Ab 10h00", "Ab 18:00", "Ab 18:00", "07:00", "Ab 09h00", ...Array(13).fill("AB 08:00"), "Ab 09h00", "Ab 09h00", "Ab 09h00", "Ab 09h00",
  "AB 09H00", "AB 09H00", "AB 09H00", "AB 09H00", "Ab 08:50-17:00", "Ab 08:50-17:00", "AB 09H00", "Ab 08h00", "Ab 08h00", "Ab 08h00",
  "Ab 09h30", "", "", "", "", "Ab 10h00", "", "", "00: 00 - 08:00", "00: 00 - 08:00", "00: 00 - 08:00", "Ab 11h30", "Ab 11h30", "Ab 07h00", "", "",
];
//  Les formes que la clé doit lire en plus (début ET fin écrits, sans ambiguïté).
const NEU_LESBAR = [
  ["00: 00 - 08:00", ["00:00", "08:00"]], ["7 :30-16:00", ["07:30", "16:00"]], ["09h00-17h30", ["09:00", "17:30"]], ["9H30 - 18H00", ["09:30", "18:00"]],
  ["Ab 08:50-17:00", ["08:50", "17:00"]], ["AB 09h00 - 17h30", ["09:00", "17:30"]], ["ab 6:00 – 14:00", ["06:00", "14:00"]], ["Ab 22:00 - 06:00 P45", ["22:00", "06:00"]],
  ["08:00 — 16:30", ["08:00", "16:30"]], ["08:00—16:30", ["08:00", "16:30"]], ["08:00 bis 16:30", ["08:00", "16:30"]], ["8h bis", null], ["Ab 08:00 bis 16h30", ["08:00", "16:30"]],
  ["  Ab   09h00   -   17h30  ", ["09:00", "17:30"]], ["22:00 - 24:00", ["22:00", "24:00"]],
];
//  Ce qui doit rester illisible même clé AN (aucune fin, impossible, ambigu, autre texte).
const BLEIBT_NULL = ["AB 08:00", "Ab 09h00", "21:00", "", " ", null, undefined, "Ab", "ab 08:00 -", "08:00 -", "08:00 bis", "Abend 18:00-22:00", "nach Absprache", "Ab 25:00-26:00",
  "Ab 08:60-17:00", "Ab 24:30-08:00", "0800-1600", "8-16", "8 - 16 Uhr", "Ab 08:00 / 14:00-22:00", "Ab 08:00 und 14:00", "Ab 8h-16h", "x 08:00-16:00", "von 08:00 bis 16:00", "Ab 08:000-17:00",
  "Ab 08:00-17", "Ab 08:00 bisher 17:00", 0, 800, {}];
//  (« 08:00-17:000 » est lisible AUJOURD'HUI — 08:00–17:00 — : il est donc dans l'échantillon et garde sa valeur.)

//  Un large échantillon de formes (lisibles aujourd'hui, illisibles, bizarres) : ~10 000 chaînes, déterministe.
function echantillon() {
  const out = new Set();
  const heures = ["0", "00", "6", "06", "7", "07", "9", "12", "18", "21", "23", "24", "25", "99"];
  const minutes = ["00", "05", "30", "45", "59", "60", "99"];
  const trenner = ["-", " - ", "–", " – ", "—", " — ", " bis ", "bis", "  -  ", "/", " ", ""];
  const zeichen = [":", ".", "h", "H", ": ", " :"];
  const vor = ["", "Ab ", "AB ", "ab", "ab ", "von ", " ", "x"];
  const nach = ["", " P45", " Uhr", " Pause 30", "x", " (Nacht)"];
  let i = 0;
  for (const v of vor) for (const h1 of heures) for (const m1 of minutes) for (const z of zeichen) {
    i++;
    const t = trenner[i % trenner.length], h2 = heures[(i * 7) % heures.length], m2 = minutes[(i * 3) % minutes.length], z2 = zeichen[(i * 5) % zeichen.length], n = nach[i % nach.length];
    out.add(`${v}${h1}${z}${m1}${t}${h2}${z2}${m2}${n}`);
    out.add(`${v}${h1}${z}${m1}${n}`);
    out.add(`${v}${h1}${z}${m1}${t}`);
  }
  // les formes lisibles aujourd'hui, systématiquement (le banc ③ en a besoin en nombre)
  for (const h1 of heures) for (const m1 of minutes) for (const t of ["-", " - ", "–", " – ", "  –  "]) for (const n of nach) {
    i++;
    const h2 = heures[(i * 5) % heures.length], m2 = minutes[(i * 3) % minutes.length], z = i % 3 ? ":" : ".";
    out.add(`${h1}${z}${m1}${t}${h2}${z}${m2}${n}`);
  }
  for (const a of ["07:00-15:00", "7:00-15:00", "07.00-15.00", "07:00 – 15:00", "22:00-06:00 P45", "06:00-14:00 Pause 30", "21:00-07:45 P45", "07:00-07:00", "00:00-24:00", "1:5-2:30", "123:00-15:00"]) out.add(a);
  return [...out];
}
const ALLE = () => [...AUDIT.map((x) => x[0]), ...AUDIT_66, ...NEU_LESBAR.map((x) => x[0]), ...BLEIBT_NULL, ...echantillon()];

async function splitVon(pfad) { return (await import(/* @vite-ignore */ pfad)).splitUhrzeit; }
const FORMAT = "src/lib/format.js";

// ------------------------------------------------------------------------------------------------
describe("① la clé", () => {
  it("seul « an » allume", async () => {
    for (const v of AUS_WERTE) { await lade(karte(v)); expect((await import("../../lib/hotfixUhrzeitLesen1215.js")).uhrzeitLesenAn(), String(v)).toBe(false); }
    await lade(karte("an")); expect((await import("../../lib/hotfixUhrzeitLesen1215.js")).uhrzeitLesenAn()).toBe(true);
    expect(PROD[UL]).toBeUndefined();   // la prod d'aujourd'hui ne la connaît pas
  });
});

describe("② AUS = la base 68cdb3a561, à l'octet", () => {
  it("splitUhrzeit : toutes les heures de l'audit et l'échantillon, pour chaque valeur éteinte", async () => {
    const alt = basisKopie(FORMAT);
    const liste = ALLE();
    expect(liste.length).toBeGreaterThan(5000);
    for (const v of AUS_WERTE) {
      await lade(karte(v)); const a = await splitVon(alt);
      await lade(karte(v)); const n = await splitVon(path.join(WURZEL, FORMAT));
      const A = JSON.stringify(liste.map((u) => a(u))), N = JSON.stringify(liste.map((u) => n(u)));
      expect(N === A, String(v)).toBe(true);
    }
    // les 66 de l'audit : toutes illisibles aujourd'hui (base comme AUS)
    await lade(karte(undefined)); const a = await splitVon(alt);
    for (const u of AUDIT_66) expect(a(u), u).toEqual([null, null]);
  });

  it("PlanZwilling (4 mondes, avec heures illisibles) rendu à l'octet comme à la base", async () => {
    const appAlt = basisKopie(`${VZ}/AppZwilling.jsx`);
    for (const v of AUS_WERTE) for (const welt of Object.keys(WELTEN)) {
      await lade(karte(v)); const alt = await planHtml(appAlt, welt);
      await lade(karte(v)); const neu = await planHtml(path.join(WURZEL, `${VZ}/AppZwilling.jsx`), welt);
      expect(alt.length, welt).toBeGreaterThan(200);
      expect(neu === alt, `${String(v)} · ${welt}`).toBe(true);
      expect(neu).not.toContain("zwilling.uhrzeit-offen");
    }
  });
});

describe("③ AN : une heure lisible ne change jamais ; l'audit lu sans rien inventer", () => {
  it("toute heure lisible à la base garde exactement sa valeur (échantillon complet)", async () => {
    const alt = basisKopie(FORMAT);
    await lade(karte(undefined)); const a = await splitVon(alt);
    await lade(karte("an")); const n = await splitVon(path.join(WURZEL, FORMAT));
    let lesbar = 0, neu = 0;
    for (const u of ALLE()) {
      const x = a(u), y = n(u);
      if (x[0] !== null || x[1] !== null) { lesbar++; expect(y, String(u)).toEqual(x); }
      else if (y[0] !== null) {
        neu++;
        expect(y[1], String(u)).not.toBe(null);
        for (const t of y) { expect(t, String(u)).toMatch(/^\d{2}:\d{2}$/); const [hh, mm] = t.split(":").map(Number); expect(mm <= 59 && (hh < 24 || (hh === 24 && mm === 0)), String(u)).toBe(true); }
      } else expect(y, String(u)).toEqual([null, null]);
    }
    expect(lesbar).toBeGreaterThan(1000); expect(neu).toBeGreaterThan(500);
  });

  it("les heures de l'audit, les formes neuves, ce qui reste illisible", async () => {
    await lade(karte("an")); const n = await splitVon(path.join(WURZEL, FORMAT));
    for (const [u, soll] of AUDIT) expect(n(u), u).toEqual(soll || [null, null]);
    for (const [u, soll] of NEU_LESBAR) expect(n(u), u).toEqual(soll || [null, null]);
    for (const u of BLEIBT_NULL) expect(n(u), String(u)).toEqual([null, null]);
    // les 66 : 7 deviennent lisibles, 59 restent à compléter
    const lesbar = AUDIT_66.filter((u) => n(u)[0] !== null);
    expect(AUDIT_66.length).toBe(66); expect(lesbar.length).toBe(7); expect(AUDIT_66.length - lesbar.length).toBe(59);
    // AUS : aucune
    await lade(karte(undefined)); const a = await splitVon(path.join(WURZEL, FORMAT));
    expect(AUDIT_66.filter((u) => a(u)[0] !== null).length).toBe(0);
  });

  it("la lecture pure : jamais d'exception, jamais une fin inventée", async () => {
    const { uhrzeitLesen1215 } = await import("../../lib/hotfixUhrzeitLesen1215.js");
    for (const u of [...BLEIBT_NULL, Symbol.iterator, { toString() { throw new Error("x"); } }]) expect(uhrzeitLesen1215(u)).toEqual([null, null]);
    expect(uhrzeitLesen1215("00: 00 - 08:00")).toEqual(["00:00", "08:00"]);
  });

  it("netMinutes suit (lecture seule de lohn.js) : 0 sans fin, la durée écrite sinon", async () => {
    await lade(karte("an"));
    const { splitUhrzeit } = await import("../../lib/format.js");
    const { netMinutes } = await import("../../lib/lohn.js");
    const net = (u) => { const [v, b] = splitUhrzeit(u); return v && b ? netMinutes(v, b, null, u) : 0; };
    expect(net("AB 08:00")).toBe(0); expect(net("")).toBe(0); expect(net("21:00")).toBe(0);
    expect(net("00: 00 - 08:00")).toBe(net("00:00-08:00"));
    expect(net("Ab 09h00 - 17h30")).toBe(net("09:00-17:30"));
    expect(net("Ab 08:50-17:00")).toBe(net("08:50-17:00"));
    expect(net("09:00-17:30")).toBeGreaterThan(0);
  });
});

// ---- les mondes (inventés) ---------------------------------------------------------------------------------
const plusTag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tagVon = (mo) => { const so = plusTag(mo, 6); return `${mo.slice(8, 10)}.${mo.slice(5, 7)}-${so.slice(8, 10)}.${so.slice(5, 7)}.${so.slice(2, 4)}`; };
//  schichten : [tag, Baustelle, uhrzeit, [noms], status]
const woche = (mo, schichten) => ({ tag: tagVon(mo), monday: mo, blocks: schichten.map(([d, bst, uz, wer, st]) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === d ? bst : "")),
  days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? (st || "Erfolgreich") : "", uhrzeit: i === d ? uz : "" })),
  pers: wer.map((n, j) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: "100 SiPo", gemeldet: n, abgerechnet: "", maId: `m${j + 1}` } : {})) })),
})) });
const NAMEN = ["Anna Beispiel", "Bernd Muster"];
const KW49 = woche("2026-11-30", [[0, "Baustelle West (erfunden)", "AB 08:00", ["Anna Beispiel"]]]);   // 30.11 : hors fenêtre (mois d'avant)
const KW50 = woche("2026-12-07", [[0, "Baustelle Ost (erfunden)", "Ab 10h00", ["Anna Beispiel"]], [1, "Baustelle Ost (erfunden)", "", ["Anna Beispiel"]], [2, "Baustelle Ost (erfunden)", "", ["Bernd Muster"], "Storniert"]]);
const KW51 = woche("2026-12-14", [[0, "Baustelle Nord (erfunden)", "00: 00 - 08:00", ["Anna Beispiel", "Bernd Muster"]], [2, "Baustelle Süd (erfunden)", "Ab 11h30", ["Anna Beispiel", "Bernd Muster"]], [3, "Baustelle Süd (erfunden)", "07:00-15:00", ["Anna Beispiel"]]]);
const KW51_GUT = woche("2026-12-14", [[0, "Baustelle Nord (erfunden)", "07:00-15:00", ["Anna Beispiel"]]]);
const GUT = { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 20, kapazitaet: 30, defizit: 0, defizitSicher: 0, unsicher: 0, funktionen: [], funktionenSicher: [], nachGrund: {}, unsicherGrund: {} }] };
const basisWelt = { abdeckung: GUT, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: {}, statusMap: new Map(), fristen: null };
const WELTEN = {
  offen: { ...basisWelt, weeks: [KW49, KW50, KW51], week: KW51 },
  nurNeu: { ...basisWelt, weeks: [KW51_GUT, woche("2026-12-21", [[0, "Baustelle Nord (erfunden)", "Ab 08:50-17:00", ["Anna Beispiel"]]])], week: KW51_GUT },
  gut: { ...basisWelt, weeks: [KW51_GUT], week: KW51_GUT },
  ungelesen: { ...basisWelt, weeks: null, week: null, abdeckung: { stand: "nicht_gemessen", wochen: [] }, waState: null, statusMap: null },
};
const waehlen = () => {};
async function planHtml(appPfad, welt) {
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const { PlanZwilling } = await import(/* @vite-ignore */ appPfad);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, h(PlanZwilling, { ...WELTEN[welt], waehlen }))).replace(/ id="[^"]*"| aria-controls="[^"]*"/g, "");
}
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
const sichtbar = (karte) => karte.replace(/<div class="zer-detail"[^>]*hidden=""[\s\S]*$/, "").replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("④ AN : la ligne au-dessus du Wochenplan", () => {
  const app = () => path.join(WURZEL, `${VZ}/AppZwilling.jsx`);

  it("la page AN moins la ligne = la page AUS (4 mondes) ; la ligne entre l'Abdeckung (et ses Ausfälle) et l'Ablauf", async () => {
    for (const welt of Object.keys(WELTEN)) {
      await lade(karte(undefined)); const aus = await planHtml(app(), welt);
      await lade(karte("an")); const an = await planHtml(app(), welt);
      const { rest, karte: k } = schneide(an, "zwilling.uhrzeit-offen");
      expect(rest === aus, welt).toBe(true);
      if (welt === "offen") {
        expect(k).not.toBe("");
        const ordre = [...an.matchAll(/data-anker="(zwilling\.(?:plan-[a-z]+|uhrzeit-offen))"/g)].map((m) => m[1]).filter((v, i, l) => l.indexOf(v) === i);
        expect(ordre.slice(0, 3)).toEqual(["zwilling.plan-abdeckung", "zwilling.uhrzeit-offen", "zwilling.plan-ablauf"]);
      } else expect(k, welt).toBe("");   // rien à dire (ou tout devenu lisible) → rien rendu
    }
  });

  it("la phrase, le contexte, le bouton ; la liste KW / date / Baustelle / texte ; aucun nom", async () => {
    await lade(karte("an"));
    const k = schneide(await planHtml(app(), "offen"), "zwilling.uhrzeit-offen").karte;
    // 07.12 « Ab 10h00 », 08.12 vide, 16.12 « Ab 11h30 » × 2 ; pas le 30.11 (mois d'avant), pas la Storniert, pas « 00: 00 - 08:00 » (lisible)
    expect(sichtbar(k)).toBe("Uhrzeit fehlt 4 Schichten ohne vollständige Uhrzeit (Ende fehlt oder leer) — zählen 0 Std., auch im Lohn: bitte im Wochenplan ergänzen KW 50, KW 51 · ab 01.12. · davon 1 ohne Uhrzeit KW 50 im Plan öffnen Details");
    expect(k).toMatch(/<div class="zer-detail" hidden="">/);
    for (const t of ["KW 50", "Mo 07.12.", "Baustelle Ost (erfunden)", "„Ab 10h00“ — Ende fehlt, zählt 0 Std.", "Di 08.12.", "Uhrzeit leer — zählt 0 Std.", "Mi 16.12.", "Baustelle Süd (erfunden)", "„Ab 11h30“ — Ende fehlt, zählt 0 Std.", "Warum?", "Ist-Zeit", "Trag Beginn und Ende ein"]) expect(k, t).toContain(t);
    for (const t of [...NAMEN, "Anna", "Bernd", "00: 00", "Baustelle West", "AB 08:00", "Storniert"]) expect(k, t).not.toContain(t);
    expect(k).toContain('class="zer-k" data-anker="zwilling.uhrzeit-offen-oeffnen"');
    expect(k).not.toMatch(/<button[^>]*data-haupt/);
  });

  it("pures : la liste, le Befund, les bords", async () => {
    await lade(karte("an"));
    const { uhrzeitOffen, uhrzeitOffenBefund } = await import("../../modules/zwillingRegler/verhalten/uhrzeitOffen1215.js");
    expect(uhrzeitOffen(null, "2026-12-15")).toEqual([]); expect(uhrzeitOffen([KW51], "")).toEqual([]);
    expect(uhrzeitOffenBefund({ liste: [] })).toBe(null); expect(uhrzeitOffenBefund()).toBe(null);
    const l = uhrzeitOffen([KW49, KW50, KW51], "2026-12-15");
    expect(l.map((x) => [x.kw, x.datum, x.uhrzeit])).toEqual([[50, "2026-12-07", "Ab 10h00"], [50, "2026-12-08", ""], [51, "2026-12-16", "Ab 11h30"], [51, "2026-12-16", "Ab 11h30"]]);
    expect(JSON.stringify(l)).not.toMatch(/Anna|Bernd|m1|m2/);
    let geoeffnet = null;
    const b = uhrzeitOffenBefund({ liste: l, heute: "2026-12-15", oeffnen: (i) => { geoeffnet = i; } });
    b.kurz1215.aktion.los(); expect(geoeffnet).toBe(1);
    expect(b.zahlen.map((z) => z.n)).toEqual([3, 1]);
    // six semaines devant au plus
    expect(uhrzeitOffen([woche("2027-02-15", [[0, "B (erfunden)", "AB 08:00", ["Anna Beispiel"]]])], "2026-12-15")).toEqual([]);
    // AUS : la même liste lit avec la lecture d'aujourd'hui (« 00: 00 - 08:00 » y serait)
    await lade(karte(undefined));
    const { uhrzeitOffen: o2 } = await import("../../modules/zwillingRegler/verhalten/uhrzeitOffen1215.js");
    expect(o2([KW51], "2026-12-15").length).toBe(4);
  });
});

describe("⑤ les règles du dépôt", () => {
  it("fichiers épinglés ; lignes complétées seulement ; paie, App.jsx, AssistentFrage intouchés", () => {
    const EPINGLE = { "src/legacy/App.jsx": 22520, "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": 236, "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx": 195,
      "src/modules/zwillingRegler/premium/BandPremium.jsx": 91, "src/modules/dispoteam/komm/KommTeam.jsx": 1270, "src/modules/zwillingRegler/verhalten/ZwillingBefund.jsx": 131,
      };
    for (const [f, n] of Object.entries(EPINGLE)) if (fs.existsSync(path.join(WURZEL, f))) expect(lies(f).split("\n").length - 1, f).toBe(n);
    expect(lies("src/modules/tagesbericht/components/NetzCockpit.jsx").split("\n").length).toBe(717);   // 717 lignes (sans saut final)
    for (const f of ["src/legacy/App.jsx", "src/modules/assistent/components/AssistentFrage.jsx", "src/styles.js", "src/modules/tagesbericht/components/NetzCockpit.jsx", `${VZ}/ZwillingBefund.jsx`, `${VZ}/EinsatzRuhig1215.jsx`, "src/lib/woche.js"]) {
      if (istPaieName(f)) { expect(geaendertSeit(BASIS_SHA, WURZEL).has(f), `${f} (paie : nom seul, jamais lu)`).toBe(false); continue; }   // C3 K-BANCS-ATTRAPE
      if (fs.existsSync(path.join(WURZEL, f))) expect(ohneWochenplan1215(f, lies(f)) === basis(f), f).toBe(true);
    }
    // les fragments insérés DANS des lignes existantes ; retirés, le fichier est celui de la base, à l'octet
    const EINGEFUEGT = {
      [FORMAT]: [' import { uhrzeitLesenAn, uhrzeitLesen1215 } from "./hotfixUhrzeitLesen1215.js";', "uhrzeitLesenAn()?uhrzeitLesen1215(u):"],
      [`${VZ}/AppZwilling.jsx`]: [' import { uhrzeitLesenAn } from "../../../lib/hotfixUhrzeitLesen1215.js"; import UhrzeitOffen from "./UhrzeitOffen1215.jsx";', "{uhrzeitLesenAn() ? <UhrzeitOffen weeks={p.weeks} waehlen={p.waehlen} heute={heute} /> : null}"],
    };
    for (const [f, teile] of Object.entries(EINGEFUEGT)) {
      let t = lies(f);
      expect(t.split("\n").length, f).toBe(basis(f).split("\n").length);
      for (const x of teile) { expect(t.split(x).length, `${f} · ${x}`).toBe(2); t = t.replace(x, ""); }
      // AppZwilling est aussi complété par d'autres clés du même train (hotfix:chiffres_*_1215) : l'égalité à l'octet ne vaut que pour format.js
      if (f === FORMAT) expect(t === basis(f), f).toBe(true);
    }
    // la ligne 237 garde sa lecture d'aujourd'hui, complétée seulement
    const z = lies(FORMAT).split("\n")[236];
    expect(z).toContain("export function splitUhrzeit(u){const m=/^(\\d{1,2}[:.]\\d{2})\\s*[-–]\\s*(\\d{1,2}[:.]\\d{2})/.exec(clean(u));return m?[m[1].replace(\".\",\":\").padStart(5,\"0\"),m[2].replace(\".\",\":\").padStart(5,\"0\")]:uhrzeitLesenAn()?uhrzeitLesen1215(u):[null,null];}");
    // paie : aucun fichier lohn* ni src/modules/lohn/** touché
    const geaendert = execFileSync("git", ["diff", "--name-only", BASIS_SHA, "--", "src"], { cwd: WURZEL }).toString().split("\n").filter(Boolean);
    expect(geaendert.filter((f) => /(^|\/)lohn[^/]*$|src\/modules\/lohn\//i.test(f))).toEqual([]);
  });
  it("le neuf : aucun <select>, aucun champ date / time, aucun px hors 1px, aucun #000, « Std. », aucun secret", () => {
    for (const f of ["src/lib/hotfixUhrzeitLesen1215.js", `${VZ}/uhrzeitOffen1215.js`, `${VZ}/UhrzeitOffen1215.jsx`]) {
      const t = lies(f);
      expect(t, f).not.toMatch(/<select|type=["'](date|time)/);
      expect(t.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px/);
      expect(t, f).not.toMatch(/#000\b/);
      expect(t, f).not.toMatch(/\d\s?h\b|\bStunden\b/);
      expect(t, f).not.toMatch(/import\.meta\.env|process\.env/);
    }
  });
  it("fiche, index des fiches et manifeste à jour", () => {
    const fiche = lies("docs/schalter/hotfix-uhrzeit-lesen-1215.md");
    expect(fiche).toContain(UL); expect(fiche).toMatch(/Rückweg/);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[UL]).toBe(true);
    skriptLauf("scripts/zwilling-fichen-index.mjs", ["--pruefen"], WURZEL);
    skriptLauf("scripts/messung-schalter-manifest.mjs", ["--pruefen"], WURZEL);
  });
});
