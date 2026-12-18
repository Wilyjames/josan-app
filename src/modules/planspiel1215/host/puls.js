// ============================================================
//  JUMEAU LIVE 1218 · E1 + E2 — le « pouls » de la ville (clé planspiel:jumeau_live_1218, étude V2·3 §D.2-D.6, §E1, §E2).
//  pulsStarten() est appelé au montage de la scène (PlanspielBuehne) et rend la fonction d'arrêt, appelée au démontage.
//  · AUS (clé absente, illisible, ≠ "an") : la fonction d'arrêt VIDE, rien d'autre — aucun abonnement, aucune minuterie,
//    aucun import dynamique, aucune lecture ;
//  · AN (E2) : le pouls écoute les sonnettes qui sonnent DÉJÀ dans chaque session (aucun canal neuf, aucune table publiée) :
//      ① le canal app_state_rt (window.storage.subscribe : « la clé K a changé », sans la valeur) ;
//      ⑥ le Broadcast privé « zwilling » (zwillingEchtzeit, même canal que la coque) ;
//      le magasin « Ein Zustand » (zustandAbonnieren : déjà relu par la coque, zéro lecture de plus) ;
//      ② les droits (rechteAbonnieren).
//    Il REGROUPE : une relecture au plus par fenêtre de 2 s après la première sonnette ; si la relecture d'avant n'est pas
//    finie, la suivante attend 5 s (étude §D.3). Il ne relit QUE ville à l'écran et onglet visible (même condition que la
//    relecture de 60 s d'appDaten.jsx) ; onglet caché : les sonnettes attendent, une seule relecture au retour.
//    La relecture elle-même est faite par la ville (PL_APP.pulsRelesen, posé par appDaten.jsx clé AN) : seulement les
//    lectures touchées (lesen/klingel.js). La minuterie de 60 s d'appDaten.jsx reste le FILET quand le canal n'est pas vivant.
//    Le bandeau (« Live » / « Live unterbrochen seit hh:mm » / « Offline · Stand hh:mm ») est réévalué à chaque événement réel
//    (sonnette, relecture, online / offline, visibilité, battement de 60 s existant) — aucune minuterie de plus.
//  La ville n'écrit rien et ne produit aucun fait (CV:958) : le pouls ne fait que réveiller la relecture.
// ============================================================
import { jumeauLiveAn } from "./schalter.js";
import { zwillingEchtzeit } from "../../zwillingZustand/echtzeit.js";
import { zustandAn, zustandAbonnieren } from "../../zwillingZustand/zustand.js";
import { rechteAbonnieren } from "../../../lib/rechteSpeicher.js";
import { kanalZustand } from "../../../lib/kanalstatus.js";
import { liveZustand } from "../lesen/klingel.js";
import { designVorab } from "./design.js";   // DESIGN PREMIUM 1218 (planspiel:design_premium_1218 ; AUS : rien)

const NICHTS = () => {};
export const FENSTER_MS = 2000;      // une relecture au plus par 2 s (même règle que zwilling:echo_still_1216)
export const LAST_MS = 5000;         // relecture d'avant pas finie : 5 s

const W = () => (typeof window !== "undefined" ? window : null);
const D = () => (typeof document !== "undefined" ? document : null);
/** Les portes du pouls (remplacées par les bancs). Aucune ne lit la base : elles écoutent ou regardent l'écran. */
export const PORTEN = Object.freeze({
  speicher: () => { const w = W(); return w && w.storage && typeof w.storage.subscribe === "function" ? w.storage : null; },
  zwilling: (f) => zwillingEchtzeit(f, { an: zustandAn }),
  zustand: (f) => zustandAbonnieren(f),
  rechte: (f) => rechteAbonnieren(f),
  kanal: () => kanalZustand("app_state_rt"),
  online: () => (typeof navigator === "undefined" || typeof navigator.onLine !== "boolean" ? null : navigator.onLine),
  // la ville à l'écran et l'onglet visible (appDaten.jsx : document.hidden, « .ps1215 .pl-svg »)
  sichtbar: () => { const d = D(); return !!d && !d.hidden && !!d.querySelector(".ps1215 .pl-svg"); },
  ziel: () => { const w = W(); return w && w.PL_APP && typeof w.PL_APP.pulsRelesen === "function" ? w.PL_APP.pulsRelesen : null; },
  zeigen: (st) => { const w = W(); try { if (w && w.PL && typeof w.PL.liveZeigen === "function") w.PL.liveZeigen(st); } catch { /* ville pas prête */ } },
  hoeren: (ziel, typ, f) => { try { ziel.addEventListener(typ, f); return () => ziel.removeEventListener(typ, f); } catch { return NICHTS; } },
  fenster: W,
  dokument: D,
  jetzt: () => new Date().toISOString(),
  planen: (f, ms) => setTimeout(f, ms),
  abbrechen: (t) => clearTimeout(t),
});

/** Démarre le pouls si la clé est AN ; rend toujours une fonction d'arrêt (idempotente). `an`, `porten` : les portes des bancs.
 *  DESIGN PREMIUM 1218 : pulsStarten() est le seul appel de l'hôte au montage de la scène, AVANT le démarrage de la ville
 *  (PlanspielTor.jsx est épinglé) ; il pose d'abord la feuille du design (`vorab`, design.js) — clé du design AUS : rien. */
export function pulsStarten({ an = jumeauLiveAn, porten = PORTEN, vorab = designVorab } = {}) {
  try { vorab(); } catch { /* sans document */ }
  let aktiv = false;
  try { aktiv = an() === true; } catch { aktiv = false; }
  if (!aktiv) return NICHTS;
  const P = { ...PORTEN, ...porten };
  let laeuft = true;
  let timer = null;           // la fenêtre de regroupement en cours
  let inArbeit = false;       // une relecture est partie, pas encore revenue
  let gelesenAm = null;       // l'heure de la dernière relecture (ou lecture d'ouverture) réussie
  const offen = new Map();    // les sonnettes pas encore relues, une par (source, clé) : un onglet caché ne les empile pas
  const weg = [];

  const zustand = () => liveZustand({ online: P.online(), kanal: P.kanal(), gelesenAm });
  let vorher = null;   // l'état d'avant : canal revenu (unterbrochen / offline → live) = UNE relecture complète de rattrapage (§D.6, R35)
  const zeigen = () => {
    if (!laeuft) return;
    const z = zustand();
    if (z.art === "live" && (vorher === "unterbrochen" || vorher === "offline")) { offen.set("wieder|", { quelle: "wieder" }); planen(FENSTER_MS); }
    vorher = z.art;
    P.zeigen(z);
  };
  const planen = (ms) => { if (timer === null && laeuft) timer = P.planen(leeren, ms); };
  function leeren() {
    timer = null;
    if (!laeuft || !offen.size) return;
    if (!P.sichtbar()) return;                 // onglet caché / ville absente : on attend la visibilité (une relecture au retour)
    if (P.online() === false) return;          // hors ligne : la dernière image datée reste ; la relecture part au retour du réseau (§D.6)
    if (inArbeit) { planen(LAST_MS); return; }
    const ziel = P.ziel();
    const klingeln = [...offen.values()]; offen.clear();
    if (!ziel) { zeigen(); return; }           // la ville n'a pas fini sa lecture d'ouverture : elle lira tout elle-même
    inArbeit = true;
    Promise.resolve().then(() => ziel(klingeln)).then((r) => { if (r !== false) gelesenAm = P.jetzt(); }, () => { /* lecture tombée : rien ne bouge */ })
      .then(() => { inArbeit = false; zeigen(); if (offen.size) planen(FENSTER_MS); });
  }
  const klingel = (b) => { if (!laeuft) return; offen.set(`${b.quelle}|${b.schluessel || ""}`, b); planen(FENSTER_MS); zeigen(); };

  const ab = (f) => { try { const s = f(); if (typeof s === "function") weg.push(s); } catch { /* une sonnette absente n'en coupe pas une autre */ } };
  const sp = P.speicher();
  if (sp) ab(() => sp.subscribe((c) => klingel({ quelle: "app_state", schluessel: c && c.key ? String(c.key) : null })));
  ab(() => P.zwilling(() => klingel({ quelle: "zwilling" })));
  ab(() => P.zustand(() => klingel({ quelle: "zustand" })));
  ab(() => P.rechte(() => klingel({ quelle: "rechte" })));
  const w = P.fenster(), d = P.dokument();
  if (w) { ab(() => P.hoeren(w, "online", () => { zeigen(); if (offen.size) planen(0); })); ab(() => P.hoeren(w, "offline", zeigen)); }
  if (d) ab(() => P.hoeren(d, "visibilitychange", () => { zeigen(); if (offen.size) planen(0); }));

  // l'accès de la ville et du filet de 60 s (appDaten.jsx, clé AN seulement) : rien d'autre ne sort
  const tor = { lebt: () => laeuft && zustand().art === "live", stand: zustand, gelesen: (iso) => { gelesenAm = iso || P.jetzt(); zeigen(); }, zeigen };
  if (w) w.PL_PULS = tor;
  zeigen();

  return () => {
    if (!laeuft) return;
    laeuft = false;
    if (timer !== null) { try { P.abbrechen(timer); } catch { /* rien */ } timer = null; }
    offen.clear();
    try { P.zeigen(null); } catch { /* ville quittée */ }   // le bandeau part avec le pouls
    for (const s of weg.splice(0)) { try { s(); } catch { /* rien */ } }
    if (w && w.PL_PULS === tor) { try { delete w.PL_PULS; } catch { w.PL_PULS = undefined; } }
  };
}
