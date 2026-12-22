// ============================================================
//  PLANSPIEL · WENN-EINS P5 (C2, 22.12.2026, clé planspiel:plan_konzept_1222) — recette R02 (saisir un besoin : fonction, nombre,
//  chantier, jours) et R45 (équipe divisible ou non). Valeurs À LA MAIN sur _wennEinsWelt.js.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { gesamtPruefen } from "../../../v2/szenario/gesamt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import * as M from "../wennEinsModell1222.js";
import * as O from "../wennEinsOptionen1222.js";
import { gruppenWort } from "../wennEins1222.js";
import { WennEins } from "../WennEins1222.jsx";
import { weltStand, H, P, LESER } from "./_wennEinsWelt.js";

const person = (k) => M.ereignis("person", P[k]);
const basis = (o = {}) => M.basisLesen(weltStand(), { heute: H, profil: "chefin", leser: LESER, ...o });
const NACHT = { von: "22:00", bis: "06:00" }, TAG = { von: "06:00", bis: "14:00" };
const bedarf = (o) => M.ereignis("auftrag", JSON.stringify(o), { uhr: TAG, ...o, tag: o.tage[0] });
beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" })));
afterEach(() => schalterLeserSetzen(null));

describe("R02 · un besoin saisi", () => {
  it("chantier, deux jours, 1 SA : deux Schichten de 8 Std. sur ce chantier", () => {
    const b = basis(), e = bedarf({ ort: "West", tage: ["2026-12-18", "2026-12-19"], posten: [{ funktion: "150", anzahl: 1 }] }), r = M.durchspielen(b, [e]);
    expect(r.zeilen.map((z) => [z.wo, z.vorher, z.minuten])).toEqual([["West", "neu", 480], ["West", "neu", 480]]);
    expect(r.nachher.minuten - r.vorher.minuten).toBe(960); expect(r.nachher.nichtMoeglich).toBe(0);
    expect(M.ereignisText(b, e)).toBe("Neuer Auftrag für West: Fr 18.12.2026, Sa 19.12.2026, 06:00–14:00 Uhr, 1 × 150 SA");
  });
  it("le même besoin, dans un autre ordre d'événements : le même minimum", () => {
    const b = basis(), e = bedarf({ ort: "Nord", tage: ["2026-12-15"], uhr: NACHT, posten: [{ funktion: "150", anzahl: 2 }] });
    const x = M.durchspielen(b, [e, person("SA2")]), y = M.durchspielen(b, [person("SA2"), e]);
    expect(x.nachher).toEqual(y.nachher); expect(x.nachher.nichtMoeglich).toBeGreaterThan(0);
  });
  it("un jour déjà passé rend tout le besoin impossible à poser", () => {
    const b = basis({ jetzt: berlinMinuten("2026-12-16", "12:00") });
    expect(M.auftragMoeglich(b, { tage: ["2026-12-15", "2026-12-18"], uhr: TAG })).toBe(false); expect(M.auftragMoeglich(b, { tage: ["2026-12-18"], uhr: TAG })).toBe(true);
  });
});

describe("R45 · équipe divisible", () => {
  it("Bernd fällt aus (Nord, 1 SI + 1 SA) : indivisible 16 Std. perdues ; divisible 8 Std., Anna travaille", () => {
    const ganz = M.durchspielen(basis(), [person("SI1")]), teil = M.durchspielen(basis({ teilbar: true }), [person("SI1")]);
    expect(ganz.nachher.minutenNichtMoeglich).toBe(960); expect(teil.nachher.minutenNichtMoeglich).toBe(480);
    expect(ganz.zeilen[0].teil).toBeUndefined(); expect(teil.zeilen.find((z) => z.wo === "Nord").teil).toEqual({ offen: 480, ganz: 960 });
    expect(gruppenWort(teil.zeilen)[0]).toBe("Probe: teilweise möglich"); expect(gruppenWort(ganz.zeilen)[0]).toBe("Probe: nicht möglich");
  });
  it("un poste unique (Ost) : divisible ne change rien, les 8 Std. sont perdues", () => {
    const r = M.durchspielen(basis({ teilbar: true }), [person("SI3")]), z = r.zeilen.find((y) => y.wo === "Ost");
    if (z) expect(z.teil).toBeUndefined(); expect(r.nachher.minutenNichtMoeglich % 480).toBe(0);
  });
  it("les possibilités suivent la même hypothèse", async () => {
    const b = basis({ teilbar: true }), E = [person("SI1")], r = M.durchspielen(b, E), x = await O.optionenRechnen(b, E, r, { rechnen: async (w) => gesamtPruefen(w) });
    expect(x.optionen[0].k.verlust).toBe(480); expect(x.optionen.find((o) => o.id === "verstaerkung").k.nichtMoeglich).toBe(0);
  });
  it("l'état de l'app et la base indivisible ne bougent pas", () => {
    const s = weltStand(), a = JSON.stringify(s), o = { heute: H, profil: "chefin", leser: LESER }, b1 = M.basisLesen(s, o); M.durchspielen(M.basisLesen(s, { ...o, teilbar: true }), [person("SI1")]);
    expect(JSON.stringify(s)).toBe(a); expect(b1.l.welt.engagements.some((e) => e.teilbar)).toBe(false); expect(M.durchspielen(b1, [person("SI1")]).nachher.minutenNichtMoeglich).toBe(960);
  });
});

describe("l'écran", () => {
  const p = { stand: weltStand(), heute: H, jetzt: berlinMinuten(H, "00:00"), profil: "chefin", leser: LESER };
  const h = (x, merk) => renderToStaticMarkup(createElement(WennEins, { ...p, ...x, merk }));
  it("`mehr` : chantiers de la semaine, plusieurs jours, hypothèse d'équipe ; sans `mehr` (clé AUS) : rien de tout cela", () => {
    const an = h({ mehr: true }, { frage: "auftrag" }), aus = h({}, { frage: "auftrag" });
    for (const t of ["data-we-ort", "Neue Baustelle", "Tage (mehrere möglich)", "Die anderen arbeiten weiter"]) { expect(an).toContain(t); expect(aus).not.toContain(t); }
    expect(an).not.toContain("<select");
  });
});
