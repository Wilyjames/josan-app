// ============================================================
//  V2 · GEDÄCHTNIS · kontext1220.js (compte 3, 20.12.2026) — CONCEPT 15.3 (l. 1172, 15-28) : « une nouvelle question conserve le contexte
//  uniquement pour les objets encore autorisés ». `kontextBehalten` (gedaechtnis/assistent.js) existait sans appelant ; l'appelant naturel,
//  AssistentFrage.jsx, est ÉPINGLÉ (0 ligne) : l'appelant est donc le lecteur du domaine V2 (anschluss/assistent.js), un fichier voisin.
//  Clé concept:v2_assistent_kontext_1220, AUS par défaut : `kontextMit` rend la réponse reçue, MÊME OBJET, et ne lit ni n'écrit la mémoire.
//  AN : la mémoire de la dernière réponse V2 (les chantiers qu'elle a nommés, par profil) passe par `kontextBehalten` contre les chantiers
//  que le profil COURANT est encore autorisé à voir (verdicts déjà filtrés par ses droits) ; la réponse dit ce qui reste dans le contexte et
//  combien d'objets ne sont plus autorisés (retirés, sans les nommer). Mémoire = session du navigateur seulement, rien n'est écrit en base.
//  Aucun nom de personne, aucun id technique, aucun montant, aucune paie. Fiche : docs/schalter/concept-v2-assistent-kontext-1220.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { kontextBehalten } from "./assistent.js";

export const KONTEXT_SCHALTER = "concept:v2_assistent_kontext_1220";
export const kontextAn = () => { try { return schalterAn(KONTEXT_SCHALTER) === true; } catch { return false; } };

let letzte = null;   // { profil, objekte: [{ id }] } — la dernière réponse V2 de CE profil ; jamais écrit hors mémoire du processus
export const kontextLeeren = () => { letzte = null; };
export const kontextStand = () => (letzte ? { profil: letzte.profil, objekte: letzte.objekte.map((o) => ({ ...o })) } : null);

const uniq = (l) => [...new Set(l.filter((x) => typeof x === "string" && x.trim() && x !== "—"))];

/**
 * @param antwort  la réponse du lecteur V2 (gemessen: true)
 * @param o.profil  le profil courant (clé de la mémoire : un autre profil ne retrouve rien)
 * @param o.erlaubt les chantiers que le profil courant peut voir MAINTENANT (verdicts filtrés par les droits)
 * @param o.genannt les chantiers que CETTE réponse nomme
 */
export function kontextMit(antwort, { profil = "", erlaubt = [], genannt = [] } = {}, an = kontextAn) {
  let ein = false; try { ein = an() === true; } catch { ein = false; }
  if (!ein || !antwort || antwort.gemessen !== true) return antwort;
  const frueher = letzte && letzte.profil === profil ? letzte : null;
  letzte = { profil, objekte: uniq(Array.isArray(genannt) ? genannt : []).map((id) => ({ id })) };   // la mémoire suit TOUJOURS la dernière réponse
  if (!frueher || frueher.objekte.length === 0) return antwort;
  const k = kontextBehalten({ objekte: frueher.objekte }, new Set(uniq(Array.isArray(erlaubt) ? erlaubt : [])));
  const zeilen = [];
  if (k.objekte.length) zeilen.push({ text: `Aus deiner letzten Frage bleiben im Blick: ${k.objekte.map((o) => o.id).join(", ")}`, ziel: antwort.ziel });
  if (k.entfernt > 0) zeilen.push({ text: `${k.entfernt} ${k.entfernt === 1 ? "Objekt" : "Objekte"} aus deiner letzten Frage ${k.entfernt === 1 ? "ist" : "sind"} für dich nicht mehr freigegeben und ${k.entfernt === 1 ? "wurde" : "wurden"} aus dem Kontext entfernt`, ziel: antwort.ziel });
  return zeilen.length ? { ...antwort, zeilen: [...(antwort.zeilen || []), ...zeilen] } : antwort;
}
