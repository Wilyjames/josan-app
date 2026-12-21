// ============================================================
//  Z1 · Q6 ligne 166, reste (13.12.2026) — le côté app de « Neue Baustelle » übernommen (serveur 20261213730400).
//   ① la semaine : le lundi depuis l'étiquette du plan (« 14.12-20.12.26 », à cheval sur deux années), le Zeitraum ;
//   ② l'intention : notée et lue UNE fois ; AUS : rien n'est noté ni lu ; illisible : rien ;
//   ③ la note de Projekte : le besoin simulé, sans nom ; « Anlegen » reste le geste de la personne ;
//   ④ les écrans : Szenarien « Als Projekt anlegen … » (Rückfrage d'abord), jamais l'annehmen d'hier ; l'ordre du flux ;
//      Vergleich « als Entwurf speichern » pour Neue Baustelle ; Projekte : 1 import + 2 lignes, rien d'autre.
// ============================================================
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { montagAusTag, zeitraumNeu, projektVorlageSetzen, projektVorlageNehmen, netzReiterSetzen, netzReiterNehmen, MODUL_ARTEN } from "../q6/weitere.js";
import { ProjektVorlageNotiz, vorlageText } from "../q6/projektVorlage.js";

const AN = () => _readFromFuerBank({ "zwilling:q6_konzept_1213": "an", "zwilling:regler_premium_1213": "an" });
const AUS = () => _readFromFuerBank({});
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
let speicher;
beforeEach(() => {
  speicher = new Map();
  globalThis.sessionStorage = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
});
afterEach(() => { AUS(); delete globalThis.sessionStorage; });

const R = { art: "neue_baustelle", woche: "14.12-20.12.26", personen: 3, tage: 2, stunden_je_tag: 8, funktion: "100 SI", schichten: 6 };

describe("① la semaine", () => {
  it("lundi depuis l'étiquette du plan ; à cheval sur deux années ; illisible : rien", () => {
    expect(montagAusTag("14.12-20.12.26")).toBe("2026-12-14");
    expect(montagAusTag("28.12-03.01.27")).toBe("2026-12-28");
    expect(montagAusTag("15.12-21.12.26")).toBeNull();   // pas un lundi
    expect(montagAusTag("KW 51")).toBeNull();
    expect(zeitraumNeu("14.12-20.12.26", 3)).toEqual({ von: "2026-12-14", bis: "2026-12-16" });
    expect(zeitraumNeu("28.12-03.01.27", 5)).toEqual({ von: "2026-12-28", bis: "2027-01-01" });
    expect(zeitraumNeu("?", 3)).toEqual({ von: "", bis: "" });
  });
});

describe("② l'intention", () => {
  it("notée et lue une fois ; AUS : rien n'est noté ni lu", () => {
    AUS();
    expect(projektVorlageSetzen(R)).toBe(false);
    expect(speicher.size).toBe(0);
    expect(netzReiterSetzen()).toBe(false);
    expect(netzReiterNehmen("cockpit")).toBe("cockpit");
    AN();
    expect(projektVorlageSetzen(R)).toBe(true);
    AUS();
    expect(projektVorlageNehmen()).toBeNull();   // AUS : rien n'est lu (et rien n'est consommé)
    AN();
    expect(projektVorlageNehmen()).toEqual({ von: "2026-12-14", bis: "2026-12-15", personen: 3, tage: 2, stundenJeTag: 8, schichten: 6, funktion: "100 SI" });
    expect(projektVorlageNehmen()).toBeNull();   // une fois
    netzReiterSetzen();
    expect(netzReiterNehmen("cockpit")).toBe("vertretung");
    expect(netzReiterNehmen("cockpit")).toBe("cockpit");
    speicher.set("zwilling:projekt_vorlage", "{kaputt");
    expect(projektVorlageNehmen()).toBeNull();
    expect(MODUL_ARTEN).toEqual(["fahrgemeinschaft", "ablauf_ausfall", "neue_baustelle"]);
  });
});

describe("③ la note de Projekte", () => {
  it("le besoin simulé, le Zeitraum, « Anlegen » reste le geste ; aucun nom", () => {
    AN();
    projektVorlageSetzen(R);
    const v = projektVorlageNehmen();
    const t = vorlageText(v);
    expect(t).toContain("6 Schichten (3 Personen × 2 Tage, 8 Std. je Tag, Funktion 100 SI).");
    expect(t).toContain("Zeitraum vorausgefüllt: 14.12.2026–15.12.2026.");
    expect(t).toContain("gespeichert wird erst mit „Anlegen“");
    const html = renderToStaticMarkup(h(ProjektVorlageNotiz, { v }));
    expect(html).toContain('data-anker="zwilling.regler.projekt.vorlage"');
    expect(html).toContain('role="note"');
    expect(renderToStaticMarkup(h(ProjektVorlageNotiz, { v: null }))).toBe("");
  });
});

describe("④ les écrans", () => {
  const S = (art, id = "s1") => ({ id, titel: "Banc", art, modus: "entwurf", eingaben: {}, ergebnis: {}, erstellt_am: "2026-12-13T10:00:00Z", meins: true });
  it("Szenarien : « Als Projekt anlegen … » sous la clé, jamais l'annehmen d'hier pour les sortes des modules", async () => {
    const { default: Sz } = await import("../reglerPremium/SzenarienPremium.jsx");
    const P = { vorschau: async () => null, uebernehmen: async () => ({}), angewendet: async () => ({}) };
    AN();
    const an = renderToStaticMarkup(h(Sz, { daten: { darf_regeln: true, szenarien: [S("neue_baustelle"), S("ausfall_personal", "s2"), S("vertretung", "s3")] }, P, melden: () => {}, neu: async () => {} }));
    expect(an).toContain("Als Projekt anlegen …");
    expect(an).toContain("Im Plan übernehmen …");
    expect(an.match(/>Übernehmen</g) || []).toHaveLength(1);   // seulement la Vertretung
    for (const art of ["fahrgemeinschaft", "ablauf_ausfall"]) {
      const x = renderToStaticMarkup(h(Sz, { daten: { darf_regeln: true, szenarien: [S(art)] }, P, melden: () => {}, neu: async () => {} }));
      expect(x).not.toMatch(/>Übernehmen</);
    }
    AUS();
    const aus = renderToStaticMarkup(h(Sz, { daten: { darf_regeln: true, szenarien: [S("neue_baustelle")] }, P, melden: () => {}, neu: async () => {} }));
    expect(aus).not.toContain("Als Projekt anlegen");
  });
  it("le flux : Rückfrage, décision, l'intention, puis Projekte — rien n'est écrit chez Projekte", () => {
    const sz = src("../reglerPremium/SzenarienPremium.jsx");
    const ja = sz.indexOf("P.uebernehmen(s.id, true)");
    const setz = sz.indexOf("projektVorlageSetzen(r)");
    const geh = sz.indexOf('zuAnsicht("projekte")');
    expect(ja).toBeGreaterThan(-1);
    expect(setz).toBeGreaterThan(ja);
    expect(geh).toBeGreaterThan(setz);
    expect(sz).not.toMatch(/projekteRepository|anlegen\(/);
    const v = src("../reglerPremium/VergleichPremium.jsx");
    expect(v).toContain('art: "neue_baustelle", modus: "entwurf"');
    expect(v).toContain("stunden_je_tag: Number(w.stundenJeTag) || 8");
  });
  it("Projekte : 3 lignes existantes complétées (import, hook, note), aucune ligne ajoutée", () => {
    const p = src("../../projekte/components/ProjekteBereich.jsx").split("\n");
    const zeilen = p.filter((l) => /projektVorlage|q6Vorlage|ProjektVorlageNotiz/.test(l));
    expect(zeilen).toHaveLength(3);
    expect(zeilen[0]).toContain('import { useProjektVorlage, ProjektVorlageNotiz } from "../../zwillingRegler/q6/projektVorlage.js";');
    expect(zeilen[1]).toContain("const q6Vorlage = useProjektVorlage(setNeuOffen, setForm);");
    expect(zeilen[2]).toContain("{neuOffen && q6Vorlage ? <ProjektVorlageNotiz v={q6Vorlage} /> : null}");
    expect(zeilen[2]).toContain('data-anker="pm-projekt-anlegen"');   // sur la ligne du formulaire : aucune ligne ne se décale
  });
});
