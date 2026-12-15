// ============================================================
//  HOTFIX 15.12 (REPRISE, correction 15 ; repères R04, R05) — clé client `hotfix:ruhe_wochengrenze_1215`.
//  Fiche : docs/schalter/hotfix-ruhe-wochengrenze-1215.md. AUS (absente, « aus », autre valeur, carte illisible) : rien
//  n'est appelé — la Machbarkeit d'aujourd'hui, à l'octet.
//
//  LE DÉFAUT. `ruheVerletzt` (lib/zwilling/machbarkeit.js) ne regardait que la semaine de la nuit — la limite l'avouait :
//  « Die Ruhezeit wird innerhalb der Kalenderwoche geprüft ». Dimanche 14:00-22:00 puis une vacation lundi 06:00 : huit
//  heures de repos, et personne n'était exclu. Et le repos se comptait en minutes de l'APPAREIL (`minutenSeitBasis`) :
//  sur un poste réglé en UTC, le samedi 23:30 → dimanche 10:30 du 29.03.2026 valait 11 h (il en dure 10) ; le
//  samedi 22:00 → dimanche 08:30 du 25.10.2026 valait 10 h 30 (il en dure 11 h 30). Deux postes, deux verdicts.
//
//  SOUS LA CLÉ :
//   ① les voisins se cherchent PAR DATE (le plan est déjà rangé par date dans `planIndex`, toutes semaines lues) :
//     la veille et le lendemain décident s'il y a quelque chose à juger (comme aujourd'hui dans la semaine), et le
//     repos se mesure contre toutes les Schichten de la personne qui commencent de J-2 à J+2 — au-delà, une Schicht
//     de moins de 24 h ne peut pas approcher à moins de 11 h ;
//   ② le repos se compte entre INSTANTS de Berlin (`berlinInstant`), jamais en minutes de l'appareil : le même verdict
//     en UTC et à Berlin. Une fin ≤ début (heure murale) passe au lendemain, comme dans `arbzgMap`. L'heure SAUTÉE
//     (fin mars, 02:00-03:00) se lit comme `berlinInstant` et le navigateur la lisent (02:30 → 03:30 d'été). L'heure
//     RÉPÉTÉE (fin octobre) : un début se lit à sa PREMIÈRE occurrence, une fin à la SECONDE — la Schicht la plus large,
//     la règle de la maison (« on ne fabrique pas du repos », `arbzgMap`/`arbzgMessung`) ;
//   ③ une semaine voisine ABSENTE du plan se dit (`nachbarwocheFehlt`), elle n'exclut personne ;
//   ④ (suite, registre Z, chiffre Z-DST-01) le créneau de « Diese Woche prüfen » (`zeitfenster`, lib/zwilling/paar1215.js)
//     se compte lui aussi en instants de Berlin (`fensterBerlin`) : la nuit 22:00-06:00 dure 9 h le 25.10.2026, 7 h
//     les 29.03.2026 et 28.03.2027 (aujourd'hui : 8 h partout, l'heure lue sans fuseau), et la règle des 11 h de
//     `kollidiert` mesure du temps réel. Une heure illisible occupe la journée de BERLIN (23 h / 25 h aux bascules).
//
//  CE QUI NE CHANGE PAS : la règle. Onze heures (`ARBZG_MINUTEN.ruhe`, la constante de la maison), un chevauchement vaut
//  zéro minute (JOSAN-V2-R06), une Schicht annulée ne compte pas (`geplanteSchicht`, déjà dans `planIndex`). Le plafond
//  « >10h » reste jugé par `arbzgMap` dans machbarkeit.js. Aucune autre clé n'est lue ici.
//  PUR : ni React, ni I/O, ni horloge implicite ; aucune fonction ne lève.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { berlinInstant, berlinTeile, berlinTagPlus } from "./dates.js";
import { ARBZG_MINUTEN } from "./arbzg.js";

export const RUHE_WOCHENGRENZE_SCHALTER = "hotfix:ruhe_wochengrenze_1215";

/** La clé est-elle allumée ? Sans carte, carte illisible, toute autre valeur que « an » : éteinte. */
export function ruheWochengrenzeAn() {
  try { return schalterAn(RUHE_WOCHENGRENZE_SCHALTER) === true; } catch { return false; }
}

/** La phrase de la limite, NUE (règle S74 : une clé de `tt()`). Elle remplace, sous la clé, « innerhalb der Kalenderwoche ». */
export const RUHE_WOCHENGRENZE_TEXT = Object.freeze({
  NACHBARWOCHE_FEHLT: "Für die Ruhezeit am Wochenwechsel fehlt die Nachbarwoche im Plan; eine Schicht dort wird nicht gesehen.",
});

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const STUNDE = 3600000;

/** « HH:MM » → minutes depuis minuit, comme `arbzgMap` les lit (`split(":").map(Number)`) ; `null` si illisible. */
export function minutenVon(hhmm) {
  if (hhmm == null || hhmm === "") return null;
  const t = String(hhmm).split(":").map(Number);
  const v = t[0] * 60 + t[1];
  return Number.isFinite(v) ? v : null;
}

/** Le lundi (« AAAA-MM-JJ ») de la semaine d'un jour ; "" si le jour est illisible. Arithmétique de DATES (UTC). */
export function montagVon(iso) {
  const m = ISO.exec(String(iso == null ? "" : iso));
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (isNaN(d)) return "";
  return berlinTagPlus(iso, -((d.getUTCDay() + 6) % 7));
}

const gleicheWand = (a, b) => !!a && !!b && a.jahr === b.jahr && a.monat === b.monat && a.tag === b.tag
  && a.stunde === b.stunde && a.minute === b.minute;

/** L'instant (ms) de l'heure MURALE de Berlin : jour `iso`, `minuten` depuis minuit (au-delà de 1440 : les jours
 *  suivants). `frueh` : dans l'heure répétée, la première occurrence ; sinon la seconde (celle de `berlinInstant`).
 *  `null` si illisible. */
export function wandInstant(iso, minuten, frueh = false) {
  try {
    const m = ISO.exec(String(iso == null ? "" : iso));
    if (!m || !Number.isFinite(minuten)) return null;
    const d = berlinInstant(+m[1], +m[2], +m[3], 0, minuten);
    if (!d) return null;
    const t = d.getTime();
    if (!frueh) return t;
    return gleicheWand(berlinTeile(new Date(t - STUNDE)), berlinTeile(d)) ? t - STUNDE : t;
  } catch { return null; }
}

/** Une Schicht en instants `{ s, en }` (ms), ou `null` si une borne est illisible. Fin ≤ début en heure murale :
 *  la fin est le lendemain (la règle d'`arbzgMap`). Début au plus tôt, fin au plus tard (heure répétée). */
const SPANNE_MERK = new Map();
export function schichtSpanne(iso, von, bis) {
  const k = `${iso}|${von}|${bis}`;
  if (SPANNE_MERK.has(k)) return SPANNE_MERK.get(k);
  const a = minutenVon(von), b = minutenVon(bis);
  let r = null;
  if (a != null && b != null) {
    const s = wandInstant(iso, a, true);
    const en = wandInstant(iso, b <= a ? b + 1440 : b, false);
    if (s != null && en != null) r = Object.freeze({ s, en });
  }
  if (SPANNE_MERK.size >= 20000) SPANNE_MERK.clear();
  SPANNE_MERK.set(k, r);
  return r;
}

/** Le repos entre deux Schichten, en minutes réelles : de la fin de la première au début de la seconde ; 0 si elles
 *  se chevauchent (JOSAN-V2-R06). */
export function ruheMinuten(x, y) {
  const [a, b] = x.s <= y.s ? [x, y] : [y, x];
  return Math.max(0, Math.round((b.s - a.en) / 60000));
}

/**
 *  Le repos d'UNE vacation simulée face aux Schichten planifiées de la personne, à travers la frontière de semaine.
 *  @param {object} q
 *  @param {string} q.nachtIso      « AAAA-MM-JJ », le jour où la vacation commence
 *  @param {string} q.von, q.bis    « HH:MM »
 *  @param {Function} q.schichtenAm (iso) → [{ von, bis }] : les Schichten de la personne qui COMMENCENT ce jour-là
 *  @returns {{ nachbar: boolean, verletzt: boolean, kuerzeste: { iso, von, bis, minuten } | null }}
 *   `nachbar` : une Schicht la veille ou le lendemain (sinon rien n'est jugé, comme aujourd'hui) ;
 *   `kuerzeste` : le repos le plus court trouvé ; `verletzt` : moins de onze heures.
 */
export function ruhePruefen({ nachtIso, von, bis, schichtenAm } = {}) {
  const leer = { nachbar: false, verletzt: false, kuerzeste: null };
  try {
    const x = schichtSpanne(nachtIso, von, bis);
    if (!x || typeof schichtenAm !== "function") return leer;
    const am = (n) => {
      const iso = berlinTagPlus(nachtIso, n);
      const l = iso ? schichtenAm(iso) : null;
      return Array.isArray(l) ? l.filter(Boolean).map((e) => ({ iso, e })) : [];
    };
    if (!am(-1).length && !am(1).length) return leer;
    let kuerzeste = null;
    for (const n of [-2, -1, 0, 1, 2]) {
      for (const { iso, e } of am(n)) {
        const y = schichtSpanne(iso, e.von, e.bis);
        if (!y) continue;
        const minuten = ruheMinuten(x, y);
        if (!kuerzeste || minuten < kuerzeste.minuten) kuerzeste = { iso, von: String(e.von), bis: String(e.bis), minuten };
      }
    }
    return { nachbar: true, verletzt: !!kuerzeste && kuerzeste.minuten < ARBZG_MINUTEN.ruhe, kuerzeste };
  } catch { return leer; }
}

/** Une nuit du lundi (la veille) ou du dimanche (le lendemain) tombe-t-elle dans une semaine ABSENTE du plan ?
 *  `wocheGelesen(montagIso)` → bool. Un lecteur qui lève vaut « lue » : on ne fabrique pas de limite. */
export function nachbarwocheFehlt(naechte, wocheGelesen) {
  try {
    if (typeof wocheGelesen !== "function") return false;
    return (Array.isArray(naechte) ? naechte : []).some((iso) => {
      const eigen = montagVon(iso);
      return !!eigen && [-1, 1].some((n) => {
        const mt = montagVon(berlinTagPlus(iso, n));
        return !!mt && mt !== eigen && !wocheGelesen(mt);
      });
    });
  } catch { return false; }
}

/** `zeitfenster` (paar1215) sous la clé : `{ von, bis, gelesen }` en minutes RÉELLES depuis 1970 (instants de Berlin),
 *  `iso` « AAAA-MM-JJ », `a`/`b` minutes murales déjà lues (fin ≤ début déjà passée au lendemain) ; `a == null` :
 *  heure illisible, la journée de Berlin. Début au plus tôt, fin au plus tard (heure répétée). `null` si illisible :
 *  l'appelant garde alors son calcul d'aujourd'hui. */
export function fensterBerlin(iso, a, b) {
  try {
    if (a == null) {
      const s = wandInstant(iso, 0, true), en = wandInstant(iso, 1440, true);
      return s != null && en != null && en > s ? { von: s / 60000, bis: en / 60000, gelesen: false } : null;
    }
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    const s = wandInstant(iso, a, true), en = wandInstant(iso, b, false);
    return s != null && en != null && en > s ? { von: s / 60000, bis: en / 60000, gelesen: true } : null;
  } catch { return null; }
}
