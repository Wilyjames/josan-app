// ============================================================
//  06.11.2026 · Fenêtre DESIGN (maquettes validées par le propriétaire,
//  docs/DESIGN/logo-accueil/) — LE LOGO AU TRAIT, ET RIEN D'ENLEVÉ.
//   ① LinienLogo rend un SVG en ligne : aucune <img>, aucune URL, donc
//     aucune requête de plus au démarrage ; blanc, blanc-or et or ;
//   ② la barre verticale, le portail Mitarbeiter, l'écran de chargement
//     (React et #boot0) et la porte d'accueil portent le trait, plus la
//     pastille blanche ni le PNG doré ;
//   ③ RIEN N'EST ENLEVÉ (consigne de le propriétaire) : crédit « Entwickelt von »,
//     Impressum, Datenschutz, App installieren, NetzBand, hinweis, œil,
//     « Passwort vergessen? », vidéo, LogoChip, JOSAN/COCKPIT du voile.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LinienLogo from "../LinienLogo.jsx";

const W = process.cwd();
const lies = (p) => fs.readFileSync(path.resolve(W, p), "utf8");
const APP = lies("src/legacy/App.jsx");
const GATE = lies("src/AuthGate.jsx");
const INDEX = lies("index.html");

describe("① LinienLogo : un trait en ligne, sans requête", () => {
  for (const farbe of ["weiss", "weissgold", "gold"]) {
    it(`${farbe} : un <svg> nommé, sans <img> ni URL externe`, () => {
      const html = renderToStaticMarkup(h(LinienLogo, { farbe, breite: 136 }));
      expect(html).toMatch(/^<span[^>]*class="linien-logo[^"]*"/);
      expect(html).toContain("<svg");
      expect(html).toContain('aria-label="Josan-Bahnbetrieb"');
      expect(html).not.toContain("<img");
      expect(html).not.toMatch(/(?:href|src)=|url\((?!#)/);
      expect(html).toContain('width="136"');
    });
  }
  it("or : dégradé doré ; blanc-or : trois traits dorés sur le blanc", () => {
    expect(renderToStaticMarkup(h(LinienLogo, { farbe: "gold" }))).toContain("#D9B36A");
    const wg = renderToStaticMarkup(h(LinienLogo, { farbe: "weissgold" }));
    expect(wg, "06.11.2026, le propriétaire : la barre, moins éclatante, plus dorée").toContain("#CDB585");
    expect(wg).not.toContain('stop-color="#fff"');
    expect((wg.match(/stroke="url\(#[^)]*-g\)"/g) || []).length).toBe(3);
    // le dégradé or référencé existe vraiment (mutant M2 : la définition retirée)
    const ref = /stroke="url\(#([^)]*-g)\)"/.exec(wg)[1];
    expect(wg).toContain(`<linearGradient id="${ref}"`);
    expect(wg).toContain("#D9B36A");
  });
  it("mini : quatre traits seulement ; mitSchrift : JOSAN COCKPIT", () => {
    const mini = renderToStaticMarkup(h(LinienLogo, { farbe: "weissgold", mini: true }));
    expect((mini.match(/<path /g) || []).length).toBe(4);
    const s = renderToStaticMarkup(h(LinienLogo, { farbe: "weissgold", mitSchrift: true }));
    expect(s).toContain("<b>JOSAN</b><i>COCKPIT</i>");
  });
  it("animiert : le tracé se dessine, et se tait sous prefers-reduced-motion", () => {
    const a = renderToStaticMarkup(h(LinienLogo, { farbe: "gold", animiert: true }));
    expect(a).toContain("linien-zeichnen");
    expect(a).toContain('pathLength="1"');
    expect(a).toContain("prefers-reduced-motion");
  });
});

describe("② le trait remplace la pastille et le PNG doré", () => {
  it("barre verticale : LinienLogo blanc-or avec JOSAN COCKPIT ; mahead : mini", () => {
    expect(APP).toMatch(/<div className="side-brand"><LinienLogo farbe="weissgold"[^>]*mitSchrift/);
    expect(APP).toMatch(/<div className="mahead-l"><LinienLogo farbe="weissgold" mini/);
  });
  it("écran de chargement React : LinienLogo or, plus /logo.png", () => {
    expect(APP).toMatch(/<LinienLogo farbe="gold"[^>]*className="boot-logo"/);
    expect(APP).not.toContain('<img className="boot-logo"');
  });
  it("voile #boot0 : un <svg class=\"b0logo\">, plus d'<img>", () => {
    expect(INDEX).toMatch(/<svg class="b0logo"/);
    expect(INDEX).not.toContain('<img class="b0logo"');
  });
  it("porte d'accueil : LinienLogo or, plus LOGO_GOLD", () => {
    expect(GATE).not.toContain("LOGO_GOLD");
    expect(GATE).toMatch(/<LinienLogo farbe="gold"[^>]*animiert/);
  });
});

describe("③ rien n'est enlevé autour", () => {
  it("porte : crédit, trois liens, NetzBand, hinweis, œil, vergessen, vidéo", () => {
    for (const s of ['className="jg-desktop-credit"', "Entwickelt von", "Romuald le propriétaire",
      'href="/impressum"', 'href="/datenschutz"', 'href="/download/"', 'tt("App installieren")',
      "<NetzBand />", 'className="jg-hinweis"', 'tt("Anmeldung mit E-Mail und Passwort.")',
      'className="jg-eye"', 'tt("Passwort vergessen?")', '<ZugVideo aus={busy} className="jg-video" />',
      'tt("Willkommen zurück.")', 'tt("Planung · Sicherheit · Team — alles im Blick.")']) {
      expect(GATE, s).toContain(s);
    }
    expect(GATE.indexOf('className="jg-desktop-credit"'), "le crédit suit la carte de connexion")
      .toBeGreaterThan(GATE.indexOf("<form onSubmit={login}"));
  });
  it("aucun mot nouveau sur la porte (maquette : mots abandonnés)", () => {
    expect(GATE).not.toContain("EINSATZPLANUNG");
    expect(GATE).not.toContain("RUND UM DIE BAHN");
  });
  it("app : LogoChip, side-close, BootWache, PlanSpeicherWartet, JOSAN/COCKPIT", () => {
    for (const s of ["function LogoChip", 'className="side-close no-print"', "<BootWache/>",
      "<PlanSpeicherWartet/>", '<div className="boot-mark"><b>JOSAN</b><i>COCKPIT</i></div>']) {
      expect(APP, s).toContain(s);
    }
    expect(INDEX).toContain('<div class="b0mark"><b>JOSAN</b><i>COCKPIT</i></div>');
    expect(INDEX).toContain('<div class="b0sub">wird geladen</div>');
  });
});
