// ============================================================
//  K1-UMZUG-U2 (31.10.2026) — DIE TÜR EINER LISTEN-DOMÄNE AM KERN
//  (storage.js zeilenTuerSetzen, KERN 066f9191b, #43 6542012254).
//
//  Für Schlüssel, deren Wert eine LISTE von Einträgen ist (an der Wurzel oder
//  unter einem Pfad, z. B. `{ eintraege: [...] }`), jeder Eintrag mit einem
//  eindeutigen Feld `idFeld` (`id`, bei akten `nummer`).
//  Nur bei `read_from["schreib_zeile.<domaene>"] = "ein"` (Standard AUS) :
//    · `sSet(key, wert)` rechnet die geänderten Einträge gegen den Wert, den
//      DIESER Browser zuletzt gelesen/geschrieben hat, und schickt NUR sie an
//      die Tür der Domäne (`rpc`), je { teil, id, alt, neu } — CAS je Zeile
//      über `alt` ; der Server zieht die KV-Kopie in derselben Transaktion
//      nach (Rechte des Aufrufers) ;
//    · ein ENTFERNTER Eintrag, ein Feld außerhalb der Liste, eine doppelte
//      oder fehlende id, kein gelesener Stand, Server AUS : der heutige Weg
//      (ZEILE_BLOB) — das Entfernen hat seine Geste und seine Wache ;
//    · dieselbe Zeile inzwischen geändert : Kollision (`k.kollision`,
//      `k.zeilenKonflikt`), NICHTS wird überschrieben ;
//    · Netz weg : die Schlange des Kerns mit ihrer Basis (ZEILE_WARTET,
//      Nachsenden als Zeilen) bzw. bei `netz: "blob"` der heutige Weg ;
//    · von einem Auslöser umgeschriebene Einträge (`umgeschrieben`) : die
//      Antwort trägt `basis` (Kopie mit dem gespeicherten Text), der Kern merkt
//      sie statt des gesendeten Werts ;
//    · `anreichern(aenderungen, basis)` : Prüfangaben der Domäne für die Regeln
//      über mehrere Einträge, die ihre Tür unter der Sperre prüft (Write-Skew).
//  Ein Fall je Domäne, angemeldet in der Datei der Domäne.
// ============================================================
import { zeilenTuerSetzen, ZEILE_BLOB, ZEILE_WARTET } from "./storage.js";
import { zeileSchreibenAn, netzFehler, tuerFehlt } from "./schreibZeile.js";

const istObjekt = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

/** Die geänderten Einträge (null = nicht als Zeilen ausdrückbar → heutiger Weg). */
export function listenAenderungen(basis, wert, { idFeld = "id", pfad = null } = {}) {
  let b = basis, n = wert;
  if (pfad) {
    if (!istObjekt(b) || !istObjekt(n)) return null;
    const rest = (o) => JSON.stringify(Object.keys(o).filter((k) => k !== pfad).sort().map((k) => [k, o[k]]));
    if (rest(b) !== rest(n)) return null;
    b = b[pfad] === undefined ? [] : b[pfad];
    n = n[pfad];
  }
  if (!Array.isArray(b) || !Array.isArray(n)) return null;
  const alt = new Map();
  for (const e of b) {
    const id = istObjekt(e) ? e[idFeld] : null;
    if (typeof id !== "string" || !id || alt.has(id)) return null;
    alt.set(id, e);
  }
  const gesehen = new Set();
  const aenderungen = [];
  for (const e of n) {
    const id = istObjekt(e) ? e[idFeld] : null;
    if (typeof id !== "string" || !id || gesehen.has(id)) return null;
    gesehen.add(id);
    const a = alt.get(id);
    const text = JSON.stringify(e);
    if (a && JSON.stringify(a) === text) continue;
    aenderungen.push({ teil: "", id, alt: a || null, neu: text });
  }
  for (const id of alt.keys()) if (!gesehen.has(id)) return null;
  if (!aenderungen.length || aenderungen.length > 200) return null;
  return { aenderungen };
}

/** Die von einem Auslöser (MA-Wache) umgeschriebenen Einträge : die BASIS, die
 *  der Kern sich merken soll (Deploy-Review Befund 5), als Text — aus einer
 *  KOPIE des geschriebenen Werts (der übergebene Wert, oft der Query-Cache,
 *  wird nicht verändert ; Deploy-Re-Review 69be7352b). null = nichts umgeschrieben. */
function basisNachSpeichern(wert, umgeschrieben, { idFeld, pfad }) {
  if (!Array.isArray(umgeschrieben) || !umgeschrieben.length) return null;
  let kopie; try { kopie = JSON.parse(JSON.stringify(wert)); } catch { return null; }
  const liste = pfad ? kopie && kopie[pfad] : kopie;
  if (!Array.isArray(liste)) return null;
  for (const u of umgeschrieben) {
    let d; try { d = JSON.parse(u.text); } catch { continue; }
    const k = liste.findIndex((e) => istObjekt(e) && e[idFeld] === u.id);
    if (k >= 0) liste[k] = d;
  }
  return JSON.stringify(kopie);
}

/** Meldet die Listen-Tür einer Domäne am Kern an. `netz: "blob"` : bei
 *  Netzausfall der heutige Weg (Schlange mit seiner Fiche-Basis, dokumente) ;
 *  sonst wartet der Wert in der Schlange des Kerns MIT seiner Basis
 *  (KERN v2 D5 e) und geht beim Nachsenden als Zeilen durch die Tür. */
export function listenTuerAnmelden({ domaene, re, rpc, idFeld = "id", pfad = null, netz = "warten", anreichern = null }) {
  const senden = async (key, wert, basis) => {
    const plan = listenAenderungen(basis, wert, { idFeld, pfad });
    if (!plan) return ZEILE_BLOB;
    if (anreichern) anreichern(plan.aenderungen, basis);   // Prüfangaben der Domäne für ihre Regeln über mehrere Einträge (Write-Skew)
    const { supabase } = await import("../supabase.js");
    const offline = netz === "blob" ? ZEILE_BLOB : ZEILE_WARTET;
    let antwort;
    try { antwort = await supabase.rpc(rpc, { p_key: key, p_aenderungen: plan.aenderungen }); }
    catch (e) { if (netzFehler(e)) return offline; if (tuerFehlt(e)) return ZEILE_BLOB; throw e; }
    const { data, error } = antwort || {};
    if (error) {
      if (netzFehler(error)) return offline;
      if (tuerFehlt(error)) return ZEILE_BLOB;   // Tür noch nicht eingespielt (KERN v2 ⑧)
      throw Object.assign(new Error(rpc + " : " + (error.message || error.code)), { cause: error, code: error.code });
    }
    if (data && data.ok) {
      const neueBasis = basisNachSpeichern(wert, data.umgeschrieben, { idFeld, pfad });
      return { ok: true, version: data.version, zeilen: data.zeilen || [], nachlesen: true, ...(neueBasis ? { basis: neueBasis } : {}) };
    }
    if (data && data.grund === "aus") return ZEILE_BLOB;
    const k = new Error(`Kollision: ${key} — Eintrag ${(data && data.id) || "?"} wurde inzwischen geändert, nichts wurde überschrieben`);
    k.kollision = true; k.zeilenKonflikt = { teil: (data && data.teil) || "", id: (data && data.id) || "" };
    throw k;
  };
  zeilenTuerSetzen({
    domaene,
    passt: (key) => !String(key || "").startsWith("demo:") && re.test(String(key || "")),
    an: () => zeileSchreibenAn(domaene),
    async schreiben(key, wert, basis, ent) {
      if (basis === undefined) return ZEILE_BLOB;
      if (ent && Array.isArray(ent.ids) && ent.ids.length) return ZEILE_BLOB;   // angekündigtes Entfernen : seine Geste, seine Wache (der Kern gibt die Ankündigung zurück)
      return senden(key, wert, basis);
    },
    async nachsenden(key, json, eintrag) {
      if (!eintrag || typeof eintrag.zeileBasis !== "string") return ZEILE_BLOB;   // ohne Basis (Schlange von vor der Tür) : der heutige Weg
      let wert, basis;
      try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
      return senden(key, wert, basis);
    },
  });
}
