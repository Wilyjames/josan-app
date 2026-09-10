// ============================================================
//  10.09.2026 · VT10F-G1-004 — NUR DIE EIGENE SCHICHT.
//
//  BEFUND (vt10f-g1-bestaetigung.test.js, §5 du contrat) : `antwort()` ne
//  lisait ni le profil ni l'identité de l'appelant — n'importe quel acteur
//  pouvait répondre au nom d'un autre Mitarbeiter, sans procuration.
//  Réparé à la frontière repository (`repository.js#antwortRechtFehler`) :
//   · le Mitarbeiter répond pour SA Schicht, pas pour celle d'un tiers ;
//   · un profil de disposition répond « à la place » s'il a le domaine
//     `bestaetigung`, surcharge SCHREIBRECHTE des Stammdaten comprise ;
//   · sans acteur, ou avec une simple étiquette `rolle` sans code `drole`,
//     la porte passe comme avant — le doute ne refuse jamais.
//  L'acteur est celui du journal (`setVerlaufAkteur`), posé par App.jsx au
//  login (avec `drole` depuis le 10.09) et par `alsAkteur` dans les bancs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { _resetDemo } from "../../notifications/repository.js";
import { bestaetigungRepository, CONF2_KEY } from "../repository.js";
import { wKey } from "../logic.js";

const TAG = "21.09-27.09.26";
const T01 = "T01 Adrian Kessler";
const T02 = "T02 Camille Perrin";
const KEY = "b0:t0:p0";
const antwortFuer = (name, status = "bestaetigt") => bestaetigungRepository.antwort({
  tag: TAG, name, schichtKey: KEY, status, snap: {}, quelle: "app",
  grund: status === "abgelehnt" ? "VT10F-G1-004" : undefined,
});
const eintrag = async (name) => (((await sGet(CONF2_KEY, {}))[wKey(TAG, name)] || { schichten: {} }).schichten)[KEY];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur(null);
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("① le Mitarbeiter — sa Schicht oui, celle d'un tiers non", () => {
  it("T02 ne répond pas pour T01 : refus nommé, rien n'est écrit", async () => {
    setVerlaufAkteur({ name: T02, drole: "mitarbeiter" });
    await expect(antwortFuer(T01)).rejects.toThrow(/eigene Schicht/);
    expect(await eintrag(T01), "aucune entrée créée pour T01").toBeUndefined();
  });

  it("T01 répond pour T01 — la porte passe, l'entrée existe", async () => {
    setVerlaufAkteur({ name: T01, drole: "mitarbeiter" });
    await antwortFuer(T01);
    expect((await eintrag(T01)).st).toBe("bestaetigt");
  });

  it("le nom se compare comme la maison le compare (gleicherName) — casse et espaces ne refusent pas", async () => {
    setVerlaufAkteur({ name: "  t01 adrian   kessler ", drole: "mitarbeiter" });
    await antwortFuer(T01);
    expect((await eintrag(T01)).st).toBe("bestaetigt");
  });

  it("la semaine entière (wocheBestaetigen) porte la même garde", async () => {
    setVerlaufAkteur({ name: T02, drole: "mitarbeiter" });
    await expect(bestaetigungRepository.wocheBestaetigen({ tag: TAG, name: T01, faellige: [], alleSchichten: [] }))
      .rejects.toThrow(/eigene Schicht/);
  });
});

describe("② la disposition — le domaine `bestaetigung` décide, surcharge comprise", () => {
  it("l'Einsatzleitung répond à la place de T01 ; le Statistiker non", async () => {
    setVerlaufAkteur({ name: "Einsatz", drole: "einsatzleiter" });
    await antwortFuer(T01);
    expect((await eintrag(T01)).st).toBe("bestaetigt");
    setVerlaufAkteur({ name: "Stat", drole: "statistiker" });
    await expect(antwortFuer(T02)).rejects.toThrow(/Berechtigung/);
    expect(await eintrag(T02)).toBeUndefined();
  });

  it("la surcharge SCHREIBRECHTE des Stammdaten retire l'Einsatzleitung et donne la Verwaltung", async () => {
    setSchreibRechteAktuell({ bestaetigung: ["verwaltung"] });
    setVerlaufAkteur({ name: "Einsatz", drole: "einsatzleiter" });
    await expect(antwortFuer(T01)).rejects.toThrow(/Berechtigung/);
    setVerlaufAkteur({ name: "Verw", drole: "verwaltung" });
    await antwortFuer(T01);
    expect((await eintrag(T01)).st).toBe("bestaetigt");
  });
});

describe("③ le doute ne refuse jamais", () => {
  it("sans acteur (machine, rejeu) la porte passe", async () => {
    setVerlaufAkteur(null);
    await antwortFuer(T01);
    expect((await eintrag(T01)).st).toBe("bestaetigt");
  });

  it("une étiquette `rolle` sans code `drole` (bancs anciens) passe aussi", async () => {
    setVerlaufAkteur({ name: "Quelqu'un", rolle: "Einsatzplanung" });
    await antwortFuer(T01);
    expect((await eintrag(T01)).st).toBe("bestaetigt");
  });
});
