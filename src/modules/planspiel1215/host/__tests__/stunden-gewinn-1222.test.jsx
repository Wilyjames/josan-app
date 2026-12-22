// C2-KONZEPT-RESTE P10 · 22.12.2026 — banc de planspiel:stunden_gewinn_1222 (concept V2, 6.7 et R45). Semaine INVENTÉE de SIM-KERN, rien n'est lu ni écrit.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import { DI, NORD_DI, voll, KARTE } from "../plan1222/simkern/__tests__/_woche.js";
import { basisLesen } from "../wennEinsModell1222.js";
import { PIEDS, piedFuer } from "../innenPied1221.js";
import * as PIED from "../pied1221/stundenGewinn.js";
import ZUORDNUNG from "../../lesen/innen/zuordnung.gen.json";
import { gewinnSchichten, schieben, startLuecken, uhr, zweiLuecken } from "../stundenGewinn1222.js";
import { GEWINN_ORTE, GEWINN_SCHALTER, stundenGewinnAn } from "../stundenGewinnOrt1222.js";
import { StundenGewinn } from "../StundenGewinn1222.jsx";

const HOST = resolve(__dirname, ".."), H = 60;
const alles = { darf: { plan: true, fuhrpark: true, unterkunft: true, verwaltung: true }, sieht: () => true };
beforeEach(() => { schalterLeserSetzen(() => ({ ...KARTE })); });
afterEach(() => { schalterLeserSetzen(null); });
const stand = voll(), jetzt = berlinMinuten(DI, "06:00"), basis = (leser = alles, st = stand) => basisLesen(st, { heute: DI, jetzt, profil: "chefin", leser });
const nacht = () => gewinnSchichten(basis()).schichten.find((s) => s.id === NORD_DI);
const zahlen = (r) => [r.bedroht / H, ...r.einzeln.map((x) => x.gewinn / H), r.beide / H];

describe("clé et lieux", () => {
  it("AUS : aucun pied ; AN : les deux lieux ; la fiche dit le retour", () => {
    expect(stundenGewinnAn(() => "an")).toBe(false); expect(PIEDS).toContain(PIED);
    for (const o of GEWINN_ORTE) { expect(ZUORDNUNG.elemente[o].domaene).toBeTruthy(); expect(piedFuer(o, { an: () => false })).toBeNull(); expect(piedFuer(o, { an: (k) => k === GEWINN_SCHALTER }).pied).toBe(PIED); }
    expect(PIED.passt("g4")).toBeNull();
    expect(readFileSync(resolve(HOST, "../../../../docs/schalter/planspiel-stunden-gewinn-1222.md"), "utf8")).toMatch(/\*\*Rückweg\*\*[^\n]*identique/);
  });
});

describe("R45", () => {
  it("départ d'une nuit 22–6 : 22–2 et 0–6", () => {
    expect(startLuecken(nacht()).map((l) => [uhr(l.von), uhr(l.bis)])).toEqual([["22:00", "02:00"], ["00:00", "06:00"]]);
  });
  it("un poste : 8 Std. menacées ; lever le premier rend 2 Std. si la relève est possible, 0 sinon", () => {
    const s = { ...nacht(), plaetze: 1 }, l = startLuecken(s);
    expect(zahlen(zweiLuecken(s, l, true))).toEqual([8, 2, 4, 8]);
    expect(zahlen(zweiLuecken(s, l, false))).toEqual([8, 0, 0, 8]);
  });
  it("la vraie Schicht compte toutes ses places", () => {
    const s = nacht(); expect(s.plaetze).toBe(2);
    expect(zahlen(zweiLuecken(s, startLuecken(s), true))).toEqual([16, 4, 8, 16]);
  });
  it("un trou partiel bloque la Schicht entière quand l'équipe est indivisible", () => {
    const s = { ...nacht(), plaetze: 1 }, l = startLuecken(s).map((x) => ({ ...x, von: s.segment.von, bis: s.segment.von + 2 * H }));
    const r = zweiLuecken(s, l, false); expect([r.bedroht / H, r.blockiert / H, r.beide / H]).toEqual([2, 8, 8]);
    expect(zahlen(zweiLuecken(s, l, true))).toEqual([2, 0, 0, 2]);
  });
  it("les heures restent dans la Schicht, au moins une heure", () => {
    const s = nacht(), [a] = startLuecken(s);
    expect(schieben(s, a, "von", -1)).toBeNull(); expect(schieben(s, a, "bis", 1).bis).toBe(a.bis + H);
    expect(schieben(s, { ...a, bis: a.von + H }, "bis", -1)).toBeNull();
  });
  it("ce qui manque déjà est dit ; sans droit rien ; l'état n'est pas touché", () => {
    const vorher = JSON.stringify(stand), weeks = JSON.parse(JSON.stringify(stand.weeks)); weeks[0].blocks[0].soll.push({ funktion: "BUEP", anzahl: 1 });
    expect(nacht().schonOffen).toBe(false);
    expect(gewinnSchichten(basis(alles, { ...stand, weeks })).schichten.find((s) => s.id === NORD_DI).schonOffen).toBe(true);
    const viele = JSON.parse(JSON.stringify(stand.weeks)); viele[0].blocks[0].soll = [{ funktion: "SIPO", anzahl: 9 }, { funktion: "SAKRA", anzahl: 2 }]; expect(gewinnSchichten(basis(alles, { ...stand, weeks: viele })).schichten.find((s) => s.id === NORD_DI).plaetze).toBe(11);   // la pause ne retire jamais une place
    expect(gewinnSchichten(basis({ darf: {} })).schichten).toEqual([]); expect(gewinnSchichten(basis(alles, null)).grund).toMatch(/nicht gelesen/);
    expect(JSON.stringify(stand)).toBe(vorher);
  });
});

describe("l'écran", () => {
  it("dit les heures en mots simples ; pas de liste déroulante, pas de px sauf 1px, aucune écriture", () => {
    const t = renderToStaticMarkup(<StundenGewinn stand={stand} heute={DI} jetzt={jetzt} leser={alles} />).replace(/<style>.*?<\/style>/s, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    expect(t).toContain("sind bedroht"); expect(t).toContain("keine Stunde zurück"); expect(t).not.toMatch(/planspiel:|R45|teilbar|Segment/);
    const vue = readFileSync(resolve(HOST, "StundenGewinn1222.jsx"), "utf8"), modell = readFileSync(resolve(HOST, "stundenGewinn1222.js"), "utf8");
    expect(vue).not.toMatch(/<select/); expect((vue.match(/\d*\.?\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    expect(modell + vue).not.toMatch(/supabase|sSet|repository|speicher\.js|fetch\(/);
  });
});
