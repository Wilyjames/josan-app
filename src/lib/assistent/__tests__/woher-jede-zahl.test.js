// ============================================================
//  BANC · JA3 « Woher? » sur chaque chiffre (docs/PLAN-SMART-1112.md §5.c).
//
//  FIN (plan) : 100 % des réponses chiffrées du banc ont un champ `herkunft`
//  non vide — source (table), date, filtre — et le lien Herkunft.
//  PROFILS : les seize (15 de bureau + le Mitarbeiter).
//  INTERRUPTEUR : `josan.woher` (AUS par défaut) ; AUS = au bit près comme avant.
//
//  ROUGE AVANT : `src/modules/assistent/woher.js` n'existait pas ; le banc
//  retombe alors sur le chemin d'avant (la réponse formulée telle quelle) et
//  ses assertions échouent (0 réponse chiffrée sourcée), sans erreur d'import.
//  Lecture seule : aucune écriture, aucun réseau.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { frageStellen } from "../faktenraum.js";
import { formulieren } from "../formulierung.js";
import { welt as basisWelt, MALIK } from "./s8-welt.js";

const modul = await import("../../../modules/assistent/woher.js").catch(() => null);
const schalter = await import("../../../modules/assistent/josanSchalter.js").catch(() => null);
const mitWoher = modul ? modul.mitWoher : (_e, f) => f;
const hatZahl = modul ? modul.hatZahl
  : (f) => !!f && f.art === "antwort" && f.saetze.some((s) => /\d/.test(String(s.text || "")));
const an = (on) => { if (schalter) schalter.setJosanSchalterLeser(() => (on ? { "josan.woher": "ein" } : {})); };
afterEach(() => { if (schalter) schalter.setJosanSchalterLeser(null); });

const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark",
  "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm", null];
//  Le Mitarbeiter est Malik (sa Schicht du 30.09, 22:00, est au plan du banc).
const kontextFuer = (drole) => (drole ? { drole, person: { name: "Erika Muster", maId: "ma-erika" }, sprache: "de" } : MALIK);
const FRAGEN_BANC = [
  "Wer arbeitet am 2. Oktober?",
  "Wer kann am 2. Oktober von 22 bis 6 Uhr in Musterstadt die SA machen?",
  "Bereite den LN der KW 40 für Musterbahn vor",
  "Was fehlt für meine Schicht?",
  "Welche Abweichungen sind offen?",
  "Vergleiche Oktober mit September",
  "Gibt es Auffälligkeiten?",
];
//  La Mappe que l'hôte donne au Mitarbeiter (`welt.mappe`) : sa Schicht du jour,
//  telle que `sakraMappe` la rendrait (chantier, horaire, fonction).
const MAPPE = { gemessen: true, schichten: [{
  einsatz: { baustelle: "Musterstadt West", uhrzeit: "22:00-06:00", funktion: "150 SA", weekTag: "KW40", block: 2, tag: 2 },
  kopf: { gelesen: true, punkte: [] } }] };
const WELT = () => basisWelt({ jetzt: new Date(2026, 8, 30, 9, 0, 0), mappe: MAPPE });

/** Tout le banc : profil × question → la réponse telle que l'écran la garde. */
function lauf() {
  const zeilen = [];
  for (const drole of PROFILE) {
    const kontext = kontextFuer(drole);
    for (const q of FRAGEN_BANC) {
      const w = WELT();
      const e = frageStellen(q, kontext, w);
      const f0 = formulieren(e, "de");
      const f = mitWoher(e, f0, { welt: w, kontext, zeit: "2026-10-01T07:00:00.000Z" });
      zeilen.push({ drole: drole || "mitarbeiter", q, e, f0, f });
    }
  }
  return zeilen;
}

const nichtLeer = (h) => !!h && Array.isArray(h.quellen) && h.quellen.length > 0
  && !!h.tabelle && !!h.datum && Array.isArray(h.filter) && h.filter.some((x) => x.feld === "profil");

describe("JA3 · EIN : chaque réponse chiffrée porte sa provenance, pour les seize profils", () => {
  it("le banc rencontre des réponses chiffrées chez les seize profils réunis", () => {
    an(true);
    const z = lauf().filter((x) => hatZahl(x.f0));
    expect(z.length).toBeGreaterThan(10);
    //  Les seize profils ont chacun au moins une réponse chiffrée : la fin du
    //  plan se mesure sur eux tous, jamais par une liste vide.
    expect([...new Set(z.map((x) => x.drole))].sort()).toEqual(PROFILE.map((d) => d || "mitarbeiter").sort());
  });

  it("100 % des réponses chiffrées ont un champ herkunft non vide (table, date, filtre)", () => {
    an(true);
    const z = lauf().filter((x) => hatZahl(x.f0));
    const ohne = z.filter((x) => !nichtLeer(x.f.herkunft)).map((x) => `${x.drole} · ${x.q}`);
    const quote = z.length ? Math.round(((z.length - ohne.length) / z.length) * 100) : 0;
    // Le chiffre publié du banc (JA1 le relève).
    console.info(`[JA3] Woher : ${z.length - ohne.length}/${z.length} réponses chiffrées sourcées (${quote} %)`);
    expect(ohne).toEqual([]);
    expect(quote).toBe(100);
  });

  for (const drole of PROFILE) {
    it(`profil ${drole || "mitarbeiter"} : aucune réponse chiffrée sans « Woher? »`, () => {
      an(true);
      const z = lauf().filter((x) => x.drole === (drole || "mitarbeiter") && hatZahl(x.f0));
      for (const x of z) {
        expect(nichtLeer(x.f.herkunft), `${x.q}`).toBe(true);
        expect(x.f.herkunft.filter.find((y) => y.feld === "profil").wert).toBe(drole || "mitarbeiter");
      }
    });
  }

  it("la table est celle du registre (FRAGEN[id].quelle), jamais inventée", () => {
    an(true);
    for (const x of lauf().filter((y) => y.f.herkunft)) {
      expect(typeof x.f.herkunft.tabelle).toBe("string");
      expect(x.f.herkunft.frage).toBe(x.e.frage);
    }
  });

  it("une source qui dit « nicht gelesen » est rendue NON LUE, jamais lue", () => {
    an(true);
    const w = basisWelt({ jetzt: new Date(2026, 8, 30, 9, 0, 0), verfuegbarGelesen: false });
    const kontext = kontextFuer("einsatzleiter");
    const e = frageStellen("Wer arbeitet am 2. Oktober?", kontext, w);
    const f0 = formulieren(e, "de");
    const f = mitWoher(e, f0, { welt: w, kontext });
    const stumm = f0.saetze.filter((s) => s.grenze && /nicht gelesen/.test(s.schluessel)).map((s) => s.quelle);
    expect(f.herkunft).toBeTruthy();
    for (const q of f.herkunft.quellen) {
      if (stumm.includes(q.schluessel)) expect(q.gelesen).toBe(false);
    }
  });

  it("une réponse sans chiffre (refus) ne reçoit aucun « Woher? » vide", () => {
    an(true);
    const kontext = kontextFuer("einsatzleiter");
    const e = frageStellen("Mach mir einen Kaffee", kontext, WELT());
    const f0 = formulieren(e, "de");
    expect(mitWoher(e, f0, {}).herkunft).toBeUndefined();
  });
});

describe("JA3 · AUS : l'assistant est au bit près celui d'avant", () => {
  it("interrupteur absent : chaque réponse est la MÊME référence, sans champ herkunft", () => {
    an(false);
    expect(modul).not.toBeNull();
    for (const x of lauf()) {
      expect(x.f).toBe(x.f0);
      expect(x.f.herkunft).toBeUndefined();
    }
  });
});

describe("JA3 · l'écran montre « Woher? » (rendu de AssistentFrage, briefing)", () => {
  const html = async () => {
    const { default: AssistentFrage } = await import("../../../modules/assistent/components/AssistentFrage.jsx");
    const w = WELT();
    return renderToStaticMarkup(createElement(AssistentFrage, {
      kontext: kontextFuer("einsatzleiter"), welt: w, sprache: "de", gross: true, jetzt: w.jetzt, speicher: null,
    }));
  };
  it("EIN : le briefing chiffré porte le bouton de provenance", async () => {
    an(true);
    const h = await html();
    expect(h).toContain('data-anker="assistent.woher"');
    expect(h).toContain('data-anker="herkunft.knopf"');
  });
  it("AUS : aucun bouton de provenance ajouté", async () => {
    an(false);
    const h = await html();
    expect(h).not.toContain('data-anker="assistent.woher"');
  });
});
