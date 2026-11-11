// ============================================================
//  L3b · 01.10.2026 — LE RADAR DES LN ATTENDUS (concept Postfach v1, §7).
//  (Wortlaut 266 ; Wortlaut 274 : la version 1 fait foi ; Wortlaut 276 : tous
//  les concepts s'exécutent jusqu'au bout.)
//
//  Le §7, mot pour mot, là où il commande : « Une attente est un objet de
//  travail lié au chantier et aux Schichten ; elle n'est jamais un faux
//  document. » « La prestation réalisée ou la confirmation du manager établit
//  cette attente ; une Schicht seulement planifiée reste « attente à
//  confirmer ». Les annulations et modifications du plan réexaminent les
//  attentes, avec trace. Aucune obligation n'est déduite de la simple présence
//  d'un nom dans le calendrier. »
//
//  ============================================================
//  CE QUE CE FICHIER AJOUTE AU PALIER 2, ET RIEN DE PLUS.
//  L3 avait livré la LECTURE (`postfach.js#attentenAusPlan`, `deckung`,
//  `kwSchliessbar`) et laissé sa source à `null` dans les deux hôtes, parce
//  que le plan ne dit que le prévu. Ici :
//   ① LA SOURCE : les Schichten du plan, chacune par son `sid` (F1), avec le
//     CONSTAT de l'Einsatzleitung quand il existe (`durchgefuehrt`, couche
//     « befund ») — c'est « la prestation réalisée » du concept ;
//   ② LA CONFIRMATION DU MANAGER, lue dans le magasin du Postfach
//     (`state:ln_postfach`, champ `erwartungen`) où la porte
//     `lnPostfachRepository.erwartungBestaetigen` l'écrit avec son auteur, sa
//     date et son motif ;
//   ③ LA TRACE DU PLAN : une attente confirmée dont la Schicht a été annulée
//     ou a disparu ne s'efface pas, elle se montre « entfallen » avec la
//     raison, et elle ne compte plus ;
//   ④ LE RÉEXAMEN D'UNE SEMAINE CLOSE : une pièce tardive, une réaffectation
//     ou une correction ouvre une DEMANDE de réexamen, sans effacer la
//     décision de clôture.
//
//  ============================================================
//  CE QUI LANCE CES RÈGLES, ET QUI REÇOIT LEUR RÉSULTAT.
//   · `schichtenAusWochen` est lancée par les deux hôtes du Postfach
//     (`LnManagementView.jsx`, `BaustellenPostfach.jsx`) avec les semaines du
//     plan et `weekEinsaetze` ; son résultat descend en prop `schichten` dans
//     `LnPostfach.jsx`.
//   · `erwartungenBilden` est lancée par `LnPostfach.jsx` avec ces Schichten
//     et les confirmations lues par `lnPostfachRepository.list()` ; elle
//     nourrit `attentenAusPlan` puis `deckung`, que lisent la vue
//     « Deckung », la file (`postfachQuellen`) et la clôture.
//   · `kwNachpruefung` est lancée par la vue « Deckung » pour la semaine
//     désignée ; elle reçoit la clôture enregistrée et rend la demande de
//     réexamen que l'écran affiche à côté du bouton « wieder öffnen ».
//
//  CE FICHIER EST PUR : aucune I/O, aucune horloge. Les semaines, les
//  einsätze et les décisions arrivent de l'appelant ; `null` y veut dire
//  « pas lu », jamais « vide ».
// ============================================================
import { dayDate, isoDay, berlinTag } from "../../lib/dates.js";
import { sidFuer } from "../../lib/schichtId.js";
import { kwVonIso, isoVonTag, NICHT_GEMESSEN } from "./postfach.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** QUI a établi une attente. Deux voies, et deux seulement (§7). */
export const BESTAETIGT_DURCH = Object.freeze({ BEFUND: "befund", MANAGER: "manager" });

/** Les deux décisions du manager sur une attente, inscrites au magasin. */
export const ERWARTUNG_ENTSCHEIDUNG = Object.freeze({
  BESTAETIGT: "bestaetigt",
  ZURUECKGENOMMEN: "zurueckgenommen",
});

/** Pourquoi une attente confirmée ne compte plus. */
export const ENTFALL_GRUND = Object.freeze({
  STORNIERT: "storniert",
  NICHT_MEHR_IM_PLAN: "nicht_mehr_im_plan",
});
export const ENTFALL_TEXT = Object.freeze({
  [ENTFALL_GRUND.STORNIERT]: "Schicht storniert — die bestätigte Erwartung entfällt",
  [ENTFALL_GRUND.NICHT_MEHR_IM_PLAN]: "Schicht nicht mehr im Plan — die bestätigte Erwartung entfällt",
});

// ------------------------------------------------------------
//  ① LA SOURCE : LES SCHICHTEN DU PLAN.
// ------------------------------------------------------------
/**
 *  `schichtenAusWochen(weeks, { einsaetzeVon })`
 *
 *  Rend une ligne par CELLULE de jour planifiée — la même condition que
 *  `lnManagementListe` et `weekEinsaetze` (horaire, client, A-Nummer ou
 *  titre) —, ou `null` quand les semaines ne sont pas lues.
 *
 *  `durchgefuehrt` a TROIS valeurs : `true` quand au moins un Einsatz de la
 *  cellule porte le constat positif de l'Einsatzleitung ; `false` quand les
 *  einsätze ont été lus et qu'aucun ne le porte ; `null` quand l'appelant n'a
 *  pas fourni de quoi les lire. Un constat absent n'est pas un constat
 *  négatif, et une source non lue n'est pas « rien de fait ».
 */
export function schichtenAusWochen(weeks, { einsaetzeVon = null } = {}) {
  if (!Array.isArray(weeks)) return null;
  const out = [];
  for (const w of weeks) {
    if (!w || !Array.isArray(w.blocks)) continue;
    const wtag = txt(w.tag);
    let einsaetze = null;
    if (typeof einsaetzeVon === "function") {
      try { const r = einsaetzeVon(w); einsaetze = Array.isArray(r) ? r : null; } catch { einsaetze = null; }
    }
    w.blocks.forEach((b, bi) => {
      if (!b) return;
      const titel = (Array.isArray(b.titles) ? b.titles : []).map(txt).find(Boolean) || "";
      const tage = Array.isArray(b.days) ? b.days : [];
      for (let d = 0; d < 7; d += 1) {
        const D = tage[d] || {};
        const tagTitel = Array.isArray(b.titles) ? txt(b.titles[d]) : "";
        if (!(txt(D.uhrzeit) || txt(D.kunde) || txt(D.anr) || tagTitel)) continue;
        const datum = isoDay(dayDate(w.monday, d));
        if (!datum) continue;
        const dieZelle = einsaetze ? einsaetze.filter((e) => e && e.block === bi && e.tag === d) : null;
        out.push({
          sid: sidFuer(D.sid, wtag, bi, d),
          schluessel: `${wtag}|${bi}|${d}`,
          baustelleKey: `${wtag}|${bi}`,
          baustelle: tagTitel || titel || null,
          kunde: txt(D.kunde) || null,
          anr: txt(D.anr) || null,
          datum,
          status: txt(D.status) || null,
          storniert: txt(D.status) === "Storniert",
          durchgefuehrt: dieZelle === null ? null : dieZelle.some((e) => e.durchgefuehrt === true),
        });
      }
    });
  }
  return out.sort((a, b) => a.datum.localeCompare(b.datum) || a.sid.localeCompare(b.sid));
}

// ------------------------------------------------------------
//  ② + ③ LES ATTENTES : LE CONSTAT, LA CONFIRMATION, LA TRACE.
// ------------------------------------------------------------
/** La DERNIÈRE décision du manager par Schicht. Le journal est ajouté en fin
 *  (`[...liste, eintrag]`) : à date égale, son rang tranche, comme pour les
 *  décisions d'un document (`postfach.js#spaeterAls`). */
export function letzteEntscheidungJeSid(entscheidungen) {
  const m = new Map();
  const liste = Array.isArray(entscheidungen) ? entscheidungen : [];
  liste.forEach((e, i) => {
    if (!e || !txt(e.sid) || !Object.values(ERWARTUNG_ENTSCHEIDUNG).includes(e.art)) return;
    const vorher = m.get(txt(e.sid));
    if (!vorher || String(e.am || "") > String(vorher.e.am || "")
      || (String(e.am || "") === String(vorher.e.am || "") && i > vorher.i)) {
      m.set(txt(e.sid), { e, i });
    }
  });
  return new Map([...m.entries()].map(([k, v]) => [k, v.e]));
}

/**
 *  `erwartungenBilden(schichten, entscheidungen)`
 *
 *  `schichten` vient de `schichtenAusWochen` (ou `null` : non lu) ;
 *  `entscheidungen` est la liste `erwartungen` du magasin du Postfach (ou
 *  `null` : non lue). Rend `{ zeilen, entfallen, entscheidungenGelesen }`,
 *  ou `null` quand le plan n'est pas lu.
 *
 *  `zeilen` a la forme que `attentenAusPlan` lit. Une Schicht est CONFIRMÉE
 *  quand la prestation est constatée (`durchgefuehrt === true`) ou quand la
 *  dernière décision du manager la confirme. Une décision de retrait ne
 *  défait PAS un constat : le manager ne peut pas dire qu'une prestation
 *  constatée n'a pas eu lieu — il la corrige à la Durchführung, qui est sa
 *  propre porte.
 *
 *  `entfallen` est la TRACE : chaque confirmation du manager dont la Schicht
 *  est annulée ou a quitté le plan. Elle ne compte plus, et elle se montre.
 */
export function erwartungenBilden(schichten, entscheidungen = null) {
  if (!Array.isArray(schichten)) return null;
  const gelesen = Array.isArray(entscheidungen);
  const letzte = letzteEntscheidungJeSid(gelesen ? entscheidungen : []);
  const imPlan = new Map(schichten.filter((s) => s && txt(s.sid)).map((s) => [txt(s.sid), s]));

  const zeilen = schichten.filter((s) => s && txt(s.sid)).map((s) => {
    const m = letzte.get(txt(s.sid)) || null;
    const manager = !!(m && m.art === ERWARTUNG_ENTSCHEIDUNG.BESTAETIGT);
    const befund = s.durchgefuehrt === true;
    return {
      ...s,
      bestaetigt: befund || manager,
      bestaetigtDurch: befund ? BESTAETIGT_DURCH.BEFUND : (manager ? BESTAETIGT_DURCH.MANAGER : null),
      managerEntscheidung: m ? { art: m.art, am: m.am || null, von: m.von || null, grund: m.grund || null } : null,
    };
  });

  const entfallen = [];
  for (const [sid, m] of letzte.entries()) {
    if (m.art !== ERWARTUNG_ENTSCHEIDUNG.BESTAETIGT) continue;
    const s = imPlan.get(sid);
    const grund = !s ? ENTFALL_GRUND.NICHT_MEHR_IM_PLAN : (s.storniert ? ENTFALL_GRUND.STORNIERT : null);
    if (!grund) continue;
    entfallen.push({
      sid, grund, text: ENTFALL_TEXT[grund],
      datum: txt(m.datum) || (s ? s.datum : null),
      baustelleKey: txt(m.baustelleKey) || (s ? s.baustelleKey : null),
      bestaetigtAm: m.am || null, bestaetigtVon: m.von || null,
    });
  }
  entfallen.sort((a, b) => String(a.datum || "").localeCompare(String(b.datum || "")) || a.sid.localeCompare(b.sid));
  return { zeilen, entfallen, entscheidungenGelesen: gelesen };
}

// ------------------------------------------------------------
//  ④ LE RÉEXAMEN D'UNE SEMAINE CLOSE.
// ------------------------------------------------------------
/** Les sept jours d'une semaine `2026-KW40`, du lundi au dimanche, ou `[]`. */
export function tageDerKw(kw) {
  const m = /^(\d{4})-KW(\d{2})$/.exec(txt(kw));
  if (!m) return [];
  const jahr = Number(m[1]);
  const woche = Number(m[2]);
  // Le 4 janvier est toujours dans la semaine 1 : son lundi ouvre l'année ISO.
  const vier = new Date(jahr, 0, 4, 12, 0, 0, 0);
  const montag = new Date(vier.getTime());
  montag.setDate(vier.getDate() - ((vier.getDay() + 6) % 7) + (woche - 1) * 7);
  const out = [];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(montag.getTime());
    d.setDate(montag.getDate() + i);
    out.push(isoVonTag(d));
  }
  // Une semaine 53 qui n'existe pas glisse dans l'année suivante : on la
  // refuse plutôt que de rendre les jours d'une autre semaine.
  const k = kwVonIso(out[0]);
  return k && k.schluessel === txt(kw) ? out : [];
}

export const NACHPRUEFUNG = Object.freeze({
  SPAETES_STUECK: "spaetes_stueck",
  UMORDNUNG: "umordnung",
  KORREKTUR: "korrektur",
  OFFENE_ERWARTUNG: "offene_erwartung",
});
export const NACHPRUEFUNG_TEXT = Object.freeze({
  [NACHPRUEFUNG.SPAETES_STUECK]: "Nach dem Abschluss ist ein Nachweis für diese Woche eingegangen",
  [NACHPRUEFUNG.UMORDNUNG]: "Nach dem Abschluss wurde ein Nachweis dieser Woche umgeordnet",
  [NACHPRUEFUNG.KORREKTUR]: "Nach dem Abschluss wurde eine Korrektur angefordert",
  [NACHPRUEFUNG.OFFENE_ERWARTUNG]: "Eine bestätigte Erwartung dieser Woche ist wieder offen",
});

/**
 *  `kwNachpruefung(abschluss, { dossiers, deckungsStand })`
 *
 *  « Une pièce tardive, une réaffectation ou une correction ouvre une demande
 *  de réexamen ; elle n'efface pas la décision de clôture précédente. »
 *
 *  Rend `null` quand il n'y a pas de clôture en vigueur (rien à réexaminer),
 *  sinon `{ noetig, gruende, abschluss }`. Chaque motif nomme les dossiers ou
 *  les Schichten qui le portent. La fonction ne ROUVRE rien : la réouverture
 *  est la porte `kwOeffnen`, un geste humain avec son motif.
 *
 *  `dossiers` à `null` (non lus) : la demande est `null` aussi, parce qu'on
 *  ne peut pas dire qu'aucune pièce tardive n'est arrivée.
 */
export function kwNachpruefung(abschluss, { dossiers = null, deckungsStand = null } = {}) {
  if (!abschluss || abschluss.wiedereroeffnetAm || !txt(abschluss.am)) return null;
  if (!Array.isArray(dossiers)) return { noetig: null, grund: NICHT_GEMESSEN, gruende: null, abschluss };
  const tage = new Set(tageDerKw(abschluss.kw));
  const nach = (am) => !!txt(am) && String(am) > String(abschluss.am);
  const betrifft = (d) => (Array.isArray(d.tage) && d.tage.some((t) => tage.has(t)))
    || (!d.zeitraumBestaetigt && tage.has(berlinTag(d.empfangAm)));

  const gruende = [];
  const spaet = dossiers.filter((d) => betrifft(d) && nach(d.empfangAm)).map((d) => d.id);
  if (spaet.length) gruende.push({ code: NACHPRUEFUNG.SPAETES_STUECK, text: NACHPRUEFUNG_TEXT.spaetes_stueck, ids: spaet });
  const umgeordnet = dossiers.filter((d) => betrifft(d) && d.zuordnungZuletzt && nach(d.zuordnungZuletzt.am))
    .map((d) => d.id);
  if (umgeordnet.length) gruende.push({ code: NACHPRUEFUNG.UMORDNUNG, text: NACHPRUEFUNG_TEXT.umordnung, ids: umgeordnet });
  const korrigiert = dossiers.filter((d) => betrifft(d) && d.kontrolle
    && d.kontrolle.stand === "korrektur" && nach(d.kontrolle.am)).map((d) => d.id);
  if (korrigiert.length) gruende.push({ code: NACHPRUEFUNG.KORREKTUR, text: NACHPRUEFUNG_TEXT.korrektur, ids: korrigiert });
  if (deckungsStand && deckungsStand.gemessen && Array.isArray(deckungsStand.erwartungen)) {
    const ausgenommen = new Set((abschluss.ausnahmen || []).map((a) => txt(a.sid)));
    const offen = deckungsStand.erwartungen.filter((e) => e.bestaetigt && tage.has(e.datum)
      && e.stand !== "gedeckt" && e.stand !== "ausnahme" && !ausgenommen.has(e.sid)).map((e) => e.sid);
    if (offen.length) gruende.push({ code: NACHPRUEFUNG.OFFENE_ERWARTUNG, text: NACHPRUEFUNG_TEXT.offene_erwartung, ids: offen });
  }
  return { noetig: gruende.length > 0, grund: null, gruende, abschluss };
}
