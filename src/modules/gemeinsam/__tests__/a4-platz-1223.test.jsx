// A4 · 23.12.2026 — ressourcen:platz_1223 : au téléphone une chose = une ligne, l'explication fermée ; AUS ou au bureau : pas un nœud de plus.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
const S = vi.hoisted(() => ({ an: true }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => k === "ressourcen:platz_1223" && S.an }));
import { Erklaerung, Kurz, Spalten } from "../Platz1223.jsx";
import { platzAn } from "../platz1223.js";

const breite = (schmal) => vi.stubGlobal("window", { matchMedia: () => ({ matches: schmal }) });
afterEach(() => { vi.unstubAllGlobals(); S.an = true; });
const karte = h("p", null, "Karte"), html = () => r(h(Kurz, { was: "XX-UE 1 · Anna Übung", wert: "TÜV abgelaufen", ton: "rot" }, karte)), hinweis = () => r(h(Erklaerung, null, karte));

describe("ressourcen:platz_1223", () => {
  it("AN, téléphone : la ligne dit quoi et le plus grave ; la carte entière reste dans la page, fermée", () => {
    breite(true); expect(platzAn()).toBe(true);
    expect(html()).toMatch(/^<details class="pz" data-ton="rot"[^>]*><summary><b>XX-UE 1 · Anna Übung<\/b><span>TÜV abgelaufen<\/span><\/summary>.*<p>Karte<\/p>/); expect(html()).not.toMatch(/<details[^>]* open/);
    expect(hinweis()).toMatch(/data-unten="true".*So funktioniert es.*<p>Karte<\/p>/);
  });
  it("AUS, ou au bureau, ou sans matchMedia : les enfants tels quels", () => {
    breite(false); expect([html(), hinweis()]).toEqual(["<p>Karte</p>", "<p>Karte</p>"]);
    breite(true); S.an = false; expect([html(), hinweis()]).toEqual(["<p>Karte</p>", "<p>Karte</p>"]);
    S.an = true; vi.stubGlobal("window", {}); expect(html()).toBe("<p>Karte</p>");
  });
  it("Spalten : une table en fiches au téléphone, la table telle quelle sinon", () => {
    const tab = h("table", null, h("tbody", null, h("tr", null, h("td", null, "10")))), s = () => r(h(Spalten, null, tab)), nackt = r(tab);
    breite(true); expect(s()).toBe(`<div class="pz-spalten">${nackt}</div>`); breite(false); expect(s()).toBe(nackt); breite(true); S.an = false; expect(s()).toBe(nackt);
  });
});
