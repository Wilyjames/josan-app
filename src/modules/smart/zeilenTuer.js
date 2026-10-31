// K1-UMZUG-U2 (31.10.2026) — state:dossiers am KERN : jedes Dossier seine
// Zeile. Generische Tür des Kerns kv_zeilen_setzen (Anmeldung Migration
// 20261031171200), Schalter read_from["schreib_zeile.dossiers"] = "ein",
// Standard AUS. Über die Listen-Tür (lib/zeilenListeTuer.js) : nur `alt`,
// kein Entfernen durch die Tür, fehlende Tür → heutiger Weg. Angemeldet am
// Ende von dossierRepository.js (der Datei der Domäne).
import { listenTuerAnmelden } from "../../lib/zeilenListeTuer.js";

listenTuerAnmelden({ domaene: "dossiers", re: /^state:dossiers$/, rpc: "kv_zeilen_setzen" });
