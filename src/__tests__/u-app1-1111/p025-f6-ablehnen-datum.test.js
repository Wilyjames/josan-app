// (copie sans changement de origin/a/parcours-025-1111 @2b093eaf31, vert après P025-F6) « Antrag ablehnen? » montre « Milan … · 2026-11-11 » (date ISO brute) et le message parti au Mitarbeiter dit « ❌ Dein Antrag wurde abgelehnt · 2026-11-11: … » — partout ailleurs l'écran écrit « 11.11.2026 » — à verdir par la correction dans src/legacy/App.jsx l.13362 et l.13457 (berlinDatum).
// ============================================================
//  PARCOURS 025 (11.11.2026) · Einsatzleitung · Anträge → Krankmeldung →
//  « Ablehnen ». JOUÉ EN LOCAL (1366×768) : la boîte écrit la période en
//  ISO ; la carte au-dessus, la boîte « Krankmeldung bestätigen? » (même
//  écran, l.13595) et la liste (l.13541) passent par `berlinDatum`. Le
//  message relu dans state:msgs après le refus : « ❌ Dein Antrag wurde
//  abgelehnt · 2026-11-11: Besetzung zu knapp … » — le Mitarbeiter lit un
//  format de base de données.
//
//  LE BANC JOUE LES DEUX EXPRESSIONS RÉELLES (le gabarit `text:` de
//  `antragAblehnen` et celui du message de refus, lus dans App.jsx — l'écran
//  est interne au monolithe, non exporté) avec les vraies fonctions de date.
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { berlinDatum, dateLabel, isoDay } from "../../lib/dates.js";

const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const A = { id: "x", typ: "krank", name: "Erika Beispiel (erfunden)", von: "2026-11-11", bis: "2026-11-13" };

/** Le gabarit `text:` qui suit `titel:tt("Antrag ablehnen?")`. */
function dialogText(a) {
  const i = APP.findIndex((l) => l.includes('frage({titel:tt("Antrag ablehnen?")'));
  expect(i).toBeGreaterThan(0);
  const m = /^\s*text:(`[^`]*`),\s*$/.exec(APP[i + 1]);
  expect(m, "la ligne `text:` de la boîte de refus").toBeTruthy();
  return new Function("a", "berlinDatum", "dateLabel", "isoDay", "return " + m[1] + ";")(a, berlinDatum, dateLabel, isoDay);
}
/** Le texte du message de refus envoyé au Mitarbeiter. */
function nachricht(a, grund) {
  const z = APP.find((l) => l.includes('Dein Antrag wurde abgelehnt")}'));
  expect(z).toBeTruthy();
  const m = /text:(`.*`),\s*$/.exec(z);
  const ttFor = (_l, s) => s;
  return new Function("a", "grund", "ttFor", "L", "berlinDatum", "dateLabel", "isoDay", "return " + m[1] + ";")(a, grund, ttFor, "de", berlinDatum, dateLabel, isoDay);
}

describe("P025-F6 · le refus d'un Antrag écrit la date comme le reste de l'écran", () => {
  it("la boîte « Antrag ablehnen? » écrit 11.11.2026 → 13.11.2026", () => {
    const t = dialogText(A);
    expect(t).toContain(berlinDatum(A.von));
    expect(t).not.toContain("2026-11-11");
  });
  it("le message au Mitarbeiter n'écrit pas la date ISO", () => {
    const t = nachricht(A, "Besetzung zu knapp");
    expect(t).toContain("Grund steht im Antrag"); expect(t).not.toContain("Besetzung zu knapp");   // Entscheid 23.12.2026 : kein Grund im Chat
    expect(t).toContain(berlinDatum(A.von));
    expect(t).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
});
