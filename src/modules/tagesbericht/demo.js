// ============================================================
//  TAGESBERICHT — LE MAGASIN DE DÉMO (lot A3, 24.11.2026, SUIVI 1065n).
//
//  Sous le mode démo de la maison (DEMO de lib/storage.js, harnais ?demo= / ?dev=),
//  `repository.js` ne joint jamais le serveur : il parle à ce magasin EN MÉMOIRE.
//  Mêmes formes JSON que les RPC de 20261124210000_tagesbericht_basis.sql (contrat §2),
//  mêmes règles que le serveur, mêmes messages :
//    · `version` : un envoi sur une version dépassée est refusé (40001), jamais écrasé ;
//    · une tâche hors des fonctions de la personne ce jour-là est refusée (42501),
//      sauf si elle a déjà une entrée ce jour-là ;
//    · la saisie est jugée comme au serveur (22023, message allemand) ;
//    · le référentiel s'écrit EN BLOC (tout ou rien).
//  La personne de démo connectée est « Anna Arndt » ; la démo lui ouvre aussi la vue
//  de la Geschäftsführung (équipe, référentiel), pour que tous les écrans se montrent.
//
//  CE QUE LA DÉMO MONTRE (captures en local) : Anna tient la Disposition (haupt) et remplace
//  l'Abrechnung (vertretung, les jours d'Urlaub de Ben) ; sur ses soixante derniers jours :
//  des jours vides (offen), remplis, corrigés (version > 1, `korrekturen` gardées), nachgetragen,
//  Urlaub, Krank, Feiertag (le férié réel de RP, ou un jour au statut « feiertag » si la fenêtre
//  n'en a pas), un week-end saisi, des heures manquantes ; une équipe de quatre personnes aux
//  couleurs différentes ; un référentiel complet (tâche close, tâche archivée, affectation close,
//  une personne partie — Eva Ernst, compte inactif ; aucun signal : Stufe C) ; des absences posées
//  d'avance (jours futurs, urlaub/frei). Les pannes se simulent :
//  `demoStoerungSetzen("42501" | "40001" | "offline")`, ou l'adresse `?tb_fehler=…` — repository.js les rend comme le serveur.
//
//  Règles alignées sur le serveur corrigé (relecture TB.2) : jour futur, signal refusé, korrekturen sans
//  texte, zuordnung (jamais d'autre personne ni fonction, compte actif), vertretung bornée, rejeu identique.
//
//  LOT 5 (A12, ordre direct du propriétaire 24.11) — Erfassungsstand & Erinnerung : `standLesen`, `erinnern`,
//  `erinnerungKanal` suivent tagesbericht_stand / tagesbericht_erinnern / tagesbericht_erinnerung_kanal
//  (20261124230000), mêmes règles et messages MOT POUR MOT ; le calcul « dû / saisi » est celui de logic.js
//  (sollTage jusqu'à HIER, tagErfasst) ; `teamSenden` est le canal Team SIMULÉ (rien ne part : la liste
//  `teamPost` du magasin). La démo montre des personnes en retard (David, Anna, Ben) et une à jour (Carla, sur
//  les trente derniers jours) ; David a été rappelé avant-hier, Ben aujourd'hui (bouton grisé).
//
//  A+2 (fiche TB.2 FICHE 2) — Datenschutz : `hinweisLesen`, `hinweisBestaetigen`, `auskunft`, `schwaerzen` suivent
//  20261125100000 (mêmes formes, mêmes refus, MOT POUR MOT) ; personne n'a lu le Hinweis au départ (la carte se
//  montre) ; Anna a un jour à l'heure corrigée (« Verlauf schwärzen ») et un rappel archivé. `datenschutz: false` =
//  la clé AUS (42501 « Datenschutz-Funktionen sind ausgeschaltet »).
//
//  D2 (étape D, clé tagesbericht:vertretung — ALIGNÉ sur D1, 20261125200000, contrat VERTRAG-STUFE-A.md §D) —
//  `vertretungLesen`, `vertretungsplan`, `fensterSchreiben`, `kannNicht`, et dans `stammSchreiben` le rang (op
//  zuordnung) et la case « geteilt » (op funktion) : mêmes formes, mêmes refus, MÊME ORDRE que D1 ; le porteur du
//  jour est celui de traegerAm.js (la règle unique). La démo montre : Disposition partagée (Anna et David, Q6) ; Anna
//  appelée pour l'Abrechnung les jours d'absence de Ben (rang 1) ; une fenêtre FUTURE de Carla (Verwaltung → David,
//  rang 1) dont un jour reste « ungedeckt » (David « Kann nicht vertreten », pas de rang 2) ; une fenêtre future d'Anna.
//  Comme D1 : version dépassée = PT409 (la porte le rend KONFLIKT_CODE, comme fehlerAus) ; « Kann nicht » retiré
//  (p_zurueck) = ARCHIVÉ, jamais effacé ; fenêtre rétroactive permise et marquée `rueckwirkend` ; von ≥ 2026-01-01 et
//  ≤ heute + 400 ; archiver à nouveau = rejeu ; un compte bureau et la fenêtre d'un autre = 42501.
//  `vertretung` (booléen, ou fonction relue à chaque appel ; défaut : la carte, clé du module ET
//  tagesbericht:vertretung, comme le serveur) : AUS = les RPC D refusent 42501 « Vertretungs-Funktionen sind
//  ausgeschaltet », `lesen` et `stammLesen` rendent la forme d'hier au bit près, le référentiel ignore rang et geteilt.
//  AN = `lesen` rend vertretung_aktiv v2 [{ funktion_id, datum, rang }] (traegerAm, [heute − 7 ; heute + 90]) et le
//  rang des affectations ; `stammLesen` rend geteilt, rang et korrekturen (D0).
//
//  DONNÉES INVENTÉES : trois fonctions, huit tâches en vigueur (+ deux d'historique), quatre
//  personnes de démo en activité et une partie. Aucun nom réel, aucune donnée du classeur. Rien n'est écrit au serveur ni sur
//  l'appareil : un rechargement de la page repart du magasin d'origine.
// ============================================================
import { heuteIso, berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { feiertageLand } from "../../lib/feiertageLand.js";
import { STATUS_KEYS, STATUS_OHNE_BERICHT, STANDARDZEIT, TEXT_MAX, ZEITRAUM_MAX_TAGE, NACHTRAG_TAGE, FEIERTAG_LAND, HINWEIS_FASSUNG } from "./konstanten.js";
import { sollTage, tagErfasst } from "./logic.js";
import { erinnerungText } from "./erinnerung.js";
import { traegerAm, zuVertretenZeitraum, fensterPruefen, fensterRueckwirkend, zuordnungPruefen, geteiltPruefen, tageVonBis } from "./traegerAm.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { demoVorratAuf } from "./vorratDemo.js";   // C1 : la réserve de la KW (données de démo seulement)

// ---- les identifiants de démo (uuid valides, inventés) ----
const pid = (n) => `7b000000-0000-4000-8000-00000000a00${n}`;
const tid = (n) => `7b000000-0000-4000-8000-0000000000${String(n).padStart(2, "0")}`;
const zid = (n) => `7b000000-0000-4000-8000-00000000b0${String(n).padStart(2, "0")}`;
const eid = (n) => `7b000000-0000-4000-8000-0000000e${String(n).padStart(4, "0")}`;
const fid = (n) => `7b000000-0000-4000-8000-0000000f${String(n).padStart(4, "0")}`;

export const DEMO_PROFILE = Object.freeze({ anna: pid(1), ben: pid(2), carla: pid(3), david: pid(4), eva: pid(5) });
/** La personne de démo connectée. */
export const DEMO_ICH = DEMO_PROFILE.anna;
/** Les comptes bureau de démo, pour l'écran (la maison les lit d'ordinaire par la liste des comptes).
 *  Eva Ernst est PARTIE (compte inactif) : son affectation close reste au référentiel. */
export const DEMO_KONTEN = Object.freeze([
  { profil_id: DEMO_PROFILE.anna, email: "anna.arndt@demo.invalid", name: "Anna Arndt", aktiv: true },
  { profil_id: DEMO_PROFILE.ben, email: "ben.bauer@demo.invalid", name: "Ben Bauer", aktiv: true },
  { profil_id: DEMO_PROFILE.carla, email: "carla.conrad@demo.invalid", name: "Carla Conrad", aktiv: true },
  { profil_id: DEMO_PROFILE.david, email: "david.dietz@demo.invalid", name: "David Dietz", aktiv: true },
  { profil_id: DEMO_PROFILE.eva, email: "eva.ernst@demo.invalid", name: "Eva Ernst", aktiv: false },
]);
export const DEMO_THEMEN = Object.freeze({
  einsatzplanung: tid(1), rueckfragen: tid(2), fahrzeuge: tid(3),
  nachweise: tid(4), rechnungen: tid(5), offenePosten: tid(6),
  post: tid(7), bewerbungen: tid(8),
  jahresabschluss: tid(9), altablage: tid(10),
});

const KONFLIKT = "Ein anderes Gerät war schneller — bitte neu laden";
const ZEIT_RE = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
const DATUM_RE = /^\d{4}-\d{2}-\d{2}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FELDER = ["erledigt", "geplant", "zielbezug"];
const START = "2026-01-01";
/** Un jour futur : au plus 90 jours devant (serveur : heute + 90). */
const VORAUS_TAGE = 90;

const kopie = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
const fehler = (fehlerText, code) => ({ fehler: fehlerText, code });
/** Une erreur jetée DANS le magasin : rendue `{ fehler, code }` à la porte. */
class Refus extends Error { constructor(text, code) { super(text); this.code = code; } }
const refus = (text, code) => { throw new Refus(text, code); };

const istDatum = (d) => typeof d === "string" && DATUM_RE.test(d) && !Number.isNaN(Date.parse(d + "T00:00:00Z"))
  && new Date(d + "T00:00:00Z").toISOString().slice(0, 10) === d;
const tageZwischen = (von, bis) => Math.round((Date.parse(bis + "T00:00:00Z") - Date.parse(von + "T00:00:00Z")) / 86_400_000);
const wochentag = (d) => new Date(d + "T00:00:00Z").getUTCDay();   // 0 = dimanche
const gilt = (x, d) => x.gueltig_ab <= d && (x.gueltig_bis == null || x.gueltig_bis >= d);
const ueberlappt = (x, von, bis) => x.gueltig_ab <= bis && (x.gueltig_bis == null || x.gueltig_bis >= von);
const leerAlsNull = (v) => { const s = v == null ? "" : String(v).trim(); return s === "" ? null : s; };
/** Une heure « HH:MM » (ou null) ; autre chose → 22023, comme tagesbericht_zeit. */
function zeit(p, feld) {
  if (p == null || String(p).trim() === "") return null;
  if (!ZEIT_RE.test(String(p))) refus(`${feld}: Uhrzeit als HH:MM`, "22023");
  return String(p);
}
const nachTyp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// ---- le magasin d'origine ----
function anfang(heute) {
  const funktionen = [
    // D2 : la Disposition est PARTAGÉE (Anna et David titulaires en même temps, Q6) — lu par l'étape D seule
    { id: "disposition", name: "Disposition", position: 10, archiviert_am: null, geteilt: true },
    { id: "abrechnung", name: "Abrechnung", position: 20, archiviert_am: null },
    { id: "verwaltung", name: "Verwaltung", position: 30, archiviert_am: null },
  ];
  const T = DEMO_THEMEN;
  const thema = (id, funktion_id, titel, position, extra = {}) => ({ id, funktion_id, titel, position, gueltig_ab: START, gueltig_bis: null, archiviert_am: null, ...extra });
  const themen = [
    thema(T.einsatzplanung, "disposition", "Einsatzplanung der Woche", 10),
    thema(T.rueckfragen, "disposition", "Rückfragen von Baustellen", 20),
    thema(T.fahrzeuge, "disposition", "Fahrzeuge und Material", 30),
    thema(T.nachweise, "abrechnung", "Leistungsnachweise prüfen", 10),
    thema(T.rechnungen, "abrechnung", "Rechnungen vorbereiten", 20),
    thema(T.offenePosten, "abrechnung", "Offene Posten", 30),
    thema(T.post, "verwaltung", "Post und Ablage", 10),
    thema(T.bewerbungen, "verwaltung", "Bewerbungen sichten", 20),
    // L'historique du référentiel (écran Stamm) : une tâche close au 31.03, une tâche archivée.
    thema(T.jahresabschluss, "abrechnung", "Jahresabschluss vorbereiten", 40, { gueltig_bis: "2026-03-31" }),
    thema(T.altablage, "verwaltung", "Altablage (ersetzt)", 30, { archiviert_am: "2026-02-01T08:00:00.000Z" }),
  ];
  const P = DEMO_PROFILE;
  const zu = (n, profil_id, funktion_id, art, extra = {}) => ({ id: zid(n), profil_id, funktion_id, art, gueltig_ab: START, gueltig_bis: null, archiviert_am: null, ...extra });
  const zuordnungen = [
    // D2 : `rang` des remplaçants (lu par l'étape D seule ; jamais rendu par les lectures d'hier)
    zu(1, P.anna, "disposition", "haupt"), zu(2, P.anna, "abrechnung", "vertretung", { rang: 1 }),
    zu(3, P.ben, "abrechnung", "haupt"), zu(4, P.ben, "disposition", "vertretung", { rang: 1 }),
    zu(5, P.carla, "verwaltung", "haupt"),
    zu(6, P.david, "disposition", "haupt"), zu(7, P.david, "verwaltung", "vertretung", { rang: 1 }),
    // une affectation close (le passé reste visible au référentiel)
    zu(8, P.david, "abrechnung", "vertretung", { gueltig_bis: "2026-06-30", rang: 2 }),
    // une personne partie (compte inactif) : son affectation close reste visible
    zu(9, P.eva, "verwaltung", "haupt", { gueltig_bis: "2026-05-31" }),
  ];
  const personen = [
    // A+2 : hinweis_fassung / hinweis_am (20261125100000) — personne n'a encore lu le Datenschutzhinweis
    { profil_id: P.anna, std_von: null, std_bis: null, farbe: "tuerkisblau", geaendert_am: `${START}T08:00:00.000Z`, hinweis_fassung: null, hinweis_am: null },
    { profil_id: P.ben, std_von: "08:00", std_bis: "16:30", farbe: "bernstein", geaendert_am: `${START}T08:00:00.000Z`, hinweis_fassung: null, hinweis_am: null },
    { profil_id: P.carla, std_von: "09:00", std_bis: "13:00", farbe: "smaragd", geaendert_am: `${START}T08:00:00.000Z`, hinweis_fassung: null, hinweis_am: null },
    { profil_id: P.david, std_von: null, std_bis: null, farbe: "amethyst", geaendert_am: `${START}T08:00:00.000Z`, hinweis_fassung: null, hinweis_am: null },
  ];
  const signale = [];   // vide jusqu'à la Stufe C (le serveur refuse l'op « signal » en Stufe A)

  // ---- les jours : les SECHZIG derniers jours (aujourd'hui exclu : il reste à écrire) ----
  // Chaque état d'écran y est (captures en démo) : vide, rempli, corrigé, nachgetragen, Urlaub,
  // Krank, Feiertag, week-end saisi, heure manquante, vertretung.
  const feiertage = new Set([...feiertageLand(Number(heute.slice(0, 4)), FEIERTAG_LAND), ...feiertageLand(Number(heute.slice(0, 4)) - 1, FEIERTAG_LAND)]);
  const werktage = [], wochenenden = [];
  for (let n = 1; n <= 60; n += 1) {
    const d = berlinTagPlus(heute, -n);
    if (d < START) break;
    const w = wochentag(d);
    if (w === 0 || w === 6) wochenenden.push(d); else werktage.push(d);
  }
  const stempel = (d, plus = 0) => `${berlinTagPlus(d, plus)}T16:00:00.000Z`;
  const tage = [];
  const tag = (profil_id, datum, status, von, bis, eintraege, extra = {}) => {
    const g = {
      profil_id, datum, status, von, bis, version: 1, nachgetragen: false, geaendert_am: stempel(datum), korrekturen: [],
      eintraege: eintraege.map(([thema_id, erledigt, geplant, zielbezug]) => ({ thema_id, erledigt: erledigt || null, geplant: geplant || null, zielbezug: zielbezug || null })),
      ...extra,
    };
    tage.push(g);
    return g;
  };
  // korrekturen comme le serveur : l'ancienne valeur pour status et von/bis seulement ; un texte changé
  // ne laisse que { feld, thema_id, am, art: "text_geaendert" }, jamais son contenu.
  const korrigiert = (datum, n, feld, vorher, thema_id = null) => ({
    version: 1 + n, geaendert_am: stempel(datum, 1),
    korrekturen: Array.from({ length: n }, () => (FELDER.includes(feld)
      ? { feld, thema_id, am: stempel(datum, 1), art: "text_geaendert" }
      : { feld, vorher, am: stempel(datum, 1) })),
  });
  const nachgetragen = (datum) => ({ nachgetragen: true, geaendert_am: stempel(datum, 9) });
  const STATI = ["buero", "buero", "homeoffice", "buero", "einsatz", "buero", "schulung", "aussendienst"];

  // Anna Arndt (connectée) : Disposition (haupt), Abrechnung (vertretung).
  const annaLeer = new Set([3, 9, 16, 23]);
  let kunstFeiertag = !werktage.some((d) => feiertage.has(d));   // aucun férié réel dans la fenêtre : un jour au statut « feiertag »
  werktage.forEach((d, k) => {
    if (feiertage.has(d)) { tag(P.anna, d, "feiertag", null, null, []); return; }
    if (kunstFeiertag && k === 8) { tag(P.anna, d, "feiertag", null, null, []); kunstFeiertag = false; return; }
    if (annaLeer.has(k)) return;                                   // offen : rien d'écrit
    if (k === 6 || k === 7) { tag(P.anna, d, "urlaub", null, null, []); return; }
    if (k === 12) { tag(P.anna, d, "krank", null, null, []); return; }
    const zeitlos = k === 4 || k === 18;                           // heure manquante
    const extra = k === 1 ? korrigiert(d, 1, "erledigt", null, T.einsatzplanung)
      : k === 5 ? korrigiert(d, 2, "zeit", { von: "08:30", bis: "16:00" })
      : k === 10 || k === 11 ? nachgetragen(d) : {};
    tag(P.anna, d, STATI[k % STATI.length], zeitlos ? null : k % 5 === 2 ? "08:15" : "09:00", zeitlos ? null : k % 5 === 2 ? "16:45" : "17:30", [
      [T.einsatzplanung, `Demo: Wochenplan Kolonne ${(k % 4) + 1} abgestimmt`, "Demo: Rückmeldung der Bauleitung einholen", k % 2 ? "Demo: Planung steht zwei Tage früher" : ""],
      [T.rueckfragen, k % 3 === 0 ? "Demo: drei Anrufe beantwortet" : "", k % 4 === 1 ? "Demo: Baustelle Nord zurückrufen" : "", k === 13 ? "Demo: Hindernis — Zufahrt gesperrt" : ""],
      ...(k % 5 === 0 ? [[T.fahrzeuge, "Demo: Transporter zur Inspektion angemeldet", "", ""]] : []),
    ], extra);
  });
  // Un week-end saisi (Bereitschaft) — facultatif, compté à part.
  if (wochenenden[1]) tag(P.anna, wochenenden[1], "bereitschaft", "10:00", "13:30", [[T.rueckfragen, "Demo: Rufbereitschaft, zwei Rückfragen geklärt", "", ""]]);

  // Ben Bauer : Abrechnung (haupt). Ses jours d'Urlaub ouvrent la vertretung d'Anna.
  werktage.forEach((d, k) => {
    if (feiertage.has(d)) return;
    if (k === 2 || k === 14 || k === 15) { tag(P.ben, d, "urlaub", null, null, []); return; }
    if (k === 20) { tag(P.ben, d, "krank", null, null, []); return; }
    if (k === 9) return;
    tag(P.ben, d, k === 4 ? "homeoffice" : "buero", "08:00", "16:30", [
      [T.nachweise, `Demo: ${4 + (k % 6)} Nachweise geprüft`, "Demo: fehlende Unterschriften anfragen", ""],
      [T.rechnungen, k % 2 ? "Demo: Sammelrechnung vorbereitet" : "", "", k === 1 ? "Demo: wartet auf Freigabe" : ""],
    ], k === 25 ? nachgetragen(d) : {});
  });
  // Une absence posée d'avance (jours futurs : urlaub/frei, sans heure ni texte) : Ben dans 8 et 9 jours
  // ouvrés — la vertretung d'Anna s'annonce ; Anna, un jour « frei » dans 3 jours ouvrés.
  const kuenftig = [];
  for (let n = 1; kuenftig.length < 10 && n <= 30; n += 1) { const d = berlinTagPlus(heute, n); if (wochentag(d) % 6 !== 0 && !feiertage.has(d)) kuenftig.push(d); }
  for (const d of [kuenftig[7], kuenftig[8]]) if (d) tag(P.ben, d, "urlaub", null, null, [], { geaendert_am: stempel(heute) });
  if (kuenftig[2]) tag(P.anna, kuenftig[2], "frei", null, null, [], { geaendert_am: stempel(heute) });
  // Les jours de vertretung d'Anna : elle écrit aussi pour l'Abrechnung.
  for (const k of [2, 14]) {
    const a = tage.find((x) => x.profil_id === P.anna && x.datum === werktage[k] && x.eintraege.length);
    if (a) a.eintraege.push({ thema_id: T.nachweise, erledigt: "Demo: dringende Nachweise in Vertretung geprüft", geplant: null, zielbezug: null });
  }

  // Carla Conrad : Verwaltung (haupt), temps partiel ; souvent sans heure.
  werktage.forEach((d, k) => {
    if (feiertage.has(d) || (k % 5 === 4 && k > 23)) return;   // lot 5 : à jour sur les trente derniers jours (vue Stand)
    const zeitlos = k % 3 === 0;
    tag(P.carla, d, "buero", zeitlos ? null : "09:00", zeitlos ? null : "13:00", [
      [T.post, "Demo: Eingangspost verteilt", "", ""],
      ...(k % 4 === 1 ? [[T.bewerbungen, "Demo: zwei Bewerbungen gesichtet", "Demo: Gespräch vereinbaren", ""]] : []),
    ]);
  });

  // David Dietz : Disposition (haupt) ; un rapport clairsemé (beaucoup d'offen).
  werktage.forEach((d, k) => {
    if (feiertage.has(d) || k % 3 !== 0) return;
    tag(P.david, d, k === 6 ? "einsatz" : "buero", "07:30", "16:00", [
      [T.einsatzplanung, "Demo: Schichtplan Wochenende geprüft", "", ""],
    ], k === 12 ? nachgetragen(d) : k === 3 ? korrigiert(d, 1, "status", "homeoffice") : {});
  });

  return {
    einstellungen: { standardzeit: { von: STANDARDZEIT.von, bis: STANDARDZEIT.bis } },
    funktionen, themen, zuordnungen, personen, signale, tage,
    // lot 5 : David rappelé avant-hier (ses jours vides d'alors), Ben aujourd'hui (le bouton se grise)
    erinnerungen: [
      { id: eid(1), an_profil: P.david, von_profil: P.anna, tage: [werktage[2], werktage[4]].filter(Boolean).sort(), tag: berlinTagPlus(heute, -2),
        gesendet_am: `${berlinTagPlus(heute, -2)}T08:40:00.000Z`, kanal: "team", archiviert_am: null },
      { id: eid(2), an_profil: P.ben, von_profil: P.anna, tage: [werktage[9]].filter(Boolean), tag: heute,
        gesendet_am: `${heute}T07:15:00.000Z`, kanal: "team", archiviert_am: null },
      // A+2 (« Meine Daten ») : un rappel à Anna, dont le Team a échoué (archivé : il ne compte plus au stand)
      { id: eid(3), an_profil: P.anna, von_profil: P.ben, tage: [werktage[23]].filter(Boolean), tag: berlinTagPlus(heute, -20),
        gesendet_am: `${berlinTagPlus(heute, -20)}T09:05:00.000Z`, kanal: "fehlgeschlagen", archiviert_am: `${berlinTagPlus(heute, -20)}T09:05:01.000Z` },
    ],
    teamPost: [],
    // D2 · les fenêtres d'absence (SANS motif) et les « Kann nicht vertreten »
    fenster: [
      // Carla, dans 5 à 7 jours ouvrés : la Verwaltung passe à David (rang 1)
      ...(kuenftig[4] && kuenftig[6] ? [{ id: fid(1), profil_id: P.carla, von: kuenftig[4], bis: kuenftig[6], quelle: "selbst", version: 1,
        rueckwirkend: false, erstellt_von: P.carla, erstellt_am: stempel(heute), archiviert_am: null }] : []),
      // Anna, dans trois semaines (sa carte « Meine Vertretung ») ; la Disposition reste tenue par David (partagée)
      { id: fid(2), profil_id: P.anna, von: berlinTagPlus(heute, 21), bis: berlinTagPlus(heute, 25), quelle: "selbst", version: 1,
        rueckwirkend: false, erstellt_von: P.anna, erstellt_am: stempel(heute), archiviert_am: null },
      // une fenêtre archivée (jamais effacée) : elle ne compte plus
      { id: fid(3), profil_id: P.ben, von: berlinTagPlus(heute, 30), bis: berlinTagPlus(heute, 31), quelle: "leitung", version: 2,
        rueckwirkend: false, erstellt_von: P.anna, erstellt_am: stempel(heute, -3), archiviert_am: `${berlinTagPlus(heute, -2)}T09:00:00.000Z` },
    ],
    // David ne peut pas le 2e jour de la fenêtre de Carla : pas de rang 2 sur la Verwaltung → « ungedeckt »
    kannNicht: kuenftig[5] ? [{ funktion_id: "verwaltung", datum: kuenftig[5], profil_id: P.david, am: stempel(heute), archiviert_am: null }] : [],
  };
}

// ---- les règles, lues sur un état ----
function themenAm(s, profil, datum) {
  const funktionAktiv = new Set(s.funktionen.filter((f) => !f.archiviert_am).map((f) => f.id));
  const funktionen = new Set(s.zuordnungen.filter((z) => z.profil_id === profil && !z.archiviert_am && gilt(z, datum) && funktionAktiv.has(z.funktion_id)).map((z) => z.funktion_id));
  return new Set(s.themen.filter((t) => !t.archiviert_am && funktionen.has(t.funktion_id) && gilt(t, datum)).map((t) => t.id));
}
const tagJson = (g) => ({
  datum: g.datum, status: g.status, von: g.von, bis: g.bis, version: g.version, nachgetragen: g.nachgetragen,
  geaendert_am: g.geaendert_am,
  eintraege: [...g.eintraege].sort((a, b) => nachTyp(a.thema_id, b.thema_id)).map((e) => ({ thema_id: e.thema_id, erledigt: e.erledigt, geplant: e.geplant, zielbezug: e.zielbezug })),
});
const personJson = (s, profil) => {
  const p = s.personen.find((x) => x.profil_id === profil);
  return p ? { std_von: p.std_von, std_bis: p.std_bis, farbe: p.farbe } : null;
};
const email = (profil) => (DEMO_KONTEN.find((k) => k.profil_id === profil) || { email: null }).email;
function zeitraum(von, bis) {
  if (!istDatum(von) || !istDatum(bis) || bis < von || tageZwischen(von, bis) > ZEITRAUM_MAX_TAGE) refus("Zeitraum ungültig (höchstens 400 Tage)", "22023");
}

function berichtLesen(s, wer, von, bis, heute, vertretung = false) {
  zeitraum(von, bis);
  const zu = s.zuordnungen.filter((z) => z.profil_id === wer && !z.archiviert_am && ueberlappt(z, von, bis));
  const funk = new Set(zu.map((z) => z.funktion_id));
  const tage = s.tage.filter((g) => g.profil_id === wer && g.datum >= von && g.datum <= bis).sort((a, b) => nachTyp(a.datum, b.datum));
  const mitEintrag = new Set(tage.flatMap((g) => g.eintraege.map((e) => e.thema_id)));
  const vertretungV1 = new Map();
  for (const z of zu.filter((x) => x.art === "vertretung")) {
    for (const h of s.zuordnungen.filter((x) => x.funktion_id === z.funktion_id && x.art === "haupt" && !x.archiviert_am && x.profil_id !== wer)) {
      for (const g of s.tage.filter((x) => x.profil_id === h.profil_id && STATUS_OHNE_BERICHT.includes(x.status))) {
        // relecture TB.2 : jamais la carte annuelle des absences du titulaire — [heute − 7 ; heute + 90]
        if (g.datum >= von && g.datum <= bis && g.datum >= berlinTagPlus(heute, -7) && g.datum <= berlinTagPlus(heute, 90)
          && gilt(z, g.datum) && gilt(h, g.datum)) vertretungV1.set(`${g.datum}|${z.funktion_id}`, { funktion_id: z.funktion_id, datum: g.datum });
      }
    }
  }
  return {
    profil_id: wer,
    standard: { ...s.einstellungen.standardzeit },
    person: personJson(s, wer),
    funktionen: s.funktionen.filter((f) => funk.has(f.id)).sort((a, b) => a.position - b.position || nachTyp(a.id, b.id)).map((f) => ({ id: f.id, name: f.name, position: f.position })),
    zuordnungen: [...zu].sort((a, b) => nachTyp(a.gueltig_ab, b.gueltig_ab) || nachTyp(a.funktion_id, b.funktion_id))
      .map((z) => ({ funktion_id: z.funktion_id, art: z.art, gueltig_ab: z.gueltig_ab, gueltig_bis: z.gueltig_bis, ...(vertretung ? { rang: z.rang ?? null } : {}) })),
    themen: s.themen.filter((t) => !t.archiviert_am && ((funk.has(t.funktion_id) && ueberlappt(t, von, bis)) || mitEintrag.has(t.id)))
      .sort((a, b) => nachTyp(a.funktion_id, b.funktion_id) || a.position - b.position || nachTyp(a.gueltig_ab, b.gueltig_ab))
      .map((t) => ({ id: t.id, funktion_id: t.funktion_id, titel: t.titel, position: t.position, gueltig_ab: t.gueltig_ab, gueltig_bis: t.gueltig_bis })),
    tage: tage.map(tagJson),
    // D1 (clé AN) : vertretung_aktiv v2 = tagesbericht_zu_vertreten (règle traegerAm, rang compris) ; AUS : la v1 d'hier
    vertretung_aktiv: vertretung ? zuVertretenAuf(s, wer, heute, von, bis)
      : [...vertretungV1.values()].sort((a, b) => nachTyp(a.datum, b.datum) || nachTyp(a.funktion_id, b.funktion_id)),
  };
}

function tagSchreibenAuf(s, ich, heute, datum, pTag, pVersion) {
  // Les étapes et les messages suivent tagesbericht_tag_schreiben (relecture TB.2), dans le même ordre.
  if (!istDatum(datum) || datum < START || datum > berlinTagPlus(heute, VORAUS_TAGE)) refus("Datum ungültig — bis heute, oder höchstens 90 Tage im Voraus (Urlaub, Frei)", "22023");
  if (!pTag || typeof pTag !== "object" || Array.isArray(pTag)) refus("Eingabe ungültig — kein Tag", "22023");
  const status = leerAlsNull(pTag.status);
  if (status != null && !STATUS_KEYS.includes(status)) refus("Status: bitte aus der Liste wählen", "22023");
  const von = zeit(pTag.von, "Von");
  const bis = zeit(pTag.bis, "Bis");
  if ((von == null) !== (bis == null)) refus("Von und Bis gehören zusammen", "22023");
  if (bis != null && bis <= von) refus("Bis muss nach Von liegen", "22023");
  if ("eintraege" in pTag && (!Array.isArray(pTag.eintraege) || pTag.eintraege.length > 60)) refus("Einträge: höchstens 60 Aufgaben", "22023");
  const eintraege = Array.isArray(pTag.eintraege) ? pTag.eintraege : [];
  // T-1 : un jour FUTUR n'est qu'une absence posée d'avance — urlaub ou frei, sans heures ni texte.
  const textVon = (e) => e && typeof e === "object" && FELDER.some((f) => typeof e[f] === "string" && e[f].trim() !== "");
  if (datum > heute && (!["urlaub", "frei"].includes(status) || von != null || eintraege.some(textVon))) refus("Im Voraus nur Urlaub oder Frei, ohne Uhrzeit und ohne Text", "22023");

  const alt = s.tage.find((g) => g.profil_id === ich && g.datum === datum);
  const erlaubt = themenAm(s, ich, datum);
  // 1er passage : forme et droit de chaque entrée, sans rien écrire.
  const ids = new Set();
  const liste = [];
  for (const e of eintraege) {
    if (!e || typeof e !== "object" || Array.isArray(e)) refus("Eintrag ungültig", "22023");
    if (e.thema_id != null && !UUID_RE.test(String(e.thema_id))) refus("Eintrag ungültig — keine Aufgabe", "22023");
    const thema = e.thema_id == null ? null : String(e.thema_id).toLowerCase();
    if (thema == null || ids.has(thema)) refus("Eintrag ungültig — Aufgabe fehlt oder doppelt", "22023");
    ids.add(thema);
    for (const f of FELDER) {
      if (e[f] != null && typeof e[f] !== "string") refus(`${f}: Text erwartet`, "22023");
      if (String(e[f] == null ? "" : e[f]).length > TEXT_MAX) refus(`${f}: höchstens ${TEXT_MAX} Zeichen`, "22023");
    }
    const vorhanden = alt ? alt.eintraege.find((x) => x.thema_id === thema) || null : null;
    if (!vorhanden && !erlaubt.has(thema)) refus("Diese Aufgabe gehört an diesem Tag nicht zu deinen Funktionen", "42501");
    liste.push({ thema, vorhanden, neu: { erledigt: leerAlsNull(e.erledigt), geplant: leerAlsNull(e.geplant), zielbezug: leerAlsNull(e.zielbezug) } });
  }

  // Rejeu identique (même contenu que le jour tel qu'il est) : rien ne bouge, le jour est rendu — sans 40001.
  if (alt) {
    const gleich = alt.status === status && alt.von === von && alt.bis === bis
      && liste.every(({ vorhanden, neu }) => FELDER.every((f) => (vorhanden ? vorhanden[f] : null) === neu[f]));
    if (gleich) return tagJson(alt);
  }
  const version = pVersion == null ? null : Number(pVersion);
  if (!alt) {
    if ((version || 0) !== 0) refus(KONFLIKT, "40001");
  } else if (version !== alt.version) refus(KONFLIKT, "40001");

  // On travaille sur une COPIE du jour : rien n'est à moitié écrit (le serveur est une transaction).
  const tag = alt ? kopie(alt) : { profil_id: ich, datum, status: null, von: null, bis: null, version: 1, nachgetragen: false, geaendert_am: null, korrekturen: [], eintraege: [] };
  const jetzt = new Date().toISOString();
  const istErfasst = (g) => STATUS_OHNE_BERICHT.includes(g.status) || g.eintraege.some((e) => FELDER.some((f) => e[f] != null));
  const warErfasst = alt ? istErfasst(alt) : false;
  // korrekturen : l'ancienne valeur pour status et von/bis ; un texte changé ne laisse que le fait (Art. 17).
  if (alt) {
    if (alt.status !== status) tag.korrekturen.push({ feld: "status", vorher: alt.status, am: jetzt });
    if (alt.von !== von || alt.bis !== bis) tag.korrekturen.push({ feld: "zeit", vorher: { von: alt.von, bis: alt.bis }, am: jetzt });
  }
  // 2e passage : écrire.
  for (const { thema, vorhanden, neu } of liste) {
    if (!vorhanden) {
      if (neu.erledigt != null || neu.geplant != null || neu.zielbezug != null) tag.eintraege.push({ thema_id: thema, ...neu });
      continue;
    }
    const ziel = tag.eintraege.find((x) => x.thema_id === thema);
    if (FELDER.every((f) => ziel[f] === neu[f])) continue;
    for (const f of FELDER) if (ziel[f] != null && ziel[f] !== neu[f]) tag.korrekturen.push({ feld: f, thema_id: thema, am: jetzt, art: "text_geaendert" });
    Object.assign(ziel, neu);
  }
  tag.status = status; tag.von = von; tag.bis = bis;
  tag.geaendert_am = jetzt;
  // nachgetragen : le jour DEVIENT saisi, plus de 7 jours après sa date (une fois pour toutes).
  const nach = tageZwischen(datum, heute) > NACHTRAG_TAGE && !warErfasst && istErfasst(tag);
  tag.nachgetragen = tag.nachgetragen || nach;
  if (alt) { tag.version += 1; s.tage[s.tage.indexOf(alt)] = tag; }
  else s.tage.push(tag);
  return tagJson(tag);
}

function teamLesen(s, von, bis) {
  zeitraum(von, bis);
  const wer = new Set([
    ...s.zuordnungen.filter((z) => !z.archiviert_am && ueberlappt(z, von, bis)).map((z) => z.profil_id),
    ...s.tage.filter((g) => g.datum >= von && g.datum <= bis).map((g) => g.profil_id),
  ]);
  const zaehle = (g, f) => g.eintraege.filter((e) => e[f] != null).length;
  return {
    standard: { ...s.einstellungen.standardzeit },
    personen: [...wer].sort(nachTyp).map((profil_id) => ({
      profil_id,
      email: email(profil_id),
      person: personJson(s, profil_id),
      funktionen: s.zuordnungen.filter((z) => z.profil_id === profil_id && !z.archiviert_am && ueberlappt(z, von, bis))
        .sort((a, b) => nachTyp(a.funktion_id, b.funktion_id))
        .map((z) => ({ funktion_id: z.funktion_id, art: z.art, gueltig_ab: z.gueltig_ab, gueltig_bis: z.gueltig_bis })),
      tage: s.tage.filter((g) => g.profil_id === profil_id && g.datum >= von && g.datum <= bis).sort((a, b) => nachTyp(a.datum, b.datum))
        .map((g) => ({ datum: g.datum, status: g.status, von: g.von, bis: g.bis, nachgetragen: g.nachgetragen,
          n_erledigt: zaehle(g, "erledigt"), n_geplant: zaehle(g, "geplant"), n_ziel: zaehle(g, "zielbezug") })),
    })),
  };
}

function stammJson(s, vertretung = false) {
  return {
    einstellungen: { standardzeit: { ...s.einstellungen.standardzeit } },
    funktionen: [...s.funktionen].sort((a, b) => a.position - b.position || nachTyp(a.id, b.id))
      .map((f) => ({ id: f.id, name: f.name, position: f.position, archiviert: !!f.archiviert_am, ...(vertretung ? { geteilt: f.geteilt === true } : {}) })),
    themen: [...s.themen].sort((a, b) => nachTyp(a.funktion_id, b.funktion_id) || a.position - b.position || nachTyp(a.gueltig_ab, b.gueltig_ab))
      .map((t) => ({ id: t.id, funktion_id: t.funktion_id, titel: t.titel, position: t.position, gueltig_ab: t.gueltig_ab, gueltig_bis: t.gueltig_bis, archiviert: !!t.archiviert_am })),
    zuordnungen: [...s.zuordnungen].sort((a, b) => nachTyp(a.funktion_id, b.funktion_id) || nachTyp(a.art, b.art) || nachTyp(a.gueltig_ab, b.gueltig_ab))
      .map((z) => ({ id: z.id, profil_id: z.profil_id, email: email(z.profil_id), funktion_id: z.funktion_id, art: z.art, gueltig_ab: z.gueltig_ab, gueltig_bis: z.gueltig_bis, archiviert: !!z.archiviert_am,
        ...(vertretung ? { rang: z.rang ?? null, korrekturen: kopie(z.korrekturen || []) } : {}) })),
    personen: [...s.personen].sort((a, b) => nachTyp(a.profil_id, b.profil_id)).map((p) => ({ profil_id: p.profil_id, std_von: p.std_von, std_bis: p.std_bis, farbe: p.farbe })),
    signale: [...s.signale].sort((a, b) => nachTyp(a.typ, b.typ)).map((x) => ({ typ: x.typ, funktion_id: x.funktion_id, thema_id: x.thema_id, aktiv: x.aktiv })),
  };
}

/** Une op du référentiel ; `nr` = son rang (1…), pour les messages « Änderung Nr. n ungültig … » du serveur. */
function opAnwenden(s, o, jetzt, nr, { vertretung = false } = {}) {
  if (!o || typeof o !== "object" || Array.isArray(o)) refus("Änderung ungültig", "22023");
  // une valeur mal formée (uuid, date…) ou hors des bornes des tables : le message générique du serveur
  const ungueltig = () => refus(`Änderung Nr. ${nr} ungültig — Kennung, Datum, Zahl oder Ja/Nein prüfen`, "22023");
  const archiv = (alt) => (o.archiviert === true ? alt || jetzt : null);
  const datum = (d) => (d == null || d === "" ? null : istDatum(String(d)) ? String(d) : ungueltig());
  const uuid = (v) => (v == null ? null : UUID_RE.test(String(v)) ? String(v).toLowerCase() : ungueltig());
  const funktionDa = (id) => s.funktionen.some((f) => f.id === id);
  const bueroKonto = (id) => DEMO_KONTEN.some((k) => k.profil_id === id);
  switch (o.art) {
    case "funktion": {
      const name = String(o.name == null ? "" : o.name).trim();
      if (!/^[a-z0-9_]{2,40}$/.test(String(o.id || "")) || name.length < 1 || name.length > 80) refus("Funktion: Kennung (a-z, 0-9, _) und Name nötig", "22023");
      const alt = s.funktionen.find((f) => f.id === o.id);
      const neu = { id: o.id, name, position: Number(o.position) || 0 };
      // D2 (clé tagesbericht:vertretung) : la case « geteilte Funktion » ; absente de l'op = inchangée. Clé AUS : ignorée.
      if (vertretung && o.geteilt != null) {
        if (typeof o.geteilt !== "boolean") ungueltig();
        neu.geteilt = o.geteilt;
      }
      if (!alt && neu.geteilt == null) neu.geteilt = false;
      if (alt) Object.assign(alt, neu, { archiviert_am: archiv(alt.archiviert_am) });
      else s.funktionen.push({ ...neu, archiviert_am: archiv(null) });
      return;
    }
    case "thema": {
      const titel = String(o.titel == null ? "" : o.titel).trim();
      const id = uuid(o.id), ab = datum(o.gueltig_ab), bis = datum(o.gueltig_bis);
      if (id == null || ab == null || titel.length < 1 || titel.length > 120 || !funktionDa(o.funktion_id)) refus("Aufgabe: Id, Funktion, Titel und gültig ab nötig", "22023");
      if (bis != null && bis < ab) ungueltig();   // check de la table
      const alt = s.themen.find((t) => t.id === id);
      const neu = { id, funktion_id: o.funktion_id, titel, position: Number(o.position) || 0, gueltig_ab: ab, gueltig_bis: bis };
      if (alt) Object.assign(alt, neu, { archiviert_am: archiv(alt.archiviert_am) });
      else s.themen.push({ ...neu, archiviert_am: archiv(null) });
      return;
    }
    case "zuordnung": {
      const id = uuid(o.id), ab = datum(o.gueltig_ab), bis = datum(o.gueltig_bis);
      if (id == null || ab == null || !["haupt", "vertretung"].includes(o.rolle) || !funktionDa(o.funktion_id)) refus("Zuordnung: Id, Funktion, Rolle (haupt/vertretung) und gültig ab nötig", "22023");
      const profil = uuid(o.profil_id);
      const alt = s.zuordnungen.find((z) => z.id === id);
      // T-7 : une affectation existante ne change JAMAIS de personne ni de fonction
      if (alt && (alt.profil_id !== profil || alt.funktion_id !== o.funktion_id)) refus(`Änderung Nr. ${nr} ungültig — eine Zuordnung wechselt nie Person oder Funktion (neue Zuordnung anlegen)`, "22023");
      const konto = DEMO_KONTEN.find((k) => k.profil_id === profil);
      if (!konto) refus(`Änderung Nr. ${nr} ungültig — Zuordnung: nur ein Büro-Konto`, "22023");
      // une personne partie (compte inactif) : l'affectation existante seulement close ou archivée — même rolle, même début
      const arch = o.archiviert === true;
      if (!konto.aktiv && !(alt && o.rolle === alt.art && ab === alt.gueltig_ab && (arch || (bis != null && !alt.archiviert_am)))) {
        refus(`Änderung Nr. ${nr} ungültig — Zuordnung: nur ein aktives Büro-Konto (eine bestehende wird nur beendet oder archiviert)`, "22023");
      }
      if (bis != null && bis < ab) ungueltig();   // check de la table
      const neu = { id, profil_id: profil, funktion_id: o.funktion_id, art: o.rolle, gueltig_ab: ab, gueltig_bis: bis };
      // D1 : le rang, seulement pour une vertretung (un haupt n'en a jamais, clé ou pas). Clé AUS : celui de la ligne,
      // tel quel (null pour une neuve). Clé AN : donné ; null explicite = sans rang ; absent = gardé.
      neu.rang = o.rolle === "vertretung" ? (alt ? alt.rang ?? null : null) : null;
      if (vertretung && "rang" in o && o.rang != null) {
        if (o.rolle !== "vertretung") refus(`Änderung Nr. ${nr} ungültig — Rang: nur für eine Vertretung`, "22023");
        if (!Number.isInteger(o.rang) || o.rang < 1 || o.rang > 20) refus(`Änderung Nr. ${nr} ungültig — Rang: ganze Zahl von 1 bis 20`, "22023");
        neu.rang = o.rang;
      } else if (vertretung && "rang" in o) neu.rang = null;
      // D0 (clé ou pas) : ce qui change sur une affectation existante garde son ancienne valeur — jamais d'uuid ni de texte
      if (alt) {
        const korr = [];
        const nachher = { art: neu.art, gueltig_ab: neu.gueltig_ab, gueltig_bis: neu.gueltig_bis, archiviert: o.archiviert === true, rang: neu.rang };
        const vorher = { art: alt.art, gueltig_ab: alt.gueltig_ab, gueltig_bis: alt.gueltig_bis, archiviert: !!alt.archiviert_am, rang: alt.rang ?? null };
        for (const feld of ["art", "gueltig_ab", "gueltig_bis", "archiviert", "rang"]) if (vorher[feld] !== nachher[feld]) korr.push({ feld, vorher: vorher[feld], am: jetzt });
        neu.korrekturen = [...(alt.korrekturen || []), ...korr];
      }
      if (alt) Object.assign(alt, neu, { archiviert_am: archiv(alt.archiviert_am) });
      else s.zuordnungen.push({ ...neu, korrekturen: [], archiviert_am: archiv(null) });
      return;
    }
    case "person": {
      if (!bueroKonto(o.profil_id)) refus("Person: nur ein Büro-Konto", "22023");
      const von = zeit(o.std_von, "Standard von"), bis = zeit(o.std_bis, "Standard bis");
      if ((von == null) !== (bis == null) || (bis != null && bis <= von)) refus("Person: Standardzeit von/bis ungültig", "22023");
      if (o.farbe != null && !/^[a-z_]{2,30}$/.test(String(o.farbe))) refus("Person: Farbe ungültig", "22023");
      const neu = { profil_id: o.profil_id, std_von: von, std_bis: bis, farbe: o.farbe == null ? null : String(o.farbe) };
      const alt = s.personen.find((p) => p.profil_id === o.profil_id);
      if (alt) Object.assign(alt, neu); else s.personen.push(neu);
      return;
    }
    case "signal":
      // relecture TB.2 : aucun écran de la Stufe A ne s'en sert ; refusée entièrement jusqu'à la Stufe C.
      refus(`Änderung Nr. ${nr} ungültig — Signale kommen erst mit Stufe C`, "22023");
      return;
    case "einstellung": {
      if (o.schluessel !== "standardzeit") refus("Einstellung unbekannt", "22023");
      const w = o.wert || {};
      const von = zeit(w.von, "Standard von"), bis = zeit(w.bis, "Standard bis");
      if (von == null || bis == null || bis <= von) refus("Standardzeit: von und bis nötig, bis nach von", "22023");
      s.einstellungen.standardzeit = { von, bis };
      return;
    }
    default:
      refus(`Änderung unbekannt: ${o.art == null || o.art === "" ? "—" : o.art}`, "22023");
  }
}

/**
 * Un magasin de démo neuf. Options (bancs) : `heute` (« YYYY-MM-DD » ou fonction qui le rend ;
 * défaut : le jour de Berlin), `ich` (le profil connecté), `leitung` (la démo ouvre la vue GF :
 * vrai par défaut ; faux = un compte bureau simple, l'équipe et le référentiel refusent 42501).
 * Chaque méthode rend la forme du serveur, ou `{ fehler, code }`. Tout ce qui sort est une copie.
 */
// ---- lot 5 · Erfassungsstand & Erinnerung (mêmes règles et messages que 20261124230000) ----
const STAND_MAX_TAGE = 62;
const STAND_NUR = "Keine Berechtigung — der Tagesbericht-Stand gehört zum Qualitätsmanagement und zur Leitung";
const aktivesKonto = (profil) => DEMO_KONTEN.find((k) => k.profil_id === profil && k.aktiv) || null;
/** Les affectations d'une personne qui rendent des jours dus (le serveur, N4 / TB.2) : non archivées ; sur une
 *  fonction ARCHIVÉE, closes au jour de Berlin de l'archivage — les jours d'avant restent dus, ceux d'après non. */
function dueZuordnungen(s, profil) {
  return s.zuordnungen.filter((z) => z.profil_id === profil && !z.archiviert_am).flatMap((z) => {
    const f = s.funktionen.find((x) => x.id === z.funktion_id);
    if (!f) return [];
    if (!f.archiviert_am) return [z];
    const ende = berlinTag(f.archiviert_am);
    const bis = z.gueltig_bis != null && z.gueltig_bis !== "" && z.gueltig_bis < ende ? z.gueltig_bis : ende;
    return bis < z.gueltig_ab ? [] : [{ ...z, gueltig_bis: bis }];
  });
}
/** Les jours dus d'une personne sur [von, min(bis, hier)] et ceux qui sont saisis (logic.js). */
function sollVon(s, profil, von, bis, heute) {
  const zuordnungen = dueZuordnungen(s, profil);
  const tage = s.tage.filter((g) => g.profil_id === profil && g.datum >= von && g.datum <= bis);
  const soll = sollTage(von, bis, { heute: berlinTagPlus(heute, -1), zuordnungen, tage });
  const offen = soll.filter((d) => !tagErfasst(tage.find((g) => g.datum === d)));
  return { soll, offen };
}
function standAuf(s, heute, von, bis) {
  if (!istDatum(von) || !istDatum(bis) || bis < von || tageZwischen(von, bis) > STAND_MAX_TAGE) refus("Zeitraum ungültig (höchstens 62 Tage)", "22023");
  const aktiv = (r) => !r.archiviert_am;
  const personen = DEMO_KONTEN.filter((k) => k.aktiv && dueZuordnungen(s, k.profil_id).some((z) => ueberlappt(z, von, bis)))
    .sort((a, b) => nachTyp(a.profil_id, b.profil_id))
    .map((k) => {
      const { soll, offen } = sollVon(s, k.profil_id, von, bis, heute);
      const erfasst = s.tage.filter((g) => g.profil_id === k.profil_id && g.datum <= heute && tagErfasst(g)).map((g) => g.datum).sort();
      const r = s.erinnerungen.filter((x) => x.an_profil === k.profil_id && aktiv(x));
      return {
        profil_id: k.profil_id, email: k.email, offen, erfasst: soll.length - offen.length, soll: soll.length,
        letzter_tag: erfasst.length ? erfasst[erfasst.length - 1] : null,
        letzte_erinnerung: r.length ? r.map((x) => x.gesendet_am).sort().at(-1) : null,
        heute_erinnert: r.some((x) => x.tag === heute),
      };
    });
  return { heute, von, bis, personen };
}
function erinnernAuf(s, ich, heute, profil, tage) {
  if (!profil || !Array.isArray(tage) || tage.length === 0 || tage.length > STAND_MAX_TAGE || tage.some((d) => d == null || !istDatum(d))) refus("Tage ungültig — 1 bis 62 Tage", "22023");
  const v = [...new Set(tage)].sort();
  if (tageZwischen(v[0], v[v.length - 1]) > 400) refus("Tage ungültig — 1 bis 62 Tage", "22023");
  if (profil === ich) refus("Keine Erinnerung an dich selbst", "22023");
  if (!aktivesKonto(profil)) refus("Person unbekannt oder kein aktives Büro-Konto", "22023");
  if (s.erinnerungen.some((x) => x.an_profil === profil && x.tag === heute && !x.archiviert_am)) refus("Heute schon erinnert", "22023");
  const { offen } = sollVon(s, profil, v[0], v[v.length - 1], heute);
  if (v.some((d) => !offen.includes(d))) refus("Diese Tage sind nicht offen — bitte neu laden", "22023");
  const id = eid(s.erinnerungen.length + 1);
  s.erinnerungen.push({ id, an_profil: profil, von_profil: ich, tage: v, tag: heute, gesendet_am: new Date().toISOString(), kanal: "ausstehend", archiviert_am: null });
  return { id, text: erinnerungText(v) };
}
function kanalAuf(s, ich, id, kanal) {
  if (kanal !== "team" && kanal !== "fehlgeschlagen") refus("Kanal ungültig (team oder fehlgeschlagen)", "22023");
  const r = s.erinnerungen.find((x) => x.id === id);
  if (!r) refus("Erinnerung unbekannt", "22023");
  if (r.von_profil !== ich) refus("Keine Berechtigung — nur der Absender vermerkt den Kanal", "42501");
  if (r.kanal === kanal) return { id: r.id, kanal: r.kanal };
  if (r.kanal !== "ausstehend") refus("Kanal schon vermerkt", "22023");
  r.kanal = kanal;
  if (kanal === "fehlgeschlagen") r.archiviert_am = new Date().toISOString();
  return { id: r.id, kanal };
}

// ---- A+2 · Datenschutz (mêmes règles et messages que 20261125100000) ----
const DATENSCHUTZ_AUS = "Datenschutz-Funktionen sind ausgeschaltet";
/** = tagesbericht_hinweis_fassung() du serveur = HINWEIS_FASSUNG de konstanten.js. */
const DEMO_HINWEIS_FASSUNG = HINWEIS_FASSUNG;
function hinweisAuf(s, ich) {
  const p = s.personen.find((x) => x.profil_id === ich);
  return { aktuell: DEMO_HINWEIS_FASSUNG, fassung: p ? p.hinweis_fassung ?? null : null, am: p ? p.hinweis_am ?? null : null };
}
function bestaetigenAuf(s, ich, fassung) {
  if (fassung !== DEMO_HINWEIS_FASSUNG) refus("Veraltete Fassung des Datenschutzhinweises — bitte neu laden", "22023");
  let p = s.personen.find((x) => x.profil_id === ich);
  const jetzt = new Date().toISOString();
  // une ligne absente est créée sans toucher std_*, farbe ; rejeu = la première date
  if (!p) { p = { profil_id: ich, std_von: null, std_bis: null, farbe: null, geaendert_am: jetzt, hinweis_fassung: null, hinweis_am: null }; s.personen.push(p); }
  if (p.hinweis_fassung !== fassung) p.hinweis_am = jetzt;
  p.hinweis_fassung = fassung;
  return hinweisAuf(s, ich);
}
function auskunftAuf(s, ich, heute, jahr) {
  if (jahr != null && (!Number.isInteger(jahr) || jahr < 2000 || jahr > Number(heute.slice(0, 4)))) refus("Jahr ungültig", "22023");
  const meine = s.tage.filter((g) => g.profil_id === ich);
  if (jahr == null) {
    const p = s.personen.find((x) => x.profil_id === ich);
    const funktion = (id) => (s.funktionen.find((f) => f.id === id) || { name: null }).name;
    const jahre = new Map();
    for (const g of meine) { const j = Number(g.datum.slice(0, 4)); jahre.set(j, (jahre.get(j) || 0) + 1); }
    return {
      person: p ? { profil_id: p.profil_id, std_von: p.std_von, std_bis: p.std_bis, farbe: p.farbe, geaendert_am: p.geaendert_am ?? null,
        hinweis_fassung: p.hinweis_fassung ?? null, hinweis_am: p.hinweis_am ?? null } : null,
      zuordnungen: s.zuordnungen.filter((z) => z.profil_id === ich)
        .sort((a, b) => nachTyp(a.gueltig_ab, b.gueltig_ab) || nachTyp(a.funktion_id, b.funktion_id))
        .map((z) => ({ funktion_id: z.funktion_id, funktion: funktion(z.funktion_id), art: z.art, gueltig_ab: z.gueltig_ab, gueltig_bis: z.gueltig_bis, archiviert: !!z.archiviert_am })),
      jahre: [...jahre.entries()].sort((a, b) => a[0] - b[0]).map(([j, n]) => ({ jahr: j, tage: n })),
      // jamais von_profil (qui a rappelé)
      erinnerungen: s.erinnerungen.filter((e) => e.an_profil === ich).sort((a, b) => nachTyp(a.gesendet_am, b.gesendet_am))
        .map((e) => ({ tag: e.tag, tage: [...e.tage], gesendet_am: e.gesendet_am, kanal: e.kanal, archiviert: !!e.archiviert_am })),
    };
  }
  const tage = meine.filter((g) => Number(g.datum.slice(0, 4)) === jahr).sort((a, b) => nachTyp(a.datum, b.datum));
  const zitiert = new Set(tage.flatMap((g) => g.eintraege.map((e) => e.thema_id)));
  return {
    jahr,
    tage: tage.map((g) => ({ ...tagJson(g), korrekturen: kopie(g.korrekturen || []), erstellt_am: g.erstellt_am || g.geaendert_am, archiviert: !!g.archiviert_am })),
    themen: s.themen.filter((t) => zitiert.has(t.id)).sort((a, b) => nachTyp(a.funktion_id, b.funktion_id) || a.position - b.position || nachTyp(a.id, b.id))
      .map((t) => ({ id: t.id, funktion_id: t.funktion_id, titel: t.titel })),
  };
}
function schwaerzenAuf(s, ich, leitung, { p_profil = null, p_datum, p_thema_id = null, p_feld, p_version } = {}) {
  // l'ordre des refus est celui de tagesbericht_text_schwaerzen
  const wer = p_profil || ich;
  if (wer !== ich && !leitung) refus("Keine Berechtigung — nur den eigenen Tagesbericht", "42501");
  if (p_feld == null || !["erledigt", "geplant", "zielbezug", "verlauf"].includes(p_feld) || (p_feld === "verlauf") !== (p_thema_id == null)) refus("Schwärzen: Feld ungültig", "22023");
  const g = s.tage.find((x) => x.profil_id === wer && x.datum === p_datum && !x.archiviert_am);
  if (!g) refus("Kein Eintrag an diesem Tag", "22023");
  if (p_version == null || Number(p_version) !== g.version) refus(KONFLIKT, "40001");
  const k = g.korrekturen || (g.korrekturen = []);
  if (p_feld === "verlauf") {
    if (!k.some((e) => e && Object.prototype.hasOwnProperty.call(e, "vorher") && e.vorher != null)) refus("Nichts zu schwärzen", "22023");
    g.korrekturen = k.map((e) => (e && Object.prototype.hasOwnProperty.call(e, "vorher") ? { ...e, vorher: null } : e));
  } else {
    const e = g.eintraege.find((x) => x.thema_id === p_thema_id && x[p_feld] != null);
    if (!e) refus("Nichts zu schwärzen", "22023");
    e[p_feld] = null;
  }
  const jetzt = new Date().toISOString();
  g.version += 1;
  g.geaendert_am = jetzt;
  g.korrekturen.push({ art: "geschwaerzt", feld: p_feld, thema_id: p_thema_id, am: jetzt, durch: wer === ich ? "selbst" : "leitung" });   // un rôle, jamais un uuid
  return tagJson(g);
}

// ---- D2 · Vertretung (ALIGNÉ sur D1 20261125200000 ; la règle du porteur : traegerAm.js) ----
const VERTRETUNG_AUS = "Vertretungs-Funktionen sind ausgeschaltet";
const VERTRETUNG_MAX_TAGE = 62;
/** Le refus « version dépassée » de D1 : PT409 (jamais le code de sérialisation) ; la porte le rend KONFLIKT_CODE, comme fehlerAus. */
const VERSION_CODE = "PT409";
const inaktiveProfile = () => DEMO_KONTEN.filter((k) => !k.aktiv).map((k) => k.profil_id);
const bueroKontoVon = (profil) => DEMO_KONTEN.find((k) => k.profil_id === profil) || null;
const aktivAbsage = (k) => !k.archiviert_am;
/** Le monde de traegerAm, lu sur l'état du magasin (absages archivées ignorées par traegerAm). */
const weltVon = (s) => ({ zuordnungen: s.zuordnungen, fenster: s.fenster, tage: s.tage, kannNicht: s.kannNicht, funktionen: s.funktionen, inaktiv: inaktiveProfile() });
function vertretungZeitraum(von, bis) {
  if (!istDatum(von) || !istDatum(bis) || bis < von || tageZwischen(von, bis) > VERTRETUNG_MAX_TAGE) refus("Zeitraum ungültig (höchstens 62 Tage)", "22023");
}
/** Une fenêtre comme la rend tagesbericht_fenster_json (+ quelle pour le plan de la leitung seulement). */
const fensterJson = (f, { mitQuelle = false } = {}) => ({
  id: f.id, profil_id: f.profil_id, von: f.von, bis: f.bis, version: f.version, archiviert: !!f.archiviert_am, rueckwirkend: f.rueckwirkend === true,
  ...(mitQuelle ? { quelle: f.quelle } : {}),
});
const funktionArchiviert = (s, id) => { const f = s.funktionen.find((x) => x.id === id); return !f || !!f.archiviert_am; };
/** tagesbericht_zu_vertreten : les jours où `wer` EST le porteur par remplacement, bornés à [heute − 7 ; heute + 90]
 *  ∩ [von ; bis] ; jamais une fonction archivée ; tri jour, fonction. */
function zuVertretenAuf(s, wer, heute, von, bis) {
  const a = von > berlinTagPlus(heute, -7) ? von : berlinTagPlus(heute, -7);
  const b = bis < berlinTagPlus(heute, 90) ? bis : berlinTagPlus(heute, 90);
  if (a > b) return [];
  return zuVertretenZeitraum(wer, a, b, weltVon(s)).filter((x) => !funktionArchiviert(s, x.funktion_id))
    .sort((x, y) => nachTyp(x.datum, y.datum) || nachTyp(x.funktion_id, y.funktion_id));
}
/** Après les ops du référentiel (copie `neu`), sous la clé : rangs uniques, deux haupt seulement si partagée. */
function vertretungStammPruefen(alt, neu, ops) {
  const inaktiv = inaktiveProfile();
  ops.forEach((o, i) => {
    const nein = (r) => refus(`Änderung Nr. ${i + 1} ungültig — ${r.fehler}`, r.code);
    if (o && o.art === "zuordnung") {
      const z = neu.zuordnungen.find((x) => x.id === String(o.id).toLowerCase());
      const vorher = alt.zuordnungen.find((x) => x.id === (z && z.id)) || null;
      const r = z && zuordnungPruefen(z, { zuordnungen: neu.zuordnungen, funktionen: neu.funktionen, inaktiv, alt: vorher });
      if (r) nein(r);
    }
    if (o && o.art === "funktion" && o.geteilt === false) {
      const r = geteiltPruefen(o.id, false, { zuordnungen: neu.zuordnungen, inaktiv });
      if (r) nein(r);
    }
  });
}
function vertretungLesenAuf(s, ich, heute, von, bis) {
  vertretungZeitraum(von, bis);
  const meineHaupt = new Set(s.zuordnungen.filter((z) => z.profil_id === ich && z.art === "haupt" && !z.archiviert_am && ueberlappt(z, von, bis)
    && !funktionArchiviert(s, z.funktion_id)).map((z) => z.funktion_id));
  return {
    von, bis,
    fenster: s.fenster.filter((f) => f.profil_id === ich && !f.archiviert_am && f.von <= bis && (f.bis == null || f.bis >= von))
      .sort((x, y) => nachTyp(x.von, y.von) || nachTyp(x.id, y.id)).map((f) => fensterJson(f)),
    zu_vertreten: zuVertretenAuf(s, ich, heute, von, bis),
    kann_nicht: s.kannNicht.filter((k) => aktivAbsage(k) && k.profil_id === ich && k.datum >= von && k.datum <= bis)
      .sort((x, y) => nachTyp(x.datum, y.datum) || nachTyp(x.funktion_id, y.funktion_id)).map((k) => ({ funktion_id: k.funktion_id, datum: k.datum })),
    vertreter: s.zuordnungen.filter((z) => meineHaupt.has(z.funktion_id) && z.art === "vertretung" && z.profil_id !== ich && !z.archiviert_am && ueberlappt(z, von, bis))
      .sort((x, y) => nachTyp(x.funktion_id, y.funktion_id) || (x.rang ?? 99) - (y.rang ?? 99) || nachTyp(x.profil_id, y.profil_id) || nachTyp(x.gueltig_ab, y.gueltig_ab))
      .map((z) => ({ funktion_id: z.funktion_id, profil_id: z.profil_id, rang: z.rang ?? null })),
  };
}
function planAuf(s, von, bis) {
  vertretungZeitraum(von, bis);
  const welt = weltVon(s);
  const sichtbar = (f) => !f.archiviert_am || berlinTag(f.archiviert_am) >= von;
  const funktionen = s.funktionen.filter(sichtbar).sort((a, b) => a.position - b.position || nachTyp(a.id, b.id));
  const sichtbarId = new Set(funktionen.map((f) => f.id));
  const tage = [];
  for (const datum of tageVonBis(von, bis)) {
    for (const f of funktionen) {
      const r = traegerAm(f.id, datum, welt);
      if (r && r.inKraft) tage.push({ funktion_id: f.id, datum, traeger: r.traeger, art: r.art, rang: r.rang, werktag: r.werktag, konflikt: r.konflikt });
    }
  }
  return {
    von, bis,
    funktionen: funktionen.map((f) => ({ id: f.id, name: f.name, position: f.position, geteilt: f.geteilt === true })),
    tage,
    fenster: s.fenster.filter((f) => !f.archiviert_am && f.von <= bis && (f.bis == null || f.bis >= von))
      .sort((x, y) => nachTyp(x.von, y.von) || nachTyp(x.profil_id, y.profil_id) || nachTyp(x.id, y.id)).map((f) => fensterJson(f, { mitQuelle: true })),
    raenge: s.zuordnungen.filter((z) => z.art === "vertretung" && !z.archiviert_am && sichtbarId.has(z.funktion_id) && ueberlappt(z, von, bis))
      .sort((x, y) => nachTyp(x.funktion_id, y.funktion_id) || (x.rang ?? 99) - (y.rang ?? 99) || nachTyp(x.profil_id, y.profil_id) || nachTyp(x.gueltig_ab, y.gueltig_ab))
      .map((z) => ({ zuordnung_id: z.id, funktion_id: z.funktion_id, profil_id: z.profil_id, rang: z.rang ?? null, gueltig_ab: z.gueltig_ab, gueltig_bis: z.gueltig_bis })),
    kann_nicht: s.kannNicht.filter((k) => aktivAbsage(k) && k.datum >= von && k.datum <= bis)
      .sort((x, y) => nachTyp(x.datum, y.datum) || nachTyp(x.funktion_id, y.funktion_id) || nachTyp(x.profil_id, y.profil_id))
      .map((k) => ({ funktion_id: k.funktion_id, datum: k.datum, profil_id: k.profil_id })),
  };
}
function fensterSchreibenAuf(s, ich, leitung, heute, { fenster, version = null } = {}) {
  // l'ordre des refus de tagesbericht_fenster_schreiben (D1), pas à pas
  const keine = () => refus("Eingabe ungültig — keine Abwesenheit", "22023");
  if (!fenster || typeof fenster !== "object" || Array.isArray(fenster)) keine();
  if (fenster.id != null && fenster.id !== "" && !UUID_RE.test(String(fenster.id))) keine();
  if (fenster.profil_id != null && fenster.profil_id !== "" && !UUID_RE.test(String(fenster.profil_id))) keine();
  if (fenster.archiviert != null && typeof fenster.archiviert !== "boolean") keine();
  const wer = fenster.profil_id ? String(fenster.profil_id).toLowerCase() : ich;
  const archiv = fenster.archiviert === true;
  if (wer !== ich && !leitung) refus("Keine Berechtigung — nur die eigene Abwesenheit", "42501");
  const id = fenster.id ? String(fenster.id).toLowerCase() : null;
  const alt = id ? s.fenster.find((f) => f.id === id) || null : null;
  if (alt && alt.profil_id !== wer) {
    if (!leitung && alt.profil_id !== ich) refus("Keine Berechtigung — nur die eigene Abwesenheit", "42501");
    refus("Eingabe ungültig — eine Abwesenheit wechselt nie die Person", "22023");
  }
  if (alt && alt.archiviert_am) {
    if (archiv) return fensterJson(alt);   // archiver à nouveau = rejeu
    refus("Abwesenheit ist archiviert", "22023");
  }
  if (!alt && archiv) keine();
  const von = archiv ? null : (fenster.von == null || fenster.von === "" ? null : String(fenster.von));
  const bis = archiv ? null : (fenster.bis == null || fenster.bis === "" ? null : String(fenster.bis));
  if (!archiv) {
    if (bis != null && !istDatum(bis)) refus("Abwesenheit: von und bis als Datum (bis leer = bis auf Weiteres)", "22023");
    const f = fensterPruefen({ id, profil_id: wer, von, bis }, { andere: s.fenster.filter((x) => x.profil_id === wer && !x.archiviert_am), heute });
    if (f) refus(f.fehler, f.code);
  }
  const konto = bueroKontoVon(wer);
  if (!konto || (!alt && !konto.aktiv)) refus("Person unbekannt oder kein aktives Büro-Konto", "22023");
  // rejeu identique : rien ne bouge, la fenêtre est rendue telle quelle (quelle que soit la version)
  if (alt && !archiv && alt.von === von && alt.bis === bis) return fensterJson(alt);
  const v = version == null ? null : Number(version);
  if (!alt ? (v || 0) !== 0 : v !== alt.version) refus(KONFLIKT, VERSION_CODE);
  const rueck = fensterRueckwirkend(alt, archiv ? { archiviert: true } : { von, bis }, heute);
  const jetzt = new Date().toISOString();
  const durch = wer === ich ? "selbst" : "leitung";   // un rôle, jamais un uuid
  if (alt) {
    const korr = archiv ? [{ feld: "archiviert", vorher: false, am: jetzt, durch }]
      : [...(alt.von !== von ? [{ feld: "von", vorher: alt.von, am: jetzt, durch }] : []), ...(alt.bis !== bis ? [{ feld: "bis", vorher: alt.bis, am: jetzt, durch }] : [])];
    Object.assign(alt, archiv ? { archiviert_am: jetzt } : { von, bis },
      { version: alt.version + 1, rueckwirkend: alt.rueckwirkend === true || rueck, korrekturen: [...(alt.korrekturen || []), ...korr] });
    return fensterJson(alt);
  }
  const zeile = { id: id || fid(s.fenster.length + 1), profil_id: wer, von, bis, quelle: durch, version: 1, rueckwirkend: rueck,
    korrekturen: [], erstellt_am: jetzt, archiviert_am: null };
  s.fenster.push(zeile);
  return fensterJson(zeile);
}
function kannNichtAuf(s, ich, heute, { funktion_id, datum, zurueck = false } = {}) {
  // l'ordre de tagesbericht_kann_nicht (D1) : date → fonction (inconnue ou archivée) → retrait | rejeu → appelé ?
  if (!istDatum(datum) || datum < heute || datum > berlinTagPlus(heute, VORAUS_TAGE)) refus("Datum ungültig — heute oder später (höchstens 90 Tage im Voraus)", "22023");
  if (funktion_id == null || !s.funktionen.some((f) => f.id === funktion_id && !f.archiviert_am)) refus("Funktion unbekannt", "22023");
  const offen = (k) => aktivAbsage(k) && k.profil_id === ich && k.funktion_id === funktion_id && k.datum === datum;
  if (zurueck === true) {
    if (!s.zuordnungen.some((z) => z.profil_id === ich && z.funktion_id === funktion_id && z.art === "vertretung" && !z.archiviert_am && gilt(z, datum))) {
      refus("Keine Berechtigung — du vertrittst diese Funktion an diesem Tag nicht", "42501");
    }
    // retirer = ARCHIVER, jamais effacer (sans absage : sans effet)
    const jetzt = new Date().toISOString();
    for (const k of s.kannNicht) if (offen(k)) k.archiviert_am = jetzt;
    return { funktion_id, datum, kann_nicht: false };
  }
  if (!s.kannNicht.some(offen)) {
    const r = traegerAm(funktion_id, datum, weltVon(s));
    if (!r || r.art !== "vertretung" || r.traeger !== ich) refus("Keine Berechtigung — du vertrittst diese Funktion an diesem Tag nicht", "42501");
    s.kannNicht.push({ funktion_id, datum, profil_id: ich, am: new Date().toISOString(), archiviert_am: null });
  }
  return { funktion_id, datum, kann_nicht: true };
}
/** La carte de la maison (lib/schalterKarte.js), comme le serveur : clé du module ET tagesbericht:vertretung. */
function vertretungKarteAn() {
  try { return schalterAn("tagesbericht:modul") === true && schalterAn("tagesbericht:vertretung") === true; } catch { return false; }
}

export function demoSpeicherErstellen({ heute = heuteIso, ich = DEMO_ICH, leitung = true, qm = false, datenschutz = true, vertretung = vertretungKarteAn, vorrat = true } = {}) {
  const heuteJetzt = () => (typeof heute === "function" ? heute() : heute);
  let s = anfang(heuteJetzt());
  const tor = (fn) => { try { return kopie(fn()); } catch (e) { if (e instanceof Refus) return fehler(e.message, e.code); throw e; } };
  const nurLeitung = () => { if (!leitung) refus("Keine Berechtigung", "42501"); };
  const nurStand = () => { if (!leitung && !qm) refus(STAND_NUR, "42501"); };
  const nurDatenschutz = () => { if (!datenschutz) refus(DATENSCHUTZ_AUS, "42501"); };
  // la clé, relue à chaque appel (comme tagesbericht_vertretung_an) : un booléen, ou une fonction
  const vertretungAn = () => { try { return (typeof vertretung === "function" ? vertretung() : vertretung) === true; } catch { return false; } };
  const nurVertretung = () => { if (!vertretungAn()) refus(VERTRETUNG_AUS, "42501"); };
  const nurVorrat = () => { if (!vorrat) refus("Wochenvorrat ist ausgeschaltet", "42501"); };   // C1 : clé tagesbericht:vorrat
  return Object.freeze({
    ich,
    lesen: ({ profil = null, von, bis } = {}) => tor(() => {
      const wer = profil || ich;
      if (wer !== ich && !leitung) refus("Keine Berechtigung — nur den eigenen Tagesbericht", "42501");
      return berichtLesen(s, wer, von, bis, heuteJetzt(), vertretungAn());
    }),
    tagSchreiben: ({ datum, tag, version = null } = {}) => tor(() => tagSchreibenAuf(s, ich, heuteJetzt(), datum, tag, version)),
    team: ({ von, bis } = {}) => tor(() => { nurLeitung(); return teamLesen(s, von, bis); }),
    stammLesen: () => tor(() => { nurLeitung(); return stammJson(s, vertretungAn()); }),
    /** Tout ou rien : les opérations s'appliquent sur une copie, qui ne remplace le magasin qu'à la fin. */
    stammSchreiben: (ops) => tor(() => {
      nurLeitung();
      if (!Array.isArray(ops) || ops.length === 0 || ops.length > 500) refus("Eingabe ungültig — 1 bis 500 Änderungen", "22023");
      const neu = kopie(s);
      const jetzt = new Date().toISOString();
      const an = vertretungAn();
      ops.forEach((o, i) => opAnwenden(neu, o, jetzt, i + 1, { vertretung: an }));
      if (an) vertretungStammPruefen(s, neu, ops);
      s = neu;
      return { angewendet: ops.length };
    }),
    /** Lot 5 · le stand de saisie (QM ou leitung). */
    standLesen: ({ von, bis } = {}) => tor(() => { nurStand(); return standAuf(s, heuteJetzt(), von, bis); }),
    /** Lot 5 · un rappel : la ligne (kanal « ausstehend ») et le message. */
    erinnern: ({ profil, tage } = {}) => tor(() => { nurStand(); return erinnernAuf(s, ich, heuteJetzt(), profil, tage); }),
    /** Lot 5 · le canal réellement utilisé (l'expéditeur seul). */
    erinnerungKanal: ({ id, kanal } = {}) => tor(() => { nurStand(); return kanalAuf(s, ich, id, kanal); }),
    /** Lot 5 · le canal Team SIMULÉ : le message est rangé dans `teamPost`, rien ne part. Même id = un seul message. */
    teamSenden: ({ id, an, text } = {}) => {
      const schon = s.teamPost.find((m) => m.id === id);
      if (schon) return { nachricht: kopie(schon), wiederholung: true };
      const m = { id, an: an ? { id: an.id, email: an.email || null } : null, text, ts: new Date().toISOString() };
      s.teamPost.push(m);
      return { nachricht: kopie(m) };
    },
    /** A+2 · le Datenschutzhinweis de soi (clé tagesbericht:datenschutz : `datenschutz`). */
    hinweisLesen: () => tor(() => { nurDatenschutz(); return hinweisAuf(s, ich); }),
    hinweisBestaetigen: (fassung) => tor(() => { nurDatenschutz(); return bestaetigenAuf(s, ich, fassung); }),
    /** A+2 · l'Auskunft de SOI (aucun profil en paramètre). */
    auskunft: (jahr = null) => tor(() => { nurDatenschutz(); return auskunftAuf(s, ich, heuteJetzt(), jahr); }),
    /** A+2 · Schwärzen : soi, ou un autre profil pour la leitung seule. */
    schwaerzen: (args = {}) => tor(() => { nurDatenschutz(); return schwaerzenAuf(s, ich, leitung, args); }),
    /** D2 · ma Vertretung (soi) : jours « zu vertreten », mes fenêtres, mes « Kann nicht », qui remplace mes fonctions. */
    vertretungLesen: ({ von, bis } = {}) => tor(() => { nurVertretung(); return vertretungLesenAuf(s, ich, heuteJetzt(), von, bis); }),
    /** D2 · le Vertretungsplan (leitung). */
    vertretungsplan: ({ von, bis } = {}) => tor(() => { nurVertretung(); nurLeitung(); return planAuf(s, von, bis); }),
    /** D2 · une fenêtre d'absence (soi ; la leitung pour quiconque), sans motif, future permise. */
    fensterSchreiben: (args = {}) => tor(() => { nurVertretung(); return fensterSchreibenAuf(s, ich, leitung, heuteJetzt(), args); }),
    /** D2 · « Kann nicht vertreten » (le remplaçant appelé, sans motif). */
    kannNicht: (args = {}) => tor(() => { nurVertretung(); return kannNichtAuf(s, ich, heuteJetzt(), args); }),
    /** C1 · la réserve de la KW en cours de SOI (tagesbericht_vorrat_lesen ; vorratDemo.js, démo seulement). */
    vorratLesen: () => tor(() => { nurVorrat(); return demoVorratAuf(s, ich, heuteJetzt()); }),
    /** Bancs : l'état brut (copie). */
    _stand: () => kopie(s),
  });
}

let speicher = null;
/** Le magasin de démo de l'onglet (créé au premier appel). */
export function demoTagesbericht() {
  if (!speicher) speicher = demoSpeicherErstellen();
  return speicher;
}
/** Bancs, et sortie du mode démo : repartir du magasin d'origine (et sans panne simulée). */
export function _demoZuruecksetzen() { speicher = null; stoerung = null; }

// ---- les pannes simulées (captures des états d'erreur, en démo seulement) ----
/** « 42501 » : tout refuse (pas le droit) ; « 40001 » : chaque écriture d'un jour arrive en retard
 *  (« Ein anderes Gerät war schneller ») ; « offline » : aucune réponse (hors ligne). */
export const DEMO_STOERUNGEN = Object.freeze(["42501", "40001", "offline"]);
/** Le paramètre d'adresse qui pose une panne sans code : `?demo=…&tb_fehler=40001`. */
export const DEMO_STOERUNG_PARAM = "tb_fehler";
let stoerung = null;
/** Poser (ou retirer, avec null) une panne simulée. */
export function demoStoerungSetzen(art) { stoerung = DEMO_STOERUNGEN.includes(art) ? art : null; }
/** La panne simulée en vigueur : celle posée par code, sinon celle de l'adresse, sinon null. */
export function demoStoerung() {
  if (stoerung) return stoerung;
  try {
    if (typeof location === "undefined" || !location || !location.search) return null;
    const v = new URLSearchParams(location.search).get(DEMO_STOERUNG_PARAM);
    return DEMO_STOERUNGEN.includes(v) ? v : null;
  } catch { return null; }
}
