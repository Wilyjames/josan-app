// K1-UMZUG-U2 (31.10.2026) — state:dokumente am KERN : jede Fiche ihre Zeile.
// Tür dokumente_zeilen_setzen (Migration 20261031171000, verzahnt mit
// dokument_setzen), Schalter read_from["schreib_zeile.dokumente"] = "ein",
// Standard AUS. Angemeldet am Ende von ablage.js (der Datei der Domäne) ;
// Kaskade, Sicherung, Duplikation, loeschGeste schreiben über sSet und gehen
// damit durch dieselbe Tür.
import { listenTuerAnmelden } from "../zeilenListeTuer.js";

listenTuerAnmelden({ domaene: "dokumente", re: /^state:dokumente$/, rpc: "dokumente_zeilen_setzen" });
