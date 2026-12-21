// Repris par rev-zeitbefund 1111 (sans .rouge, VERT après correction) — constat d'origine : une Ist-Zeit « 07:00 – 07:00 » (début = fin, 0 h) s'enregistre sans un mot (« Gespeichert. », « ✓ geprüft −8:00 ») et peut être freigegeben — à verdir par la correction dans src/modules/zeitbefund/repository.js:459-466 (istSetzen) et src/modules/zeitbefund/components/Zeiterfassung.jsx:1159-1164 (bouton Speichern)
// ============================================================
//  PARCOURS 062 · Geschäftsführung · heures (11.11.2026).
//
//  GESTE JOUÉ AU NAVIGATEUR (build local, monde PGlite, compte chefin) :
//  Lohn & Gehalt › Lohn-Monat › 🕐 Zeiterfassung › Karlsruhe Gbf ›
//  « ARVID BRACHFELD 07:00–15:00 » : Ist von 07:00, Ist bis 07:00 → « Speichern »
//  → toast « Gespeichert. », la ligne dit « ✓ geprüft −8:00 ». Une faute de
//  frappe (la fin oubliée) devient une Ist-Zeit de zéro heure, marquée
//  « geprüft », que « Freigeben » enverrait au Leistungsnachweis et au Lohn.
//
//  ATTENDU : début = fin n'est pas une durée — la porte refuse en le disant
//  (« Beginn und Ende sind gleich — bitte die Ist-Zeit prüfen. ») et
//  n'écrit rien ; l'écran garde le bouton fermé avec ce titre. Une Schicht
//  de nuit (22:15 → 06:45) reste acceptée (témoin).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { eKey } from "../../modules/zeitbefund/adapter.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const TAG = "09.11-15.11.26";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const K = eKey(TAG, 0, 0, 0);
const setzen = (von, bis) => zeitbefundRepository.istSetzen({ sid: "sid-p062-ist", tag: "2026-11-09",
  person: { name: "Fabi Erfunden" }, ort: ORT, von, bis, planNetto: 450,
  akteur: "Geschäftsführung (erfunden)", rolle: "chefin", kanal: "lohn" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("P062 · une Ist-Zeit de zéro heure n'est pas une Ist-Zeit", () => {
  it("07:00 → 07:00 est refusé, et rien n'est écrit", async () => {
    let fehler = null;
    try { await setzen("07:00", "07:00"); } catch (e) { fehler = e; }
    expect(fehler, "la porte doit dire que début et fin sont égaux").not.toBeNull();
    expect((await sGet("state:ist", {}))[K], "aucune Ist-Zeit écrite").toBeUndefined();
  });

  it("témoin vert : une nuit 22:15 → 06:45 s'enregistre", async () => {
    await setzen("22:15", "06:45");
    expect((await sGet("state:ist", {}))[K]).toMatchObject({ von: "22:15", bis: "06:45" });
  });
});
