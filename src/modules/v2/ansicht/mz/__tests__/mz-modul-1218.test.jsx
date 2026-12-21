// ============================================================
//  V2-MZ · LOT C · B (concept 10.4, E1-385 / E1-386) — le verbe métier ouvre le module qui fait le travail, en GARDANT le
//  cas d'origine ; le Retour rouvre ce cas, focus sur le bouton. Clé concept:v2_warum_1218 ; AUS : rien (le cas d'hier).
//  Fenêtre factice (environnement node). DONNÉES INVENTÉES (copie de la Lage 17.2).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_WARUM } from "../../warum/schalter.js";
import { V2_ECRAN_MZ } from "../schalter.js";
import { _kachelLeeren, _kachelPunkt } from "../../warum/kachelWeg.js";
import { fallLinkLesen } from "../../warum/modell.js";
import { VERB_MODUL, modulZiel, modulWeg, modulTitel } from "../modulWeg.js";
import ModulKnopf from "../ModulKnopf.jsx";
import { REGELN, mzModell, kopieVerdikte, KOPIE_JETZT } from "../modell.js";
import { V2MeinZwilling } from "../V2MeinZwilling.jsx";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); _kachelLeeren(); vi.unstubAllGlobals(); });
const M = (profile) => mzModell({ profile, verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14" });
const ersteAufgabe = (profil) => { const m = M([profil]); return [...m.prioritaer, ...m.weitere][0]; };

function fenster(start = "/mein_zwilling") {
  const hoerer = new Map(); const stapel = [start]; let fokus = null;
  const knopf = { title: "", getAttribute(k) { return k === "title" ? this.title : k === "data-geste" ? "v2-mz-modul" : null; }, focus() { fokus = this; } };
  const f = {
    location: { pathname: "", search: "" }, scrollY: 300,
    history: { state: null, pushState(_s, _t, url) { stapel.push(url); f._setze(url); }, replaceState(_s, _t, url) { stapel[stapel.length - 1] = url; f._setze(url); } },
    addEventListener(t, fn) { if (!hoerer.has(t)) hoerer.set(t, new Set()); hoerer.get(t).add(fn); },
    removeEventListener(t, fn) { if (hoerer.has(t)) hoerer.get(t).delete(fn); },
    dispatchEvent(e) { for (const fn of [...(hoerer.get(e.type) || [])]) fn(e); return true; },
    PopStateEvent: class { constructor(type) { this.type = type; } },
    requestAnimationFrame: (fn) => fn(), scrollTo() {},
    document: { activeElement: knopf, querySelector: () => null, querySelectorAll: (sel) => (sel === '[data-geste="v2-mz-modul"]' ? [knopf] : []) },
    _setze(url) { const [p, q = ""] = String(url).split("?"); f.location.pathname = p; f.location.search = q ? `?${q}` : ""; },
    zurueck() { stapel.pop(); f._setze(stapel[stapel.length - 1]); f.dispatchEvent(new f.PopStateEvent("popstate")); },
    fokus: () => fokus, knopf,
  };
  f._setze(start);
  return f;
}

describe("① la table verbe → module : chaque verbe d'action a SON module ; jamais la paie", () => {
  it("tous les verbes « handeln » de mz/modell.js sont dans la table, vers une vue du menu", () => {
    const verben = [...new Set(REGELN.filter((x) => x.art === "handeln").map((x) => x.verb))];
    for (const v of verben) expect(VERB_MODUL[v], v).toBeTruthy();
    for (const z of Object.values(VERB_MODUL)) expect(z.view).not.toMatch(/lohn|loehne/);
  });
  it("un verbe inconnu, ou une tâche sans lien de cas : aucun module", () => {
    expect(modulZiel({ verb: "Irgendwas", fallLink: "x" })).toBe(null);
    expect(modulZiel({ verb: "Bett prüfen", fallLink: "" })).toBe(null);
    expect(modulZiel({ verb: "Bett prüfen", fallLink: "v2f|a" })).toMatchObject({ view: "unterkunft" });
  });
  it("chaque tâche du modèle porte le lien de SON cas (même id que Lage et Wochenplan) et son jour", () => {
    const a = ersteAufgabe("einsatzleiter");
    expect(fallLinkLesen(a.fallLink).id).toBe(a.verdiktId);
    expect(a.datum).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("② AUS (absente, « aus », « AN », « true », vide) : aucun bouton, aucun chemin", () => {
  for (const w of [undefined, "aus", "AN", "true", ""]) {
    it(String(w), () => {
      karte(w === undefined ? {} : { [V2_WARUM]: w });
      const a = ersteAufgabe("einsatzleiter");
      expect(ModulKnopf({ a })).toBe(null);
      const f = fenster();
      expect(modulWeg(a, f)).toBe(false);
      expect(f.location.search).toBe("");
    });
  }
});

describe("③ AN : le module s'ouvre à la semaine du cas, le cas suit ; Retour = le cas rouvert, focus sur le bouton", () => {
  it("le bouton dit le module ; en lecture seule (vue empruntée) : rien", () => {
    karte({ [V2_WARUM]: "an" });
    const a = ersteAufgabe("einsatzleiter");
    const html = r(h(ModulKnopf, { a }));
    expect(html).toContain('data-geste="v2-mz-modul"');
    expect(html).toContain(`data-modul="${VERB_MODUL[a.verb].view}"`);
    expect(html).toContain("Im Modul öffnen: ");
    expect(ModulKnopf({ a, nurLesen: true })).toBe(null);
  });
  it("aller : l'adresse de départ reçoit le cas (replaceState), le module s'ouvre avec le même ?v2fall=", () => {
    karte({ [V2_WARUM]: "an" });
    const a = ersteAufgabe("unterkunft") || ersteAufgabe("einsatzleiter");
    const z = modulZiel(a);
    const f = fenster("/mein_zwilling");
    f.knopf.title = modulTitel(a, z);
    expect(modulWeg(a, f)).toBe(true);
    expect(f.location.pathname.startsWith(`/${z.view}`)).toBe(true);
    const lien = new URLSearchParams(f.location.search.slice(1)).get("v2fall");
    expect(fallLinkLesen(lien).id).toBe(a.verdiktId);
    expect(_kachelPunkt().von).toBe(`/mein_zwilling?v2fall=${encodeURIComponent(a.fallLink)}`);
  });
  it("Retour : Mein Zwilling avec le cas dans l'adresse ; focus sur le bouton du cas", () => {
    karte({ [V2_WARUM]: "an" });
    const a = ersteAufgabe("einsatzleiter");
    const f = fenster("/mein_zwilling");
    f.knopf.title = modulTitel(a, modulZiel(a));
    modulWeg(a, f);
    f.zurueck();
    expect(f.location.pathname).toBe("/mein_zwilling");
    expect(fallLinkLesen(new URLSearchParams(f.location.search.slice(1)).get("v2fall")).id).toBe(a.verdiktId);
    expect(f.fokus()).toBe(f.knopf);
  });
});

describe("④ l'écran : revenu avec ?v2fall=, le cas est rouvert et le bouton est là ; AUS = l'écran d'hier", () => {
  const rendu = (k, search) => {
    karte(k);
    vi.stubGlobal("window", { location: { pathname: "/mein_zwilling", search, origin: "" }, scrollY: 0 });
    const html = r(h(V2MeinZwilling, { profile: ["einsatzleiter"], jetzt: KOPIE_JETZT, daten: { heute: "2026-12-14" } }));
    vi.unstubAllGlobals();
    return html;
  };
  it("AN : la tâche du cas visé est ouverte (« Fall schließen ») et porte « Im Modul öffnen »", () => {
    const a = ersteAufgabe("einsatzleiter");
    const html = rendu({ [V2_ECRAN_MZ]: "an", [V2_WARUM]: "an" }, `?v2fall=${encodeURIComponent(a.fallLink)}`);
    expect(html).toContain("Fall schließen");
    expect(html).toContain('data-geste="v2-mz-modul"');
  });
  it("AUS : avec ou sans ?v2fall=, le même écran, aucun cas ouvert, aucun bouton de module", () => {
    const a = ersteAufgabe("einsatzleiter");
    const sans = rendu({ [V2_ECRAN_MZ]: "an" }, "");
    const avec = rendu({ [V2_ECRAN_MZ]: "an" }, `?v2fall=${encodeURIComponent(a.fallLink)}`);
    expect(avec).toBe(sans);
    expect(sans).not.toContain("Fall schließen");
    expect(sans).not.toContain("v2-mz-modul");
  });
});
