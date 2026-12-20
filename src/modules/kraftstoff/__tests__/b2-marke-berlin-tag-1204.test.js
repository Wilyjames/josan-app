// ============================================================
//  M10-B2 (04.12) · CIRCUIT TANKBELEGE — LA MARQUE « IM AUFTRAG » DIT LE JOUR
//  DE BERLIN, PAS CELUI DE L'APPAREIL.
//
//  `markeText` (belegStellvertretend.js) formatait `am` avec le fuseau de
//  l'appareil : un dépôt du 01.12 à 00:30 de Berlin (« 2026-11-30T23:30Z »)
//  s'écrivait « am 30.11.2026 » sur un appareil réglé en UTC. Le même fichier
//  lit déjà le jour de Berlin (`instantTag`, M3 29.11) pour filtrer.
//  Le banc doit passer sous TZ=UTC ET TZ=Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { it, expect } from "vitest";
import { markeText } from "../belegStellvertretend.js";

it("dépôt du 01.12 à 00:30 de Berlin : « am 01.12.2026 » quel que soit le fuseau de l'appareil", () => {
  expect(markeText({ rolle: "kraftstoff", eingang: "whatsapp", am: "2026-11-30T23:30:00.000Z" })).toMatch(/am 01\.12\.2026$/);
});

it("témoin · un dépôt de midi garde son jour", () => {
  expect(markeText({ rolle: "kraftstoff", eingang: "whatsapp", am: "2026-11-30T09:00:00.000Z" })).toMatch(/am 30\.11\.2026$/);
});
