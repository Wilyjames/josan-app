// Z1 / AUTO-RES (14.12.2026) — logique pure du pilote des ressources. Données inventées.
import { describe, it, expect } from "vitest";
import { autopilotRessourcenAn, AUTOPILOT_RESSOURCEN_SCHALTER, AUTOPILOT_MASTER_SCHALTER } from "../schalter.js";
import { INVENTAR, automatisierbar, inventarZaehlen } from "../inventar.js";
import { aufgabenAusFakten, psaBestellentwuerfe, fgAnalysenFaellig, ressourcenPlanen, RES_REGELN } from "../planer.js";

const karte = (o) => (k) => o[k] === "an";

describe("clé", () => {
  it("les deux clés « an » ; une seule AUS, ou une erreur = faux", () => {
    const beide = { [AUTOPILOT_RESSOURCEN_SCHALTER]: "an", [AUTOPILOT_MASTER_SCHALTER]: "an" };
    expect(autopilotRessourcenAn(karte(beide))).toBe(true);
    expect(autopilotRessourcenAn(karte({ [AUTOPILOT_RESSOURCEN_SCHALTER]: "an" }))).toBe(false);
    expect(autopilotRessourcenAn(karte({ [AUTOPILOT_MASTER_SCHALTER]: "an" }))).toBe(false);
    expect(autopilotRessourcenAn(karte({ [AUTOPILOT_RESSOURCEN_SCHALTER]: "ja", [AUTOPILOT_MASTER_SCHALTER]: "an" }))).toBe(false);
    expect(autopilotRessourcenAn(() => { throw new Error("x"); })).toBe(false);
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
    expect(z.auto + z.auto_24h + z.server + z.mensch).toBe(INVENTAR.length);
  });
  it("ids uniques", () => { expect(new Set(INVENTAR.map((e) => e.id)).size).toBe(INVENTAR.length); });
});

describe("① Fakt → Aufgabe", () => {
  const f = { id: "fz-tuev:B-AB-1:20270110", regel: "fahrzeug_tuev_laeuft_ab", text: "TÜV läuft ab", ursache: "in 7 Tagen", schwere: "rot", frist: "2027-01-10" };
  it("une règle du domaine → une tâche, clé = id du fait, idempotent", () => {
    const g = aufgabenAusFakten([f, f]);
    expect(g).toHaveLength(2);
    expect(g[0].schluessel).toBe(g[1].schluessel);
    expect(g[0].schluessel).toMatch(/^[A-Za-z0-9_:#./-]+$/);
    expect(g[0].modul).toBe("fuhrpark");
    expect(g[0].stunden).toBe(0);
    expect(g[0].geste.aufgabe.clientRequestId).toBe(f.id);
    expect(g[0].geste.aufgabe.zugewiesenVon).toBe("automatisch");
    expect(g[0].grund).toMatch(/^Automatisch übernommen/);
  });
  it("hors domaine, déjà pris, clé AUS : rien", () => {
    expect(aufgabenAusFakten([{ ...f, regel: "lohn_ist_abweichung" }])).toEqual([]);
    expect(aufgabenAusFakten([{ ...f, uebernommen: true }])).toEqual([]);
    expect(aufgabenAusFakten([f], { an: false })).toEqual([]);
    expect(Object.keys(RES_REGELN).some((r) => /lohn|abwesen|urlaub/.test(r))).toBe(false);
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
    const lage = { fakten: [{ id: "m1", regel: "bestand_niedrig", text: "Bestand niedrig" }], psaArtikel: [{ id: "helm", bestand: 0, mindest: 1 }],
      einsaetze: [{ baustelle: "B", tag: "2026-12-15", maIds: ["a", "b"] }] };
    const a = ressourcenPlanen(lage, { heute: "2026-12-14", morgen: "2026-12-15" });
    const b = ressourcenPlanen(lage, { heute: "2026-12-14", morgen: "2026-12-15" });
    expect(a).toEqual(b);
    expect(a.map((x) => x.schluessel)).toEqual([...a.map((x) => x.schluessel)].sort());
    expect(ressourcenPlanen(lage, { an: false })).toEqual([]);
  });
});
