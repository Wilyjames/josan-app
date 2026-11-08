// ============================================================
//  30.10.2026 — QCM-Los LOS-DOC1 : Texte nach den Antworten des Inhabers
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md). Jede Antwort ist hier ein
//  Wortlaut, der geprüft wird. Rot auf der Basis, grün auf dem Kopf.
//
//   KL.1    a) Garder et documenter  — Lohnbuch beim Monatsabschluss mit „master“
//   K05.23  a) Aucun               — Rechte nur aus dem Profil, keine Kontoeinstellungen
//   K24.8   a) Allemand seul       — Beschreibung: Oberfläche nur Deutsch
//   K11.15  a) Garder l'IA         — Schirmsatz und Beschreibung nennen die KI
//   K16.3b  a) Oui, pas de formulaire salarié — Disposition ergänzt im Kasten
//   K25.6   a) Corriger            — iOS: vorbereitet, nicht gebaut
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
// Zeilenumbrüche der Beschreibung (Fließtext, auf ~115 Zeichen umbrochen) glätten.
const BESCHREIBUNG = lies("../../docs/COCKPIT-TEST/beschreibung.txt").replace(/\s+/g, " ");
const SCHIRM = lies("../modules/assistent/components/AssistentFrage.jsx");

describe("QCM LOS-DOC1 · Texte", () => {
  it("KL.1 — das Monatsbuch beim Abschluss: Lohnbuch mit Rolle „master“, mit Beträgen, Fassung ohne Beträge daneben", () => {
    expect(BESCHREIBUNG).toContain("Monatsbuch beim Abschluss");
    expect(BESCHREIBUNG).toMatch(/Das Lohnbuch wird dabei immer mit der Rolle „master“ \(Administrator\) aufgebaut/);
    expect(BESCHREIBUNG).toContain("gleichgültig wer den Monat schließt");
    expect(BESCHREIBUNG).toContain("Fassung ohne Beträge");
  });

  it("KL.1 — die Doku stimmt mit dem Code: monatArchivieren baut jedes Buch mit drole „master“", () => {
    const repo = lies("../modules/dokumentation/repository.js");
    expect(repo).toMatch(/art: "monat", datum, drole: "master"/);
  });

  it("K05.23 — Rechte ergeben sich nur aus dem Profil, nicht aus Kontoeinstellungen", () => {
    expect(BESCHREIBUNG).toContain("Maßgeblich ist allein die aktuelle Rollenmatrix");
    expect(BESCHREIBUNG).toContain("nicht aus Kontoeinstellungen");
    expect(BESCHREIBUNG).not.toContain("gegebenenfalls zulässige Kontoeinstellungen");
  });

  it("K24.8 — die Oberfläche ist nur Deutsch; sechs Sprachen nur auf der Download-Seite", () => {
    expect(BESCHREIBUNG).toContain("ausschließlich deutsch");
    expect(BESCHREIBUNG).toContain("Nur die Download- und Installationsseite ist in sechs Sprachen verfügbar");
    expect(BESCHREIBUNG).not.toContain("Die Oberfläche unterstützt Deutsch, Französisch");
    expect(BESCHREIBUNG).not.toContain("Sechs Sprachen Die Oberfläche");
  });

  it("K11.15 — der Schirmsatz des Assistenten nennt die KI und nicht mehr „ohne externes Sprachmodell“", () => {
    expect(SCHIRM).toContain("Erkennung in der App; unverstandene Sätze formuliert eine KI um. Die Antwort entsteht aus den Daten der App.");
    expect(SCHIRM).not.toContain("ohne externes Sprachmodell");
  });

  it("K11.15 — die Beschreibung nennt die KI-Umformulierung (nur dieser Satz verlässt das Haus)", () => {
    expect(BESCHREIBUNG).toContain("formuliert eine KI ihn um");
    expect(BESCHREIBUNG).toContain("nur dieser Satz verlässt, pseudonymisiert, das Haus");
    expect(BESCHREIBUNG).not.toContain("verwendet lokale Erkennungsmuster und Formulierungen");
  });

  it("K16.3b — Ergänzungen vor Ort trägt die Disposition im Kasten ein, Mitarbeiter haben kein Formular", () => {
    expect(BESCHREIBUNG).toContain("trägt die Disposition die Ergänzung im Kasten der Baustelle ein");
    expect(BESCHREIBUNG).toContain("Mitarbeiter haben dafür kein eigenes Formular");
    expect(BESCHREIBUNG).not.toContain("Ergänzungen sind möglich, wenn vor Ort mehr benötigt");
  });

  it("K25.6 — iOS: nur Konfiguration und Pakete, vorbereitet und nicht gebaut", () => {
    expect(BESCHREIBUNG).toContain("Für iOS bestehen nur Konfiguration und Pakete (vorbereitet, nicht gebaut)");
    expect(BESCHREIBUNG).not.toContain("Integrationsbausteine für iOS");
  });
});
