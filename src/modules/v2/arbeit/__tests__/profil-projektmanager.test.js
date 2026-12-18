// concept 11 · 11.1 — banc du profil « Projektmanager » (C2-EQUIPES, lot 7). Un banc par profil du bureau.
import { profilBank } from "./_profilBank.js";

profilBank({"profil": "projektmanager", "name": "Projektmanager", "frage": "Welches neue Volumen können wir garantieren?", "ersteAktion": "Auftrag, Zuordnung, LV und Nachtragsbedarf bestätigen", "keys": ["menge_freigegeben", "menge_ausgefuehrt", "menge_rest"], "einheiten": ["Anzahl", "Anzahl", "Anzahl"], "manuell": true, "vertreter": "teamleiter"});

import { it as it2, expect as ex2 } from "vitest";
import { profilArbeit as pa } from "../profile15.js";
it2("Projekte : manuell, auf Wunsch des Chefs", () => { ex2(pa("projektmanager").hinweis).toBe("Projekte: manuell, auf Wunsch des Chefs."); });
