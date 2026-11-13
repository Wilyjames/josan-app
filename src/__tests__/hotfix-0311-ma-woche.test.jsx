// ============================================================
//  03.11.2026 · MA-WOCHE (Inhaber) — « Quand le collaborateur ouvre
//  l'application, il doit directement tomber sur son planning […] de la
//  semaine actuelle […] et être invité à Bestätigen, à la prochaine action. »
//  ① die App öffnet auf dem Plan ; ② oben die sieben Tage + EINE nächste
//  Aktion ; ③ der Knopf « bestätigen » ruft dieselbe Geste wie die Leiste.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { naechsteAktion, startZeit, wochenBlickTage } from "../modules/ma/maPlanLogik.js";
import { MaWocheKalender } from "../modules/ma/maWocheKalender.jsx";
import { css } from "../styles.js";
import { quelle, bisNaechste } from "./_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = quelle();
const MAPLAN = bisNaechste(APP, "function MaPlan(", "function MaStunden(");   // T36 MaPlan : réécriture déclarée, même tranche/ligne (src/__tests__/_quelle.js)

describe("① die App des Mitarbeiters öffnet auf dem Plan", () => {
  it("ein Start-Reiter, überall : plan", async () => {
    expect((await import("../lib/maStartPlan.js")).MA_START_REITER).toBe("plan");
    expect((await import("../ma/maSchale.js")).MA_START_REITER).toBe("plan");
    expect((await import("../lib/navigation/adresse.js")).MA_START_TAB).toBe("plan");
  });
});

describe("② die nächste Aktion", () => {
  // 06.11.2026, ordre de Proprietaire (hotfix Schicht) : « ça doit être eindeutig… Wochenplan bestätigen » —
  // un seul libellé (remplace « Alle N bestätigen » / « Schicht bestätigen » / « Ansehen » du 03.11, 0b60cc9f6).
  it("fällige zuerst, mit Anzahl und Knopf", () => {
    expect(naechsteAktion({ faellige: 3, schichten: 4 })).toMatchObject({ art: "bestaetigen", knopf: "Wochenplan bestätigen" });
    expect(naechsteAktion({ faellige: 1, schichten: 1 })).toMatchObject({ art: "bestaetigen", text: "1 Schicht wartet auf deine Bestätigung", knopf: "Wochenplan bestätigen" });
  });
  it("Woche nicht freigegeben : kein Knopf ; geändert : derselbe Knopf, nur das Update ; alles grün : danke ; ohne Schicht : leer", () => {
    expect(naechsteAktion({ faellige: 2, freigegeben: false, schichten: 2 })).toMatchObject({ art: "gesperrt", knopf: null });
    expect(naechsteAktion({ geaenderte: 1, schichten: 2 })).toMatchObject({ art: "bestaetigen", update: true, knopf: "Wochenplan bestätigen" });
    expect(naechsteAktion({ alleGruen: true, schichten: 2 })).toMatchObject({ art: "ok", knopf: null });
    expect(naechsteAktion({ schichten: 0 })).toMatchObject({ art: "leer" });
  });
  it("Inhaber 03.11. : « on ne doit pas pouvoir confirmer un planning qui est déjà dans le passé » — vorbei : kein Knopf", () => {
    expect(naechsteAktion({ schichten: 3, vorbei: 2 })).toMatchObject({ art: "vorbei", knopf: null, text: "Vorbei — die Einsatzleitung bestätigt" });
    expect(naechsteAktion({ schichten: 3, faellige: 1, vorbei: 2 })).toMatchObject({ art: "bestaetigen", anzahl: 1 });
    // im Plan : nur beantwortbare geänderte Schichten laden ein (Kalender UND Leiste unten), vorbei wird gezählt
    expect(MAPLAN).toMatch(/geaenderte:best\.geaenderte\.filter\(e=>selbstAntwortErlaubt\(e,week\.monday\)\)\.length/);
    expect(MAPLAN).toMatch(/vorbei:best\.offene\.filter\(e=>!selbstAntwortErlaubt\(e,week\.monday\)\)\.length/);
    expect(MAPLAN).toMatch(/if\(best\.geaenderte\.some\(e=>selbstAntwortErlaubt\(e,week\.monday\)\)\)return<div className="cbar-hint">/);
  });
  it("startZeit", () => {
    expect(startZeit("07:00-19:00")).toBe("07:00");
    expect(startZeit("7.30 – 16:00")).toBe("07:30");
    expect(startZeit("")).toBe("");
  });
});

describe("③ der Kalender", () => {
  const mo = new Date("2026-11-02T00:00:00");
  const tage = wochenBlickTage({ tage: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"], datumVon: (d) => new Date(mo.getTime() + d * 864e5),
    eins: [{ id: "a", tag: 0, block: 1, baustelle: "Pforzheim Bf", uhrzeit: "22:00-06:00", wirk: { zaehlt: true } },
      { id: "b", tag: 2, block: 2, baustelle: "Karlsruhe", uhrzeit: "07:00-15:00", wirk: { zaehlt: false }, unbestaetigt: true }],
    statusVon: (e) => ({ st: e.id === "a" ? "bestaetigt" : "offen" }), abwesend: () => null, heute: new Date("2026-11-03T08:00:00") });
  it("sieben Tage, heute markiert, Startzeit und Punkt je Schicht, freie Tage leise", () => {
    const html = renderToStaticMarkup(createElement(MaWocheKalender, { tage, kopf: "Deine Woche", unter: "KW 45",
      aktion: naechsteAktion({ faellige: 1, schichten: 2 }), onAktion: () => {} }));
    expect((html.match(/class="mwk-tag[ "]/g) || []).length).toBe(7);
    expect(html).toMatch(/mwk-tag heute frei/);
    expect(html).toContain("22:00");
    expect(html).toMatch(/mwk-punkt ok/);
    expect(html).toMatch(/mwk-punkt offen/);
    expect(html).toContain("Wochenplan bestätigen")  /* 06.11, ordre de Proprietaire : un seul libellé */;
    expect(html).toContain('data-anker="ma-woche-cta"');
  });
  it("ohne Knopf, wenn die Aktion keinen hat", () => {
    const html = renderToStaticMarkup(createElement(MaWocheKalender, { tage, aktion: naechsteAktion({ alleGruen: true, schichten: 2 }), naechste: "Nächste Schicht: Mo" }));
    expect(html).not.toContain("mwk-cta");
    expect(html).toContain("Woche bestätigt");
    expect(html).toContain("Nächste Schicht: Mo");
  });
  it("im Plan : oben, direkt nach der Wochenwahl, und « bestätigen » = wocheOk (dieselbe Geste, dieselben Sperren)", () => {
    const i = MAPLAN.indexOf("<MaWocheKalender ");
    expect(i).toBeGreaterThan(MAPLAN.indexOf("<WeekPicker "));
    expect(i).toBeLessThan(MAPLAN.indexOf('className={"next-card '));
    expect(MAPLAN).toMatch(/onAktion=\{akt\.art==="bestaetigen"\?wocheOk/);
    expect(MAPLAN).toMatch(/busy=\{bstBusy\|\|nurLesen\|\|!wocheFreigegeben\}/);
  });
  it("die Feuille ist geladen", () => {
    for (const k of [".mwk{", ".mwk-tage{", ".mwk-cta{", ".mwk-punkt.ok{"]) expect(css).toContain(k);
  });
});
