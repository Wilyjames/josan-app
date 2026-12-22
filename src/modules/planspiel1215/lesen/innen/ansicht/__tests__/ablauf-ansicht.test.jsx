// PLANSPIEL-2 · 18.12 — banc de la vue de l'intérieur d'un Ablauf (AblaufAnsicht.jsx) : pas, semaine, suite ; paie = titre seul.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import { katalog1217Roh as d1Katalog } from "../../../katalogD1Schalter1222.js";
const K = d1Katalog();   // fix:planspiel_katalog_d1_1222 (C2-ROUGES p14) : le catalogue que la ville lit — clé absente = celui de la prod, à l'octet
import AblaufAnsicht, { ABLAUF_INNEN_SCHALTER } from "../AblaufAnsicht.jsx";
import InnenAnsicht, { ART_TEXT, WERT_TEXT } from "../InnenAnsicht.jsx";
import { lesenInnenAblauf, ablaufZiel } from "../../ablauf.js";
import { regelUi, regelPaie } from "../../../../__tests__/planspiel-1215-garde/_regeln.js";
import { quellen, HEUTE, PLAN } from "./_zentrale-demo.js";

const ALLE = Object.assign([], { includes: () => true });
const lies = (ziel, o = {}, q = quellen()) => lesenInnenAblauf(q, { profil: "chefin", heute: HEUTE, rechte: ALLE, ziel, ...o });
const html = (p) => renderToStaticMarkup(h(AblaufAnsicht, p));
function entfalten(el, out = []) {
  if (Array.isArray(el)) { for (const x of el) entfalten(x, out); return out; }
  if (!el || typeof el !== "object") return out;
  if (typeof el.type === "function") return entfalten(el.type(el.props), out);
  out.push(el);
  entfalten(el.props && el.props.children, out);
  return out;
}

describe("vue de l'intérieur d'un Ablauf", () => {
  it("clé AUS ; les pas, leur écran, leur porteur ; le curseur de la semaine", () => {
    expect(ABLAUF_INNEN_SCHALTER).toBe("planspiel:ablauf_innen_1218");
    const s = html({ innen: lies(PLAN), onKw: () => {} });
    expect(s).toMatch(/Schritt/);
    expect(s).toMatch(/Bildschirm/);
    expect(s).toMatch(/Wer/);
    expect(s).toMatch(/aria-label="Woche"/);
    expect(s).toMatch(/KW 50 · 2026/);
    expect(s).toMatch(/KW 51 · 2026/);
    expect(s).toMatch(/KW 52 · 2026/);
    expect(s).not.toMatch(/Diese Woche/);
    expect(html({ innen: lies(PLAN, { kw: "2026-W49" }), onKw: () => {} })).toMatch(/Diese Woche/);
  });
  it("les boutons appellent onKw et onAblauf", () => {
    const a = K.ablaeufe.find((x) => !x.paie && (x.weiter || []).length);
    const onKw = vi.fn(), onAblauf = vi.fn();
    const els = entfalten(h(AblaufAnsicht, { innen: lies(a.id), onKw, onAblauf }));
    const knoepfe = els.filter((e) => e.type === "button" && typeof e.props.onClick === "function");
    for (const b of knoepfe) b.props.onClick();
    expect(onKw).toHaveBeenCalledWith("2026-W50");
    expect(onKw).toHaveBeenCalledWith("2026-W52");
    expect(onAblauf).toHaveBeenCalledWith(a.weiter[0]);
  });
  it("paie : titre et « Lohn: manuell », ni pas, ni semaine ; refus et inconnu", () => {
    const lohn = K.ablaeufe.find((x) => x.paie);
    const s = html({ innen: lies(lohn.id) });
    expect(s).toMatch(/Lohn: manuell/);
    expect(s).not.toMatch(/aria-label="Woche"/);
    expect(s).not.toMatch(/Bildschirm/);
    expect(html({ innen: lies(PLAN, { rechte: null }) })).not.toMatch(/Bildschirm/);
    expect(html({ innen: lies("gibt.es.nicht") })).toMatch(/nicht im Katalog/);
  });
  it("chaque sorte et chaque champ des 700 a son libellé allemand", () => {
    const fehlt = new Set();
    for (const a of K.ablaeufe) for (const o of lies(a.id).objekte) {
      if (!ART_TEXT[o.art]) fehlt.add(`art ${o.art}`);
      for (const k of Object.keys(o.werte || {})) if (!WERT_TEXT[k]) fehlt.add(`wert ${k}`);
    }
    expect([...fehlt]).toEqual([]);
  });
  it("garde UI et paie", () => {
    const f = "src/modules/planspiel1215/lesen/innen/ansicht/AblaufAnsicht.jsx";
    const src = fs.readFileSync(f, "utf8");
    expect(regelUi(f, src)).toEqual([]);
    expect(regelPaie(f, src)).toEqual([]);
  });
});

// 19.12 (demande PLANSPIEL, montage ③) : chaque Ablauf s'ouvre aussi depuis la liste « Abläufe » d'un intérieur de domaine.
describe("liste « Abläufe » d'un intérieur de domaine → « Ablauf öffnen »", () => {
  const innen = { titel: "T", stand: {}, objekte: [], ablaeufe: [{ ablaufId: PLAN, name: "Mit Innen", laufend: 1 }, { ablaufId: "gibt_es_nicht", name: "Ohne Innen", laufend: 1 }] };
  it("ablaufZiel : « ablauf:<id 1217> » pour un Ablauf du catalogue, null sinon", () => {
    expect(ablaufZiel(PLAN)).toMatch(/^ablauf:/);
    expect(ablaufZiel("gibt_es_nicht")).toBeNull();
    expect(ablaufZiel(null)).toBeNull();
  });
  it("clé AN (ablaufZiel passé) : un bouton par Ablauf qui a un intérieur, il appelle onZiel(« ablauf:<id> »)", () => {
    const onZiel = vi.fn();
    const knoepfe = entfalten(InnenAnsicht({ innen, onZiel, ablaufZiel, anker: "ablaeufe" })).filter((e) => e.type === "button" && e.props["data-art"] === "ablauf");
    expect(knoepfe.length).toBe(1);
    expect(knoepfe[0].props["aria-label"]).toBe("Ablauf öffnen: Mit Innen");
    knoepfe[0].props.onClick();
    expect(onZiel).toHaveBeenCalledWith(ablaufZiel(PLAN));
  });
  it("clé AUS (pas d'ablaufZiel) ou pas d'onZiel : aucun bouton, rendu inchangé", () => {
    const ohne = renderToStaticMarkup(h(InnenAnsicht, { innen, onZiel: () => {} }));
    expect(ohne).not.toMatch(/Ablauf öffnen/);
    expect(renderToStaticMarkup(h(InnenAnsicht, { innen, ablaufZiel }))).not.toMatch(/Ablauf öffnen/);
    expect(ohne).toBe(renderToStaticMarkup(h(InnenAnsicht, { innen, onZiel: () => {}, ablaufZiel: null })));
  });
});
