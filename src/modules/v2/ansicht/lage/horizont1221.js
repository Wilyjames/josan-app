// ============================================================
//  C2-NICHT-GELESEN P7 (22.12.2026, compte 2) — clé fix:v2_lage_horizont_1221 (AUS par défaut).
//  Constat (NICHT-GELESEN-1221.md n° 66 et 67) : la frise de la Lage (Historie … 90 Tage, concept 13.1) dit « 30 Tage: nicht gelesen »
//  et « 90 Tage: nicht gelesen » : seule la semaine déposée par le relais du plan est comptée, alors que les semaines suivantes
//  existent en base.
//  AN : les semaines jusqu'à 90 jours sont lues par la porte v2Zufuhr (src/lib/v2Zufuhr.js#v2HorizontLaden, hors V2, lecture seule),
//  et les horizons 24 Std., 7, 30 et 90 Tage comptent leurs Schichten (une Schicht d'un jour = un Einsatz, comme les verdicts).
//  JAMAIS DE FAUX 0 :
//    · une semaine de l'index non rendue par le serveur → les horizons qu'elle touche restent comme avant ;
//    · aucune semaine planifiée sur l'horizon → « kein Wochenplan », et non « 0 » ; une partie sans plan → dite ;
//    · Schicht sans heure lisible → non comptée, dite dans l'infobulle.
//  Hors données réelles, Umfang restreint, sans droit « plan », clé AUS : rien n'est lu, la frise d'avant à l'octet.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { appTorTeil } from "../../kern/appTor.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { wocheEntpacken } from "../../ziel/lesen/wocheEntpacken.js";
import { schichtenAusWochen } from "../../personal/lesen/wocheLesen.js";
import { berlinMinuten, berlinTeile, plusTage } from "../../kern/zeit.js";
import { HORIZONTE, horizontVon } from "../../zeit/zeitachse.js";

export const LAGE_HORIZONT_SCHALTER = "fix:v2_lage_horizont_1221";
/** AN : la clé « an » strict ET les données réelles (toute erreur → AUS). */
export const lageHorizontAn = () => { try { return schalterAn(LAGE_HORIZONT_SCHALTER) === true && v2EchteDatenAn() === true; } catch { return false; } };
export const KEIN_PLAN = "kein Wochenplan";
const KUENFTIG = new Set(HORIZONTE.map((h) => h.key).filter((k) => k !== "vergangen" && k !== "jetzt"));
/** Le lundi (jour de Berlin) d'une semaine lue ; illisible → "". (Pas echt.js : garde sicht-1218, une seule porte.) */
const montagVon = (w) => { const t = Date.parse((w && w.monday) || ""); return Number.isFinite(t) ? berlinTeile(Math.floor(t / 60000)).tag : ""; };
const UHR = /^\d{1,2}:\d{2}$/;

/** Les lundis des semaines qui portent les jours de `von` à `bis` (minutes, bornes comprises). */
function montage(von, bis) {
  const out = [];
  const ende = berlinTeile(bis).tag;
  let tag = berlinTeile(von).tag;
  tag = plusTage(tag, -((new Date(tag + "T12:00:00Z").getUTCDay() + 6) % 7));
  for (; tag <= ende; tag = plusTage(tag, 7)) out.push(tag);
  return out;
}

/**
 * Le décompte par horizon futur. PUR.
 * @param o { gelesen: { weeks, ungelesen } (v2HorizontLaden) ou null, jetzt (minutes) }
 * @returns null | { [key]: { anzahl, wochen, ohnePlan, ohneZeit } } — un horizon touché par une semaine non rendue est ABSENT
 */
export function horizontZaehlen({ gelesen = null, jetzt = null } = {}) {
  if (!gelesen || !Array.isArray(gelesen.weeks) || !Number.isFinite(jetzt)) return null;
  const weeks = [], da = new Set(), fehlt = new Set(gelesen.ungelesen || []);
  for (const w of gelesen.weeks) {
    let e = null, m = "";
    try { e = wocheEntpacken(w); m = montagVon(e); } catch { e = null; }
    if (!e || !m) return null;                                         // une semaine rendue mais illisible : on ne sait pas laquelle manque
    weeks.push(e); da.add(m);
  }
  const n = {}, ohne = [];
  for (const s of schichtenAusWochen(weeks)) {
    if (!s || s.storniert) continue;
    let von = null;
    try { von = UHR.test(String(s.von || "")) ? berlinMinuten(s.datum, s.von) : null; } catch { von = null; }
    if (von == null) { ohne.push(s.datum); continue; }
    const k = horizontVon(von, jetzt);
    n[k] = (n[k] || 0) + 1;
  }
  const out = {};
  HORIZONTE.forEach((h, i) => {
    if (!KUENFTIG.has(h.key)) return;
    const a = jetzt + HORIZONTE[i - 1].bis, b = jetzt + h.bis;
    const M = montage(a, b);
    if (M.some((m) => fehlt.has(m) && !da.has(m))) return;
    const ta = berlinTeile(a).tag, tb = berlinTeile(b).tag;
    out[h.key] = { anzahl: n[h.key] || 0, wochen: M.length, ohnePlan: M.filter((m) => !da.has(m)).length, ohneZeit: ohne.filter((t) => t >= ta && t <= tb).length };
  });
  return out;
}

/** La frise complétée. PUR ; `hz` null → le même tableau (à l'octet). */
export function leisteErgaenzen(leiste, hz) {
  if (!hz || !Array.isArray(leiste)) return leiste;
  return leiste.map((h) => {
    const x = hz[h.key];
    if (!x) return h;
    const genau = x.ohneZeit ? `${h.genau} · ${x.ohneZeit} ${x.ohneZeit === 1 ? "Schicht" : "Schichten"} ohne lesbare Uhrzeit nicht gezählt` : h.genau;
    if (x.ohnePlan >= x.wochen) return { ...h, genau, anzahl: null, gelesen: true, zeile: KEIN_PLAN };
    const rest = x.ohnePlan ? ` · ${x.ohnePlan} ${x.ohnePlan === 1 ? "Woche" : "Wochen"} ohne Plan` : "";
    return { ...h, genau, anzahl: x.anzahl, gelesen: true, zeile: `${x.anzahl} ${x.anzahl === 1 ? "Einsatz" : "Einsätze"}${rest}` };
  });
}

const NEU_MS = 5 * 60 * 1000;
let CACHE = { t: -Infinity, lauf: null };
/** Une lecture pour tous les écrans de l'onglet, relue au plus toutes les 5 minutes ; un échec n'est pas gardé. */
export function horizontHolen({ jetzt = Date.now() } = {}) {
  if (CACHE.lauf && jetzt - CACHE.t < NEU_MS) return CACHE.lauf;
  const laden = appTorTeil("v2Zufuhr");
  if (typeof laden !== "function") return Promise.resolve(null);
  const eintrag = { t: jetzt, lauf: null };
  eintrag.lauf = Promise.resolve().then(() => laden())
    .then((m) => (m && typeof m.v2HorizontLaden === "function" ? m.v2HorizontLaden() : null)).catch(() => null)
    .then((r) => { if (!r && CACHE === eintrag) CACHE = { t: -Infinity, lauf: null }; return r; });
  CACHE = eintrag;
  return eintrag.lauf;
}
export function _horizontLeeren() { CACHE = { t: -Infinity, lauf: null }; }

/** Le crochet : `aktiv` (données réelles, Umfang entier) + clé AN + droit « plan » → la frise complétée ; sinon la même frise. */
export function useLeisteHorizont(leiste, aktiv, jetzt) {
  const an = aktiv === true && lageHorizontAn();
  const L = useLeser();
  const lesen = an && !!(L && L.darf && L.darf.plan);
  const [r, setR] = useState(null);
  useEffect(() => {
    if (!lesen) { setR(null); return undefined; }
    let weg = false;
    const los = () => horizontHolen().then((x) => { if (!weg) setR(x); });
    los();
    const u = setInterval(los, NEU_MS);
    return () => { weg = true; clearInterval(u); };
  }, [lesen]);
  const hz = useMemo(() => { try { return lesen && r ? horizontZaehlen({ gelesen: r, jetzt }) : null; } catch { return null; } }, [lesen, r, jetzt]);
  return leisteErgaenzen(leiste, hz);
}
