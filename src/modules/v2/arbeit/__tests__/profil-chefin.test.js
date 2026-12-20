// concept 11 · 11.1 — banc du profil « Geschäftsführung » (C2-EQUIPES, lot 7). Un banc par profil du bureau.
import { profilBank } from "./_profilBank.js";

profilBank({"profil": "chefin", "name": "Geschäftsführung", "frage": "Welche Zusage verlangt meine Entscheidung?", "ersteAktion": "Szenario wählen und die Grenzen des Mandats festlegen", "keys": ["leistung_gehalten", "reserve_std", "kosten_eur"], "einheiten": ["Anzahl", "Std.", "€"], "manuell": false, "vertreter": "teamleiter"});
