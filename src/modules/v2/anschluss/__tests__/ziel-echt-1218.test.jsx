// QUELLEN · P-F (audit P, concept 10.6 l.814 « même objectif côte à côte : niveau visé · meilleure performance historique ·
// capacité future calculée · capacité en incident ») sur le plan réel ; « nicht gelesen » / « nicht gemessen » quand la
// source manque ; droits ; aucun nom ; clé AUS = l'exercice, le même objet. TZ : UTC et Europe/Berlin.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { aktuellerLeser } from "../sicht.js";
import { _laufLeeren } from "../echt.js";
import { echtesZiel, meisteStunden } from "../zielEcht.js";
import { useZielEcht, V2_ZIEL_ECHT_SCHALTER } from "../../ansicht/zwilling/zielEcht.jsx";
import { V2Steuerung } from "../../ansicht/zwilling/V2Zwilling.jsx";
import { zielVergleich } from "../../ansicht/zwilling/modell.js";
import { echtStand, PERSONEN } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";

const HEUTE = "2026-12-15";
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _laufLeeren(); rechteLeeren(); });

describe("concept 10.6 — quatre angles sur le plan réel", () => {
  it("Angestrebt et Störung calculés ; beste Woche « nicht gelesen » ; künftig « nicht gemessen »", () => {
    alsProfil("einsatzleiter");
    const z = echtesZiel(echtStand(), { heute: HEUTE, L: aktuellerLeser() });
    expect(z.echt).toBe(true); expect(z.gelesen).toBe(true);
    const s = Object.fromEntries(z.spalten.map((x) => [x.id, x]));
    expect(Object.keys(s)).toEqual(["ziel", "historisch", "kuenftig", "stoerfall"]);
    expect(s.ziel.gemessen).toBe(true); expect(s.ziel.wert).toMatch(/Std\.$/);
    expect(s.historisch.gemessen).toBe(false); expect(s.historisch.satz).toMatch(/^Nicht gelesen/);
    expect(s.kuenftig.gemessen).toBe(false); expect(s.kuenftig.satz).toMatch(/nicht gemessen\.$/);
    expect(s.stoerfall.satz).toMatch(/angenommen, nichts geändert/);
    expect(s.stoerfall.gemessen).toBe(true);
    const zahl = (t) => Number(String(t).replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, ""));
    const bereit = zahl(s.ziel.satz);
    expect(zahl(s.stoerfall.wert)).toBeLessThanOrEqual(bereit);   // ôter une personne n'ajoute jamais d'heures prêtes
    // aucun nom, aucun id de personne
    const json = JSON.stringify(z);
    for (const [name, id] of PERSONEN) { expect(json).not.toContain(name); expect(json).not.toContain(`"${id}"`); }
  });
  it("la personne la plus chargée : la plus de minutes (égalité → l'id le plus petit), seulement sur la semaine", () => {
    const seg = (h0, h1) => ({ von: h0 * 60, bis: h1 * 60 });
    const zt = [{ ressourceId: "b", engagementId: "1", segment: seg(0, 8) }, { ressourceId: "a", engagementId: "2", segment: seg(0, 8) },
      { ressourceId: "c", engagementId: "x", segment: seg(0, 20) }];
    expect(meisteStunden(zt, new Set(["1", "2"]))).toEqual({ id: "a", minuten: 480 });
    expect(meisteStunden([], new Set(["1"]))).toBe(null);
  });
  it("plan non lu : tout « nicht gelesen », aucun chiffre", () => {
    alsProfil("einsatzleiter");
    const z = echtesZiel(null, { heute: HEUTE, L: aktuellerLeser() });
    expect(z.gelesen).toBe(false);
    expect(z.spalten.every((x) => x.wert == null)).toBe(true);
  });
  it("sans le droit « plan » : le refus seul", () => {
    alsProfil("mitarbeiter");
    const z = echtesZiel(echtStand(), { heute: HEUTE, L: aktuellerLeser() });
    expect(Object.keys(z).sort()).toEqual(["text", "verweigert"]);
  });
});

describe("clé concept:v2_ziel_echt_1218", () => {
  const KARTE = { "concept:v2_ecran_steuerung_1218": "an" };
  it("AUS (ou données réelles AUS) : l'exercice d'hier, le même objet", () => {
    let raus = null;
    const Probe = ({ z }) => { raus = useZielEcht(z); return null; };
    const z = zielVergleich();
    schalterLeserSetzen(() => ({ ...KARTE, [V2_ZIEL_ECHT_SCHALTER]: "an" }));   // données réelles AUS
    r(h(Probe, { z })); expect(raus).toBe(z);
    schalterLeserSetzen(() => ({ ...KARTE, "concept:v2_echte_daten_1217": "an" }));   // clé AUS
    r(h(Probe, { z })); expect(raus).toBe(z);
  });
  it("AN : l'écran Steuerung montre le plan réel, plus le bandeau « Übung » dans ce bloc", () => {
    alsProfil("einsatzleiter");
    schalterLeserSetzen(() => ({ ...KARTE, "concept:v2_echte_daten_1217": "an", [V2_ZIEL_ECHT_SCHALTER]: "an" }));
    appStandMelden(echtStand(), { an: () => true });
    const html = r(h(V2Steuerung, { tabs: [] }));
    const block = html.slice(html.indexOf('data-anker="v2.steuerung.ziel"'));
    expect(block).toContain("data-v2-ziel-echt");
    expect(block).toContain("Bei Störung · die Person mit den meisten Std. fällt aus");
  });
  it("fiche ; pas de <select> ni px", () => {
    const f = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-ziel-echt-1218.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* :/m); expect(f).toMatch(/Rückweg/); expect(f).toMatch(/LIMITE/);
    for (const x of ["../zielEcht.js", "../../ansicht/zwilling/zielEcht.jsx"]) {
      const s = fs.readFileSync(path.resolve(__dirname, x), "utf8");
      expect(s).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
    }
  });
});
