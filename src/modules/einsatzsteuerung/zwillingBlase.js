// ============================================================
//  06.11.2026 · ORDRE DE PROPRIETAIRE (hotfix prod) — LE ZWILLING NE S'ARRÊTE QUE
//  QUAND ON LE DÉSACTIVE.
//
//  « Le Zwilling, activé pour bearbeiten une planification, ne s'arrête QUE
//  quand on désactive la fonction — PAS quand on sort du Baustellekasten. »
//
//  CE QUI L'ARRÊTAIT. La bulle (16.10, App.jsx `PlanEdit`) vivait dans un
//  `useState` du composant : chaque démontage de l'écran — sortir du Kasten
//  vers un autre écran, changer de vue, recharger — la remettait à `null`
//  sans un mot. Les cloches retenues repartaient alors normalement, et le
//  « Zwilling fertig » qui devait trier qui prévenir n'existait plus.
//
//  CE QUI LA TIENT MAINTENANT. Un magasin de module, doublé du stockage du
//  navigateur : elle survit au démontage ET au rechargement. Un seul geste
//  l'éteint : `setZwillingBlase(null)`, que seul « Zwilling fertig » appelle
//  (App.jsx `zwillingFertig`). Le hook a la forme exacte de `useState`, pour
//  que les appels existants (`s => …`) ne changent pas.
//
//  La bulle est un objet simple ({tag, kaesten, d, seit, zahl}) : la photo
//  d'armement (`seit`) est faite de chaînes, elle se sérialise telle quelle.
// ============================================================
import { useSyncExternalStore } from "react"; import { blaseAusrichten } from "./zwillingAbschluss1223.js";

export const ZWILLING_SPEICHER = "josan:zwillingBlase";

const lesen = () => {
  try {
    const roh = globalThis.localStorage && globalThis.localStorage.getItem(ZWILLING_SPEICHER);
    const v = roh ? JSON.parse(roh) : null;
    return v && typeof v === "object" && v.tag ? v : null;
  } catch { return null; }
};
const schreiben = (v) => {
  try {
    if (!globalThis.localStorage) return;
    if (v) globalThis.localStorage.setItem(ZWILLING_SPEICHER, JSON.stringify(v));
    else globalThis.localStorage.removeItem(ZWILLING_SPEICHER);
  } catch { /* stockage bloqué : la bulle vit au moins le temps de l'onglet */ }
};

let blase;   //  undefined = pas encore lue
const hoerer = new Set();

export function zwillingBlaseLesen() {
  if (blase === undefined) blase = lesen();
  return blase;
}

export function zwillingBlaseSetzen(neu) {
  const alt = zwillingBlaseLesen();
  const wert = typeof neu === "function" ? neu(alt) : neu;
  blase = wert || null;
  schreiben(blase);
  hoerer.forEach((f) => f());
}

const abonnieren = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };

/** `const [zwillingBlase, setZwillingBlase] = useZwillingBlase();` */
export function useZwillingBlase() {
  const wert = useSyncExternalStore(abonnieren, zwillingBlaseLesen, zwillingBlaseLesen);
  return [wert, zwillingBlaseSetzen];
}

/** Les positions ont bougé (un Kasten effacé ou copié) : le Zwilling suit les siens. */
export function zwillingBlaseNachruecken(week) {
  const alt = zwillingBlaseLesen(), neu = blaseAusrichten(alt, week);
  if (neu !== alt) zwillingBlaseSetzen(neu);
}

/** Pour les bancs : oublie la copie en mémoire (relit le stockage). */
export function zwillingBlaseVergessen() { blase = undefined; }
