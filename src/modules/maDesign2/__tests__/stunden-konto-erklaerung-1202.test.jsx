// ============================================================
//  M9 (02.12) Stundenkonto erklärt (hier : banc du lot stunden-erklaerung, clé client stunden:konto_erklaerung_1202 ; r2 après la
//  relecture de M3). Rendu SSR du VRAI écran Stunden, horloge figée au mercredi 25.11.2026, monde INVENTÉ
//  (_kontoErklaerungWelt.js : 3 semaines closes, dont une partielle ; options Feiertag, changement de contrat, semaine en
//  cours) + le monde palette des bancs mq2 + le monde vide.
//   ① AUS (forcée, puis carte absente) : le HTML est OCTET POUR OCTET celui de l'écran de la prod (35c22e004f, relu par git,
//      écrit dans os.tmpdir() et rendu à côté) — tous les mondes, avec et sans attente de constat ;
//   ② AN : la phrase Urlaub sous la barre du congé, avant le Stundenkonto ; plus sous lui ;
//   ③ AN : « Berechnet: … → Stundenkonto … » avec les chiffres de l'écran, espaces insécables ;
//   ③b r2 (3) : contrat qui change → « 2 × 40 h + 1 × 30 h » (même règle que stundenkontoSoll) ;
//   ④ r2 (4) : jours sans Ist SEULEMENT dans le Konto ; un jour retenu au constat va dans « wartet », jamais deux fois ;
//   ⑤ r2 (2, 5) : kontoWochen — Gutschrift rangée par lundi, différence APRÈS Gutschrift, Σ diff = Saldo ; Soll arrondi sur la
//      somme (Σ semaines = sk.sollMin, même à 37,33 h).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { execFileSync } from "node:child_process";
import { writeFileSync, rmSync, mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stunden } from "../stunden/Stunden.jsx";
import { kontoErklaerungSetzen, kontoWochen, vertragGruppen, kontoLuecken, KONTO_ERKLAERUNG_SCHALTER } from "../stunden/kontoErklaerung.js";
import { stundenkontoSoll, vertragsWochenstunden } from "../../lohn/vertragsWochen.js";
import { stundenkontoGutschrift, abwesenheitsTage } from "../../lohn/stundenkontoGutschrift.js";
import { feiertageZeitraum } from "../../abwesenheit/wirkung.js";
import { maStundenTeilen } from "../../zeitbefund/maStundenZeitraum.js";
import { spiegelFuer } from "../../zeitbefund/spiegel.js";
import { allEinsaetze, setDurchfuehrung } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { stundenPalette } from "../seedPalette.stunden.js";
import { kontoWelt, WELT_NAME } from "./_kontoErklaerungWelt.js";

const PROD = "35c22e004f";
const JETZT = new Date("2026-11-25T10:00:00+01:00");
const STUNDEN_DIR = path.dirname(fileURLToPath(new URL("../stunden/Stunden.jsx", import.meta.url)));
const URLAUB_SATZ = "Stand aus der Urlaubs-Verwaltung, nicht neu berechnet.";
const NB = " ";
let Alt = null, altGrund = "", altDir = null;

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  try {
    const quelle = execFileSync("git", ["show", `${PROD}:src/modules/maDesign2/stunden/Stunden.jsx`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    // hors de src/ : les chemins relatifs de la source prod deviennent absolus (même module, même instance que l'écran)
    const abs = quelle.replace(/((?:from|import)\s+")(\.{1,2}\/[^"]+)"/g, (_, a, rel) => `${a}${path.resolve(STUNDEN_DIR, rel).split(path.sep).join("/")}"`);
    altDir = mkdtempSync(path.join(os.tmpdir(), "stunden-alt-1202-"));
    const datei = path.join(altDir, "Stunden.prod.jsx");
    writeFileSync(datei, abs);
    Alt = (await import(/* @vite-ignore */ datei)).Stunden;
  } catch (e) { altGrund = String((e && e.message) || e).split("\n")[0]; }
});
afterAll(() => { if (altDir) rmSync(altDir, { recursive: true, force: true }); kontoErklaerungSetzen(null); vi.useRealTimers(); });

const rendern = (K, w, name) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(K, { data: w.data, name, befund: w.befund, onUrlaub: () => {} })));
const palette = () => { const p = stundenPalette(); return { data: { weeks: p.weeks, stammdaten: { mitarbeiter: [p.mitarbeiter], vertragsWochenstunden: p.vertragsWochenstunden } }, befund: null, name: p.mitarbeiter.name }; };
const welten = () => [
  ...[{}, { offen: true }, { feiertag: true }, { wechsel: 30, laufend: true, offen: true }].map((o) => ({ ...kontoWelt(JETZT, o), name: WELT_NAME })),
  palette(), { data: { weeks: [], stammdaten: { mitarbeiter: [] } }, befund: null, name: "MA-T9" },
];
const text = (html) => html.replace(/<[^>]+>/g, "\u0001").split("\u0001").map((s) => s.trim()).filter(Boolean)
  .map((s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"'));
const erklaerung = (html) => (html.match(/data-testid="stundenkonto-erklaerung">([^<]*)</) || [])[1];
const flach = (s) => String(s).replace(/\u00A0/g, " ");
const an = (o) => { kontoErklaerungSetzen(true); return rendern(Stunden, kontoWelt(JETZT, o), WELT_NAME); };
const saldoVon = (html) => { const t = text(html); return t[t.indexOf("Stundenkonto · seit 31.08.26") + 1]; };

/** Le Konto tel que l'écran le forme (allEinsaetze → date → sp → maStundenTeilen), pour les bancs de kontoWochen. */
function kontoAus(w) {
  const all = allEinsaetze(w.data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }))
    .map((e) => ({ ...e, sp: { ...spiegelFuer(e, w.befund), konstat: false } }));
  const teil = maStundenTeilen(all, JETZT);
  const sd = w.data.stammdaten, ma = sd.mitarbeiter[0], zr = teil.zeitraum;
  const sk = stundenkontoSoll(sd, ma, teil.konto, 40);
  const gs = stundenkontoGutschrift(sd, ma, teil.konto, abwesenheitsTage({ ma, antraege: [], feiertage: feiertageZeitraum(sd, isoDay(zr.von), isoDay(zr.kontoBis)) }), zr.kontoBis, 40);
  const kontoNet = teil.konto.reduce((s, e) => s + e.sp.echt, 0);
  const wo = kontoWochen(teil.konto, (iso) => vertragsWochenstunden(sd, ma, iso, 40).stunden, gs.tage);
  return { sk, gs, kontoNet, wo, saldo: kontoNet + gs.minuten - sk.sollMin };
}

// MA-2 (23.12.2026, INFO-STANDARD) : zwei gewollte Sätze der Kacheln, sonst muss alles gleich bleiben.
// 24.12 (Chef) : « Std. », jamais « h » ; seul écart de mot avec la prod : l'unité sous le grand nombre.
const stdWort = (h) => h.replaceAll("<small>h</small>", "<small>Std.</small>");
const ohneInfo = (h) => h.replace(/<span>[A-Z][a-z]\., \d\d\.\d\d\.(?: und [^·<]*)? · Jetzt nachtragen ›/g, "<span>Jetzt nachtragen ›").replace(/<p [^>]*ma-urlaub-anspruch-fehlt">[^<]*<\/p>/g, "").replace(/Anspruch nicht eingetragen/g, "davon verplant: —");
function ausGleich(ctx) {
  if (!Alt) return ctx.skip(`prod-Quelle nicht lesbar (git) : ${altGrund}`);
  for (const forc of [false, null]) {
    kontoErklaerungSetzen(forc);
    for (const w of welten()) expect(ohneInfo(rendern(Stunden, w, w.name)), `AUS (${forc})`).toBe(stdWort(rendern(Alt, w, w.name)));
  }
  return undefined;
}

describe("M9 (02.12) · Stundenkonto erklärt — stunden:konto_erklaerung_1202 (r2)", () => {
  it("la clé porte le nom convenu", () => { expect(KONTO_ERKLAERUNG_SCHALTER).toBe("stunden:konto_erklaerung_1202"); });

  it("① AUS : octet pour octet l'écran de la prod (forcée AUS, carte absente)", (ctx) => ausGleich(ctx));

  it("② AN : la phrase Urlaub sous la barre du congé, avant le Stundenkonto ; plus sous lui", () => {
    const html = an();
    expect(html.split(URLAUB_SATZ).length - 1).toBe(1);
    const i = html.indexOf(URLAUB_SATZ);
    expect(i).toBeGreaterThan(html.indexOf('class="mx-ubar"'));
    expect(i).toBeLessThan(html.indexOf('class="mx-ur sep"'));
    expect(html).toContain('data-testid="urlaub-stand-hinweis"');
    expect(html.indexOf('data-testid="stundenkonto-erklaerung"')).toBeGreaterThan(html.indexOf('class="mx-ur sep"'));
  });

  it("③ AN : « Berechnet … → Stundenkonto » avec les chiffres de l'écran (3 semaines dont une partielle)", () => {
    const html = an();
    const e = erklaerung(html);
    expect(flach(e)).toBe("Berechnet: 3 Wochen mit Einsatz × 40 h = Soll 120:00 h · geleistet 96:00 h · Gutschrift 0:00 h → Stundenkonto −24:00 h.");
    expect(e).toContain(`mit Einsatz${NB}×${NB}40${NB}h`);
    expect(e).toContain(`Soll 120:00${NB}h`);
    expect(e).not.toContain("Gerechnet");
    expect(saldoVon(html)).toBe("−24:00 h");
    expect(html).toMatch(/<button class="mx-lnk" data-anker="ma-stunden-konto-wochen">Welche Wochen\?<\/button>/);
  });

  it("③b r2 (3) : contrat 40 → 30 h → « 2 × 40 h + 1 × 30 h », insécables, Soll = stundenkontoSoll", () => {
    const html = an({ wechsel: 30 });
    const e = erklaerung(html);
    expect(e).toContain(`Berechnet: 2${NB}×${NB}40${NB}h + 1${NB}×${NB}30${NB}h = Soll 110:00${NB}h`);
    expect(flach(e)).toBe("Berechnet: 2 × 40 h + 1 × 30 h = Soll 110:00 h · geleistet 96:00 h · Gutschrift 0:00 h → Stundenkonto −14:00 h.");
    expect(e).not.toMatch(/\d–\d/);
    expect(saldoVon(html)).toBe("−14:00 h");
    expect(vertragGruppen([{ stunden: 40 }, { stunden: 30 }, { stunden: 40 }])).toEqual([{ stunden: 40, n: 2 }, { stunden: 30, n: 1 }]);
  });

  it("④ r2 (4) : un jour sans Ist DANS le Konto compte, celui de la semaine en cours non", () => {
    expect(flach(erklaerung(an({ offen: true })))).toBe("Berechnet: 3 Wochen mit Einsatz × 40 h = Soll 120:00 h · geleistet 96:00 h · Gutschrift 0:00 h → Stundenkonto −24:00 h. 1 Tag ohne Ist-Zeit.");
    const html = an({ offen: true, laufend: true });
    expect(flach(erklaerung(html))).toMatch(/→ Stundenkonto −24:00 h\. 1 Tag ohne Ist-Zeit\.$/);
    const t = text(html); expect(t[t.indexOf("Ist-Zeit fehlt") + 1], "la tuile, elle, compte les deux (inchangée)").toBe("2");
    expect(flach(erklaerung(an({ laufend: true })))).toMatch(/→ Stundenkonto −24:00 h\.$/);
  });

  it("④b kontoLuecken : un jour retenu au constat va dans « wartet », jamais aussi dans « ohne Ist »", () => {
    const d = (j) => new Date(2026, 10, j);
    const konto = [{ date: d(2), sp: { echt: 480, konstat: true } }, { date: d(2), sp: { echt: 120 } }, { date: d(3), sp: { echt: 480 } }, { date: d(4), sp: { echt: 480 } }];
    expect(kontoLuecken(konto, () => true)).toEqual({ wartet: 480, ohneIst: 2 });
    expect(kontoLuecken(konto, () => false)).toEqual({ wartet: 480, ohneIst: 0 });
  });

  it("⑤ r2 (2) : Gutschrift rangée par lundi, différence après Gutschrift, Σ diff = Saldo", () => {
    for (const o of [{ feiertag: true }, { feiertag: true, wechsel: 30 }, {}, { offen: true }]) {
      const w = kontoWelt(JETZT, o); const r = kontoAus(w);
      expect(r.wo.reduce((s, x) => s + x.diff, 0), JSON.stringify(o)).toBe(r.saldo);
      expect(r.wo.reduce((s, x) => s + x.gutschrift, 0)).toBe(r.gs.minuten);
      expect(r.wo.reduce((s, x) => s + x.soll, 0)).toBe(r.sk.sollMin);
      expect(r.wo.map((x) => x.montag.getTime())).toEqual(w.montage.map((m) => m.getTime()));
    }
    const r = kontoAus(kontoWelt(JETZT, { feiertag: true }));
    expect(r.gs.minuten).toBe(480);
    expect(r.wo.map((x) => [x.soll, x.ist, x.gutschrift, x.diff])).toEqual([[2400, 2400, 0, 0], [2400, 2400, 0, 0], [2400, 960, 480, -960]]);
    expect(flach(erklaerung(an({ feiertag: true })))).toBe("Berechnet: 3 Wochen mit Einsatz × 40 h = Soll 120:00 h · geleistet 96:00 h · Gutschrift 8:00 h → Stundenkonto −16:00 h.");
  });

  it("⑤b r2 (5) : Soll arrondi sur la SOMME (37,33 h) ; Σ semaines = sk.sollMin, chaque semaine à < 1 min", () => {
    const r = kontoAus(kontoWelt(JETZT, { stunden: 37.33 }));
    expect(r.sk.sollMin).toBe(Math.round(3 * 37.33 * 60));
    expect(r.wo.reduce((s, x) => s + x.soll, 0)).toBe(r.sk.sollMin);
    for (const x of r.wo) expect(Math.abs(x.soll - 37.33 * 60)).toBeLessThan(1);
    expect(r.wo.map((x) => x.soll)).toEqual([2240, 2240, 2239]);
    const l = kontoWochen([...Array(3)].map((_, i) => ({ weekTag: ["02.11-08.11.26", "09.11-15.11.26", "16.11-22.11.26"][i], sp: { echt: 0 } })), () => 0.01);
    expect(l.reduce((s, x) => s + x.soll, 0)).toBe(Math.round(0.03 * 60));
    expect(kontoWochen([], () => 40)).toEqual([]);
  });

  it("⑥ AN, constat obligatoire chargé : « Noch nicht gezählt: 8:00 h (wartet auf Prüfung). » — le jour n'est pas compté deux fois", () => {
    setDurchfuehrung({});   // D2 : la Schicht passée sans Ist ni constat attend (lib/lohn.js konstatOffen) — en dernier, l'état est global
    const html = an({ offen: true });
    expect(flach(erklaerung(html))).toBe("Berechnet: 3 Wochen mit Einsatz × 40 h = Soll 120:00 h · geleistet 88:00 h · Gutschrift 0:00 h → Stundenkonto −32:00 h. Noch nicht gezählt: 8:00 h (wartet auf Prüfung).");
    expect(saldoVon(html)).toBe("−32:00 h");
  });

  it("① bis : AUS reste octet pour octet aussi avec l'attente de constat", (ctx) => ausGleich(ctx));
});
