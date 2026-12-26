// ============================================================
//  Z1 · CORRECTIF APRÈS L'AUDIT (13.12.2026, ch. 10) — LE CATALOGUE DÉCIDE AUSSI DES CLOCHES.
//  Clé zwilling:katalog_ueberall_1213 (fiche docs/schalter/zwilling-katalog-ueberall-1213.md).
//
//  Avant : seules 130 lignes du catalogue (règles, modèles, étapes de chaîne) pilotaient un destinataire. Les cloches de
//  la Glocke — celles que la Mitarbeiter-App, le Chat et chaque module émettent — partaient à l'adresse écrite dans le
//  code (`dispo:<profil>`).
//
//  AN : au moment d'ENVOYER, une cloche adressée au bureau (`dispo` ou `dispo:<profil>`) dont le type est rattaché à une
//  ligne du catalogue (anker.js GLOCKE_ANKER) part aux profils que donne le serveur pour cette ligne aujourd'hui
//  (zwilling_glocke_ziele : les profils de la ligne, et la Vertretung d'un profil dont tous les comptes sont absents —
//  la même règle que zwilling_verteilung). Rien d'autre ne change : même id, même texte, mêmes gestes.
//    · RÈGLE DU PROFIL PRINCIPAL (tranchée le 13.12) : envoyée depuis le bureau, la cloche va aux COMPTES dont le profil
//      principal (drole) est celui de la ligne (`konto:<id>`), jamais à ceux qui ne l'ont qu'en profil secondaire (droles).
//      Envoyée depuis la Mitarbeiter-App (le serveur refuse `konto:` à un Mitarbeiter), l'adresse reste `dispo:<profil>`.
//    · étape 8 allumée (zwilling:alt_rueckbau_1213) : le catalogue SEUL décide ; sinon il AJOUTE ses profils à l'adresse
//      d'hier, sans rien retirer (même règle que la file, src/lib/entscheidungen.js) ;
//    · une cloche « kritisch » (Notfall…) ne perd jamais un destinataire : on ajoute toujours, on ne retire pas ;
//    · restent sur le chemin d'hier : un type sans ligne, un rattachement non sûr, paie / absence / santé
//      (GLOCKE_GESCHUETZT), un destinataire nommé par l'acte (GLOCKE_ZIEL_VOM_AKT), une cloche à un Mitarbeiter
//      (`ma:`), à un compte (`konto:`), une ligne qui ne nomme aucun profil du bureau, et tout envoi quand le serveur
//      n'a pas répondu (rien n'est jamais perdu ni inventé) ;
//    · plusieurs destinataires = plusieurs adresses sous le MÊME id : la table `notifications` les range par
//      (destinataire, id) et le retrait de l'émetteur les retire toutes. Le magasin KV, lui, range par id : hors du
//      backend `tables`, une cloche qui irait à plusieurs profils garde son adresse d'hier.
//  AUS : la Glocke d'hier, à l'octet (le dépôt n'est pas touché).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";   // la carte déjà lue, sans relance de lecture (comme signalEinmal dans la Glocke)
import { BUERO_PROFILE } from "./stand.js";
import { glockeZeile } from "./anker.js"; import { zieleRufen } from "./zieleSammeln1223.js";   // C2-VITESSE : zwilling_glocke_ziele, une demande pour les appels du même instant

export const UEBERALL_SCHALTER = "zwilling:katalog_ueberall_1213";
const RUECKBAU = "zwilling:alt_rueckbau_1213";
export const ZIELE_GUELTIG_MS = 2 * 60 * 1000;

export function ueberallAn() {
  try { return schalterAn(UEBERALL_SCHALTER) === true; } catch { return false; }
}
function rueckbau() {
  try { return schalterAn(RUECKBAU) === true; } catch { return false; }
}

/** Les profils du bureau d'une adresse d'hier : `dispo:<p>` → [p] ; `dispo` (tout le bureau) → les 15 ; autre → null. */
export function bueroAdresse(an) {
  const s = String(an || "");
  if (s === "dispo") return [...BUERO_PROFILE];
  if (s.startsWith("dispo:")) { const p = s.slice(6); return BUERO_PROFILE.includes(p) ? [p] : null; }
  return null;
}

/**
 * LA RÈGLE, PURE. `lot` : les cloches telles que l'émetteur les a écrites. `ziele` : { <katalog_id>: [profils] } (réponse
 * du serveur, déjà Vertretung comprise). Rend le lot à envoyer : une cloche non concernée est rendue TELLE QUELLE (même
 * objet) ; une cloche concernée devient une cloche par profil (même id, `an` changé), dans l'ordre de roles.js.
 * `mehrere` : false quand le dépôt ne sait pas ranger deux adresses sous un même id (KV) → une seule adresse ou rien.
 */
export function glockenUmleiten(lot, ziele, opt = {}) {
  return glockenUmleitenMitHerkunft(lot, ziele, opt).lot;
}
/** La même règle ; `von[j]` dit de quelle cloche de l'émetteur vient la j-ième cloche envoyée. */
export function glockenUmleitenMitHerkunft(lot, ziele, { ersetzen = false, mehrere = true } = {}) {
  const out = [];
  const von = [];
  const liste = Array.isArray(lot) ? lot : [];
  for (let i = 0; i < liste.length; i += 1) {
    const n = liste[i];
    const vor = out.length;
    umleitenEine(n, ziele, ersetzen, mehrere, out);
    for (let j = vor; j < out.length; j += 1) von.push(i);
  }
  return ohneKopien(liste, out, von);
}
/**
 * C2-UEBUNG 23.12 · une Absage écrite à chefin, einsatzleiter et master est UNE nouvelle : si la ligne du catalogue les
 * conduit toutes chez l'Einsatzleitung, elle n'y sonne qu'une fois (avant : trois). Même destinataire, même contenu, même
 * id à l'adresse près, et au moins une des deux conduite ici ; sinon rien n'est touché. La cloche écrite pour ce
 * destinataire garde sa place. `fuer[i]` : où est partie la cloche i de l'émetteur.
 */
function ohneKopien(liste, out, von) {
  const lot = [], neuVon = [], fuer = [], platz = new Map();
  out.forEach((n, j) => {
    const i = von[j];
    const id = n && typeof n === "object" && n.id ? String(n.id) : "";
    const k = id ? JSON.stringify([n.an, id.replace(/:dispo:[a-z_]+$/, ""), n.typ, n.prioritaet, n.titel, n.text]) : "";
    const da = k ? platz.get(k) : undefined;
    const eigen = n === liste[i];
    if (da !== undefined && neuVon[da] !== i && !(eigen && lot[da] === liste[neuVon[da]])) {
      if (eigen) lot[da] = n;
      if (fuer[i] === undefined) fuer[i] = da;
      return;
    }
    if (k && da === undefined) platz.set(k, lot.length);
    if (fuer[i] === undefined) fuer[i] = lot.length;
    lot.push(n); neuVon.push(i);
  });
  return { lot, von: neuVon, fuer };
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** La réponse du serveur pour une ligne : { profile: [...], konten?: [...] } (konten : seulement pour un compte du bureau). */
function zielVon(ziele, zeile) {
  const z = ziele && ziele[zeile];
  if (!z || typeof z !== "object" || !Array.isArray(z.profile)) return null;
  const profile = z.profile.filter((p) => BUERO_PROFILE.includes(p));
  const konten = Array.isArray(z.konten) ? z.konten.filter((k) => typeof k === "string" && UUID.test(k)) : null;
  return { profile, konten };
}
function umleitenEine(n, ziele, ersetzen, mehrere, out) {
  const zeile = n && typeof n === "object" ? glockeZeileQ1(n.typ) : null;   // Q1 #9 : clé AUS = glockeZeile
  const alt = zeile ? bueroAdresse(n.an) : null;
  const z = zeile ? zielVon(ziele, zeile) : null;
  if (!alt || !z || !z.profile.length) { out.push(n); return; }
  const nurDazu = !ersetzen || String(n.prioritaet || "").toLowerCase() === "kritisch";
  let adressen;
  if (z.konten) {
    // RÈGLE DU PROFIL PRINCIPAL (Z1, 13.12) : les comptes dont le profil PRINCIPAL (drole) est celui de la ligne — jamais
    // l'addition des profils secondaires. Aucun compte principal : personne ne serait prévenu → la cloche d'hier.
    if (!z.konten.length) { out.push(n); return; }
    adressen = [...(nurDazu ? [n.an] : []), ...z.konten.map((k) => "konto:" + k.toLowerCase())];
  } else {
    // envoyé depuis la Mitarbeiter-App : le serveur refuse `konto:` à un Mitarbeiter ; l'adresse de profil reste
    const set = new Set(z.profile);
    if (nurDazu) alt.forEach((p) => set.add(p));
    adressen = BUERO_PROFILE.filter((p) => set.has(p)).map((p) => "dispo:" + p);
    if (n.an === "dispo" && adressen.length === BUERO_PROFILE.length) { out.push(n); return; }
  }
  adressen = [...new Set(adressen)];
  if (adressen.length === 1 && adressen[0] === n.an) { out.push(n); return; }
  if (adressen.length > 1 && !mehrere) { out.push(n); return; }
  for (const an of adressen) out.push(an === n.an ? n : { ...n, an });
}

// ------------------------------------------------------------
//  LA LECTURE DES DESTINATAIRES (zwilling_glocke_ziele) — en mémoire deux minutes, par ligne.
// ------------------------------------------------------------
const ZIELE = new Map();   // katalog_id → { ziel: { profile, konten? }, am }
export function _zieleVergessen() { ZIELE.clear(); }

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** Les destinataires du jour pour ces lignes ; une ligne que le serveur n'a pas rendue reste absente (chemin d'hier). */
export async function zieleLesen(ids, { rpc = echtesRpc, jetzt = Date.now(), netzFehler = null } = {}) {
  const alle = [...new Set((ids || []).filter((x) => typeof x === "string" && /^[0-9a-f]{10}$/.test(x)))];
  const out = {};
  const fehlt = [];
  for (const id of alle) {
    const e = ZIELE.get(id);
    if (e && jetzt - e.am < ZIELE_GUELTIG_MS) out[id] = e.ziel; else fehlt.push(id);
  }
  if (fehlt.length) {
    let d = null;
    try { d = await zieleRufen(rpc, fehlt); } catch (e) { d = null; if (netzFehler) netzFehler(e); }
    if (d && typeof d === "object") {
      for (const id of fehlt) {
        const x = d[id];
        if (!x || typeof x !== "object" || !Array.isArray(x.profile)) continue;
        const ziel = Object.freeze({ profile: Object.freeze(x.profile.filter((p) => BUERO_PROFILE.includes(p))),
          ...(Array.isArray(x.konten) ? { konten: Object.freeze(x.konten.filter((k) => typeof k === "string")) } : {}) });
        ZIELE.set(id, { ziel, am: jetzt });
        out[id] = ziel;
      }
    }
  }
  return out;
}

// ------------------------------------------------------------
//  23.12.2026 — UN FAIT, UN COMPTE, UNE CLOCHE. L'émetteur écrit une cloche par profil (« ln-abgelehnt-esk:einsatzleiter:… »,
//  « …:projektmanager:… ») ; le catalogue les remettait toutes au même compte, chacune sous son id : la personne lisait
//  deux fois la même phrase. Une cloche remise à un compte prend l'id de la première qui dit la même chose (même type,
//  titre, texte) et dont l'id ne diffère QUE par le nom du profil : le serveur ne garde alors qu'une ligne.
// ------------------------------------------------------------
const ohneProfil = (id) => String(id).split(":").map((t) => (BUERO_PROFILE.includes(t) ? "*" : t)).join(":");
export function gleicheIdJeKonto(lot, original, gemerkt) {
  return lot.map((n) => {
    if (!n || original.includes(n) || !n.id || !String(n.an || "").startsWith("konto:")) return n;
    const k = JSON.stringify([n.an, n.typ, n.titel, n.text, ohneProfil(n.id)]);
    const erste = gemerkt.get(k);
    if (erste) return erste === n.id ? n : { ...n, id: erste };
    if (gemerkt.size >= 500) gemerkt.delete(gemerkt.keys().next().value);
    gemerkt.set(k, n.id);
    return n;
  });
}

// ------------------------------------------------------------
//  L'ACCROCHE AU DÉPÔT DE LA GLOCKE (une ligne en fin de notifications/repository.js, comme signalEinmalAnbringen).
//  `sende` et `sendeAlle` passent par la règle ; le retrait, la lecture et les gestes ne changent pas.
// ------------------------------------------------------------
export function katalogGlockeAnbringen(repo, { backend = () => "", an = ueberallAn, ersetzen = rueckbau, rpc } = {}) {
  if (!repo || typeof repo !== "object" || repo.__katalogUeberall) return repo;
  const sende = repo.sende;
  const sendeAlle = repo.sendeAlle;
  if (typeof sende !== "function" || typeof sendeAlle !== "function") return repo;
  const ein = () => { try { return an() === true; } catch { return false; } };
  const gleich = (lot) => ({ lot, fuer: lot.map((_, i) => i) }), gemerkt = new Map();   // 23.12.2026 : l'id de la première cloche d'un fait, par compte
  const umleiten = async (lot) => {
    const ids = lot.map((n) => (n && typeof n === "object" ? glockeZeileQ1(n.typ) : null)).filter((z, i) => z && bueroAdresse(lot[i].an));   // Q1 #9 : clé AUS = glockeZeile
    if (!ids.length) return gleich(lot);
    let ziele;
    let weg = null;
    try { ziele = await zieleLesen(ids, { ...(rpc ? { rpc } : {}), netzFehler: (e) => { weg = e; } }); } catch { return gleich(lot); }
    // Z3 26.12 (netz:nicht_warten_1226) : le réseau est tombé pendant la question. La cloche est déjà gardée sur l'appareil ; envoyée maintenant, elle ne sonnerait que chez l'adresse d'origine
    // (mesuré, Panne au sortir d'un tunnel : une personne sur deux). Elle attend et redemande. Un serveur qui répond une erreur : le chemin d'hier.
    if (weg && lot.every((n) => n && n[VORGEMERKT]) && !Number(weg.status) && /fetch|network|load failed|abort|timed? ?out/i.test(String(weg.message || weg))) throw Object.assign(new Error("Empfänger nicht gelesen: " + String(weg.message || weg)), { vorlaeufig: true });
    let mehrere = false;
    try { mehrere = backend() === "tables"; } catch { mehrere = false; }
    let ers = false;
    try { ers = ersetzen() === true; } catch { ers = false; }
    const u = glockenUmleitenMitHerkunft(lot, ziele, { ersetzen: ers, mehrere });
    return mehrere ? { lot: gleicheIdJeKonto(u.lot, lot, gemerkt), fuer: u.fuer } : u;
  };
  // AUS : l'appel d'hier, sans même un tour de plus (la fonction n'est pas async : la promesse rendue est celle d'hier)
  repo.sende = function sendeNachKatalog(n) {
    if (!ein()) return sende.call(this, n);
    return sendeAn.call(this, n);
  };
  async function sendeAn(n) {
    const { lot } = await umleiten([n]);
    if (lot.length === 1 && lot[0] === n) return sende.call(this, n);
    if (lot.length === 1) return sende.call(this, lot[0]);
    const r = await sendeAlle.call(this, lot);
    return Array.isArray(r) && r.length ? r[0] : r;
  }
  repo.sendeAlle = function sendeAlleNachKatalog(liste) {
    if (!ein()) return sendeAlle.call(this, liste);
    return sendeAlleAn.call(this, liste);
  };
  async function sendeAlleAn(liste) {
    const lot = Array.isArray(liste) ? liste.filter(Boolean) : [];
    if (!lot.length) return sendeAlle.call(this, liste);
    const { lot: neu, fuer } = await umleiten(lot);
    if (neu.length === lot.length && neu.every((x, i) => x === lot[i])) return sendeAlle.call(this, liste);
    const r = await sendeAlle.call(this, neu);
    if (!Array.isArray(r)) return r;
    // le retour suit le lot de l'ÉMETTEUR (une entrée par cloche écrite par lui : celle de sa première adresse)
    const zurueck = lot.map((_, i) => r[fuer[i]]);
    // le compte rendu du serveur que porte le tableau (mitServerBericht, propriété non énumérable) suit aussi
    for (const k of Object.getOwnPropertyNames(r)) {
      if (/^\d+$/.test(k) || k === "length") continue;
      const d = Object.getOwnPropertyDescriptor(r, k);
      if (d) Object.defineProperty(zurueck, k, d);
    }
    return zurueck;
  }
  Object.defineProperty(repo, "__katalogUeberall", { value: true, enumerable: false });
  return repo;
}
import { glockeZeileQ1 } from "./q1Konzept/glockeAnker.js";   // HF2 Q1 #9 (zwilling:q1_konzept_1213) — import en bas (aucune ligne décalée)
import { VORGEMERKT } from "../notifications/vorabDepot1226.js";   // feuille sans import (aucune boucle)
