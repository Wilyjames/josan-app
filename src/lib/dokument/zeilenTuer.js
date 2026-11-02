// K1-UMZUG-U2 (31.10.2026) — state:dokumente am KERN : jede Fiche ihre Zeile.
// Tür dokumente_zeilen_setzen (Migration 20261031171000, verzahnt mit
// dokument_setzen), Schalter read_from["schreib_zeile.dokumente"] = "ein",
// Standard AUS. Angemeldet am Ende von ablage.js (der Datei der Domäne) ;
// Kaskade, Sicherung, Duplikation, loeschGeste schreiben über sSet und gehen
// damit durch dieselbe Tür.
import { listenTuerAnmelden } from "../zeilenListeTuer.js";

// Netzausfall : die Schlange des KERN v2b mit ihrer Basis (zeileBasis, Fiche-Basis vor der Tür),
// Nachsenden als Zeilen — Deploy-Re-Review 69be7352b, Rest Befund 4 (n°428 parkte sonst als « kollision »).
// anreichern : für eine neue WURZEL die ids der Wurzeln gleicher Vorlage, die DIESES Gerät gelesen hat
// (kasten_basis) — die Tür prüft damit « eine Kette je Kasten » unter der Sperre (Write-Skew).
const t = (x) => String(x == null ? "" : x).trim();
function kastenBasis(aenderungen, basis) {
  if (!Array.isArray(basis)) return;
  for (const a of aenderungen) {
    if (a.alt) continue;
    let d; try { d = JSON.parse(a.neu); } catch { continue; }
    if (t(d.vorgaenger)) continue;
    a.kasten_basis = basis.filter((e) => e && typeof e === "object" && !t(e.vorgaenger) && t(e.vorlage) === t(d.vorlage)).map((e) => e.id);
  }
}
// Hotfix 02.11.2026 : `fehlendBleibt` — nach einer Archivierung (dokument_version_archivieren) trägt die Basis
// des Geräts die archivierte Fiche noch ; ohne dies ging die nächste Geburt an der Tür vorbei (ZEILE_BLOB →
// dokument_setzen : ohne Zeile, ohne Ketten-Regeln). Weglassen entfernt hier nie (trg_19, dokumente_entfernen).
listenTuerAnmelden({ domaene: "dokumente", re: /^state:dokumente$/, rpc: "dokumente_zeilen_setzen", anreichern: kastenBasis, fehlendBleibt: true });
