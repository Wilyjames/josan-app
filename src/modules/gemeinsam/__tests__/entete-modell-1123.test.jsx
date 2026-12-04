// n°1055 · HOTFIX ENTÊTE (ordre du propriétaire, 23.11) — Kraftstoff, Unterkunft et Projekt sur le MODÈLE de Personal :
// la bande sombre du Ressort (titre en or, puis les pastilles ; l'ouverte en or), sans la scène ModulKopf.
// Clé NEUVE `ui:entete_modell_1123`, AUS. Sous AN, l'écran DONNE ses Bereiche à la bande du shell (même DOM, même CSS
// que Personal) et ne rend plus ModulKopf + ModulBereiche. AUS : la bande compacte et la scène d'aujourd'hui.
// ROUGE sur bc5ec4aa54 (module absent, écran inchangé), VERT avec le correctif.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { readFileSync } from "node:fs";

const NAV = [["KRAFTSTOFF", [["fuel", "Kraftstoff", null]]], ["VERWALTUNG", [["urlaubverw", "Urlaub", null], ["stamm", "Stammdaten", null]]]];
const BEREICHE = [
  { id: "eingang", icon: "fuel", titel: "Anfragen & Ausgabe", unter: "u1", segs: ["postfach", "anfragen"] },
  { id: "belege", icon: "beleg", titel: "Belege & Geld", unter: "u2", segs: ["belege", "rueck"] },
  { id: "analyse", icon: "chart", titel: "Verbrauch & Bericht", unter: "u3", segs: ["verbrauch"] },
  { id: "einstellungen", icon: "einstellungen", titel: "Einstellungen", unter: "u4", segs: ["einstellungen"] },
];

async function lade(an) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(an ? { "ui:entete_modell_1123": "an" } : {});
  const M = await import("../enteteModell.js").catch(() => null);
  const Z = (await import("../ZentraleBand.jsx")).default;
  return { M, Z };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("n°1055 · ui:entete_modell_1123", () => {
  it("le module existe, lit SA clé, === true seulement, et vise les 3 vues", async () => {
    const { M } = await lade(true);
    expect(M).toBeTruthy();
    expect(M.ENTETE_MODELL_SCHALTER).toBe("ui:entete_modell_1123");
    expect(M.ENTETE_MODELL_VIEWS).toEqual(["fuel", "unterkunft", "projekte"]);
    expect(M.enteteModellAn()).toBe(true);
    const aus = await lade(false); expect(aus.M.enteteModellAn()).toBe(false);
  });
  it("AN : la bande de Kraftstoff porte les 4 Bereiche en pastilles (l'ouverte « an »), ni compacte ni einzeln", async () => {
    const { M, Z } = await lade(true);
    M.modulBandMelden("fuel", { bereiche: BEREICHE, aktiv: "belege", onWahl: () => {} });
    const html = r(h(Z, { view: "fuel", nav: NAV, go: () => {} }));
    for (const b of BEREICHE) expect(html).toContain(`data-anker="zentrale.kraftstoff.${b.id}"`);
    expect(html).toMatch(/class="zentrale-glied an"[^>]*data-anker="zentrale.kraftstoff.belege"/);
    expect(html).not.toContain("data-kompakt");
    expect(html).not.toContain("data-einzeln");
    expect(html).toContain(">Kraftstoff</h2>");
  });
  it("AN sans Bereiche annoncés (écran pas encore monté) : la bande d'aujourd'hui", async () => {
    const { Z } = await lade(true);
    const html = r(h(Z, { view: "fuel", nav: NAV, go: () => {} }));
    expect(html).toContain('data-kompakt="ja"');
  });
  it("AUS : la bande d'aujourd'hui (compacte), même si un écran a annoncé ses Bereiche", async () => {
    const { M, Z } = await lade(false);
    if (M) M.modulBandMelden("fuel", { bereiche: BEREICHE, aktiv: "belege", onWahl: () => {} });
    const html = r(h(Z, { view: "fuel", nav: NAV, go: () => {} }));
    expect(html).toContain('data-kompakt="ja"');
    expect(html).not.toContain("zentrale.kraftstoff.belege");
  });
  it("AN : une autre vue (Personal / Urlaub) ne bouge pas", async () => {
    const aus = await lade(false); const a = r(h(aus.Z, { view: "urlaubverw", nav: NAV, go: () => {} }));
    const an = await lade(true); an.M.modulBandMelden("urlaubverw", { bereiche: BEREICHE, aktiv: "belege", onWahl: () => {} });
    const b = r(h(an.Z, { view: "urlaubverw", nav: NAV, go: () => {} }));
    expect(b).toBe(a);
  });
  it("Kraftstoff : l'écran annonce ses Bereiche et retire ModulKopf + ModulBereiche sous la clé (AUS = la ligne d'hier)", () => {
    const src = readFileSync(new URL("../../kraftstoff/components/KraftstoffLeitstand.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/useModulBandMelden\("fuel", enteteModellAn\(\) \? \{ bereiche: KF_BEREICHE/);
    expect(src).toMatch(/\{enteteModellAn\(\) \? null : <><ModulKopf anker="kraftstoff"/);
  });
  it("Unterkunft et Projekt : même câblage (annonce sous la clé, scène retirée sous la clé)", () => {
    const uk = readFileSync(new URL("../../unterkunft/components/UnterkunftBereich.jsx", import.meta.url), "utf8");
    expect(uk).toMatch(/useModulBandMelden\("unterkunft", enteteModellAn\(\) \? \{ bereiche: UK_BEREICHE/);
    expect(uk).toMatch(/\{enteteModellAn\(\) \? null : <><ModulKopf anker="unterkunft"/);
    const pj = readFileSync(new URL("../../projekte/components/ProjekteBereich.jsx", import.meta.url), "utf8");
    // M13, 04.12 : M12 (03.12, OF-2) fait passer les Bereiche par lnVersandEinstieg(PJ_BEREICHE, …) — sous AUS
    // (ln:mail_ms_1203) il rend PJ_BEREICHE lui-même (lnVersand/lnVersandEinstieg.js:18). Admis : l'ancienne forme, ou
    // la nouvelle À CONDITION que pjListe naisse de PJ_BEREICHE.
    expect(pj).toMatch(/useModulBandMelden\("projekte", enteteModellAn\(\) \? \{ bereiche: (PJ_BEREICHE|pjListe\.bereiche)/);   // navbug 04.12 : publiée aussi projet ouvert (sinon la bande gardait un onWahl périmé, clic sans effet)
    if (/bereiche: pjListe\.bereiche/.test(pj)) expect(pj).toMatch(/const pjListe = lnVersandEinstieg\(PJ_BEREICHE, PJ_REITER_LABEL, drole\);/);
    expect(pj).toMatch(/\{enteteModellAn\(\) \? null : <><ModulKopf anker="projekte"/);
  });
});
