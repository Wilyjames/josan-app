// ============================================================
//  SMART v2 · LOT J, PARTIE 1 · 07.10.2026 — LA VORSCHAU DU FUHRPARK.
//  (Concept V2 §3, ligne Vorschau : « TÜV, permis… » ; §13 J ; clause 385.)
//
//  Deux SOURCES de la file unique, et rien d'autre : ces fonctions ne
//  décident aucune règle, elles rendent la liste d'objets que la règle lit
//  (`entscheidungen.js`, `objektLesen`). Trois états, ceux de `quelleLesen` :
//  une LISTE (même vide : « rien n'arrive », mesuré), ou `null` quand la
//  donnée n'a pas été lue — jamais un faux zéro.
//
//  LES RÈGLES DU MODULE SONT LUES, JAMAIS RECOPIÉES : l'échéance du TÜV par
//  `tuevWartungInfo` (seuils `WARTUNG_WARNUNG`), l'état d'un permis par
//  `fuehrerscheinStatus`, le conducteur d'un jour par
//  `fahrzeugFuerMitarbeiterAm`. Une seconde lecture des mêmes dates divergerait
//  au premier correctif.
// ============================================================
import { tuevWartungInfo, WARTUNG_WARNUNG, fuehrerscheinStatus, fahrzeugFuerMitarbeiterAm }
  from "../../modules/fuhrpark/logic.js";
import { allEinsaetzeGemerkt as allEinsaetze, geplanteSchicht } from "../woche.js"; import { wocheBeruehrt } from "../start1223/istWoche.js";   // VITESSE 23.12 (Z4) : une semaine inchangée ne se redéplie plus (cache du 03.11, copie par lecteur)
import { dayDate, isoDay } from "../dates.js";
import { gleicherName } from "../format.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** L'horizon de la Vorschau du Fuhrpark : le seuil « dringend » du module
 *  (30 jours), le même que l'écran « TÜV & Wartung » colore en rouge. */
export const FUHRPARK_HORIZONT_TAGE = WARTUNG_WARNUNG.dringend;
/** L'avance qui AGIT (TÜV, Führerschein) — lue ici et par le texte de la règle (entscheidungen.js) : la Frist F2B du palier
 *  « dringend » (HF3, décision Z1 : une source — fahrzeug_tuev_laeuft_ab#2 / fuehrerschein_laeuft_ab#2) sous zwilling:q1_konzept_1213 + zwilling:fristen_wirken_1213, sinon 30 jours (HF2 Q1 #65). */
export const fuhrparkHorizontTage = (wofuer = "tuev") => q1FristWirkt("vorwarnung", FUHRPARK_FRIST_ELEMENT[wofuer] || FUHRPARK_FRIST_ELEMENT.tuev, FUHRPARK_HORIZONT_TAGE, { einheit: "tage", profil: "fuhrpark" });

/**
 *  LE TÜV QUI ARRIVE : chaque véhicule EN SERVICE dont le TÜV est dépassé ou
 *  tombe dans l'horizon, et celui dont la date manque (on ne sait pas s'il
 *  peut rouler : c'est un état, `unbekannt`, avec sa phrase). Un véhicule
 *  stillgelegt ne roule pas : il ne fait pas de tâche.
 *  @returns {Array|null}
 */
export function fahrzeugTuevQuelle({ fahrzeuge = null, jetzt = null, weeks = null, mitarbeiter = null, zuordnungen = null } = {}) {
  if (!Array.isArray(fahrzeuge)) return null;
  const now = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();
  const out = [];
  const bediente = bedienteSchichten({ weeks, mitarbeiter, zuordnungen, now });   // HF1 ligne C #37 : null = non demandé
  for (const f of fahrzeuge) {
    if (!f || txt(f.status) === "stillgelegt") continue;
    const name = txt(f.kennzeichen) || txt(f.name);
    if (!txt(f.tuevBis)) {
      out.push({ id: txt(f.id), name, stand: "unbekannt", frist: "" });
      continue;
    }
    const info = tuevWartungInfo(f.tuevBis, now);
    if (!info) { out.push({ id: txt(f.id), name, stand: "unbekannt", frist: txt(f.tuevBis) }); continue; }
    if (info.tage > fuhrparkHorizontTage()) continue;   // Q1 #65/#70 (zwilling:q1_konzept_1213) : l'avance réglée ; AUS : 30 j
    const frist = txt(f.tuevBis).slice(0, 10);
    out.push({ id: txt(f.id), name, stand: info.stufe, frist,
      ...(bediente ? { betroffen: (bediente.get(txt(f.id)) || []).filter((b) => b.tag >= frist) } : {}) });   // HF1 #37 : les Schichten conduites avec ce véhicule après son TÜV
  }
  return out;
}

/** HF1 (13.12, ligne C #37, sous fix:stundenkette_wahrheit_1213 — l'appelant ne passe le plan que clé allumée) : les Schichten
 *  planifiées de l'horizon, rangées par le véhicule que leur personne tient ce jour-là (Zuordnung du Fuhrpark, la même lecture
 *  que le permis). Sans plan, sans personnes ou sans Zuordnungen : null (la forme d'hier, sans `betroffen`). */
function bedienteSchichten({ weeks, mitarbeiter, zuordnungen, now }) {
  if (!Array.isArray(weeks) || !Array.isArray(mitarbeiter) || !Array.isArray(zuordnungen)) return null;
  const heute = isoDay(now);
  const ende = (() => { const d = new Date(`${heute}T12:00:00`); d.setDate(d.getDate() + fuhrparkHorizontTage()); return isoDay(d); })();   // Q1 #65/#70 : le même horizon que la liste
  const je = new Map();
  for (const e of allEinsaetze({ weeks: weeks.filter((w) => wocheBeruehrt(w, heute, ende)) })) {
    if (!geplanteSchicht(e)) continue;
    const tag = isoDay(dayDate(e.monday, e.tag));
    if (!tag || tag < heute || tag > ende) continue;
    const ma = mitarbeiter.find((m) => m && gleicherName(m.name, e.name));
    const fz = ma && txt(ma.id) ? fahrzeugFuerMitarbeiterAm(zuordnungen, ma.id, tag) : null;
    if (!fz) continue;
    const l = je.get(txt(fz)) || [];
    l.push({ baustelle: txt(e.baustelle), tag, sid: txt(e.sid), name: txt(ma.name) });
    je.set(txt(fz), l);
  }
  return je;
}

/**
 *  LE PERMIS D'UN CONDUCTEUR PLANIFIÉ : une personne qui tient un véhicule
 *  (Zuordnung du Fuhrpark) le jour d'une Schicht planifiée dans l'horizon, et
 *  dont le permis n'est pas valable CE jour-là (expiré, ou absent du
 *  dossier). Un fait par personne ; ses Schichten touchées se nomment
 *  (`betroffen`). Sans véhicule ce jour-là, la personne ne conduit pas : pas
 *  de fait.
 *  @returns {Array|null}
 */
export function fuehrerscheinQuelle({
  weeks = null, mitarbeiter = null, fuehrerscheine = null, zuordnungen = null, jetzt = null,
} = {}) {
  if (!Array.isArray(weeks) || !Array.isArray(mitarbeiter) || !Array.isArray(zuordnungen)
    || !fuehrerscheine || typeof fuehrerscheine !== "object") return null;
  const now = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();
  const heute = isoDay(now);
  const ende = (() => { const d = new Date(`${heute}T12:00:00`); d.setDate(d.getDate() + fuhrparkHorizontTage("fuehrerschein")); return isoDay(d); })();   // Q1 #65/#70
  const je = new Map();
  for (const e of allEinsaetze({ weeks: weeks.filter((w) => wocheBeruehrt(w, heute, ende)) })) {
    if (!geplanteSchicht(e)) continue;
    const datum = dayDate(e.monday, e.tag);
    const tag = isoDay(datum);
    if (!tag || tag < heute || tag > ende) continue;
    const ma = mitarbeiter.find((m) => m && gleicherName(m.name, e.name));
    if (!ma || !txt(ma.id)) continue;
    if (!fahrzeugFuerMitarbeiterAm(zuordnungen, ma.id, tag)) continue;
    const fs = fuehrerscheine[ma.id] || null;
    const st = fuehrerscheinStatus(fs, new Date(`${tag}T12:00:00`));
    if (st.fahrbereit) continue;
    const k = txt(ma.id);
    const p = je.get(k) || { id: `fs|${k}`, name: txt(ma.name), person: txt(ma.name),
      stand: st.status, frist: txt(fs && fs.gueltigBis), betroffen: [] };
    p.betroffen.push({ baustelle: txt(e.baustelle), tag, sid: txt(e.sid) });
    je.set(k, p);
  }
  return [...je.values()];
}
import { q1FristWirkt, FUHRPARK_FRIST_ELEMENT } from "../../modules/zwillingRegler/leitstand/fristenWirken.js";   // Z1 HF2 Q1 ② (zwilling:q1_konzept_1213) — import en bas (aucune ligne décalée)
