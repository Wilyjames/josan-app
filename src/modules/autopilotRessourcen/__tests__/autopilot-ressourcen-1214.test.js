// Z1 / AUTO-RES (14.12.2026) — logique pure du pilote des ressources. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../../lib/autopilot/autopilot.js";
import { autopilotRessourcenAn, AUTOPILOT_RESSOURCEN_SCHALTER, AUTOPILOT_MASTER_SCHALTER } from "../schalter.js";
import { INVENTAR, automatisierbar, inventarZaehlen } from "../inventar.js";
import { psaBestellentwuerfe, fgAnalysenFaellig, ressourcenPlanen } from "../planer.js";

const karte = (o) => (k) => o[k] === "an";

describe("clé : le lecteur unique d'AUTO, domaine « res », niveau ≥ 4", () => {
  afterEach(() => { autopilotLeserSetzen(null); autopilotStufenSetzen(null); });
  it("deux clés AN et niveau ≥ 4 : vrai ; sinon faux (clé AUS, niveaux non lus, niveau 3, erreur)", () => {
    expect(AUTOPILOT_RESSOURCEN_SCHALTER).toBe("autopilot:res_1214");
    expect(AUTOPILOT_MASTER_SCHALTER).toBe("zwilling:autopilot_1214");
    const beide = { [AUTOPILOT_RESSOURCEN_SCHALTER]: "an", [AUTOPILOT_MASTER_SCHALTER]: "an" };
    autopilotLeserSetzen(karte(beide));
    expect(autopilotRessourcenAn()).toBe(false);                 // niveaux non lus
    autopilotStufenSetzen({ res: 4 });
    expect(autopilotRessourcenAn()).toBe(true);
    autopilotStufenSetzen({ res: 3 });
    expect(autopilotRessourcenAn()).toBe(false);                 // 3 = préparer et attendre un Ja : pas seul
    autopilotStufenSetzen({ res: 5 });
    autopilotLeserSetzen(karte({ [AUTOPILOT_RESSOURCEN_SCHALTER]: "an" }));
    expect(autopilotRessourcenAn()).toBe(false);
    autopilotLeserSetzen(karte({ [AUTOPILOT_MASTER_SCHALTER]: "an" }));
    expect(autopilotRessourcenAn()).toBe(false);
    autopilotLeserSetzen(() => { throw new Error("x"); });
    expect(autopilotRessourcenAn()).toBe(false);
  });
});

describe("inventaire", () => {
  it("la paie n'est jamais automatisable ; chaque humain a UN profil précis", () => {
    for (const e of INVENTAR) {
      if (e.klasse === "paie") { expect(e.entscheid).toBe("mensch"); expect(automatisierbar(e)).toBe(false); }
      expect(e.profil).toMatch(/^[a-z_]{2,30}$/);
      expect(e.profil).not.toBe("alle");
      expect(e.katalog).toMatch(/^[a-z0-9_-]{3,40}$/);
      if (e.entscheid === "auto_24h") expect(e.stunden).toBe(24);
    }
    const z = inventarZaehlen();
    expect(z.paie).toBe(3);
    expect(z.auto + z.auto_24h + z.server + z.netz + z.mensch).toBe(INVENTAR.length);
    expect(z.netz).toBe(2);
  });
  it("ids uniques", () => { expect(new Set(INVENTAR.map((e) => e.id)).size).toBe(INVENTAR.length); });
});

describe("① retiré (le Netz porte ces faits) ; Projekte jamais automatique", () => {
  it("les entrées de la file sont « netz » et non exécutables ; Miete bei Baustellenende reste humaine", () => {
    for (const id of ["res-aufgabe-fakt", "res-aufgabe-material"]) {
      const e = INVENTAR.find((x) => x.id === id);
      expect(e.entscheid).toBe("netz");
      expect(automatisierbar(e)).toBe(false);
    }
    const m = INVENTAR.find((x) => x.id === "res-mieteende-projekt");
    expect(m.entscheid).toBe("mensch");
    expect(m.profil).toBe("material");
    expect(automatisierbar(m)).toBe(false);
    const fakt = { id: "fz-tuev:B-AB-1:20270110", regel: "fahrzeug_tuev_laeuft_ab", text: "TÜV läuft ab" };
    expect(ressourcenPlanen({ fakten: [fakt] }, { heute: "2026-12-14", morgen: "2026-12-15" })).toEqual([]);
  });
});

describe("② PSA unter Mindest → Bestellentwurf", () => {
  const art = [{ id: "helm", bestand: 2, mindest: 5 }, { id: "weste", bestand: 9, mindest: 5 }, { id: "brille", bestand: 0, mindest: 3 }];
  it("un brouillon par article sous le minimum, sauf commande ouverte ; jamais « bestellt »", () => {
    const g = psaBestellentwuerfe(art, [{ artikelId: "brille", status: "offen" }], { heute: "2026-12-14" });
    expect(g.map((x) => x.geste.artikelId)).toEqual(["helm"]);
    expect(g[0].geste).toEqual({ art: "psa_bestellentwurf", artikelId: "helm", menge: 3, status: "offen" });
    expect(g[0].profil).toBe("verwaltung");
    expect(psaBestellentwuerfe(art, [{ artikelId: "brille", status: "geliefert" }], { heute: "x" })).toHaveLength(2);
  });
});

describe("③ Fahrgemeinschaft: Analyse fällig", () => {
  const e = [{ baustelle: "BS1", tag: "2026-12-15", maIds: ["a", "b", "c"] }, { baustelle: "BS2", tag: "2026-12-15", maIds: ["a"] },
    { baustelle: "BS3", tag: "2026-12-15", maIds: ["a", "b"] }, { baustelle: "BS1", tag: "2026-12-16", maIds: ["a", "b"] }];
  it("demain, ≥ 2 MA, pas encore analysé", () => {
    const g = fgAnalysenFaellig(e, { "BS3|2026-12-15": "2026-12-14T06:00:00Z" }, { tag: "2026-12-15" });
    expect(g.map((x) => x.geste.baustelle)).toEqual(["BS1"]);
    expect(g[0].grund).toMatch(/nichts bestätigt/);
  });
});

describe("passage complet", () => {
  it("déterministe, trié ; clé AUS = rien", () => {
    const lage = { psaArtikel: [{ id: "helm", bestand: 0, mindest: 1 }],
      einsaetze: [{ baustelle: "B", tag: "2026-12-15", maIds: ["a", "b"] }] };
    const a = ressourcenPlanen(lage, { heute: "2026-12-14", morgen: "2026-12-15" });
    const b = ressourcenPlanen(lage, { heute: "2026-12-14", morgen: "2026-12-15" });
    expect(a).toEqual(b);
    expect(a.map((x) => x.schluessel)).toEqual([...a.map((x) => x.schluessel)].sort());
    expect(a.map((x) => x.geste.art)).toEqual(["fg_analyse", "psa_bestellentwurf"]);
    expect(ressourcenPlanen(lage, { an: false })).toEqual([]);
  });
});
