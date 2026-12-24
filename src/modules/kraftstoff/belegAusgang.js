// ============================================================
//  MA-3 · 24.12.2026 — LE BELEG RESTE SUR LE TÉLÉPHONE JUSQU'À CE QUE LE SERVEUR L'AIT. Clé `tank:beleg_ausgang_1224` (AUS).
//  Fiche : docs/schalter/tank-beleg-ausgang-1224.md.
//
//  Sans réseau, le Beleg attend dans la file de storage.js. Mais quand tout le serveur est en panne, téléphone « en ligne », le verrou du
//  mois n'est pas lisible (`lohn:sperre_failclosed`) : la porte refuse, exprès, et rien n'entre dans la file. Le Mitarbeiter devait
//  y revenir lui-même. Ici : photo et saisie sont gardées AVANT le premier essai, puis repassent par LA MÊME porte quand le serveur
//  répond. Le verrou ne change pas : c'est lui, relu, qui juge. Même `clientRequestId` : rejoué, l'envoi rend le Beleg déjà posé.
//   · la photo : IndexedDB `josan-beleg` ; ce que l'écran doit dire : une ligne de localStorage, écrite APRÈS la photo ;
//   · chaque envoi porte son compte : un autre compte ne le voit pas et ne l'envoie pas ; il part au retour de sa personne ;
//   · un vrai refus (mois clos, doublon) n'est pas répété : il se dit sur l'Anfrage ; photo et saisie restent, la feuille rouverte les rend.
// ============================================================
import { dateiWarteIdb } from "../../lib/dateiWarteIdb.js";
import { kontoAktuell } from "../../lib/storage.js";
import { schalterWertGemerkt } from "../../lib/schalterKarte.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { istNetzAusfall, istServerPanne } from "../../lib/netzAusfall.js";
import { aufLeseWiederDa } from "../../data/leseBremse.js";

export const BELEG_AUSGANG = "tank:beleg_ausgang_1224";
export const AUSGANG_KEY = "v2:beleg-ausgang";
export const BELEG_BLEIBT_TEXT = "Dein Beleg ist auf dem Telefon gespeichert. Er wird automatisch gesendet, sobald der Server antwortet.";
export const ANFRAGE_BLEIBT_TEXT = "Deine Anfrage ist auf dem Telefon gespeichert. Sie wird automatisch gesendet, sobald der Server antwortet.";
export const FOTO_WEG_TEXT = "Das Foto ist nicht mehr auf dem Telefon.";
export const NOCHMAL_MS = 30000, LEGEN_MS = 4000;
export function belegAusgangAn() { try { return schalterWertGemerkt(BELEG_AUSGANG) === "an"; } catch { return false; } }

let tor; const lager = () => { if (tor === undefined) tor = dateiWarteIdb(undefined, "josan-beleg"); return tor; };
/** Pour les bancs. */
export function _ausgangLager(l) { tor = l; laufend.clear(); lauf = null; roh = null; gelesen = {}; }

const laufend = new Set();   // envoyés en ce moment, feuille ouverte : la feuille parle, pas la liste
const hoerer = new Set(); const melden = () => { for (const h of [...hoerer]) { try { h(); } catch { /* un écran parti */ } } };
export function ausgangAbonnieren(h) { hoerer.add(h); return () => hoerer.delete(h); }

let roh = null, gelesen = {};
function alle() {
  let t; try { t = localStorage.getItem(AUSGANG_KEY); } catch { return {}; }
  if (t !== roh) { roh = t; try { const o = JSON.parse(t || "{}"); gelesen = o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch { gelesen = {}; } }
  return gelesen;
}
function schreiben(e) { if (Object.keys(e).length) localStorage.setItem(AUSGANG_KEY, JSON.stringify(e)); else localStorage.removeItem(AUSGANG_KEY); }
/** Mes envois gardés : [[clé, { konto, t, art, transaktionId, betrag, refus? }]], le plus ancien d'abord. */
function meine() { const k = kontoAktuell(); return k ? Object.entries(alle()).filter(([, v]) => v && v.konto === k).sort((a, b) => a[1].t - b[1].t) : []; }

/** Garde la photo et la saisie. Rend vrai seulement si TOUT est écrit : sinon l'écran marche comme avant. */
export async function belegLegen({ schluessel, art, maId, args, fotos, jetzt = Date.now() }) {
  const konto = kontoAktuell(), l = lager();
  if (!belegAusgangAn() || !konto || !l || !schluessel || (art !== "anfrage" && !(fotos || []).length)) return false;
  let uhr;
  try {
    await Promise.race([l.set(schluessel, { args, fotos }), new Promise((_, nein) => { uhr = setTimeout(() => nein(new Error("Ablage antwortet nicht")), LEGEN_MS); })]);
    const e = { ...alle() }; for (const [k, v] of Object.entries(e)) if (v && v.refus && v.konto === konto && (art === "anfrage" ? v.art === art : v.transaktionId === args.transaktionId)) { delete e[k]; l.del(k).catch(() => {}); }
    laufend.add(schluessel); schreiben({ ...e, [schluessel]: { konto, t: jetzt, art, maId: maId || null, transaktionId: args.transaktionId, betrag: args.belegBetrag, ...(art === "anfrage" ? { anfrage: args } : {}) } });
    return true;
  } catch { laufend.delete(schluessel); l.del(schluessel).catch(() => {}); return false; } finally { clearTimeout(uhr); }
}
/** Le serveur (ou la file durable de storage.js) l'a : plus rien à garder. */
export async function belegErledigt(schluessel) {
  laufend.delete(schluessel); const e = { ...alle() }; delete e[schluessel]; try { schreiben(e); } catch { /* bloqué */ }
  melden(); const l = lager(); if (l) await l.del(schluessel).catch(() => {});
}
/** Un envoi refusé, pour la feuille rouverte : { args, fotos }, ou null. */
export async function belegAbgelehntHolen(transaktionId) {
  const x = belegAusgangAn() && meine().find(([, v]) => v.refus && v.transaktionId === transaktionId), l = x && lager();
  if (!l) return null; try { return (await l.get(x[0])) || null; } catch { return null; }
}
/** La feuille se ferme, l'envoi attend. */
export function belegWartenLassen(schluessel) { laufend.delete(schluessel); melden(); planen(); }

/** Le serveur n'a rien jugé (panne, réseau, verrou ou Anfrage pas lus) : attendre. Tout le reste est une réponse. */
export function belegSollWarten(err) {
  if (!err) return false;
  if (err.wartet || err.monatUngelesen || err.sperreUnbekannt || istServerPanne(err)) return true;
  const text = String(err.message || err);
  if (/Transaktion nicht gefunden|^Kollision \(veraltet\)|Kein Beleg zu dieser/.test(text)) return !!leseFehlerFuer("state:fuelreq");
  if (/^Erst bestätigen/.test(text)) return !!leseFehlerFuer("state:conf") || !!leseFehlerFuer("state:conf2");   // die Bestätigungen sind nicht gelesen
  if (/^Monat .*abgeschlossen/.test(text)) return !!leseFehlerFuer("state:monatsabschluss");
  if (typeof navigator !== "undefined" && navigator && navigator.onLine === false) return /fetch|netz|network|load failed|verbindung/i.test(text) || err.code === "datei_ohne_netz";
  return istNetzAusfall(err);
}

let senden = null, lauf = null, uhr = null;
const wartende = () => meine().filter(([k, v]) => !v.refus && !laufend.has(k));
function planen(ms = NOCHMAL_MS) { if (!uhr && senden && wartende().length) uhr = setTimeout(() => { uhr = null; belegeNachholen(); }, ms); }

/** Renvoie ce qui attend, l'un après l'autre. Un seul onglet à la fois. */
export function belegeNachholen() {
  if (lauf) return lauf;
  const tun = async () => {
    const l = lager(); if (!l || !senden) return;
    for (const [k, v] of wartende()) {
      if (typeof navigator !== "undefined" && navigator && navigator.onLine === false) break;
      if (kontoAktuell() !== v.konto || !(k in alle())) continue;   // déconnecté ou déjà parti entre-temps
      let paket; try { paket = await l.get(k); } catch { break; }
      try { if (!paket || !paket.args) throw new Error(FOTO_WEG_TEXT); await senden({ ...v, ...paket }); await belegErledigt(k); }
      catch (err) {
        if (belegSollWarten(err)) break;
        if (/bereits eingereicht/.test(String(err && err.message))) { await belegErledigt(k); continue; }
        const e = { ...alle() }; if (e[k]) { e[k] = { ...e[k], refus: String((err && err.message) || "").slice(0, 300) || "ohne Grund" }; try { schreiben(e); } catch { /* bloqué */ } melden(); }
      }
    }
  };
  const sperren = typeof navigator !== "undefined" && navigator && navigator.locks;
  const p = (wartende().length ? (sperren ? sperren.request("josan-beleg-ausgang", { ifAvailable: true }, (s) => (s ? tun() : null)) : tun()) : Promise.resolve()).catch(() => {});
  lauf = p; p.then(() => { if (lauf === p) lauf = null; planen(); }); return p;
}

let verbunden = false;
/** Appelé par `useKraftstoff` : `fn(envoi)` passe par saveFile et la porte du Repository. */
export function ausgangVerbinden(fn) {
  senden = fn; if (!belegAusgangAn()) return;
  if (!verbunden && typeof window !== "undefined" && typeof window.addEventListener === "function") {
    verbunden = true; const los = () => { if (wartende().length) belegeNachholen(); };
    window.addEventListener("online", los); aufLeseWiederDa(() => setTimeout(los, 1500));
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") los(); });
  }
  if (wartende().length) belegeNachholen();
}

/** Texte stable pour `useSyncExternalStore` : mes envois qui attendent ou refusés. */
export function ausgangText() { const m = belegAusgangAn() ? meine().filter(([k]) => !laufend.has(k)) : []; return m.length ? JSON.stringify(m) : ""; }

/** MA-1 24.12 : la demande elle-même (« Neue Anfrage », « Notfall-Tankung »), pendant une panne. Encore ici : elle attend ; refusée au moment de partir : le motif. */
function anfrageImAusgang(k, v) {
  return { ...v.anfrage, id: "ausgang-" + k, imAusgang: true, createdAt: new Date(v.t).toISOString(),
    ...(v.refus ? { status: "abgelehnt", ablehnungsgrund: `${v.refus.replace(/[.\s]+$/, "")}. Deine Anfrage ist nicht angekommen` } : { status: "eingereicht", offlineWartend: true }) };
}
/** L'Anfrage dit ce qui est vrai : Beleg encore sur le téléphone, ou refusé au moment de partir. Le serveur a déjà le Beleg : rien. */
export function ausgangMarkieren(anfragen, text) {
  if (!text) return anfragen;
  const je = new Map(), neu = [], da = new Set((anfragen || []).map((a) => a && a.clientRequestId).filter(Boolean));
  for (const [k, v] of JSON.parse(text)) { if (v.art !== "anfrage") je.set(v.transaktionId, { k, ...v }); else if (!da.has(v.anfrage.clientRequestId)) neu.unshift(anfrageImAusgang(k, v)); }
  return [...neu, ...(anfragen || [])].map((a) => {
    const v = a && a.transaktion && je.get(a.transaktion.id); if (!v) return a;
    if (v.refus) return { ...a, belegAbgewiesen: /^Monat .*abgeschlossen/.test(v.refus) ? "Der Monat ist schon abgeschlossen" : v.refus };
    if (v.art === "nach") return { ...a, belegWartet: true };
    if (a.beleg && a.beleg.status !== "fehlt") return a;
    return { ...a, status: "beleg_erhalten", belegWartet: true, beleg: { ...(a.beleg || {}), status: "unterwegs", belegBetrag: v.betrag, clientRequestId: v.k } };   // « unterwegs » : ni « fehlt » (plus de relance), ni « eingereicht » (rien à compléter encore)
  });
}
