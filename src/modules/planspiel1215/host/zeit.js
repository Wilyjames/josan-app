// ============================================================
//  PLANSPIEL 1215 · ZEIT 1218 (clé planspiel:zeit_1218, AUS) — le Zeitregler du Leitstand pour toute la ville. Pur, sans React.
//  Question du Chef (18.12.) : « dans la simulation, peut-on aller dans le passé ou dans le futur ? ». Décision de la
//  coordination (18.12., 18:06Z et 18:13Z) : le MÊME curseur que Lage › Leitstand (q6/Zeitregler.jsx, q6/zeitraum.js : 12 semaines
//  en arrière, 4 en avant), la MÊME fonction pour la semaine choisie — aucun nouveau calcul :
//   · la chaîne de la semaine (Bahnhöfe, knappste Stelle, projets de la semaine) : ketteAus(…, zeitraum) → wocheQuelle ou
//     leitstandRechnen, la fonction que l'écran du Leitstand appelle avec la position de son curseur (modell.js : fensterFrei) ;
//   · les Baustellen : déjà lues KW par KW (lesen/baustellen.js) ; la ville montre la KW du curseur (PL.bauWoche) ;
//   · les phrases du Leitstand (zeitraumSatz + ZEITRAEUME) : passé « nachgespielt », futur « Vorschau: geplant und bestätigt » ;
//   · hors « Jetzt », ce qui n'est lu QUE pour maintenant n'est pas passé aux lecteurs : ils disent « nicht gelesen »
//     (CV:931, CV:953) — jamais la valeur d'aujourd'hui sous le bandeau d'une autre semaine. La ville garde son plan
//     (catalogue, modèles, profils, clés, carnet des Stammdaten) : STRUKTUR ci-dessous ;
//   · lecture seule hors « Jetzt » : aucun droit, aucun Einstellen, aucun « Du bist dran », le pupitre inerte (host).
//  Clé absente, illisible ou ≠ "an", ou zwilling:q6_konzept_1213 AUS (le Leitstand ne lit alors que ±1 semaine) = AUS :
//  rien n'est posé, la ville d'aujourd'hui à l'octet. Fiche : docs/schalter/planspiel-zeit-1218.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { q6An } from "../../zwillingRegler/q6/schalter.js";
import { ZURUECK, VOR, versatz, fensterFrei, wochenText, zeitraumSatz } from "../../zwillingRegler/q6/zeitraum.js";
import { ZEITRAEUME, montagVon } from "../../zwillingRegler/leitstand/ausnahmen.js";
import { zeitraumHotfix, vorwocheZu } from "../../../lib/hotfixAnzeige1214.js";

export const ZEIT_SCHALTER = "planspiel:zeit_1218";

/** La clé, lue comme toutes les autres (read_from), et les semaines du curseur lues par le Leitstand (Q6). */
export function zeitAn(an = schalterAn, q6 = q6An) {
  try { return an(ZEIT_SCHALTER) === true && q6() === true; } catch { return false; }
}

/** La position de départ : celle du Leitstand (LeitstandPremium.jsx : zeitraumHotfix("woche", heute) ; le lundi « vorwoche »). */
export const zeitStart = (heute) => zeitraumHotfix("woche", heute);

/** La clé d'une position, comme le Zeitregler la pose (q6/Zeitregler.jsx, geh) : 0 « woche », −1 « vorwoche », 1 « naechste », sinon « w:N ». */
export const zeitKey = (n) => (n === 0 ? "woche" : n === -1 ? "vorwoche" : n === 1 ? "naechste" : `w:${n}`);

/** Une position que le curseur connaît (versatz : −ZURUECK … +VOR), écrite comme le Zeitregler l'écrit ; sinon le départ. */
export function zeitWert(wert, heute) {
  const start = zeitStart(heute), n = wert ? versatz(wert) : null;
  if (n == null) return start;
  return n === versatz(start) ? start : zeitKey(n);
}

/** Le lundi d'une semaine lue (« AAAA-MM-JJ ») → sa position ; hors des bornes ou illisible : null. */
export function zeitVonMontag(montag, heute) {
  if (typeof montag !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(montag)) return null;
  const a = Date.parse(`${montagVon(heute)}T12:00:00Z`), b = Date.parse(`${montagVon(montag)}T12:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  const n = Math.round((b - a) / (7 * 86400000));
  return n >= -ZURUECK && n <= VOR ? zeitWert(zeitKey(n), heute) : null;
}

/**
 * Ce que la ville montre pour une position du curseur. « Jetzt » = le départ du Leitstand ou la semaine en cours (le lundi, les
 * deux) : la ville d'aujourd'hui, ses lectures, ses gestes. Sinon « vergangenheit » ou « vorschau » : la semaine choisie, en lecture.
 */
export function zeitLage(wert, heute) {
  const start = zeitStart(heute), w = zeitWert(wert, heute), n = versatz(w);
  const jetzt = n === versatz(start) || n === 0;
  const text = wochenText(w, heute);
  return Object.freeze({
    wert: w, n, start, jetzt, art: jetzt ? "jetzt" : n < 0 ? "vergangenheit" : "vorschau",
    montag: fensterFrei(w, heute).montag, kw: text.split(" · ")[0], text,
    satz: jetzt ? null : zeitraumSatz(w, ZEITRAEUME), zu: vorwocheZu(w, heute), min: -ZURUECK, max: VOR,
  });
}

/**
 * Hors « Jetzt » : les sources que la ville garde. Le plan de la ville (ce qui existe, pas ce qui se passe) et la lecture du
 * Leitstand (ses semaines −12 … +4, d'où la fonction du Leitstand tire la semaine choisie). Tout le reste — soll, regler, selbst,
 * autonomie, meinZwilling, dossiers, eskalation, draehte, netzVerlauf, ereignisStarts, autopilotStufen — n'est lu que pour
 * maintenant : absent, le lecteur dit « nicht gelesen ».
 */
export const STRUKTUR = Object.freeze(["leitstand", "katalog", "modelle", "verteilung", "verteilungLesung", "profilNamen", "schalter", "karte", "baustellenNamen", "baustellenNamenAm", "innenStamm"]);
export function zeitQuellen(q) {
  const aus = {};
  for (const k of STRUKTUR) if (q && Object.prototype.hasOwnProperty.call(q, k)) aus[k] = q[k];
  return aus;
}

/** Hors « Jetzt » : le mot de la semaine choisie (icône + mot + couleur : CV:1403, R34) et la phrase de lecture seule, les mêmes
 *  dans la barre de la ville, dans un intérieur ouvert (CV:937 : la date de référence reste visible) et dans « Einstellen ». */
export const ZEIT_ART = Object.freeze({ vergangenheit: Object.freeze({ zeichen: "↶", wort: "Vergangenheit" }), vorschau: Object.freeze({ zeichen: "↷", wort: "Vorschau" }) });
export const ZEIT_NUR_LESEN = "Nur lesen: eingestellt wird in „Jetzt“.";

/** Hors « Jetzt » : aucun droit (les gestes H2 et O5 les lisent ; le serveur rejuge toujours). */
export const KEINE_RECHTE = Object.freeze({ sollRegeln: false, reglerRegeln: false, selbstDarf: false, autonomieDarf: false, netzLeitung: false });

/** Les champs de PL_APP que la position change ; « Jetzt » les rend tels que appDatenLaden les a lus. */
export const ZEIT_FELDER = Object.freeze(["lesen", "fiche", "projekte", "werte", "meineSchritte", "rechte", "_innenQ"]);

/**
 * Pose la position `wert` sur `app` (PL_APP). `jetztFelder` : les champs de « Jetzt » (gardés par l'hôte à chaque lecture) ;
 * `ableiten(qz, zeitraum)` : les mêmes lecteurs que appDatenLaden, sur les sources gardées et la semaine choisie.
 * Rend la lage posée (app.zeit).
 */
export function zeitAnwenden(app, wert, { heute, jetztFelder, ableiten }) {
  const lage = zeitLage(wert, heute);
  if (lage.jetzt || typeof ableiten !== "function") {
    for (const k of ZEIT_FELDER) if (jetztFelder && Object.prototype.hasOwnProperty.call(jetztFelder, k)) app[k] = jetztFelder[k];
  } else {
    const f = ableiten(zeitQuellen(app._q || {}), lage.wert) || {};
    for (const k of ZEIT_FELDER) app[k] = Object.prototype.hasOwnProperty.call(f, k) ? f[k] : null;
    app.rechte = KEINE_RECHTE;
    app.meineSchritte = null;
    app.werte = null;
  }
  app.zeit = lage;
  return lage;
}
