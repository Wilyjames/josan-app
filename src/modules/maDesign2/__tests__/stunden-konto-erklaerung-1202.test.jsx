// ============================================================
//  M9 (02.12) Stundenkonto erklärt (hier : banc du lot stunden-erklaerung, clé client stunden:konto_erklaerung_1202).
//  Rendu SSR du VRAI écran Stunden, horloge figée au mercredi 25.11.2026, monde INVENTÉ (_kontoErklaerungWelt.js :
//  3 semaines closes, dont une partielle) + le monde palette des bancs mq2 + le monde vide.
//   ① AUS (forcée, puis carte absente) : le HTML est OCTET POUR OCTET celui de l'écran de la prod (35c22e004f, relu par
//      git et rendu à côté) — avec et sans jour manquant, avec et sans attente de constat ;
//   ② AN : la phrase Urlaub est sous la barre du congé, avant le Stundenkonto, et n'est plus sous lui ;
//   ③ AN : « Gerechnet: … » porte les chiffres déjà calculés (Soll 120:00, geleistet 96:00, Saldo −24:00) ;
//   ④ AN : jour sans Ist → « 1 Tag ohne Ist-Zeit. » ; sous constat obligatoire → « Noch nicht gezählt: 8:00 h … » ;
//   ⑤ kontoWochen : lundis, Soll, Ist, différence ; Σ Soll = stundenkontoSoll ; Σ diff + Gutschrift = Saldo.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { execFileSync } from "node:child_process";
import { writeFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stunden } from "../stunden/Stunden.jsx";
import { kontoErklaerungSetzen, kontoWochen, KONTO_ERKLAERUNG_SCHALTER } from "../stunden/kontoErklaerung.js";
import { stundenkontoSoll } from "../../lohn/vertragsWochen.js";
import { setDurchfuehrung } from "../../../lib/woche.js";
import { stundenPalette } from "../seedPalette.stunden.js";
import { kontoWelt, WELT_NAME, WELT_ID } from "./_kontoErklaerungWelt.js";

const PROD = "35c22e004f";
const JETZT = new Date("2026-11-25T10:00:00+01:00");
const ALT_PFAD = fileURLToPath(new URL("../stunden/__alt_stunden_1202.jsx", import.meta.url));
const URLAUB_SATZ = "Stand aus der Urlaubs-Verwaltung, nicht neu berechnet.";
let Alt = null, altGrund = "";

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  try {
    const quelle = execFileSync("git", ["show", `${PROD}:src/modules/maDesign2/stunden/Stunden.jsx`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    writeFileSync(ALT_PFAD, quelle);
    Alt = (await import(/* @vite-ignore */ ALT_PFAD)).Stunden;
  } catch (e) { altGrund = String((e && e.message) || e).split("\n")[0]; }
});
afterAll(() => { rmSync(ALT_PFAD, { force: true }); kontoErklaerungSetzen(null); vi.useRealTimers(); });

const rendern = (K, w, name) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(K, { data: w.data, name, befund: w.befund, onUrlaub: () => {} })));
const palette = () => { const p = stundenPalette(); return { data: { weeks: p.weeks, stammdaten: { mitarbeiter: [p.mitarbeiter], vertragsWochenstunden: p.vertragsWochenstunden } }, befund: null, name: p.mitarbeiter.name }; };
const welten = () => [
  { ...kontoWelt(JETZT), name: WELT_NAME }, { ...kontoWelt(JETZT, { offen: true }), name: WELT_NAME },
  palette(), { data: { weeks: [], stammdaten: { mitarbeiter: [] } }, befund: null, name: "MA-T9" },
];
const text = (html) => html.replace(/<[^>]+>/g, "\u0001").split("\u0001").map((s) => s.trim()).filter(Boolean)
  .map((s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"'));
const erklaerung = (html) => (html.match(/data-testid="stundenkonto-erklaerung">([^<]*)</) || [])[1];

function ausGleich(ctx) {
  if (!Alt) return ctx.skip(`prod-Quelle nicht lesbar (git) : ${altGrund}`);
  for (const forc of [false, null]) {
    kontoErklaerungSetzen(forc);
    for (const w of welten()) expect(rendern(Stunden, w, w.name), `AUS (${forc})`).toBe(rendern(Alt, w, w.name));
  }
  return undefined;
}

describe("M9 (02.12) · Stundenkonto erklärt — stunden:konto_erklaerung_1202", () => {
  it("la clé porte le nom convenu", () => { expect(KONTO_ERKLAERUNG_SCHALTER).toBe("stunden:konto_erklaerung_1202"); });

  it("① AUS : octet pour octet l'écran de la prod (forcée AUS, carte absente)", (ctx) => ausGleich(ctx));

  it("② AN : la phrase Urlaub sous la barre du congé, avant le Stundenkonto ; plus sous lui", () => {
    kontoErklaerungSetzen(true);
    const html = rendern(Stunden, kontoWelt(JETZT), WELT_NAME);
    expect(html.split(URLAUB_SATZ).length - 1).toBe(1);
    const i = html.indexOf(URLAUB_SATZ);
    expect(html.lastIndexOf('class="mx-ubar"', i)).toBeGreaterThan(-1);
    expect(i).toBeGreaterThan(html.indexOf('class="mx-ubar"'));
    expect(i).toBeLessThan(html.indexOf('class="mx-ur sep"'));
    expect(html).toContain('data-testid="urlaub-stand-hinweis"');
    expect(html.indexOf('data-testid="stundenkonto-erklaerung"')).toBeGreaterThan(html.indexOf('class="mx-ur sep"'));
  });

  it("③ AN : « Gerechnet » avec les chiffres de l'écran (3 semaines dont une partielle)", () => {
    kontoErklaerungSetzen(true);
    const html = rendern(Stunden, kontoWelt(JETZT), WELT_NAME);
    expect(erklaerung(html)).toBe("Gerechnet: 3 Wochen mit Einsatz × 40 h = Soll 120:00 h · geleistet 96:00 h · Gutschrift 0:00 h.");
    const t = text(html);
    expect(t[t.indexOf("Stundenkonto · seit 31.08.26") + 1]).toBe("−24:00 h");
    expect(t).toContain("Welche Wochen?");
    expect(html).toMatch(/<button class="mx-lnk" data-anker="ma-stunden-konto-wochen">Welche Wochen\?<\/button>/);
  });

  it("④ AN : jour sans Ist → « 1 Tag ohne Ist-Zeit. » (le plan compte encore, aucun « Noch nicht gezählt »)", () => {
    kontoErklaerungSetzen(true);
    const html = rendern(Stunden, kontoWelt(JETZT, { offen: true }), WELT_NAME);
    expect(erklaerung(html)).toBe("Gerechnet: 3 Wochen mit Einsatz × 40 h = Soll 120:00 h · geleistet 96:00 h · Gutschrift 0:00 h. 1 Tag ohne Ist-Zeit.");
  });

  it("⑤ kontoWochen : lundis, Soll, Ist, différence ; Σ Soll = stundenkontoSoll", () => {
    const w = kontoWelt(JETZT);
    const konto = [];
    w.data.weeks.forEach((wk, i) => [8, 8, 8, 8, 8].slice(0, i === 2 ? 2 : 5).forEach((h, t) => konto.push({ weekTag: wk.tag, tag: t, sp: { echt: h * 60, konstat: i === 2 && t === 1 } })));
    const sd = w.data.stammdaten, ma = { id: WELT_ID };
    const l = kontoWochen([...konto].reverse(), () => 40);
    expect(l.map((x) => x.montag.getTime())).toEqual(w.montage.map((d) => d.getTime()));
    expect(l.map((x) => [x.soll, x.ist, x.wartet, x.diff])).toEqual([[2400, 2400, 0, 0], [2400, 2400, 0, 0], [2400, 480, 480, -1920]]);
    expect(l.reduce((s, x) => s + x.soll, 0)).toBe(stundenkontoSoll(sd, ma, konto, 40).sollMin);
    expect(kontoWochen([], () => 40)).toEqual([]);
  });

  it("④b AN, constat obligatoire chargé : « Noch nicht gezählt: 8:00 h (wartet auf Prüfung) · 1 Tag ohne Ist-Zeit. »", () => {
    setDurchfuehrung({});   // D2 : la Schicht passée sans Ist ni constat attend (lib/lohn.js konstatOffen) — en dernier, l'état est global
    kontoErklaerungSetzen(true);
    const html = rendern(Stunden, kontoWelt(JETZT, { offen: true }), WELT_NAME);
    expect(erklaerung(html)).toBe("Gerechnet: 3 Wochen mit Einsatz × 40 h = Soll 120:00 h · geleistet 88:00 h · Gutschrift 0:00 h. Noch nicht gezählt: 8:00 h (wartet auf Prüfung) · 1 Tag ohne Ist-Zeit.");
    const t = text(html);
    expect(t[t.indexOf("Stundenkonto · seit 31.08.26") + 1]).toBe("−32:00 h");
  });

  it("① bis : AUS reste octet pour octet aussi avec l'attente de constat", (ctx) => ausGleich(ctx));
});
