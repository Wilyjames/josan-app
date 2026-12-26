// ============================================================
//  JOSAN · LES QUESTIONS DU CATALOGUE DANS L'ÉCRAN (S1-FRAGEN, 23.12.2026). Clé josan:zwilling_eins_1223.
//  AUS : `welt` rend le monde reçu, le même objet ; `nach` ne fait rien ; aucune lecture.
//  AN  : la question comprise lit SEULEMENT ce qu'il lui faut (« wird gelesen … »), puis sa réponse prend la place de l'attente.
//        La dernière question et sa réponse restent en mémoire, pour « und am Samstag? », « warum? », « schick ihm das » (faden1224.js). UNE mémoire par compte et
//        profil pour toute l'app : l'écran de l'Assistent, le téléphone, le champ du Wochenplan et la question venue du Zwilling. Aucun stockage, aucune écriture.
// ============================================================
import { dasAusAntwort } from "../../../lib/assistent/dasBezug1224.js";
import { startTransition, useEffect, useMemo } from "react";
import { fragenAn } from "../../../lib/assistent/wissen/fragen/schalter.js";
import { fragenTuer, fragenTuerLaden } from "../../../lib/assistent/wissen/fragen/tuer.js";
import { fragenVorrat } from "./fragenLaden.js"; import { fragenUngelesen } from "./ungelesen1224.js"; import { insBild } from "../insBild.js"; import { aufLeseWiederDa } from "../../../data/leseBremse.js";

/** Une source qui n'arrive jamais ne laisse pas l'écran en attente : au-delà, la réponse dit « nicht gelesen ». */
const RUNDEN = 4;
/** Une réponse d'avant le catalogue (tageslage, Abweichungen …) à qui il manquait une lecture : l'app relit, puis la question est reposée, une fois par minute. */
const ALT_NAMEN = ["plan", "stammdaten", "antraege", "abweichungen"].map((name) => ({ name, schluessel: name, erneut: true }));
const altOffen = (e, NG) => !!(NG && e && e.antwort && e.antwort.gemessen === false && !e.antwort.recht && !e.antwort.panne && e.antwort.art !== "wissen" && !NG.has(`alt:${e.frage}`));

/** La question et le début de sa réponse en haut du fil (une réponse longue commençait hors de l'écran). L'écran de l'Assistent et le téléphone du Mitarbeiter ; seulement la dernière. */
function zeigen() {
  if (typeof document === "undefined" || typeof requestAnimationFrame !== "function") return;
  requestAnimationFrame(() => requestAnimationFrame(() => { const l = document.querySelectorAll(".ja-gross .ja-faden>.ja-wechsel,.maapp .ja .ja-faden>.ja-wechsel"), e = l[l.length - 1]; insBild(e); }));
}

/** Zweimal nicht gelesen, und dann ist das Netz wieder da : die Frage stellt sich selbst neu, an derselben Stelle (MA-1, 24.12.2026). Ein Zeichen (Lese-Bremse, « online »), sonst nach 6 und nach 20 Sekunden ;
 *  höchstens viermal, nur für die letzte Frage. `ab` : eine andere Frage kam, sie wird in Ruhe gelassen. */
export const RUECK_MS = Object.freeze([6000, 20000]);
export function rueckkehrWache({ hoeren = aufLeseWiederDa, fenster = typeof window === "undefined" ? null : window, ruhe = 700, max = 4 } = {}) {
  let offen = null; const mal = new Map();
  const ab = () => { if (offen) { offen.ab(); clearTimeout(offen.uhr); clearTimeout(offen.los); offen = null; } };
  return { ab, satz: () => (offen ? offen.satz : null), warten(id, satz, nochmal) {
    ab(); const n = mal.get(id) || 0; if (n >= max) return; const o = { satz, uhr: null, los: null, ab: () => {} }; offen = o;
    const los = () => { if (offen === o && !o.los) o.los = setTimeout(() => { if (offen !== o) return; ab(); mal.set(id, n + 1); nochmal(); }, ruhe); };
    const h = hoeren(los); if (fenster && fenster.addEventListener) fenster.addEventListener("online", los);
    o.ab = () => { h(); if (fenster && fenster.removeEventListener) fenster.removeEventListener("online", los); };
    if (n < RUECK_MS.length) { o.uhr = setTimeout(los, RUECK_MS[n]); if (o.uhr && o.uhr.unref) o.uhr.unref(); }
  } };
}

const GEMEINSAM = new Map();
const leute = (kontext) => { const k = kontext || {}, p = k.person || {}; return (k.kontoId ? [k.kontoId, k.drole] : [k.drole, p.maId, p.name]).map((x) => String(x || "")).join("|"); };

let GESPRAECH = null; const gespraechLaden = () => import("../gespraech1226.js").then((m) => { GESPRAECH = m.gespraech; });
export function fragenFaden({ vorrat = fragenVorrat(), an = fragenAn, gedaechtnis = new Map(), wer = () => "", rueck = rueckkehrWache() } = {}) {
  const runden = new Map(); let davor = null, wartet = null, stand = null;
  const G = () => gedaechtnis.get(wer()) || null, setzen = (g) => { if (g) gedaechtnis.set(wer(), g); else gedaechtnis.delete(wer()); };
  return {
    an,
    welt: (w) => (an() ? { ...(w || {}), fragen: vorrat.welt, nachgelesen: vorrat.nachgelesen, ...(!Array.isArray((w || {}).abweichungen) && vorrat.welt.abweichungen && Array.isArray(vorrat.welt.abweichungen.wert) ? { abweichungen: vorrat.welt.abweichungen.wert } : {}), fragenVorher: (G() || {}).stand || null, ungelesen: fragenUngelesen(w) } : w),
    /** La suite d'une conversation → { satz } | { f } | { geste } | null (une phrase entière, ou la clé éteinte). */
    folge: (q, o) => { if (!an() || !fragenTuer()) return null; const uk = vorrat.welt && vorrat.welt.unterkunft && vorrat.welt.unterkunft.wert, haeuser = uk && Array.isArray(uk.liste) ? uk.liste.map((u) => String((u && u.name) || "").trim()).filter(Boolean) : [];   // A5 24.12 : « Und in Haus Rose? » : les maisons lues comptent aussi dans une suite
      return fragenTuer().folgeLesen(q, G(), haeuser.length && o ? { ...o, woerter: { ...(o.woerter || {}), haeuser } } : o); },
    /** S1 26.12 : der Satz, der nur mit dem davor einen Sinn hat (gespraech1226.js, geladen mit der ersten Frage). */
    gespraech: (q, o) => { if (!an() || !GESPRAECH) return null; const uk = vorrat.welt && vorrat.welt.unterkunft && vorrat.welt.unterkunft.wert, haeuser = uk && Array.isArray(uk.liste) ? uk.liste.map((u) => String((u && u.name) || "").trim()).filter(Boolean) : []; return GESPRAECH(q, haeuser.length ? { ...o, woerter: { ...(o.woerter || {}), haeuser } } : o); },
    /** Une phrase part : la question d'avant ne vaut plus, sa réponse à elle arrive. `vergessen` la rend si la phrase n'était pas une question (un ordre) ou n'a pas été comprise. */
    beginnt(q, statt = null) { if (rueck.satz() !== q) rueck.ab(); if (!an() || !fragenTuer() || (statt && G() && G().satz !== statt)) return; if (!wartet || G() !== wartet) davor = G(); stand = null; wartet = fragenTuer().gemerkt(q, null, null); setzen(wartet); },
    vergessen() { if (an() && wartet && G() === wartet) setzen(davor); wartet = null; },
    /** Après un ordre exécuté par Josan : la question suivante lit l'état d'après, pas la lecture d'il y a une minute. */
    nachAuftrag() { if (vorrat.nachAuftrag) vorrat.nachAuftrag(); void import("../../../data/queryClient.js").then(({ queryClient: q }) => q.invalidateQueries({ queryKey: ["nichtkonformitaeten"] })).catch(() => {}); },   // Z3 24.12 : le registre aussi ; un Mangel eben erfasst manquait dans la réponse suivante (« keine Abweichung offen »)
    antwort(q, f, woerter) { if (!an() || !fragenTuer() || !f || f.folge || (G() && G().satz && G().satz !== q)) return;   // une réponse en retard ne remplace pas la question qui a suivi
      if (!stand && (f.art === "refus" || (f.art === "praezisierung" && !f.kurz))) { this.vergessen(); return; } wartet = null; setzen(fragenTuer().gemerkt(q, stand, f, woerter)); },
    /** La réponse du jumeau arrive par étapes : la question en haut à l'envoi, puis une seule fois avec la première réponse ; après, l'écran ne bouge plus sous le doigt. */
    zeigen: () => { let n = 0; const z = () => { if (an() && n++ < 2) zeigen(); }; z(); return z; },
    wartet: (e) => an() && (!fragenTuer() || !!(e && e.laedt && e.laedt.length) || altOffen(e, vorrat.nachgelesen)),
    /** Après chaque réponse : retient la question, lit ce qui manque, puis `nochmal()` la repose à la même place. */
    nach(e, { id, kontext, nochmal, welt = null, satz = null }) {
      if (!an() || !e) return null;
      if (!fragenTuer()) return fragenTuerLaden().then(() => startTransition(nochmal), () => null);   // posée avant l'arrivée du morceau : reposée dès qu'il est là
      const alt = G(); if (!satz || !alt || !alt.satz || alt.satz === satz) { stand = e.frageStand || null; if (stand) { const neu = { ...(alt || {}), stand }; if (alt && alt === wartet) wartet = neu; setzen(neu); } else if (alt && alt !== wartet) setzen(null); }
      const laedt = e.laedt && e.laedt.length ? e.laedt : altOffen(e, vorrat.nachgelesen) ? ALT_NAMEN.map((l) => ({ ...l, marke: `alt:${e.frage}` })) : null;
      if (!laedt) { runden.delete(id); if (e.antwort) dasAusAntwort(e.antwort); if (e.antwort && e.antwort.panne && vorrat.vergessen) { vorrat.vergessen(); rueck.warten(id, satz, () => startTransition(nochmal)); } zeigen(); return null; }
      const n = (runden.get(id) || 0) + 1; if (n > RUNDEN) return null; runden.set(id, n);
      const ctx = { drole: kontext && kontext.drole, kontoId: kontext && kontext.kontoId, person: (kontext && kontext.person) || null, kontext, weeks: (welt && ((welt.data && welt.data.weeks) || welt.maWochen)) || null };
      return vorrat.holen(laedt, ctx, e.frageGelesen).then(() => startTransition(nochmal));   // la réponse se calcule, puis se peint par morceaux : l'écran reste libre
    },
  };
}
export function useFragen(kontext = null) {
  const wer = leute(kontext), vorrat = useMemo(() => fragenVorrat(), []);
  useEffect(() => { if (fragenAn()) { fragenTuerLaden().then(gespraechLaden).catch(() => {}); import("./fragen.css").catch(() => {}); } }, []);
  return useMemo(() => fragenFaden({ vorrat, gedaechtnis: GEMEINSAM, wer: () => wer }), [vorrat, wer]);
}
