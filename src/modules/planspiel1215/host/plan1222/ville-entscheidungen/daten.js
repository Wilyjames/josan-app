// ============================================================
//  PLANSPIEL 1222 · K10 — LA SEMAINE LUE, pour les quatre décisions. L'état déjà chargé par l'app (v2/anschluss/appStand.js),
//  le calcul partagé de la V2 (`lauf`, une fois par version de l'état), les droits du profil (v2/anschluss/sicht.js) et la règle
//  des noms. Rien n'est lu au serveur, rien n'est écrit.
// ============================================================
import { appStand, appStandVersion, appStandZeiten } from "../../../../v2/anschluss/appStand.js";
import { echteVerdikte } from "../../../../v2/anschluss/echt.js";
import { aktuellerLeser, verdikteSicht, verweigertText } from "../../../../v2/anschluss/sicht.js";
import { wocheLesen } from "../../../../v2/ansicht/szenarienEcht/modell.js";
import { berlinTeile } from "../../../../v2/kern/zeit.js";

const zwei = (n) => String(n).padStart(2, "0");
/** « 22.12.2026, 11:05 Uhr » (Berlin). */
export function zeitText(minute) {
  if (!Number.isFinite(minute)) return "";
  const t = berlinTeile(minute); return `${t.tag.slice(8, 10)}.${t.tag.slice(5, 7)}.${t.tag.slice(0, 4)}, ${zwei(t.stunde)}:${zwei(t.minute)} Uhr`;
}
export const jetztMinute = () => Math.floor(Date.now() / 60000);

/** → { grund } si rien n'est lisible, sinon { w, verdikte, L, heute, jetzt, gelesen, stand }. */
export function wocheHolen({ stand = appStand(), leser = aktuellerLeser(), jetzt = jetztMinute(), zeiten = appStandZeiten() } = {}) {
  if (!leser || !leser.darf || !leser.darf.plan) return { grund: verweigertText(leser) };
  const heute = berlinTeile(jetzt).tag, w = wocheLesen(stand, { heute, profil: leser.profil });
  if (!w.gelesen) return { grund: "Wochenplan: nicht gelesen. Öffne einmal den Wochenplan, dann rechnet die Stadt damit." };
  return { w, verdikte: verdikteSicht(echteVerdikte(stand, { heute }), leser), L: leser, heute, jetzt, stand, gelesen: zeitText(zeiten.weeks) };
}
export const standVersion = () => `${appStandVersion()}|${berlinTeile(jetztMinute()).tag}|${(aktuellerLeser() || {}).profil || ""}`;
