// ============================================================
//  TRAIN 42 · « FIN DE BAUSTELLE = CLÔTURE DU PROJET » — décision du
//  propriétaire (QCM n°2 du 14.11, 07:29Z).
//
//  CE QUE LE BANC MESURE. La fin d'une Baustelle avait deux sources (dernier
//  jour planifié ; archive de la Baustelle dans les Stammdaten). La clôture du
//  projet (`archiviert` / `archiviertAm`, posée par « Archivieren », réversible)
//  n'était lue nulle part : un projet clôturé dont la Baustelle n'a pas été
//  archivée à la main ne donnait JAMAIS « Baustelle beendet », et le
//  Mietmaterial resté dehors ne remontait pas.
//
//  LA RÈGLE DU 11.11 EST GARDÉE (décision adoptée, bus …sisj point ii) : le
//  plan l'emporte tant qu'il porte un jour ≥ aujourd'hui ; sinon la PLUS
//  ANCIENNE des dates connues — désormais trois. La clôture du projet AJOUTE
//  une date, elle n'en remplace aucune.
//
//  INTERRUPTEUR AUS : la clé de `mieteEndeProjekt.js`. AUS, la réponse est
//  celle du 11.11 au jour près — le dernier cas le prouve sur le MÊME décor.
//  Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../../data/backendFlag.js", () => ({ schalterAn: (k) => globalThis.__t42ende === k }));

import { mieteEndeLeser, mieteHinweiseVoll, mieteKennzahlenVoll } from "../mieteEnde.js";
import { projektAbschlussTag, mieteEndeProjektAbschlussAn, MIETE_ENDE_PROJEKT_SCHALTER } from "../mieteEndeProjekt.js";

const KEY = "material:miete_ende_projekt_abschluss";
const leer = () => ({});
const woche = (monday, titel, von, bis) => ({ monday, blocks: [{ titles: [titel],
  days: Array.from({ length: 7 }, (_, d) => (d >= von && d <= bis ? { uhrzeit: "07:00", kunde: "Muster-Kunde" } : leer())) }] });
const HEUTE = "2026-11-10";
const miete = (x = {}) => ({ id: "m1", bezeichnung: "Minibagger", menge: 1, vermieter: { name: "Muster-Verleih" },
  baustelle: "Bahnhof Nord", beginn: "2026-10-20", rueckgabeGeplant: "2026-12-10", preisArt: "tag", preis: 45,
  nebenkosten: [], status: "im_einsatz", ...x });
const archiv = (name, am) => ({ baustellenArchiv: { [name]: { am, wer: "verwaltung" } } });
const projekt = (x = {}) => ({ id: "p1", pnr: "P-100", titel: "Muster-Projekt", baustellen: ["Bahnhof Nord"],
  archiviert: true, archiviertAm: "2026-11-05T09:00:00+01:00", archiviertVon: "verwaltung", ...x });
const arten = (h) => h.map((x) => x.art);

beforeEach(() => { globalThis.__t42ende = KEY; });   // EIN ; le cas AUS la remet à null

describe("la clôture du projet est une troisième date de fin", () => {
  it("projet clôturé, Baustelle NON archivée, aucun jour au plan → « Baustelle beendet » au jour de la clôture", () => {
    const L = mieteEndeLeser([], null, HEUTE, [projekt()]);
    expect(L.ende("Bahnhof Nord")).toBe("2026-11-05");
    expect(arten(mieteHinweiseVoll(miete(), HEUTE, L))).toContain("baustelle_beendet");
  });

  it("sans la clôture, le même décor ne donnait aucune fin — c'est le trou que l'item ferme", () => {
    const L = mieteEndeLeser([], null, HEUTE, null);
    expect(L.ende("Bahnhof Nord")).toBe("");
    expect(arten(mieteHinweiseVoll(miete(), HEUTE, L))).not.toContain("baustelle_beendet");
  });

  it("le plan l'emporte encore : projet clôturé mais un jour planifié le 13.11 → aucune fin", () => {
    const w = [woche("2026-11-09", "Bahnhof Nord", 4, 4)];   // vendredi 13.11
    const L = mieteEndeLeser(w, null, HEUTE, [projekt()]);
    expect(L.ende("Bahnhof Nord")).toBe("2026-11-13");
    expect(arten(mieteHinweiseVoll(miete(), HEUTE, L))).not.toContain("baustelle_beendet");
  });

  it("plan passé le 30.10 et clôture le 05.11 → la plus ancienne des deux", () => {
    const w = [woche("2026-10-26", "Bahnhof Nord", 4, 4)];   // vendredi 30.10
    expect(mieteEndeLeser(w, null, HEUTE, [projekt()]).ende("Bahnhof Nord")).toBe("2026-10-30");
  });

  it("archive de la Baustelle le 08.11 et clôture du projet le 05.11 → la plus ancienne des trois", () => {
    const L = mieteEndeLeser([], archiv("Bahnhof Nord", "2026-11-08T08:00:00+01:00"), HEUTE, [projekt()]);
    expect(L.ende("Bahnhof Nord")).toBe("2026-11-05");
    const L2 = mieteEndeLeser([], archiv("Bahnhof Nord", "2026-11-02T08:00:00+01:00"), HEUTE, [projekt()]);
    expect(L2.ende("Bahnhof Nord")).toBe("2026-11-02");
  });

  it("projet repris de l'archive (« Aus dem Archiv holen ») → sa date disparaît", () => {
    const repris = projekt({ archiviert: false, archiviertAm: null, archiviertVon: null });
    expect(mieteEndeLeser([], null, HEUTE, [repris]).ende("Bahnhof Nord")).toBe("");
  });

  it("un projet qui ne porte pas cette Baustelle ne la termine pas", () => {
    const autre = projekt({ id: "p2", baustellen: ["Hafen West"] });
    expect(mieteEndeLeser([], null, HEUTE, [autre]).ende("Bahnhof Nord")).toBe("");
  });

  it("le nom est normalisé comme ailleurs : espaces resserrées, casse ignorée", () => {
    const p = projekt({ baustellen: ["  bahnhof   NORD "] });
    expect(projektAbschlussTag([p], "Bahnhof Nord")).toBe("2026-11-05");
    expect(projektAbschlussTag([p], "")).toBe("");
  });

  it("deux projets clôturés sur la même Baustelle → la clôture la plus ancienne", () => {
    const a = projekt({ id: "pa", archiviertAm: "2026-11-07T09:00:00+01:00" });
    const b = projekt({ id: "pb", archiviertAm: "2026-11-03T09:00:00+01:00" });
    expect(projektAbschlussTag([a, b], "Bahnhof Nord")).toBe("2026-11-03");
  });

  it("une clôture sans date lisible ne termine rien", () => {
    expect(projektAbschlussTag([projekt({ archiviertAm: null })], "Bahnhof Nord")).toBe("");
    expect(projektAbschlussTag([projekt({ archiviertAm: "n'importe quoi" })], "Bahnhof Nord")).toBe("");
    expect(projektAbschlussTag(null, "Bahnhof Nord")).toBe("");
  });

  it("le signal change de nature dans l'en-tête : « nicht im Plan » devient « Baustelle beendet »", () => {
    // Sans la clôture, cette location comptait déjà comme « fällig », mais par
    // le signal (iii) « Baustelle nicht (mehr) im Plan » — un doute, pas une fin.
    const sans = mieteKennzahlenVoll([miete()], HEUTE, mieteEndeLeser([], null, HEUTE, null));
    expect(sans.nichtImPlan).toBe(1);
    expect(sans.faellig).toBe(1);
    const k = mieteKennzahlenVoll([miete()], HEUTE, mieteEndeLeser([], null, HEUTE, [projekt()]));
    expect(k.nichtImPlan).toBe(0);
    expect(k.faellig).toBe(1);
    expect(k.baustelleBeendet).toBe(1);
    expect(sans.baustelleBeendet).toBe(0);
  });

  it("la clôture du projet se comporte EXACTEMENT comme l'archive de la Baustelle au même jour", () => {
    // Y compris là où le juge du 11.11 décide déjà : location rendue, location
    // archivée, location ordinaire. L'item ajoute une date, pas une seconde règle.
    const parProjekt = mieteEndeLeser([], null, HEUTE, [projekt()]);
    const parArchiv = mieteEndeLeser([], archiv("Bahnhof Nord", "2026-11-05T09:00:00+01:00"), HEUTE, null);
    expect(parProjekt.ende("Bahnhof Nord")).toBe(parArchiv.ende("Bahnhof Nord"));
    for (const m of [miete(), miete({ rueckgabeIst: "2026-11-02" }), miete({ archiviert: true }), miete({ baustelle: "" })])
      expect(mieteHinweiseVoll(m, HEUTE, parProjekt)).toEqual(mieteHinweiseVoll(m, HEUTE, parArchiv));
    expect(mieteKennzahlenVoll([miete()], HEUTE, parProjekt)).toEqual(mieteKennzahlenVoll([miete()], HEUTE, parArchiv));
  });
});

describe("l'interrupteur", () => {
  it("AUS : le même décor redonne l'app du 11.11, au jour près", () => {
    globalThis.__t42ende = null;
    const L = mieteEndeLeser([], null, HEUTE, [projekt()]);
    expect(L.ende("Bahnhof Nord")).toBe("");
    expect(arten(mieteHinweiseVoll(miete(), HEUTE, L))).not.toContain("baustelle_beendet");
    const w = [woche("2026-10-26", "Bahnhof Nord", 4, 4)];
    expect(mieteEndeLeser(w, archiv("Bahnhof Nord", "2026-11-08T08:00:00+01:00"), HEUTE, [projekt()]).ende("Bahnhof Nord")).toBe("2026-10-30");
  });

  it("la clé est AUS par défaut, EIN seulement sur son nom, et n'est écrite que dans son module", async () => {
    expect(MIETE_ENDE_PROJEKT_SCHALTER).toBe(KEY);
    globalThis.__t42ende = null;
    expect(mieteEndeProjektAbschlussAn()).toBe(false);
    globalThis.__t42ende = "material:autre_chose";
    expect(mieteEndeProjektAbschlussAn()).toBe(false);
    globalThis.__t42ende = KEY;
    expect(mieteEndeProjektAbschlussAn()).toBe(true);

    const fs = await import("node:fs"); const path = await import("node:path");
    const wurzel = path.resolve(__dirname, "..");
    const traegt = [];
    const gehen = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__") gehen(f); continue; }
      if (!/\.(js|jsx)$/.test(e.name)) continue;
      if (fs.readFileSync(f, "utf8").includes(KEY)) traegt.push(path.basename(f));
    } };
    gehen(wurzel);
    expect(traegt).toEqual(["mieteEndeProjekt.js"]);
  });
});
