// QUELLEN · 19.12.2026 — banc de fix:planspiel_null_1218 : « nicht gelesen » au lieu de 0 dans les intérieurs du Planspiel.
// ① AUS : chaque fonction rend null et chaque appel dans les vues est « f(…) || ancien » / « f(…) ? nouveau : ancien » → l'ancien
//    rendu, à l'octet ; ② AN, intérieur SANS source (18 domaines, chefin) : plus aucun 0 affiché, « nicht gelesen » à la place ;
// ③ AN, listes LUES et vides : 0 et « niemand » restent ; ④ le Wochenplan. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { objekteNichtGelesen, signaleNichtGelesen, sperrenNichtGelesen, FIX_PLANSPIEL_NULL_SCHALTER } from "../fixPlanspielNull1218.js";
import { innenLesen, INNEN_MODULE } from "../../modules/planspiel1215/host/innen.js";
import { ansichtFuer } from "../../modules/planspiel1215/host/innenAnsichten.js";
import InnenAnsicht from "../../modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx";
import { WochenplanGitter } from "../../modules/planspiel1215/lesen/innen/ansicht/wochenplan.jsx";

const ANSICHT = path.resolve(__dirname, "../../modules/planspiel1215/lesen/innen/ansicht");
const text = (html) => html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
// les Gesten viennent du catalogue compilé (zuordnung), pas d'une source lue : « 0 Gesten » y est vrai
const nullen = (t) => [...t.replace(/\b0 Gesten\b|\bGesten 0\b/g, "").matchAll(/(?:^|[^\d,.:/-])0(?![\d,.:])/g)].length;
const setzen = (fixAn) => schalterLeserSetzen(() => ({ ...(fixAn ? { [FIX_PLANSPIEL_NULL_SCHALTER]: "an" } : {}) }));
afterEach(() => schalterLeserSetzen(null));
const alleInnen = (k) => k !== "planspiel:innen_quellen_1218";

async function innenText(d) {
  const r = await innenLesen({ domaene: d }, { profil: "chefin", heute: "2026-12-16", an: alleInnen, quellen: {} });
  if (!r || r.art !== "innen") return null;
  const A = await ansichtFuer(d);
  return text(renderToStaticMarkup(h(A, { innen: r.modell, pfad: [], onZiel() {}, onZurueck() {}, thema: "hell", aktionen: null })));
}

describe("fix:planspiel_null_1218", () => {
  it("① AUS : les fonctions rendent null ; chaque appel dans les vues garde l'ancien rendu en repli", () => {
    setzen(false);
    const I = { nichtGelesen: [{ id: "antraege" }], stand: { quellen: { sperren: "nicht gelesen" } } };
    expect(objekteNichtGelesen(I, [])).toBeNull();
    expect(signaleNichtGelesen(I, [])).toBeNull();
    expect(sperrenNichtGelesen(I)).toBeNull();
    const quelle = fs.readFileSync(path.join(ANSICHT, "InnenAnsicht.jsx"), "utf8") + fs.readFileSync(path.join(ANSICHT, "wochenplan.jsx"), "utf8");
    const aufrufe = [...quelle.matchAll(/(objekteNichtGelesen|signaleNichtGelesen|sperrenNichtGelesen|laufendNichtGelesen)\([^)]*\)( \|\| | \? )/g)];
    const alle = [...quelle.matchAll(/(objekteNichtGelesen|signaleNichtGelesen|sperrenNichtGelesen|laufendNichtGelesen)\(/g)].length;
    expect(aufrufe.length).toBe(alle);
    expect(alle).toBe(10);
  });

  it("② AN, intérieurs sans source : plus aucun 0 affiché ; « nicht gelesen » à la place", async () => {
    let geprueft = 0;
    for (const d of Object.keys(INNEN_MODULE)) {
      setzen(false); const vorher = await innenText(d);
      setzen(true); const nachher = await innenText(d);
      if (vorher == null) continue;
      geprueft++;
      expect(nullen(nachher), `${d} : ${nachher.slice(0, 300)}`).toBe(0);
      if (nullen(vorher) > 0) expect(nachher).toMatch(/nicht gelesen/);
    }
    expect(geprueft).toBeGreaterThanOrEqual(15);
  }, 120000);

  it("③ AN, listes LUES et vides : 0 reste", () => {
    setzen(true);
    const I = { domaene: "x", titel: "X", stand: { heute: "2026-12-16", kw: "2026-W51", quellen: { antraege: "gelesen", signale: "gelesen" } }, objekte: [], links: [], ablaeufe: [], signale: [], gesten: [], nichtGelesen: [] };
    const t = text(renderToStaticMarkup(h(InnenAnsicht, { innen: I, pfad: [] })));
    expect(t).toMatch(/0 Objekte/);
    expect(t).toMatch(/0 Signale/);
    expect(t).not.toMatch(/nicht gelesen/);
    expect(objekteNichtGelesen(I, [{ art: "a" }])).toBeNull();
    expect(signaleNichtGelesen({ stand: { quellen: { meldungen: "gelesen" } } }, [])).toBeNull();
  });

  it("④ Wochenplan : « niemand gesperrt » seulement si sperren est lu", () => {
    const innen = (q) => ({ stand: { heute: "2026-12-16", kw: "2026-W51", quellen: q }, objekte: [], namen: true });
    setzen(true);
    expect(text(renderToStaticMarkup(h(WochenplanGitter, { innen: innen({ sperren: "nicht gelesen", weeks: "gelesen" }) })))).toMatch(/Sperren: nicht gelesen/);
    expect(text(renderToStaticMarkup(h(WochenplanGitter, { innen: innen({ sperren: "gelesen", weeks: "gelesen" }) })))).toMatch(/niemand gesperrt/);
    setzen(false);
    expect(text(renderToStaticMarkup(h(WochenplanGitter, { innen: innen({ sperren: "nicht gelesen", weeks: "gelesen" }) })))).toMatch(/niemand gesperrt/);
  });
});
