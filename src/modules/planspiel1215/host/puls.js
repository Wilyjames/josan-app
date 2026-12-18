// ============================================================
//  JUMEAU LIVE 1218 — le « pouls » de la ville (clé planspiel:jumeau_live_1218, étude V2·3 §D.3 [P], §E1-E2).
//  pulsStarten() est appelé au montage de la scène (PlanspielBuehne) et rend la fonction d'arrêt, appelée au démontage.
//  · AUS (clé absente, illisible, ≠ "an") : la fonction d'arrêt VIDE, rien d'autre — aucun abonnement, aucune minuterie,
//    aucun import dynamique, aucune lecture ; le bandeau ne rend rien ; pulsLebt() est faux (la relecture de 60 s d'hier) ;
//  · AN : charge les sonnettes (host/pulsLive.js, son propre morceau) et publie l'état du canal pour le bandeau
//    (« Live » / « Live unterbrochen seit hh:mm » / « Offline · Stand hh:mm », heure de Berlin).
//  La ville n'écrit rien et ne produit aucun fait (CV:958) : le pouls ne fait que réveiller la relecture.
// ============================================================
import { createElement, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { jumeauLiveAn } from "./schalter.js";

const NICHTS = () => {};
let STAND = null;   // null : pouls arrêté (clé AUS : toujours null)
const HOERER = new Set();
function standSetzen(s) {
  STAND = s ? Object.freeze({ zustand: s.zustand || null, seit: s.seit ?? null, stand: s.stand ?? null, zuletzt: Object.freeze([...(s.zuletzt || [])]) }) : null;
  HOERER.forEach((f) => { try { f(); } catch { /* un abonné ne casse pas le pouls */ } });
}
export const pulsStand = () => STAND;
export function pulsAbonnieren(f) { HOERER.add(f); return () => HOERER.delete(f); }
/** Le filet (appDaten.jsx) : vrai seulement pouls démarré ET canal vivant ; AUS : toujours faux (la relecture de 60 s d'hier). */
export const pulsLebt = () => !!STAND && STAND.zustand === "live";

/** Démarre le pouls si la clé est AN ; rend toujours une fonction d'arrêt (idempotente).
 *  `an`, `laden` (le module des sonnettes), `jetzt` et le reste (passé à pulsLiveStarten) : les portes des bancs. */
export function pulsStarten({ an = jumeauLiveAn, laden = null, jetzt = () => Date.now(), ...porten } = {}) {
  let aktiv = false;
  try { aktiv = an() === true; } catch { aktiv = false; }
  if (!aktiv) return NICHTS;
  let aus = false, stop = null;
  standSetzen({ zustand: "verbindet", seit: jetzt(), stand: jetzt() });
  Promise.resolve().then(() => (laden ? laden() : import("./pulsLive.js"))).then((m) => {
    if (aus) return;
    stop = m.pulsLiveStarten({ melden: (s) => { if (!aus) standSetzen(s); }, jetzt, ...porten });
  }, () => { if (!aus) standSetzen({ zustand: "unterbrochen", seit: jetzt(), stand: STAND && STAND.stand }); });
  return () => {
    if (aus) return;
    aus = true;
    try { if (stop) stop(); } catch { /* rien */ }
    standSetzen(null);
  };
}

const UHR = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/** hh:mm à Berlin (même rendu en UTC et à Berlin, passage à l'heure d'été compris) ; sans heure : « nicht gemessen ». */
export const uhrzeit = (ms) => (ms == null || !Number.isFinite(Number(ms)) ? tt("nicht gemessen") : UHR.format(new Date(Number(ms))));

/** Le texte du bandeau (état = icône + mot, jamais la couleur seule) ; null = rien à montrer (pouls arrêté). */
export function pulsText(s) {
  if (!s) return null;
  if (s.zustand === "live") return { zustand: "live", icon: "●", wort: tt("Live") };
  if (s.zustand === "unterbrochen") return { zustand: "unterbrochen", icon: "⚠", wort: `${tt("Live unterbrochen seit")} ${uhrzeit(s.seit)}` };
  if (s.zustand === "offline") return { zustand: "offline", icon: "⊘", wort: `${tt("Offline · Stand")} ${uhrzeit(s.stand)}` };
  return { zustand: "verbindet", icon: "…", wort: tt("Live wird verbunden") };
}

const TON = {
  live: { color: "var(--st-ok)", background: "var(--st-ok-fl)", borderColor: "var(--st-ok)" },
  unterbrochen: { color: "var(--st-warn)", background: "var(--st-warn-fl)", borderColor: "var(--st-warn)" },
  offline: { color: "var(--tinte)", background: "var(--flaeche)", borderColor: "var(--linie)" },
  verbindet: { color: "var(--tinte)", background: "var(--flaeche)", borderColor: "var(--linie)" },
};
const BAND = { display: "inline-flex", alignItems: "center", gap: "0.5rem", margin: "0 0 0.75rem", padding: "0.375rem 0.75rem", border: "1px solid", borderRadius: "999rem", fontSize: "0.875rem", fontWeight: 600, lineHeight: 1.3 };

/** Le bandeau du pouls, au-dessus de la ville. Clé AUS : rien (null). */
export function PulsBand() {
  const s = useSyncExternalStore(pulsAbonnieren, pulsStand, pulsStand);
  const t = pulsText(s);
  if (!t) return null;
  return createElement("div", { role: "status", "aria-live": "polite", "data-puls": t.zustand, "data-anker": "planspiel-1215.puls", style: { ...BAND, ...TON[t.zustand] } },
    createElement("span", { "aria-hidden": "true" }, t.icon), createElement("span", null, t.wort));
}
