// concept 11 · 11.1 — banc du profil « Verwaltung » (C2-EQUIPES, lot 7). Un banc par profil du bureau.
import { profilBank } from "./_profilBank.js";

profilBank({"profil": "verwaltung", "name": "Verwaltung", "frage": "Welche Akte oder welche Pflicht läuft ab?", "ersteAktion": "Einen Nachweis prüfen oder die Erneuerung organisieren", "keys": ["gueltig_zum_stichtag", "ablauf_vor_stichtag"], "einheiten": ["Anzahl", "Anzahl"], "manuell": false, "vertreter": "teamleiter"});

import { it as it2, expect as ex2 } from "vitest";
import { profilArbeit as pa } from "../profile15.js";
it2("Verwaltung : privater Grund ausgeblendet", () => { ex2(pa("verwaltung", { fakten: { grund: "Arzt", gueltig_zum_stichtag: 3 } }).hinweis).toBe("Privater Grund ausgeblendet."); });
