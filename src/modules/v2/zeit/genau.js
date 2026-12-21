// ============================================================
//  V2 · ZEIT · genau.js (plan 1217, compte 2, fenêtre C2-ZEIT, lot 8, 19.12.2026) — AJOUTS au ch. 13, rien de modifié.
//  Clé concept:v2_zeit_genau_1219, livrée AUS : aucun fichier de l'app n'importe ce fichier (ni zeit/index.js) ; le moteur
//  zeit déjà aktiviert (zeitachse.js) rend exactement la même sortie qu'avant (banc zeit-genau-1219, « même sortie »).
//   13.1 bezugsLeiste, planStaende : la date de référence d'une vue (passé / présent / prospective) affichée EN PERMANENCE,
//        en Europe/Berlin ; à 30 j, plan publié, projet de plan et hypothèses séparés, jamais additionnés.
//   13.2 vierDaten, nachtDauer : les quatre dates d'un fait en heure locale Berlin (absente → « nicht gelesen ») ; une nuit
//        de changement d'heure : durée sur les instants, jours locaux affichés.
//   13.3 quelleZuverlaessigkeit, zuverlaessigkeitGesamt : un score LISIBLE par source (0 à 3, avec ses raisons), sans
//        jamais inventer de durée de validité ; aucun total « verlässlich » si une source critique ne l'est pas.
//   13.5 prognoseGerecht : chaque cible Ist a SA date de maturité ; résultat à l'échéance et corrections reçues plus tard
//        gardés séparément ; écart documentaire (exécuté − justifié) « noch zu qualifizieren » ; sinon « nicht gemessen ».
//  Toutes les dates : minutes epoch, lues et affichées en Europe/Berlin explicitement (kern/zeit.js ZEITZONE). Pas d'horloge.
//  Valeurs par défaut (sources) : voir docs/schalter/concept-v2-zeit-genau-1219.md.
//  PUR : importe seulement le kern, l0 et zeitachse.js (lecture).
// ============================================================
import { berlinTeile, ZEITZONE, dauer, tagesStuecke, stundenText } from "../kern/zeit.js";
import { NICHT_GEMESSEN, NICHT_GELESEN } from "../l0/messung.js";
import { HORIZONTE, horizontVon, ausfuehrungsBasis, quelleBewerten, ISTZIELE } from "./zeitachse.js";

export const ZEIT_GENAU_SCHLUESSEL = "concept:v2_zeit_genau_1219";
/** La clé n'est lue que par l'hôte qui la passe (aucun aujourd'hui) : absente ou ≠ "an" → AUS. */
export const zeitGenauAn = (readFrom) => !!readFrom && readFrom[ZEIT_GENAU_SCHLUESSEL] === "an";

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const zahl = (x) => String(R1(x)).replace(".", ",");
const zwei = (n) => String(n).padStart(2, "0");
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** « Mo 14.12.2026 08:00 » — heure locale Berlin d'un instant (minutes). Absent → « nicht gelesen ». */
export function berlinText(minute) {
  if (!Number.isInteger(minute)) return NICHT_GELESEN;
  const t = berlinTeile(minute);
  const [j, m, d] = t.tag.split("-");
  const wt = WT[new Date(`${t.tag}T12:00:00Z`).getUTCDay()];
  return `${wt} ${d}.${m}.${j} ${zwei(t.stunde)}:${zwei(t.minute)}`;
}
const tagText = (minute) => { const [j, m, d] = berlinTeile(minute).tag.split("-"); return `${d}.${m}.${j}`; };

// ------------------------------------------------------------
//  13.1 · la date de référence, toujours visible
// ------------------------------------------------------------
/** Défaut sourcé : la vue est « jetzt » dans la fenêtre du premier horizon (zeitachse.js HORIZONTE « jetzt », 60 min). */
export const JETZT_FENSTER = HORIZONTE.find((h) => h.key === "jetzt").bis;

/**
 * La bande de référence d'une vue : passée, présente ou prospective, avec sa date en Berlin, toujours.
 * @returns { art, horizont, bezug, zeitzone, text, genau, ausfuehrung }
 */
/** Le mot affiché pour le fuseau (ZEITZONE = « Europe/Berlin » reste la valeur calculée ; l’interface est en allemand). */
export const ZEIT_WORT = "Berliner Zeit";
export function bezugsLeiste(ansichtZeitpunkt, jetzt) {
  if (!Number.isInteger(ansichtZeitpunkt) || !Number.isInteger(jetzt)) throw new TypeError("Bezug: Zeitpunkt und jetzt nötig");
  const horizont = horizontVon(ansichtZeitpunkt, jetzt);
  const art = ansichtZeitpunkt < jetzt - JETZT_FENSTER ? "rueckblick" : ansichtZeitpunkt - jetzt > JETZT_FENSTER ? "vorausschau" : "jetzt";
  const wort = { rueckblick: "Rückblick", jetzt: "Aktueller Stand", vorausschau: "Vorausschau" }[art];
  const h = HORIZONTE.find((x) => x.key === horizont);
  return Object.freeze({ art, horizont, bezug: ansichtZeitpunkt, zeitzone: ZEITZONE,
    text: `${wort} · Bezugszeit ${berlinText(ansichtZeitpunkt)} (${ZEIT_WORT})`,   // C2-RECETTE-AN : l’identifiant « Europe/Berlin » reste dans `zeitzone`, l’écran dit « Berliner Zeit »
    genau: h ? h.genau : "jenseits von 90 Tagen: nur Annahmen", ausfuehrung: ausfuehrungsBasis(ansichtZeitpunkt, jetzt) });
}

export const PLAN_STAENDE = Object.freeze({ veroeffentlicht: "veröffentlichter Plan", entwurf: "Planentwurf", annahme: "Annahme" });

/** 30 j : plan publié, projet de plan et hypothèses comptés À PART (Std.), jamais additionnés ; état inconnu → à part. */
export function planStaende(eintraege = []) {
  const out = { veroeffentlicht: 0, entwurf: 0, annahme: 0 }, unbekannt = [];
  for (const e of eintraege) {
    if (!(e && e.stand in PLAN_STAENDE)) { unbekannt.push(txt(e && e.id)); continue; }
    out[e.stand] += Number(e.minuten) || 0;
  }
  const zeilen = Object.keys(PLAN_STAENDE).map((k) => ({ stand: k, name: PLAN_STAENDE[k], minuten: out[k], text: `${PLAN_STAENDE[k]}: ${out[k] ? stundenText(out[k]) : NICHT_GEMESSEN}` }));
  return { zeilen, unbekannt };
}

// ------------------------------------------------------------
//  13.2 · les quatre dates d'un fait, en heure Berlin
// ------------------------------------------------------------
export const VIER_DATEN = Object.freeze({ wirkung: "Wirkung", meldung: "Meldung", eingang: "Eingang bei Josan", pruefung: "Letzte Prüfung" });

/** Les quatre dates d'un fait (zeitachse.fakt), chacune en Berlin ; une date non conservée → « nicht gelesen ». */
export function vierDaten(f) {
  return Object.keys(VIER_DATEN).map((k) => ({ art: k, name: VIER_DATEN[k], minute: Number.isInteger(f && f[k]) ? f[k] : null, text: `${VIER_DATEN[k]}: ${berlinText(f && f[k])}` }));
}

/** Une vacation de nuit : durée calculée sur les instants (23 h ou 25 h de jour au changement d'heure), jours locaux affichés. */
export function nachtDauer(seg) {
  const stuecke = tagesStuecke(seg).map((s) => ({ tag: s.tag, minuten: dauer(s.segment) }));
  return { minuten: dauer(seg), text: stundenText(dauer(seg)), zeitzone: ZEITZONE,
    tage: stuecke.map((s) => ({ ...s, text: `${s.tag.split("-").reverse().join(".")}: ${stundenText(s.minuten)}` })),
    hinweis: "Abrechnungstag und Vergütung bleiben bei den zuständigen Modulen." };
}

// ------------------------------------------------------------
//  13.3 · fiabilité d'une source : un score lisible
// ------------------------------------------------------------
/** Défauts sourcés : l'âge se lit contre les horizons de zeitachse.js (« jetzt » 60 min, « 24h » 1 440 min). */
export const ALTER_STUFEN = Object.freeze({ frisch: HORIZONTE.find((h) => h.key === "jetzt").bis, tag: HORIZONTE.find((h) => h.key === "24h").bis });
export const STUFEN = Object.freeze(["nicht verlässlich", "schwach", "eingeschränkt", "verlässlich"]);

/**
 * @param q    comme zeitachse.quelleBewerten, plus { teile?, teileGesamt? } (part couverte)
 * @returns    { name, zustand, punkte 0..3 | null, stufe, gruende[], schluss, verhalten, text }
 * « veraltet » reste réservé à une durée de validité DÉCIDÉE (q.maxAlter) : aucune n'est inventée ici ; l'âge seul ne
 * fait que baisser le score, avec sa raison.
 */
export function quelleZuverlaessigkeit(q = {}, jetzt) {
  const b = quelleBewerten(q, jetzt);
  const name = txt(q.name);
  if (b.zustand === "nicht erlaubt") return { name, zustand: b.zustand, punkte: null, stufe: "nicht erlaubt", gruende: [], schluss: b.schluss, verhalten: b.verhalten, text: `${name}: nicht erlaubt` };
  const gruende = [];
  let punkte;
  if (b.zustand === "nicht gelesen" || b.zustand === "veraltet" || b.zustand === "widerspruch") { punkte = 0; gruende.push(b.zustand); }
  else {
    punkte = 3;
    if (b.zustand === "teilweise") {
      punkte -= 1;
      const z = Number(q.teile), n = Number(q.teileGesamt);
      gruende.push(Number.isFinite(z) && Number.isFinite(n) && n > 0 ? `teilweise: ${z} von ${n} gelesen` : "teilweise: Anteil nicht gemessen");
    }
    // C2-AUDIT-13 (ERREUR corrigée) : l'âge se compte sur la DERNIÈRE LECTURE (`gelesenUm`) quand l'appelant la connaît ; le
    // `stand` du relais (anschluss/appStand.js) est l'heure du dernier CHANGEMENT : une source stable, relue, n'est pas vieille.
    const lese = Number.isInteger(q.gelesenUm) ? q.gelesenUm : q.stand;
    if (!Number.isInteger(lese)) { punkte -= 1; gruende.push(`Lesezeit ${NICHT_GEMESSEN}`); }
    else {
      const alter = jetzt - lese, wort = Number.isInteger(q.gelesenUm) ? "gelesen" : "Stand";
      if (alter > ALTER_STUFEN.tag) { punkte -= 2; gruende.push(`${wort} vor ${zahl(alter / 60)} Std. (über 24 Std.)`); }
      else if (alter > ALTER_STUFEN.frisch) { punkte -= 1; gruende.push(`${wort} vor ${zahl(alter / 60)} Std.`); }
    }
    punkte = Math.max(0, punkte);
  }
  const stand = Number.isInteger(q.stand) ? ` · Stand ${berlinText(q.stand)}` : "";
  return { name, zustand: b.zustand, punkte, stufe: STUFEN[punkte], gruende, schluss: b.schluss, verhalten: b.verhalten,
    text: `${name}: Zuverlässigkeit ${punkte} von 3 · ${STUFEN[punkte]}${gruende.length ? ` (${gruende.join("; ")})` : ""}${stand}` };
}

/** Aucun total « verlässlich » si une source critique ne l'est pas : le total est le plus faible des critiques, nommé. */
export function zuverlaessigkeitGesamt(liste = [], kritisch = []) {
  const k = liste.filter((x) => kritisch.includes(x.name));
  if (!k.length) return { punkte: null, stufe: NICHT_GEMESSEN, text: `Keine kritische Quelle bewertet · ${NICHT_GEMESSEN}` };
  if (k.length < kritisch.length) {
    const fehlt = kritisch.filter((n) => !k.some((x) => x.name === n));
    return { punkte: 0, stufe: STUFEN[0], text: `Nicht verlässlich: ${fehlt.join(", ")} ${NICHT_GELESEN}` };
  }
  const min = Math.min(...k.map((x) => (x.punkte == null ? 0 : x.punkte)));
  const schwach = k.filter((x) => (x.punkte == null ? 0 : x.punkte) === min).map((x) => x.name);
  return { punkte: min, stufe: STUFEN[min], text: min === 3 ? "Alle kritischen Quellen verlässlich" : `${STUFEN[min]}: ${schwach.join(", ")}` };
}

// ------------------------------------------------------------
//  13.5 · prévision juste : trois comparaisons, chacune à sa maturité
// ------------------------------------------------------------
/**
 * @param p      zeitachse.prognose(...)
 * @param o.reife   { plan?, durchfuehrung?, nachweis? } minutes ; défaut : p.faellig (même règle que prognoseGegenIst)
 * @param o.werte   [{ ziel, wert, eingang }] — valeurs Ist reçues, datées
 * @returns { ziele: [{ ziel, name, reifAm, stand, amStichtag, abweichung, text, spaeter[] }], dokumentLuecke }
 * Les écarts ne s'additionnent JAMAIS (aucun total rendu).
 */
export function prognoseGerecht(p, { reife = {}, werte = [] } = {}, jetzt) {
  const prog = p && p.wert ? p.wert.wert : null;
  const ziele = p.ziele.map((k) => {
    const reifAm = Number.isInteger(reife[k]) ? reife[k] : p.faellig;
    const name = ISTZIELE[k];
    if (jetzt < reifAm) return { ziel: k, name, reifAm, stand: "nicht_reif", amStichtag: null, abweichung: null, spaeter: [], text: `${name}: erster Vergleich möglich am ${tagText(reifAm)}` };
    const eigene = werte.filter((w) => w && w.ziel === k && Number.isFinite(w.wert) && Number.isInteger(w.eingang)).sort((a, b) => a.eingang - b.eingang);
    const vorher = eigene.filter((w) => w.eingang <= reifAm);
    const nachher = eigene.filter((w) => w.eingang > reifAm && w.eingang <= jetzt);
    const am = vorher.length ? vorher[vorher.length - 1].wert : null;
    const spaeter = nachher.map((w) => ({ wert: w.wert, eingang: w.eingang, text: `Korrektur ${zahl(w.wert)} ${p.wert.einheit} · eingegangen ${berlinText(w.eingang)}` }));
    if (am == null || prog == null) return { ziel: k, name, reifAm, stand: "nicht_gemessen", amStichtag: null, abweichung: null, spaeter, text: `${name}: ${NICHT_GEMESSEN}` };
    const d = R1(am - prog);
    return { ziel: k, name, reifAm, stand: "gemessen", amStichtag: am, abweichung: d, spaeter,
      text: `${name}: ${d > 0 ? "+" : d < 0 ? "−" : "±"}${zahl(Math.abs(d))} ${p.wert.einheit} · Stichtag ${tagText(reifAm)}` };
  });
  const d = ziele.find((z) => z.ziel === "durchfuehrung"), n = ziele.find((z) => z.ziel === "nachweis");
  const dokumentLuecke = d && n && d.stand === "gemessen" && n.stand === "gemessen"
    ? { stunden: R1(d.amStichtag - n.amStichtag), text: `${zahl(d.amStichtag - n.amStichtag)} ${p.wert.einheit} zwischen Durchführung und Nachweis · noch zu qualifizieren` }
    : { stunden: null, text: `Dokumentationslücke ${NICHT_GEMESSEN}` };
  return { ziele, dokumentLuecke };
}

// ------------------------------------------------------------
//  LOT concept:v2_ausfuehrung_basis_1220 (20.12.2026, compte 3) — 13.1, l. 937 : « Les actes réels retrouvent obligatoirement
//  l'état présent avant toute exécution. » AJOUT seulement : rien de ce qui précède ne change. Lu par l'écran d'exécution
//  (ansicht/ausfuehrung/basis1220.js) seulement quand sa clé est « an ».
// ------------------------------------------------------------
/** La phrase de la relecture avant d'agir : la base est toujours le présent (zeitachse.ausfuehrungsBasis), en heure de Berlin. */
export function ausfuehrungsBezug(jetzt) {
  const b = ausfuehrungsBasis(jetzt, jetzt);
  return Object.freeze({ basis: b.basis, hinweis: ausfuehrungsBasis(null, jetzt).hinweis,
    text: Number.isInteger(b.basis) ? `Heutiger Stand neu gelesen: ${berlinText(b.basis)} (${ZEIT_WORT})` : `Heutiger Stand ${NICHT_GELESEN}` });
}

// ------------------------------------------------------------
//  LOT concept:v2_vier_daten_basis_1220 (n°105, lot 16, compte 3, 20.12.2026) — §13.2 l. 941 : les quatre dates d'un fait LUES
//  sur la ligne de la file (public.zwilling_fakten) : erste_am (Eingang bei Josan) et letzte_am (Letzte Prüfung) existent ;
//  wirkung_am et gemeldet_am arrivent par la migration écrite (docs/plan-1217/compte3/besoins/concept-v2-vier-daten-basis-1220.sql,
//  BESOIN COORD2). Colonne absente, vide ou illisible → « nicht hinterlegt » (jamais une date reconstruite). AJOUT seulement :
//  rien de ce qui précède ne change ; lu par ansicht/zeitluecken1220/vierDaten.js seulement quand la clé est « an ».
// ------------------------------------------------------------
export const NICHT_HINTERLEGT = "nicht hinterlegt";
/** Date → colonne de la ligne servie par zwilling_fakten_lesen. */
export const VIER_DATEN_SPALTEN = Object.freeze({ wirkung: "wirkung_am", meldung: "gemeldet_am", eingang: "erste_am", pruefung: "letzte_am" });
const isoMinute = (v) => { if (typeof v !== "string" || !v.trim()) return null; const ms = Date.parse(v); return Number.isFinite(ms) ? Math.floor(ms / 60000) : null; };

/** La ligne de la file → les quatre dates, chacune en Berlin ; absente → « nicht hinterlegt ». */
export function vierDatenBasis(zeile) {
  return Object.keys(VIER_DATEN).map((k) => {
    const minute = isoMinute(zeile ? zeile[VIER_DATEN_SPALTEN[k]] : null);
    return { art: k, name: VIER_DATEN[k], minute, text: `${VIER_DATEN[k]}: ${minute == null ? NICHT_HINTERLEGT : berlinText(minute)}` };
  });
}
