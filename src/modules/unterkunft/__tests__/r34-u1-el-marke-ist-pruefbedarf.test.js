// ============================================================
//  R34 · U1 (Écran-Test, 27.10) — trois défauts d'un même cas :
//   ① l'Einsatzleitung coche 🏠 « Unterkunft nötig » : le cas apparaît sous
//     SUCHEN, mais l'onglet Entscheidung le dit « KEIN PRÜFBEDARF ». Une
//     source : `elBerechtigt` (marque OU dossier du plan) = Prüfbedarf ;
//   ② une Schicht de jour isolée cherchait « 0 Nächte » : c'est une nuit, la
//     veille (« Anreise am Vorabend », règle de `naechteRechnen`) ;
//   ③ « Mannheim Hauptbahnhof » passait au Kasten sans un mot, que la demande
//     de carburant refuse ensuite : le Kasten le dit, sans bloquer.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { orientierungVon, EL_MOTIV } from "../entscheidung.js";
import { mitElBerechtigung } from "../elPrime.js";
import { bedarfDossierVomPlan } from "../planBedarf.js";
import { naechteDesDossiers, sucheAufgabe, sucheStart } from "../planFreigabe.js";
import { adresseHinweis, adresseGenau } from "../../kraftstoff/logic.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const fall = { mitarbeiterId: "p-vt2609-m06", mitarbeiterName: "Andrei Popescu", baustelle: "ECRAN-TEST", tage: ["2026-11-03"] };

describe("R34 · U1 — la case 🏠 de l'Einsatzleitung est un Prüfbedarf", () => {
  it("① sans signal ni candidat, la marque suffit : « Unterkunft prüfen », motif nommé", () => {
    expect(orientierungVon({ stand: "kein_kandidat" }).orientierung).toBe("kein_pruefbedarf");
    const o = orientierungVon({ stand: "kein_kandidat", elBerechtigt: true });
    expect(o.orientierung).toBe("unterkunft_pruefen");
    expect(o.motiv).toContain(EL_MOTIV);
    // ce qui est déjà logé reste « vorhanden »
    expect(orientierungVon({ stand: "vorhanden", elBerechtigt: true }).orientierung).toBe("unterkunft_vorhanden");
  });

  it("① la marque OU le dossier du plan marque le cas ; rien lu = rien marqué", () => {
    const marke = { mitarbeiterId: "p-vt2609-m06", mitarbeiterName: "Andrei Popescu", baustelle: "ECRAN-TEST" };
    expect(mitElBerechtigung([fall], { marken: [marke], dossiers: [] })[0].elBerechtigt).toBe(true);
    const dossier = { id: "d1", ...bedarfDossierVomPlan({ maId: "p-vt2609-m06", name: "Andrei Popescu", baustelle: "ECRAN-TEST", tag: "2026-11-03" }) };
    expect(mitElBerechtigung([fall], { marken: [], dossiers: [dossier] })[0].elBerechtigt).toBe(true);
    expect(mitElBerechtigung([fall], { marken: [], dossiers: [] })[0].elBerechtigt).toBeUndefined();
    expect(mitElBerechtigung([fall], { marken: null, dossiers: null })[0].elBerechtigt).toBeUndefined();
  });

  it("① l'onglet lit le verdict : Bereich → Entscheidung → orientierung", () => {
    const bereich = lies("../components/UnterkunftBereich.jsx");
    expect(bereich).toMatch(/<UnterkunftEntscheidung faelle=\{mitElBerechtigung\(faelleMitVerbund, \{ marken: qEl\.isSuccess \? qEl\.data : null, dossiers: qEnt\.isSuccess \? qEnt\.data : null \}\)\}/);
    expect(lies("../components/UnterkunftEntscheidung.jsx")).toContain("elBerechtigt: f.elBerechtigt === true");
    expect(lies("../entscheidung.js")).toContain("orientierungVon({ ...d, elBerechtigt: args.elBerechtigt === true }");
  });

  it("② une Schicht de jour isolée = 1 nuit, la veille", () => {
    const d = bedarfDossierVomPlan({ maId: "m", name: "Andrei Popescu", baustelle: "ECRAN-TEST", tag: "2026-11-03" });
    expect(d.von).toBe("2026-11-03");
    expect(d.bis).toBe("2026-11-03");
    expect(naechteDesDossiers(d)).toBe(1);
    expect(sucheAufgabe({ id: "x", ...d }).naechte).toBe(1);
    const s = sucheStart(d, { ort: "Hauptstraße 1, 67346 Speyer" });
    expect([s.anreise, s.abreise]).toEqual(["2026-11-02", "2026-11-03"]);
    expect(s.links).toHaveLength(2);
    // cinq jours de jour : quatre nuits, sans veille ajoutée
    expect(naechteDesDossiers({ von: "2026-11-02", bis: "2026-11-06" })).toBe(4);
    // une Nachtschicht isolée : sa nuit, pas de veille
    expect(naechteDesDossiers({ von: "2026-11-03", bis: "2026-11-03", nachtSchicht: true })).toBe(1);
  });

  it("③ le Kasten dit l'adresse incomplète, avec le juge de la demande de carburant", () => {
    expect(adresseGenau("Mannheim Hauptbahnhof")).toBe(false);
    expect(adresseHinweis("Mannheim Hauptbahnhof")).toBe("Adresse unvollständig (Straße fehlt)");
    expect(adresseHinweis("Hauptstraße 1")).toBe("Adresse unvollständig (Ort fehlt)");
    expect(adresseHinweis("Hauptstraße 1, 67346 Speyer")).toBe("");
    expect(adresseHinweis("")).toBe("");
    const app = lies("../../../legacy/App.jsx");
    const zeile = app.split("\n").find((l) => l.includes('ankerName="kasten-adresse"'));
    expect(zeile).toContain('{adresseHinweis(b.addr)&&<span className="hint" data-anker="kasten-adresse-unvollstaendig"');
    // 28.10.2026 · train-r35 : r35 W1 (fix/r34-lesen-a4-a8) fait passer l'adresse par la
    // porte du mois clos (`kastenUrteil(bi)`, gewollt). Le hinweis, lui, ne bloque toujours
    // pas : le juge de l'adresse n'entre jamais dans `pruefen`.
    expect(zeile).toMatch(/pruefen=\{\(\)=>(""|kastenUrteil\(bi\))\}/);   // ne bloque pas (hors mois clos)
    expect(zeile).not.toMatch(/pruefen=\{[^}]*adresse/i);
  });
});
