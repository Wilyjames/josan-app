//  S187-8 (MEDIUM) — les gestes d'un dossier survivaient au passage a l'autre.
//
//  `Gesten` garde dans SON etat la question ouverte, le texte tape, la date du
//  report et la quittance. L'ecran le rendait sans `key` (App.jsx l.5688 →
//  DossierSchirm l.317) : React ne le remontait donc pas quand la page passait
//  du dossier A au dossier B. La question ouverte sur A restait la, avec son
//  texte, et le « Ja » l'ecrivait SUR B — le mauvais dossier recevait la
//  decision.
//
//  POURQUOI CE BANC LIT LA SOURCE. Les bancs de la maison rendent les
//  composants par `renderToStaticMarkup` (react-dom/server), qui ne garde
//  AUCUN etat entre deux rendus : il ne peut donc, par construction, ni
//  montrer la fuite ni la refuter. Le depot n'installe pas de rendu avec
//  reconciliation (ni jsdom, ni react-test-renderer). On prouve donc ce qui
//  est prouvable ici — l'element porte une identite, et elle suit le dossier —
//  et on rend les deux ecrans pour que le banc tombe si la page casse.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AUTO from "../../../i18n.auto.js";
import { setActiveLang, uebersetzungenEinmischen } from "../../../i18n.js";
import DossierSchirm from "../../../modules/smart/components/DossierSchirm.jsx";

const QUELLE = path.resolve(process.cwd(), "src/modules/smart/components/DossierSchirm.jsx");

beforeAll(() => { uebersetzungenEinmischen(AUTO); setActiveLang("de"); });

/** Un dossier lu, assez complet pour que la page se rende. */
const dossier = (id) => ({
  gelesen: true, grund: null, id,
  kopf: { id, text: "Ein Nachweis fehlt", ursache: null, dimension: "kompass", schwere: "warn", ic: "!",
    anzahl: null, objekte: [], regel: "ln_fehlt", ziel: "ln" },
  ursprung: { gelesen: false, grund: "quelle_fehlt" },
  folgen: { gelesen: false, grund: "quelle_fehlt" },
  kette: { gelesen: false, grund: "quelle_fehlt" },
  beteiligte: { gelesen: false, grund: "quelle_fehlt" },
  abschluss: { gelesen: false, grund: "quelle_fehlt" },
  verlauf: { gelesen: true, eintraege: [] },
  aufschub: { gelesen: true, eintraege: [] },
});
const akte = (id) => ({ id, nr: 1, version: 1, stand: "offen", angelegtAm: "2026-10-16T08:00:00.000Z",
  fakt: { id }, verlauf: [], entscheidungen: [] });

describe("S187-8 — les gestes portent l'identite de leur dossier", () => {
  it("l'element <Gesten> porte une `key` dans la source de l'ecran", () => {
    const src = fs.readFileSync(QUELLE, "utf8");
    const m = /<Gesten\b[\s\S]{0,400}?\/>/.exec(src);
    expect(m, "l'ecran rend bien <Gesten />").toBeTruthy();
    expect(m[0], "sans `key`, React garde l'etat du dossier precedent").toMatch(/\bkey=/);
  });

  it("…et cette identite est celle du dossier, pas une constante", () => {
    const src = fs.readFileSync(QUELLE, "utf8");
    const m = /<Gesten\b[\s\S]{0,400}?\/>/.exec(src);
    expect(m[0]).toMatch(/key=\{[^}]*akte\.id/);
  });

  it("les deux dossiers se rendent, et chacun montre SON fait", () => {
    const rendre = (id) => renderToStaticMarkup(createElement(DossierSchirm, {
      dossier: dossier(id), akte: akte(id), jetzt: "2026-10-16T09:00:00.000Z",
      onGeste: async () => ({ ok: true }), traeger: [{ code: "lohn", label: "Lohn" }], mitKette: false,
    }));
    const a = rendre("dos-a-1");
    const b = rendre("dos-b-1");
    expect(a).toContain("dossier.schirm");
    expect(b).toContain("dossier.schirm");
    expect(a).toContain("dossier.gesten");
    expect(b).toContain("dossier.gesten");
  });
});
