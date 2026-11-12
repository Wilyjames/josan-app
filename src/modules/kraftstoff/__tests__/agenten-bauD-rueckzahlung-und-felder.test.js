// ============================================================
//  BAU-D · 04.09.2026 — LA DETTE QUI PART AU SALAIRE SE DEMANDE.
//
//  RÈGLE (1) DE LE PROPRIÉTAIRE, et audit-bestaetigung-kacheln A1-6 :
//  « Nicht zurückgezahlt → fehlendes Geld » transformait une créance en DETTE
//  au compte du Mitarbeiter — celle que le Lohn coupe ensuite au salaire —
//  sans un mot, sans un motif : le motif partait EN DUR (« Rückzahlung nicht
//  erfolgt ») dans la trace, quelle que soit la vraie raison.
//
//  Et RÈGLE (3), audit-felder l.208-211 : trois champs du module étaient
//  disproportionnés (un maxWidth de 160 px sur un km-Stand, un motif de perte
//  de justificatif sur une seule ligne de 220 px, deux placeholders qui
//  servaient d'étiquette et disparaissaient à la frappe).
//
//  Lecture de source (K-1755) : ces écrans montent `useLohnabzuege`, le plan
//  de la semaine et le dépôt carburant. Ce que la règle exige — la boîte
//  AVANT la porte, la classe sur le champ — se lit là où elle s'écrit.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Le chemin part du FICHIER : `process` n'existe pas dans le lint du dépôt.
const MODULES = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const lies = (p) => readFileSync(join(MODULES, p), "utf8");
const RUECK = lies("kraftstoff/components/LeitstandRueckzahlungen.jsx");
const ANFRAGEN = lies("kraftstoff/components/MeineAnfragen.jsx");
const BELEGE = lies("kraftstoff/components/LeitstandBelege.jsx");

describe("A1-6 · « Als fehlendes Geld » — on demande, et on écrit le vrai motif", () => {
  it("`frage` est importé (il ne l'était pas dans ce fichier)", () => {
    expect(RUECK).toContain('import { frage } from "../../../lib/frage.js";');
  });

  it("la boîte précède `lt.vorschussFehlend` ET `lt.rueckzahlungErledigen`", () => {
    const i = RUECK.indexOf("const alsFehlend = async (r) => {");
    expect(i).toBeGreaterThan(0);
    const boite = RUECK.indexOf("await frage({", i);
    const p1 = RUECK.indexOf("lt.vorschussFehlend({", i);
    const p2 = RUECK.indexOf("lt.rueckzahlungErledigen({", i);
    expect(boite).toBeGreaterThan(0);
    expect(boite, "la question doit précéder les DEUX écritures").toBeLessThan(p1);
    expect(boite).toBeLessThan(p2);
  });

  it("elle nomme l'homme et le montant, et dit que le Lohn coupera", () => {
    const i = RUECK.indexOf("const alsFehlend = async (r) => {");
    const bloc = RUECK.slice(i, RUECK.indexOf("if (!q || !q.ok) return;", i));
    expect(bloc).toContain("r.maName");
    expect(bloc).toContain("euro(r.betrag)");
    expect(bloc).toContain("beim nächsten Lohn abgezogen");
    expect(bloc).toContain("gefahr: true");
  });

  it("AVEC `eingabe`, la réponse se lit `q.ok` — jamais le booléen nu", () => {
    const i = RUECK.indexOf("const alsFehlend = async (r) => {");
    const bloc = RUECK.slice(i, RUECK.indexOf("lt.vorschussFehlend({", i));
    expect(bloc).toContain("eingabe:");
    expect(bloc).toContain("pflicht: true");
    expect(bloc, "avec eingabe, frage() rend {ok,text} : `if (!q)` seul serait faux")
      .toContain("if (!q || !q.ok) return;");
  });

  it("le motif SAISI voyage jusqu'à la porte — la phrase en dur n'est plus qu'un repli", () => {
    const i = RUECK.indexOf("lt.vorschussFehlend({");
    const bloc = RUECK.slice(i, RUECK.indexOf("})", i) + 2);
    expect(bloc, "sans cela, on aurait demandé un motif pour le jeter")
      .toContain("(q.text || \"\").trim()");
  });
});

describe("RÈGLE (3) · les trois champs du module reprennent l'échelle de la maison", () => {
  it("MeineAnfragen · le km-Stand quitte son maxWidth de 160 px pour `w-menge`", () => {
    expect(ANFRAGEN, "audit-felder l.209 : R8, largeur nommée en `ch`")
      // AUD-D10-301 (04.11.2026) : ZahlFeld (« 12.500 » km = douze mille cinq cents) — même largeur nommée.
      .toContain('<ZahlFeld className="inp w-menge" nachkomma={0} value={kmStand}');
    expect(ANFRAGEN).not.toContain("style={{ maxWidth: 160 }}");
  });

  it("MeineAnfragen · km-Stand et Fahrtstrecke ont chacun un <label>, pas un placeholder seul", () => {
    expect(ANFRAGEN).toContain('<label className="lbl">{tt("km-Stand")}');
    expect(ANFRAGEN).toContain('<label className="lbl">{tt("Fahrtstrecke / Bemerkung")}');
  });

  it("LeitstandBelege · le motif de perte devient une textarea `.ta` de 3 lignes", () => {
    expect(BELEGE, "audit-felder l.211")
      .toContain('<textarea className="inp ta" rows={3} value={verlustGrund}');
    expect(BELEGE, "le minWidth de 220 px sur un `inp sm` mort (R3) a sauté")
      .not.toContain('<input className="inp sm" style={{ minWidth: 220 }} value={verlustGrund}');
  });

  it("LeitstandBelege · son étiquette est visible et reste à la frappe", () => {
    expect(BELEGE).toContain('{tt("Grund des Verlusts")}');
  });

  it("le verrou du bouton n'a PAS été désarmé au passage", () => {
    expect(BELEGE, "le motif reste Pflicht — §4.3")
      .toContain("disabled={busy || !verlustGrund.trim()}");
  });
});
