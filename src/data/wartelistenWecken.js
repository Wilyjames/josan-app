// ============================================================
//  MA-TELEFON 23.12.2026 — UN GESTE GARDÉ SUR LE TÉLÉPHONE PART MÊME SI SON ÉCRAN N'EST PAS ROUVERT.
//  Vu au banc : PSA signée sans réseau, app rouverte sur le Plan, réseau revenu — la signature restait, car sa liste d'attente
//  vit dans le morceau de l'écran « Profil », pas encore chargé. Ici : au départ et au retour du réseau, si l'appareil garde une
//  ligne d'une de ces listes, son module se charge ; il rejoue lui-même (lib/warteliste.js, arbeitsunfall/repository.js).
//  Rien ne se charge quand rien n'attend.
// ============================================================
import { netzTraegtWieder } from "../lib/netzTraegtWieder.js";

export const LISTEN = [
  ["josan:psa:unterschrift:warten:", () => import("../modules/verwaltung/psaWarten.js")],
  ["josan:material:uebergabe:warten:", () => import("../modules/material/uebergabeWarten.js")],
  ["josan:fuhrpark:schaden:warten:", () => import("../modules/fuhrpark/schadenWarten.js")],
  ["josan:chat:kanal:warten:", () => import("../modules/chat/kanalWarten.js")],
  ["josan:ln:sakra:warten:", () => import("../modules/ln/sakraWarten1226.js")],   // Z3 26.12 : ein Wort im Sakra-Kanal, ohne Netz getippt
  ["josan:chat:reaktion:warten:", () => import("../modules/chat/reaktionWarten.js")],
  ["josan:chat:eingang:warten:", () => import("../modules/chat/eingangWarten.js")],   // MA-3 24.12 : l'avis d'arrivée d'une demande faite sans réseau
  ["josan:profil:warten:", () => import("../modules/ma-profil/profilWarten.js")],
  ["josan:zwilling:loesen:warten:", () => import("../modules/planspielFassung/loesen/warten1225.js")],   // JUMEAU-3 25.12 : ein Druck in der Stadt ohne Netz
  ["josan:durchfuehrung:befund:warten:", () => import("../modules/durchfuehrung/befundWarten1226.js")],
  ["josan:durchfuehrung:folgen:warten:", () => import("../modules/durchfuehrung/folgenWarten1226.js")],   // Z3 26.12 : Note, Krankmeldung, Fahrer nach « Nicht durchgeführt »
  ["josan:antraege:checkin:warten:", () => import("../modules/antraege/checkinWarten1226.js")],   // Z3 26.12 : « Ich bin vor Ort », Telefon gleich danach aus
  ["josan:ma:anwesen:warten:", () => import("../modules/maDesign2/plan/anwesenWarten1226.js")],
  ["josan:zeitbefund:warten:", () => import("../modules/zeitbefund/zeitbefundWarten1226.js")],   // Z3 26.12 : « Team melden (Sakra) », Präsenz und echte Zeiten
  ["josan:plan:wer-ist-da:warten:", () => import("../modules/verfuegbarkeit1226/tuer.js")],   // A4 26.12 : « Wer ist da? », ohne Netz gedrückt
  ["josan:arbeitsunfall:warten:", () => import("../modules/arbeitsunfall/repository.js")],
  // MA-2 (23.12) : le Bautagebuch n'était renvoyé que si sa Schicht était rouverte dans le Plan. Sa liste vide s'écrit « [] » : rien à charger.
  ["bautagebuch:ausstehend", () => (globalThis.localStorage?.getItem("bautagebuch:ausstehend") === "[]" ? null : import("../modules/bautagebuch/repository.js").then((m) => { m.wacheStarten(); return m; }))],
];
/** Charge le module de chaque liste qui a une ligne sur l'appareil. Rend les préfixes réveillés. */
export async function wartelistenWecken({ lager = localStorage, listen = LISTEN } = {}) {
  const da = Array.from({ length: lager.length }, (_, i) => String(lager.key(i)));
  const wach = listen.filter(([vor]) => da.some((k) => k.startsWith(vor)));
  await Promise.all(wach.map(([, laden]) => laden()));
  return wach.map(([vor]) => vor);
}
/** main.jsx : une fois, au départ. `verzug` laisse le premier écran passer devant. */
export function wartelistenAnbinden({ verzug = 3000 } = {}) {
  const los = () => setTimeout(() => { if (navigator.onLine !== false) wartelistenWecken().catch((e) => console.warn("[warteliste] wecken", e)); }, verzug);
  window.addEventListener("online", los); los(); netzTraegtWieder();
}
