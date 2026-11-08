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
//    · der alte Cache eines umgeschriebenen Eintrags (neu = gesendet, alt =
//      gespeichert) geht NICHT noch einmal an die Tür (B2, keine Doppelschreibung) ;
//    · `anreichern(aenderungen, basis)` : Prüfangaben der Domäne für die Regeln
//      über mehrere Einträge, die ihre Tür unter der Sperre prüft (Write-Skew).
//  Ein Fall je Domäne, angemeldet in der Datei der Domäne.
// ============================================================
import { zeilenTuerSetzen, ZEILE_BLOB, ZEILE_WARTET } from "./storage.js";
import { zeileSchreibenAn, netzFehler, tuerFehlt } from "./schreibZeile.js";

const istObjekt = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

/** Die geänderten Einträge (null = nicht als Zeilen ausdrückbar → heutiger Weg). */
export function listenAenderungen(basis, wert, { idFeld = "id", pfad = null, fehlendBleibt = false } = {}) {   // Hotfix 02.11. : `fehlendBleibt` (dokumente) — eine Fiche, die der Wert nicht mehr trägt, ist kein Entfernen (das hat seine Geste) : die übrigen Änderungen gehen durch die Tür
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
  if (!fehlendBleibt) for (const id of alt.keys()) if (!gesehen.has(id)) return null;
  if (!aenderungen.length || aenderungen.length > 200) return null;
  return { aenderungen };
}

/** Die BASIS, die der Kern sich merken soll (Deploy-Review Befund 5), als Text :
 *  eine KOPIE des geschriebenen Werts (der übergebene Wert, oft der Query-Cache,
 *  wird nicht verändert ; Deploy-Re-Review 69be7352b), in der jeder umgeschriebene
 *  Eintrag (`ersatz` : [{ id, text }]) den GESPEICHERTEN Text trägt. null = keiner. */
function basisNachSpeichern(wert, ersatz, { idFeld, pfad }) {
  if (!Array.isArray(ersatz) || !ersatz.length) return null;
  let kopie; try { kopie = JSON.parse(JSON.stringify(wert)); } catch { return null; }
  const liste = pfad ? kopie && kopie[pfad] : kopie;
  if (!Array.isArray(liste)) return null;
  for (const u of ersatz) {
    let d; try { d = JSON.parse(u.text); } catch { continue; }
    const k = liste.findIndex((e) => istObjekt(e) && e[idFeld] === u.id);
    if (k >= 0) liste[k] = d;
  }
  return JSON.stringify(kopie);
}

// Deploy-Review cd46da526 B2 : nach einer Umschreibung hält der Query-Cache (der Wert
// der nächsten Geste) noch den GESENDETEN Text ; die Basis trägt den GESPEICHERTEN.
// Je Schlüssel und id gemerkt : { gesendet, gespeichert } (normalisiert). Eine Änderung,
// deren neu = gesendet und deren alt = gespeichert ist, ist KEINE Änderung des Nutzers,
// sondern der alte Cache : sie geht nicht noch einmal an die Tür (keine Doppelschreibung),
// die Basis behält den gespeicherten Text.
const UMGESCHRIEBEN = new Map();
const norm = (t) => { try { return JSON.stringify(JSON.parse(t)); } catch { return null; } };
function umschreibungMerken(key, aenderungen, umgeschrieben) {
  if (!Array.isArray(umgeschrieben) || !umgeschrieben.length) return;
  let m = UMGESCHRIEBEN.get(key);
  if (!m) { m = new Map(); UMGESCHRIEBEN.set(key, m); }
  for (const u of umgeschrieben) {
    const a = aenderungen.find((x) => x.id === u.id);
    const gespeichert = norm(u.text), gesendet = a ? norm(a.neu) : null;
    if (gespeichert && gesendet) m.set(u.id, { gesendet, gespeichert, text: u.text });
  }
  while (m.size > 500) m.delete(m.keys().next().value);
}
function alterCache(key, aenderungen) {
  const m = UMGESCHRIEBEN.get(key);
  if (!m || !m.size) return { bleiben: aenderungen, ersatz: [] };
  const bleiben = [], ersatz = [];
  for (const a of aenderungen) {
    const u = m.get(a.id);
    if (u && a.alt && norm(a.neu) === u.gesendet && JSON.stringify(a.alt) === u.gespeichert) ersatz.push({ id: a.id, text: u.text });
    else bleiben.push(a);
  }
  return { bleiben, ersatz };
}

/** Meldet die Listen-Tür einer Domäne am Kern an. `netz: "blob"` : bei
 *  Netzausfall der heutige Weg (Schlange mit seiner Fiche-Basis, dokumente) ;
 *  sonst wartet der Wert in der Schlange des Kerns MIT seiner Basis
 *  (KERN v2 D5 e) und geht beim Nachsenden als Zeilen durch die Tür. */
//  KOLLISION 03.11.2026 (Tür der dokumente) — `ohneBasis` : { live(key, wert, teil, ent) → { aenderungen, kasten } | null,
//  warte(key, json, eintrag) → Promise<{ aenderungen } | null> } (lib/dokument/zeilenTuer.js). Eine Geste OHNE Basis
//  (Kopie, Kette, Kopf-Stand) bzw. eine Wartende ohne zeileBasis, aber mit Fiche-Basis (fb), geht dann mit dem
//  `alt`, das die Domäne kennt, durch DIESELBE Tür (CAS je Fiche, Regeln unter der Sperre) — statt mit der
//  Version des ganzen Schlüssels (dokument_setzen) gegen jede fremde Fiche zu laufen. null = der heutige Weg.
export function listenTuerAnmelden({ domaene, re, rpc, idFeld = "id", pfad = null, netz = "warten", anreichern = null, fehlendBleibt = false, ohneBasis = null }) {
  const senden = async (key, wert, basis, vorgeplant = null) => {
    const plan = vorgeplant || listenAenderungen(basis, wert, { idFeld, pfad, fehlendBleibt });
    if (!plan) return ZEILE_BLOB;
    const { bleiben, ersatz } = alterCache(key, plan.aenderungen);   // B2 : der alte Cache eines umgeschriebenen Eintrags geht nicht noch einmal
    if (!bleiben.length) return { ok: true, zeilen: [], basis: basisNachSpeichern(wert, ersatz, { idFeld, pfad }) };
    plan.aenderungen = bleiben;
    if (anreichern) anreichern(plan.aenderungen, vorgeplant ? vorgeplant.kasten : basis);   // Prüfangaben der Domäne für ihre Regeln über mehrere Einträge (Write-Skew) — ohne Basis : was DIESES Gerät gelesen hat (oder nichts)
    const { supabase } = await import("../supabase.js");
    const offline = vorgeplant && vorgeplant.offline ? vorgeplant.offline : netz === "blob" ? ZEILE_BLOB : ZEILE_WARTET;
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
      const um = Array.isArray(data.umgeschrieben) ? data.umgeschrieben : [];
      umschreibungMerken(key, plan.aenderungen, um);
      const neueBasis = basisNachSpeichern(wert, [...ersatz.filter((x) => !um.some((u) => u.id === x.id)), ...um], { idFeld, pfad });
      return { ok: true, version: data.version, zeilen: data.zeilen || [], nachlesen: true, ...(neueBasis ? { basis: neueBasis } : {}) };
    }
    if (data && data.grund === "aus") return ZEILE_BLOB;
    const k = new Error(`Kollision: ${key} — Eintrag ${(data && data.id) || "?"} wurde inzwischen geändert, nichts wurde überschrieben`);
    k.kollision = true; k.zeilenKonflikt = { teil: (data && data.teil) || "", id: (data && data.id) || "", ...(data && data.regel ? { regel: data.regel } : {}) };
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
    ...(ohneBasis && typeof ohneBasis.live === "function" ? {
      async ohneBasis(key, wert, teil, ent) {
        if (ent && Array.isArray(ent.ids) && ent.ids.length) return ZEILE_BLOB;
        const plan = ohneBasis.live(key, wert, teil);
        if (plan && plan.leer) return { ok: true, zeilen: [], ohneBasisZeile: true };   // die Fiche steht schon so im zuletzt Gelesenen : nichts zu schreiben
        if (!plan || !plan.aenderungen || !plan.aenderungen.length) return ZEILE_BLOB;
        const r = await senden(key, wert, undefined, { ...plan, offline: ZEILE_BLOB });   // Netz weg : der heutige Weg (Schlange mit Fiche-Basis fb)
        return r && r.ok ? { ...r, ohneBasisZeile: true } : r;
      },
    } : {}),
    async nachsenden(key, json, eintrag) {
      if (eintrag && typeof eintrag.zeileBasis !== "string" && ohneBasis && typeof ohneBasis.warte === "function") {   // KOLLISION 03.11 : ohne zeileBasis, mit Fiche-Basis → die Tür, nicht das Nachspielen mit Versionen
        let wert; try { wert = JSON.parse(json); } catch { return ZEILE_BLOB; }
        const plan = await ohneBasis.warte(key, json, eintrag);
        if (!plan) return ZEILE_BLOB;
        if (!plan.aenderungen.length) return { ok: true, zeilen: [], nachlesen: true };   // alles schon da
        return senden(key, wert, undefined, plan);
      }
      if (!eintrag || typeof eintrag.zeileBasis !== "string") return ZEILE_BLOB;   // ohne Basis (Schlange von vor der Tür) : der heutige Weg
      let wert, basis;
      try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
      return senden(key, wert, basis);
    },
  });
}
