// K1-UMZUG-U2 (31.10.2026) — state:dokumente am KERN : jede Fiche ihre Zeile.
// Tür dokumente_zeilen_setzen (Migration 20261031171000, verzahnt mit
// dokument_setzen), Schalter read_from["schreib_zeile.dokumente"] = "ein",
// Standard AUS. Angemeldet am Ende von ablage.js (der Datei der Domäne) ;
// Kaskade, Sicherung, Duplikation, loeschGeste schreiben über sSet und gehen
// damit durch dieselbe Tür.
import { listenTuerAnmelden } from "../zeilenListeTuer.js";
import { zeileStandLesen } from "../storage.js";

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
// ============================================================
//  KOLLISION 03.11.2026 — DIE LETZTEN WEGE AN DER TÜR VORBEI.
//  Befund (lies-zeile) : je Fiche durch die Tür = 0 Kollision ; die 60 Spuren / 43 abgebrochenen
//  Nachspiele kamen von den Wegen, die die Tür UMGINGEN und mit der Version des ganzen Schlüssels
//  schrieben (dokument_setzen) — jede fremde Fiche dazwischen = Kollision :
//   ① eine Geste OHNE Basis (Kopie, Kette, Kopf-Stand : der Wert stammt aus keiner erkannten Lesung)
//     mit genau EINER Fiche (`teil.dok`) : `live` schickt { id, alt : die Fiche im zuletzt Gelesenen
//     (ZEILE_STAND, null = Geburt), neu : dok } an dokumente_zeilen_setzen — CAS der Fiche unter der
//     Sperre, Geburten unter N1 (nachfolger) und Kasten (kasten_basis = die Wurzeln gleicher Vorlage
//     im zuletzt Gelesenen), MA-Riegel (unterschrieben). Kein zuletzt Gelesenes : der heutige Weg.
//   ② die Wartende ohne zeileBasis, aber mit Fiche-Basis (`fb.e` : die Fiches der Gesten, `fb.b` :
//     ihr Text vor der Geste) : `warte` schickt jede eigene, noch abweichende Fiche mit alt = fb.b[id]
//     durch die Tür, statt dokumenteNachspielen (Versions-Rennen, 3 Runden). Die Regel « Kette » der
//     Nachspiele bleibt (die Tür prüft sie nicht) : frisch gelesen, jede ANDERE Fiche derselben Wurzel
//     muss in fb.b stehen und unverändert sein — sonst Kollision, nichts geschrieben.
//  Nie ein ganzer Wert, nie ein Entfernen (fehlendBleibt), nie ohne alt.
// ============================================================
const istFiche = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
// LOT B 03.11.2026 : die Lese-Tür (kv_zeilen_lesen) und der Nachzug des Texts geben jede Fiche in der
// Schlüsselreihenfolge von jsonb — verglichen wird der INHALT (Schlüssel sortiert), nie die Reihenfolge.
const stabilW = (v) => (Array.isArray(v) ? v.map(stabilW) : istFiche(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stabilW(v[k])])) : v);
const stabil = (x) => JSON.stringify(stabilW(x));
const stabilText = (s) => { if (s == null) return s; try { return stabil(JSON.parse(s)); } catch { return s; } };
function ohneBasisLive(key, wert, teil) {
  const d = teil && teil.dok;
  if (!istFiche(d) || typeof d.id !== "string" || !d.id) return null;
  if (!Array.isArray(wert) || !wert.some((x) => istFiche(x) && x.id === d.id)) return null;   // dok gehört zum Wert
  const stand = zeileStandLesen(key);
  if (!Array.isArray(stand)) return null;   // nichts gelesen : der heutige Weg
  const a = stand.find((x) => istFiche(x) && x.id === d.id) || null;
  const neu = JSON.stringify(d);
  if (a && stabil(a) === stabil(d)) return { leer: true };
  return { aenderungen: [{ teil: "", id: d.id, alt: a, neu }], kasten: stand };
}
function kollisionKette(id, regel) {
  const k = new Error("Kollision: Dokument " + id + " wurde inzwischen von jemand anderem geändert — die wartende Änderung wurde NICHT darübergeschrieben");
  k.kollision = true; k.ficheKonflikt = id; k.zeilenKonflikt = { teil: "", id, regel };
  return k;
}
async function ohneBasisWarte(key, json, eintrag) {
  const fb = eintrag && eintrag.fb;
  if (!eintrag || (eintrag.entfernen && Array.isArray(eintrag.entfernen.ids) && eintrag.entfernen.ids.length)) return null;
  if (!fb || !Array.isArray(fb.e) || !fb.e.length || !istFiche(fb.b)) return null;   // ohne Fiche-Basis : der heutige Weg
  let liste; try { liste = JSON.parse(json); } catch { return null; }
  if (!Array.isArray(liste)) return null;
  const eigen = new Set(fb.e.map(String)), basis = fb.b, hat = (id) => Object.prototype.hasOwnProperty.call(basis, id);
  const wz = (x) => String((x && (x.wurzel || x.id)) || "");
  const frisch = await window.storage.get(key, true);   // wie dokumenteNachspielen : die Lesung des Hosts (Netz weg = bleibt in der Schlange)
  let server; try { server = frisch && frisch.value != null ? JSON.parse(frisch.value) : []; } catch { throw kollisionKette("?", "lesung"); }
  if (!Array.isArray(server)) server = [];
  const da = new Map(server.filter((x) => istFiche(x) && x.id).map((x) => [x.id, stabil(x)]));
  const senden = liste.filter((x) => istFiche(x) && typeof x.id === "string" && x.id && eigen.has(x.id) && da.get(x.id) !== stabil(x));
  if (senden.some((x) => !hat(x.id))) return null;   // eine eigene Fiche ohne Basis-Text : der heutige Weg
  const ids = new Set(senden.map((x) => x.id));
  for (const x of senden) {
    const w = wz(x);
    if (server.some((y) => istFiche(y) && y.id && !ids.has(y.id) && wz(y) === w && (!hat(y.id) || da.get(y.id) !== stabilText(basis[y.id])))) throw kollisionKette(x.id, "kette");
  }
  const aenderungen = [];
  for (const x of senden) {
    let alt = null;
    if (basis[x.id] != null) { try { alt = JSON.parse(basis[x.id]); } catch { return null; } if (!istFiche(alt)) return null; }
    aenderungen.push({ teil: "", id: x.id, alt, neu: JSON.stringify(x) });
  }
  return { aenderungen };
}
listenTuerAnmelden({ domaene: "dokumente", re: /^state:dokumente$/, rpc: "dokumente_zeilen_setzen", anreichern: kastenBasis, fehlendBleibt: true,
  ohneBasis: { live: ohneBasisLive, warte: ohneBasisWarte } });
