// ============================================================
//  Audit 30.10.2026 · 03-M1 — LE STUNDENKONTO CRÉDITE L'ABSENCE APPROUVÉE.
//
//  Le Soll (`stundenkontoSoll`) compte les heures du contrat sur chaque
//  semaine SERVIE (S025-7, 27.10 Inhaber). Mais une semaine servie avec un
//  jour d'Urlaub et quatre Schichten comptait 40 h de Soll contre 32 h d'Ist :
//  le salarié lisait −8 h pour un congé approuvé. Urlaub, Krank et Feiertag
//  n'étaient jamais crédités.
//
//  Ici : pour chaque jour ouvré (lu–ve, `urlaubstageListe`) d'une semaine
//  servie, avant `bis`, qui porte une absence APPROUVÉE (Urlaub, Krank) ou un
//  Feiertag et où AUCUNE Schicht n'a été faite, une Gutschrift d'un
//  cinquième des heures hebdomadaires du contrat de CETTE semaine
//  (`vertragsWochenstunden`, même source et même « gültig ab » que le Soll).
//  Un jour travaillé ne se crédite pas : l'Ist le porte déjà.
//
//  La règle des semaines servies NE BOUGE PAS (une semaine entière d'absence
//  reste hors Soll et hors Gutschrift : neutre). PUR.
//
//  ------------------------------------------------------------
//  T45 (17.11.2026) — ET LE CRÉDIT SUIT LES JOURS DE LA PERSONNE.
//  Interrupteur `lohn:gutschrift_personentage`, livré ÉTEINT.
//
//  Le bloc ci-dessus a fermé le bug 03-M1 pour qui travaille CINQ jours, et
//  l'a laissé ouvert pour les autres : `urlaubstageListe` rend lundi–vendredi
//  pour tout le monde, et le crédit est `h/5` en dur. Pour un 3 j/sem à 24 h
//  (fiche § 4), cela faisait trois erreurs, de signes différents :
//   (A) un férié ou un congé un jour qu'elle TRAVAILLE : crédité 4,8 h pour
//       une journée qui en vaut 8 → −3,2 h d'AZK sur un congé approuvé ;
//   (B) un férié un jour qu'elle NE travaille PAS (mais lun–ven) : crédité
//       4,8 h pour une journée qui ne vaut rien → +4,8 h offerts ;
//   (C) le SAMEDI : `urlaubstageListe` n'en rend jamais, donc le férié du
//       samedi de qui travaille le samedi n'était JAMAIS crédité — 8 h
//       perdues, et rien à l'écran ne le disait.
//  Pour AT = 5 les trois valent zéro : un temps plein lun–ven ne bouge pas.
//
//  LA RÈGLE (M5, verdict 20261117T013559Z-M5-M3_ma-a-jrnr) : on crédite à un
//  jour d'absence ce que la personne AURAIT travaillé ce jour-là — principe
//  du « Lohnausfall ». Férié : EFZG § 2. Maladie : EFZG § 4. Congé : le
//  salaire suit BUrlG § 11, mais pour le COMPTE D'HEURES un jour de congé
//  vaut le temps prévu de la personne ce jour-là. Donc `h/AT` un jour
//  travaillé, 0 sinon. C'est une règle de paie de la maison, pas un avis
//  juridique.
//
//  ⚠ `:58` et `:61` SONT UNE PAIRE — 5 jours × h/5 = h = le Soll de la
//  semaine servie. Faire suivre la liste sans changer le diviseur (ou
//  l'inverse) déséquilibre l'AZK. Les deux bougent ensemble, ou aucun : c'est
//  le banc ③ de t45-gutschrift-personentage.
//
//  ⚠ Sans heures de contrat (`vertragsWochenstunden.fehlt`), `h` est le
//  défaut de secours (`sd.zielStunden`, 40 h). On GARDE alors `/5` : diviser
//  un 40 h inventé par 3 inventerait 13,3 h par jour de congé sur une donnée
//  qui n'existe pas. Banc ⑥.
//
//  Fiche : travail/M3/fiches/45/stundenkonto-gutschrift-personne.md
//  Fiche d'interrupteur : docs/schalter/lohn-gutschrift-personentage.md
//  ------------------------------------------------------------
// ============================================================
import { isoDay, montagVonWeekTag } from "../../lib/dates.js";
import { vertragsWochenstunden, STUNDENKONTO_STANDARD } from "./vertragsWochen.js";
import { urlaubstageListeLunVen, istArbeitstag, arbeitstageAnzahl } from "../../lib/arbeitstage.js";   /* T44 · P1 P54 (d2) : LA PAIE SORT ENTIÈREMENT DE (d2) (M5, gsb5 point 3), et ne pas toucher ce fichier NE SUFFIT PAS — il appelait `urlaubstageListe`, qui suit maintenant la personne. Il lui faut sa liste lun–ven, parce que le crédit ci-dessous et sa liste forment une PAIRE : 5 jours × h/5 = h. Les découpler créditerait h/5 là où la journée vaut h/3 — le bug 03-M1 que ce fichier a été écrit pour fermer. · T45 (17.11.2026) : la paire se déplace ENSEMBLE sous `lohn:gutschrift_personentage` — `urlaubstageListeVon` + `arbeitstageAnzahl`. Clé ÉTEINTE, on reste sur `urlaubstageListeLunVen` et sur le ÷ 5, à l'octet. ⚠ NE PAS « réaligner » ce fichier sur l'un des deux termes seulement */
import { schalterAn } from "../../lib/schalterKarte.js";   /* T45 : la carte, comme lib/arbeitstage.js — pas backendFlag directement */
import { antragGehoertZu } from "../verwaltung/antragZuordnung.js";
import { abwesenheitInKraft } from "../abwesenheit/regeln.js"; import { krankTagAn, krankRestZeile } from "../../lib/krankTagAntwort1224.js";

export const GUTSCHRIFT_PERSONENTAGE_SCHALTER = "lohn:gutschrift_personentage";

let GUTSCHRIFT_PERSONENTAGE = null;   // forçage de banc seulement ; `null` = on lit la carte
export function gutschriftPersonentageSetzen(an) { GUTSCHRIFT_PERSONENTAGE = an == null ? null : !!an; }
/** Le crédit suit-il les jours de la personne ? Clé éteinte = tout comme avant. */
export function gutschriftPersonentageAn() {
  if (GUTSCHRIFT_PERSONENTAGE !== null) return GUTSCHRIFT_PERSONENTAGE;
  try { return schalterAn(GUTSCHRIFT_PERSONENTAGE_SCHALTER) === true; } catch { return false; }
}

//  Les TROIS appels restent écrits en toutes lettres, chacun avec ses deux
//  branches : la liste de la personne sous la clé, `urlaubstageListeLunVen`
//  sinon. Pas de fonction d'enrobage — le banc ⑱ de (d2)
//  (src/lib/__tests__/p1-p54d2-arbeitstage.test.js) compte les trois appels
//  nommés dans ce fichier, et il a raison de le faire : c'est ce qui empêche
//  qu'on rebranche la liste qui suit la personne sans toucher au diviseur.

//  LE RÉGIME D'UNE SEMAINE EST CELUI DE SON LUNDI (M5, verdict
//  20261117T020158Z-M5-M3_ma-a-az0p point 2, cas relevé par paiea39-r).
//  Quelqu'un qui passe de 5 à 3 jours un MERCREDI ne coupe pas sa semaine en
//  deux : la semaine entière se calcule à 5, et la suivante à 3. C'est déjà
//  la date à laquelle se lit le Soll (`vertragsWochenstunden(sd, ma, lundi)`),
//  donc la paire liste / diviseur reste une IDENTITÉ : AT jours × h/AT = h.
//  Lire les jours au jour le jour donnerait, sur la semaine du changement, une
//  liste à 3 jours contre un diviseur à 5 — l'AZK repartirait de travers
//  exactement comme dans le bug 03-M1.

/** Le lundi de la semaine d'un jour ISO. Jour illisible : `null`. */
function montagVonTag(iso) {
  const t = String(iso || "").slice(0, 10);
  const d = new Date(t + "T12:00:00");
  if (!t || isNaN(d)) return null;
  const wd = d.getDay();                         // 0 = dimanche
  d.setDate(d.getDate() - (wd === 0 ? 6 : wd - 1));
  return d.toISOString().slice(0, 10);
}

/** Les jours d'une période, bornes comprises. Période illisible : `[]`.
 *  Même règle que `tageZwischen` de lib/arbeitstage.js — on n'en exporte pas
 *  une deuxième depuis la paie. */
function tageZwischen(vonIso, bisIso) {
  const von = String(vonIso || "").slice(0, 10);
  const bis = String(bisIso || vonIso || "").slice(0, 10);
  if (!von) return [];
  const a = new Date(von + "T12:00:00"), b = new Date((bis || von) + "T12:00:00");
  if (isNaN(a) || isNaN(b) || b < a) return [];
  const out = [];
  for (const d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) out.push(d.toISOString().slice(0, 10));
  return out;
}

/** Les jours d'une période qui sont des jours de travail de `ma`, chacun jugé
 *  au RÉGIME DE SON LUNDI. Clés de (d2) éteintes : `istArbeitstag` retombe
 *  lui-même sur lundi–vendredi, à l'octet. */
function tageDerPerson(ma, vonIso, bisIso) {
  return tageZwischen(vonIso, bisIso).filter((t) => istArbeitstag(ma, t, montagVonTag(t) || t));
}

/** Le diviseur d'une semaine : les jours de la personne, 5 sinon.
 *  `fehlt` = aucune heure de contrat connue — on ne divise pas un défaut. */
function teilerVon(ma, vw, montagIso) {
  if (!gutschriftPersonentageAn() || !ma || (vw && vw.fehlt)) return 5;
  const n = arbeitstageAnzahl(ma, montagIso || null);   /* le LUNDI de la semaine — même régime que la liste */
  return n > 0 ? n : 5;
}

const ARTEN = { urlaub: "Urlaub", krank: "Krank" };

/** { jour ISO → "Urlaub" | "Krank" | "Feiertag" } pour ce Mitarbeiter. */
export function abwesenheitsTage({ ma, antraege = [], feiertage = [] }) {
  const an = gutschriftPersonentageAn();
  const out = {};
  for (const f of feiertage || []) {
    const iso = String(f || "").slice(0, 10);
    for (const t of (an && ma ? tageDerPerson(ma, iso, iso) : urlaubstageListeLunVen(iso, iso))) out[t] = "Feiertag";
  }
  for (const a of antraege || []) {
    if (!a || !ARTEN[a.typ] || !abwesenheitInKraft(a) || !antragGehoertZu(a, ma)) continue;
    for (const t of (an && ma ? tageDerPerson(ma, a.von, a.bis) : urlaubstageListeLunVen(a.von, a.bis))) if (!out[t]) out[t] = ARTEN[a.typ];
  }
  return out;
}

/**
 *  @param einsaetze  les Einsätze du Stundenkonto (`weekTag`, `date`)
 *  @param tage       `abwesenheitsTage(...)`
 *  @param bis        Date exclue (lundi de la semaine courante)
 *  @returns {{ minuten:number, tage:Array<{tag:string, art:string, minuten:number}> }}
 */
export function stundenkontoGutschrift(sd, ma, einsaetze, tage, bis, standard = STUNDENKONTO_STANDARD) {
  const an = gutschriftPersonentageAn();
  const gearbeitet = new Set((einsaetze || []).map((e) => e && e.date instanceof Date ? isoDay(e.date) : "").filter(Boolean));
  const wochen = [...new Set((einsaetze || []).map((e) => e && e.weekTag).filter(Boolean))];
  const bisIso = bis instanceof Date ? isoDay(bis) : "9999-12-31";
  const liste = [];
  for (const wt of wochen) {
    const mo = montagVonWeekTag(wt);
    if (!mo) continue;
    const so = new Date(mo); so.setDate(so.getDate() + 6);
    const vw = vertragsWochenstunden(sd, ma, isoDay(mo), standard); const h = vw.stunden;
    const teiler = teilerVon(ma, vw, isoDay(mo));
    for (const t of (an && ma ? tageDerPerson(ma, isoDay(mo), isoDay(so)) : urlaubstageListeLunVen(isoDay(mo), isoDay(so)))) {
      const art = tage && tage[t];
      if (art === "Krank" && t < bisIso && gearbeitet.has(t)) { const rest = krankTagAn() ? (einsaetze || []).reduce((n, e) => n + (e && e.date instanceof Date && isoDay(e.date) === t && e.sp && krankRestZeile(e, e.sp.echt) ? Math.max(0, (+e.net || 0) - (+e.sp.echt || 0)) : 0), 0) : 0; if (rest) liste.push({ tag: t, art, minuten: rest }); continue; }   // A6 1224 : krank gegangen, le reste de la Schicht
      if (!art || t >= bisIso || gearbeitet.has(t)) continue;
      liste.push({ tag: t, art, minuten: Math.round((h * 60) / teiler) });
    }
  }
  liste.sort((a, b) => a.tag.localeCompare(b.tag));
  return { minuten: liste.reduce((s, x) => s + x.minuten, 0), tage: liste };
}
