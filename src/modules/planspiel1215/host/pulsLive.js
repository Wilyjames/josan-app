// ============================================================
//  JUMEAU LIVE 1218 · E2 — LES SONNETTES (étude V2·3 §D.2 couche 1, §D.3 [P], §D.4-D.6, §E2).
//  Chargé par import() depuis host/puls.js, SEULEMENT clé planspiel:jumeau_live_1218 AN : clé AUS, ce module n'est ni
//  chargé ni exécuté (aucun abonnement, aucune minuterie).
//  AN, ville à l'écran :
//   · écoute les sonnettes qui sonnent DÉJÀ dans l'app (0 canal neuf, 0 table publiée) : ① window.storage.subscribe
//     (app_state_rt), ⑥ zwillingEchtzeit (Broadcast « zwilling », clé zwilling:ein_zustand_1213), le magasin
//     « Ein Zustand » (zustandAbonnieren), ② rechteAbonnieren (rechte_rt) ;
//   · trie chaque sonnette par domaine (lesen/klingel.js, pur ; la paie n'est jamais réveillée) ;
//   · REGROUPE : une relecture au plus par fenêtre de 2 s ; 5 s si la fenêtre d'avant a reçu plus de 10 sonnettes ;
//     une relecture à la fois ; ville cachée ou onglet caché → rien (les domaines attendent l'onglet visible) ; hors ligne →
//     rien (la dernière image datée reste ; la relecture part au retour du réseau) ;
//   · la relecture passe par les portes d'aujourd'hui (appDaten.jsx) : les dossiers en cours (la relecture de 60 s), et
//     tout l'onglet si les droits ont changé (la ville se referme sur ce qui n'est plus permis) ;
//   · dit l'état du canal app_state_rt (kanalZustand) : « Live » / « Live unterbrochen seit hh:mm » / « Offline · Stand hh:mm ».
//     Canal pas vivant ou hors ligne : la relecture de 60 s d'appDaten.jsx reprend (le filet) ; retour du canal → une relecture.
//  La ville n'écrit rien et ne produit aucun fait (CV:958).
// ============================================================
import { klingelDomaene } from "../lesen/klingel.js";
import { zwillingEchtzeit } from "../../zwillingZustand/echtzeit.js";
import { zustandAn, zustandAbonnieren } from "../../zwillingZustand/zustand.js";
import { rechteAbonnieren } from "../../../lib/rechte.js";
import { kanalZustand } from "../../../lib/kanalstatus.js";

export const FENSTER = 2000;          // une relecture au plus par fenêtre (même règle que echoStill, 2 s)
export const FENSTER_LAST = 5000;     // sous charge (D.5)
export const LAST = 10;               // plus de 10 sonnettes dans la fenêtre d'avant = charge
export const PRUEFEN = 5000;          // l'état du canal, relu localement (aucune lecture serveur)
export const WIEDER_DA = "Verbindung";   // pseudo-domaine : le canal ou le réseau revient → une relecture

const imBrowser = () => typeof window !== "undefined" && typeof document !== "undefined";
/** La ville est à l'écran : l'onglet visible et la scène montée (même condition que la relecture de 60 s). */
export function standardSichtbar() {
  try { return imBrowser() && !document.hidden && !!document.querySelector(".ps1215"); } catch { return false; }
}
export function standardOnline() {
  try { return typeof navigator === "undefined" || navigator.onLine !== false; } catch { return true; }
}
/** Les quatre sonnettes ; chacune rend sa fonction de désabonnement. `f` reçoit { art, key? }. */
export function standardAbonnieren(f) {
  const weg = [];
  try { if (imBrowser() && window.storage && typeof window.storage.subscribe === "function") weg.push(window.storage.subscribe((c) => f({ art: "app_state", key: c && c.key }))); } catch { /* sans canal : le filet */ }
  try { weg.push(zwillingEchtzeit(() => f({ art: "zwilling" }), { an: zustandAn })); } catch { /* rien */ }
  try { weg.push(zustandAbonnieren(() => f({ art: "zustand" }))); } catch { /* rien */ }
  try { weg.push(rechteAbonnieren(() => f({ art: "rechte" }))); } catch { /* rien */ }
  return weg;
}
/** Les écouteurs de la page (onglet visible, réseau) ; rend le retrait. */
export function standardEreignisse(f) {
  if (!imBrowser()) return () => {};
  document.addEventListener("visibilitychange", f);
  window.addEventListener("online", f);
  window.addEventListener("offline", f);
  return () => { document.removeEventListener("visibilitychange", f); window.removeEventListener("online", f); window.removeEventListener("offline", f); };
}
/** La relecture, par les portes posées par appDaten.jsx sur l'app de la ville (clé AN seulement). Vrai = relu. */
export async function standardRelesen(domaenen) {
  const app = imBrowser() ? window.PL_APP : null;
  if (!app) return false;
  const f = domaenen.has("Rechte") ? app._allesRelesen : app._dossiersRelesen;
  if (typeof f !== "function") return false;
  return (await f()) !== false;
}

/** L'état du canal et du réseau → « live » | « verbindet » | « unterbrochen » | « offline ». */
export function kanalLage(k, online) {
  if (!online) return "offline";
  const st = k && k.status;
  if (st === "SUBSCRIBED") return "live";
  if (st == null || st === "UNBEKANNT") return "verbindet";
  return "unterbrochen";
}

export function pulsLiveStarten({
  melden = () => {}, jetzt = () => Date.now(), uhr = globalThis,
  sichtbar = standardSichtbar, online = standardOnline, kanal = () => kanalZustand("app_state_rt"),
  relesen = standardRelesen, abonnieren = standardAbonnieren, ereignisse = standardEreignisse,
} = {}) {
  let aus = false, timer = null, laeuft = false, zaehler = 0, vorherZahl = 0;
  const offen = new Set();
  let zustand = null, seit = null, stand = jetzt(), zuletzt = [];
  const sagen = () => melden({ zustand, seit, stand, zuletzt });
  const pruefen = () => {
    if (aus) return;
    const z = kanalLage(kanal(), online());
    if (z !== zustand) {
      const war = zustand;
      zustand = z; seit = jetzt();
      if (z === "live" && (war === "unterbrochen" || war === "offline")) { offen.add(WIEDER_DA); planen(); }   // D.6 : une relecture au retour
    }
    sagen();
  };
  const feuern = () => {
    timer = null;
    if (aus) return;
    if (!sichtbar() || !online()) return;                 // les domaines attendent (onglet visible, réseau revenu)
    if (laeuft) { planen(); return; }                      // une relecture à la fois
    const ds = new Set(offen); offen.clear();
    vorherZahl = zaehler; zaehler = 0;
    laeuft = true;
    Promise.resolve().then(() => relesen(ds)).then((ok) => { if (ok) stand = jetzt(); }, () => {}).then(() => {
      laeuft = false;
      if (aus) return;
      zuletzt = [...ds].sort();
      sagen();
      if (offen.size) planen();
    });
  };
  function planen() {
    if (aus || timer || !offen.size) return;
    if (!sichtbar() || !online()) return;
    timer = uhr.setTimeout(feuern, vorherZahl > LAST ? FENSTER_LAST : FENSTER);
  }
  const klingel = (s) => {
    if (aus) return;
    const d = klingelDomaene(s);
    if (d == null) return;                                // la paie ne réveille jamais la ville
    offen.add(d); zaehler += 1;
    planen();
  };
  const weg = abonnieren(klingel) || [];
  const ohneEreignisse = ereignisse(() => { pruefen(); planen(); });
  const intervall = uhr.setInterval(pruefen, PRUEFEN);
  pruefen();
  return () => {
    if (aus) return;
    aus = true;
    if (timer) uhr.clearTimeout(timer);
    uhr.clearInterval(intervall);
    for (const w of weg) { try { if (typeof w === "function") w(); } catch { /* rien */ } }
    try { ohneEreignisse(); } catch { /* rien */ }
  };
}
