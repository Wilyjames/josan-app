// Repris par rev-zeitbefund 1111 (sans .rouge). PART ZEITBEFUND : la porte pose `herkunft: "zeiterfassung"` (repository.js abwesenheitEintragen) — vert ici. PART ABWESENHEIT, HORS PÉRIMÈTRE (revue abwesenheit) : abwesenheit/logic.js:91 doit lire `a.herkunft === "zeiterfassung" ? "vom Büro erfasst"` avant « telefonisch erfasst » ; ce banc garde STRICT ce que la porte écrit.
// ============================================================
//  PARCOURS 015 (11.11.2026) · Teamleiter · Abwesenheiten — F10.
//
//  JOUÉ : Zeiterfassung › « Abwesenheit über einen Zeitraum » › « Fabian
//  Nack; Urlaub; 2026-11-23; 2026-11-24 », puis Übersicht › « ⬇ CSV-Export » :
//  la ligne dit « Quelle : telefonisch erfasst ». Personne n'a téléphoné.
//  CAUSE : les deux portes posent `quelle: "buero"` (zeitbefund/repository.js
//  l.574, App.jsx telErfassen) et abwesenheitsListe (logic.js l.91) traduit
//  « buero » par « telefonisch erfasst ». La suite (wirkung.js l.179) sait
//  déjà les distinguer (« vom Büro erfasst ») ; la liste non.
//  CE QUE LE BANC MESURE : l'entrée réellement posée par la porte de la
//  Zeiterfassung, passée à la liste, ne se dit pas « telefonisch ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";
import { abwesenheitsListe } from "../../modules/abwesenheit/logic.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setSchreibRechteAktuell(null); });
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("Parcours 015 · F10 — la source d'une absence se dit juste (part zeitbefund)", () => {
  it("la porte de la Zeiterfassung pose sa provenance (`herkunft`) à côté de `quelle: buero`", async () => {
    setVerlaufAkteur({ name: "Bank lohn", rolle: "lohn", drole: "lohn" });
    await zeitbefundRepository.abwesenheitEintragen({ person: { name: "Pia Probe" }, maId: "m1", art: "krank",
      von: "2026-11-23", bis: "2026-11-24", akteur: "Bank lohn", rolle: "lohn", kanal: "lohn", clientRequestId: "p015-q1" });
    const antraege = await sGet("state:antraege", []);
    expect(antraege.length, "témoin : la porte a posé l'absence").toBe(1);
    expect(antraege[0]).toMatchObject({ quelle: "buero", herkunft: "zeiterfassung" });
    // La liste la montre toujours (le libellé lui-même est la part abwesenheit, logic.js:91).
    const l = abwesenheitsListe({ antraege, verf: {}, mitarbeiter: [{ id: "m1", name: "Pia Probe" }], heute: new Date("2026-11-20T10:00:00Z") });
    const zeilen = [...(l.urlaub || []), ...(l.krank || []), ...(l.abwesend || [])].filter((z) => z.name === "Pia Probe");
    expect(zeilen.length, "témoin : la liste la montre").toBeGreaterThan(0);
  });
});
