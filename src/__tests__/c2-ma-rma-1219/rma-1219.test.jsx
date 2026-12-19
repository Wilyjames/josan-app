// R-MA1 / R-MA3 (V2-MZ, ordre COORD 19.12, verdict MA de TERRAIN klick-ma.mjs @261f3c9d98).
//  R-MA1 — clé ma:sicht_nur_ich_1219 : une semaine dont les cases au nom du MA n'ont pas de maId n'est pas attribuable → l'écran Heute
//          (WocheKarte) dit « nicht gelesen », jamais « 0 Schichten » ni « frei » ; Josan « Mit wem arbeite ich… » : « nicht gelesen »,
//          jamais « keine Schicht ».
//  R-MA3 — clé fix:assistent_ma_abwesend_1219 : le MA qui demande « Wer fehlt diese Woche und warum? » reçoit « nicht freigegeben »
//          (une réponse, pas le silence) ; aucun nom, aucun motif.
//  AUS (clés absentes / "aus") : chaque sortie = gold.json, relevé sur le code d'AVANT le correctif, à l'octet.
//  Monde inventé (aucune personne réelle). Aucun fichier de paie n'est ouvert par ce banc.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { wocheMoSo } from "../../modules/maHeute/logic.js";
import { WocheKarte } from "../../modules/ma-design/MaHeute.jsx";
import { wissenStellen } from "../../lib/assistent/wissen/stellen.js";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const GOLD = path.join(HIER, "gold.json");
const JOSAN = { "josan:wissen_voll_1213": "an", "josan:wissen_kette_1213": "an", "josan:katalog_ziel_1214": "an" };
afterAll(() => schalterLeserSetzen(null));
const karte = (k) => schalterLeserSetzen(() => ({ ...JOSAN, ...k }));
const AN = { "ma:sicht_nur_ich_1219": "an", "fix:assistent_ma_abwesend_1219": "an" };

const SELBST = { id: "ma-selbst-11", name: "Anna Selbst" }, FREMD = { id: "ma-fremd-77", name: "Bruno Fremd" };
const leer7 = () => Array.from({ length: 7 }, () => ({}));
// une semaine KW 51 (lundi 14.12.2026) : Nordring jeudi + vendredi ; la case du MA porte (ou non) son maId
const woche = (mitId) => {
  const kasten = (titel, tage, wer) => { const days = leer7(), titles = Array(7).fill("");
    for (const t of tage) { days[t] = { uhrzeit: "06:00-14:00" }; titles[t] = titel; }
    return { titles, days, pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (tage.includes(i) ? { funktion: "SIPO", gemeldet: wer.name, ...(mitId ? { maId: wer.id } : {}) } : {})) }] }; };
  return { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [kasten("BS-014 · Nordring", [3, 4], SELBST), kasten("BS-021 · Süd", [2], FREMD)] };
};
const DATA = (mitId) => ({ weeks: [woche(mitId)], stammdaten: { mitarbeiter: [SELBST, FREMD] } });
const JETZT = new Date("2026-12-16T10:00:00Z");
const MA = { drole: null, person: { name: SELBST.name, maId: SELBST.id } };
const WELT = (mitId) => ({ jetzt: "2026-12-16T10:00:00", data: DATA(mitId), maWochen: DATA(mitId).weeks, antraege: [
  { id: "a1", typ: "krank", status: "genehmigt", mitarbeiterId: FREMD.id, name: FREMD.name, grund: "Krankheit", von: "2026-12-16", bis: "2026-12-18" }] });
const lesbar = (r) => !r ? "" : [r.refus && `REFUS:${r.refus.text}`, r.antwort && r.antwort.kopf, ...((r.antwort && r.antwort.zeilen) || []).map((z) => z && z.text), r.antwort && r.antwort.grenze].filter(Boolean).join("\n");
const FRAGEN = ["Mit wem arbeite ich diese Woche?", "Wann ist meine nächste Schicht?", "Wer fehlt diese Woche und warum?", "Wer ist heute krank?"];

function alles() {
  const out = {};
  for (const mitId of [false, true]) {
    const tage = wocheMoSo(DATA(mitId), SELBST.name, JETZT, SELBST.id);
    out[`wocheMoSo · ${mitId ? "mit" : "ohne"} maId`] = JSON.stringify(tage);
    out[`WocheKarte · ${mitId ? "mit" : "ohne"} maId`] = renderToStaticMarkup(h(WocheKarte, { tage, kw: "KW 51" }));
    for (const f of FRAGEN) out[`Josan MA · ${mitId ? "mit" : "ohne"} maId · ${f}`] = lesbar(wissenStellen(f, MA, WELT(mitId)));
  }
  for (const f of FRAGEN.slice(2)) out[`Josan chefin · ${f}`] = lesbar(wissenStellen(f, { drole: "chefin", person: { name: "Gabi Chef" } }, WELT(true)));
  return out;
}
if (process.env.RMA_GOLD === "schreiben") { karte({}); fs.writeFileSync(GOLD, JSON.stringify(alles(), null, 1) + "\n"); }

describe("AUS : les sorties d'avant, à l'octet", () => {
  const gold = JSON.parse(fs.readFileSync(GOLD, "utf8"));
  for (const [name, k] of [["absentes", {}], ['"aus"', { "ma:sicht_nur_ich_1219": "aus", "fix:assistent_ma_abwesend_1219": "aus" }], ["seulement abwesend AN", { "fix:assistent_ma_abwesend_1219": "an" }]]) {
    it(`clés ${name} : écran Heute et Josan = gold.json`, () => {
      karte(k); const ist = alles();
      if (name === "seulement abwesend AN") { for (const key of Object.keys(gold)) if (!/fehlt|krank/.test(key)) expect(ist[key], key).toBe(gold[key]); }
      else expect(ist).toEqual(gold);
    });
  }
});

describe("R-MA1 · ma:sicht_nur_ich_1219 AN : une semaine non attribuable dit « nicht gelesen »", () => {
  it("cases sans maId : chaque jour porte ohneId, WocheKarte « nicht gelesen », ni « 0 Schichten » ni « frei »", () => {
    karte(AN);
    const tage = wocheMoSo(DATA(false), SELBST.name, JETZT, SELBST.id);
    expect(tage.every((t) => t.ohneId === true)).toBe(true);
    const html = renderToStaticMarkup(h(WocheKarte, { tage, kw: "KW 51" }));
    expect(html).toContain("nicht gelesen");
    expect(html).not.toMatch(/0 Schichten|>frei</);
  });
  it("cases AVEC son maId : la semaine est lue (2 Schichten), aucun ohneId", () => {
    karte(AN);
    const tage = wocheMoSo(DATA(true), SELBST.name, JETZT, SELBST.id);
    expect(tage.some((t) => "ohneId" in t)).toBe(false);
    expect(renderToStaticMarkup(h(WocheKarte, { tage, kw: "KW 51" }))).toMatch(/KW 51 · <!-- -->2<!-- --> <!-- -->Schichten|KW 51 · 2 Schichten/);
  });
  it("compte sans maId : rien n'est attribuable → « nicht gelesen »", () => {
    karte(AN);
    const tage = wocheMoSo(DATA(true), SELBST.name, JETZT, "");
    expect(renderToStaticMarkup(h(WocheKarte, { tage, kw: "KW 51" }))).toContain("nicht gelesen");
  });
  it("Josan « Mit wem arbeite ich diese Woche? » : « nicht gelesen », jamais « keine Schicht »", () => {
    karte(AN);
    for (const f of FRAGEN.slice(0, 2)) {
      const t = lesbar(wissenStellen(f, MA, WELT(false)));
      expect(t, f).toContain("nicht gelesen");
      expect(t, f).not.toMatch(/keine (weitere )?Schicht/);
    }
  });
});

describe("R-MA3 · fix:assistent_ma_abwesend_1219 AN : le MA reçoit « nicht freigegeben »", () => {
  it("« Wer fehlt diese Woche und warum? » et « Wer ist heute krank? » : une réponse, aucun nom, aucun motif", () => {
    karte(AN);
    for (const f of FRAGEN.slice(2)) {
      const r = wissenStellen(f, MA, WELT(true));
      expect(r.refus, f).toBeNull();
      expect(r.antwort.kopf, f).toBe("Abwesenheiten anderer: nicht freigegeben.");
      expect(lesbar(r), f).not.toMatch(/Bruno|Fremd|Krank|krank\b|Urlaub/);
    }
  });
  it("le bureau garde sa réponse (chefin, même clé AN : aucun « nicht freigegeben »)", () => {
    karte(AN);
    for (const f of FRAGEN.slice(2)) expect(lesbar(wissenStellen(f, { drole: "chefin", person: { name: "Gabi Chef" } }, WELT(true))), f).not.toContain("nicht freigegeben");
  });
});
