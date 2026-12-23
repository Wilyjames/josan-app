// ============================================================
//  WORTLAUT 523 ① (09.10.2026) — LE DOSSIER KRAFTSTOFF DU MITARBEITER.
//  « pour le krafstoß il doit avoir un dossier pour les mitarbeiter qui
//  archive leurr consomation de carburant par semaine avec leur estimation »
//  (Proprietaire, CEO). Clause : « pour chaque Mitarbeiter, une archive par
//  semaine (KW) de sa consommation de carburant : l'estimation de la semaine
//  (416 ①, 419 ①), le décaissé (Tankgeld envoyé, Tankbeleg validé), le
//  reste, l'écart, et le hors planning par motif ; chaque semaine passée est
//  figée dans le dossier et reste lisible, la semaine en cours vit. »
//
//  M2.reste-non-fait (12.11.2026). CE FICHIER EST PUR : ni horloge, ni
//  magasin, ni réseau. Il ne calcule RIEN de neuf : la ligne figée est la
//  ligne de `wochenVerbrauch` (verbrauchSchaetzung.js), recopiée telle
//  quelle au moment où la semaine est archivée — jamais une seconde règle.
//
//  INTERRUPTEUR AUS : read_from["kraftstoff:wochen_archiv"] = "an".
//  Éteint : aucun écran neuf, aucune écriture (la porte refuse).
//  Fiche : docs/schalter/kraftstoff-wochen-archiv.md.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { wochenTage, FAHRT_MOTIVE } from "./verbrauchSchaetzung.js";

export const WOCHEN_ARCHIV_SCHALTER = "kraftstoff:wochen_archiv";
/** La clé de cache de la lecture de l'archive (Leitung et Mitarbeiter). */
export const WOCHEN_ARCHIV_QK = ["kraftstoff", "wochen-archiv"];

/** L'interrupteur, lu sur la carte read_from (AUS si absente ou autre valeur). */
export function wochenArchivAn(karte) {
  return !!karte && typeof karte === "object" && karte[WOCHEN_ARCHIV_SCHALTER] === "an";
}

/** Les trois états d'une semaine dans le dossier. */
export const ARCHIV_STAND = Object.freeze({
  ARCHIVIERT: "archiviert",        // figée : lue dans l'archive, jamais recalculée
  LAUFEND: "laufend",              // la semaine d'aujourd'hui (ou à venir) : vit
  OFFEN: "nicht_archiviert",       // passée, pas encore figée : calcul du jour, dit comme tel
});
export const ARCHIV_STAND_WORT = Object.freeze({
  archiviert: "archiviert",
  laufend: "läuft",
  nicht_archiviert: "noch nicht archiviert",
});

export const ARCHIV_FEHLER = Object.freeze({
  aus: "Das Wochenarchiv Kraftstoff ist nicht eingeschaltet",
  keineWoche: "Keine Woche angegeben",
  laeuft: "Die Woche läuft noch — sie wird erst nach ihrem letzten Tag archiviert",
  schonArchiviert: "Diese Woche ist bereits archiviert — eine archivierte Woche wird nicht überschrieben",
  unvollstaendig: "Die Woche konnte nicht vollständig gelesen werden — nichts wurde archiviert",
});

const r2 = (x) => (x == null || !Number.isFinite(+x) ? null : Math.round(+x * 100) / 100);
const maSchluessel = (maId, name) => (clean(maId) || ("n:" + clean(name).toLowerCase()));

/** Id stable d'une entrée : une semaine × un Mitarbeiter. */
export const archivId = (weekTag, maId, name) => `${clean(weekTag)}|${maSchluessel(maId, name)}`;

/** Le dernier jour (ISO) d'une semaine du plan, ou null. */
export function letzterTag(week) {
  const t = wochenTage(week);
  return t.length ? t[t.length - 1] : null;
}

/** Une semaine est passée quand son dernier jour est AVANT aujourd'hui. */
export function wocheVorbei(week, heuteIso) {
  const l = letzterTag(week);
  const h = String(heuteIso || "").slice(0, 10);
  return !!(l && /^\d{4}-\d{2}-\d{2}$/.test(h) && l < h);
}

/** Une ligne de `wochenVerbrauch` → l'entrée figée (les chiffres tels quels). */
export function archivZeile(z, { weekTag, ersterTag = null, von = null, vonId = null, am } = {}) {
  const s = (z && z.schaetzung) || {};
  const v = (z && z.verbrauch) || {};
  const aus = (z && z.ausserhalb) || {};
  const ausserhalb = { summe: r2(aus.summe) || 0 };
  for (const m of FAHRT_MOTIVE) ausserhalb[m.id] = r2(aus[m.id]) || 0;
  return {
    id: archivId(weekTag, z.maId, z.name),
    weekTag: clean(weekTag),
    ersterTag: ersterTag || null,
    maId: clean(z.maId) || null,
    name: clean(z.name) || null,
    schaetzung: { eur: r2(s.eur), km: r2(s.km), liter: r2(s.liter), fahrten: +s.fahrten || 0,
      offen: +s.offen || 0, vollstaendig: !!s.vollstaendig, grund: clean(s.grund) || null },
    verbrauch: { l100: r2(v.l100), quelle: v.quelle || null, fahrzeug: clean(v.fahrzeug) || null },
    ausgezahlt: r2(z.ausgezahlt) || 0,
    ohneAuto: r2(z.ohneAuto) || 0,
    rest: r2(z.rest),
    restOhneBeleg: Array.isArray(z.restOhneBeleg) ? z.restOhneBeleg.length : 0,
    restSchaetzung: r2(z.restSchaetzung),
    abweichungPz: z.abweichungPz == null ? null : +z.abweichungPz,
    ueberSchwelle: !!z.ueberSchwelle,
    ohnePlan: !!z.ohnePlan,
    ausserhalb,
    eingefrorenAm: am || null,
    eingefrorenVon: clean(von) || null,
    eingefrorenVonId: clean(vonId) || null,
  };
}

/** Le refus de la porte (texte), ou null. `archiv` : les entrées en place. */
export function archivierenFehler({ an = false, week = null, woche = null, heuteIso = "", archiv = [] } = {}) {
  if (!an) return ARCHIV_FEHLER.aus;
  if (!week || !clean(week.tag)) return ARCHIV_FEHLER.keineWoche;
  if (!wocheVorbei(week, heuteIso)) return ARCHIV_FEHLER.laeuft;
  if (!woche || woche.weekTag !== week.tag || !Array.isArray(woche.zeilen)) return ARCHIV_FEHLER.unvollstaendig;
  if ((archiv || []).some((e) => e && e.weekTag === week.tag)) return ARCHIV_FEHLER.schonArchiviert;
  return null;
}

/** Les entrées à ajouter pour une semaine (une par Mitarbeiter de la ligne).
 *  Une semaine sans aucune ligne reçoit UNE entrée « leer » : la semaine est
 *  archivée (vide), et ne revient pas dans « noch nicht archiviert ». */
export function archivEintraege(woche, { week = null, von = null, vonId = null, am } = {}) {
  const zeilen = (woche && woche.zeilen) || [];
  const ersterTag = wochenTage(week)[0] || null;
  if (!zeilen.length) {
    return [{ id: archivId(woche.weekTag, "", "∅"), weekTag: woche.weekTag, ersterTag, maId: null, name: null, leer: true,
      eingefrorenAm: am || null, eingefrorenVon: clean(von) || null, eingefrorenVonId: clean(vonId) || null }];
  }
  return zeilen.map((z) => archivZeile(z, { weekTag: woche.weekTag, ersterTag, von, vonId, am }));
}

/** Les semaines passées que l'archive ne porte pas encore (ordre du plan). */
export function zuArchivieren(weeks = [], archiv = [], heuteIso = "") {
  const da = new Set((archiv || []).filter(Boolean).map((e) => e.weekTag));
  return (weeks || []).filter((w) => w && w.tag && wocheVorbei(w, heuteIso) && !da.has(w.tag));
}

const gleicheMa = (e, maId, name) => (maId && e.maId ? e.maId === maId : (!!name && !!e.name && gleicherName(e.name, name)));

/**
 *  LE DOSSIER d'un Mitarbeiter : une ligne par semaine, la plus récente
 *  d'abord. Une semaine archivée se lit dans l'archive (jamais recalculée) ;
 *  une semaine qui court, ou passée et pas encore figée, se lit dans le
 *  calcul du jour (`live`, des sorties de `wochenVerbrauch`) et le dit.
 *  @returns [{ weekTag, ersterTag, stand, zeile|null }]
 */
export function dossierDesMitarbeiters({ maId = "", name = "", weeks = [], live = [], archiv = [], heuteIso = "" } = {}) {
  const liveVon = new Map((live || []).filter(Boolean).map((w) => [w.weekTag, w]));
  const archivWochen = new Set((archiv || []).filter(Boolean).map((e) => e.weekTag));
  const zeilen = [];
  const gesehen = new Set();
  for (const w of weeks || []) {
    if (!w || !w.tag || gesehen.has(w.tag)) continue;
    gesehen.add(w.tag);
    const ersterTag = wochenTage(w)[0] || null;
    if (archivWochen.has(w.tag)) {
      const e = (archiv || []).find((x) => x && x.weekTag === w.tag && !x.leer && gleicheMa(x, maId, name)) || null;
      if (e) zeilen.push({ weekTag: w.tag, ersterTag, stand: ARCHIV_STAND.ARCHIVIERT, zeile: e });
      continue;
    }
    const lw = liveVon.get(w.tag);
    const z = lw ? (lw.zeilen || []).find((x) => gleicheMa(x, maId, name)) || null : null;
    if (!z) continue;
    zeilen.push({ weekTag: w.tag, ersterTag,
      stand: wocheVorbei(w, heuteIso) ? ARCHIV_STAND.OFFEN : ARCHIV_STAND.LAUFEND, ...(ersterTag && heuteIso && ersterTag > heuteIso ? { kommt: true } : {}),   // A4 23.12 : KW 53 et KW 1 étaient dites « läuft »
      zeile: archivZeile(z, { weekTag: w.tag, ersterTag }) });
  }
  // Une semaine archivée dont le plan n'est plus chargé reste lisible.
  for (const e of archiv || []) {
    if (!e || e.leer || gesehen.has(e.weekTag) || !gleicheMa(e, maId, name)) continue;
    gesehen.add(e.weekTag);
    zeilen.push({ weekTag: e.weekTag, ersterTag: e.ersterTag || null, stand: ARCHIV_STAND.ARCHIVIERT, zeile: e });
  }
  return zeilen.sort((a, b) => String(b.ersterTag || "").localeCompare(String(a.ersterTag || "")));
}

/** Les Mitarbeiter qui ont un dossier (archive + calcul du jour), triés par nom. */
export function dossierPersonen({ archiv = [], live = [] } = {}) {
  const m = new Map();
  const add = (maId, name) => {
    if (!maId && !name) return;
    const k = maSchluessel(maId, name);
    if (!m.has(k)) m.set(k, { key: k, maId: clean(maId) || "", name: clean(name) || "" });
  };
  for (const e of archiv || []) if (e && !e.leer) add(e.maId, e.name);
  for (const w of live || []) for (const z of (w && w.zeilen) || []) add(z.maId, z.name);
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name, "de"));
}

/** Lecture tolérante de l'archive dans le magasin (un tableau, sinon vide). */
export function archivAusMagazin(S) {
  const a = S && S.wochenArchiv;
  return Array.isArray(a) ? a.filter((e) => e && typeof e === "object" && e.weekTag) : [];
}
