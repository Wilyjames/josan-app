// concept 11 · 11.1 — banc du profil « Teamleiter » (C2-EQUIPES, lot 7). Un banc par profil du bureau.
import { profilBank } from "./_profilBank.js";

profilBank({"profil": "teamleiter", "name": "Teamleiter", "frage": "Welches Team kann die geplante Last nicht aufnehmen?", "ersteAktion": "Aufgaben verteilen und die Vertretung prüfen", "keys": ["bearbeitung_std", "aufgaben_ohne_deckung"], "einheiten": ["Std.", "Anzahl"], "manuell": false, "vertreter": "chefin"});
