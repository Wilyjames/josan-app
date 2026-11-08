// Fragment « palette » de MA-DESIGN (Heute) : MA-13 et son équipe, BS-014 / BS-021 / BS-040,
// KW 45 (Heute frei le So. 08.11.) et KW 46 (Mo. 09.11.2026), comme sur ecrans/heute-*.png et dk-heute.png.
// DEV seulement (assemblé par seedPalette.js) ; jamais montré en production.
// En dernier : si une autre fenêtre a déjà posé la semaine (Plan : KW 46, Stunden : KW 45), on la garde.
export const reihenfolge = 90;

const BS014 = "BS-014 · Nordring · Gleis 3";
// Hinweise de la palette (heute-*.png « Gleis 4 bleibt befahren · Zufahrt Ladestraße », pastille 2).
const z014 = { betra: "Betra 4711", sipla: "SiPla", artDerArbeit: "Schienenwechsel Gleis 3",
  hinweise: [{ text: "Gleis 4 bleibt befahren", kategorie: "sicherheit", kritisch: true }, { text: "Zufahrt Ladestraße über Tor 2", kategorie: "organisation" }] };

import { baueAnschlag } from "../anschlaege/logic.js";

export default function heute(welt, h) {
  // Aushänge (heute-vor.png : 1, « Sicherheitsunterweisung Winterbetrieb », Geschäftsführung, bis 31.12.2026) :
  // versé à state:anschlaege par paletteVersen (2b), APRÈS seedeDemoAnschlaege. Si une autre fenêtre l'a posé, on le garde.
  if (!welt.demoStates.anschlaege) h.beitrag({ anschlaege: { items: [{ ...baueAnschlag({ id: "an-palette-winter", titel: "Sicherheitsunterweisung Winterbetrieb",
    text: "Ab 16.11. gilt der Winterbetrieb: Streugut an jedem Zugang, Handlampen geladen, Kälteschutz in der PSA. Bitte lesen und bestätigen.",
    zielgruppe: "alle", von: "Geschäftsführung", vonRolle: "chefin", gueltigBis: "2026-12-31", ts: "2026-11-06T08:00:00.000Z" }), demo: true }] } });
  for (const [id, name] of [["ma-13", "MA-13"], ["ma-14", "MA-14"], ["ma-17", "MA-17"], ["ma-2", "MA-2"], ["ma-3", "MA-3"]]) h.person({ id, name });
  const kw45 = h.woche("2026-11-02");
  if (!kw45.blocks.length) {
  h.block(kw45, "BS-021 · Südkreuz", { 0: { u: "07:00-16:00", k: "InfraGo", a: "A-2301", p: [["150 SA", "MA-13"]] }, 1: { u: "07:00-16:00", k: "InfraGo", a: "A-2301", p: [["150 SA", "MA-13"]] } });
  h.block(kw45, BS014, { 4: { u: "07:00-16:00", k: "InfraGo", a: "A-2291", tp: "Parkplatz an der Ladestraße", z: z014, p: [["150 SA", "MA-13"]] } });
  }
  const kw46 = h.woche("2026-11-09");
  if (kw46.blocks.length) return;
  const team = [["150 SA", "MA-13"], ["100 SI", "MA-14"], ["200 HELFER", "MA-17"]];
  h.block(kw46, BS014, {
    0: { u: "07:00-16:00", k: "InfraGo", a: "A-2291", tp: "Parkplatz an der Ladestraße", ap: "Einsatzleitung MA-2", z: z014, p: team },
    1: { u: "07:00-16:00", k: "InfraGo", a: "A-2291", tp: "Parkplatz an der Ladestraße", ap: "Einsatzleitung MA-2", z: z014, p: team },
  });
  h.block(kw46, "BS-021 · Südkreuz", { 2: { u: "07:00-16:00", k: "InfraGo", a: "A-2301", p: [["150 SA", "MA-13"]] }, 4: { u: "07:00-16:00", k: "InfraGo", a: "A-2301", p: [["150 SA", "MA-13"]] } });
  h.block(kw46, "BS-040 · Hafen", { 5: { u: "06:00-14:00", k: "DB Netz", a: "A-2410", p: [["150 SA", "MA-13"]] } });
}
