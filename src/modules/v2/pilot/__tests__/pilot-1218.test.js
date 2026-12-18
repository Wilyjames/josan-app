// ============================================================
//  V2 · PILOT (AUDIT §17, 18.12.2026) — banc de concept:v2_pilot_1218 : AUS = rien (personne n'importe le module),
//  P1 fiche d'une différence (17.4), P2 différences V1/V2 (17.3), P3 suspension (17.3), P4 passage (17.4).
// ============================================================
import { execFileSync } from "node:child_process";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import {
  V2_PILOT, pilotAn, PHASEN, GRUENDE, abweichungenFinden, abweichungPruefen, aussetzenPruefen, passageEntscheiden, pilotStand,
} from "../pilot1218.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
afterEach(() => schalterLeserSetzen(null));

const voll = (x = {}) => ({
  id: "A", vorschlagV1: "SI · X", varianteV2: "SI · offen", versionen: { Wochenplan: "v7" },
  entscheidung: { grund: "konflikt", begruendung: "X kann nicht zwei Nächte", wer: "Disposition" }, ...x,
});

describe("V2 · PILOT · clé AUS", () => {
  it("la clé est AUS par défaut et pilotStand ne calcule rien", () => {
    expect(V2_PILOT).toBe("concept:v2_pilot_1218");
    expect(pilotAn()).toBe(false);
    expect(pilotStand({ zeilen: [{ id: "A", v1: "gedeckt", v2: "nicht_moeglich" }] })).toBe(null);
  });
  it("seuls les fichiers du branchement C2-PILOT-BRANCHE importent le module (hors bancs) : AUS = app identique", () => {
    // C2-PILOT-BRANCHE (F36) : la carte de l'écran Pilot (porte pilotAn, AUS → null) et son modèle pur ; personne d'autre.
    let out = "";
    try { out = execFileSync("git", ["grep", "-l", "pilot1218", "--", "src"], { cwd: WURZEL, encoding: "utf8" }); } catch { out = ""; }
    const nutzer = out.split("\n").filter(Boolean).filter((f) => !f.includes("/__tests__/") && f !== "src/modules/v2/pilot/pilot1218.js");
    expect(nutzer.sort()).toEqual(["src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx", "src/modules/v2/pilot/branche.js"]);
  });
  it("AN : le bilan est rendu", () => {
    const s = pilotStand({ zeilen: [{ id: "A", v1: "gedeckt", v2: "bereit" }], befunde: {} }, { an: () => true });
    expect(s.vergleich.gleich).toBe(1);
    expect(s.aussetzen.urteil).toBe("unklar");
    expect(s.passage.naechste).toBe("lesepilot");
  });
});

describe("V2 · PILOT · 17.3 phases et différences V1/V2", () => {
  it("cinq phases, dans l'ordre du concept", () => {
    expect(PHASEN.map((p) => p.key)).toEqual(["referenz", "vergleich", "lesepilot", "vorbereitung", "ausweitung"]);
  });
  it("même cran = égal ; V2 plus strict ou plus doux est dit ; « nicht beurteilbar » à part, jamais égal", () => {
    const r = abweichungenFinden([
      { id: "A", v1: "gedeckt", v2: "bereit" },
      { id: "B", v1: "gedeckt", v2: "nicht_moeglich" },
      { id: "C", v1: "luecke", v2: "zu_bestaetigen" },
      { id: "D", v1: "nicht_beurteilbar", v2: "bereit" },
      { id: "E", v1: "zu_bestaetigen", v2: "bereit", wichtig: false },
    ]);
    expect(r.gleich).toBe(1);
    expect(r.nichtVergleichbar).toEqual(["D"]);
    expect(r.abweichungen).toEqual([
      { id: "B", v1: "gedeckt", v2: "nicht_moeglich", richtung: "v2_strenger", wichtig: true },
      { id: "C", v1: "luecke", v2: "zu_bestaetigen", richtung: "v2_milder", wichtig: true },
      { id: "E", v1: "zu_bestaetigen", v2: "bereit", richtung: "v2_milder", wichtig: false },
    ]);
  });
});

describe("V2 · PILOT · 17.4 fiche d'une différence", () => {
  it("les six motifs du concept", () => {
    expect(Object.keys(GRUENDE)).toEqual(["umfang", "daten", "regel", "konflikt", "loesung", "erklaerung"]);
  });
  it("fiche complète (conflit réel : pas de correction à rejouer)", () => {
    expect(abweichungPruefen(voll())).toEqual({ id: "A", vollstaendig: true, fehlt: [], grund: "Echter Konflikt", korrektur: false, nachgespielt: "nicht noetig" });
  });
  it("ce qui manque est nommé, rien n'est complété", () => {
    const r = abweichungPruefen({ id: "B", entscheidung: { grund: "irgendwas" } });
    expect(r.vollstaendig).toBe(false);
    expect(r.fehlt).toEqual(["Heutiger Vorschlag fehlt", "V2-Variante fehlt", "Gelesene Versionen fehlen", "Grund nicht eingeordnet", "Begründung fehlt", "Verantwortliche Person fehlt"]);
  });
  it("une correction se rejoue avec le cas qui l'a révélée : absent ou rouge → incomplet", () => {
    const regel = voll({ entscheidung: { grund: "regel", begruendung: "Ruhezeit falsch", wer: "Disposition" } });
    expect(abweichungPruefen(regel).fehlt).toEqual(["Korrektur nicht mit dem auslösenden Fall nachgespielt"]);
    expect(abweichungPruefen({ ...regel, nachgespielt: { fall: "R04", ergebnis: "rot" } }).nachgespielt).toBe("rot");
    expect(abweichungPruefen({ ...regel, nachgespielt: { fall: "R04", ergebnis: "gruen" } }).vollstaendig).toBe(true);
  });
});

describe("V2 · PILOT · 17.3 suspension et 17.4 passage", () => {
  it("un seul cas constaté suspend ; quatre zéros lus → weiter ; une mesure absente → unklar, jamais 0", () => {
    expect(aussetzenPruefen({ geschuetztVerschoben: 0, doppelteWirkung: 1, vertraulichSichtbar: 0, simulationSchreibt: 0 }))
      .toEqual({ aussetzen: true, gruende: ["Eine Anfrage hat zwei Wirkungen erzeugt (1×)"], nichtGemessen: [], urteil: "aussetzen" });
    expect(aussetzenPruefen({ geschuetztVerschoben: 0, doppelteWirkung: 0, vertraulichSichtbar: 0, simulationSchreibt: 0 }).urteil).toBe("weiter");
    const u = aussetzenPruefen({ geschuetztVerschoben: 0, doppelteWirkung: 0, vertraulichSichtbar: null });
    expect(u.urteil).toBe("unklar");
    expect(u.nichtGemessen).toEqual(["Ein vertrauliches Dossier war ohne Recht sichtbar: nicht gemessen", "Eine Simulation hat echte Daten verändert: nicht gemessen"]);
  });
  it("préparation seulement si cas critiques expliqués, recettes vertes et arrêt testé", () => {
    expect(passageEntscheiden({ abweichungen: [voll()], recetteGruen: true, stoppGetestet: true })).toEqual({ naechste: "vorbereitung", gruende: [], offen: 0 });
    expect(passageEntscheiden({ abweichungen: [{ id: "X" }, { id: "Y", wichtig: false }], recetteGruen: false })).toEqual({
      naechste: "lesepilot", offen: 1,
      gruende: ["1 wichtige Abweichung nicht erklärt", "Tests des Umfangs nicht grün", "Stopp-Test: nicht gemessen"],
    });
  });
});
