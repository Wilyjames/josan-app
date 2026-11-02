// ============================================================
//  27.10.2026 · audit FG n°14 — LE DOUBLE CLIC « DURCHGEFÜHRT » ÉCRIVAIT
//  DEUX FOIS.
//
//  Scénario : l'Einsatzleitung clique deux fois sur ✓ « durchgeführt » de la
//  FG d'Anton (FgVorschlaege.jsx). Le bouton n'avait aucun verrou, et
//  `durchgefuehrtSetzen` réécrivait la pièce à chaque appel : deux lignes
//  « durchgefuehrt » au Verlauf pour un seul trajet. Même chose pour
//  « Durchführung zurücknehmen » rejoué.
//
//  Attendu : si `durchgefuehrt` vaut déjà `!!ja`, la porte rend la FG telle
//  quelle (rien d'écrit, rien de tracé) ; le bouton porte un verrou (ref)
//  pendant que la promesse court.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const FG = () => ({ datum: "2026-08-10", baustelle: "Frankfurt West", plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }] });
const zeilen = async (id, aktion) => (await verlaufListe("fahrgemeinschaft"))
  .filter((x) => x.ref === id && x.aktion === aktion);

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("27.10.2026 · n°14 — un trajet, une ligne « durchgeführt »", () => {
  it("deux clics = une ligne au Verlauf", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, "EL");
    const zwei = await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, "EL");
    expect(zwei.durchgefuehrt).toBe(true);
    expect((await zeilen(fg.id, "durchgefuehrt")).length).toBe(1);
  });

  it("« zurücknehmen » rejoué = une ligne aussi ; un trajet jamais marqué ne se « reprend » pas", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, false, "EL");
    expect((await zeilen(fg.id, "durchfuehrung_zurueckgenommen")).length).toBe(0);
    await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, "EL");
    await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, false, "EL");
    await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, false, "EL");
    expect((await zeilen(fg.id, "durchfuehrung_zurueckgenommen")).length).toBe(1);
  });

  it("le bouton ✓ « durchgeführt » porte un verrou", () => {
    const src = readFileSync(join(ICI, "..", "components", "FgVorschlaege.jsx"), "utf8");
    const bloc = src.slice(src.indexOf('data-geste="durchgefuehrt"'), src.indexOf('{tt("durchgeführt")}'));
    expect(bloc.length).toBeGreaterThan(100);
    expect(bloc).toMatch(/durchVerrou\.current\.has\(f\.id\)\) return;/);
    expect(bloc).toMatch(/finally \{ durchVerrou\.current\.delete\(f\.id\); \}/);
  });
});
