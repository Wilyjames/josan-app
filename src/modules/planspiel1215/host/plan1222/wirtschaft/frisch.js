// ============================================================
//  PLANSPIEL · WIRTSCHAFT (compte 4, 23.12.2026) — « WENN? » NE GARDE PLUS SON BILAN TOUTE LA JOURNÉE. Clé planspiel:wenn_geld_frisch_1223,
//  chargé par import() clé AN et droit aux montants seulement. LECTURE SEULE, aucun canal neuf.
//  Relu : à l'ouverture de « Wenn? » (`neu`), et quand une clé lue ici a changé (canal app_state_rt « la clé K a changé », sans la valeur ;
//  écritures de cette fenêtre). Jamais à cause d'un clic : le dernier bilan sert tant que rien n'a bougé.
//  Le bilan lit toutes les semaines : après un changement, RUHE_MS de calme, et ABSTAND_MS au moins entre deux relectures. Onglet caché : au
//  retour. Canal mort : une relecture toutes les FILET_MS, tant que l'écran est ouvert.
// ============================================================
import { aufSchreiben } from "../../../../../lib/storage.js";
import { kanalZustand } from "../../../../../lib/kanalstatus.js";
import { FUELREQ_KEY } from "../../../../kraftstoff/repository.js";
import { TANKBELEG_ZUORDNUNG_KEY } from "../../../../ln/managementRepository.js";
import { ERLOES_SCHICHT_KEY } from "../../../../ln/erloesSchicht.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../../../../ln/rechnungRepository.js";
import { PROJEKTE_KEY, NACHTRAG_KEY, KATALOG_KEY } from "../../../../projekte/logic.js";
import { ENTSCHEIDUNG_KEY, WIRTSCHAFT_REGELN_KEY } from "../../../../statistik/entscheidungen.js";
import { DISTANZ_KEY } from "../../../../einsatzsteuerung/repository.js";
import { UNTERKUNFT_KEY, UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY, UNTERKUNFT_ENTSCHEIDUNG_KEY, UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY } from "../../../../unterkunft/repository.js";
import { wirtschaftGemerkt } from "../../wirtschaftLesen1222.js";
import { preiseGemerkt } from "./preise.js";
import { geldLesen } from "./geld.js";

export const RUHE_MS = 2000, ABSTAND_MS = 30000, FILET_MS = 300000;
const BEIDE = ["app:stammdaten", FUELREQ_KEY, PROJEKTE_KEY, KATALOG_KEY, NACHTRAG_KEY, "state:rechnreg", RECHNUNG_ZUORDNUNG_KEY];
const PREISE = new Set([...BEIDE, "state:fuhrpark", UNTERKUNFT_ENTSCHEIDUNG_KEY, UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY, DISTANZ_KEY]);
const BILD = new Set([...BEIDE, "state:finanzen", "state:ist", "state:fuelwk", ERLOES_SCHICHT_KEY, TANKBELEG_ZUORDNUNG_KEY, UNTERKUNFT_KEY, UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY, "state:lohnkosten", ENTSCHEIDUNG_KEY, WIRTSCHAFT_REGELN_KEY]);
/** Ce qu'un changement de `key` touche : "preise", "bild", les deux ou rien. */
export const teileVon = (key) => { const k = String(key || ""), t = []; if (PREISE.has(k)) t.push("preise"); if (BILD.has(k) || k.startsWith("plan:week:")) t.push("bild"); return t; };

const ohne = () => {};
export const PORTEN = Object.freeze({
  kanal: (f) => { const s = typeof window !== "undefined" ? window.storage : null; return s && typeof s.subscribe === "function" ? s.subscribe((c) => f(c && c.key)) : ohne; },
  eigene: (f) => aufSchreiben(f),
  lebt: () => { const z = kanalZustand("app_state_rt"); return !!z && z.status === "SUBSCRIBED"; },
  sichtbar: () => typeof document === "undefined" || !document.hidden,
  zurueck: (f) => { if (typeof document === "undefined") return ohne; document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); },
  jetzt: () => Date.now(), planen: (f, ms) => setTimeout(f, ms), abbrechen: (t) => clearTimeout(t),
});

/** Le suivi : un seul par session (`verfolger`) ; les bancs en créent d'autres avec leurs portes. */
export function verfolgerNeu({ porten = {}, preise = preiseGemerkt, bild = wirtschaftGemerkt } = {}) {
  const P = { ...PORTEN, ...porten }, offen = new Set(); let zuletzt = -Infinity, hoert = false, zeigen = null, t = null, filet = null;
  const faellig = () => { t = null; if (zeigen && offen.size && P.sichtbar()) zeigen(); };
  const planen = () => { if (!zeigen || !offen.size) return; if (t !== null) P.abbrechen(t); t = P.planen(faellig, Math.max(RUHE_MS, zuletzt + ABSTAND_MS - P.jetzt())); };
  const klingel = (key) => { const x = teileVon(key); if (!x.length) return; x.forEach((y) => offen.add(y)); planen(); };
  // l'écoute commence à la première lecture et reste : entre deux questions rien n'est affiché, un changement doit quand même compter
  const hoeren = () => { if (hoert) return; hoert = true; P.kanal(klingel); P.eigene(klingel); P.zurueck(() => { if (P.sichtbar()) planen(); }); };
  const runde = () => { filet = P.planen(runde, FILET_MS); if (!P.lebt()) { offen.add("preise").add("bild"); planen(); } };
  const lesen = async (heute, alles) => {
    const alt = new Set(alles ? ["preise", "bild"] : offen); offen.clear(); if (t !== null) { P.abbrechen(t); t = null; }
    if (alt.size) zuletzt = P.jetzt();
    try { return await geldLesen({ heute }, { preise: () => preise({ neu: alt.has("preise") }), bild: (o) => bild({ ...o, neu: alt.has("bild") }) }); }
    catch (e) { alt.forEach((x) => offen.add(x)); throw e; }
  };
  /** L'écran suit : `neu` = « Wenn? » vient de s'ouvrir ; `hat` = il montre déjà un bilan. zeige(q | null, nochmal) : null = pas lu. Rend l'arrêt. */
  return function verfolgen({ heute, neu = false, hat = false, zeige }) {
    let lebt = true, nr = 0, da = hat; hoeren();
    const los = (alles) => { const n = ++nr; lesen(heute, alles).then((q) => q, () => null).then((q) => { if (!lebt || n !== nr) return; zeige(q, da); da = true; }); };
    const mein = () => los(false); zeigen = mein;
    if (filet === null) filet = P.planen(runde, FILET_MS);
    if (neu || !hat || offen.size) los(neu);
    return () => { lebt = false; if (zeigen !== mein) return; zeigen = null; if (t !== null) P.abbrechen(t); if (filet !== null) P.abbrechen(filet); t = null; filet = null; };
  };
}
export const geldVerfolgen = verfolgerNeu();
