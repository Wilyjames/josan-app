// V2-MZ · A53 (CORRECTIONS-AUDIT l. 59 ; audit final V2 §04-05) — clé fix:v2_a53_rueckweg_1219 (AUS = octet).
//  ① « LN : transporter objet, version, cas, ÉCHÉANCE et RETOUR ATTENDU » : le lien du cas (warum/modell.js fallLink) porte,
//     sous la clé, l'échéance et le résultat attendu de la tâche (v2fall:2) ; le module d'arrivée les montre.
//  ② « Tuile → dossier + période + retour, prouvé ensemble » : par l'hôte hors épingle de la vue personnelle (Mein Zwilling,
//     mz/host.jsx → bouton du cas → mz/modulWeg.js) — un seul parcours prouve les trois.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_WARUM } from "../../warum/schalter.js";
import { V2_ECRAN_MZ } from "../schalter.js";
import { V2_AUDIT_104 } from "../../../audit104/schalter.js";
import { V2_A53_SCHALTER } from "../../../a53/schalter.js";
import { _kachelLeeren } from "../../warum/kachelWeg.js";
import { fallLink, fallLinkLesen } from "../../warum/modell.js";
import { fallAusSuche } from "../../warum/adresse.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "../modell.js";
import { modulWeg } from "../modulWeg.js";
import { fallOrt, fristZeile } from "../fallOrt.js";
import FallNacht from "../../../../unterkunft/components/FallNacht.jsx";
import FallEinheiten from "../../../../material/components/FallEinheiten.jsx";

const karte = (k) => schalterLeserSetzen(() => k);
const alt = globalThis.window;
afterEach(() => { schalterLeserSetzen(null); _kachelLeeren(); if (alt === undefined) delete globalThis.window; else globalThis.window = alt; });
const AN = () => true;
const VOR = { [V2_ECRAN_MZ]: "an", [V2_WARUM]: "an", [V2_AUDIT_104]: "an" };
const MIT = { ...VOR, [V2_A53_SCHALTER]: "an" };

function fenster(start = "/mein_zwilling") {
  const hoerer = new Map(); const knopf = { getAttribute: (k) => (k === "title" ? "Im Modul öffnen: Unterkunft · x" : k === "data-geste" ? "v2-mz-modul" : null), focus() { f._fokus = (f._fokus || 0) + 1; } };
  const f = {
    location: { pathname: "", search: "" }, scrollY: 0, _verlauf: [],
    history: { state: null, pushState(_s, _t, url) { f._verlauf.push(`${f.location.pathname}${f.location.search}`); f._setze(url); }, replaceState(_s, _t, url) { f._setze(url); } },
    addEventListener(t, fn) { if (!hoerer.has(t)) hoerer.set(t, new Set()); hoerer.get(t).add(fn); },
    removeEventListener(t, fn) { if (hoerer.has(t)) hoerer.get(t).delete(fn); },
    dispatchEvent() { return true; }, PopStateEvent: class { constructor(type) { this.type = type; } },
    requestAnimationFrame: (fn) => fn(), scrollTo() {},
    document: { activeElement: knopf, querySelector: () => null, querySelectorAll: () => [knopf] },
    _setze(url) { const [p, q = ""] = String(url).split("?"); f.location.pathname = p; f.location.search = q ? `?${q}` : ""; },
    _zurueck() { f._setze(f._verlauf.pop()); for (const fn of [...(hoerer.get("popstate") || [])]) fn({}); },
  };
  f._setze(start);
  return f;
}
const aufgaben = () => { const m = mzModell({ profile: ["unterkunft", "material", "einsatzleiter"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14" }); return [...m.prioritaer, ...m.weitere]; };
const mitVerb = (verb) => aufgaben().find((a) => a.verb === verb);

describe("① le lien du cas porte l'échéance et le retour attendu", () => {
  it("AUS : le lien d'hier, à l'octet (v2fall:1), pour chaque tâche", () => {
    karte(VOR);
    for (const a of aufgaben()) if (a.fallLink) expect(a.fallLink.startsWith("v2fall:1|")).toBe(true);
    const v = kopieVerdikte()[0];
    expect(fallLink(v, null)).toBe(fallLink(v));
    expect(fallLinkLesen(fallLink(v))).not.toHaveProperty("ergebnis");
  });
  it("AN : v2fall:2 — même cas (id, Baustelle, Schicht) + échéance (minute) + retour attendu (le résultat de la tâche)", () => {
    karte(MIT);
    const a = mitVerb("Bett prüfen");
    expect(a.fallLink.startsWith("v2fall:2|")).toBe(true);
    const l = fallLinkLesen(a.fallLink);
    expect(l).toMatchObject({ id: a.verdiktId, baustelle: a.baustelle, frist: a.frist, ergebnis: a.ergebnis });
    expect(l.ergebnis).not.toBe("");
  });
  it("lecteur : v2fall:2 sans échéance → frist null ; préfixe inconnu → null", () => {
    expect(fallLinkLesen("v2fall:2|v2-x|h|bereit||B|Mo||Bett bestätigt")).toMatchObject({ id: "v2-x", frist: null, ergebnis: "Bett bestätigt" });
    expect(fallLinkLesen("v2fall:3|v2-x")).toBe(null);
  });
  it("le module montre « Frist bis … · Erwartet: … » (AN) ; rien de plus avec un lien d'hier", () => {
    karte(MIT);
    const a = mitVerb("Bett prüfen");
    const s = `?v2fall=${encodeURIComponent(a.fallLink)}&v2tag=${a.datum}`;
    const o = fallOrt(s, AN);
    expect(fristZeile(o)).toMatch(/^Frist bis \w\w \d\d\.\d\d\. \d\d:\d\d Uhr · Erwartet: /);
    expect(fristZeile(o)).toContain(a.ergebnis);
    globalThis.window = { location: { search: s } };
    expect(r(h(FallNacht, { unterkuenfte: [], geladen: true }))).toContain("Erwartet:");
    karte(VOR);
    const alt1 = "?v2fall=" + encodeURIComponent("v2fall:1|v2-x|h|zu_bestaetigen|Material|B|Mo 14.12.") + "&v2tag=2026-12-14";
    expect(fristZeile(fallOrt(alt1, AN))).toBe("");
    globalThis.window = { location: { search: alt1 } };
    expect(r(h(FallEinheiten, { weeks: [], mat: [] }))).not.toContain("Erwartet:");
  });
});

describe("② tuile → dossier + période + retour, prouvés ENSEMBLE (vue personnelle, hôte hors épingle)", () => {
  for (const verb of ["Bett prüfen", "Material bereitstellen", "Posten besetzen"]) {
    it(`« ${verb} » : le module reçoit le dossier ET la semaine du cas ; le Retour rend Mein Zwilling avec CE cas et le focus`, () => {
      karte(MIT);
      const a = mitVerb(verb);
      expect(a, verb).toBeTruthy();
      const f = fenster();
      expect(modulWeg(a, f)).toBe(true);
      // dossier : le même cas (id + échéance + retour attendu) arrive au module
      const amModul = fallAusSuche(f.location.search);
      expect(amModul).toMatchObject({ id: a.verdiktId, frist: a.frist, ergebnis: a.ergebnis });
      // période : le jour du cas dans v2tag (toujours) ; la semaine dans le chemin pour les modules qui la lisent
      // (Wochenplan, Material) — l'Unterkunft lit le jour seul (FallNacht)
      expect(new URLSearchParams(f.location.search).get("v2tag")).toBe(a.datum);
      if (verb !== "Bett prüfen") expect(f.location.pathname).toMatch(/\/kw\d{2}-\d{4}$/);
      // retour : l'adresse de départ porte le cas ; le Retour y revient et rend le focus au bouton
      f._zurueck();
      expect(f.location.pathname).toBe("/mein_zwilling");
      expect(fallAusSuche(f.location.search)).toMatchObject({ id: a.verdiktId });
      expect(f._fokus).toBe(1);
    });
  }
});
