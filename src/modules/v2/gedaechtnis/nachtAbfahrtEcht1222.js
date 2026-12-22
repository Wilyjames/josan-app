// ============================================================
//  V2 · GEDÄCHTNIS · nachtAbfahrtEcht1222.js (C2-KONZEPT-RESTE, 22.12.2026) — LA LEÇON DES DÉPARTS DE NUIT SUR LES VRAIS TRAJETS.
//  Concept 15.2 : « Pour des départs de nuit comparables, une confirmation de transport plus tôt réduit-elle les réorganisations de
//  dernière minute ? Comparer par plages, types de site et contraintes de transport. Contrôler que les gains apparents ne viennent
//  pas d'une période moins chargée. » Clé concept:v2_nachtabfahrt_echt_1222 (AUS). Le moteur (lektionPruefung.js) existait ; aucun
//  écran ne lui donnait de données (`nachtAbfahrtLektion(null)`).
//  Entrée : ce que src/lib/v2Nachtfahrten1222.js a lu (sans nom, sans adresse) :
//   · fahrten     = les Fahrgemeinschaften traitées (state:fahrgemeinschaften) : jour, heure de départ, confirmation, statut ;
//   · ereignisse  = le Verlauf du domaine « fahrgemeinschaft » : { ref, aktion, ts, nachher } ; null = non lu.
//  Règles :
//   · départ sans heure → exclu et compté (l'heure de la Schicht n'est jamais prise pour l'heure du départ) ;
//   · « umgeplant » = un changement APRÈS la confirmation, dans les 24 dernières heures avant le départ (même délai que la
//     confirmation : bestaetigung/rueck.js BESTAETIGUNG_FRIST_H = 24) ;
//   · « ohne Umplanung » seulement si le Verlauf couvre CETTE Fahrt (sa confirmation y est) ; sinon « ohne Daten », jamais un succès ;
//   · type de site : l'app ne range pas les Baustellen par type → on compare par lieu de départ (Unterkunft / Wohnort), et c'est dit.
//  PUR : gedaechtnis/ et kern/ seulement ; aucune horloge (`jetzt` passé), aucun nom rendu.
// ============================================================
import { berlinMinuten, berlinTeile, istIsoTag, plusTage } from "../kern/zeit.js";
import { nachtAbfahrtLektion, lastKontrolle } from "./lektionPruefung.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const UHR = /^([01]?\d|2[0-3]):[0-5]\d$/;
export const LETZTE_MINUTE_MIN = 24 * 60;
/** Les mêmes valeurs que la maison : tolérance de charge 5 %, révision après douze semaines (un banc compare). */
export const LAST_TOLERANZ = 0.05, REVISION_WOCHEN = 12;
/** Les actions du Verlauf qui changent un transport déjà confirmé (fahrgemeinschaft/repository.js). */
export const UMPLANUNG = Object.freeze(["geaendert", "fahrer_gewechselt", "bestaetigung_aufgehoben", "fahrer_entfallen", "mitfahrer_entfallen", "mitfahrt_abgesagt"]);
const STATUS_UMGEPLANT = Object.freeze(["Änderung erforderlich", "Problem"]);
const BESTAETIGUNG = Object.freeze(["bestaetigt", "ablehnung_aufgehoben"]);
export const PLAGEN = Object.freeze([
  { von: 18, bis: 22, text: "Abfahrt 18–22 Uhr" }, { von: 22, bis: 26, text: "Abfahrt 22–2 Uhr" }, { von: 26, bis: 30, text: "Abfahrt 2–6 Uhr" }]);
const START = Object.freeze({ unterkunft: "ab Unterkunft", wohnort: "ab Wohnort" });
const FAHRZEUG = Object.freeze({ dienst: "Firmenfahrzeug", privat: "Privatfahrzeug" });

const minuteAus = (iso) => { const ms = Date.parse(txt(iso)); return Number.isFinite(ms) ? Math.floor(ms / 60000) : null; };
const plage = (minute) => { const h = berlinTeile(minute).stunde, x = h < 12 ? h + 24 : h; const p = PLAGEN.find((q) => x >= q.von && x < q.bis); return p ? p.text : null; };
const start = (q) => START[txt(q).toLowerCase()] || "Startort nicht gelesen";

/** L'instant du départ : l'heure confirmée, sinon l'heure recommandée ; la veille comprise. null = pas d'heure de départ. */
export function abfahrtMinute(f) {
  const tag = txt(f && f.datum).slice(0, 10);
  const uhr = [f && f.abfahrtZeit, f && f.abfahrtEmpfohlen].map(txt).find((u) => UHR.test(u));
  if (!istIsoTag(tag) || !uhr) return null;
  const vorher = Number.isInteger(f.abfahrtTageVorher) && f.abfahrtTageVorher > 0 ? f.abfahrtTageVorher : 0;
  return berlinMinuten(plusTage(tag, -vorher), uhr);
}

const montag = (tag) => plusTage(tag, -((new Date(`${tag}T12:00:00Z`).getUTCDay() + 6) % 7));

/**
 * @param fahrten    [{ id, datum, abfahrtZeit, abfahrtEmpfohlen, abfahrtTageVorher, ts, status, fahrzeugArt, startQuelle }] | null
 * @param ereignisse [{ ref, aktion, ts, nachher }] | null
 * @param jetzt      minute epoch
 * @returns { abfahrten: [...forme de nachtAbfahrtLektion, + last] | null, ohneZeit, verlaufGelesen }
 */
export function abfahrtenAusFahrten(fahrten, ereignisse, jetzt) {
  if (!Array.isArray(fahrten) || !Number.isInteger(jetzt)) return { abfahrten: null, ohneZeit: 0, verlaufGelesen: Array.isArray(ereignisse) };
  const jeRef = new Map();
  for (const e of Array.isArray(ereignisse) ? ereignisse : []) {
    const ref = txt(e && e.ref), am = minuteAus(e && e.ts);
    if (!ref || am == null) continue;
    jeRef.set(ref, [...(jeRef.get(ref) || []), { aktion: txt(e.aktion), nachher: txt(e.nachher), am }]);
  }
  let ohneZeit = 0;
  const gueltig = [];
  for (const f of fahrten) {
    if (!f || !txt(f.id) || txt(f.status) === "Abgelehnt" || txt(f.status) === "Vorschlag") continue;
    const ab = abfahrtMinute(f);
    if (ab == null) { ohneZeit += 1; continue; }
    gueltig.push({ f, ab });
  }
  const last = new Map();   // la charge : les trajets de la même semaine (lundi)
  for (const { ab } of gueltig) { const m = montag(berlinTeile(ab).tag); last.set(m, (last.get(m) || 0) + 1); }
  const abfahrten = gueltig.map(({ f, ab }) => {
    const meine = jeRef.get(txt(f.id)) || [];
    const best = meine.filter((e) => BESTAETIGUNG.includes(e.aktion)).map((e) => e.am).sort((a, b) => a - b)[0] ?? null;
    const bestaetigt = best ?? minuteAus(f.ts);
    const spaet = meine.some((e) => (UMPLANUNG.includes(e.aktion) || (e.aktion === "status_gesetzt" && STATUS_UMGEPLANT.includes(e.nachher)))
      && e.am <= ab && e.am >= ab - LETZTE_MINUTE_MIN && (bestaetigt == null || e.am > bestaetigt));
    return {
      id: txt(f.id), abfahrt: ab, bestaetigtVorMin: bestaetigt != null && bestaetigt <= ab ? ab - bestaetigt : null,
      umgeplant: spaet ? true : best != null ? false : null,   // sans sa confirmation au Verlauf : « ohne Daten »
      abgeschlossen: ab < jetzt, ortTyp: `${plage(ab) || "Abfahrt am Tag"} · ${start(f.startQuelle)}`,
      transport: FAHRZEUG[txt(f.fahrzeugArt).toLowerCase()] || "Fahrzeugart nicht gelesen", last: last.get(montag(berlinTeile(ab).tag)),
    };
  });
  return { abfahrten, ohneZeit, verlaufGelesen: Array.isArray(ereignisse) };
}

const LAST_TEXT = Object.freeze({
  nicht_gemessen: "Last der Zeiträume nicht gemessen – Lektion nicht bestätigbar",
  ruhiger: "Früh bestätigte Fahrten lagen in ruhigeren Wochen: der Gewinn kann daher kommen",
  belasteter: "Früh bestätigte Fahrten lagen in volleren Wochen",
  vergleichbar: "Last der Wochen vergleichbar",
});

/** La fiche de la leçon et son contrôle de charge, à partir des lectures. Fahrten non lues → « nicht gelesen ». */
export function nachtAbfahrtEcht({ fahrten = null, ereignisse = null } = {}, jetzt = null) {
  const a = abfahrtenAusFahrten(fahrten, ereignisse, jetzt);
  const lektion = nachtAbfahrtLektion(a.abfahrten, { fruehMin: LETZTE_MINUTE_MIN, revisionAm: Number.isInteger(jetzt) ? berlinMinuten(plusTage(berlinTeile(jetzt).tag, 7 * REVISION_WOCHEN), "00:00") : null });
  if (!lektion.gelesen) return { lektion, last: lastText(lastKontrolle({})) };
  const nacht = a.abfahrten.filter((x) => x.umgeplant !== null && x.abgeschlossen && Number.isFinite(x.bestaetigtVorMin) && !x.ortTyp.startsWith("Abfahrt am Tag"));
  const frueh = nacht.filter((x) => x.bestaetigtVorMin >= LETZTE_MINUTE_MIN), spaet = nacht.filter((x) => x.bestaetigtVorMin < LETZTE_MINUTE_MIN);
  const zusatz = [
    ...(a.verlaufGelesen ? [] : ["Verlauf der Fahrten nicht gelesen: Umplanungen unbekannt"]),
    ...(a.ohneZeit ? [`${a.ohneZeit} ${a.ohneZeit === 1 ? "Fahrt" : "Fahrten"} ohne Abfahrtszeit, nicht gezählt`] : []),
    "Baustellentyp in der App nicht erfasst: verglichen nach Startort",
  ];
  return { lektion: { ...lektion, zusatz, text: lektion.gruppen.length ? lektion.text : `${lektion.text} · ${zusatz.join(" · ")}` },
    last: lastText(lastKontrolle({ vorher: spaet, nachher: frueh, toleranz: LAST_TOLERANZ })) };
}
const lastText = (l) => ({ ...l, text: l.vorher == null ? LAST_TEXT[l.zustand] : `${LAST_TEXT[l.zustand]} (${String(l.vorher).replace(".", ",")} → ${String(l.nachher).replace(".", ",")} Fahrten je Woche)` });
