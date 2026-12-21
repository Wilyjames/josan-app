// ============================================================
//  TAGESBERICHT · E · ZIELE — CONSTANTES ET LOGIQUE PURE (étape E1–E3, 25.11.2026).
//  Concept v7 §4 « E » (accepté), axe T4. Serveur : 20261125240000_tagesbericht_ziele.sql.
//  Aucune dépendance à React, au réseau ni à l'horloge : « heute » est TOUJOURS passé par l'appelant.
//  Garde : aucune échelle, aucune note, aucun classement, aucun lien avec une rémunération ; un objectif
//  appartient à une FONCTION (Funktionsziel) ou, sans verdict, à une personne (Entwicklungsziel).
//  Les objectifs d'autres modules ne sont pas lus (décision TB.2 : non reliés).
//
//  EXPORTS
//  · HINDERNIS_ARTEN [{ key, label }] — la liste FERMÉE (= tagesbericht_hindernis_arten() du serveur)
//  · STAND_WERTE, ERGEBNIS_WERTE, MESSARTEN, RICHTUNGEN — listes fermées (libellés allemands)
//  · ZWECK_SATZ — la finalité écrite à l'écran
//  · quartalVon(datum) → { von, bis, label } ; quartalPlus(datum, n) → "YYYY-MM-DD" (1er jour)
//  · zielGilt(ziel, datum) → bool : actif (non archivé, non abgeschlossen), datum ∈ [von, bis]
//  · zieleFuerAufgabe(ziele, { funktionId, datum, profilId }) → Funktionsziele de la fonction en vigueur
//      + les Entwicklungsziele de `profilId` en vigueur (un remplaçant passe profilId = soi : jamais ceux d'un autre)
//  · zeitAnteil(ziel, heute) → 0..1 (part écoulée de la période)
//  · messStand(ziel) → { art, anteil:0..1|null, text } : la jauge de l'OBJECTIF (stock de travail), jamais d'une personne
//  · werktagNr(datum) ; wiederkehrend(tage) → bool (même règle que le serveur : ≥ 3 jours ouvrés distincts
//      dans 10 jours ouvrés)
//  · hindernisLabel(key), standLabel(key), ergebnisLabel(key)
// ============================================================

export const ZIELE_SCHALTER = "tagesbericht:ziele";

export const HINDERNIS_ARTEN = Object.freeze([
  { key: "rueckmeldung", label: "Rückmeldung fehlt" },
  { key: "information", label: "Information/Unterlage fehlt" },
  { key: "technik", label: "Technik/System" },
  { key: "kapazitaet", label: "Kapazität/Zeit" },
  { key: "extern", label: "Extern (Kunde, Baustelle, Behörde)" },
  { key: "sonstiges", label: "Sonstiges" },
]);
export const STAND_WERTE = Object.freeze([
  { key: "offen", label: "offen" },
  { key: "in_arbeit", label: "in Arbeit" },
  { key: "erledigt", label: "erledigt" },
  { key: "zurueckgestellt", label: "zurückgestellt" },
]);
export const ERGEBNIS_WERTE = Object.freeze([
  { key: "erreicht", label: "erreicht" },
  { key: "teilweise", label: "teilweise erreicht" },
  { key: "nicht_erreicht", label: "nicht erreicht" },
]);
export const MESSARTEN = Object.freeze([
  { key: "messpunkt", label: "Messpunkt (Zahl, von Hand)" },
  { key: "meilensteine", label: "Meilensteine" },
  { key: "janein", label: "Ja/Nein" },
]);
export const RICHTUNGEN = Object.freeze([
  { key: "hoechstens", label: "höchstens" },
  { key: "mindestens", label: "mindestens" },
]);
export const ZWECK_SATZ = "Ziele dienen der Steuerung der Arbeit und der Unterstützung, nicht der Leistungsbeurteilung einzelner Personen.";
export const KLEIN_TEXT = "kleine Gruppe — im Teamwert enthalten";

const label = (liste) => (key) => (liste.find((x) => x.key === key) || { label: "" }).label;
export const hindernisLabel = label(HINDERNIS_ARTEN);
export const standLabel = label(STAND_WERTE);
export const ergebnisLabel = label(ERGEBNIS_WERTE);

const istTag = (x) => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
const utc = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const zwei = (n) => String(n).padStart(2, "0");

/** Le trimestre civil d'un jour : { von, bis, label } (« Q4 2026 »). */
export function quartalVon(datum) {
  if (!istTag(datum)) return null;
  const j = +datum.slice(0, 4), q = Math.floor((+datum.slice(5, 7) - 1) / 3);
  const m1 = q * 3 + 1, m3 = q * 3 + 3;
  const letzter = new Date(Date.UTC(j, m3, 0)).getUTCDate();
  return { von: `${j}-${zwei(m1)}-01`, bis: `${j}-${zwei(m3)}-${zwei(letzter)}`, label: `Q${q + 1} ${j}` };
}
/** Le premier jour du trimestre n plus loin (n négatif : plus tôt). */
export function quartalPlus(datum, n) {
  const q = quartalVon(datum);
  if (!q) return null;
  const j = +q.von.slice(0, 4), m = +q.von.slice(5, 7) - 1 + 3 * n;
  const d = new Date(Date.UTC(j, m, 1));
  return d.toISOString().slice(0, 10);
}

/** L'objectif vaut-il ce jour-là ? (actif, non archivé, jour dans la période) */
export function zielGilt(ziel, datum) {
  if (!ziel || !istTag(datum)) return false;
  if (ziel.archiviert || ziel.status === "abgeschlossen") return false;
  return String(ziel.von) <= datum && datum <= String(ziel.bis);
}

/** Les objectifs proposés pour une tâche : Funktionsziele de SA fonction, plus les Entwicklungsziele de `profilId`. */
export function zieleFuerAufgabe(ziele, { funktionId = null, datum = null, profilId = null } = {}) {
  return (Array.isArray(ziele) ? ziele : []).filter((z) => zielGilt(z, datum) && (
    (z.art === "funktion" && funktionId != null && z.funktion_id === funktionId)
    || (z.art === "person" && profilId != null && z.profil_id === profilId)));
}

/** La part écoulée de la période (0 avant, 1 après). */
export function zeitAnteil(ziel, heute) {
  if (!ziel || !istTag(ziel.von) || !istTag(ziel.bis) || !istTag(heute)) return 0;
  const a = utc(ziel.von), b = utc(ziel.bis), h = utc(heute);
  if (h <= a) return 0;
  if (h >= b) return 1;
  return (h - a) / (b - a);
}

/** La jauge de l'objectif : Messpunkt (Startwert → dernier relevé → Zielwert), Meilensteine (n/m), Ja/Nein. */
export function messStand(ziel) {
  const z = ziel || {};
  if (z.messart === "meilensteine") {
    const s = Array.isArray(z.schritte) ? z.schritte : [];
    const n = s.filter((x) => x && x.erledigt_am).length;
    return { art: "meilensteine", anteil: s.length ? n / s.length : null, text: `${n} / ${s.length}` };
  }
  if (z.messart === "janein") {
    const ok = z.art === "person" ? z.stand === "erledigt" : !!z.erfuellt_am;
    return { art: "janein", anteil: ok ? 1 : 0, text: ok ? "erfüllt" : "offen" };
  }
  if (z.messart === "messpunkt") {
    const mp = Array.isArray(z.messpunkte) ? z.messpunkte : [];
    const letzter = mp.length ? mp[mp.length - 1] : null;
    if (!letzter) return { art: "messpunkt", anteil: null, text: "noch kein Messpunkt", letzter: null };
    const start = Number(z.startwert), ziel_ = Number(z.zielwert), wert = Number(letzter.wert);
    let anteil;
    if (start === ziel_) {
      anteil = z.richtung === "hoechstens" ? (wert <= ziel_ ? 1 : 0) : (wert >= ziel_ ? 1 : 0);
    } else {
      anteil = (wert - start) / (ziel_ - start);
    }
    anteil = Math.max(0, Math.min(1, anteil));
    const einheit = z.einheit ? " " + z.einheit : "";
    return { art: "messpunkt", anteil, text: `${start}${einheit} → ${wert}${einheit} → ${ziel_}${einheit}`, letzter };
  }
  return { art: null, anteil: null, text: "" };
}

/** Le rang d'un jour ouvré (samedi, dimanche = rang du vendredi) — même règle que tagesbericht_werktag_nr. */
export function werktagNr(datum) {
  if (!istTag(datum)) return null;
  const tage = Math.round((utc(datum) - Date.UTC(2024, 0, 1)) / 86400000);
  const isodow = ((new Date(utc(datum)).getUTCDay() + 6) % 7) + 1;
  return Math.floor(tage / 7) * 5 + Math.min(isodow, 5) - 1;
}

/** « wiederkehrend » : ≥ 3 jours ouvrés distincts dans une fenêtre de 10 jours ouvrés. */
export function wiederkehrend(tage) {
  const nr = [...new Set((Array.isArray(tage) ? tage : []).map(werktagNr).filter((x) => x != null))].sort((a, b) => a - b);
  for (let i = 0; i < nr.length; i++) {
    let n = 0;
    for (let j = i; j < nr.length && nr[j] - nr[i] <= 9; j++) n++;
    if (n >= 3) return true;
  }
  return false;
}

/** Un Messpunkt saisi (k97p n° 11) : vide → null (« nicht gemessen », le serveur refuse) ; une ganze Zahl de 0 à
 *  1 000 000 → { wert } ; tout autre (décimal, signe, lettres, trop grand) → { fehler } — jamais envoyé tel quel. */
export function messwertLesen(roh) {
  const t = String(roh == null ? "" : roh).trim();
  if (t === "") return { wert: null };
  if (!/^\d+$/.test(t) || Number(t) > 1000000) return { fehler: "Bitte eine ganze Zahl von 0 bis 1.000.000 eingeben." };
  return { wert: Number(t) };
}
