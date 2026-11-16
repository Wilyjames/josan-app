// ============================================================
//  r363.8 · 01.11.2026 (Deploy-Befund Staging ~00:58Z, #20) — DATENSCHUTZ :
//  DER MITARBEITER LIEST NUR DIE KETTEN SEINER GESTEN, NICHT state:dokumente.
//
//  Zwei Wege lasen bisher die GANZE Liste (~953 KB, alle Dokumente aller MA)
//  per `sGet`, obwohl sie EINE Fiche brauchen :
//   · die Warteschlange `synchronisieren` (unterwegs-sync.js), um jede
//     wartende Geste gegen ihr Dokument zu urteilen (geändert, archiviert,
//     neue Version → erneut prüfen) ;
//   · die Türen der MA-Gesten in ablage.js (unterschreiben, anManagerZurueck,
//     geoeffnet, heruntergeladen, korrekturAnfordern), wenn die Zeile dem
//     Konto verborgen ist (Schalter e16_01 EIN, Migration 20261101566000).
//  Hier liest die Server-Tür `dokumente_ketten_der_ids` die Ketten der
//  genannten Fiches (Wache serverseitig : wer die Zeile lesen darf, liest wie
//  bisher ; die eingeschränkte MA-Sitzung nur ihre Ketten) und gibt die
//  Version der Zeile mit. `dokumentMaSetzen` schreibt EINE Fiche über
//  `dokument_ma_setzen` (dieselbe dokument_setzen-Logik, CAS, MA-Wache).
//
//  `null` heißt « keine Server-Lesung » (Demo, Poste seul, Tür fehlt, Panne,
//  Zeile fehlt) : der Aufrufer fällt auf seinen Weg von heute zurück.
//  Leichte Datei : nur storage.js (kein Katalog, keine Ablage im Chunk).
//  Bänke : src/__tests__/r3638/dokumente-ma-lesen.test.jsx,
//          src/__tests__/r3638/dokumente-ma-lesen-pglite.test.js
// ============================================================
import { DEMO, istTeamModus } from "../storage.js";

const standardRpc = async (name, args) => (await import("../../supabase.js")).supabase.rpc(name, args);
let rpcFuer = standardRpc;

// ------------------------------------------------------------
//  l-revue-b (11.11.2026) — UNE PAUSE, PAS UN VERROU DÉFINITIF.
//
//  `tuerFehlt` était un booléen : au premier « porte absente » (le code part en
//  production AVANT la migration 20261101566000, l'en-tête le dit), le repli —
//  la lecture ENTIÈRE de `state:dokumente` — restait en place pour TOUTE la
//  session, même après la pose de la migration. Une PWA ouverte toute la
//  journée chez un Mitarbeiter ne retrouvait jamais la porte sans
//  rechargement, alors que ce module existe précisément pour qu'il ne lise
//  plus les fiches de tous les salariés.
//
//  La maison a déjà tranché ce cas, deux fois, et l'a nommé : `kvEigenZeile.js`
//  (`EIGEN_ZEILE_WIEDER_MS`) et `kvEigenEintrag.js` (`EIGEN_EINTRAG_WIEDER_MS`)
//  posent une pause de dix minutes. Même forme ici : on ne cogne pas à une
//  porte absente à chaque geste, et la porte posée est retrouvée d'elle-même.
// ------------------------------------------------------------
export const KETTEN_WIEDER_MS = 10 * 60_000;
let pauseBis = 0;
const OHNE_TUER = (r) => !!(r && r.error) && (r.status === 404 || /PGRST202|42883/.test(String(r.error.code || "")));

/** Die vollständigen Ketten, die eine der Fiches enthalten : `{ liste, version }` oder `null`. */
export async function kettenDerIdsLesen(ids, { rpc = rpcFuer, jetzt = Date.now() } = {}) {
  const gesucht = [...new Set((Array.isArray(ids) ? ids : [ids]).map((x) => String(x == null ? "" : x).trim()).filter(Boolean))];
  if (DEMO || !istTeamModus() || pauseBis > jetzt || !gesucht.length) return null;
  try {
    const r = await rpc("dokumente_ketten_der_ids", { p_ids: gesucht });
    if (!r || r.error) { if (OHNE_TUER(r)) pauseBis = jetzt + KETTEN_WIEDER_MS; return null; }
    if (!r.data || !Array.isArray(r.data.liste)) return null;
    return { liste: r.data.liste, version: r.data.version == null ? null : Number(r.data.version) };
  } catch { return null; }
}

/** EINE Fiche über die Schreib-Tür der eingeschränkten MA-Sitzung. Rendt die
 *  Antwort der Tür (`{ ok, version }` / `{ ok:false, grund }`) ; ein Fehler wirft. */
export async function dokumentMaSetzen(dok, version, { rpc = rpcFuer } = {}) {
  const r = await rpc("dokument_ma_setzen", { p_key: "state:dokumente", p_dok: JSON.stringify(dok), p_version: version });
  if (!r || r.error) {
    const e = new Error("dokument_ma_setzen : " + String((r && r.error && (r.error.message || r.error.code)) || "ohne Antwort"));
    if (r && r.error && r.error.code) e.code = r.error.code;
    throw e;
  }
  return r.data || { ok: false, grund: "ohne_antwort" };
}

/** Für die Bänke : die Tür ersetzen, das Gedächtnis leeren. */
export function _kettenRpcSetzen(fn) { rpcFuer = typeof fn === "function" ? fn : standardRpc; pauseBis = 0; }
