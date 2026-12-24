// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA LISTE COMMUNE, telle que la Lage, « Mein Überblick » et l'onglet
//  « Heute » de Wily la tiennent (smart/useLageListe.js → zwillingNeu/kern/liste.js). AUCUN calcul ici : la même source,
//  les mêmes nombres (smart/lageStand.js#bestandVon), les mêmes phrases. Pas lu : null, jamais 0.
// ============================================================
import { useEffect, useMemo, useReducer } from "react";
import { useLageListe } from "../../smart/useLageListe.js";
import { lageNeuAn } from "../../smart/lageListe.js";
import { bestandVon, standSatz } from "../../smart/lageStand.js";
import { einfachSatz } from "../../../components/zeilenWorte.js";
import { zustandStand } from "../../zwillingZustand/zustand.js";
import { bestandNeu, FRIST_MS } from "../../zwillingNeu/kern/bestand.js";
import { useZaehltNoch } from "../../zwillingNeu/kern/zahlFertig.js";
import { tonVon } from "../../zwillingNeu/kern/ton.js";
import { profilVon, uhrVon } from "./quellen.js";

// « Eine Zahl steht erst da, wenn ihre Quelle ganz gelesen ist » (kern/bestand.js) : la règle de « Mein Überblick », pas une à nous. Une seule mémoire pour la tête et les cartes.
const bestand = bestandNeu(), istRot = (e) => tonVon(e) === "rot";

/** Une source charge encore, ou la coque compte encore à l'ouverture (kern/zahlFertig.js, la garde du bouton J et du menu : « Eine Zahl, die noch wächst, steht nirgends als echte Zahl ») :
 *  la liste n'est pas entière, donc `bestand` = le dernier nombre entier de cette session, sinon null. */
export const ganzeListe = (merk, profil, roh, zaehlt, jetzt = undefined) => (roh && Array.isArray(roh.eintraege) ? merk.sieh(profil, zaehlt && !roh.vorlaeufig ? { ...roh, vorlaeufig: true } : roh, jetzt, istRot) : null);

/** La liste commune de ce profil, vivante ; null tant qu'elle n'existe pas (clé de la liste éteinte, pas de profil de bureau).
 *  Avec `ganz` et `bestand` : tant qu'une source charge (ou que la file n'est pas comparée au plan), `bestand` est null et aucun nombre ne se montre. */
export function useGemeinsameListe(ctx) {
  const profil = profilVon(ctx), roh = useLageListe({ an: !!profil && lageNeuAn(), drole: profil || null }), zaehlt = useZaehltNoch(), [n, neu] = useReducer((x) => x + 1, 0);
  useEffect(() => { const t = setTimeout(neu, FRIST_MS + 50); return () => clearTimeout(t); }, [profil]);   // l'attente a une fin (useListe.js) : passé ce délai, le nombre s'écrit et ce qui manque est nommé
  return useMemo(() => { void n; return ganzeListe(bestand, profil, roh, zaehlt); }, [roh, profil, zaehlt, n]);
}

/** La liste est-elle lue ? (la file du profil est arrivée) */
export const istGelesen = (liste) => !!(liste && Array.isArray(liste.eintraege) && liste.gelesen);

/** Les nombres de la Lage : { offen, rot, faelle?, weitere?, spaeter? } ; null = pas lu, ou une source charge encore : aucun nombre provisoire. */
export function bestandDer(liste) {
  if (!istGelesen(liste) || (liste.bestand === undefined && ungelesenDer(liste).laedt.length)) return null;
  try { return bestandVon(liste) || null; } catch { return null; }
}

/** Le nombre de l'onglet « Heute » : celui de la phrase de la Lage, « Bei dir liegen n Sachen ». null = pas lu. */
export function zahlHeute(liste) {
  const b = bestandDer(liste);
  return b && Number.isFinite(b.offen) ? b.offen : null;
}

/** Rien n'est à cette personne, elle ne fait que voir : la règle de « Mein Überblick » (zwillingNeu/mein/MeinZwillingNeu.jsx, `nurMit`), une fois tout arrivé. */
export function nurMitlesen(liste) {
  if (!istGelesen(liste) || ungelesenDer(liste).laedt.length) return false;
  const karten = Array.isArray(liste.karten) ? liste.karten : liste.eintraege;
  return karten.length > 0 && karten.every((e) => e && e.meins === false);
}

/** Les phrases de la maison sur ce nombre : `einfach` = « Bei dir liegen 37 Sachen. 14 davon sind dringend: Fang dort an. »
 *  (rien à elle : « Dir selbst ist nichts zugeteilt. Du siehst … »), coupée en `kopf` (la première phrase) et `rest` (la suite) ;
 *  `stand` = « 37 Zeilen, 14 dringend · 167 Fälle ». */
export function saetzeDer(liste) {
  if (!istGelesen(liste)) return { einfach: "", kopf: "", rest: "", stand: "" };
  const b = bestandDer(liste), einfach = b ? einfachSatz(b, { mitlesen: nurMitlesen(liste) }) : "", schnitt = einfach.indexOf(". ");
  return { einfach, kopf: schnitt < 0 ? einfach : einfach.slice(0, schnitt + 1), rest: schnitt < 0 ? "" : einfach.slice(schnitt + 2), stand: standSatz(liste) };
}

/** Ce qui manque à la lecture, dans les mots de la liste : { fehlt: [...], laedt: [...] }. */
export function ungelesenDer(liste) {
  const alle = liste && Array.isArray(liste.nichtGelesen) ? liste.nichtGelesen : [], laedt = liste && Array.isArray(liste.laedt) ? liste.laedt : [];
  return { fehlt: alle.filter((x) => !laedt.includes(x)), laedt };
}

/** « hh:mm » de la dernière lecture réelle : les cas calculés, sinon la file de l'app. Rien de lu : null. */
export function standUhr(liste, zustand = zustandStand()) {
  const ms = liste && liste.stand && Number.isFinite(liste.stand.gelesen) ? liste.stand.gelesen : null;
  if (ms !== null) return uhrVon(ms);
  const am = zustand && zustand.gelesenAm ? new Date(zustand.gelesenAm).getTime() : NaN;
  return istGelesen(liste) ? uhrVon(am) : null;
}
