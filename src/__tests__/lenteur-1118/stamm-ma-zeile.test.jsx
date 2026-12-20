// 18.11.2026 · LENTEUR (M3.lent) — Stammdaten › Mitarbeiter : les lignes loin de l'écran attendent (perf:stamm_ma_zeilen).
// Rendu serveur (pas de DOM dans ce banc) : on lit ce que le PREMIER rendu pose.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import StammMaZeile, { stammKartenModus, STAMM_KARTEN_MEDIA, STAMM_ZEILE_HOEHE } from "../../modules/stammdaten/StammMaZeile.jsx";
import { stammMaZeileSofort, _stammMaZeileVergessen, STAMM_MA_SOFORT, stammMaZeilenAn } from "../../modules/stammdaten/stammMaZeilenSchalter.js";

const LEUTE = Array.from({ length: 60 }, (_, i) => ({ id: "m" + i, name: "Person " + i }));
const Tafel = ({ an, karten = false, leute = LEUTE }) => (<table><tbody>{leute.map((m, i) => (
  <StammMaZeile key={m.id} rang={i} id={m.id} an={an} karten={karten}>{[<tr key={m.id} data-ma-id={m.id}><td><input defaultValue={m.name} /></td></tr>, null]}</StammMaZeile>))}</tbody></table>);
const zahl = (html, was) => html.split(was).length - 1;

let echtIO;
beforeEach(() => { _stammMaZeileVergessen(); echtIO = globalThis.IntersectionObserver; globalThis.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} }; });
afterEach(() => { globalThis.IntersectionObserver = echtIO; });

describe("lenteur-1118 · Stammdaten › Mitarbeiter, lignes paresseuses", () => {
  it("① sans carte : la clé est éteinte", () => { expect(stammMaZeilenAn()).toBe(false); });
  it("② éteinte : les 60 lignes et leurs 60 champs, aucun gabarit", () => {
    const h = renderToStaticMarkup(<Tafel an={false} />);
    expect(zahl(h, "data-ma-id=")).toBe(60); expect(zahl(h, "<input")).toBe(60); expect(zahl(h, "data-platzhalter")).toBe(0);
  });
  it("③ éteinte : le même HTML que le tableau sans l'enveloppe", () => {
    const ohne = renderToStaticMarkup(<table><tbody>{LEUTE.map((m) => [<tr key={m.id} data-ma-id={m.id}><td><input defaultValue={m.name} /></td></tr>, null])}</tbody></table>);
    expect(renderToStaticMarkup(<Tafel an={false} />)).toBe(ohne);
  });
  it("④ allumée : les premières posées, les autres en gabarit ; autant de <tr> qu'avant", () => {
    const h = renderToStaticMarkup(<Tafel an />);
    expect(zahl(h, "data-ma-id=")).toBe(STAMM_MA_SOFORT); expect(zahl(h, "<input")).toBe(STAMM_MA_SOFORT);
    expect(zahl(h, "data-platzhalter")).toBe(60 - STAMM_MA_SOFORT); expect(zahl(h, "<tr")).toBe(60);
    expect(h).toContain('data-ma-id="m' + (STAMM_MA_SOFORT - 1) + '"'); expect(h).not.toContain('data-ma-id="m' + STAMM_MA_SOFORT + '"');
  });
  it("⑤ allumée : le gabarit couvre les dix colonnes et ne se lit pas (aria-hidden)", () => {
    const h = renderToStaticMarkup(<Tafel an />);
    expect(h).toContain('colSpan="10"'); expect(h).toContain('aria-hidden="true"');
  });
  it("⑥ allumée : une fiche neuve annoncée se pose d'emblée, même en fin de liste — l'annonce sert une fois", () => {
    stammMaZeileSofort("neu");
    const leute = [...LEUTE, { id: "neu", name: "Neuer Mitarbeiter" }];
    expect(renderToStaticMarkup(<Tafel an leute={leute} />)).toContain('data-ma-id="neu"');
    expect(renderToStaticMarkup(<Tafel an leute={leute} />)).not.toContain('data-ma-id="neu"');
  });
  it("⑦ sans IntersectionObserver (vieux navigateur, bancs) : tout est posé", () => {
    globalThis.IntersectionObserver = undefined;
    expect(zahl(renderToStaticMarkup(<Tafel an />), "data-ma-id=")).toBe(60);
  });
  // 08.12.2026 · allumage : sous 620 px la ligne est une carte de ~914 px, un gabarit y faussait les sauts.
  it("⑧ allumée en mode carte (≤ 620 px) : les 60 lignes posées, même HTML que la clé éteinte", () => {
    const h = renderToStaticMarkup(<Tafel an karten />);
    expect(zahl(h, "data-ma-id=")).toBe(60); expect(zahl(h, "data-platzhalter")).toBe(0);
    expect(h).toBe(renderToStaticMarkup(<Tafel an={false} />));
  });
  it("⑨ allumée sur grand écran : le gabarit réserve la vraie hauteur d'une ligne (72 px)", () => {
    const h = renderToStaticMarkup(<Tafel an />);
    expect(STAMM_ZEILE_HOEHE).toBe(72); expect(h).toContain("height:72px"); expect(h).not.toContain("height:54px");
  });
  it("⑩ stammKartenModus suit matchMedia (faux sans matchMedia ou s'il jette)", () => {
    const echt = globalThis.matchMedia;
    try {
      const gefragt = [];
      globalThis.matchMedia = (q) => { gefragt.push(q); return { matches: true }; };
      expect(stammKartenModus()).toBe(true); expect(gefragt).toEqual([STAMM_KARTEN_MEDIA]);
      globalThis.matchMedia = () => ({ matches: false }); expect(stammKartenModus()).toBe(false);
      globalThis.matchMedia = () => { throw new Error("kaputt"); }; expect(stammKartenModus()).toBe(false);
      globalThis.matchMedia = undefined; expect(stammKartenModus()).toBe(false);
    } finally { globalThis.matchMedia = echt; }
  });
});
