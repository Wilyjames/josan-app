// ============================================================
//  Z1 · Q2 ligne 63 (13.12.2026) — « nie erreicht » dit sa cause principale (clé zwilling:q2_konzept_1213).
//  Données inventées (hotfix-regler-1213.welt.js : maillon 5, Soll 90 %, huit semaines entre 86 et 89 %).
//   ① le calcul pur : la cause la plus lourde du Zeitraum, sa part ; sans Zuordnung / sans perte : la phrase le dit
//   ② les trois écrans du Leitstand (classique, D1 premium, Leitstand premium) : AUS à l'octet ; AN : la phrase
//      sous « nie erreicht », sans <select>, sans champ date, sans message technique
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { Q2_SCHALTER } from "../q2/schalter.js";
import { hauptursache, hauptursacheText } from "../q2/hauptursache.js";
import { LeitstandAnsicht } from "../leitstand/Leitstand.jsx";
import { LeitstandPremiumAnsicht } from "../leitstandPremium/LeitstandPremium.jsx";
import { leitstand } from "./hotfix-regler-1213.welt.js";

const HEUTE = "2026-12-16";
const karte = (k) => { _readFromFuerBank(k || {}); schalterLeserSetzen(k ? () => k : null); };
afterEach(() => karte(null));
const BASIS = { "zwilling:leitstand_voll_1213": "an" };
const MIT = (k) => ({ ...BASIS, ...k, [Q2_SCHALTER]: "an" });
const DATEN = leitstand(HEUTE);
const FAELLE = [{ id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt", aktion: { view: "durchfuehrung" } }];
const sauber = (x) => { expect(x).not.toMatch(/<select/i); expect(x).not.toMatch(/type="date"/); expect(x).not.toMatch(/undefined|NaN|\[object|null\b/); };
const props = { daten: DATEN, faelle: FAELLE, heute: HEUTE, jetzt: new Date(`${HEUTE}T10:00:00Z`), onGehZu: () => {}, offenStart: 5 };
const klassisch = () => r(h(LeitstandAnsicht, props));
const premium = () => r(h(LeitstandPremiumAnsicht, props));
const SATZ = /Hauptursache/;

describe("① le calcul pur", () => {
  const NIE = { nieErreicht: true };
  it("Soll atteint ou trop peu de semaines : rien", () => {
    expect(hauptursache({ nieErreicht: false }, { jeRegel: [{ regel: "a", text: "A", stunden: 3 }] })).toBeNull();
    expect(hauptursache(null, null)).toBeNull();
    expect(hauptursacheText(null)).toBe("");
  });
  it("la cause la plus lourde, avec sa part du Verlust", () => {
    const v = { stunden: 20, jeRegel: [{ regel: "einweisung_fehlt", text: "Einweisung fehlt", stunden: 12 }, { regel: "ohne_fall", text: "Kein Fall in der Liste", stunden: 8 }] };
    expect(hauptursache(NIE, v)).toEqual({ art: "ursache", regel: "einweisung_fehlt", text: "Einweisung fehlt", stunden: 12, anteil: 60 });
    expect(hauptursacheText(hauptursache(NIE, v))).toBe("Hauptursache im gewählten Zeitraum: Einweisung fehlt (12 Std. weniger · 60 % der fehlenden Stunden)");
  });
  it("« ohne Fall » se dit comme tel ; sans Zuordnung, sans perte : la phrase le dit, aucune cause inventée", () => {
    expect(hauptursacheText(hauptursache(NIE, { jeRegel: [{ regel: "ohne_fall", text: "Kein Fall in der Liste", stunden: 5 }] })))
      .toBe("Hauptursache im gewählten Zeitraum: kein Fall in der Liste erklärt es (5 Std. weniger · 100 % der fehlenden Stunden)");
    expect(hauptursacheText(hauptursache(NIE, null))).toMatch(/^Hauptursache: nicht bestimmbar — für dieses Glied gibt es keine Zuordnung je Schicht\.$/);
    expect(hauptursacheText(hauptursache(NIE, { jeRegel: [] }))).toBe("Hauptursache: im gewählten Zeitraum fehlen an diesem Glied keine Stunden.");
    expect(hauptursacheText(hauptursache(NIE, { jeRegel: [{ regel: "x", text: "X", stunden: 0 }] }))).toMatch(/fehlen an diesem Glied keine Stunden/);
  });
});

describe("② les trois écrans", () => {
  const SCHIRME = [
    ["classique", BASIS, klassisch],
    ["D1 premium", { ...BASIS, "zwilling:premium_ueberall_1213": "an" }, klassisch],
    ["Leitstand premium", { ...BASIS, "zwilling:leitstand_premium_1213": "an" }, premium],
  ];
  for (const [name, k, rend] of SCHIRME) {
    it(`${name} : AUS à l'octet ; AN : la cause sous « nie erreicht »`, () => {
      karte(k);
      const aus = rend();
      expect(aus).toMatch(/nie erreicht/);   // le monde inventé montre bien le signal
      expect(aus).not.toMatch(SATZ);
      karte(MIT(k));
      const an = rend();
      expect(an).toMatch(SATZ);
      expect((an.match(/zwilling\.leitstand\.hauptursache/g) || []).length).toBe(1);
      const satz = an.match(/data-zwilling="zwilling\.leitstand\.hauptursache">([^<]*)</)[1];
      expect(satz).toMatch(/^Hauptursache/);
      sauber(satz);
      expect(an).not.toMatch(/<select/i);
      expect(an).not.toMatch(/type="date"/);
    });
  }
});
