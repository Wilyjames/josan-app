// ============================================================
//  TAGESBERICHT — LA LOGIQUE PURE (lot A2, Stufe A, 24.11.2026, SUIVI 1065n).
//  Contrat : docs/tagesbericht/VERTRAG-STUFE-A.md §2 (formes), §3 (règles), §5 (interfaces).
//
//  Aucune dépendance à React, au réseau, au magasin ni à l'horloge : « heute » est
//  TOUJOURS passé par l'appelant ("YYYY-MM-DD" ou Date, lue comme jour de Berlin).
//  Les dates sont des jours "YYYY-MM-DD" ; l'arithmétique se fait en UTC sur la date
//  (aucun jour de 23 ni 25 heures à l'heure d'été). Aucun lien avec la paie : ce
//  fichier n'importe ni lohn/, ni abwesenheit/, ni zeitbefund/, ni le Stundenzettel.
//
//  EXPORTS
//  · themenAmTag(bericht, datum) → [{ funktion, themen:[thema], vertretung:bool }]
//      haupt en vigueur ce jour (zuordnung ET thema) ; vertretung seulement les jours de
//      `vertretung_aktiv` ; + toute tâche qui a une entrée ce jour (le passé reste visible).
//      Tri : position de la fonction, puis position de la tâche.
//  · tagErfasst(tag) → bool : un texte (erledigt/geplant/zielbezug) OU un statut de
//      STATUS_ERFASST_OHNE_TEXT (urlaub, krank, frei ; train11 : + schulung). Lit aussi la forme Team (n_erledigt / n_geplant / n_ziel). Kompakt (20261126100000) :
//      le Geplant du jour (`tag.geplant`, absent hier) compte comme un texte ; forme Team : il est dans n_geplant.
//  · tagStunden(tag) → nombre|null : bis − von en heures décimales (8.5) ; null sans heure.
//  · zeitVorschlag(bericht) → {von,bis} : person.std_* › standard › STANDARDZEIT.
//  · zeitFuerTag(bericht, tag) → {von,bis}|null : l'heure du jour, sinon la proposition
//      dès que le jour a un contenu (texte ou statut de travail) ; jamais pour
//      urlaub/krank/frei/feiertag ni pour un jour vide.
//  · ersteZuordnung(zuordnungen) → "YYYY-MM-DD"|null : le plus petit gueltig_ab.
//  · inZuordnung(datum, zuordnungen) → bool : au moins une affectation (haupt OU vertretung)
//      en vigueur ce jour (gueltig_ab ≤ jour ≤ gueltig_bis|∞).
//  · sollTage(von, bis, { heute, ab, zuordnungen, tage }) → ["YYYY-MM-DD"] : lundi–vendredi,
//      sans fériés RP, ≤ heute, ≥ ab, couverts par l'UNION des affectations (décision du
//      coordinateur : un départ, un trou entre deux affectations ne sont pas dus), sans les
//      jours au statut `feiertag` de `tage`. `zuordnungen` absent (null) = pas de filtre ;
//      un tableau (même vide) filtre. `ab` reste pour la compatibilité.
//  · periodenKennzahlen(tage, von, bis, { heute, ab, zuordnungen }) → Kennzahlen (voir KENNZAHLEN)
//  · monatsKennzahlen(bericht, jahr, monat, heute) → Kennzahlen (monat 1–12)
//  · jahresUebersicht(bericht, jahr, heute) → 12 × { monat, von, bis, ...Kennzahlen }
//  · teamKennzahlen(team, von, bis, heute) → { personen:[{ profil_id, email, ...Kennzahlen }], gesamt, total }
//      (`gesamt` et `total` sont le même objet : la somme, Ø et quote recalculés sur la somme)
//  · monatsGitter(jahr, monat) → semaines (lundi d'abord) de { datum, imMonat, wochenende, feiertag, kw }
//  · kwVon(datum) → { kw, jahr, von, bis, tage:[7 jours] } (lundi–dimanche, année ISO)
//  · kwLabel(datum) → "KW 53 · 28.12.2026 – 03.01.2027"
//  · kwUebersicht(bericht, datum, heute) → { kw, jahr, von, bis, label, tage:[{ datum, tag, erfasst,
//      stunden, wochenende, feiertag, klasse }], kennzahlen }
//  · tagStatusKlasse(tag, datum, feiertage, heute, { ab, zuordnungen }?) → 'erfasst'|'offen'|'heute'|'we'|
//      'feiertag'|'urlaub'|'krank'|'frei'|'leer'. Ordre : statut urlaub/krank/frei/feiertag ›
//      férié RP › saisi › aujourd'hui › week-end › jour ouvré passé non saisi (offen) › leer
//      (futur, avant la première affectation, hors de toute affectation). `feiertage` : Set, tableau ou null (= RP calculé).
//  · stundenText(n) → "8,5 Std." ("—" sans valeur) · zeitRaster() → ["05:00", …, "23:00"] (73)
//  · feiertageRP(jahr) → Set des fériés RP · istWochenende(datum) · tagIso(x)
//
//  KENNZAHLEN = { erfasst, soll, offen, wochenende, stunden, tageMitZeit, ohneZeit, schnitt, quote,
//    einsatz, status:{<key>:n}, themen, geplant, ziel, nachgetragen, sonstige, offeneTage }
//   · erfasst      jours du Soll saisis (« saisi en jours ouvrés ») ;
//   · soll / offen nombre de jours du Soll / du Soll non saisis (offeneTage : leur liste) ;
//   · wochenende   samedis et dimanches saisis (jamais dans le Soll ni dans erfasst) ;
//   · sonstige     jours ouvrés saisis HORS Soll (férié travaillé, futur, hors affectation) ;
//   · stunden      somme des heures de tous les jours de la période (week-end compris) ;
//   · tageMitZeit  jours avec une heure ; ohneZeit : jours saisis SANS heure (hors
//                  urlaub/krank/frei/feiertag, qui n'en ont pas à avoir) — jamais dans Ø ;
//   · schnitt      stunden / tageMitZeit (null si aucun) ; quote : erfasst / soll, bornée à 1
//                  (null si soll = 0) ;
//   · einsatz      jours au statut « einsatz » (= status.einsatz) ;
//   · status       compte par clé de STATUS_KEYS (toutes présentes, 0 par défaut) ;
//   · themen / geplant / ziel  nombre d'entrées avec erledigt / geplant / zielbezug ;
//   · nachgetragen jours marqués par le serveur.
//  Toutes les sommes portent sur les jours de [von, bis] ; seuls le Soll (et donc erfasst,
//  offen, quote) s'arrêtent à `heute`.
// ============================================================
import { feiertageLand } from "../../lib/feiertageLand.js";
import { istLeer } from "./textFormat.js";
import { berlinTag, berlinTagPlus, isoWeek, isoJahr } from "../../lib/dates.js"; import { zahlenAn, heuteOffenZahl } from "../../lib/hotfixZahlen1215.js"; import { chiffres1216An, nichtSollStatus } from "../../lib/hotfixChiffres1216.js";   /* Z 15.12 hotfix:zahlen_1215 : jours du jour séparés des jours dus (R53) */
import {
  FEIERTAG_LAND, STANDARDZEIT, STATUS_KEYS, STATUS_OHNE_BERICHT, STATUS_ERFASST_OHNE_TEXT,
  ZEIT_VON_MIN, ZEIT_BIS_MAX, ZEIT_RASTER_MIN,
} from "./konstanten.js";

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ZEIT_RE = /^(\d{1,2}):(\d{2})(?::\d{2})?$/;
const TEXT_FELDER = ["erledigt", "geplant", "zielbezug"];
/** Les statuts sans heure de travail : jamais de proposition d'heure, jamais « heure manquante ». */
const STATUS_OHNE_ZEIT = Object.freeze([...STATUS_OHNE_BERICHT, "feiertag"]);

// ---------- dates ----------

/** Un jour "YYYY-MM-DD" : la chaîne telle quelle (si valide), une Date lue comme jour de Berlin, sinon "". */
export function tagIso(x) {
  if (x instanceof Date) return isNaN(x) ? "" : berlinTag(x);
  const s = String(x == null ? "" : x).trim().slice(0, 10);
  const m = ISO_RE.exec(s);
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return isNaN(d) || d.toISOString().slice(0, 10) !== s ? "" : s;
}
const utcMs = (iso) => { const m = ISO_RE.exec(iso); return Date.UTC(+m[1], +m[2] - 1, +m[3]); };
const plus = (iso, n) => berlinTagPlus(iso, n);
/** 0 = lundi … 6 = dimanche. */
const wochentag = (iso) => (new Date(utcMs(iso)).getUTCDay() + 6) % 7;
export const istWochenende = (datum) => { const d = tagIso(datum); return !!d && wochentag(d) >= 5; };
const pad2 = (n) => String(n).padStart(2, "0");
const monatsErster = (jahr, monat) => `${jahr}-${pad2(monat)}-01`;
const monatsLetzter = (jahr, monat) => new Date(Date.UTC(jahr, monat, 0)).toISOString().slice(0, 10);
const deDatum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

/** Les jours de von à bis inclus. */
function tageZwischen(von, bis) {
  const a = tagIso(von), b = tagIso(bis);
  if (!a || !b || a > b) return [];
  const out = [];
  for (let d = a; d <= b; d = plus(d, 1)) out.push(d);
  return out;
}

const FEIERTAG_MERK = new Map();
/** Les fériés du Land de la maison (RP) d'une année, en Set (gardé en mémoire). */
export function feiertageRP(jahr) {
  const j = Number(jahr);
  let s = FEIERTAG_MERK.get(j);
  if (!s) { s = new Set(feiertageLand(j, FEIERTAG_LAND)); FEIERTAG_MERK.set(j, s); }
  return s;
}
const istFeiertag = (iso) => feiertageRP(Number(iso.slice(0, 4))).has(iso);

// ---------- un jour ----------

/** Un texte compte s'il dit quelque chose : seulement des blancs, des marques de forme ou des
 *  préfixes de liste (textFormat.istLeer, A11) ne comptent pas. */
const hatText = (v) => typeof v === "string" && !istLeer(v);

/** Saisi : un texte, ou un statut « sans rapport » (urlaub/krank/frei ; train11 : schulung). Un statut de travail
 *  seul (Büro, Homeoffice …) ne suffit pas. */
export function tagErfasst(tag) {
  if (!tag) return false;
  if (STATUS_ERFASST_OHNE_TEXT.includes(tag.status)) return true;
  if (Array.isArray(tag.eintraege)) {
    return tag.eintraege.some((e) => e && TEXT_FELDER.some((f) => hatText(e[f]))) || hatText(tag.geplant);
  }
  // forme Team : les comptes rendus par tagesbericht_team
  return (Number(tag.n_erledigt) || 0) + (Number(tag.n_geplant) || 0) + (Number(tag.n_ziel) || 0) > 0;
}

/** "HH:MM" → minutes, ou null. */
function minuten(z) {
  const m = ZEIT_RE.exec(String(z == null ? "" : z).trim());
  if (!m) return null;
  const h = +m[1], mi = +m[2];
  return h > 24 || mi > 59 ? null : h * 60 + mi;
}
const rund2 = (n) => Math.round(n * 100) / 100;

/** bis − von en heures décimales ; null si une heure manque ou si bis ≤ von (le serveur l'interdit). */
export function tagStunden(tag) {
  if (!tag) return null;
  const a = minuten(tag.von), b = minuten(tag.bis);
  if (a == null || b == null || b <= a) return null;
  return rund2((b - a) / 60);
}

const zeitPaar = (von, bis) => {
  const a = minuten(von), b = minuten(bis);
  return a != null && b != null && b > a ? { von: String(von).slice(0, 5), bis: String(bis).slice(0, 5) } : null;
};

/** La proposition d'heure : celle de la personne, sinon le standard du serveur, sinon STANDARDZEIT. */
export function zeitVorschlag(bericht) {
  const p = bericht && bericht.person;
  const s = bericht && bericht.standard;
  return (p && zeitPaar(p.std_von, p.std_bis)) || (s && zeitPaar(s.von, s.bis)) || { ...STANDARDZEIT };
}

/** L'heure à montrer pour un jour : la sienne, sinon la proposition dès qu'il a un contenu. */
export function zeitFuerTag(bericht, tag) {
  if (!tag) return null;
  const eigen = zeitPaar(tag.von, tag.bis);
  if (eigen) return eigen;
  if (STATUS_OHNE_ZEIT.includes(tag.status)) return null;
  const inhalt = !!tag.status || tagErfasst(tag);
  return inhalt ? zeitVorschlag(bericht) : null;
}

// ---------- tâches d'un jour ----------

const gilt = (x, d) => !!x && String(x.gueltig_ab || "") <= d && (x.gueltig_bis == null || x.gueltig_bis === "" || d <= String(x.gueltig_bis));
const posNum = (p) => (Number.isFinite(Number(p)) && p !== null && p !== "" ? Number(p) : Number.POSITIVE_INFINITY);
const vergleich = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Les tâches d'un jour, groupées par fonction. Voir §2 « Tâches d'un jour ». */
export function themenAmTag(bericht, datum) {
  const d = tagIso(datum);
  if (!bericht || !d) return [];
  const zuordnungen = Array.isArray(bericht.zuordnungen) ? bericht.zuordnungen : [];
  const funktionen = Array.isArray(bericht.funktionen) ? bericht.funktionen : [];
  const themen = Array.isArray(bericht.themen) ? bericht.themen : [];
  const aktiv = Array.isArray(bericht.vertretung_aktiv) ? bericht.vertretung_aktiv : [];
  const tag = (Array.isArray(bericht.tage) ? bericht.tage : []).find((t) => t && tagIso(t.datum) === d);

  const haupt = new Set(zuordnungen.filter((z) => z && z.art === "haupt" && gilt(z, d)).map((z) => z.funktion_id));
  const vertretung = new Set(
    zuordnungen.filter((z) => z && z.art === "vertretung" && gilt(z, d)
      && aktiv.some((a) => a && a.funktion_id === z.funktion_id && tagIso(a.datum) === d))
      .map((z) => z.funktion_id).filter((f) => !haupt.has(f)),
  );
  const mitEintrag = new Set((tag && Array.isArray(tag.eintraege) ? tag.eintraege : []).map((e) => e && e.thema_id).filter(Boolean));

  const gruppen = new Map();
  const gruppe = (fid) => {
    let g = gruppen.get(fid);
    if (!g) {
      const funktion = funktionen.find((f) => f && f.id === fid) || { id: fid, name: "", position: null };
      // une fonction qui n'apparaît que par une entrée passée : vertretung si la personne n'y est pas haupt
      const vert = vertretung.has(fid)
        || (!haupt.has(fid) && zuordnungen.some((z) => z && z.funktion_id === fid && z.art === "vertretung")
            && !zuordnungen.some((z) => z && z.funktion_id === fid && z.art === "haupt"));
      g = { funktion, themen: [], vertretung: vert };
      gruppen.set(fid, g);
    }
    return g;
  };
  const gesehen = new Set();
  for (const t of themen) {
    if (!t || gesehen.has(t.id)) continue;
    const laufend = (haupt.has(t.funktion_id) || vertretung.has(t.funktion_id)) && gilt(t, d);
    if (laufend || mitEintrag.has(t.id)) { gesehen.add(t.id); gruppe(t.funktion_id).themen.push(t); }
  }
  const liste = [...gruppen.values()];
  for (const g of liste) {
    g.themen.sort((a, b) => posNum(a.position) - posNum(b.position) || vergleich(String(a.titel || ""), String(b.titel || "")) || vergleich(String(a.id), String(b.id)));
  }
  liste.sort((a, b) => posNum(a.funktion.position) - posNum(b.funktion.position)
    || vergleich(String(a.funktion.name || ""), String(b.funktion.name || "")) || vergleich(String(a.funktion.id), String(b.funktion.id)));
  return liste;
}

// ---------- Soll et Kennzahlen ----------

/** Le plus petit gueltig_ab d'une liste d'affectations (null si aucune). */
export function ersteZuordnung(zuordnungen) {
  let ab = null;
  for (const z of Array.isArray(zuordnungen) ? zuordnungen : []) {
    const g = z && tagIso(z.gueltig_ab);
    if (g && (ab === null || g < ab)) ab = g;
  }
  return ab;
}

/** Au moins une affectation (haupt ou vertretung) en vigueur ce jour-là. */
export function inZuordnung(datum, zuordnungen) {
  const d = tagIso(datum);
  return !!d && (Array.isArray(zuordnungen) ? zuordnungen : []).some((z) => gilt(z, d));
}

/** Les jours dus : lundi–vendredi, sans fériés RP, ≤ heute, ≥ ab, dans une affectation, sans statut feiertag. */
export function sollTage(von, bis, { heute = null, ab = null, zuordnungen = null, tage = null } = {}) {
  const h = heute == null ? "" : tagIso(heute);
  const a = ab == null ? "" : tagIso(ab);
  const c16 = chiffres1216An(); const frei = new Set((Array.isArray(tage) ? tage : []).filter((t) => t && (c16 ? nichtSollStatus(t.status) : t.status === "feiertag")).map((t) => tagIso(t.datum))); const heuteDa = c16 && h && (Array.isArray(tage) ? tage : []).some((t) => t && tagIso(t.datum) === h && tagErfasst(t));   /* FIX-CHIFFRES 16.12 G1 (hotfix:chiffres_1216) : Urlaub, Krank, Frei ne sont pas dus ; G2 : le jour même n'est dû que s'il est déjà saisi ; AUS : la règle d'hier */
  return tageZwischen(von, bis).filter((d) => wochentag(d) < 5 && !istFeiertag(d)
    && (!h || (c16 ? d < h || (d === h && heuteDa) : d <= h)) && (!a || d >= a) && !frei.has(d)
    && (!Array.isArray(zuordnungen) || inZuordnung(d, zuordnungen)));
}

function leereKennzahlen() {
  const status = {};
  for (const k of STATUS_KEYS) status[k] = 0;
  return { erfasst: 0, soll: 0, offen: 0, wochenende: 0, stunden: 0, tageMitZeit: 0, ohneZeit: 0, schnitt: null,
    quote: null, einsatz: 0, status, themen: 0, geplant: 0, ziel: 0, nachgetragen: 0, sonstige: 0, offeneTage: [] };
}
function abschliessen(k) {
  k.stunden = rund2(k.stunden);
  k.offen = Math.max(0, k.soll - k.erfasst);
  k.schnitt = k.tageMitZeit > 0 ? rund2(k.stunden / k.tageMitZeit) : null;
  k.quote = k.soll > 0 ? Math.min(1, k.erfasst / k.soll) : null;
  k.einsatz = k.status.einsatz || 0;
  return k;
}
const zaehle = (tag, feld, nFeld) => (Array.isArray(tag.eintraege)
  ? tag.eintraege.filter((e) => e && hatText(e[feld])).length + (feld === "geplant" && hatText(tag.geplant) ? 1 : 0)   // Kompakt : + le Geplant du jour (= n_geplant)
  : Number(tag[nFeld]) || 0);

/** Les Kennzahlen d'une liste de jours (forme Bericht ou Team) sur [von, bis]. */
export function periodenKennzahlen(tage, von, bis, { heute = null, ab = null, zuordnungen = null } = {}) {
  const k = leereKennzahlen();
  const a = tagIso(von), b = tagIso(bis);
  if (!a || !b || a > b) return abschliessen(k);
  const imZeitraum = [];
  const proTag = new Map();
  for (const t of Array.isArray(tage) ? tage : []) {
    const d = t && tagIso(t.datum);
    if (!d || d < a || d > b || proTag.has(d)) continue;
    proTag.set(d, t);
    imZeitraum.push(t);
  }
  const soll = sollTage(a, b, { heute, ab, zuordnungen, tage: imZeitraum }); const c16 = chiffres1216An(), hh = heute == null ? "" : tagIso(heute), heuteFaellig = c16 && hh && hh >= a && hh <= b && sollTage(hh, hh, { heute: plus(hh, 1), ab, zuordnungen, tage: imZeitraum }).length === 1 && !tagErfasst(proTag.get(hh)) ? 1 : 0;   /* FIX-CHIFFRES 16.12 G2 : « heute offen » à part */
  const sollSet = new Set(soll);
  k.soll = soll.length;
  for (const d of soll) { if (!tagErfasst(proTag.get(d))) k.offeneTage.push(d); }
  for (const [d, t] of proTag) {
    const erfasst = tagErfasst(t) && !(c16 && nichtSollStatus(t.status));   /* FIX-CHIFFRES 16.12 G1 : une absence n'est ni due ni « erfasst » (AUS : comme hier) */
    if (erfasst) {
      if (sollSet.has(d)) k.erfasst += 1;
      else if (wochentag(d) >= 5) k.wochenende += 1;
      else k.sonstige += 1;
    }
    const std = tagStunden(t);
    if (std != null) { k.stunden += std; k.tageMitZeit += 1; }
    else if (erfasst && !STATUS_OHNE_ZEIT.includes(t.status)) k.ohneZeit += 1;
    if (t.status && Object.prototype.hasOwnProperty.call(k.status, t.status)) k.status[t.status] += 1;
    k.themen += zaehle(t, "erledigt", "n_erledigt");
    k.geplant += zaehle(t, "geplant", "n_geplant");
    k.ziel += zaehle(t, "zielbezug", "n_ziel");
    if (t.nachgetragen === true) k.nachgetragen += 1;
  }
  if (heuteFaellig) { k.offeneTage.push(hh); } const r = abschliessen(k); if (c16) { r.offen += heuteFaellig; r.heuteOffen = heuteFaellig; } return r;   /* FIX-CHIFFRES 16.12 G2 : taux et Soll sur les jours clos ; offen = überfällig + heute (offenText les sépare) ; AUS : abschliessen(k) */
}

/** Les Kennzahlen d'un mois (monat 1–12) d'un Bericht. */
export function monatsKennzahlen(bericht, jahr, monat, heute) {
  const j = Number(jahr), m = Number(monat);
  return periodenKennzahlen(bericht && bericht.tage, monatsErster(j, m), monatsLetzter(j, m),
    { heute, zuordnungen: (bericht && bericht.zuordnungen) || [] });
}

/** Les 12 mois d'une année. */
export function jahresUebersicht(bericht, jahr, heute) {
  const j = Number(jahr);
  return Array.from({ length: 12 }, (_, i) => ({
    monat: i + 1, von: monatsErster(j, i + 1), bis: monatsLetzter(j, i + 1),
    ...monatsKennzahlen(bericht, j, i + 1, heute),
  }));
}

/** Additionne des Kennzahlen (Ø et quote recalculés sur la somme). */
function summe(liste) {
  const k = leereKennzahlen();
  for (const x of liste) {
    for (const f of ["erfasst", "soll", "wochenende", "stunden", "tageMitZeit", "ohneZeit", "themen", "geplant", "ziel", "nachgetragen", "sonstige"]) k[f] += x[f];
    for (const s of STATUS_KEYS) k.status[s] += x.status[s] || 0;
    k.offeneTage.push(...x.offeneTage);
  }
  return abschliessen(k);
}

/** Par personne et en tout. Le Soll d'une personne ne couvre que les jours de ses affectations. */
export function teamKennzahlen(team, von, bis, heute) {
  const personen = (team && Array.isArray(team.personen) ? team.personen : []).map((p) => ({
    profil_id: p.profil_id, email: p.email ?? null,
    ...periodenKennzahlen(p.tage, von, bis, { heute, zuordnungen: p.funktionen || [] }),
  }));
  const gesamt = summe(personen);
  if (chiffres1216An()) { gesamt.heuteOffen = personen.reduce((x, p) => x + (p.heuteOffen || 0), 0); gesamt.offen += gesamt.heuteOffen; } else if (zahlenAn()) gesamt.heuteOffen = heuteOffenZahl(gesamt.offeneTage, heute); gesamt.offeneTage = [];   // une liste de jours n'a pas de sens sur plusieurs personnes
  return { personen, gesamt, total: gesamt };
}

// ---------- calendrier ----------

/** Les semaines d'un mois, lundi d'abord, jours débordants inclus (imMonat = false). */
export function monatsGitter(jahr, monat) {
  const j = Number(jahr), m = Number(monat);
  if (!Number.isInteger(j) || !Number.isInteger(m) || m < 1 || m > 12) return [];
  const erster = monatsErster(j, m), letzter = monatsLetzter(j, m);
  const start = plus(erster, -wochentag(erster));
  const ende = plus(letzter, 6 - wochentag(letzter));
  const wochen = [];
  for (let d = start; d <= ende; d = plus(d, 7)) {
    const kw = isoWeek(d);
    wochen.push(Array.from({ length: 7 }, (_, i) => {
      const x = plus(d, i);
      return { datum: x, imMonat: x >= erster && x <= letzter, wochenende: i >= 5, feiertag: istFeiertag(x), kw };
    }));
  }
  return wochen;
}

/** La semaine ISO d'un jour : numéro, année ISO (celle du jeudi), lundi, dimanche, les 7 jours. */
export function kwVon(datum) {
  const d = tagIso(datum);
  if (!d) return null;
  const von = plus(d, -wochentag(d));
  return { kw: isoWeek(von), jahr: isoJahr(von), von, bis: plus(von, 6), tage: Array.from({ length: 7 }, (_, i) => plus(von, i)) };
}

/** "KW 53 · 28.12.2026 – 03.01.2027". */
export function kwLabel(datum) {
  const w = kwVon(datum);
  return w ? `KW ${w.kw} · ${deDatum(w.von)} – ${deDatum(w.bis)}` : "";
}

const alsSet = (f) => (f instanceof Set ? f : Array.isArray(f) ? new Set(f) : null);

/** La classe d'une case de calendrier (sans le préfixe tb-monat-tag--). */
export function tagStatusKlasse(tag, datum, feiertage, heute, { ab = null, zuordnungen = null } = {}) {
  const d = tagIso(datum || (tag && tag.datum));
  if (!d) return "leer";
  const st = tag && tag.status;
  if (st === "urlaub" || st === "krank" || st === "frei" || st === "feiertag") return st;
  const set = alsSet(feiertage);
  if (set ? set.has(d) : istFeiertag(d)) return "feiertag";
  if (tagErfasst(tag)) return "erfasst";
  const h = heute == null ? "" : tagIso(heute);
  if (h && d === h) return "heute";
  if (wochentag(d) >= 5) return "we";
  const a = ab == null ? "" : tagIso(ab);
  if (h && d < h && (!a || d >= a) && (!Array.isArray(zuordnungen) || inZuordnung(d, zuordnungen))) return "offen";
  return "leer";
}

/** La semaine d'un jour, prête pour la KW-Leiste. */
export function kwUebersicht(bericht, datum, heute) {
  const w = kwVon(datum);
  if (!w) return null;
  const tage = (bericht && Array.isArray(bericht.tage)) ? bericht.tage : [];
  const zuordnungen = (bericht && bericht.zuordnungen) || [];
  return {
    kw: w.kw, jahr: w.jahr, von: w.von, bis: w.bis, label: kwLabel(w.von),
    tage: w.tage.map((d) => {
      const tag = tage.find((t) => t && tagIso(t.datum) === d) || null;
      return { datum: d, tag, erfasst: tagErfasst(tag), stunden: tagStunden(tag), wochenende: wochentag(d) >= 5,
        feiertag: istFeiertag(d), klasse: tagStatusKlasse(tag, d, null, heute, { zuordnungen }) };
    }),
    kennzahlen: periodenKennzahlen(tage, w.von, w.bis, { heute, zuordnungen }),
  };
}

// ---------- textes et heures ----------

/** 8.5 → "8,5 Std." ; 8 → "8 Std." ; 7.75 → "7,75 Std." ; sans valeur → "—". */
export function stundenText(n) {
  if (n === null || n === undefined || n === "" || !Number.isFinite(Number(n))) return "—";
  const r = rund2(Number(n));
  return `${String(r).replace(".", ",")} Std.`;
}

/** Les heures proposées : ZEIT_VON_MIN … ZEIT_BIS_MAX au pas de ZEIT_RASTER_MIN. */
export function zeitRaster() {
  const a = minuten(ZEIT_VON_MIN), b = minuten(ZEIT_BIS_MAX), out = [];
  for (let m = a; m <= b; m += ZEIT_RASTER_MIN) out.push(`${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`);
  return out;
}


// ============================================================
//  B · DIALOG (étape B, clé tagesbericht:dialog, 20261125220000) — la logique pure du dialogue.
//  La forme lue est celle de tagesbericht_dialog_lesen (contrat §2 quater) :
//    { profil_id, rolle:"selbst"|"leitung"|"admin", darf_schreiben, heute, nachrichten:[…], gelesen:{datum:ts},
//      gegenseite_gelesen:{datum:ts}, punkte:[…], weitergaben:{ gegeben:[…], erhalten:[…] } }
//  Aucune horloge ici : « jetzt » (ms ou ISO) et « heute » sont passés par l'appelant.
//  · fadenVon(dialog, datum, themaId|null) → les messages d'un fil (jour : themaId null), dans l'ordre
//  · offenerPunkt(dialog, datum, themaId|null) → le point « Braucht GF » ouvert de ce fil, ou null
//  · weitergabeZustand(w, heute) → "angeboten"|"angenommen"|"abgelehnt"|"zurueckgezogen"|"verfallen"
//  · weitergabeBloecke(dialog, datum, vorhandeneIds) → les blocs de TagEditor des tâches REÇUES et acceptées ce
//      jour-là (forme de themenAmTag, `weitergabe: true`), sans celles déjà montrées
//  · korrigierbar(nachricht, jetzt) → bool : le sien, non retiré, dans les 15 minutes
//  · ungelesenAmTag(dialog, datum) → nombre de messages de l'autre côté après la dernière lecture
//  · offenePunkteSortiert(punkte) → Dringend d'abord, puis le plus ancien
// ============================================================

const dialogListe = (x) => (Array.isArray(x) ? x : []);
const gleicherFaden = (datum, themaId) => (n) => n && tagIso(n.datum) === tagIso(datum)
  && ((n.thema_id == null && themaId == null) || n.thema_id === themaId);

/** Les messages d'un fil (jour si themaId est null), dans l'ordre d'écriture. */
export function fadenVon(dialog, datum, themaId = null) {
  if (!dialog || !tagIso(datum)) return [];
  return dialogListe(dialog.nachrichten).filter(gleicherFaden(datum, themaId ?? null))
    .slice().sort((a, b) => vergleich(String(a.erstellt_am || ""), String(b.erstellt_am || "")) || vergleich(String(a.id), String(b.id)));
}

/** Le point « Braucht GF » ouvert de ce fil, ou null. */
export function offenerPunkt(dialog, datum, themaId = null) {
  if (!dialog || !tagIso(datum)) return null;
  return dialogListe(dialog.punkte).find((k) => gleicherFaden(datum, themaId ?? null)(k) && k.status === "offen") || null;
}

/** L'état lisible d'une Weitergabe ; « verfallen » : offerte et non décidée, jour passé. */
export function weitergabeZustand(w, heute) {
  if (!w) return null;
  if (w.status === "angeboten" && (w.verfallen === true || (tagIso(heute) && tagIso(w.datum) && tagIso(w.datum) < tagIso(heute)))) return "verfallen";
  return w.status || null;
}

/** Les blocs des tâches reçues et ACCEPTÉES ce jour-là, à la forme de themenAmTag (`weitergabe: true`). */
export function weitergabeBloecke(dialog, datum, vorhandeneIds = []) {
  const d = tagIso(datum);
  if (!dialog || !d || !dialog.weitergaben) return [];
  const schon = new Set(dialogListe(vorhandeneIds));
  const gruppen = new Map();
  for (const w of dialogListe(dialog.weitergaben.erhalten)) {
    if (!w || w.status !== "angenommen" || tagIso(w.datum) !== d || schon.has(w.thema_id)) continue;
    schon.add(w.thema_id);
    let g = gruppen.get(w.funktion_id);
    if (!g) {
      g = { funktion: { id: w.funktion_id, name: w.funktion_name || "", position: null }, themen: [], vertretung: false, weitergabe: true, von_name: w.von_name || "" };
      gruppen.set(w.funktion_id, g);
    }
    g.themen.push({ id: w.thema_id, funktion_id: w.funktion_id, titel: w.titel, position: w.position ?? null });
  }
  const liste = [...gruppen.values()];
  for (const g of liste) g.themen.sort((a, b) => posNum(a.position) - posNum(b.position) || vergleich(String(a.titel || ""), String(b.titel || "")));
  return liste.sort((a, b) => vergleich(String(a.funktion.name || ""), String(b.funktion.name || "")) || vergleich(String(a.funktion.id), String(b.funktion.id)));
}

/** Un message se corrige par son auteur, non retiré, dans les DIALOG_KORREKTUR_MIN minutes (serveur : 15). */
export function korrigierbar(n, jetzt) {
  if (!n || n.eigen !== true || n.zurueckgezogen || n.geschwaerzt || !n.korrigierbar_bis) return false;
  const t = typeof jetzt === "number" ? jetzt : Date.parse(jetzt);
  const bis = Date.parse(n.korrigierbar_bis);
  return Number.isFinite(t) && Number.isFinite(bis) && t <= bis;
}

/** Les messages de l'autre côté écrits après la dernière lecture du jour (rien de retiré). */
export function ungelesenAmTag(dialog, datum) {
  const d = tagIso(datum);
  if (!dialog || !d) return 0;
  const gelesen = dialog.gelesen && dialog.gelesen[d] ? Date.parse(dialog.gelesen[d]) : null;
  return dialogListe(dialog.nachrichten).filter((n) => n && tagIso(n.datum) === d && !n.eigen && !n.zurueckgezogen
    && (gelesen == null || Date.parse(n.erstellt_am) > gelesen)).length;
}

/** Les points ouverts : Dringend d'abord, puis le plus ancien (comme le serveur). */
export function offenePunkteSortiert(punkte) {
  return dialogListe(punkte).slice().sort((a, b) => (b.dringend === true) - (a.dringend === true)
    || vergleich(String(a.gesetzt_am || ""), String(b.gesetzt_am || "")) || vergleich(String(a.id), String(b.id)));
}
