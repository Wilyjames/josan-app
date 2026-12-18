// ============================================================
//  V2-MZ · LOT C · A (concept l. 280, E1-155) — la tuile du Leitstand qui ouvre un module : période transmise, retour à la
//  liste (période choisie, position, focus sur la tuile). Clé concept:v2_warum_1218 ; AUS : la porte d'hier, même objet.
//  Fenêtre factice (l'environnement des bancs est node) : adresse, historique, popstate, focus. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_WARUM } from "../schalter.js";
import { kachelGehZu, kachelWeg, kachelPfad, kachelRueckZeitraum, _kachelPunkt, _kachelLeeren } from "../kachelWeg.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const an = () => schalterLeserSetzen(() => ({ [V2_WARUM]: "an" }));
afterEach(() => { schalterLeserSetzen(null); _kachelLeeren(); vi.unstubAllGlobals(); });

/** Une fenêtre factice : adresse, historique (pushState / back), popstate, focus, défilement. */
function fenster(start = "/zwilling") {
  const hoerer = new Map();
  const stapel = [start];
  let fokus = null;
  const kacheln = [
    { title: "Öffnet das Modul für den Schritt „Durchführung“", getAttribute(k) { return k === "title" ? this.title : null; }, focus() { fokus = this; } },
    { title: "Zeigt die 2 offenen Blockaden", getAttribute(k) { return k === "title" ? this.title : null; }, focus() { fokus = this; } },
  ];
  const f = {
    location: { pathname: "", search: "" },
    scrollY: 640,
    gescrollt: null,
    history: { state: null, pushState(_s, _t, url) { stapel.push(url); f._setze(url); } },
    addEventListener(t, fn) { if (!hoerer.has(t)) hoerer.set(t, new Set()); hoerer.get(t).add(fn); },
    removeEventListener(t, fn) { if (hoerer.has(t)) hoerer.get(t).delete(fn); },
    dispatchEvent(e) { for (const fn of [...(hoerer.get(e.type) || [])]) fn(e); return true; },
    PopStateEvent: class { constructor(type) { this.type = type; } },
    requestAnimationFrame: (fn) => fn(),
    scrollTo({ top }) { f.gescrollt = top; },
    document: { activeElement: kacheln[0], querySelectorAll: (sel) => (sel === '[data-geste="kachel-oeffnen"]' ? kacheln : []) },
    _setze(url) { const [p, q = ""] = String(url).split("?"); f.location.pathname = p; f.location.search = q ? `?${q}` : ""; },
    zurueck() { stapel.pop(); f._setze(stapel[stapel.length - 1]); f.dispatchEvent(new f.PopStateEvent("popstate")); },
    hoererZahl: (t) => (hoerer.get(t) || new Set()).size,
    fokus: () => fokus,
    kacheln,
  };
  f._setze(start);
  return f;
}

describe("① AUS (absente, « aus », « AN », « true », vide) : la porte de l'hôte elle-même, rien n'est gardé", () => {
  for (const w of [undefined, "aus", "AN", "true", ""]) {
    it(String(w), () => {
      schalterLeserSetzen(() => (w === undefined ? {} : { [V2_WARUM]: w }));
      const tuer = vi.fn();
      expect(kachelGehZu(tuer, { montag: "2026-12-14", zeitraum: "vorwoche" }, fenster())).toBe(tuer);
      expect(kachelGehZu(null)).toBe(null);
      expect(kachelRueckZeitraum(fenster())).toBe(null);
    });
  }
});

describe("② AN : le chemin du module porte la semaine du Leitstand (et le cas d'origine)", () => {
  it("vue à semaine : /<vue>/kw<s>-<année> ; vue sans semaine : /<vue> ; vue illisible : rien", () => {
    expect(kachelPfad({ view: "durchfuehrung", montag: "2026-12-14" })).toBe("/durchfuehrung/kw51-2026");
    expect(kachelPfad({ view: "plan", montag: "2026-12-07" })).toBe("/plan/kw50-2026");
    expect(kachelPfad({ view: "projekte", montag: "2026-12-14" })).toBe("/projekte");
    expect(kachelPfad({ view: "Kein Modul!", montag: "2026-12-14" })).toBe("");
  });
  it("un ?v2fall= présent suit (le cas d'origine est gardé) ; les autres paramètres non", () => {
    expect(kachelPfad({ view: "ln", montag: "2026-12-14" }, "?x=1&v2fall=abc%7C2026-12-14")).toBe("/ln/kw51-2026?v2fall=abc%7C2026-12-14");
  });
});

describe("③ AN : aller vers le module puis retour à la liste", () => {
  it("le clic ouvre le module à la semaine lue ; la porte d'hier n'est pas appelée ; la coque relit l'adresse", () => {
    an();
    const f = fenster("/zwilling");
    const tuer = vi.fn();
    const coque = vi.fn();
    f.addEventListener("popstate", coque);
    kachelGehZu(tuer, { montag: "2026-12-07", zeitraum: "vorwoche" }, f)({ view: "durchfuehrung", anker: null });
    expect(tuer).not.toHaveBeenCalled();
    expect(f.location.pathname).toBe("/durchfuehrung/kw50-2026");
    expect(coque).toHaveBeenCalledTimes(1);
    expect(_kachelPunkt()).toMatchObject({ von: "/zwilling", zeitraum: "vorwoche", titel: f.kacheln[0].title, scrollY: 640 });
    expect(kachelRueckZeitraum(f)).toBe(null);   // pas encore revenu
  });
  it("Retour : la période choisie, la position et le focus sur la tuile de départ ; puis plus rien en attente", () => {
    an();
    const f = fenster("/zwilling");
    let lu = null;
    // la coque remonte le Leitstand dans SON écouteur popstate : l'initialiseur lit la période avant la restitution
    kachelWeg({ view: "durchfuehrung" }, { montag: "2026-12-07", zeitraum: "vorwoche" }, f);
    f.addEventListener("popstate", () => { lu = kachelRueckZeitraum(f); });
    f.scrollY = 0;
    f.zurueck();
    expect(f.location.pathname).toBe("/zwilling");
    expect(lu).toBe("vorwoche");
    expect(f.gescrollt).toBe(640);
    expect(f.fokus()).toBe(f.kacheln[0]);
    expect(f.hoererZahl("popstate")).toBe(1);   // seul l'écouteur de la coque factice reste
    expect(kachelRueckZeitraum(f)).toBe("vorwoche");   // un remontage juste après le retour
    const t = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(t + 6000);
    expect(kachelRueckZeitraum(f)).toBe(null);          // une visite ultérieure : la période d'hier
    vi.restoreAllMocks();
  });
  it("une vue illisible : la porte d'hier, rien n'est gardé", () => {
    an();
    const f = fenster("/zwilling");
    const tuer = vi.fn();
    kachelGehZu(tuer, { montag: "2026-12-07" }, f)({ view: "Kein Modul!" });
    expect(tuer).toHaveBeenCalledWith({ view: "Kein Modul!" });
    expect(_kachelPunkt()).toBe(null);
    expect(f.location.pathname).toBe("/zwilling");
  });
  it("sans fenêtre (rendu serveur) : la porte d'hier", () => {
    an();
    const tuer = vi.fn();
    kachelGehZu(tuer, {}, null)({ view: "durchfuehrung" });
    expect(tuer).toHaveBeenCalledTimes(1);
  });
});

describe("④ le Leitstand : deux lignes existantes complétées ; AUS et AN au repos = le même rendu", () => {
  it("LeitstandPremium.jsx : la période au retour et la porte enveloppée, sur des lignes d'hier", () => {
    const s = lies("src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx");
    expect(s).toContain("useState(() => kachelRueckZeitraum() || zeitraumHotfix(zeitraumStart, heute));");
    expect(s).toContain("onGehZu = kachelGehZu(onGehZu, { montag: r && r.fenster ? r.fenster.montag : null, zeitraum });");
    expect(s.split("\n").length).toBe(237);   // 236 lignes à la base (pose l 80b7e6fb5a) + la fin de fichier : aucune ajoutée
  });
  it("le rendu du Leitstand premium est le même clé AUS et clé AN (rien en attente) : seule la porte change", async () => {
    const HEUTE = "2026-12-16";
    const karte = { "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "hotfix:texte_1214": "an" };
    const rendu = async (k) => {
      vi.resetModules();
      const S = await import("../../../../../lib/schalterKarte.js");
      S.schalterLeserSetzen(() => k);
      const W = await import("../../../../zwillingRegler/__tests__/hotfix-regler-1213.welt.js");
      const { LeitstandPremiumAnsicht } = await import("../../../../zwillingRegler/leitstandPremium/LeitstandPremium.jsx");
      const html = r(h(LeitstandPremiumAnsicht, { daten: W.leitstand(HEUTE), faelle: [], heute: HEUTE, darf: true, onGehZu: () => {} }));
      S.schalterLeserSetzen(null);
      return html;
    };
    const aus = await rendu(karte);
    const mit = await rendu({ ...karte, [V2_WARUM]: "an" });
    expect(aus.length).toBeGreaterThan(1000);
    expect(mit).toBe(aus);
  });
});
