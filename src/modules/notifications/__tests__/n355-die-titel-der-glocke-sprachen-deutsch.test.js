// ============================================================
//  DÉFAUT n°355 — LES TITRES DE LA CLOCHE NE PARLAIENT QU'ALLEMAND.
//
//  File v6, l.245 (tranche 2) : le centre de notifications rend
//  tt(n.titel) et tt(n.text) — le SITE demande le dictionnaire — mais
//  35 titres de notifications réelles, portés en dur par les
//  repositories (.js, invisibles du gardien i18n.coverage), n'avaient
//  d'entrée dans AUCUNE des cinq langues : la cloche affichait
//  l'allemand partout.
//
//  LA LISTE PINNÉE CI-DESSOUS EST LE RÉSULTAT DE LA RELECTURE DU
//  27.08, pièce par pièce (KLASSIFIZIERUNG-L245.md) : les titres émis
//  par les envois RÉELS de antraege, durchfuehrung, fahrgemeinschaft,
//  fuhrpark, kraftstoff, notation, notifications/ereignisse, unterkunft
//  — les semis (P-TEST17, réponses témoins, historiques de démonstration)
//  en sont EXCLUS, comme les 12 titres déjà couverts par la table
//  manuelle (Material geplant, Baustelle storniert…). Même précédent
//  que les listes LOT_L207/L208 du n°337 : un pin de relecture, daté.
//  ⚠ Le gardien i18n.coverage n'est pas élargi (règle l.245).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import auto from "../../../i18n.auto.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const CENTRE = readFileSync(join(RACINE, "src", "modules", "notifications", "components", "NotificationCenter.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

// Relecture du 27.08 — les 35 titres réels alors sans entrée.
const TITRES_RELUS = [
  "Schichttausch — deine Zusage fehlt",
  "Schichttausch — beide sind einverstanden",
  "Rückfrage zu deinem Antrag",
  "Schichttausch genehmigt — jetzt im Plan eintragen",
  "Vorschuss genehmigt — vom Lohn abziehen",
  "Schichttausch eingetragen — dein Plan hat sich geändert",
  "Vorschuss vom Lohn abgezogen",
  "Schicht als NICHT durchgeführt erfasst",
  "Deine Fahrgemeinschaft hat ein Problem",
  "Fahrgemeinschaft-Problem",
  "Fahrzeug zugeordnet",
  "Fahrzeug nicht mehr zugeordnet",
  "Fahrzeug-Anfrage",
  "Fahrzeug-Anfrage beantwortet",
  "Panne gemeldet",
  "Reparatur veranlasst",
  "Reparatur-Rechnung zur Freigabe",
  "Fahrzeug wieder einsatzbereit",
  "Fahrzeug wieder verfügbar",
  "Tankbeleg eingereicht — bitte prüfen",
  "Kraftstoff-Anfrage abgelehnt",
  "Tankbeleg korrigiert",
  "Abzug vom Lohn vorgeschlagen",
  "Lohnabzug bestätigt",
  "Lohnabzug abgelehnt",
  "Tankbeleg fehlt — bitte einreichen",
  "Antwort zum Tankbeleg",
  "Nachricht zu deinem Tankbeleg",
  "Kraftstoff zurückzahlen",
  "Stellungnahme erbeten",
  "Stellungnahme abgeschlossen",
  "Unterkunft zugewiesen",
  "Belegung ohne Mitarbeiter-Konto",
  "Unterkunft-Vertrag beendet",
  "keine Kapazität hinterlegt",
];

describe("n°355 · UNIT — chaque titre relu porte ses cinq langues", () => {
  it("① les 35 titres de la relecture ont une entrée dans chaque langue", () => {
    expect(TITRES_RELUS.length).toBe(35);
    for (const langue of LANGUES)
      for (const t of TITRES_RELUS)
        expect(auto[langue], `${langue} · ${t}`).toHaveProperty(t);
  });

  it("② chaque traduction diffère de la clé — jamais une copie de l'allemand", () => {
    for (const langue of LANGUES)
      for (const t of TITRES_RELUS)
        expect(auto[langue][t], `${langue} · ${t}`).not.toBe(t);
  });
});

describe("n°355 · KETTE — la cloche demande le dictionnaire", () => {
  it("③ NotificationCenter rend tt(n.titel) et tt(n.text), jamais les valeurs nues", () => {
    expect(CENTRE).toMatch(/\{tt\(n\.titel\)\}/);
    expect(CENTRE).toMatch(/\{tt\(n\.text\)\}/);
  });
});
