// ============================================================
//  30.10.2026 · Audit Bereich 19 (Stammdaten), K3-Paket „Verwaltung mittel“
//
//  Reine Logik für den Stammdaten-Schirm (App.jsx, Funktion `Stammdaten`):
//    · 19-M2  Reihenfolge und Sprungleiste: Mitarbeiter zuerst ;
//    · 19-K2  der Demo-Modus steht am Ende, nicht oben ;
//    · 19-K1  „Ziel-Stunden/Woche“: ein leeres oder unsinniges Feld wird
//             nicht mehr still zu 40, es bleibt beim gespeicherten Wert ;
//    · 19-K4  eine Zeile sagt, was der Nutzer hier ändern darf und was nur
//             lesen.
//  Die Reihenfolge wirkt über CSS `order` (der Schirm ist eine Flex-Spalte).
//  Abschnitte ohne Eintrag behalten ihre Stelle im Quelltext.
// ============================================================

import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";

// 019-F1/F2 : un seul juge pour les gestes « Personalakte » (renommer, retirer un Mitarbeiter),
// le même que le serveur (mitarbeiter_umbenennen exige schreiben.verwaltung ; le retrait passe la porte
// `verwaltung`). `stammGruppeDarf("mitarbeiter")` laisse passer le Teamleiter : il ne juge pas ces deux gestes.
export const darfPersonalakte = (drole) => darfSchreiben("verwaltung", drole, schreibRechteAktuell());

// Kleinere Zahl = weiter oben. Alles ohne Eintrag hat 0.
export const STAMM_ORDNUNG = Object.freeze({
  sprungleiste: -20,
  mitarbeiter: -10,
  neu: 90,   // 24.12. : „Was fehlt“ und „Liste einlesen“ nach den Abschnitten, die vorher da waren
  demo: 100,
});

// Ziele der Sprungleiste, in der Reihenfolge der Leiste. `id` ist das
// DOM-Id des Abschnitts (`stamm-<sprung>`).
export const STAMM_SPRUENGE = Object.freeze([
  { sprung: "mitarbeiter", label: "Mitarbeiter" },
  { sprung: "nachweise", label: "Nachweise" },
  { sprung: "kunden", label: "Kunden" },
  { sprung: "adressen", label: "Baustellen-Adressen" },   // K1 30.10 : le panneau central des adresses de chantier
  { sprung: "funktionen", label: "Funktionen" },
  { sprung: "regeln", label: "Regeln" },
  // PARAMETER trägt kein eigenes Id (Nachbarzeile von W1-a) ; das Ziel ist
  // der vorhandene Anker in diesem Abschnitt.
  { sprung: "parameter", label: "Parameter", anker: "stamm.kraftstoff-parameter-lesend" },
  { sprung: "rechte", label: "Rechte" },
  { sprung: "export", label: "Excel" },
]);

// Nur mit einstellungen:was_fehlt_1223 ; steht unten, der Knopf oben führt hin.
export const SPRUNG_WAS_FEHLT = Object.freeze({ sprung: "was_fehlt", label: "Was fehlt", anker: "stammdaten.was_fehlt_abschnitt" });

export const sprungId = (sprung) => `stamm-${sprung}`;

// „Ziel-Stunden/Woche“: ganze oder halbe Stunden zwischen 1 und 168.
// Leer, 0, negativ oder Text → der bisherige Wert bleibt (kein Schreiben).
export function zielStundenNormal(alt) {
  const bisher = Number(alt) > 0 ? Number(alt) : 40;
  return (v) => {
    const s = String(v ?? "").trim().replace(",", ".");
    if (!s) return bisher;
    const n = Number(s);
    if (!Number.isFinite(n) || n <= 0 || n > 168) return bisher;
    const r = Math.round(n * 2) / 2; return r >= 1 ? r : bisher;   // audit 11.11 : « 0,2 » wurde 0
  };
}

// Gruppen des Schirms und ihr Recht. Die Rechte selbst kommen unverändert
// aus App.jsx (`stammGruppeDarf`, `darfBetriebsregeln`, …); hier wird nur
// zusammengefasst, nichts entschieden.
const GRUPPEN = [
  ["stamm", "Parameter"],
  ["mitarbeiter", "Mitarbeiter"],
  ["email", "E-Mail-Adressen"],
  ["funktionen", "Funktionen"],
  ["betriebsregeln", "Betriebsregeln"],
  ["dokRegel", "Sperrregel für Nachweise"],
  ["rechte", "Rechte"],
];

// → null, wenn alles änderbar ist (dann keine Zeile), sonst die beiden Listen.
export function stammRechteZeile(darf) {
  const aendern = [], lesen = [];
  for (const [k, label] of GRUPPEN) (darf && darf[k] ? aendern : lesen).push(label);
  if (!lesen.length) return null;
  return { aendern, lesen };
}
