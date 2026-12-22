// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — LA SEMAINE DES SIX LECTEURS SANS KW (finanzen, fuhrpark, kraftstoff, material, signale, zwilling).
//  Ordre COORD 22:52 : une option `kw` au MÊME contrat que lesen/innen/ablauf.js (« AAAA-Wnn » ; illisible → la KW de `heute`) :
//   · sans `kw` (absent ou null) → la sortie du lecteur, MÊME référence (à l'octet) ;
//   · KW de `heute` (« aktuell ») → l'état lu aujourd'hui, inchangé, plus `woche` ;
//   · KW passée (« vergangen ») → seulement ce qui a été lu DATÉ dans cette KW (l'événement : facture, panne, Ausgabe, Glocke…) ;
//     un objet sans date d'événement n'y est pas (compté : ohneDatum) ; ce qui n'existe qu'au présent (file des signaux, pas
//     « offen ») → « nicht gelesen » ;
//   · KW future (« kuenftig ») → seulement ce qui est PLANIFIÉ dans cette KW (échéance, TÜV, Schicht, Zuordnung…) ; un lecteur
//     sans donnée de plan → aucun objet et « plan: nicht gelesen ».
//  Une règle par lecteur : { datum(o) → jour|{von,bis}|null, plan?(o) → idem, zeitlos?: Set d'arts (catalogue, gardé chaque KW),
//  jetzt?: champs « au présent » des objets zeitlos (→ « nicht gelesen » hors KW actuelle), zustandJetzt?: bool,
//  signaleAusObjekten?: bool (le compte d'un signal = ses objets) }.
//  Pur : ni React, ni réseau, ni horloge (le jour vient de `heute`).
// ============================================================
import { NICHT_GELESEN, txt, liste, istObj, isoTag, nichtGelesenEintrag } from "./_innen.js";
import { kwVon, kwPlus, kwGrenzen, inKw, ueberlapptKw } from "./kw.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";

// C2-NICHT-GELESEN P1 (22.12.2026, clé fix:planspiel_innen_kw_1221, livrée AUS) : la ville passe le LUNDI de sa semaine
// (« 2026-12-21 », innenMotor.jsx `oeffnen`/`kwSetzen`, zeitHost.jsx) là où ce contrat attend « AAAA-Wnn ». kwGrenzen accepte la
// date, mais la fenêtre gardait la chaîne brute : « 2026-12-21 » < « 2026-W52 » (comparaison de chaînes) → la semaine COURANTE
// était lue « vergangen » (tout ce qui n'existe qu'au présent → « nicht gelesen ») et l'en-tête de chaque tiroir affichait
// « KW nicht gelesen ». AN : la fenêtre prend la KW de la date (kwGrenzen(kw).kw). AUS : la chaîne reçue, comme hier.
export const INNEN_KW_SCHALTER = "fix:planspiel_innen_kw_1221";
export const innenKwAn = () => { try { return schalterAn(INNEN_KW_SCHALTER) === true; } catch { return false; } };

const BERLIN = (() => {
  try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }); } catch { return null; }
})();
/** Le jour de Berlin d'une valeur : horodatage ISO (avec heure) → jour de Berlin ; « AAAA-MM-JJ » ou « JJ.MM.AAAA » → ce jour ; sinon null. */
export function tagVon(v) {
  const s = txt(v);
  if (!s || s === NICHT_GELESEN) return null;
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
    const d = new Date(s);
    if (!BERLIN || Number.isNaN(d.getTime())) return null;
    const t = BERLIN.format(d);
    return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null;
  }
  return isoTag(s) || null;
}
/** Le jour d'événement par défaut d'un objet : werte.datum, sinon son `stand`. */
export const standTag = (o) => tagVon(o && o.werte && o.werte.datum) || tagVon(o && o.stand);

/** La fenêtre : null si `kw` est absent (la sortie reste à l'octet) ; sinon { kw, vor, nach, heute, zeit, g }. */
export function kwFenster(kw, heute) {
  if (kw === undefined || kw === null) return null;
  const tag = isoTag(heute) || null;
  const kwHeute = (tag && kwVon(tag)) || null;
  const g0 = typeof kw === "string" ? kwGrenzen(kw) : null;
  const k = (g0 && (innenKwAn() ? g0.kw : kw)) || kwHeute;   // C2-NICHT-GELESEN P1 : AN → toujours « AAAA-Wnn » ; AUS → la chaîne reçue
  if (!k) return null;
  const zeit = !kwHeute ? NICHT_GELESEN : k === kwHeute ? "aktuell" : k < kwHeute ? "vergangen" : "kuenftig";
  return { kw: k, vor: kwPlus(k, -1), nach: kwPlus(k, 1), heute: kwHeute || NICHT_GELESEN, zeit, g: kwGrenzen(k) };
}

const trifft = (d, g) => {
  if (!d) return false;
  if (typeof d === "string") return inKw(d, g);
  return istObj(d) && ueberlapptKw(d.von || null, d.bis || null, g);
};

/**
 * Applique la semaine à la sortie d'un lecteur (après coup ; le lecteur ne change pas).
 * @param aus sortie du lecteur ; @param opts ses options ({ kw, heute }) ; @param regel la règle du lecteur
 */
export function mitKw(aus, opts, regel) {
  const F = istObj(opts) ? kwFenster(opts.kw, opts.heute) : null;
  if (!F || !istObj(aus) || aus.verweigert) return aus;
  const woche = { kw: F.kw, vor: F.vor, nach: F.nach, heute: F.heute, zeit: F.zeit };
  // le curseur se lit aussi dans stand.kw (même règle que les lecteurs de PLANSPIEL-3, kw.js#standKw)
  const stand = istObj(aus.stand) ? { ...aus.stand, kw: F.kw } : aus.stand;
  if (F.zeit === "aktuell") return { ...aus, stand, woche: { ...woche, datiert: NICHT_GELESEN, ohneDatum: NICHT_GELESEN } };

  const zeitlos = regel.zeitlos || new Set();
  const kuenftig = F.zeit === "kuenftig";
  const unbekannt = F.zeit === NICHT_GELESEN;   // pas de `heute` : événement OU plan dans la KW
  const planFehlt = kuenftig && typeof regel.plan !== "function";
  const objekte = [];
  let ohneDatum = 0, datiert = 0;
  for (const o of liste(aus.objekte)) {
    if (!istObj(o)) continue;
    if (zeitlos.has(o.art)) {
      const w = { ...(o.werte || {}) };
      for (const k of regel.jetzt || []) if (k in w) w[k] = NICHT_GELESEN;
      objekte.push({ ...o, ...(regel.zustandJetzt ? { zustand: NICHT_GELESEN, zustandText: NICHT_GELESEN } : {}), werte: w });
      continue;
    }
    const ev = regel.datum(o);
    const pl = typeof regel.plan === "function" ? regel.plan(o) : null;
    const d = unbekannt ? (trifft(ev, F.g) ? ev : pl) : kuenftig ? pl : ev;
    if (!d) { ohneDatum += 1; continue; }
    if (trifft(d, F.g)) { objekte.push(o); datiert += 1; }
  }
  const da = new Set(objekte.map((o) => o.id));
  const fil = (ids) => liste(ids).filter((x) => da.has(x));
  const ablaeufe = Array.isArray(aus.ablaeufe) ? aus.ablaeufe.map((a) => ({
    ...a, objekte: fil(a.objekte),
    laufend: typeof a.laufend === "number" ? fil(a.objekte).length : a.laufend,
    schritte: liste(a.schritte).map((s) => ({ ...s, offen: NICHT_GELESEN })),
  })) : aus.ablaeufe;
  const signale = Array.isArray(aus.signale) ? aus.signale.map((s) => ({
    ...s, objekte: fil(s.objekte),
    anzahl: regel.signaleAusObjekten && typeof s.anzahl === "number" ? fil(s.objekte).length : NICHT_GELESEN,
  })) : aus.signale;
  const gesten = Array.isArray(aus.gesten) ? aus.gesten.map((g) => ({ ...g, fuer: fil(g.fuer) })) : aus.gesten;
  const links = Array.isArray(aus.links) ? aus.links.filter((l) => !istObj(l) || da.has(l.von) || !liste(aus.objekte).some((o) => o && o.id === l.von)) : aus.links;
  const nichtGelesen = [...liste(aus.nichtGelesen)];
  if (planFehlt) nichtGelesen.push(nichtGelesenEintrag("plan"));
  return { ...aus, stand, objekte, links, ablaeufe, signale, gesten, nichtGelesen, woche: { ...woche, datiert, ohneDatum } };
}
