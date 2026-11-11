// ============================================================
//  EXT-04 · CH1 (28.10.2026) — LE MESSAGE QU'ON VIENT D'ENVOYER SE VOIT.
//
//  Écran-Test Staging, rapport (4) : après « ➤ », le message propre
//  n'apparaissait qu'au rechargement. Le canal temps réel `chat:<id>` est
//  refusé (realtime.messages sans policy), et la relecture qui suit l'envoi
//  peut rapporter l'état d'AVANT l'écriture (storage.js : une réponse plus
//  vieille que la version tenue est servie telle quelle, n°460 ②).
//
//  Ce module tient, par fil, les messages que CET écran a envoyés avec
//  succès, jusqu'à ce que le serveur les rende. Lecture pure : il ne parle à
//  aucun magasin. Un message ne s'y inscrit qu'APRÈS un envoi abouti
//  (`sendeGelungen`) — on ne montre jamais un message qui n'est pas posé.
//
//  Doublon impossible : le serveur « rend » un message vorab quand il porte
//  le même id, la même clé d'envoi, ou (mode tables, ids uuid) le même auteur
//  et le même texte daté au plus tôt une minute avant l'envoi.
// ============================================================
import { sortNachrichten } from "./logic.js";

/** Au-delà, un message que le serveur n'a toujours pas rendu cesse d'être
 *  montré : l'écran ne garde pas un fantôme indéfiniment. */
export const VORAB_MAX_MS = 5 * 60_000;
const TOLERANZ_MS = 60_000;

const offen = new Map(); // konvId → Map(cle → { msg, seit })

const cle = (m) => String((m && (m.id || m.sendeSchluessel)) || "");

function gleich(server, vorab) {
  if (!server || !vorab) return false;
  if (vorab.id && server.id === vorab.id) return true;
  if (vorab.sendeSchluessel && server.sendeSchluessel) return server.sendeSchluessel === vorab.sendeSchluessel; // 11.11 : deux clés d'envoi = deux rédactions ; un second « ok » n'est pas le premier
  if (!vorab.vonId || server.vonId !== vorab.vonId) return false;
  if (String(server.text || "") !== String(vorab.text || "")) return false;
  const ts = Date.parse(server.ts || ""), vs = Date.parse(vorab.ts || "");
  return !Number.isFinite(ts) || !Number.isFinite(vs) || ts >= vs - TOLERANZ_MS;
}

/** Inscrit le message d'un envoi abouti. `r` = la réponse de la porte,
 *  `eingabe` = ce que l'écran a envoyé (sert quand la porte ne rend pas
 *  le message, mode tables : `{ ok: true }`). Rend le message inscrit. */
export function eigeneVormerken(konvId, r, eingabe = {}, now = Date.now()) {
  if (!konvId) return null;
  const msg = (r && r.msg) || {
    id: null,
    sendeSchluessel: eingabe.sendeSchluessel || null,
    text: String(eingabe.text || ""),
    vonId: eingabe.vonId || null,
    vonName: eingabe.vonName || "—",
    dateiName: eingabe.dateiName || null,
    dateiId: eingabe.dateiId || null,
    gelesenVon: [],
    ts: new Date(now).toISOString(),
  };
  const k = cle(msg);
  if (!k) return null;
  if (!offen.has(konvId)) offen.set(konvId, new Map());
  offen.get(konvId).set(k, { msg: { ...msg, vorab: true }, seit: now });
  return msg;
}

/** La liste du serveur, plus les messages propres qu'il ne rend pas encore.
 *  Ceux qu'il rend (ou trop vieux) sortent du registre. */
export function mitEigenen(konvId, liste, now = Date.now()) {
  const server = Array.isArray(liste) ? liste : [];
  const fil = offen.get(konvId);
  if (!fil || !fil.size) return server;
  const dazu = [];
  for (const [k, e] of fil) {
    if (now - e.seit > VORAB_MAX_MS || server.some((m) => gleich(m, e.msg))) fil.delete(k);
    else dazu.push(e.msg);
  }
  if (!fil.size) offen.delete(konvId);
  return dazu.length ? sortNachrichten({ messages: [...server, ...dazu] }) : server;
}

/** Bancs et sortie d'usine. */
export function vorabLeeren() { offen.clear(); }
