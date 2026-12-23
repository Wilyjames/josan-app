// ============================================================
//  t-mateam · TEAM POINT 3 (11.11) — le vocal du Mitarbeiter dans le fil de Team (TeamFil).
//  Les MÊMES pas que ChatFil (chat/components/MaChatSchichten.jsx, spracheSenden, B.ma2 t-3), sans règle neuve :
//  les bornes sont celles du contrat (chat/sprache/vertrag.js) et du serveur posé en prod (20261108220200 :
//  ma_chat_sprache_ablegen, porte du fil chat:konv:<id> ; 20261108220400 : 90 jours) ; aucune migration.
//   1. refus d'office en Nur-Ansicht et sur un fil archivé (rien ne part) ;
//   2. la prise passe le contrat (format, 0,3–120 s, ≤ 1 Mo) ;
//   3. le son d'abord dans un fil qui existe, la bulle d'abord dans une conversation neuve (A5, chat/fadenZuerst.js) ; (spracheRepository.ablegen, clé du fil), avec un id gardé tant que la bulle n'est pas posée :
//      un rejeu après un échec réutilise le MÊME id (le serveur rend l'id déjà posé : pas de second son) ;
//   4. puis la bulle (konv.senden, sendeSchluessel "sprache:<id>" : l'envoi est idempotent) ; verdict par sendeGelungen.
//  Une erreur levée est affichée par SpracheAufnahme, et la prise reste disponible.
// ============================================================
import { spracheRepository } from "../chat/sprache/repository.js";
import { spracheFehler, spracheText, welleNormieren, neueSpracheId, SPRACHE_MAX_MS } from "../chat/sprache/vertrag.js";
import { sendeGelungen } from "../chat/logic.js"; import { mitFaden, fadenDa } from "../chat/fadenZuerst.js";
import { MA_ANSICHT_SPERRWORT } from "../../lib/roles.js";

export const ARCHIVIERT_TEXT = "Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen).";
export const NOCHMAL_TEXT = "Das hat nicht geklappt — bitte erneut versuchen.";

export async function teamSpracheSenden(e, { aktiv, konv, nurLesen = false, archiviert = false, idRef, repo = spracheRepository, neueId = neueSpracheId, da = fadenDa }) {
  if (nurLesen) throw new Error(MA_ANSICHT_SPERRWORT);
  if (archiviert) throw new Error(ARCHIVIERT_TEXT);
  const dauerMs = Math.min(SPRACHE_MAX_MS, Math.round(Number(e && e.dauerMs) || 0));
  const grund = spracheFehler({ mime: e && e.mime, dauerMs, groesse: e && e.blob && e.blob.size });
  if (grund) throw new Error(grund);
  if (!idRef.current) idRef.current = neueId();
  const id = idRef.current;
  const welle = welleNormieren(e.pegel);
  const ablegen = async () => { try { await repo.ablegen(aktiv.konvId, id, { blob: e.blob, mime: e.mime, dauerMs, welle }); }
  catch (err) {
    throw new Error(err && err.code === "42501" ? "Dafür fehlt die Berechtigung."
      : err && err.code === "54000" ? "Heute schon zu viele Sprachnachrichten — bitte morgen wieder." : NOCHMAL_TEXT, { cause: err });
  } };
  const baustelle = aktiv.art === "abteilung" ? (aktiv.abteilung && aktiv.abteilung.label) || "" : (aktiv.schicht && aktiv.schicht.baustelle) || "";
  const senden = async () => { try { return await konv.senden({ text: spracheText(dauerMs), sprache: { id, dauerMs, welle }, baustelle, sendeSchluessel: "sprache:" + id }, { nurLesen }); }
  catch (err) { throw new Error(NOCHMAL_TEXT, { cause: err }); } };
  const r = await mitFaden(aktiv.konvId, { anlegen: ablegen, senden, da });   // A5 (23.12) : conversation neuve = la bulle d'abord, le serveur refuse le son d'un fil qui n'existe pas
  if (!sendeGelungen(r).gesendet) throw new Error(NOCHMAL_TEXT);
  idRef.current = null;
}
