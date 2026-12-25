// QUELLEN · 19.12.2026 — banc A42 : le détecteur de contradictions BRANCHÉ dans la Lage (clé fix:quellen_widerspruch_1219).
// Wochenplan « eingeteilt » ≠ Abwesenheiten « abwesend » pour la même personne le même jour → bandeau avec les deux sources et
// leur heure, conclusion « ausgesetzt » ; AUS = rien ; source protégée (sans droit antraege) jamais nommée ; jamais de motif.
// DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { lageWidersprueche, verdikteOhneAbwesende, MAX } from "../widerspruchLage.js";
import { WiderspruchBand, widerspruchBandDazu } from "../WiderspruchBand.jsx";
import { QUELLEN_WIDERSPRUCH_SCHLUESSEL } from "../../zeit/widerspruch.js";

const M = (iso) => Math.floor(Date.parse(iso) / 60000);
const JETZT = M("2026-12-21T09:00:00Z");                       // 21.12.2026 10:00 Berlin
const ZEITEN = { weeks: M("2026-12-21T06:30:00Z"), antraege: M("2026-12-21T08:15:00Z") };   // 07:30 et 09:15 Berlin
const tag = (uhrzeit) => ({ uhrzeit });
const WEEKS = [{ tag: "2026-W52", monday: "2026-12-21T12:00:00Z", blocks: [
  { titles: ["Baustelle Nord"], days: [tag("07:00-16:00"), tag("07:00-16:00"), {}, {}, {}, {}, {}],
    pers: [{ perDay: [{ gemeldet: "Anna Beispiel", maId: "m1", funktion: "SiPo" }, { gemeldet: "Anna Beispiel", maId: "m1", funktion: "SiPo" }] },
           { perDay: [{ gemeldet: "Bert Muster", maId: "m2", funktion: "SiPo" }, null] }] },
] }];
const ANTRAEGE = [
  { typ: "urlaub", status: "genehmigt", mitarbeiterId: "m1", von: "2026-12-22", bis: "2026-12-23", grund: "Familie" },
  { typ: "krank", status: "beantragt", mitarbeiterId: "m2", von: "2026-12-21", bis: "2026-12-21" },
];
const STAND = { weeks: WEEKS, antraege: ANTRAEGE };
const BUERO = { profil: "einsatzleiter", gelesen: true, darf: { plan: true, antraege: true } };
const OHNE_ANTRAEGE = { profil: "statistiker", gelesen: true, darf: { plan: true, antraege: false } };
const an = (k) => k === QUELLEN_WIDERSPRUCH_SCHLUESSEL;
const aus = () => false;

describe("A42 · Widerspruch in der Lage", () => {
  it("① AUS : null → le bandeau ne rend rien (la Lage d'avant)", () => {
    expect(lageWidersprueche({ stand: STAND, zeiten: ZEITEN, leser: BUERO, jetzt: JETZT, an: aus })).toBeNull();
    expect(widerspruchBandDazu(null)).toBeNull();
    expect(renderToStaticMarkup(h("div", null, widerspruchBandDazu(null)))).toBe("<div></div>");
  });

  it("② AN : le constat donne les deux sources avec leur heure, la conclusion est « ausgesetzt »", () => {
    const w = lageWidersprueche({ stand: STAND, zeiten: ZEITEN, leser: BUERO, jetzt: JETZT, an });
    expect(w.befunde).toHaveLength(1);   // Anna le 22.12 ; le 21.12 elle n'est pas absente ; Bert : Antrag non genehmigt
    const b = w.befunde[0];
    expect(b.text).toBe("Anna Beispiel ist am 22.12.2026 abwesend (Abwesenheiten, Stand 09:15), steht im Wochenplan (Stand 07:30) aber auf Baustelle Nord.");
    expect(b.schluss.folge).toBe("ausgesetzt");
    expect(b.schluss.text).toBe("Die Schicht gilt nicht als besetzt, bis die Einsatzleitung den Plan oder die Abwesenheit ändert.");
    expect(JSON.stringify(w)).not.toMatch(/urlaub|krank|Familie|grund/i);
  });

  it("③ source protégée (sans droit antraege) : jamais comparée, jamais nommée ; sans droit plan : rien", () => {
    expect(lageWidersprueche({ stand: STAND, zeiten: ZEITEN, leser: OHNE_ANTRAEGE, jetzt: JETZT, an })).toEqual({ befunde: [], weitere: 0 });
    expect(lageWidersprueche({ stand: STAND, zeiten: ZEITEN, leser: { ...BUERO, darf: { plan: false, antraege: true } }, jetzt: JETZT, an })).toBeNull();
    expect(lageWidersprueche({ stand: STAND, zeiten: ZEITEN, leser: null, jetzt: JETZT, an })).toBeNull();
  });

  it("④ heure inconnue → « Stand nicht gemessen » ; plus de MAX constats → « + n weitere »", () => {
    const viele = { weeks: [{ ...WEEKS[0], blocks: [{ ...WEEKS[0].blocks[0], days: Array(7).fill(tag("07:00-16:00")),
      pers: Array.from({ length: 3 }, (_, i) => ({ perDay: Array(7).fill({ gemeldet: `Person ${i}`, maId: `p${i}` }) })) }] }],
      antraege: Array.from({ length: 3 }, (_, i) => ({ typ: "abwesend", status: "genehmigt", mitarbeiterId: `p${i}`, von: "2026-12-21", bis: "2026-12-27" })) };
    const w = lageWidersprueche({ stand: viele, zeiten: {}, leser: BUERO, jetzt: JETZT, an });
    expect(w.befunde).toHaveLength(MAX);
    expect(w.weitere).toBe(3 * 7 - MAX);
    expect(w.befunde[0].text).toMatch(/Stand nicht gemessen/);
    const html = renderToStaticMarkup(h(WiderspruchBand, { widerspruch: w }));
    expect(html).toContain(`+ ${3 * 7 - MAX} weitere Widersprüche`);
  });

  it("la même Schicht est « nicht möglich » dans la liste, comme la phrase du haut ; les autres ne bougent pas", () => {
    const w = lageWidersprueche({ stand: STAND, zeiten: ZEITEN, leser: BUERO, jetzt: JETZT, an });
    expect(w.schichten).toHaveLength(1);
    const id = w.schichten[0].engagementId, andere = { id: "b", engagementId: "2026-W52|0|0", zustand: "zu_bestaetigen", gruende: [], fehlend: [] };
    const [a, b] = verdikteOhneAbwesende([{ id: "a", engagementId: id, zustand: "zu_bestaetigen", gruende: ["offen"], fehlend: [] }, andere], w);
    expect(a.zustand).toBe("nicht_moeglich");
    expect(a.gruende[0]).toBe("Anna Beispiel ist abwesend: Die Schicht gilt nicht als besetzt");
    expect(a.gruende).toHaveLength(2); expect(a.gruende.every((g) => typeof g === "string")).toBe(true);   // l'écran écrit ces raisons telles quelles : un objet ferait tomber la page
    expect(a.fehlend).toHaveLength(1);
    expect(b).toBe(andere);
    const l = [andere]; expect(verdikteOhneAbwesende(l, null)).toBe(l); expect(verdikteOhneAbwesende(l, { befunde: [], weitere: 0 })).toBe(l);
  });

  it("⑤ l'hôte (V2LageVoll.jsx) : 3 lignes complétées, aucune requête nouvelle (appStand déjà chargé)", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../../ansicht/lage/V2LageVoll.jsx"), "utf8");
    expect(src).toMatch(/const w = lageWidersprueche\(\{ stand, zeiten: appStandZeiten\(\), leser, jetzt \}\);/);
    expect(src).toMatch(/\.\.\.\(w \? \{ widerspruch: w \} : \{\}\)/);
    expect(src).toMatch(/\{widerspruchBandDazu\(q\.widerspruch\)\}/);
    const mod = fs.readFileSync(path.resolve(__dirname, "../widerspruchLage.js"), "utf8") + fs.readFileSync(path.resolve(__dirname, "../WiderspruchBand.jsx"), "utf8");
    expect(mod).not.toMatch(/supabase|fetch\(|rpc\(|sGet\(|lohn/i);
    expect(mod).not.toMatch(/<select/i);
    expect([...mod.matchAll(/(\d*\.?\d+)px/g)].map((m) => m[1]).filter((n) => n !== "1")).toEqual([]);
  });
});
