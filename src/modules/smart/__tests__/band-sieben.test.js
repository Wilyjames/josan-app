// ============================================================
//  SMART · CH1 (PLAN-SMART-1112) — LA BANDE PARLE LES SEPT DIMENSIONS.
//
//  Rouge avant le chantier : `bandSieben` n'existe pas, et la bande de la
//  maison (`beifahrerFuer`) ne dit jamais une phrase de Zwilling ni
//  d'Assistent, ni la Vorschau hors règle. Vert après, sous l'interrupteur
//  `smart.band_sieben` :
//   ① EIN : sur le monde de banc, chaque dimension produit au moins une phrase
//     sur au moins un écran, et la marque de la phrase = sa dimension ;
//   ② EIN : chaque phrase neuve porte Warum, Erledigen (une vue du profil) et
//     se peint avec son nom de dimension ; aucun chiffre dans un texte ;
//   ③ EIN : la règle de la bande tient — trois au plus, silence sur la Lage
//     et la file, une source muette ou absente ne fait aucune phrase ;
//   ④ AUS : sortie IDENTIQUE à aujourd'hui (bande et pastille), pour les
//     quinze profils et toutes leurs vues.
//  Monde inventé (src/__tests__/smart-mass/_welt.js). Aucun réseau.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import JosanBand from "../components/JosanBand.jsx";
import { beifahrerFuer, BEIFAHRER_MAX } from "../../../lib/smart/beifahrer.js";
import { josanZahlHier } from "../../../lib/smart/tiroir.js";
import { DIMENSIONEN } from "../../../lib/smart/dimensionen.js";
import { DROLE_LABEL, ansichtenVon } from "../../../lib/roles.js";
import { setSmartSchalterLeser } from "../schalter.js";
import { WELT, JETZT, QUELLEN } from "../../../__tests__/smart-mass/_welt.js";

const MOD = import.meta.glob("../bandSieben.js", { eager: true });
const m = () => Object.values(MOD)[0] || {};
const PROFILE = Object.keys(DROLE_LABEL);
const opt = (p, extra = {}) => ({ jetzt: JETZT, erlaubt: ansichtenVon(p), lektionen: QUELLEN.lektionen, quellen: QUELLEN, ...extra });
const band = (p, v, extra) => (m().bandSieben ? m().bandSieben(p, v, WELT, opt(p, extra)) : beifahrerFuer(p, v, WELT, opt(p, extra)));
const EIN = () => setSmartSchalterLeser(() => ({ "smart.band_sieben": "ein" }));
const AUS = () => setSmartSchalterLeser(() => ({}));

/** Toutes les phrases de toutes les vues de tous les profils. */
function allePhrasen() {
  const aus = [];
  for (const p of PROFILE) for (const v of ansichtenVon(p)) for (const s of band(p, v).saetze) aus.push({ p, v, s });
  return aus;
}

afterEach(() => setSmartSchalterLeser(null));

describe("SMART · CH1 — la bande à sept voix", () => {
  it("le calcul existe", () => {
    expect(typeof m().bandSieben, "src/modules/smart/bandSieben.js manque").toBe("function");
    expect(typeof m().bandSiebenZahl).toBe("function");
  });

  it("① EIN : chaque dimension parle au moins une fois, marquée de son nom", () => {
    EIN();
    const phr = allePhrasen();
    for (const d of DIMENSIONEN) {
      expect(phr.some((x) => x.s.dimension === d.id), `la dimension ${d.id} ne parle nulle part`).toBe(true);
    }
    for (const { s } of phr) expect(DIMENSIONEN.map((d) => d.id)).toContain(s.dimension);
  });

  it("② EIN : une phrase neuve porte Warum, une porte du profil, et se peint avec sa dimension", () => {
    EIN();
    const neu = allePhrasen().filter((x) => x.s.id.startsWith("band7|"));
    expect(neu.length).toBeGreaterThan(0);
    for (const { p, s } of neu) {
      expect(s.ursache, s.id).toBeTruthy();
      expect(ansichtenVon(p), s.id).toContain(s.aktion.view);
      expect(s.text, `« ${s.text} » porte un chiffre`).not.toMatch(/[0-9]/);
      expect(s.id.split("|")[1]).toBe(s.dimension);
    }
    const { p, v } = neu[0];
    const html = renderToStaticMarkup(createElement(JosanBand, { beifahrer: band(p, v), onGehZu: () => {}, onSpaeter: () => {} }));
    expect(html).toContain(`data-dimension="${neu[0].s.dimension}"`);
    expect(html).toContain('data-anker="josan-dimension"');
    expect(html).toContain('data-anker="josan-erledigen"');
    expect(html).toContain('data-anker="josan-spaeter"');
  });

  it("③ EIN : trois phrases au plus, le reste se compte", () => {
    EIN();
    for (const p of PROFILE) for (const v of ansichtenVon(p)) {
      const b = band(p, v);
      expect(b.saetze.length, `${p}/${v}`).toBeLessThanOrEqual(BEIFAHRER_MAX);
    }
    const viele = { ...QUELLEN, ketten: Array.from({ length: 5 }, (_, i) => ({ id: `k${i}`, stand: "laeuft" })) };
    const b = band("master", "projekte", { quellen: viele });
    expect(b.saetze).toHaveLength(BEIFAHRER_MAX);
    expect(b.weitere).toBeGreaterThan(0);
  });

  it("③ EIN : la bande se tait toujours sur la Lage et la file unique", () => {
    EIN();
    for (const p of PROFILE) for (const v of ["lage", "entscheidungen"]) {
      if (!ansichtenVon(p).includes(v)) continue;
      expect(band(p, v).saetze, `${p}/${v}`).toHaveLength(0);
    }
  });

  it("③ EIN : une source absente ou muette ne fait aucune phrase, une chaîne close non plus", () => {
    EIN();
    for (const q of [undefined, {}, { ketten: null, varianten: null, auftraege: null, vorschau: null }]) {
      for (const p of PROFILE) for (const v of ansichtenVon(p)) {
        expect(band(p, v, { quellen: q }).saetze.filter((s) => s.id.startsWith("band7|")), `${p}/${v}`).toHaveLength(0);
      }
    }
    const zu = { ketten: [{ id: "kz", stand: "erledigt" }, { id: "ka", stand: "abgebrochen" }] };
    expect(band("master", "projekte", { quellen: zu }).saetze.some((s) => s.dimension === "kette" && s.id.startsWith("band7|"))).toBe(false);
  });

  it("③ EIN : file non lue = bande non lue, rien n'est inventé", () => {
    EIN();
    const b = m().bandSieben("master", "projekte", null, opt("master"));
    expect(b.gelesen).toBe(false);
    expect(b.saetze).toHaveLength(0);
  });

  it.each(PROFILE)("④ AUS : la bande et la pastille de « %s » sont celles d'aujourd'hui", (p) => {
    AUS();
    for (const v of ansichtenVon(p)) {
      expect(m().bandSieben(p, v, WELT, opt(p)), v).toEqual(beifahrerFuer(p, v, WELT, opt(p)));
      expect(m().bandSiebenZahl(p, v, WELT, opt(p)), v).toEqual(josanZahlHier(p, v, WELT, opt(p)));
    }
  });

  it.each(PROFILE)("EIN : « %s » — la pastille compte la bande à sept voix", (p) => {
    EIN();
    for (const v of ansichtenVon(p)) {
      const z = m().bandSiebenZahl(p, v, WELT, opt(p));
      const b = m().bandSieben(p, v, WELT, opt(p));
      if (b.grund === "kompass_hier") continue;
      expect(z.zahl, v).toBe(b.saetze.length + (b.weitere || 0));
    }
  });
});
