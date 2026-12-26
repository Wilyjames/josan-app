// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LES OBJECTIFS DU CHAPITRE 11, CHRONOMÉTRÉS ET MESURÉS
//  (clé zwilling:leitstand_voll_1213). À CÔTÉ de etape4/profilRegelkreis.js (en prod, corrigé ailleurs) : ce fichier ne le
//  modifie pas, il en lit les définitions (textes, règles) et ajoute :
//   · LES SEUILS du concept (2 jours ouvrés, 48 h, 3 jours ouvrés, 5 jours ouvrés, « deux jours avant le début de semaine »,
//     « le jour même », « fin de semaine ») ; la valeur réglée dans zwilling_frist (sorte « objektiv », portée profil puis
//     firma) l'emporte. Un cas plus jeune que son seuil est « im Takt », il ne compte pas comme écart. Un cas sans date
//     compte (prudence), marqué « Alter unbekannt ».
//   · LES OBJECTIFS « noch nicht messbar » mesurés quand une source existe dans l'app : Ziele de la Koordination (Teamleiter),
//     Befunde de la Statistik, Vorschuss-Anträge (statut et date seuls, jamais le montant), enveloppes LV épuisées sans
//     Nachtrag (Projektmanager). Les autres disent POURQUOI ils restent sans mesure (aucune source ; donnée de santé).
//   · LES PAIRES FUSIONNÉES séparées (Material : Rückgaben / Mietmaterial ; Fahrgemeinschaft : jede Person / Gruppe).
//   · LES LEVIERS du ch. 11 reliés à leur ligne du catalogue (`katalog_id`), ou « keine eigene Zeile » quand le catalogue
//     n'en a pas.
//   · LES HEURES depuis le plan : un fait relié à une Schicht (sid, ou chantier + jour) porte les heures planifiées de
//     cette Schicht ; sinon le forfait d'hier (8 h, « geschätzt »), dit comme tel.
//   · LE POIDS du profil dans la boucle générale (profilSollAusGesamt de kette.js).
//  Pur. Aucune donnée de paie, aucune donnée de santé.
// ============================================================
import { profilzielErlaubt } from "../eineSeite/sollZieleRein.js"; import { fristDesKunden } from "../../../lib/fristKunde1222.js";
import { eigeneUngelesen, PROFIL_REGELKREISE, STUNDEN_JE_FALL, zielMitZeitbefund } from "../etape4/profilRegelkreis.js";   /* MANQUE n°282 (14.12) : + zielMitZeitbefund, concept:zeitbefund_ln_1214 (AUS : les règles d'hier) */
import { faktTrifft } from "../stundenKette.js"; import { wahrheitAn } from "../kettePremium/wahrheit.js";   // ligne 44 (HF1)
import { nurSehenRang } from "../../../lib/nurSehen.js"; import { messungAn } from "../messung/schalter.js";   // MESURE · ligne 49
import { schalterAn } from "../../../lib/schalterKarte.js"; import { V2_ORDNUNG_REGEL_SCHALTER, ordnungRegelText } from "./ordnungRegel1220.js";   // lot 9 n°105 (concept:v2_ordnung_regel_1220, AUS : rien)
import { q1KonzeptAn, nachEngpass } from "../q1Konzept/q1Konzept.js";   // Q1 #47 (zwilling:q1_konzept_1213) : le goulot d'abord ; AUS : rien
import { extraZiele, messungZiel, messungFaelle, quelleZeile, nochKeineMessung, offeneGesten, MESSUNG_SCHWELLEN } from "../messung/ziele.js";   // MESURE (13.12) : clé zwilling:messung_alles_1213, seulement si ctx.messung
import { QUELLE_ZIELE_F2B, QUELLEN_F2B, QUELLE_VORBEHALT } from "./quellenF2b.js"; import { kontoOhneAkteMessen } from "../../verwaltung/kontoOhneAkte1214.js";   // lot F2B : les objectifs restés sans source

const txt = (v) => (v == null ? "" : String(v)).trim();
const isoTag = (s) => { const t = txt(s).slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null; };
const R1 = (x) => Math.round(x * 10) / 10;
const anzahl = (a) => (Number.isFinite(Number(a && a.anzahl)) && Number(a.anzahl) > 0 ? Math.trunc(Number(a.anzahl)) : 1);

/** Les seuils du concept (ch. 11). art : « alter » (âge du cas), « vor_woche » (n jours avant le lundi de la Schicht),
 *  « nach_woche » (n jours ouvrés après la fin de la semaine), « wochenende » (la semaine de la Schicht est finie). */
export const SCHWELLEN = Object.freeze({
  "chefin:entscheidung_2t": { art: "alter", wert: 2, einheit: "werktage" },
  "teamleiter:blockiert_2t": { art: "alter", wert: 2, einheit: "tage" },
  "einsatzleiter:plan_bestaetigt": { art: "vor_woche", wert: 2, einheit: "tage" },
  "einsatzleiter:abwesenheit_tag": { art: "alter", wert: 1, einheit: "tage" },
  "lohn:ist_freigabe": { art: "wochenende", wert: 0, einheit: "tage" },
  "lohn:vorschuss_2t": { art: "alter", wert: 2, einheit: "werktage" },
  "lnb:ln_3t": { art: "nach_woche", wert: 3, einheit: "werktage" },
  "lnb:ruecklauf_2t": { art: "alter", wert: 2, einheit: "werktage" },
  "kraftstoff:beleg_48h": { art: "alter", wert: 48, einheit: "stunden" },
  "qm:nk_5t": { art: "alter", wert: 5, einheit: "werktage" },
});

/** Les objectifs mesurés par une source hors file (le chargeur la lit ; absente = « nicht gemessen »). */
export const QUELLE_ZIELE = Object.freeze({
  "teamleiter:ziele_zu": "ziele",
  "statistiker:befund": "befunde",
  "lohn:vorschuss_2t": "vorschuss",
  "chefin:entscheidung_2t": "vorschuss",   // la part « Vorschuss » de l'objectif GF, en plus de ses règles
  "projektmanager:nachtrag_frueh": "lv_erschoepft",
  ...QUELLE_ZIELE_F2B, "master:konto_akte": "konto_akte", "verwaltung:stammdaten": "konto_akte",   /* concept #253 (concept:konto_ohne_akte_1214) : en plus des règles ; AUS : la mesure rend null = hier */   // lot F2B : diagnose, schalter_fiche, ausser_lv, schaden, Unterkunft ×2, wirtschaft, miete, fahrt_person
});

/** Pourquoi un objectif reste sans mesure (dit à l'écran, jamais « erreicht »). */
export const OHNE_QUELLE = Object.freeze({
  "lohn:au_3t": "Gesundheitsdaten werden vom Zwilling nicht gelesen.",
});

/** Les paires fusionnées, séparées : l'objectif d'hier → ses deux objectifs. */
export const GETRENNT = Object.freeze({
  "material:rueckgabe": [
    { id: "rueckgabe_ende", text: "Rückgaben nach jedem Baustellenende", regeln: ["material_rueckgabe_ueberfaellig"] },
    { id: "miete", text: "Kein Mietmaterial verspätet zurückgegeben", regeln: [] },
  ],
  "fahrgemeinschaft:fahrt": [
    { id: "fahrt_person", text: "Jede geplante Person mit bestätigter Fahrt", regeln: [] },
    { id: "gruppe_fahrer", text: "Keine Gruppe ohne Fahrer nach einer Änderung", regeln: ["fahrt_nach_planaenderung"] },
  ],
});

/** Les leviers du ch. 11 et leur ligne du catalogue (null : le catalogue n'a pas de ligne propre pour ce geste). */
const h = (text, katalog = null) => Object.freeze({ text, katalog });
export const HEBEL = Object.freeze({
  // Q4 (13.12, contre-audit ch. 11) : chaque levier porte la ligne du catalogue qui le nomme ET qui va à ce profil (v) —
  // 25 leviers étaient dits « ohne eigene Zeile » alors que le catalogue a leur ligne, et 25 pointaient vers une ligne
  // voisine (dont deux qui n'allaient même pas au profil). Banc : __tests__/q4-kapitel-9-11-1213.test.js.
  chefin: [h("Urlaubsantrag genehmigen / ablehnen", "6b630ac89e"), h("Vorschuss genehmigen / ablehnen", "3924ddaa8a"), h("Wochenkontingent freigeben", "68f3fca140"), h("Planungs-Strategie wählen", "31bfacc2ca"), h("Abweichende Abrechnung „Gesehen“", "1b8ada00c9")],
  teamleiter: [h("Aufgabe zuweisen", "9963932999"), h("Abschließen (geprüft) / Unzureichend", "fa27fd2776"), h("Fakt: Delegieren / Übernehmen", "d2ce10573c"), h("Ziel anlegen", "642aecef4b"), h("Organisation akzeptieren", "76cd42bd15")],
  master: [h("Rechte und Rollen setzen", "d985d643d9"), h("Aufgabe löschen (mit Grund)", "0f402c4f19"), h("Wiederherstellen aus dem Papierkorb", "a048c593f9"), h("Planungs-Strategie wählen", "31bfacc2ca")],
  einsatzleiter: [h("Ersatz vorschlagen / Ersetzen", "7b53b1dddf"), h("Plan senden", "75626bf8d8"), h("Krankmeldung bestätigen / ablehnen", "5366475675"), h("Anwesenheit qualifizieren", "c6e5ffb5a7"), h("Kasten durchgeführt", "7e1c2c2aad")],
  lohn: [h("Ist-Zeit „Freigeben“", "5bae7798e1"), h("Vorschuss genehmigen / ablehnen", "3924ddaa8a"), h("Genehmigten Vorschuss vom Lohn abziehen", "33e0ec36bd"), h("Urlaubskonto prüfen", "d89f26f139")],
  verwaltung: [h("Nachweis erneuern", "7366d95638"), h("Mitarbeiter anlegen / ändern", "e460ad06d3"), h("BG-Unfallanzeige erstattet", "c6b52e6016"), h("AU-Bescheinigung hochladen", "9225f958e5")],
  lnb: [h("LN freigeben", "4e1eddfe3c"), h("LN versenden (Vorschau, Senden)", "adfcb2da0e"), h("Rücklauf prüfen / Korrektur anfordern", "08099938b4"), h("Nachweis-Vorlage wählen", "172629f8a7")],
  projektmanager: [h("Nachtrag erfassen / einreichen", "f56da55361"), h("Mehrleistung bestätigen", "81f3da902f"), h("Machbarkeit prüfen und entscheiden", "37130478e9"), h("Soll je Funktion setzen", "b610deae35")],
  kraftstoff: [h("Tankbeleg prüfen", "e53e959e43"), h("Tankgeld-Anfrage entscheiden", "945965b688"), h("Zuordnung freigeben / verwerfen", "4b8f44ef66"), h("An Lexoffice senden", "8045d199e3")],
  fuhrpark: [h("Fahrzeug zuordnen / entziehen", "0cbe5a38d1"), h("Übergabe dokumentieren", "b61c552329"), h("Schaden bearbeiten", "67512fcd0e"), h("Arbeitsunfall als bearbeitet markieren", "825ae083a4")],
  material: [h("Bereitstellung bestätigen", "c31efc3c4f"), h("Rückgabe buchen", "db4cd05d4f"), h("Nachbestellen prüfen", "cd6faebfd4"), h("Material einem Einsatz zuordnen", "a0d27986e5")],
  unterkunft: [h("Entscheidung festhalten (Unterkunft oder Tankgeld)", "fd63bfef84"), h("Belegung ändern", "40c54061b6"), h("Vertrag beenden / stornieren", "f86fbda479"), h("Parameter bearbeiten", "718e82e51d")],
  fahrgemeinschaft: [h("Vorschlag bestätigen (Fahrer, Fahrzeug, Treffpunkt)", "a0de82e8b3"), h("Vorschlag ablehnen", "efea7caf12"), h("Gruppe neu bilden nach Planänderung", "8a0bd763f2")],
  qm: [h("Nichtkonformität bewerten", "9ded7270dc"), h("Wirksamkeit prüfen", "a366317ea7"), h("Abschließen (geprüft) / Unzureichend", "fa27fd2776"), h("Kontrolle vervollständigen", "e7d22331bf"), h("Einweisung Pflicht setzen", "7d9537485f")],
  statistiker: [h("Befund abschließen", "b7dec4297d"), h("Pauschale setzen / entfernen", "74db4028cb"), h("Rechnung bezahlt / offen markieren", "9b719d8893")],
});

// ------------------------------------------------------------
//  ① LE TEMPS : jours ouvrés (Berlin = le jour ISO passé), heures, seuils.
// ------------------------------------------------------------
const tagMs = (iso) => Date.parse(`${iso}T12:00:00Z`);
export function werktageZwischen(von, bis) {
  const a = isoTag(von), b = isoTag(bis);
  if (!a || !b || b <= a) return 0;
  let n = 0;
  for (let t = tagMs(a) + 86400000; t <= tagMs(b); t += 86400000) { const w = new Date(t).getUTCDay(); if (w >= 1 && w <= 5) n += 1; }
  return n;
}
const montag = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** La valeur réglée (zwilling_frist, sorte objektiv) : portée profil d'abord, puis firma. */
export function fristFuer(fristen, profil, ziel, projekt = null) {   // projekt : Q1 #67 (zwilling:q1_konzept_1213) — l'appelant ne le passe que clé AN
  const l = (Array.isArray(fristen) ? fristen : []).filter((f) => f && f.art === "objektiv" && f.element === ziel && f.aktiv !== false);
  const pk = (Array.isArray(projekt) ? projekt : [projekt]).map((x) => (x == null ? "" : String(x).trim())).filter(Boolean);
  const p = l.find((f) => f.portee === "profil" && f.portee_ref === profil) || (pk.length && l.find((f) => f.portee === "projekt" && pk.includes(f.portee_ref))) || (pk.length && fristDesKunden(l, pk)) || l.find((f) => f.portee === "firma");
  return p ? { wert: Number(p.wert), einheit: p.einheit, herkunft: p.herkunft || "leitung" } : null;
}

/** Le seuil qui vaut pour un objectif : réglé, sinon le concept ; null : tout cas ouvert compte. */
export function schwelleFuer(profil, ziel, fristen, projekt = null) {
  const s = SCHWELLEN[`${profil}:${ziel}`];
  const f = fristFuer(fristen, profil, ziel, projekt);
  if (!s && !f) return null;
  return { art: s ? s.art : "alter", wert: f ? f.wert : s.wert, einheit: f ? f.einheit : s.einheit, quelle: f ? "leitung" : "konzept" };
}

/** Un cas est-il en retard à `heute` (ISO) / `jetzt` (instant) ? → { spaet, unbekannt } */
export function istSpaet(fall, schwelle, { heute, jetzt = null } = {}) {
  if (!schwelle) return { spaet: true, unbekannt: false };
  const datum = isoTag(fall && (fall.seit || fall.stand || fall.erstellt || fall.createdAt)) || null;
  const schicht = isoTag(fall && (fall.tag || fall.beginn)) || null;
  if (schwelle.art === "vor_woche" || schwelle.art === "wochenende" || schwelle.art === "nach_woche") {
    if (!schicht) return { spaet: true, unbekannt: true };
    const mo = montag(schicht);
    if (schwelle.art === "vor_woche") return { spaet: heute >= plus(mo, -schwelle.wert), unbekannt: false };
    if (schwelle.art === "wochenende") return { spaet: heute > plus(mo, 6), unbekannt: false };
    return { spaet: werktageZwischen(plus(mo, 6), heute) > schwelle.wert, unbekannt: false };
  }
  const roh = txt(fall && (fall.seit || fall.stand || fall.erstellt || fall.createdAt));
  if (schwelle.einheit === "stunden") {
    const t = Date.parse(roh); const j = jetzt ? Date.parse(jetzt) : tagMs(heute);
    if (!Number.isFinite(t) || !Number.isFinite(j)) return datum ? { spaet: (tagMs(heute) - tagMs(datum)) / 3600000 >= schwelle.wert, unbekannt: false } : { spaet: true, unbekannt: true };
    return { spaet: (j - t) / 3600000 >= schwelle.wert, unbekannt: false };
  }
  const von = datum || schicht;
  if (!von) return { spaet: true, unbekannt: true };
  const alter = schwelle.einheit === "werktage" ? werktageZwischen(von, heute) : Math.floor((tagMs(heute) - tagMs(von)) / 86400000);
  return { spaet: alter >= schwelle.wert, unbekannt: false };
}

// ------------------------------------------------------------
//  ② LES HEURES DEPUIS LE PLAN.
// ------------------------------------------------------------
/** Les heures planifiées d'un fait : sa Schicht (sid, ou chantier + jour [+ personne]) dans les Einsätze mesurés. */
export function planStunden(fall, einsaetze = []) {
  const treffer = (einsaetze || []).filter((x) => x && x.geplant !== false && ((fall.sid && x.sid && String(fall.sid) === x.sid)
    || (!fall.sid && fall.baustelle && fall.tag && x.baustelle === txt(fall.baustelle) && x.iso === String(fall.tag).slice(0, 10)
      && (!fall.person || txt(x.e && x.e.name) === txt(fall.person)))));
  if (!treffer.length) return null;
  return R1(treffer.reduce((s, x) => s + x.stunden, 0));
}
/** MESURE · ligne 198 (13.12, clé zwilling:messung_alles_1213) — l'objectif d'un profil de CONDITION descend du plan :
 *  un cas relié à des Schichten planifiées doit être réglé au plus tard 1 Werktag avant la PREMIÈRE d'entre elles (encore
 *  à venir, ou déjà passée : en retard). → { frist, schicht } ou null (cas sans Schicht : la Frist fixe du concept reste). */
export function planFrist(fall, einsaetze = [], heute = "") {
  const treffer = (einsaetze || []).filter((x) => x && x.geplant !== false && isoTag(x.iso) && ((fall.sid && x.sid && String(fall.sid) === x.sid)
    || (!fall.sid && fall.baustelle && fall.tag && x.baustelle === txt(fall.baustelle) && x.iso === String(fall.tag).slice(0, 10)
      && (!fall.person || txt(x.e && x.e.name) === txt(fall.person)))));
  if (!treffer.length) return null;
  const kommend = treffer.map((x) => x.iso).filter((d) => !heute || d >= heute).sort();
  const erste = kommend[0] || treffer.map((x) => x.iso).sort()[0];
  let frist = erste, n = 0;
  while (n < 1) { frist = plus(frist, -1); const w = new Date(tagMs(frist)).getUTCDay(); if (w >= 1 && w <= 5) n += 1; }
  return { frist, schicht: erste };
}
/** Les heures d'un fait : portées par le fait, sinon le plan, sinon le forfait d'hier (geschätzt) ; null : pas d'heures. */
export function stundenVoll(fall, einsaetze) {
  const echt = Number(fall && fall.stunden);
  if (Number.isFinite(echt) && echt >= 0 && fall.stunden !== null && fall.stunden !== "") return { h: echt, art: "gemessen" };
  if (wahrheitAn() || messungAn()) {   // MESURE · ligne 49 : sous la clé messung aussi — la même mesure que le Kompass / Radar / bande (effekt.js)
    // ligne 44 (HF1, fix:stundenkette_wahrheit_1213) : une seule unité — les heures des Schichten que le fait nomme, lues
    //   comme la chaîne les lit (faktTrifft : sid, chantier + jour, betroffen, personne) ; aucune Schicht nommée → pas
    //   d'heures (« Std. unbekannt »), jamais le forfait de 8 h mélangé aux heures mesurées.
    const f = fall || {};
    const t = (einsaetze || []).filter((x) => x && x.geplant !== false && faktTrifft(f, x, true));
    return t.length ? { h: R1(t.reduce((a, x) => a + (x.stunden || 0), 0)), art: "plan" } : null;
  }
  const p = planStunden(fall || {}, einsaetze);
  if (p != null) return { h: p, art: "plan" };
  const je = STUNDEN_JE_FALL[fall && fall.regel];
  return je == null ? null : { h: je * anzahl(fall), art: "geschaetzt" };
}

// ------------------------------------------------------------
//  ③ LES SOURCES HORS FILE : chaque mesure rend { faelle:[{id, text, seit, tag}] } ou null (source non lue).
// ------------------------------------------------------------
export const QUELLEN_MESSEN = Object.freeze({
  /** Ziele du jour / de la semaine dont la période est finie et qui ne sont ni « erreicht » ni « verfehlt ». */
  ziele(ziele, { heute }) {
    if (!Array.isArray(ziele)) return null;
    return { faelle: ziele.filter((z) => z && !z.deletedAt && (z.status === "offen" || z.status === "gemeldet" || !z.status) && isoTag(z.datum)
      && (z.periode === "woche" ? plus(montag(isoTag(z.datum)), 6) < heute : isoTag(z.datum) < heute))
      .map((z) => ({ id: `ziel:${z.id}`, text: txt(z.titel) || "Ziel", tag: isoTag(z.datum) })) };
  },
  /** Befunde ouverts ou clos sans résultat mesuré (le montant n'est jamais lu). */
  befunde(befunde) {
    if (!Array.isArray(befunde)) return null;
    return { faelle: befunde.filter((b) => b && (b.status === "offen" || (b.status === "abgeschlossen" && !b.wirkung)))
      .map((b) => ({ id: `befund:${b.id}`, text: txt(b.titel) || "Befund", seit: txt(b.ts) })) };
  },
  /** Vorschuss-Anträge qui attendent une décision : statut et date seuls. */
  vorschuss(antraege) {
    if (!Array.isArray(antraege)) return null;
    const wartet = (s) => ["offen", "eingereicht", "beantragt", "neu", "pending", ""].includes(txt(s).toLowerCase());
    return { faelle: antraege.filter((a) => a && a.typ === "vorschuss" && !a.deletedAt && wartet(a.status))
      .map((a) => ({ id: `vorschuss:${a.id}`, text: "Vorschuss-Antrag", seit: txt(a.createdAt) })) };
  },
  /** Enveloppes LV épuisées sans Nachtrag en cours (cloches « jetzt-erschoepft » du Tracker). */
  lv_erschoepft(meldungen) {
    if (!Array.isArray(meldungen)) return null;
    const ids = new Set();
    for (const m of meldungen) { const id = txt(m && m.id); if (/:jetzt-erschoepft:/.test(id)) ids.add(id.replace(/:[^:]+$/, "")); }
    return { faelle: [...ids].map((id) => ({ id: `lv:${id}`, text: "LV-Position erschöpft ohne Nachtrag" })) };
  },
  ...QUELLEN_F2B, konto_akte: kontoOhneAkteMessen,   /* concept #253 : null si la clé est AUS */   // lot F2B (quellenF2b.js)
});

// ------------------------------------------------------------
//  ④ LA BOUCLE COMPLÈTE D'UN PROFIL.
// ------------------------------------------------------------
/** Les objectifs du profil, paires séparées. */
export function zieleDefinition(profil) {
  const def = PROFIL_REGELKREISE[txt(profil)];
  if (!def) return null;
  const out = [];
  for (const z of def.ziele) {
    const g = GETRENNT[`${profil}:${z.id}`];
    if (g) out.push(...g); else out.push({ id: z.id, text: z.text, regeln: [...zielMitZeitbefund(txt(profil), z).regeln] });
  }
  return { def, ziele: out };
}

/**
 * @param profil   code du profil
 * @param kompass  sa file (kompassFuerProfil) : { gelesen, aufgaben, stumm }
 * @param ctx      { profilSoll (Map « profil:ziel » → { wert }, facultatif), heute, jetzt, fristen, quellen: { ziele, befunde, vorschuss, lv_erschoepft }, einsaetze, gewicht, katalogGibt, gesamt }
 *   gesamt (Q4) : regelkreisLesen(profil, règles, monde) → une règle donnée à un autre profil se mesure sur la file entière.
 *   katalogGibt(regel) → false : la règle n'est plus donnée au profil par le catalogue → l'objectif est « nicht gemessen ».
 * @returns null | { profil, rolle, gelesen, ziele:[{id,text,stand,faelle,spaet,imTakt,unbekannt,stunden,stundenArt,schwelle,grund}],
 *   stunden, stundenArt, faelle, aktionen:[≤3], hebel:[{text,katalog}], gewicht, alleWahr }
 */
export function profilZieleVoll(profil, kompass, ctx = {}) {
  const d = zieleDefinition(profil);
  if (!d) return null;
  const heute = isoTag(ctx.heute) || new Date().toISOString().slice(0, 10);
  const k = kompass && typeof kompass === "object" ? kompass : null;
  const gelesen = !!(k && k.gelesen === true);
  const aufgaben = gelesen && Array.isArray(k.aufgaben) ? k.aufgaben : [];
  const stumm = new Set(gelesen && Array.isArray(k.stumm) ? k.stumm.map((s) => s && s.regel).filter(Boolean) : []);
  const gibt = typeof ctx.katalogGibt === "function" ? ctx.katalogGibt : () => true;
  const quellen = ctx.quellen || {};
  const einsaetze = ctx.einsaetze || [];
  const gezaehlt = new Map();   // id du fait → heures (un fait qui mesure deux objectifs ne compte qu'une fois)
  // MESURE (13.12, clé zwilling:messung_alles_1213) : ctx.messung = la lecture zwilling_messung_lesen (+ sources de l'écran).
  // Absent (clé AUS) : M null, chaque ligne ci-dessous rend exactement ce qu'elle rendait.
  const M = ctx.messung && typeof ctx.messung === "object" ? ctx.messung : null;
  const ziele = (M ? [...d.ziele, ...extraZiele(profil)] : d.ziele).map((zl) => {
    const key = `${profil}:${zl.id}`;
    const mdef = M ? messungZiel(profil, zl.id) : null;
    let schwelle = schwelleFuer(profil, zl.id, ctx.fristen);
    if (!schwelle && mdef && MESSUNG_SCHWELLEN[key]) schwelle = { ...MESSUNG_SCHWELLEN[key], quelle: "konzept" };
    const quelle = mdef ? null : QUELLE_ZIELE[key];
    const basis = { id: zl.id, text: zl.text, schwelle, faelle: null, spaet: null, imTakt: null, unbekannt: 0, stunden: null, stundenArt: null, grund: null, vorbehalt: QUELLE_VORBEHALT[key] || null };
    if (!zl.regeln.length && !quelle && !mdef) return { ...basis, stand: "nicht_messbar", grund: OHNE_QUELLE[key] || "Für dieses Ziel gibt es in der App noch keine Quelle." };
    let faelle = [];
    let messbar = false;
    if (zl.regeln.length) {
      if (!gelesen || zl.regeln.some((r) => stumm.has(r))) return { ...basis, stand: "nicht_gemessen", grund: "Die Liste ist noch nicht gelesen." };
      // Q4 (13.12, contre-audit ch. 11 — « tous se mesurent avec les données que l'app possède déjà ») : une règle que le
      // catalogue donne à un AUTRE profil se mesure sur la file entière (`ctx.gesamt` = regelkreisLesen de
      // lib/entscheidungen.js, droits compris), comme le correctif 13.12 de l'étape 4 ; jamais « erreicht » par une file qui
      // n'aurait pas pu contenir le fait. Sans `ctx.gesamt` : comme avant.
      const G = ctx.gesamt && typeof ctx.gesamt === "object" ? ctx.gesamt : null;
      const fremd = zl.regeln.filter((r) => !gibt(r));
      if (eigeneUngelesen(zl.regeln, G, aufgaben)) return { ...basis, stand: "nicht_gemessen", grund: "Das ist noch nicht geprüft." };
      if (G && fremd.length) {
        if (fremd.some((r) => !(G[r] && G[r].gemessen === true && Array.isArray(G[r].treffer)))) {
          return { ...basis, stand: "nicht_gemessen", gesamt: true, grund: "Der Fall liegt bei einem anderen Profil und wird dort gezählt." };
        }
        faelle.push(...fremd.flatMap((r) => G[r].treffer));
        basis.gesamt = true;
      } else if (!zl.regeln.some((r) => gibt(r))) return { ...basis, stand: "nicht_gemessen", grund: "Der Katalog gibt diesem Profil den Fall nicht mehr." };
      faelle.push(...aufgaben.filter((a) => zl.regeln.includes(a.regel) && gibt(a.regel)));
      messbar = true;
    }
    if (quelle) {
      const m = QUELLEN_MESSEN[quelle] ? QUELLEN_MESSEN[quelle](quellen[quelle], { heute, einsaetze }) : null;
      if (m) { faelle.push(...m.faelle); messbar = true; }
      else if (!zl.regeln.length) return { ...basis, stand: "nicht_gemessen", grund: "Die Quelle ist gerade nicht gelesen." };
    }
    if (mdef) {
      const m = messungFaelle(mdef, M);
      const qz = quelleZeile(mdef, m);
      basis.grund = qz; basis.quelle = mdef.quelle; basis.gesten = [];
      if (!m) { if (!zl.regeln.length) return { ...basis, stand: "nicht_gemessen", grund: `${qz} · gerade nicht gelesen` }; }
      else if (m.leer) { if (!zl.regeln.length) return { ...basis, stand: "nicht_gemessen", leerGelesen: true, grund: `${nochKeineMessung(m.seit)} · ${qz}` }; }   // leerGelesen (JUMEAU-2, 24.12.) : la source est LUE et vide ; le titre ne dit pas « nicht gemessen »
      else { faelle.push(...m.faelle); messbar = true; basis.gesten = offeneGesten(m.faelle); }
    }
    if (!messbar) return { ...basis, stand: "nicht_gemessen" };
    let spaet = 0, imTakt = 0, unbekannt = 0, stunden = null, art = null; const einmal = {};   // C2-BAUSTELLE-GANZ 23.12. : une Schicht une seule fois, comme les tuiles (hotfix:stunden_einmal_1215)
    const RANG = { gemessen: 0, plan: 1, geschaetzt: 2 };
    // Ligne 198 : sous la clé, un profil de condition juge chaque cas relié au plan sur la Frist DESCENDUE du plan.
    const ausPlan = !!(M && PROFIL_REGELKREISE[profil] && PROFIL_REGELKREISE[profil].bedingung && zl.regeln.length);
    let planN = 0, festN = 0;
    for (const f of faelle) {
      const pf = ausPlan ? planFrist(f, einsaetze, heute) : null;
      if (ausPlan) { if (pf) planN += anzahl(f); else festN += anzahl(f); }
      const fp = q1KonzeptAn() ? [f && f.projekt, f && f.baustelle].filter(Boolean) : [];   // Q1 #67 : la Frist du projet du fait ; AUS : la même pour tous
      const s = pf ? { spaet: heute >= pf.frist, unbekannt: false } : istSpaet(f, fp.length ? (schwelleFuer(profil, zl.id, ctx.fristen, fp) || schwelle) : schwelle, { heute, jetzt: ctx.jetzt });
      const n = anzahl(f);
      if (!s.spaet) { imTakt += n; continue; }
      spaet += n; if (s.unbekannt) unbekannt += n;
      const hh = stundenVoll(f, einsaetze);
      if (hh) { stunden = stundenEinmalAn() ? ausnahmeDazu(einmal, f, einsaetze, hh) : R1((stunden || 0) + hh.h); art = art == null || RANG[hh.art] > RANG[art] ? hh.art : art; if (f.id) gezaehlt.set(f.id, { f, hh }); }
    }
    if (ausPlan && planN) {
      const fz = `Frist aus dem Plan: 1 Werktag vor der ersten betroffenen Schicht (${planN} ${planN === 1 ? "Fall" : "Fälle"})${festN ? ` · feste Frist des Konzepts (${festN} ${festN === 1 ? "Fall" : "Fälle"} ohne Schicht)` : ""}`;
      basis.grund = basis.grund ? `${fz} · ${basis.grund}` : fz;
      basis.sollQuelle = "plan";
    }
    const erlaubt = profilzielErlaubt(ctx.profilSoll, profil, zl.id);   // fix:profilziel_wirkt_1223 : le Soll du profil ; AUS ou rien de réglé : 0, d'hier
    if (erlaubt) basis.erlaubt = erlaubt;
    return { ...basis, stand: spaet > erlaubt ? "abweichung" : "erreicht", faelle: spaet + imTakt, spaet, imTakt, unbekannt, stunden, stundenArt: art };
  });
  if (q1KonzeptAn()) for (const z of ziele) { const zl = d.ziele.find((x) => x.id === z.id); z.hebel = zielHebel(profil, z.id, { profilHebel: HEBEL[profil], regeln: zl ? zl.regeln : [] }); z.ohneHebel = !z.hebel.length; }   // Q1 #22 : les leviers de CET objectif ; AUS : rien — N2 13.12 : un objectif de la MESURE (extraZiele, regeln: []) n'est pas dans d.ziele (q1 + messung allumées : TypeError, écran d'erreur)
  let stunden = null, stundenArt = null; const einmalAlle = {};
  for (const { f, hh } of gezaehlt.values()) { stunden = stundenEinmalAn() ? ausnahmeDazu(einmalAlle, f, einsaetze, hh) : R1((stunden || 0) + hh.h); if (stundenArt !== "geschaetzt") stundenArt = hh.art === "geschaetzt" ? "geschaetzt" : (stundenArt || hh.art); }
  const faelle = aufgaben.reduce((s, a) => s + anzahl(a), 0);
  // MESURE (Z1 13:45, suite de la ligne 198 ; clé zwilling:messung_alles_1213) : « Jetzt zuerst » range d'abord les cas en
  // retard ou dont la Frist tombe — Frist du plan (0), puis Frist fixe (1) —, puis ceux encore dans les temps (2) ; ensuite
  // seulement par heures. Un cas dans les temps ne passe jamais devant un cas en retard. AUS (M null) : le tri d'hier.
  const dringRang = (a) => {
    if (!M) return 0;
    const zl = d.ziele.find((z) => z.regeln.includes(a.regel));
    const pf = PROFIL_REGELKREISE[profil] && PROFIL_REGELKREISE[profil].bedingung && zl ? planFrist(a, einsaetze, heute) : null;
    if (pf) return heute >= pf.frist ? 0 : 2;
    if (!zl) return 1;
    const sw = schwelleFuer(profil, zl.id, ctx.fristen) || (MESSUNG_SCHWELLEN[`${profil}:${zl.id}`] ? { ...MESSUNG_SCHWELLEN[`${profil}:${zl.id}`] } : null);
    return istSpaet(a, sw, { heute, jetzt: ctx.jetzt }).spaet ? 1 : 2;
  };
  // lot 9 n°105 (concept:v2_ordnung_regel_1220, AUS : rien) : le MOTIF du rang ci-dessus, pour l'écran (aucune règle nouvelle)
  const ordnungAn = (() => { try { return schalterAn(V2_ORDNUNG_REGEL_SCHALTER) === true; } catch { return false; } })();
  const ordnungVon = (a, dr) => {
    const zl = d.ziele.find((z) => z.regeln.includes(a.regel));
    const pf = M && PROFIL_REGELKREISE[profil] && PROFIL_REGELKREISE[profil].bedingung && zl ? planFrist(a, einsaetze, heute) : null;
    const art = !M ? "takt" : pf ? (dr === 0 ? "plan" : "plan_takt") : !zl ? "ohne_ziel" : dr === 1 ? "spaet" : "takt";
    return { rang: dr, art, frist: pf ? pf.frist : null, schicht: pf ? pf.schicht : null };
  };
  const sortiert = aufgaben.map((a) => ({ a, hh: stundenVoll(a, einsaetze), dr: dringRang(a) }))
    .sort((x, y) => ((y.hh ? y.hh.h : -1) - (x.hh ? x.hh.h : -1)) || ((y.a.rang || 0) - (x.a.rang || 0)) || String(x.a.id).localeCompare(String(y.a.id)));
  // Q1 #47 : le goulot d'abord (clé q1) ; puis (MESURE, clé messung) l'urgence d'abord — tri stable : dans un même rang,
  // l'ordre du goulot et des heures reste. AUS des deux : le tri d'hier.
  const aktionen = (ctx.engpass && q1KonzeptAn() ? nachEngpass(sortiert, ctx.engpass, (x) => x.a.regel) : sortiert).slice().sort((x, y) => (nurSehenRang(x.a) - nurSehenRang(y.a)) || (x.dr - y.dr))
    .slice(0, 3)
    .map(({ a, hh, dr }) => ({ id: a.id, regel: a.regel, text: a.text, anzahl: anzahl(a), stunden: hh ? hh.h : null, stundenArt: hh ? hh.art : null, aktion: a.aktion || null, ...(a.nurSehen ? { nurSehen: true } : null),   // A2 n° 63
      ...(ordnungAn ? { ordnung: ordnungVon(a, dr), wo: aktionWo(a), fall: a } : {}) }));   // lot 9 n°105 (concept:v2_ordnung_regel_1220) ; AUS : rien d'ajouté
  const alleWahr = gelesen && !aufgaben.length && !stumm.size && ziele.every((x) => x.stand === "erreicht");
  return { profil, rolle: d.def.rolle, glied: d.def.glied || null, glieder: d.def.glieder || (d.def.glied ? [d.def.glied] : []), bedingung: d.def.bedingung || null,
    regler: d.def.regler === true, gelesen, ziele, stunden, stundenArt, faelle, aktionen, hebel: q1KonzeptAn() ? hebelMitGeste(HEBEL[profil]) : (HEBEL[profil] || []), gewicht: ctx.gewicht || null, alleWahr,
    ...(M ? { messung: true } : {}),
    ...(ordnungAn ? { ordnungRegel: ordnungRegelText({ messung: !!M, engpass: !!(ctx.engpass && q1KonzeptAn()) }) } : {}) };   // lot 9 n°105 ; AUS : rien
}
/** A1 (24.12) : où, quand, qui — deux lignes « Fahrzeug fehlt im Wochenplan » se distinguent enfin. */
const aktionWo = (a) => [a.baustelle, isoTag(a.tag) ? `${isoTag(a.tag).slice(8, 10)}.${isoTag(a.tag).slice(5, 7)}.${isoTag(a.tag).slice(0, 4)}` : "", a.person].map((x) => String(x == null ? "" : x).trim()).filter(Boolean).join(" · ");
import { stundenEinmalAn, ausnahmeDazu } from "./stundenEinmal.js"; import { hebelMitGeste, zielHebel, zielSollGrund } from "../q1Konzept/aktoren.js";   // Q1 #17 (zwilling:q1_konzept_1213) : le levier vers un geste ; AUS : rien
/** Q1 #22 (zwilling:q1_konzept_1213) : le refus de poser un Soll (Frist « objektiv ») sur un objectif sans levier. AUS ou autre sorte : null. */
export function zielOhneHebelGrund(art, element) {
  if (!q1KonzeptAn() || art !== "objektiv") return null;
  return zielSollGrund(element, { regelkreise: PROFIL_REGELKREISE, hebel: HEBEL });
}
