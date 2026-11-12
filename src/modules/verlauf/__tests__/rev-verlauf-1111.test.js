// ============================================================
//  11.11.2026 · REVUE verlauf (rev-verlauf V1–V4) — bancs de COMPORTEMENT.
//
//  V1 · un domaine du journal se nomme (le code `plan`, le plus écrit, était
//       affiché brut dans le filtre « Bereich » et sur chaque ligne).
//  V2 · l'export CSV ne livre pas de formule exécutable à Excel/Calc.
//  V3 · une KW 53 qui n'existe pas ne devient pas en silence la KW1 suivante.
//  V4 · une période bornée garde la marque « später korrigiert » d'une ligne
//       corrigée APRÈS cette période.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { liveTagKey, verlaufListe, verlaufListeGezielt, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { verlaufSuchen } from "../../../lib/konsequenzen.js";
import { bereichName, bereichIcon } from "../bereiche.js";
import { verlaufCsvText } from "../csv.js";
import { verlaufSpanne, mitKorrekturenDerSpanne } from "../zeitraum.js";

describe("V1 · le Bereich d'une ligne se dit en allemand", () => {
  it("les domaines réellement écrits par l'app ont un nom", () => {
    expect(bereichName("plan")).toBe("Einsatzplanung");   // P100-05 : un seul Bereich avec planung
    expect(bereichName("stammdaten")).toBe("Stammdaten");
    expect(bereichName("zeitbefund")).toBe("Zeiterfassung");
    expect(bereichName("smart")).toBe("Aufgaben (Smart)");
    expect(bereichName("projekte")).toBe("Projekte");
    expect(bereichName("einsatzsteuerung")).toBe("Einsatzsteuerung");
    expect(bereichIcon("plan")).toBe("🗓");
  });
  it("les noms d'avant ne bougent pas", () => {
    expect(bereichName("planung")).toBe("Einsatzplanung");
    expect(bereichName("anschlaege")).toBe("Schwarzes Brett");
    expect(bereichIcon("lohn")).toBe("💶");
  });
  it("un code inconnu reste lisible, un vide dit « — », rien ne lève", () => {
    expect(bereichName("alte_sache_xy")).toBe("Alte sache xy");   // kaskade_journal a maintenant son nom (F-080-2)
    expect(bereichName("")).toBe("—");
    expect(bereichName(null)).toBe("—");
    expect(bereichName("toString")).toBe("ToString");
    expect(bereichIcon("toString")).toBe("•");
    expect(bereichName("plan", (x) => "[" + x + "]")).toBe("[Einsatzplanung]");
  });
});

describe("V2 · le CSV ne porte aucune formule exécutable", () => {
  it("espaces devant « = » : toujours une formule pour le tableur → préfixée", () => {
    expect(zellen(verlaufCsvText([zeile("  =1+1")], spalten))[7]).toBe("\"'  =1+1\"");
  });
  const zeile = (grund, person = "Kevin Braun") => ({ id: "x", ts: "2026-11-01T08:00:00.000Z", aktion: "a", grund, akteur: person });
  const spalten = (e) => ["01.11.2026 09:00", "Lohn", "a", e.akteur, "", "", "", e.grund, ""];
  const zellen = (txt) => txt.split("\n")[1].split(";");

  it("= + - @ en tête de texte libre → préfixe « ' »", () => {
    for (const boese of ["=HYPERLINK(\"http://x\",\"klick\")", "+cmd|' /C calc'!A0", "-2+3+cmd|' /C calc'!A0", "@SUM(1+1)"]) {
      const c = zellen(verlaufCsvText([zeile(boese)], spalten));
      expect(c[7].startsWith("\"'"), boese).toBe(true);
    }
    expect(zellen(verlaufCsvText([zeile("x", "=1+1")], spalten))[3]).toBe("\"'=1+1\"");
  });
  it("le texte ordinaire reste tel quel ; un nombre signé prend l'apostrophe", () => {
    const c = zellen(verlaufCsvText([zeile("Tippfehler, \"Uhrzeit\"")], spalten));
    expect(c[7]).toBe("\"Tippfehler, \"\"Uhrzeit\"\"\"");
    expect(zellen(verlaufCsvText([zeile("-5,50")], spalten))[7]).toBe("\"'-5,50\"");   // fusion : la règle de mod-verlauf (formelStumm) — un nombre signé prend aussi l'apostrophe, que le tableur n'affiche pas
    expect(zellen(verlaufCsvText([zeile("— ")], spalten))[7]).toBe("\"— \"");
  });
});

describe("V3 · une KW qui n'existe pas ne désigne aucune semaine", () => {
  it("2025 n'a que 52 KW : « 2025-W53 » → aucune borne (pas la KW1 de 2026)", () => {
    expect(verlaufSpanne("woche", { woche: "2025-W53" })).toEqual({});
  });
  it("les KW 53 réelles et les autres restent justes", () => {
    expect(verlaufSpanne("woche", { woche: "2026-W53" })).toEqual({ von: "2026-12-28", bis: "2027-01-03" });
    expect(verlaufSpanne("woche", { woche: "2020-W53" })).toEqual({ von: "2020-12-28", bis: "2021-01-03" });
    expect(verlaufSpanne("woche", { woche: "2026-W01" })).toEqual({ von: "2025-12-29", bis: "2026-01-04" });
  });
});

describe("V4 · la correction écrite après la période marque encore sa ligne", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    setVerlaufAkteur({ name: "le propriétaire", rolle: "master" });
  });
  afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

  it("pure : la ligne est marquée, la correction ne s'ajoute pas à la période", () => {
    const orig = { id: "o1", ts: "2026-10-10T08:00:00.000Z", aktion: "a" };
    const korr = { id: "k1", ts: "2026-11-05T08:00:00.000Z", aktion: "eintrag_richtiggestellt", grund: "Tippfehler", details: { art: "korrektur", korrigiert: "o1" } };
    const r = mitKorrekturenDerSpanne([orig], [korr]);
    expect(r).toHaveLength(1);
    expect(r[0].ueberholt).toBe(true);
    expect(r[0].korrigiertDurch[0].id).toBe("k1");
    // une correction déjà dans la période n'est pas doublée
    const r2 = mitKorrekturenDerSpanne([korr, orig], [korr]);
    expect(r2.map((e) => e.id)).toEqual(["k1", "o1"]);
    expect(mitKorrekturenDerSpanne(null, null)).toEqual([]);
  });

  it("de bout en bout (journal du poste) : « Monat 10/2026 » montre la ligne d'octobre corrigée le 05.11", async () => {
    // Deux tranches de jour passées, telles que la rotation n°484 les range.
    const orig = { id: "o-okt", ts: "2026-10-10T08:00:00.000Z", domaene: "lohn", aktion: "stunden_geaendert",
      akteur: "le propriétaire", rolle: "master", vorher: "8", nachher: "9", ref: null, details: null, demo: true };
    const korr = { id: "k-nov", ts: "2026-11-05T08:00:00.000Z", domaene: "lohn", aktion: "eintrag_richtiggestellt",
      akteur: "le propriétaire", rolle: "master", grund: "Tippfehler", vorher: "9", nachher: null,
      ref: { korrigiert: "o-okt" }, details: { art: "korrektur", korrigiert: "o-okt" }, demo: true };
    await sSet(liveTagKey(orig.ts), [orig]);
    await sSet(liveTagKey(korr.ts), [korr]);
    const sp = verlaufSpanne("monat", { monat: "2026-10" });
    const live = await verlaufListe(null, sp);
    expect(live.some((e) => e.id === "k-nov"), "la lecture bornée (OPT-01) ne lit pas novembre").toBe(false);
    const korrListe = await verlaufListeGezielt({ aktionen: ["eintrag_richtiggestellt"] });
    const gezeigt = verlaufSuchen(mitKorrekturenDerSpanne(live, korrListe), { von: sp.von, bis: sp.bis });
    const zeile = gezeigt.find((e) => e.id === "o-okt");
    expect(zeile, "la ligne d'octobre est montrée").toBeTruthy();
    expect(zeile.ueberholt, "elle dit qu'elle a été corrigée").toBe(true);
    expect(gezeigt.some((e) => e.aktion === "eintrag_richtiggestellt"), "la correction de novembre n'entre pas dans octobre").toBe(false);
  });
});
