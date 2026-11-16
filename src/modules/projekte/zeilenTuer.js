// K1-UMZUG-U2 (31.10.2026) — state:akten am KERN : jede Akte (`nummer`) ihre
// Zeile. Tür akten_zeilen_setzen (Migration 20261031171100), Schalter
// read_from["schreib_zeile.akten"] = "ein", Standard AUS. Angemeldet am Ende
// von repository.js (der Datei der Domäne) ; die Kaskade und die Sicherung
// schreiben über sSet und gehen damit durch dieselbe Tür.
import { listenTuerAnmelden } from "../../lib/zeilenListeTuer.js";

listenTuerAnmelden({ domaene: "akten", re: /^state:akten$/, rpc: "akten_zeilen_setzen", idFeld: "nummer", pfad: "eintraege" });
