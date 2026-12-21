// concept 11 · 11.1 — banc du profil « Kraftstoff » (C2-EQUIPES, lot 7). Un banc par profil du bureau.
import { profilBank } from "./_profilBank.js";

profilBank({"profil": "kraftstoff", "name": "Kraftstoff", "frage": "Welche Fahrten verursachen Kosten oder einen offenen Beleg?", "ersteAktion": "Annahmen, Nachweise und offene Belege prüfen", "keys": ["kosten_bekannt_eur", "km", "posten_unbekannt"], "einheiten": ["€", "km", "Anzahl"], "manuell": false, "vertreter": "teamleiter"});
