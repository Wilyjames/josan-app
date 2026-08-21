// ============================================================
//  Module chat — logique PURE (PLAN-V2 §2.8, §7-P6 ; Wortlaut §4).
//
//  CORRECTION MAJEURE 18.07 : le chat du Mitarbeiter se regroupe PAR SCHICHT
//  (les personnes planifiées sur le MÊME Schicht que lui — l'équipe de ce
//  Schicht précis), et NON PLUS par Kalenderwoche (« ce qui ne fait pas sens »,
//  docs/ANFORDERUNGEN-WORTLAUT.md l.141). Chaque Schicht porte :
//    • un chat de GROUPE avec l'équipe planifiée sur CE Schicht ;
//    • la possibilité d'écrire en PRIVÉ à une personne planifiée avec lui.
//
//  L'identité d'un Schicht suit celle du reste de l'app (woche.js) : un
//  (Woche, block, Wochentag). L'équipe = tous les Einsätze de ce (block, tag)
//  — exactement le miroir des `zuweisungen` d'un `schichten` côté base (le
//  trigger schicht_team_sync garantit la même appartenance en mode tables).
//
//  Ces fonctions sont testables sans React ni base.
// ============================================================
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay, DAYS_S } from "../../lib/dates.js";
import { slug, clean, gleicherName } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";

// ------------------------------------------------------------
//  Identités de conversation (stables, sûres pour clé KV / topic broadcast)
// ------------------------------------------------------------
/** Id logique du chat de GROUPE d'un Schicht (Woche.tag, block, Wochentag). */
export const schichtKonvId = (weekTag, block, tag) =>
  `s_${slug(weekTag)}_b${block}_t${tag}`;

/** Id logique d'une conversation PRIVÉE entre deux membres d'un Schicht.
 *  Symétrique (les deux participants calculent le même id). */
export function direktKonvId(schichtId, nameA, nameB) {
  const paar = [slug(nameA), slug(nameB)].sort().join("__");
  return `d_${schichtId}_${paar}`;
}

// ------------------------------------------------------------
//  Équipe d'un Schicht
// ------------------------------------------------------------
/** Membres (dédupliqués) planifiés sur ce Schicht (block, tag) d'une semaine.
 *  Retour : [{ name, funktion, auto }] trié par nom. */
export function schichtTeam(week, block, tag) {
  const seen = new Map();
  for (const e of weekEinsaetze(week)) {
    if (e.block !== block || e.tag !== tag) continue;
    if (!e.name) continue;
    if (!seen.has(e.name)) seen.set(e.name, { name: e.name, funktion: e.funktion || "", auto: !!e.auto });
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}

// ------------------------------------------------------------
//  Schichten d'un Mitarbeiter (remplace le regroupement par Kalenderwoche)
// ------------------------------------------------------------
/** Tous les Schichten sur lesquels `name` est planifié, à travers les semaines.
 *  Un objet par (Woche, block, Wochentag) — c'est l'unité de chat.
 *  `heute` (Date, minuit) : sert à dériver le cycle de vie sans base (un Schicht
 *  dont la date est passée est ARCHIVÉ = lecture seule ; en mode tables la
 *  vérité vient de konversationen.status via le trigger de clôture).
 *  Retour trié : à venir d'abord (le plus proche en tête), passés ensuite. */
export function maSchichten(data, name, heute = todayMitternacht()) {
  if (!data || !Array.isArray(data.weeks) || !name) return [];
  const out = [];
  data.weeks.forEach((week, wi) => {
    const E = weekEinsaetze(week);
    // n°320 : quels fils de Schicht ce salarié voit — cellule (déjà `clean`)
    // contre nom canonique (brut).
    const meins = E.filter((e) => gleicherName(e.name, name));
    const gesehen = new Set();
    for (const e of meins) {
      const cle = `${e.block}|${e.tag}`;
      if (gesehen.has(cle)) continue;
      gesehen.add(cle);
      const team = schichtTeam(week, e.block, e.tag);
      const datum = dayDate(week.monday, e.tag);
      const archiviert = datum ? datum.getTime() < heute.getTime() : false;
      out.push({
        id: schichtKonvId(week.tag, e.block, e.tag),
        weekTag: week.tag,
        wi,
        block: e.block,
        tag: e.tag,
        monday: week.monday,
        datum,
        datumISO: datum ? isoDay(datum) : "",
        wochentag: DAYS_S[e.tag] || "",
        baustelle: e.baustelle || "—",
        uhrzeit: e.uhrzeit || "",
        funktion: e.funktion || "",
        status: e.status || "",
        team,
        teamOhneMich: team.filter((m) => !gleicherName(m.name, name)),
        archiviert,
      });
    }
  });
  // À venir (asc) puis passés (desc) — le prochain Schicht en tête.
  return out.sort((a, b) => {
    const ta = a.datum ? a.datum.getTime() : 0, tb = b.datum ? b.datum.getTime() : 0;
    const jetzt = heute.getTime();
    const aFut = ta >= jetzt, bFut = tb >= jetzt;
    if (aFut !== bFut) return aFut ? -1 : 1;
    return aFut ? ta - tb : tb - ta;
  });
}

// ------------------------------------------------------------
//  Regroupement par BAUSTELLE (Wortlaut 19.07 : « un fil par Baustelle »)
// ------------------------------------------------------------
/** Id logique du chat de GROUPE d'une Baustelle (toutes les journées du block
 *  d'une semaine partagent UN seul fil). */
export const baustelleKonvId = (weekTag, block) => `b_${slug(weekTag)}_b${block}`;

/** Équipe (dédupliquée) de TOUTE la Baustelle (union sur les 7 jours du block). */
export function baustelleTeam(week, block) {
  const seen = new Map();
  for (const e of weekEinsaetze(week)) {
    if (e.block !== block || !e.name) continue;
    if (!seen.has(e.name)) seen.set(e.name, { name: e.name, funktion: e.funktion || "", auto: !!e.auto });
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function zeitraumLabelVon(von, bis) {
  const j = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
  if (!von) return "";
  if (!bis || von.getTime() === bis.getTime()) return j(von);
  return `${j(von)} – ${j(bis)}`;
}

/** Les BAUSTELLEN sur lesquelles `name` est planifié — UN fil par Baustelle
 *  (block × semaine), regroupant toutes ses journées. Équipe = union des jours,
 *  Zeitraum von→bis, archivée si TOUTES ses journées sont passées. */
export function maBaustellen(data, name, heute = todayMitternacht()) {
  const schichten = maSchichten(data, name, heute);
  const grp = new Map();
  for (const s of schichten) {
    const key = `${s.weekTag}|${s.block}`;
    let g = grp.get(key);
    if (!g) {
      g = { id: baustelleKonvId(s.weekTag, s.block), weekTag: s.weekTag, wi: s.wi, block: s.block,
        monday: s.monday, baustelle: s.baustelle, uhrzeit: s.uhrzeit || "",
        teamMap: new Map(), tage: [], daten: [], archiviert: true };
      grp.set(key, g);
    }
    for (const m of s.team) if (!g.teamMap.has(m.name)) g.teamMap.set(m.name, m);
    g.tage.push(s.tag);
    if (s.datum) g.daten.push(s.datum);
    if (!s.archiviert) g.archiviert = false;
    if (!g.uhrzeit && s.uhrzeit) g.uhrzeit = s.uhrzeit;
  }
  const out = [];
  for (const g of grp.values()) {
    const team = [...g.teamMap.values()].sort((a, b) => a.name.localeCompare(b.name));
    const daten = g.daten.slice().sort((a, b) => a - b);
    const von = daten[0] || null, bis = daten[daten.length - 1] || null;
    out.push({
      id: g.id, weekTag: g.weekTag, wi: g.wi, block: g.block, monday: g.monday,
      baustelle: g.baustelle, uhrzeit: g.uhrzeit,
      von, bis, vonISO: von ? isoDay(von) : "", bisISO: bis ? isoDay(bis) : "",
      anzahlTage: g.tage.length, zeitraumLabel: zeitraumLabelVon(von, bis),
      team, teamOhneMich: team.filter((m) => !gleicherName(m.name, name)), archiviert: g.archiviert,
    });
  }
  const jetzt = heute.getTime();
  return out.sort((a, b) => {
    const ta = a.von ? a.von.getTime() : 0, tb = b.von ? b.von.getTime() : 0;
    const aFut = (a.bis ? a.bis.getTime() : ta) >= jetzt, bFut = (b.bis ? b.bis.getTime() : tb) >= jetzt;
    if (aFut !== bFut) return aFut ? -1 : 1;
    return aFut ? ta - tb : tb - ta;
  });
}

// ------------------------------------------------------------
//  Messages
// ------------------------------------------------------------
/** Fabrique un message de chat normalisé (groupe ou privé). `dateiId` référence
 *  une pièce jointe (photo d'accès, LN, défaut matériel) stockée via saveFile. */
export function baueChatNachricht({ id, text, vonName, vonId, vonRolle, ts, dateiName, dateiId, gepinnt } = {}) {
  return {
    id: id || "c-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
    text: clean(text),
    vonName: vonName || "—",
    vonId: vonId || null,
    vonRolle: vonRolle || null,
    ts: ts || new Date().toISOString(),
    dateiName: dateiName || null,
    dateiId: dateiId || null,
    gepinnt: !!gepinnt,
    gelesenVon: [],
  };
}

/** Messages triés du plus ancien au plus récent (affichage type chat). */
export function sortNachrichten(store) {
  const arr = (store && Array.isArray(store.messages) ? store.messages : []).slice();
  arr.sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
  return arr;
}

/** Bilan non-lus pour `michId` : un message qu'il a écrit n'est jamais non-lu ;
 *  un message qu'il a déjà lu (gelesenVon) non plus. */
export function chatBilanz(store, michId = null) {
  const msgs = sortNachrichten(store);
  let ungelesen = 0;
  for (const m of msgs) {
    if (michId && m.vonId === michId) continue;
    const gel = m.gelesenVon || [];
    if (!michId || !gel.includes(michId)) ungelesen++;
  }
  return { gesamt: msgs.length, ungelesen };
}

// ------------------------------------------------------------
//  Résolution d'un partenaire de conversation privée
// ------------------------------------------------------------
/** Depuis la fiche équipe d'un Schicht : infos du collègue à écrire en privé. */
export function partnerAus(data, partnerName) {
  const m = maByName(data && data.stammdaten, partnerName);
  return {
    name: partnerName,
    id: (m && m.id) || slug(partnerName),
    tel: (m && m.tel) || "",
    mail: (m && m.email) || "",
    sprache: (m && m.sprache) || "de",
  };
}

// ------------------------------------------------------------
//  Divers
// ------------------------------------------------------------
export function todayMitternacht() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
