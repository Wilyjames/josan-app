// concept 11 · 11.1 — banc du profil « Unterkunft » (C2-EQUIPES, lot 7). Un banc par profil du bureau.
import { profilBank } from "./_profilBank.js";

profilBank({"profil": "unterkunft", "name": "Unterkunft", "frage": "Ist jede benötigte Nacht gesichert?", "ersteAktion": "Buchungen bestätigen und ungenutzte Nächte bearbeiten", "keys": ["naechte_fehlend", "naechte_gebucht", "naechte_ungenutzt"], "einheiten": ["Anzahl", "Anzahl", "Anzahl"], "manuell": false, "vertreter": "teamleiter"});
