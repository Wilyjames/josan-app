// ============================================================
//  TAGESBERICHT · C1-b — LA RÉSERVE DE LA KW (« Wochenvorrat »), LOGIQUE PURE.
//  Concept v7 §4 « C » ; axe T2 §2.2 (règles), §2.3 (dédoublonnage), §2.5 (refus). Clé tagesbericht:vorrat.
//  Aucun import React, aucune I/O : des données entrent, une réserve sort. Le banc : __tests__/vorrat.test.js.
//
//  ENTRÉES (toutes déjà en mémoire, aucune requête de plus) :
//   · vorrat  = la réponse de tagesbericht_vorrat_lesen() (C1-a) : { von, bis, heute, traeger:[{funktion_id,
//               datum, art, rang}], signale:[{typ, funktion_id, thema_id, standard}] } — QUI porte QUOI (D1,
//               tagesbericht_traeger_am) et la correspondance signal → fonction → tâche (la GF, sinon VORRAT_STANDARD) ;
//   · bericht = le Bericht de la personne (tagesbericht_lesen) : noms des fonctions, tâches et leurs dates ;
//   · file    = entscheidungenFuer(profil principal, menueWelt) — LA file des décisions de la maison
//               (src/lib/entscheidungen.js), telle que la coque la bâtit déjà ; la réserve n'en refait aucun calcul
//               et n'y ajoute aucun droit (un fait hors de la file du profil n'existe pas ici) ;
//   · todos   = les tâches de la Koordination (pour « Aufgabe läuft ») ; null = pas lu.
//  RÈGLES :
//   · KW EN COURS SEULEMENT (C1, décision TB.2) : la KW affichée doit être celle d'aujourd'hui ; et, si la coque
//     la donne, la semaine ouverte du Wochenplan aussi (les sources du plan décrivent la semaine OUVERTE).
//   · Dédoublonnage, dans cet ordre, JAMAIS par le texte : (1) par id du fait (`<regel>:<clé>`) ; (2) par tâche
//     (funktion_id, thema_id) : plusieurs règles sur la même tâche = UNE proposition qui liste ses faits ;
//     (3) contre les Aufgaben : `aufgabeZurEntscheidung(todos, id)` (refTabelle « entscheidungen », refId = id du
//     fait) → la ligne dit « Aufgabe läuft » et n'offre plus « Als Aufgabe ». (4) Vorschläge de la TodoEcke : NON
//     en C1 — leurs clés (vorschlagKey) ne portent pas l'id du fait ; les apparier serait deviner par famille ou par
//     texte (T2 §2.3-4 : « les deux surfaces ne se taisent pas l'une l'autre en C1 » ; retrait éventuel = C4).
//   · Paie : un code de VORRAT_LOHN_REGELN ou qui contient un de VORRAT_LOHN_WORTTEILE n'entre jamais (jumelles
//     exactes des constantes SQL de 20261125210000 ; le banc les compare au caractère près).
//   · Un fait « nicht gemessen » reste un inconnu, jamais un zéro ; il ne compte pas dans `anzahl`.
//   · Rien ne s'écrit : `geplantZeile` rend une LIGNE de texte que l'écran propose ; Erledigt n'est jamais touché.
// ============================================================
import { kwVon } from "./logic.js";
import { aufgabeZurEntscheidung as aufgabeGestern } from "../../lib/entscheidungen.js"; import { einmalAufgabeZu } from "../../lib/zwilling/signalEinmal.js"; import { schalterAn as einmalKarteAn } from "../../lib/schalterKarte.js"; const aufgabeZurEntscheidung = einmalAufgabeZu(aufgabeGestern, einmalKarteAn);   // lot T3-bis (M40-T3B, 04.12) : sous netz:signal_einmal_kanaele_1204, la règle (3) reconnaît aussi l'Aufgabe de la TodoEcke qui dit le MÊME fait (id commun, objet identifiant seulement : décision M10 n° 76) ; AUS = la fonction d'hier, même réponse — même ligne, aucune ligne décalée

/** LISTE FERMÉE (P3) — les codes de règle de la paie (src/lib/entscheidungen.js). Jumelle de
 *  public.tagesbericht_vorrat_lohn_regeln() (20261125210000). Même ordre, mêmes caractères. */
export const VORRAT_LOHN_REGELN = Object.freeze([
  "abwesenheit_offen",          // Urlaub / Krank / AU d'un Mitarbeiter sur une Schicht (ziel « abwesenheiten »)
  "lohn_abrechnung_ungesehen",  // écart du décompte du Lohn-Manager (ziel « durchfuehrung », Zeiterfassung)
  "lohn_ist_abweichung",        // heures réelles vs plan non décomptées (ziel « lohnmonat », Zeitbefund)
  "monat_nicht_abschliessbar",  // clôture du mois de paie (ziel « lohnmonat »)
]);
/** Les fragments qui excluent aussi tout code À VENIR. Jumelle de public.tagesbericht_vorrat_lohn_wortteile().
 *  Un fragment s'applique à « _<code>_ » (ainsi « _au_ » ne vise que le mot entier « au »). */
export const VORRAT_LOHN_WORTTEILE = Object.freeze([
  "lohn", "urlaub", "abwesenheit", "krank", "arbeitsunfaehig", "_au_", "vorschuss", "zeitbefund",
  "zeitmeldung", "stundenzettel",
  "zeit_",           // r3 (R2) : le préfixe de T2 §4.1-2 (« zeit_… »), et tout mot qui finit par « zeit »
  "zeiterfassung",   // r3 (R2)
  "abzug",           // r3 (R2) : Fuhrpark-Abzug (retenue sur la paie)
]);

/** LA TABLE signal → fonction → tâche, VALIDÉE (bus ayfw ; T2 §4.3), puis RE-VALIDÉE sur les fonctions RÉELLES du Stamm
 *  (M8, 26.11, travail/M8/signale/mapping-signale.json, 38 règles : les 27 de T2 §4.3 puis les 11 des fiches C2, même
 *  ordre ; GO indépendant). LISTE FERMÉE. Jumelle de public.tagesbericht_vorrat_standard() (20261126250000) — même
 *  ordre, mêmes caractères (banc). Le serveur l'applique pour un typ que la GF n'a pas posé dans tagesbericht_signale
 *  (une ligne de la GF l'emporte, même éteinte) ; la fonction vaut si une fonction non archivée porte cet id, la tâche
 *  si une tâche non archivée de la fonction porte exactement ce titre ; `aufgabe` null = sans tâche, VOULU (« Ohne feste
 *  Aufgabe »). Aucune règle de paie (banc), aucun nom de personne, aucun uuid. Sous la clé seulement. */
export const VORRAT_STANDARD = Object.freeze([
  ["schicht_problem", "einsatzleitung", "Baustelle verfolgen"],
  ["schicht_unbestaetigt", "einsatzleitung", "Wochenplan senden und Bestätigungen nachhalten"],
  ["einweisung_fehlt", "einsatzleitung", null],
  ["fahrt_nach_planaenderung", "einsatzleitung", "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen"],
  ["unterkunft_fehlt", "rechnung_unterkunft", "Unterkünfte suchen und buchen"],
  ["ln_fehlt", "ln_ausgang", "LN-Anforderungen senden und anmahnen"],
  ["ln_abgelehnt", "ln_ausgang", "LN pflegen"],
  ["ln_korrektur_angefordert", "ln_ausgang", "LN pflegen"],
  ["ln_scan_ohne_zuordnung", "ln_ausgang", "LN pflegen"],
  ["ln_freigabe_ohne_empfaenger", "ln_ausgang", "LN pflegen"],
  ["ln_unterschrift_fehlt", "ln_ausgang", "LN pflegen"],
  ["ln_ruecklauf_zu_pruefen", "ln_ausgang", "LN pflegen"],
  ["ln_zuordnung_abweichung", "ln_ausgang", "LN pflegen"],
  ["kraftstoff_offen", "tank_ln", "Tankanfragen bearbeiten und freigeben"],
  ["beleg_fehlt", "tank_ln", "Fehlende Belege anmahnen und Belegverlust erfassen"],
  ["ma_nicht_planbar", "verwaltung", "Ablauf von Nachweisen überwachen und Dokumente anfordern"],
  ["pflicht_vor_einsatz", "verwaltung", "Ablauf von Nachweisen überwachen und Dokumente anfordern"],
  ["nachweis_laeuft_ab", "verwaltung", "Ablauf von Nachweisen überwachen und Dokumente anfordern"],
  ["kontrolle_offen", "verwaltung", null],
  ["material_nicht_bereit", "material_logistik", "Nicht erhalten, Verlust und Defekt bearbeiten"],
  ["material_rueckgabe_ueberfaellig", "material_logistik", "Ausgabe & Rücknahme Baustellen"],
  ["fahrzeug_tuev_laeuft_ab", "lager_fuhrpark", "Fuhrpark — Anmeldung, TÜV, Wartung"],
  ["fuehrerschein_laeuft_ab", "fuhrpark_uebergabe", "Führerscheine der Fahrer kontrollieren"],
  ["nk_wirksamkeit_offen", "qm", "Nichtkonformitäten bewerten und Maßnahmen verfolgen"],
  ["nk_frist_ueberschritten", "qm", "Nichtkonformitäten bewerten und Maßnahmen verfolgen"],
  ["nk_bewertung_offen", "qm", "Nichtkonformitäten bewerten und Maßnahmen verfolgen"],
  ["dokument_auffaelligkeit", "verwaltung", null],
  ["anforderung_ueberfaellig_bestaetigung", "einsatzleitung", "Wochenplan senden und Bestätigungen nachhalten"],
  ["anforderung_ueberfaellig_ln", "ln_ausgang", "LN-Anforderungen senden und anmahnen"],
  ["anforderung_ueberfaellig_kraftstoff", "tank_ln", "Fehlende Belege anmahnen und Belegverlust erfassen"],
  ["anforderung_ueberfaellig_verfuegbarkeit", "einsatzleitung", null],
  ["anforderung_ueberfaellig_anschlaege", "einsatzleitung", null],
  ["anforderung_ueberfaellig_checkliste", "sicherung", "Baustellencheck"],
  ["tausch_offen", "einsatzleitung", "Abwesenheiten und Ersatz einplanen"],
  ["lv_alarm", "rechnungswesen", "Nachträge erfassen, prüfen und beim Kunden einreichen"],
  ["bestand_niedrig", "material_logistik", "Lagerbestand verfolgen"],
  ["fahrzeug_bedarf", "fuhrpark_uebergabe", "Fahrzeugbedarf aus dem Wochenplan decken"],
  ["rechnung_fehlt", "ln_ausgang", "Rechnung der Baustelle im Plan bestätigen (RE-Haken)"],
].map(([typ, funktion_id, aufgabe]) => Object.freeze({ typ, funktion_id, aufgabe })));

/** Un code de règle de la paie ? (même règle que public.tagesbericht_vorrat_ist_lohn ; null / vide = oui) */
export function istLohnRegel(typ) {
  if (typ == null) return true;
  const t = String(typ);
  if (VORRAT_LOHN_REGELN.includes(t)) return true;
  const mit = "_" + t + "_";
  return VORRAT_LOHN_WORTTEILE.some((w) => mit.includes(w));
}

const DATUM_RE = /^\d{4}-\d{2}-\d{2}$/;
const istDatum = (d) => typeof d === "string" && DATUM_RE.test(d);
const text = (v) => (v == null ? "" : String(v).trim());
const gilt = (x, von, bis) => !!x && (!x.gueltig_ab || x.gueltig_ab <= bis) && (!x.gueltig_bis || x.gueltig_bis >= von);

/** La KW (lundi–dimanche) d'un jour : { kw, von, bis, tage } ou null. */
export function vorratKw(datum) {
  const w = istDatum(datum) ? kwVon(datum) : null;
  return w && typeof w === "object" ? { kw: w.kw, von: w.von, bis: w.bis, tage: w.tage } : null;
}

/** La tâche d'un signal pour la KW : son thema s'il est dans le Bericht et en vigueur un jour de la KW, sinon null
 *  (rubrique « Ohne feste Aufgabe ») — une tâche archivée ou close n'est jamais devinée. */
function themaFuer(bericht, signal, kw) {
  if (!signal || !signal.thema_id) return null;
  const t = ((bericht && bericht.themen) || []).find((x) => x && x.id === signal.thema_id && x.funktion_id === signal.funktion_id);
  return t && gilt(t, kw.von, kw.bis) ? t : null;
}

/** L'état court d'une Aufgabe liée (jamais le texte de la tâche). */
function aufgabeKurz(t) {
  if (!t) return null;
  return { id: t.id || null, status: text(t.status) || null, besitzerRolle: text(t.besitzerRolle) || null };
}

/**
 * La réserve de la KW de la personne.
 * @param {{ vorrat, bericht, file, todos?, heute:string, datum?:string, planMontag?:string|null }} p
 *   datum : un jour de la KW affichée (défaut : heute) ; planMontag : le lundi de la semaine ouverte du Wochenplan,
 *   si la coque le donne (null = inconnu : pas de contrôle).
 * @returns {{ zustand:"ok"|"leer"|"andereKw"|"planWoche"|"ohneDaten", kw, planKw?, stumm:boolean, anzahl:number,
 *   funktionen:[{ funktion_id, name, art:"haupt"|"vertretung", tage:[datum], themen:[{ thema_id, titel,
 *   faelle:[{ id, regel, text, anzahl, schwere, frist, objekte, nichtGemessen, aufgabe }] }] }] }}
 */
export function wochenvorrat({ vorrat, bericht, file, todos = null, heute, datum, planMontag = null } = {}) {
  const kw = vorratKw(istDatum(datum) ? datum : heute);
  const heuteKw = vorratKw(heute);
  const leer = (zustand, extra = {}) => ({ zustand, kw, stumm: false, anzahl: 0, funktionen: [], ...extra });
  if (!kw || !heuteKw) return leer("ohneDaten");
  if (kw.von !== heuteKw.von) return leer("andereKw");
  if (istDatum(planMontag) && planMontag !== kw.von) return leer("planWoche", { planKw: vorratKw(planMontag) });
  if (!vorrat || typeof vorrat !== "object" || !Array.isArray(file)) return leer("ohneDaten");

  // Qui porte quoi cette KW (D1) : par fonction, ses jours et sa forme (titulaire l'emporte sur remplaçant).
  const getragen = new Map();
  for (const t of Array.isArray(vorrat.traeger) ? vorrat.traeger : []) {
    if (!t || !t.funktion_id || !istDatum(t.datum) || t.datum < kw.von || t.datum > kw.bis) continue;
    const g = getragen.get(t.funktion_id) || { tage: new Set(), haupt: false };
    g.tage.add(t.datum);
    if (t.art !== "vertretung") g.haupt = true;
    getragen.set(t.funktion_id, g);
  }
  // signal → fonction → tâche, seulement pour une fonction portée, jamais un code de paie (un typ = une fonction).
  const signal = new Map();
  for (const s of Array.isArray(vorrat.signale) ? vorrat.signale : []) {
    if (!s || !s.typ || istLohnRegel(s.typ) || !getragen.has(s.funktion_id) || signal.has(s.typ)) continue;
    signal.set(s.typ, s);
  }

  // (1) par id du fait : le premier gagne, jamais deux lignes pour un même fait.
  const gesehen = new Set();
  const funktionen = new Map();
  const namen = new Map(((bericht && bericht.funktionen) || []).filter(Boolean).map((f) => [f.id, f]));
  for (const e of file) {
    if (!e || !text(e.id) || !text(e.regel) || istLohnRegel(e.regel)) continue;
    const s = signal.get(e.regel);
    if (!s || gesehen.has(e.id)) continue;
    gesehen.add(e.id);
    // (2) par tâche
    const th = themaFuer(bericht, s, kw);
    const fk = s.funktion_id;
    if (!funktionen.has(fk)) funktionen.set(fk, new Map());
    const themen = funktionen.get(fk);
    const tk = th ? th.id : "";
    if (!themen.has(tk)) themen.set(tk, { thema_id: th ? th.id : null, titel: th ? th.titel : null, position: th ? th.position ?? 0 : 1e9, faelle: [] });
    // (3) contre les Aufgaben (refId = id du fait)
    const aufgabe = aufgabeKurz(aufgabeZurEntscheidung(Array.isArray(todos) ? todos : [], e.id));
    themen.get(tk).faelle.push({
      id: e.id, regel: e.regel, text: text(e.text), anzahl: e.nichtGemessen ? null : (Number.isFinite(e.anzahl) && e.anzahl > 0 ? e.anzahl : 1),
      schwere: e.schwere || "info", frist: e.frist || null, objekte: Array.isArray(e.objekte) ? e.objekte.filter(Boolean).map(String) : [],
      nichtGemessen: !!e.nichtGemessen, aufgabe,
    });
  }

  const liste = [...getragen.entries()]
    .filter(([fk]) => funktionen.has(fk))
    .map(([fk, g]) => ({
      funktion_id: fk,
      name: (namen.get(fk) && namen.get(fk).name) || fk,
      position: (namen.get(fk) && namen.get(fk).position) ?? 0,
      art: g.haupt ? "haupt" : "vertretung",
      tage: [...g.tage].sort(),
      themen: [...funktionen.get(fk).values()]
        .sort((a, b) => a.position - b.position || String(a.titel || "").localeCompare(String(b.titel || "")))
        .map(({ position, ...t }) => t),   // eslint-disable-line no-unused-vars
    }))
    .sort((a, b) => (a.art === b.art ? 0 : a.art === "haupt" ? -1 : 1) || a.position - b.position || a.funktion_id.localeCompare(b.funktion_id))
    .map(({ position, ...f }) => f);   // eslint-disable-line no-unused-vars

  const alle = liste.flatMap((f) => f.themen.flatMap((t) => t.faelle));
  const anzahl = alle.filter((x) => !x.nichtGemessen).reduce((n, x) => n + (x.anzahl || 1), 0);
  const stumm = alle.length > 0 && alle.every((x) => x.nichtGemessen);
  return { zustand: liste.length ? "ok" : "leer", kw, stumm, anzahl, funktionen: liste };
}

/** La ligne proposée pour « Geplant » (texte brut, jamais d'HTML) : « LN fehlt · 3 · KW 48 », objets nommés en
 *  plus (trois au plus). Un fait « nicht gemessen » n'a pas de ligne (on ne planifie pas un inconnu). */
export function geplantZeile(fall, kw) {
  if (!fall || fall.nichtGemessen || !text(fall.text)) return "";
  const teile = [text(fall.text).replace(/[\r\n]+/g, " ")];
  if (Number.isFinite(fall.anzahl) && fall.anzahl > 1) teile.push(String(fall.anzahl));
  const obj = (fall.objekte || []).slice(0, 3).map((o) => text(o).replace(/[\r\n]+/g, " ")).filter(Boolean);
  if (obj.length) teile.push(obj.join(", "));
  if (kw && kw.kw) teile.push(`KW ${kw.kw}`);
  return teile.join(" · ");
}

/** Les jours où la ligne peut aller dans « Geplant » : les jours de la KW où la personne porte la fonction,
 *  jusqu'à aujourd'hui (un jour futur n'accepte aucun texte : serveur T-1). */
export function uebernahmeTage(funktion, heute) {
  return ((funktion && funktion.tage) || []).filter((d) => istDatum(d) && d <= heute);
}

/** Le Geplant d'une tâche, avec la ligne ajoutée à la fin (rien n'est enlevé, rien d'écrasé). */
export function geplantMitZeile(geplant, zeile) {
  const alt = geplant == null ? "" : String(geplant);
  const z = text(zeile);
  if (!z) return alt;
  return alt.trim() ? alt.replace(/\s+$/, "") + "\n" + z : z;
}
