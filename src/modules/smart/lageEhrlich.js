// ============================================================
//  23.12.2026 · C4 — LA LAGE, SERVEUR COUPÉ : une liste vide n'est « rien d'ouvert » que si elle a été lue.
//  Constat d'ABNAHME-3 (une lecture coupée, app rechargée) : « Keine offenen Aufgaben. 0 », « Keine Frist verlangt eine
//  Kette. 0 », « 0 läuft », là où il y avait 7, 2 et 8. Les blocs de la Lage savent déjà dire « nicht gelesen » ;
//  il leur manquait de le savoir. Un nombre au-dessus de zéro, et tout zéro quand tout est lu, restent tels quels.
// ============================================================
import { nichtAllesGeladen, planTagUngelesen, nurOhneRecht } from "../../lib/planUngelesen.js";
import { usePlanUngelesen } from "../../lib/planUngelesenHook.js";
import { useSyncExternalStore } from "react";
import { eigenesFehltNoch, zustandAbonnieren } from "../zwillingZustand/zustand.js";
import { ungelesenMarkieren, ungelesenVon } from "../../lib/lesbarErledigt1215.js"; import { ersteDateiAbonnieren, ersteDateiFehlt } from "../zwillingZustand/ersteDatei1224.js"; import { lesenUnterwegs, useLesenUnterwegs } from "../../lib/lesenUnterwegs.js";

const KETTEN = "state:ketten";
/** « Jetzt erledigen » : la porte → [son nom dans la liste des non-lues, ses sources]. */
const TUER = Object.freeze({ bestaetigung: ["unbest", ["state:conf", "state:conf2", "plan:index"]], ln: ["ln", ["state:ln", "plan:index"]],
  antr: ["antr", ["state:antraege"]], msgs: ["msgs", ["state:msgs", "state:dispomsgs"]] });
const leer = (x) => Array.isArray(x) && !x.length;

/**
 *  Z4 23.12 — LA PREMIÈRE OUVERTURE. La file du serveur est lue, et vide : ce navigateur vient seulement de mesurer, ses cas ne sont pas
 *  encore revenus (dix secondes au téléphone). La Lage disait « Heute ist nichts zuerst zu tun », « Keine offenen Aufgaben », « nichts
 *  blockiert », puis 165. Vide en attendant n'est pas « rien » : `laedt`, ou « nicht gelesen » si l'envoi est tombé.
 */
function erstNochDa(lage, fehlt) {
  const k = lage && lage.kompass;
  return fehlt && k && k.gelesen && leer(k.aufgaben) ? { ...lage, gelesen: false, kompass: { ...k, gelesen: false, laedt: fehlt === "unterwegs" } } : lage || null;
}

/** 24.12 — ce qui manque encore avant de dire « rien » : la première file du serveur, une première lecture en route, ou la mesure d'ici. */
export function wasFehlt(lesen = lesenUnterwegs()) {
  const f = [ersteDateiFehlt(), lesen ? "unterwegs" : false, eigenesFehltNoch()];
  return f.includes("unterwegs") ? "unterwegs" : f.find(Boolean) || false;
}

/** Ce que `lageFuer` a rangé, moins les zéros que personne n'a comptés. Tout est lu : le même objet. */
export function lageEhrlich(roh, { fehlt = wasFehlt() } = {}) {
  const lage = erstNochDa(roh, fehlt);
  if (!lage || !(nichtAllesGeladen() || (fehlt && lage.horizontZahlen))) return lage;
  const aus = { ...lage, unvollstaendig: true }, k = lage.kompass, kt = lage.ketten;
  // La file réunit toutes les sources : vide alors qu'une manque, elle n'est pas « rien d'ouvert ».
  if (k && k.gelesen && leer(k.aufgaben)) { aus.gelesen = false; aus.kompass = { ...k, gelesen: false }; }
  if (lage.horizontZahlen) aus.horizontZahlen = Object.fromEntries(Object.entries(lage.horizontZahlen).map(([h, n]) => [h, n === 0 ? "–" : n]));
  // JUMEAU-2 (24.12.2026) : seulement des refus de droit (ce profil ne lira jamais ces magasins) : la liste des Fristen, faite de ce que le profil LIT, est vraie
  // quand elle est vide. Avant : « nicht gemessen » pour toujours (Administrator, Lohn, QM, Statistik, Kraftstoff). Une lecture tombée, ou la première file en route : comme avant.
  if (leer(lage.fristKetten) && (fehlt || !nurOhneRecht())) aus.fristKetten = null;
  if (kt && kt.gelesen && !kt.laeuft && leer(kt.wartetAufDich) && (fehlt || nichtAllesGeladen(KETTEN))) aus.ketten = { ...kt, gelesen: false, laeuft: null, wartetAufAndere: null };
  if (Array.isArray(lage.dimensionen)) aus.dimensionen = lage.dimensionen.map((d) => (d && d.zahl === 0 ? { ...d, zahl: null, grund: fehlt === "unterwegs" ? "Die Quellen dieser Dimension werden noch gelesen." : "Die Quellen dieser Dimension wurden nicht gelesen." } : d));
  return aus;
}
/** La même, redessinée quand une lecture tombe ou revient. */
export function useLageEhrlich(lage) { const fehlt = useWasFehlt(); return lageEhrlich(lage, { fehlt }); }
/** Ce qui manque encore, suivi en direct. */
export function useWasFehlt() {
  usePlanUngelesen(); const lesen = useLesenUnterwegs();
  useSyncExternalStore(zustandAbonnieren, eigenesFehltNoch, eigenesFehltNoch); useSyncExternalStore(ersteDateiAbonnieren, ersteDateiFehlt, ersteDateiFehlt);
  return wasFehlt(lesen);
}

/** « Heute im Einsatz » sans semaine : pas créée, ou pas lue ? (`plan: false` = l'écran ne tient aucune semaine d'aujourd'hui.) */
export const heutePlanUngelesen = (heute, zeit = new Date()) => !!heute && !heute.plan && planTagUngelesen([], zeit);

/** « Jetzt erledigen » : « Keine Anträge offen » dont la source est tombée quitte la liste, et la porte est nommée non lue. */
export function erledigenEhrlich(zeilen) {
  const faellt = (z) => !!z && z.zahl === 0 && !!TUER[z.id] && nichtAllesGeladen(TUER[z.id][1]), weg = zeilen.filter(faellt);
  if (!weg.length) return zeilen;
  return ungelesenMarkieren(zeilen.filter((z) => !faellt(z)), [...new Set([...ungelesenVon(zeilen), ...weg.map((z) => TUER[z.id][0])])]);
}
