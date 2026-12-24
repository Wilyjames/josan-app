// ============================================================
//  SMART v2 · 07.10.2026 — LE BEIFAHRER DU WOCHENPLAN : CE QUE LA BANDE
//  « JOSAN DENKT MIT » DIT PENDANT QU'ON POSE UN KASTEN.
//  (Concept Assistent V5 + SMART, version 2, §7.4.7 ; Wortlaut 374, 376,
//  378, 381 et 387.)
//
//  Le §7.4.7, mot pour mot : « Pendant qu'on pose un Kasten, la bande dit :
//  repos trop court, pièce qui expire avant la Schicht (Vorschau),
//  Doppelschicht, Schicht incomplète (rouge foncé), logement non réservé pour
//  un chantier éloigné, trajet sans place, véhicule sans protocole, leçon du
//  chantier (Erfahrung). »
//
//  CE FICHIER N'ÉTABLIT AUCUN FAIT. Chaque phrase vient d'un juge qui sert
//  déjà un écran, appelé aux mêmes arguments :
//    · le repos et le plafond du jour : `arbzgMessung` et `ARBZG_MINUTEN`,
//      le même juge que le Planungsassistent (lib/arbzg.js) ;
//    · la pièce : `maPlanbar` À LA DATE DE LA SCHICHT, pour la fonction de
//      la case (modules/verwaltung/logic.js) ;
//    · la Doppelschicht : `computeWeek(week).doppel`, qui se juge sur
//      « gemeldet als » (clause 378 : la détection reste sur gemeldet) ;
//    · la Schicht incomplète : `wocheLuecken` (lib/schichtVollstaendig.js),
//      la règle du rouge foncé de la clause 374 ;
//    · le logement : la liste `unterkunftFehlt` que la coque bâtit déjà pour
//      la file (modules/unterkunft/menue.js), qui porte la distance ;
//    · le véhicule : `fahrzeugFuerMitarbeiterAm` et `letztesProtokoll`
//      (modules/fuhrpark/logic.js).
//  Deux points du §7.4.7 ne sont pas ici : « trajet sans place » est déjà la
//  source `fahrtNachPlanaenderung` de la file, et la « leçon du chantier »
//  attend la source Erfahrung. Les recopier ferait deux réponses à une
//  question.
//
//  LE NOM QUI FAIT TOUT EST CELUI DE « ABGERECHNET ALS » (clause 376) :
//  `weekEinsaetze` rend déjà le nom effectif, et c'est sur lui que se jugent
//  le repos, la pièce et le véhicule. Seule la Doppelschicht reste sur
//  « gemeldet als », par la décision du 07.10 (clause 378).
//
//  TROIS ÉTATS, COMME PARTOUT. La semaine non lue rend `gelesen: false` et
//  aucune phrase ; une source absente (les pièces, les véhicules, les
//  logements) ne fait pas de phrase et se NOMME dans `ungelesen` : une règle
//  qui n'a pas pu lire ne dit pas « rien à signaler ».
//
//  AUCUN NOMBRE DANS UN TEXTE (règle de la maison) : `text` est une clé
//  allemande ; les noms, le type de pièce, la plaque voyagent dans `namen`,
//  le compte dans `anzahl`.
//
//  CE QUI EST DÉJÀ PASSÉ NE SE DIT PLUS. La bande parle de ce qu'on pose :
//  un jour antérieur à `jetzt` ne fait pas de phrase.
// ============================================================
import { weekEinsaetze, geplanteSchicht, computeWeek } from "../woche.js";
import { gleicherName, clean } from "../format.js";
import { dayDate, isoDay, DAYS } from "../dates.js";
import { arbzgMessung, ARBZG_MINUTEN, ARBZG_TEXT } from "../arbzg.js";
import { maPlanbar } from "../../modules/verwaltung/logic.js"; import { maIdVonName, maIdAusDocs } from "../../modules/verwaltung/medizinUrteil.js";
import { wocheLuecken } from "../schichtVollstaendig.js";
import { fahrzeugFuerMitarbeiterAm, letztesProtokoll } from "../../modules/fuhrpark/logic.js";
import { DIMENSION } from "./dimensionen.js"; import { zweiOrteInListe, ZWEI_ORTE_TEXT } from "../planung/zweiOrte1224.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les règles du Beifahrer du plan, une fois. */
export const PLAN_REGEL = Object.freeze({
  RUHE: "plan_ruhe",
  TAG_PLAFOND: "plan_tag_plafond",
  NACHWEIS: "plan_nachweis",
  DOPPELSCHICHT: "plan_doppelschicht",
  UNVOLLSTAENDIG: "plan_unvollstaendig",
  UNTERKUNFT: "plan_unterkunft",
  FAHRZEUG: "plan_fahrzeug",
});

/** Les textes (clés allemandes, sans nombre ni nom). Le repos et le plafond
 *  sont ceux du juge ArbZG, à la lettre : une seule phrase pour une loi. */
export const PLAN_TEXT = Object.freeze({
  ruhe: ARBZG_TEXT.ruhe,
  tag_plafond: ARBZG_TEXT.tag_plafond,
  nachweis: "Nachweis am Tag der Schicht abgelaufen",
  doppelschicht: "Doppelschicht: zweimal am selben Tag gemeldet",
  unvollstaendig: "Schicht unvollständig",
  kein_bett: "Kein Bett für diese Baustelle",
  bett_anderswo: "Bett auf einer anderen Baustelle",
  kein_fahrzeug: "Fahrzeug geplant, aber keinem Fahrzeug zugeordnet",
  ohne_protokoll: "Fahrzeug ohne Übernahme-Protokoll",
});

/** « Warum ? » : d'où vient la phrase, une clé par règle. */
export const PLAN_URSACHE = Object.freeze({
  [PLAN_REGEL.RUHE]: "Gemessen an den Schichten dieser Woche, für den Namen in „abgerechnet als“.",
  [PLAN_REGEL.TAG_PLAFOND]: "Gemessen an den Schichten dieser Woche, für den Namen in „abgerechnet als“.",
  [PLAN_REGEL.NACHWEIS]: "Der Nachweis für diese Funktion gilt am Tag der Schicht nicht mehr.",
  [PLAN_REGEL.DOPPELSCHICHT]: "Dieselbe Person steht am selben Tag in zwei Schichten unter „gemeldet als“.",
  [PLAN_REGEL.UNVOLLSTAENDIG]: "Eine Schicht braucht alle Angaben: Uhrzeit, Kunde, Auftrag, Personal, Material, Fahrzeug.",
  [PLAN_REGEL.UNTERKUNFT]: "Die Baustelle liegt weit vom Wohnort, und für diese Nacht ist kein Bett gebucht.",
  [PLAN_REGEL.FAHRZEUG]: "Wer mit Fahrzeug geplant ist, braucht ein zugeordnetes Fahrzeug und dessen Übernahme-Protokoll.",
});

/** La dimension de chaque règle : ce qui regarde une DATE FUTURE est la
 *  Vorschau ; ce qui déclenche une suite (lit, véhicule) est la Kette ; le
 *  reste est le Kompass (le lexique de lib/smart/dimensionen.js). */
export const PLAN_DIMENSION = Object.freeze({
  [PLAN_REGEL.RUHE]: DIMENSION.KOMPASS,
  [PLAN_REGEL.TAG_PLAFOND]: DIMENSION.KOMPASS,
  [PLAN_REGEL.NACHWEIS]: DIMENSION.VORSCHAU,
  [PLAN_REGEL.DOPPELSCHICHT]: DIMENSION.KOMPASS,
  [PLAN_REGEL.UNVOLLSTAENDIG]: DIMENSION.KOMPASS,
  [PLAN_REGEL.UNTERKUNFT]: DIMENSION.KETTE,
  [PLAN_REGEL.FAHRZEUG]: DIMENSION.KETTE,
});

const SCHWERE = Object.freeze({
  [PLAN_REGEL.RUHE]: "rot",
  [PLAN_REGEL.TAG_PLAFOND]: "rot",
  [PLAN_REGEL.NACHWEIS]: "rot",
  [PLAN_REGEL.DOPPELSCHICHT]: "orange",
  [PLAN_REGEL.UNVOLLSTAENDIG]: "orange",
  [PLAN_REGEL.UNTERKUNFT]: "orange",
  [PLAN_REGEL.FAHRZEUG]: "orange",
});

/** L'ancre d'une case du Wochenplan. La grille la pose en `id` sur la case
 *  (App.jsx, WochenboardGrid) et `zumAnker` la retrouve par
 *  `getElementById` : un seul fabricant, pour que la phrase et la case ne
 *  divergent jamais. Pas de point dans l'ancre (un point se lit comme une
 *  classe chez un lecteur de sélecteur). */
export const kastenAnker = (bi, d) => `wp-k-${Number(bi)}-${Number(d)}`;

const titelVon = (b, d) => clean(((b && b.titles) || [])[d]) || clean(((b && b.titles) || []).find(Boolean));

function satz({ regel, text, week, bi, d, person = "", objekte = [], anzahl = null, extra = {} }) {
  const b = (week.blocks || [])[bi];
  const datum = isoDay(dayDate(week.monday, d)) || "";
  const baustelle = titelVon(b, d);
  const namen = [];
  const nimm = (v) => { const s = txt(v); if (s && !namen.includes(s)) namen.push(s); };
  nimm(baustelle); nimm(datum); nimm(person);
  for (const o of objekte) nimm(o);
  return {
    id: ["plan", regel, txt(week.tag), bi, d, txt(person).toLowerCase(), ...objekte.map((o) => txt(o).toLowerCase())].join("|"),
    regel,
    dimension: PLAN_DIMENSION[regel],
    text,
    ursache: PLAN_URSACHE[regel] || null,
    namen,
    baustelle, tag: datum, person: txt(person), objekte: objekte.map(txt).filter(Boolean),
    wochentag: DAYS[d] || null,
    anzahl: Number.isFinite(+anzahl) && +anzahl > 1 ? +anzahl : null,
    schwere: SCHWERE[regel] || "info",
    aktion: { view: "plan", anker: kastenAnker(bi, d) },
    ...extra,
  };
}

const RANG = { rot: 0, orange: 1, info: 2 };

/**
 *  LES PHRASES DU PLAN POUR LA SEMAINE AFFICHÉE.
 *
 *  @param {object} e
 *  @param {object} e.week            la semaine dépliée (`blocks`, `monday`, `tag`)
 *  @param {string} [e.jetzt]         ISO ; les jours antérieurs se taisent
 *  @param {Array}  [e.maDokumente]   les pièces (`maName`, `typId`, `ablaufAm`…)
 *  @param {Array}  [e.dokumentTypen]
 *  @param {object} [e.einstellungen] celles de `maPlanbar`
 *  @param {Array}  [e.unterkunftFehlt] la liste de `unterkunftFehltListe`
 *  @param {object} [e.stammdaten]    pour l'identifiant d'une personne
 *  @param {Array}  [e.fzZuordnungen] les périodes du Fuhrpark
 *  @param {Array}  [e.fzProtokolle]  les procès-verbaux d'Übernahme/Rückgabe
 *  @param {Array}  [e.fahrzeuge]     pour nommer la plaque
 *  @returns {{gelesen:boolean, saetze:object[], ungelesen:string[]}}
 */
export function beifahrerPlan(e = {}) {
  const x = e && typeof e === "object" ? e : {};
  const week = x.week;
  if (!week || !Array.isArray(week.blocks) || !week.monday) return { gelesen: false, saetze: [], ungelesen: [] };
  const heute = (txt(x.jetzt).length > 10 ? isoDay(new Date(txt(x.jetzt))) : "") || txt(x.jetzt).slice(0, 10) || isoDay(new Date());   // MOD-SMART 11.11 : un instant se lit au jour d'ICI (comme `datumVon`), pas au jour UTC de sa chaîne
  const datumVon = (d) => isoDay(dayDate(week.monday, d)) || "";
  const offen = (d) => { const t = datumVon(d); return !!t && t >= heute; };
  const saetze = [];
  const ungelesen = [];
  const E = weekEinsaetze(week).filter((s) => s && geplanteSchicht(s) && offen(s.tag));

  // ① Le repos et le plafond du jour, par personne effective.
  const namen = [...new Map(E.map((s) => [clean(s.name).toLowerCase(), s.name])).values()];
  for (const name of namen) {
    const m = arbzgMessung(week, name);
    if (!m.gemessen) continue;
    const ersteAm = (d) => E.find((s) => s.tag === d && gleicherName(s.name, name));
    for (const l of m.ruheLuecken) {
      if (l.minuten >= ARBZG_MINUTEN.ruhe || !offen(l.tag)) continue;
      const s = ersteAm(l.tag);
      if (s) saetze.push(satz({ regel: PLAN_REGEL.RUHE, text: PLAN_TEXT.ruhe, week, bi: s.block, d: s.tag, person: name,
        extra: { gemessen: l.minuten, erlaubt: ARBZG_MINUTEN.ruhe } }));
    }
    for (const [tagRoh, min] of Object.entries(m.jeTag)) {
      const d = Number(tagRoh);
      if (!(min > ARBZG_MINUTEN.tag_plafond) || !offen(d)) continue;
      const s = ersteAm(d);
      if (s) saetze.push(satz({ regel: PLAN_REGEL.TAG_PLAFOND, text: PLAN_TEXT.tag_plafond, week, bi: s.block, d, person: name,
        extra: { gemessen: min, erlaubt: ARBZG_MINUTEN.tag_plafond } }));
    }
  }

  // ② La pièce qui ne vaut plus le jour de la Schicht, pour SA fonction.
  if (!Array.isArray(x.maDokumente) || !Array.isArray(x.dokumentTypen)) ungelesen.push(PLAN_REGEL.NACHWEIS);
  else {
    const je = new Map();
    for (const s of E) {
      if (!clean(s.funktion)) continue;
      const docs = x.maDokumente.filter((dk) => dk && gleicherName(dk.maName || dk.name, s.name));
      const am = new Date(`${datumVon(s.tag)}T12:00:00`);
      const urteil = maPlanbar(docs, x.dokumentTypen, [s.funktion], am, x.einstellungen || null,
        { maId: txt(s.maId) || maIdVonName(x.stammdaten, s.name) || maIdAusDocs(docs) });   // DROITS-FUITES B2 : la personne
      for (const g of urteil.gruende || []) {
        if (!g.ablaufAm) continue;
        const k = `${clean(s.name).toLowerCase()}|${clean(g.typName).toLowerCase()}`;
        const da = je.get(k);
        if (da) { da.anzahl += 1; continue; }
        je.set(k, { s, typName: g.typName, ablaufAm: g.ablaufAm, anzahl: 1 });
      }
    }
    for (const { s, typName, ablaufAm, anzahl } of je.values()) {
      saetze.push(satz({ regel: PLAN_REGEL.NACHWEIS, text: PLAN_TEXT.nachweis, week, bi: s.block, d: s.tag,
        person: s.name, objekte: [typName], anzahl, extra: { ablaufAm: txt(ablaufAm).slice(0, 10) } }));
    }
  }

  // ③ La Doppelschicht, sur « gemeldet als » (clause 378).
  for (const dp of computeWeek(week).doppel || []) {
    if (!offen(dp.tag)) continue;
    const zweite = dp.list[1] || dp.list[0];
    const zugleich = zweiOrteInListe(dp.list);   // clé wochenplan:zwei_orte_1224 : à la même heure, ce n'est plus une Doppelschicht à assumer
    saetze.push(satz({ regel: PLAN_REGEL.DOPPELSCHICHT, text: zugleich ? ZWEI_ORTE_TEXT : PLAN_TEXT.doppelschicht, week, bi: zweite.block, d: dp.tag,
      person: dp.name, anzahl: dp.list.length,
      extra: { baustellen: [...new Set(dp.list.map((s) => txt(s.baustelle)))], ...(zugleich ? { zweiOrte: true, schwere: "rot", ursache: "Niemand kann an zwei Orten zugleich arbeiten. Eine der beiden Schichten braucht jemand anderen." } : {}) } }));
  }

  // ④ La Schicht incomplète : une phrase par Kasten, ses jours comptés,
  // l'ancre sur le premier (le rouge foncé de la clause 374).
  const jeKasten = new Map();
  for (const l of wocheLuecken(week)) {
    if (!offen(l.d)) continue;
    const da = jeKasten.get(l.bi);
    const codes = [...new Set(l.luecken.map((u) => u.code))];   // 24.12. : ce qui manque se lit jour par jour, pas au premier jour seulement
    if (da) { da.tage.push(l.d); da.jeTag[l.d] = codes; da.codes = [...new Set([...da.codes, ...codes])]; continue; }
    jeKasten.set(l.bi, { bi: l.bi, d: l.d, tage: [l.d], codes, jeTag: { [l.d]: codes } });
  }
  for (const k of jeKasten.values()) {
    saetze.push(satz({ regel: PLAN_REGEL.UNVOLLSTAENDIG, text: PLAN_TEXT.unvollstaendig, week, bi: k.bi, d: k.d,
      anzahl: k.tage.length, extra: { tage: k.tage, fehlt: k.codes, fehltJeTag: k.jeTag } }));
  }

  // ⑤ Le lit, depuis la liste que la file lit déjà (la distance y est jugée).
  if (!Array.isArray(x.unterkunftFehlt)) ungelesen.push(PLAN_REGEL.UNTERKUNFT);
  else {
    for (const f of x.unterkunftFehlt) {
      if (!f) continue;
      const s = E.find((v) => datumVon(v.tag) === txt(f.tag) && gleicherName(v.name, f.person)
        && clean(v.baustelle).toLowerCase() === clean(f.baustelle).toLowerCase());
      if (!s) continue;
      const anders = txt(f.grund).startsWith(PLAN_TEXT.bett_anderswo);
      saetze.push(satz({ regel: PLAN_REGEL.UNTERKUNFT, text: anders ? PLAN_TEXT.bett_anderswo : PLAN_TEXT.kein_bett,
        week, bi: s.block, d: s.tag, person: s.name }));
    }
  }

  // ⑥ Le véhicule : une personne planifiée « mit Fahrzeug » doit en tenir un
  // ce jour-là, et ce véhicule doit avoir été pris par procès-verbal.
  const mitAuto = E.filter((s) => s.auto);
  if (mitAuto.length) {
    const ma = (x.stammdaten && Array.isArray(x.stammdaten.mitarbeiter)) ? x.stammdaten.mitarbeiter : null;
    if (!ma || !Array.isArray(x.fzZuordnungen)) ungelesen.push(PLAN_REGEL.FAHRZEUG);
    else {
      const ohneProtokoll = !Array.isArray(x.fzProtokolle);
      if (ohneProtokoll) ungelesen.push(`${PLAN_REGEL.FAHRZEUG}_protokoll`);
      const plakette = (id) => {
        const f = (x.fahrzeuge || []).find((v) => v && txt(v.id) === txt(id));
        return f ? (txt(f.kennzeichen) || txt(f.name)) : "";
      };
      const je = new Map();
      for (const s of mitAuto) {
        const p = ma.find((m) => m && ((s.maId && txt(m.id) === txt(s.maId)) || gleicherName(m.name, s.name)));
        if (!p || !txt(p.id)) continue;
        const fz = fahrzeugFuerMitarbeiterAm(x.fzZuordnungen, p.id, datumVon(s.tag));
        let text = null;
        if (!fz) text = PLAN_TEXT.kein_fahrzeug;
        else if (!ohneProtokoll) {
          const pv = letztesProtokoll(x.fzProtokolle, fz);
          if (!pv || pv.art !== "uebernahme" || !gleicherName(pv.maName, s.name)) text = PLAN_TEXT.ohne_protokoll;
        }
        if (!text) continue;
        const k = `${text}|${clean(s.name).toLowerCase()}|${txt(fz)}`;
        const da = je.get(k);
        if (da) { da.anzahl += 1; continue; }
        je.set(k, { s, text, fz, anzahl: 1 });
      }
      for (const { s, text, fz, anzahl } of je.values()) {
        saetze.push(satz({ regel: PLAN_REGEL.FAHRZEUG, text, week, bi: s.block, d: s.tag, person: s.name,
          objekte: fz ? [plakette(fz)] : [], anzahl, extra: { fahrzeugId: fz ? txt(fz) : null } }));
      }
    }
  }

  // Le plus grave d'abord, puis l'ordre de la semaine, puis celui des lignes.
  saetze.sort((a, b) => (RANG[a.schwere] - RANG[b.schwere]) || a.tag.localeCompare(b.tag)
    || a.aktion.anker.localeCompare(b.aktion.anker, undefined, { numeric: true }));
  return { gelesen: true, saetze, ungelesen };
}

/** La forme d'une SOURCE de la file : la liste, ou `undefined` tant que la
 *  semaine n'a pas été lue (la file écrit alors « nicht gemessen »). */
export function beifahrerPlanQuelle(e) {
  const r = beifahrerPlan(e);
  return r.gelesen ? r.saetze : undefined;
}
