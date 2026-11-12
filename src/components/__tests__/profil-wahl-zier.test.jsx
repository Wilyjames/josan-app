// ============================================================
//  06.11.2026 · Fenêtre DESIGN — « Profil wählen » (concept validé par
//  le propriétaire, maquettes 4). ① chaque rôle de la matrice a son icône au trait,
//  l'émoji reste le repli ; ② le dernier mot du titre en or, sans mot
//  nouveau ; ③ ProfilWahl porte le logo, les icônes, le titre, la feuille —
//  et RIEN N'EST ENLEVÉ (familles, Akte, Abmelden sur onHome, animation).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PwIcon, PwTitel } from "../ProfilWahlZier.jsx";
import { PW_ROLLEN_MIT_ZUG } from "../profilWahlStil.js";
import { DROLE_LABEL } from "../../lib/roles.js";

const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const PW = APP.slice(APP.indexOf("function ProfilWahl("), APP.indexOf("function DemoRolePicker"));

describe("① une icône au trait par rôle, l'émoji en repli", () => {
  it("tous les rôles de DROLE_LABEL et la fiche Akte ont un tracé", () => {
    for (const r of [...Object.keys(DROLE_LABEL), "akte"]) expect(PW_ROLLEN_MIT_ZUG, r).toContain(r);
  });
  it("un tracé : un <svg> muet, sans émoji ; un rôle inconnu : l'émoji", () => {
    const s = renderToStaticMarkup(h(PwIcon, { rolle: "lohn", ersatz: "💶" }));
    expect(s).toMatch(/^<svg class="pw-zug"[^>]*aria-hidden="true"/);
    expect(s).not.toContain("💶");
    expect(renderToStaticMarkup(h("span", null, h(PwIcon, { rolle: "neu", ersatz: "🧩" })))).toBe("<span>🧩</span>");
  });
});

describe("② le dernier mot en or, quelle que soit la langue", () => {
  const r = (s) => renderToStaticMarkup(h("h1", null, h(PwTitel, { satz: s })));
  it("Profil wählen → « wählen » en or", () => {
    expect(r("Profil wählen")).toBe('<h1>Profil <span class="pw-h1-gold">wählen</span></h1>');
  });
  it("une autre langue garde sa phrase entière ; un mot seul reste entier", () => {
    expect(r("Choisir le profil")).toBe('<h1>Choisir le <span class="pw-h1-gold">profil</span></h1>');
    expect(r("Profil")).toBe('<h1><span class="pw-h1-gold">Profil</span></h1>');
  });
});

describe("③ ProfilWahl porte le concept, et rien n'est enlevé", () => {
  it("logo or, feuille, titre, icônes au trait", () => {
    expect(PW).toContain("<style>{PW_STIL}</style>");
    expect(PW).toMatch(/<div className="pw-kopf"><LinienLogo farbe="gold"[^>]*className="pw-logo"/);
    expect(PW).toContain('<PwTitel satz={tt("Profil wählen")}/>');
    expect(PW).toContain('<PwIcon rolle={d} ersatz={DROLE_IC[d]||"👤"}/>');
    expect(PW).toContain('<PwIcon rolle="akte" ersatz="👷"/>');
  });
  it("rien d'enlevé", () => {
    for (const s of ['<span className="pw-marke">Josan Cockpit</span>', 'tt("Wähle dein Profil, um fortzufahren.")',
      "pwGruppiere(droleList||[])", 'className="pw-fam-h"', 'animationDelay:((n++)*42)+"ms"',
      'data-anker="pw-eigene-akte"', 'data-anker="pw-eigene-akte-tile"', "{DROLE_DESC[d]&&",
      'className="pw-out" onClick={onHome}>{I.logout}<span>{tt("Abmelden")}</span>', '<div className="pw-bg1"/><div className="pw-bg2"/>']) {
      expect(PW, s).toContain(s);
    }
  });
});
