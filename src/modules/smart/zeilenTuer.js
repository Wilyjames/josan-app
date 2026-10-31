// K1-UMZUG-U2 (31.10.2026) — state:dossiers am KERN : jedes Dossier seine
// Zeile. Eigene Tür dossiers_zeilen_setzen (Migration 20261031171500, Regel
// aktives_dossier unter der Sperre ; Anmeldung 20261031171200), Schalter read_from["schreib_zeile.dossiers"] = "ein",
// Standard AUS. Über die Listen-Tür (lib/zeilenListeTuer.js) : nur `alt`,
// kein Entfernen durch die Tür, fehlende Tür → heutiger Weg. Angemeldet am
// Ende von dossierRepository.js (der Datei der Domäne).
import { listenTuerAnmelden } from "../../lib/zeilenListeTuer.js";

listenTuerAnmelden({ domaene: "dossiers", re: /^state:dossiers$/, rpc: "dossiers_zeilen_setzen" });
