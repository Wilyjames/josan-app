// concept 11 · 11.1 — banc du profil « Einsatzleitung » (C2-EQUIPES, lot 7). Un banc par profil du bureau.
import { profilBank } from "./_profilBank.js";

profilBank({"profil": "einsatzleiter", "name": "Einsatzleitung", "frage": "Wer kann jeden Posten gleichzeitig besetzen?", "ersteAktion": "Einen zulässigen Plan erstellen und bestätigen lassen", "keys": ["teams_bereit", "zusagen_stabil"], "einheiten": ["Anzahl", "Anzahl"], "manuell": false, "vertreter": "teamleiter"});
