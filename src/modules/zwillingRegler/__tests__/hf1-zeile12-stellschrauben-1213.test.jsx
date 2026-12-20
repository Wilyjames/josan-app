// ============================================================
//  HF1 · LIGNE 12 DU TABLEAU (13.12.2026) — « LE RÉGLAGE TIENT SUR UNE PAGE : OBJECTIF → TOUS LES PARAMÈTRES ».
//  Écart Q1 (q1-kapitel-1 › #12) : maillon 1 et les 8 conditions sans paramètre. Sous zwilling:fristen_wirken_1213 :
//   · chaque condition montre ses Stellschrauben, chacune une Frist connue (catalogue, Vorlauf, ou Frist d'un Ablaufschritt) ;
//   · le Vorlauf des conditions (« vorwarnung / bedingung_vorlauf », jours) AGIT : la période à venir de la Kette der
//     Stunde et les Schichten mesurées par les conditions suivent la valeur réglée ; mauvaise unité ou clé éteinte : 28 ;
//   · le maillon 1 dit où son Soll se règle (le projet) ;
//   · la page des Glieder les montre (vue d'hier et vue premium) ; clé éteinte : rien de plus.
//  Données inventées (hotfix-kette-1213.welt.js).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import * as W from "./hotfix-kette-1213.welt.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { BEDINGUNGEN, bedingungsEinsaetze } from "../stundenKette.js";
import { FRISTEN_KATALOG, BEDINGUNG_FRISTEN, fristenSetzen, bedingungVorlauf } from "../leitstand/fristenWirken.js";
import { BEDINGUNG_PARAMETER, BEAUFTRAGT_PARAMETER } from "../leitstand/bedingungParameter.js";
import WeitereStellschrauben from "../leitstand/WeitereStellschrauben.jsx";
import { zeitraum } from "../kettePremium/wahrheit.js";

const KEY = "zwilling:fristen_wirken_1213";
const schalter = (an) => { const k = an ? { [KEY]: "an" } : {}; schalterLeserSetzen(() => k); _readFromFuerBank(k); };
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); fristenSetzen(null); });
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const vorlauf = (wert, einheit = "tage") => fristenSetzen([{ art: "vorwarnung", element: "bedingung_vorlauf", portee: "firma", portee_ref: "", wert, einheit }]);
const ALLE = () => [...W.wochen(), ...W.zukunft()];

describe("ligne 12 · chaque objectif a ses paramètres", () => {
  it("les 8 conditions : au moins deux Stellschrauben, chacune une Frist du catalogue (ou celle d'un Ablaufschritt)", () => {
    expect(BEDINGUNGEN).toHaveLength(8);
    for (const b of BEDINGUNGEN) {
      const ps = BEDINGUNG_PARAMETER[b.key];
      expect(ps && ps.length, b.key).toBeGreaterThanOrEqual(2);
      for (const p of ps) {
        if (p.art === "schritt") { expect(FRISTEN_KATALOG.some((f) => f.art === "schritt")).toBe(true); continue; }
        expect([...FRISTEN_KATALOG, ...BEDINGUNG_FRISTEN].some((f) => f.art === p.art && f.element === p.element && f.einheit === p.einheit && f.hier === p.hier), `${b.key} ${p.element}`).toBe(true);
      }
      expect(ps.some((p) => p.element === "bedingung_vorlauf")).toBe(true);
    }
  });
  it("l'onglet Fristen garde sa liste d'hier (11) ; le Vorlauf vit à côté", () => {
    expect(FRISTEN_KATALOG).toHaveLength(11);
    expect(FRISTEN_KATALOG.some((f) => f.element === "bedingung_vorlauf")).toBe(false);
    expect(BEDINGUNG_FRISTEN.map((f) => f.element)).toEqual(["bedingung_vorlauf"]);
  });
  it("le maillon 1 dit où son Soll se règle", () => {
    expect(BEAUFTRAGT_PARAMETER[0]).toMatchObject({ ort: "projekte" });
  });
});

describe("ligne 12 · le Vorlauf des conditions agit", () => {
  it("clé AN : 7 jours réglés → la période à venir et les Schichten mesurées s'arrêtent à J+7", () => {
    schalter(true); vorlauf(7);
    expect(bedingungVorlauf()).toBe(7);
    const z = zeitraum(W.HEUTE);
    expect(z.zukunft.bis).toBe(plus(W.HEUTE, 7));
    expect(z.zukunft.tage).toBe(7);
    const kurz = bedingungsEinsaetze(ALLE(), W.HEUTE);
    expect(kurz.length).toBeGreaterThan(0);
    expect(kurz.every((x) => x.iso <= plus(W.HEUTE, 7))).toBe(true);
    vorlauf(28);
    expect(bedingungsEinsaetze(ALLE(), W.HEUTE).length).toBeGreaterThan(kurz.length);
  });
  it("mauvaise unité (Werktage) ou clé AUS : 28 jours, comme hier", () => {
    schalter(true); vorlauf(7, "werktage");
    expect(bedingungVorlauf()).toBe(28);
    schalter(false); vorlauf(7);
    expect(bedingungVorlauf()).toBe(28);
    expect(zeitraum(W.HEUTE).zukunft.bis).toBe(plus(W.HEUTE, 28));
  });
  it("borné de 1 à 90 jours", () => {
    schalter(true); vorlauf(400);
    expect(bedingungVorlauf()).toBe(90);
  });
});

describe("ligne 12 · sur la page des Glieder", () => {
  it("clé AN : maillon 1 + les 8 conditions, chacune avec ses Stellschrauben et la porte « Frist einstellen »", () => {
    schalter(true); vorlauf(14);
    const html = renderToStaticMarkup(<WeitereStellschrauben fristen={[{ art: "vorwarnung", element: "bedingung_vorlauf", portee: "firma", portee_ref: "", wert: 14, einheit: "tage" }]} />);
    expect(html).toContain('data-glied="beauftragt"');
    for (const b of BEDINGUNGEN) expect(html).toContain(`data-bedingung="${b.key}"`);
    expect((html.match(/data-geste="bedingung-frist"/g) || []).length).toBe(16);
    expect(html).toContain("14 Tage");
    expect(html).toContain("eingestellt");
    expect(html).not.toMatch(/<select|type="date"/);
  });
  it("clé AUS : rien", () => {
    schalter(false);
    expect(renderToStaticMarkup(<WeitereStellschrauben />)).toBe("");
  });
  it("monté dans les deux vues des Glieder (hier et premium)", () => {
    const lies = (f) => fs.readFileSync(f, "utf8");
    expect(lies("src/modules/zwillingRegler/leitstand/ReglerF2b.jsx")).toMatch(/<WeitereStellschrauben fristen=\{fristen\} zuFrist=\{zuFrist\} \/>/);   // Z1 fusion HF3 F2B (13.12) : la page des Glieder vit dans GliederVoll (ReglerF2b.jsx), que ReglerVoll monte
    expect(lies("src/modules/zwillingRegler/reglerPremium/GliederPremium.jsx")).toMatch(/fristenWirkenAn\(\) \? <section className="zpl-karte"><WeitereStellschrauben/);
  });
});
