// ============================================================
//  T07 (12.11.2026) — BUSSGELD, FAHRER ZUR TATZEIT, ABZUG VOM LOHN.
//
//  Le menu promettait « Schäden, Unfälle, Bußgelder » (gemeinsam/zentralen.js
//  l.43) et l'écran n'avait que Panne / Unfall / Wartung / TÜV / Sonstiges
//  (logic.js `EREIGNIS_TYPEN`) : ni type Bußgeld, ni conducteur à la date, ni
//  retenue possible.
//
//  Wortlaut §193 (2) : à l'Übernahme, « le MA CONFIRME que dégâts/amendes
//  (Schäden/Strafen) sont À SA CHARGE ». C'est la base de la retenue — mais la
//  retenue elle-même reste un geste de paie : le Fuhrpark PROPOSE, la
//  Lohnbuchhaltung DÉCIDE (même doctrine que la coupure carburant, Wortlaut
//  25.07 (24), `kraftstoff/repository.js#lohnabzugVorschlagen`). Rien ne se
//  retient sans le clic du Lohn.
//
//  INTERRUPTEUR : `read_from["fuhrpark:bussgeld_abzug"] = "an"`
//  (docs/schalter/fuhrpark-bussgeld-abzug.md). Absent ou autre valeur : AUS,
//  l'app d'aujourd'hui à l'identique — pas de type Bußgeld, pas de bouton
//  « Lohnabzug vorschlagen », pas de section au Lohn, aucune ligne en plus
//  dans le calcul de paie.
//
//  Fonctions PURES ici ; les écritures sont dans repository.js (proposition,
//  sur l'Ereignis, state:fuhrpark) et lohn/fuhrparkAbzug.js (décision, clé de
//  paie state:lohnabzug_fuhrpark, écrite sous lohn.write seulement).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { berlinInstant, berlinTag } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { mitarbeiterFuerFahrzeugAm } from "./logic.js";

export const BUSSGELD_ABZUG_SCHALTER = "fuhrpark:bussgeld_abzug";
/** AUS par défaut ; une carte illisible vaut AUS. */
export function bussgeldAbzugAn() { try { return schalterAn(BUSSGELD_ABZUG_SCHALTER); } catch { return false; } }

export const EREIGNIS_TYP_BUSSGELD = "bussgeld";

/** Les sortes de retenue que le Fuhrpark peut PROPOSER (même chemin pour
 *  toutes). `material_verlust` est réservé au module Material (M1.ba-05) :
 *  la porte Lohn l'accepte déjà, le bouton vit là-bas. */
export const ABZUG_ARTEN = Object.freeze({
  bussgeld: "Bußgeld",
  unfall_selbstbeteiligung: "Selbstbeteiligung Unfall",
  material_verlust: "Verlorenes Material",
});

/** Quelle sorte de retenue un Ereignis peut porter (null = aucune). */
export function abzugArtFuerEreignis(e) {
  const t = String((e && e.typ) || "");
  if (t === EREIGNIS_TYP_BUSSGELD) return "bussgeld";
  if (t === "unfall") return "unfall_selbstbeteiligung";
  // AUDIT 08.12 (B2) : l'accident DÉCLARÉ par le MA (schadenMelden) s'écrit
  // `typ: "panne"` + `schadenArt: "unfall"` — c'est un Unfall, avec sa Selbstbeteiligung.
  if (t === "panne" && String((e && e.schadenArt) || "") === "unfall") return "unfall_selbstbeteiligung";
  return null;
}

const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;
const TAG = /^(\d{4})-(\d{2})-(\d{2})$/;

/** L'instant (Date) de l'infraction : jour + heure murale de BERLIN. Sans
 *  heure lisible, null — on ne devine pas midi. */
export function tatzeitInstant(datum, uhrzeit) {
  const t = TAG.exec(String(datum || "")); const h = HHMM.exec(String(uhrzeit || ""));
  if (!t || !h) return null;
  return berlinInstant(+t[1], +t[2], +t[3], +h[1], +h[2]);
}

/** Contrôle d'un Bußgeld, en plus de `ereignisFehler` : l'heure (un véhicule
 *  peut changer de main le jour même) et le montant (une amende à 0 € n'est
 *  pas une amende). La pièce est exigée à la PROPOSITION de retenue, pas ici :
 *  on note l'avis reçu par téléphone avant que le courrier n'arrive. */
export function bussgeldFehler(e) {
  const x = e || {};
  if (x.typ !== EREIGNIS_TYP_BUSSGELD) return null;
  if (!HHMM.test(String(x.uhrzeit || ""))) return "Uhrzeit der Tat ist Pflicht (HH:MM)";
  if (!(+x.kosten > 0)) return "Betrag des Bußgelds ist Pflicht";
  return null;
}

const tsMs = (x) => { const n = Date.parse(String(x || "")); return Number.isFinite(n) ? n : null; };
/** L'heure du protocole : l'heure DÉCLARÉE (`zeitpunkt`, T08 de M1.ba-13, protocole daté après coup) prime sur l'heure de saisie (`ts`).
 *  FZ-06 : seulement sous la clé `fuhrpark:bussgeld_abzug` ; AUS (la prod) = l'heure de saisie seule, comme avant. */
const protMs = (p) => (bussgeldAbzugAn() ? tsMs(p && p.zeitpunkt) : null) ?? tsMs(p && p.ts);

/** QUI CONDUISAIT À L'INSTANT DE L'INFRACTION — une PROPOSITION, que le
 *  bureau confirme. Trois sources, dans cet ordre :
 *   ① le dernier protocole signé (Übernahme / Rückgabe, non révoqué) du
 *     véhicule AVANT l'instant : c'est la seule pièce à la minute près, et
 *     celle où le MA a reconnu « Schäden/Strafen » à sa charge ;
 *   ② la Zuordnung (période au jour) couvrant le jour de l'infraction ;
 *   ③ le plan du jour (`plan` : [{datum, fahrzeugId, maId, name}]) quand
 *     l'appelant l'a.
 *  Une Rückgabe avant l'instant veut dire « au dépôt » : elle n'attribue
 *  l'amende à personne, et une Zuordnung qui nommerait le même homme ne
 *  l'emporte pas sur sa propre signature de restitution.
 *  @returns {maId, name, quelle: "protokoll"|"zuordnung"|"plan", ref, hinweis}
 *           ou {maId:null, …, hinweis} quand rien ne désigne personne. */
export function fahrerZurTatzeit({ zuordnungen = [], protokolle = [], plan = [] } = {}, fahrzeugId, datum, uhrzeit) {
  const leer = (hinweis) => ({ maId: null, name: null, quelle: null, ref: null, hinweis });
  if (!fahrzeugId || !TAG.test(String(datum || ""))) return leer("Fahrzeug und Datum fehlen");
  const tat = tatzeitInstant(datum, uhrzeit);
  const tag = String(datum);
  // La Zuordnung du jour, puis — quand l'heure est connue — seulement si elle couvre l'INSTANT
  // (une période ouverte à 14:00 ne désigne personne à 13:00 ; une borne au jour seul vaut toute la journée).
  const zTag = mitarbeiterFuerFahrzeugAm(zuordnungen, fahrzeugId, tag);
  const deckt = (x) => { if (!x || !tat) return !!x; const v = /T/.test(String(x.von || "")) ? tsMs(x.von) : null; const b = /T/.test(String(x.bis || "")) ? tsMs(x.bis) : null;
    return (v == null || v <= tat.getTime()) && (b == null || tat.getTime() <= b); };
  const z = deckt(zTag) ? zTag : ((zuordnungen || []).filter((x) => x && x.fahrzeugId === fahrzeugId && mitarbeiterFuerFahrzeugAm([x], fahrzeugId, tag) && deckt(x))
    .sort((a, b) => String(b.von || "").localeCompare(String(a.von || "")))[0] || null);
  const zName = z ? (clean(z.mitarbeiterName) || clean(z.name) || z.mitarbeiterId) : null;
  // ① protocole — seulement si l'heure est connue (sinon on ne sait pas de quel côté de la remise on est)
  let p = null;
  if (tat) {
    const grenze = tat.getTime();
    for (const x of protokolle || []) {
      if (!x || x.widerrufen || x.fahrzeugId !== fahrzeugId) continue;
      const ms = protMs(x); if (ms == null || ms > grenze) continue;
      if (!p || ms >= protMs(p)) p = x;
    }
  }
  if (p && p.art === "uebernahme" && p.maId) {
    const anders = z && z.mitarbeiterId && z.mitarbeiterId !== p.maId;
    return { maId: p.maId, name: clean(p.maName) || p.maId, quelle: "protokoll", ref: p.id || null,
      hinweis: anders ? `Zuordnung nennt ${zName} — bitte prüfen` : null };
  }
  if (p && p.art === "rueckgabe") {
    // Rückgabe le jour même ou avant : la Zuordnung ne vaut que si elle nomme un AUTRE homme, ouverte après la restitution.
    const nachher = z && z.mitarbeiterId && z.mitarbeiterId !== p.maId && tsMs(z.von) != null && tsMs(z.von) >= protMs(p);
    if (nachher) return { maId: z.mitarbeiterId, name: zName, quelle: "zuordnung", ref: z.id || null, hinweis: null };
    return leer(`Fahrzeug war zurückgegeben (${clean(p.maName) || "—"}, ${berlinTag(p.ts)})`);
  }
  if (z && z.mitarbeiterId) return { maId: z.mitarbeiterId, name: zName, quelle: "zuordnung", ref: z.id || null,
    hinweis: tat ? null : "Ohne Uhrzeit nur nach Zuordnung des Tages" };
  const pl = (plan || []).find((x) => x && x.fahrzeugId === fahrzeugId && String(x.datum || "").slice(0, 10) === tag && x.maId);
  if (pl) return { maId: pl.maId, name: clean(pl.name) || pl.maId, quelle: "plan", ref: null, hinweis: "Nur laut Plan — bitte prüfen" };
  return leer("Kein Fahrer zu dieser Zeit gefunden");
}

export const FAHRER_QUELLE_TEXT = Object.freeze({
  protokoll: "Übernahme-Protokoll", zuordnung: "Zuordnung", plan: "Plan", meldung: "Meldung des Mitarbeiters",
});

/** AUDIT 08.12 (B2) — le conducteur PROPOSÉ pour un Ereignis : l'accident
 *  déclaré par le MA (typ panne + schadenArt unfall) nomme son déclarant
 *  (`meldungMaId`) — c'est lui qui conduisait ; sinon `fahrerZurTatzeit`.
 *  Toujours une proposition : le bureau confirme. */
export function fahrerVorschlagFuerEreignis(quellen, e) {
  const x = e || {};
  if (String(x.typ || "") === "panne" && String(x.schadenArt || "") === "unfall" && clean(x.meldungMaId))
    return { maId: clean(x.meldungMaId), name: clean(x.meldungVon) || clean(x.meldungMaId), quelle: "meldung", ref: x.id || null, hinweis: null };
  return fahrerZurTatzeit(quellen || {}, x.fahrzeugId, x.datum, x.uhrzeit);
}

// ============================================================
//  AUDIT 08.12 (B1) — LA DÉCISION DU LOHN, LUE PAR LE FUHRPARK.
//  La proposition vit sur l'Ereignis (`abzug.status` reste « vorgeschlagen »),
//  la décision dans state:lohnabzug_fuhrpark (écrite par le Lohn seul). Le
//  statut RÉEL se lit des deux : une décision écrite fait foi. Lecture seule ;
//  aucun calcul de paie ne passe par ici.
// ============================================================
/** La décision du Lohn sur CETTE proposition (même id), ou null. */
export function lohnEntscheidungFuer(abzug, entscheidungen) {
  if (!abzug || !abzug.id) return null;
  return (entscheidungen || []).find((d) => d && d.id === abzug.id && (d.status === "bestaetigt" || d.status === "abgelehnt")) || null;
}
/** « vorgeschlagen » | « bestaetigt » | « abgelehnt » | « zurueckgezogen » | null. */
export function abzugStatusReal(abzug, entscheidungen) {
  if (!abzug) return null;
  if (abzug.status !== "vorgeschlagen") return abzug.status || null;
  const d = lohnEntscheidungFuer(abzug, entscheidungen);
  return d ? d.status : "vorgeschlagen";
}
/** La retenue fige-t-elle l'Ereignis ? Ouverte ou confirmée : oui ; refusée ou retirée : non. */
export function abzugSperrt(abzug, entscheidungen) {
  const s = abzugStatusReal(abzug, entscheidungen);
  return s === "vorgeschlagen" || s === "bestaetigt";
}

/** Peut-on PROPOSER une retenue sur cet Ereignis ? (message ou null) */
export function abzugVorschlagFehler(e, { betrag, grund, entscheidungen } = {}) {
  const x = e || {};
  const art = abzugArtFuerEreignis(x);
  if (!art) return "Nur bei Bußgeld oder Unfall";
  if (!clean(x.fahrerMaId)) return "Fahrer zuerst bestätigen";
  if (!x.dateiId) return "Beleg (Bescheid / Rechnung) zuerst anhängen — der Mitarbeiter erhält ihn mit";
  const realStatus = abzugStatusReal(x.abzug, entscheidungen);   // AUDIT 08.12 (B1) : un refus du Lohn rouvre ; une confirmation ferme
  if (realStatus === "bestaetigt") return "Lohnabzug bereits von der Lohnbuchhaltung bestätigt";
  if (realStatus === "vorgeschlagen") return "Lohnabzug bereits vorgeschlagen";
  const b = +betrag;
  if (!(b > 0)) return "Betrag ist Pflicht";
  if (art === "bussgeld" && b > (+x.kosten || 0) + 1e-9) return "Abzug kann nicht höher sein als das Bußgeld";
  if (art === "unfall_selbstbeteiligung" && !clean(grund)) return "Grund ist Pflicht (z. B. Selbstbeteiligung laut Police)";
  return null;
}

/** La proposition telle qu'elle est posée sur l'Ereignis. Réutilisable par
 *  toute porte qui propose une retenue (Material : `art: "material_verlust"`). */
export function abzugVorschlagSatz({ id, art, maId, maName, betrag, grund, monat, dateiId, quelleRef, bearbeiter, jetzt }) {
  const ab = jetzt || new Date().toISOString();
  return {
    id, art, maId: clean(maId), maName: clean(maName) || null,
    betrag: Math.round((+betrag) * 100) / 100,
    grund: clean(grund) || ABZUG_ARTEN[art] || "Abzug",
    monat: String(monat || ab).slice(0, 7),
    dateiId: dateiId || null, quelleRef: quelleRef || null,
    status: "vorgeschlagen", vorgeschlagenVon: bearbeiter || null, vorgeschlagenAm: ab,
  };
}

/** Les propositions OUVERTES que le Lohn doit trancher : posées sur un
 *  Ereignis, sans décision écrite à la paie. */
export function offeneFuhrparkAbzuege(ereignisse, entscheidungen) {
  const entschieden = new Set((entscheidungen || []).map((d) => d && d.id).filter(Boolean));
  return (ereignisse || [])
    .filter((e) => e && e.abzug && e.abzug.status === "vorgeschlagen" && !entschieden.has(e.abzug.id))
    .map((e) => ({ ...e.abzug, ereignisId: e.id, fahrzeugId: e.fahrzeugId, kennzeichen: e.kennzeichen || null,
      tatDatum: e.datum || null, tatUhrzeit: e.uhrzeit || null, ereignisTyp: e.typ }));
}

/** Les retenues CONFIRMÉES par le Lohn, à la forme que lit
 *  `lohn/logic.js#abzuegeJeMitarbeiter({ fuhrpark })`. */
export function bestaetigteFuhrparkAbzuege(entscheidungen) {
  return (entscheidungen || []).filter((d) => d && d.status === "bestaetigt");
}
