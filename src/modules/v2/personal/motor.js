// ============================================================
//  V2 · R-B — LE MOTEUR DE FAISABILITÉ DU PERSONNEL (L1 + L2). Concept V2 ch. 07.2, 07.6, 07.7, 09, 17.2.
//  Clé : `concept:v2_personal_1216` (AUS) — le moteur lui-même ne lit aucune clé : il est PUR (aucun import hors
//  de ce dossier, ni React, ni I/O, ni horloge, ni supabase, ni paie). La porte est `index.js`.
//
//  CE QU'IL FAIT QUE `machbarkeit` (lib/zwilling/machbarkeit.js) NE FAIT PAS :
//   · une AFFECTATION COMMUNE : tous les engagements de la demande sont résolus ensemble ; une personne × un segment
//     ne va qu'à UN engagement, toutes sources réunies (machbarkeit couple une seule Baustelle, nuit par nuit) ;
//   · des segments réels (minutes depuis epoch) : deux engagements qui ne se chevauchent pas mais se suivent à
//     moins de 11 Std. se disputent aussi la personne (repos) ;
//   · l'ÉQUIPE INDIVISIBLE : s'il manque le SI, toute l'équipe est empêchée et ses heures sont exposées une fois ;
//   · le RETOUR SUR UN CHOIX (ch. 7.6) : recherche exhaustive bornée, l'ordre des entrées ne change rien (R02, R38).
//  Ce qu'il REPREND : la même méthode que `koppeln` (une place par personne, la personne polyvalente va là où elle
//  manque), les mêmes motifs (absence/Schulung, Schein, repos, « anderweitig eingeplant », Verfügbarkeit « nein »
//  ou non déclarée), la même règle des trois états (une source non lue n'autorise jamais « bereit »), la règle des
//  11 Std. de la maison (`ARBZG_MINUTEN.ruhe`, passée par le lecteur).
//
//  ENTRÉE (formes du CONTRAT §2, kern/vertrag.js de R-A) :
//   bedarfe     : Bedarf[] — + `geschuetzt` (engagement ferme à protéger), `team` par poste (absent : l'engagement
//                 entier est UNE équipe indivisible) ; `teilbar: true` (kern) : chaque poste compte seul.
//   ressourcen  : Ressource[] typ "person" ; eigenschaften :
//                   funktionen  { [funktion]: { gueltig: Segment[], offen?: Segment[], abgelaufen?: Segment[],
//                                 gesperrt?: Segment[] (dossier personnel `maPlanbar` : non einsetzbar),
//                                 fehlt?: Segment[] (LOT 4g : titre absent, non bloquant ; avec `offen`) } }
//                               | null (registre non lu → candidat « zu bestätigen ») ;
//                   sperren     Segment[]  (absence/Schulung : l'EXISTENCE seule, jamais le motif) ;
//                   nein        Segment[]  (Verfügbarkeit « nein ») ;
//                   unsicher    Segment[]  (Verfügbarkeit non déclarée ou non lue) ;
//                   baustellen  string[]?  (si présent : seules ces Baustellen) ;
//                   fiktiv      bool       (renfort simulé : jamais sûr) ;
//                   anzeige     string?    (libellé interne, jamais un nom réel dans les bancs).
//                 Les jours (sperren, nein, unsicher) se jugent au DÉBUT du segment (règle de la maison :
//                 `abwesenheitAm(…, nacht.iso)`) ; la qualification doit couvrir TOUT le segment (ch. 7.6).
//   zuteilungen : Zuteilung[] du plan réel — sur un engagement de la demande : poste déjà tenu (protégé) ; ailleurs :
//                 la personne est occupée. `zweitfunktion: true` : la même personne tient un 2e poste du même
//                 engagement (Doppelfunktion de la maison, ex. SA/BAE).
//   quellen     : { [nom]: "gelesen"|"nicht gelesen" } ; pflichtQuellen : noms obligatoires (défaut : toutes).
//   regeln      : { ruheMinuten = 660 } ; grenzeKnoten : borne de la recherche (défaut 200 000).
// ============================================================
import { istSegment, ueberlappt, enthaelt, minutenEinmal, stundenText } from "../kern/zeit.js"; import { ZUSTAENDE } from "../kern/vertrag.js"; import { verdikt, datenFehlen } from "../kern/verdikt.js";
import { geteilterTag } from "./ruhe1225.js";
import { durchsuchen } from "../ziel/loeser.js";   // Lot F2 : le parcours est le solveur commun (même que ziel/suche, resilienz/ersatz)
import { suchenSchnell } from "./suchenSchnell.js";   // C2-PERF (16.4) : même parcours, coût par nœud réduit — seulement `schnell` (clé concept:v2_perf_1219)

/** Les trois états du contrat (kern/vertrag.js `ZUSTAENDE`), nommés. */
export const ZUSTAND = Object.freeze({ BEREIT: ZUSTAENDE[0], ZU_BESTAETIGEN: ZUSTAENDE[1], NICHT_MOEGLICH: ZUSTAENDE[2] });
const NICHT_GELESEN = "nicht gelesen";
const segmentGueltig = istSegment;
const std = stundenText;
const abgedeckt = (seg, liste) => enthaelt(liste, seg);
/** Les minutes entre deux segments disjoints (0 s'ils se touchent ou se chevauchent). */
const abstand = (a, b) => Math.max(0, a.von <= b.von ? b.von - a.bis : a.von - b.bis);

export const DOMAENE = "personal";
export const RUHE_STANDARD = 660;   // = ARBZG_MINUTEN.ruhe (lib/arbzg.js) ; le lecteur passe la constante de la maison
export const GRENZE_KNOTEN = 200000;

/** Les motifs d'un candidat, en allemand (« Std. », jamais « h » ; aucun motif d'absence). */
export const GRUND = Object.freeze({
  FUNKTION_FEHLT: "FUNKTION_FEHLT",
  SCHEIN_ABGELAUFEN: "SCHEIN_ABGELAUFEN",
  DOSSIER_GESPERRT: "DOSSIER_GESPERRT",
  SCHEIN_NICHT_GELESEN: "SCHEIN_NICHT_GELESEN",
  NACHWEIS_OFFEN: "NACHWEIS_OFFEN",
  NACHWEIS_ABGELAUFEN_OFFEN: "NACHWEIS_ABGELAUFEN_OFFEN",
  NACHWEIS_FEHLT_OFFEN: "NACHWEIS_FEHLT_OFFEN",
  GESPERRT: "GESPERRT",
  NICHT_VERFUEGBAR: "NICHT_VERFUEGBAR",
  VERFUEGBARKEIT_OFFEN: "VERFUEGBARKEIT_OFFEN",
  AUSSERHALB_VERFUEGBARKEIT: "AUSSERHALB_VERFUEGBARKEIT",
  ANDERWEITIG_EINGEPLANT: "ANDERWEITIG_EINGEPLANT",
  RUHE: "RUHE",
  BAUSTELLE_NICHT_ZUGELASSEN: "BAUSTELLE_NICHT_ZUGELASSEN",
  VERSTAERKUNG_FIKTIV: "VERSTAERKUNG_FIKTIV",
  IN_LOESUNG_ANDERSWO: "IN_LOESUNG_ANDERSWO",
});

const GRUND_TEXT = {
  FUNKTION_FEHLT: (f) => `hat keinen Nachweis für ${f}`,
  SCHEIN_ABGELAUFEN: (f) => `Nachweis für ${f} ist zur Schicht nicht mehr gültig`,
  DOSSIER_GESPERRT: (f) => `laut Personalakte für ${f} nicht einsetzbar`,
  SCHEIN_NICHT_GELESEN: () => "Qualifikationen nicht gelesen",
  NACHWEIS_OFFEN: (f) => `Nachweis für ${f} noch nicht geprüft`,
  NACHWEIS_ABGELAUFEN_OFFEN: (f) => `Nachweis für ${f} abgelaufen, nicht gesperrt`,
  NACHWEIS_FEHLT_OFFEN: (f) => `kein Nachweis für ${f} erfasst, nicht gesperrt`,
  GESPERRT: () => "in diesem Zeitraum nicht einsetzbar",
  NICHT_VERFUEGBAR: () => "hat für diesen Tag „nein“ erklärt",
  VERFUEGBARKEIT_OFFEN: () => "Verfügbarkeit nicht erklärt",
  AUSSERHALB_VERFUEGBARKEIT: () => "nur zu anderen Zeiten verfügbar",
  ANDERWEITIG_EINGEPLANT: () => "zur selben Zeit schon anderswo eingeplant",
  RUHE: (f, r) => `weniger als ${std(r)} Ruhe zur nächsten Schicht`,
  BAUSTELLE_NICHT_ZUGELASSEN: () => "für diese Baustelle nicht vorgesehen",
  VERSTAERKUNG_FIKTIV: () => "fiktiver Verstärker: Zusage fehlt",
  IN_LOESUNG_ANDERSWO: () => "in dieser Lösung an anderer Stelle eingeteilt",
};
export const grundText = (code, funktion = "", ruhe = RUHE_STANDARD) => (GRUND_TEXT[code] ? GRUND_TEXT[code](funktion, ruhe) : code);

/** Les motifs qui ne rejettent pas : le candidat est admissible « sous réserve ». */
// 24.12. (ordre du Chef du 23.12., 14:00 : ohne Sperre blockiert kein Nachweis) : un titre absent ou échu
// que l'app ne bloque pas reste DIT (`vorbehalt`) mais ne demande plus de confirmation : la personne est `sicher`.
// NACHWEIS_OFFEN reste à confirmer : la preuve n'est pas lue ou pas contrôlée, on ne sait donc pas si une Sperre existe.
// `belegt` (titre valable, rien en suspens) sert seulement à préférer, à choix égal, la personne dont le titre est valable.
const NUR_HINWEIS = new Set([GRUND.NACHWEIS_ABGELAUFEN_OFFEN, GRUND.NACHWEIS_FEHLT_OFFEN]);
const UNSICHER = new Set([GRUND.SCHEIN_NICHT_GELESEN, GRUND.NACHWEIS_OFFEN, GRUND.NACHWEIS_ABGELAUFEN_OFFEN, GRUND.NACHWEIS_FEHLT_OFFEN, GRUND.VERFUEGBARKEIT_OFFEN, GRUND.VERSTAERKUNG_FIKTIV]);

const istArr = Array.isArray;
const segs = (x) => (istArr(x) ? x.filter(segmentGueltig) : []);
const enthaeltPunkt = (liste, t) => { if (istArr(liste)) for (const s of liste) if (segmentGueltig(s) && s.von <= t && t < s.bis) return true; return false; };
const trifft = (liste, seg) => { if (istArr(liste)) for (const s of liste) if (ueberlappt(s, seg)) return true; return false; };
const name = (r) => (r && r.eigenschaften && r.eigenschaften.anzeige) || (r && r.id) || "?";
const vergleiche = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Deux segments demandent-ils la même personne ? Chevauchement, ou repos plus court que la règle. */
function konflikt(a, b, ruhe) {
  if (a.bis + ruhe <= b.von || b.bis + ruhe <= a.von) return null;   // assez loin : presque toujours
  if (ueberlappt(a, b)) return GRUND.ANDERWEITIG_EINGEPLANT;
  if (abstand(a, b) < ruhe && !geteilterTag(a, b)) return GRUND.RUHE;   // une journée coupée n'est pas un repos manqué
  return null;
}

// ------------------------------------------------------------
//  ① NORMALISER : doublons détectés, jamais comptés deux fois.
// ------------------------------------------------------------
function normalisieren({ bedarfe, ressourcen, zuteilungen }) {
  const hinweise = [];
  // Bedarf : un engagement × un segment n'est compté qu'une fois (règle 4 du contrat).
  const bedarfMap = new Map();
  for (const b of istArr(bedarfe) ? bedarfe : []) {
    if (!b || !b.engagementId || !segmentGueltig(b.segment)) {
      hinweise.push({ code: "BEDARF_UNLESBAR", text: "Ein Bedarf ohne Engagement oder ohne gültige Zeit wurde nicht geprüft.", quelle: "Bedarf" });
      continue;
    }
    const k = `${b.engagementId}|${b.segment.von}-${b.segment.bis}`;
    if (bedarfMap.has(k)) {
      hinweise.push({ code: "BEDARF_DOPPELT", text: `Bedarf ${b.engagementId} wurde doppelt gemeldet und einmal gezählt.`, quelle: "Bedarf", engagementId: b.engagementId });
      continue;
    }
    bedarfMap.set(k, b);
  }
  const liste = [...bedarfMap.values()].sort((x, y) => vergleiche(String(x.engagementId), String(y.engagementId)) || x.segment.von - y.segment.von);

  // Personne : un identifiant = une personne. Le même identifiant deux fois = un agent compté deux fois.
  const personen = new Map();
  const doppelt = [];
  for (const r of istArr(ressourcen) ? ressourcen : []) {
    if (!r || r.typ !== "person" || !r.id) continue;
    if (personen.has(r.id)) { doppelt.push(r.id); continue; }
    personen.set(r.id, r);
  }
  for (const id of [...new Set(doppelt)].sort()) {
    hinweise.push({ code: "PERSON_DOPPELT", text: `${name(personen.get(id))} ist zweimal gemeldet und zählt nur einmal.`, quelle: "Personal", ressourceId: id });
  }

  // Le plan réel : une personne sur deux postes simultanés d'engagements différents est un double compte.
  const zt = (istArr(zuteilungen) ? zuteilungen : []).filter((z) => z && z.ressourceId && z.engagementId && segmentGueltig(z.segment));
  const doppelBelegt = new Set();
  const konflikte = [];
  const proPerson = new Map();
  for (const z of zt) { const l = proPerson.get(z.ressourceId) || []; l.push(z); proPerson.set(z.ressourceId, l); }
  for (const [rid, l] of [...proPerson].sort((a, b) => vergleiche(a[0], b[0]))) {
    for (let i = 0; i < l.length; i++) {
      for (let j = i + 1; j < l.length; j++) {
        const a = l[i], b = l[j];
        if (a.engagementId === b.engagementId) continue;   // même engagement : poste ET Doppelfunktion, jugé plus bas
        if (!(a.segment.von < b.segment.bis && b.segment.von < a.segment.bis)) continue;   // `zt` ne porte que des segments valides
        doppelBelegt.add(a); doppelBelegt.add(b);
        const ids = [a.engagementId, b.engagementId].sort();
        konflikte.push({ code: "DOPPELT_EINGEPLANT", ressourceId: rid, engagementIds: ids, segment: { von: Math.max(a.segment.von, b.segment.von), bis: Math.min(a.segment.bis, b.segment.bis) },
          text: `${name(personen.get(rid))} ist im Plan zur selben Zeit zweimal eingeteilt (${ids.join(" und ")}). Nur eine Einteilung kann gelten.` });
      }
    }
  }
  return { bedarfe: liste, personen, zuteilungen: zt, doppelBelegt, konflikte, hinweise };
}

// ------------------------------------------------------------
//  ② LE JUGE D'UNE PERSONNE POUR UN POSTE (sans les autres postes de la demande).
// ------------------------------------------------------------
export function kandidatPruefen(person, slot, beschaeftigt, ruhe) {
  const u = mitPlan(ohnePlan(person, slot), person, slot, beschaeftigt, ruhe);
  return { ...u, nein: [...u.nein], vorbehalt: [...u.vorbehalt] };   // une copie : `planZaehlt` la corrige
}
/** Ce qui ne dépend que de la personne et de la place : titre, absence, Verfügbarkeit, Baustelle. → { nein, vorbehalt } */
function ohnePlan(person, slot) {
  const e = person.eigenschaften || {};
  const seg = slot.segment;
  const nein = [];
  const vorbehalt = [];
  // Qualification sur TOUT le segment.
  if (e.funktionen == null) vorbehalt.push(GRUND.SCHEIN_NICHT_GELESEN);
  else {
    const q = e.funktionen[slot.funktion];
    if (!q) nein.push(GRUND.FUNKTION_FEHLT);
    else if (trifft(q.gesperrt, seg)) nein.push(GRUND.DOSSIER_GESPERRT);
    else if (abgedeckt(seg, segs(q.gueltig))) { /* gültig */ }
    else if (abgedeckt(seg, [...segs(q.gueltig), ...segs(q.offen)])) {
      // LOT 4g : titre périmé / absent que l'app ne bloque pas → admissible, avec la remarque qui dit pourquoi
      vorbehalt.push(trifft(q.abgelaufen, seg) ? GRUND.NACHWEIS_ABGELAUFEN_OFFEN
        : trifft(q.fehlt, seg) ? GRUND.NACHWEIS_FEHLT_OFFEN : GRUND.NACHWEIS_OFFEN);
    }
    else if (trifft(q.abgelaufen, seg) || trifft(q.gueltig, seg)) nein.push(GRUND.SCHEIN_ABGELAUFEN);
    else nein.push(GRUND.FUNKTION_FEHLT);
  }
  // Jours : jugés au début du segment (règle de la maison). Le motif n'est jamais lu.
  if (enthaeltPunkt(e.sperren, seg.von)) nein.push(GRUND.GESPERRT);
  if (enthaeltPunkt(e.nein, seg.von)) nein.push(GRUND.NICHT_VERFUEGBAR);
  else if (enthaeltPunkt(e.unsicher, seg.von)) vorbehalt.push(GRUND.VERFUEGBARKEIT_OFFEN);
  const verf = segs(person.verfuegbar);
  if (verf.length && !abgedeckt(seg, verf)) nein.push(GRUND.AUSSERHALB_VERFUEGBARKEIT);
  if (istArr(e.baustellen) && slot.baustelle && !e.baustellen.includes(slot.baustelle)) nein.push(GRUND.BAUSTELLE_NICHT_ZUGELASSEN);
  return { nein, vorbehalt };
}
/** … et le reste du plan (hors demande) : chevauchement et repos. */
function mitPlan(fest, person, slot, beschaeftigt, ruhe) {
  let { nein, vorbehalt } = fest; const e = person.eigenschaften || {}, seg = slot.segment;
  for (const b of beschaeftigt || []) {
    const k = konflikt(seg, b.segment, ruhe);
    if (k && !nein.includes(k)) nein = [...nein, k];
  }
  if (e.fiktiv) vorbehalt = [...vorbehalt, GRUND.VERSTAERKUNG_FIKTIV];
  if (nein.length === 0 && vorbehalt.length === 0) return FREI;
  return { ok: nein.length === 0, sicher: nein.length === 0 && vorbehalt.every((g) => NUR_HINWEIS.has(g)), belegt: nein.length === 0 && vorbehalt.length === 0, nein, vorbehalt: vorbehalt.filter((g) => UNSICHER.has(g)) };
}

const FREI = Object.freeze({ ok: true, sicher: true, belegt: true, nein: Object.freeze([]), vorbehalt: Object.freeze([]) });
/**
 * 25.12. (preuve des moteurs) : d'un calcul à l'autre, les personnes et les Schichten restent les mêmes objets ; seul le plan change. Le jugement FIXE (ohnePlan)
 * est donc gardé avec la personne. Il ne vaut que si ses listes sont encore les mêmes (référence et longueur) ; un nouvel objet repart de zéro. `schnell` seulement.
 */
const FEST = new WeakMap();
const len = (x) => (istArr(x) ? x.length : -1);
function festVon(person, slot, k) {
  const e = person.eigenschaften || {}, q = e.funktionen ? e.funktionen[slot.funktion] : e.funktionen;
  let m = FEST.get(person);
  if (!m || m.e !== e || m.a !== e.sperren || m.al !== len(e.sperren) || m.b !== e.nein || m.bl !== len(e.nein) || m.c !== e.unsicher || m.cl !== len(e.unsicher) || m.v !== person.verfuegbar || m.vl !== len(person.verfuegbar) || m.d !== e.baustellen || m.dl !== len(e.baustellen)) {
    m = { e, a: e.sperren, al: len(e.sperren), b: e.nein, bl: len(e.nein), c: e.unsicher, cl: len(e.unsicher), v: person.verfuegbar, vl: len(person.verfuegbar), d: e.baustellen, dl: len(e.baustellen), je: new Map() }; FEST.set(person, m);
  }
  const x = m.je.get(k);
  if (x && x.q === q && (!q || (x.g === len(q.gueltig) && x.o === len(q.offen) && x.ab === len(q.abgelaufen) && x.sp === len(q.gesperrt) && x.f === len(q.fehlt)))) return x.w;
  if (m.je.size > 4000) m.je.clear();
  const w = ohnePlan(person, slot); m.je.set(k, { q, w, ...(q ? { g: len(q.gueltig), o: len(q.offen), ab: len(q.abgelaufen), sp: len(q.gesperrt), f: len(q.fehlt) } : {}) });
  return w;
}
/**
 * F13 (compte 2, 19.12, clé concept:v2_perf_1219 seulement) — `kandidatPruefen` MIS EN MÉMOIRE.
 * Le juge ne lit du poste que sa fonction, son segment et — pour un seul motif — sa Baustelle ; de la personne, tout
 * (qualifications, jours, Verfügbarkeit, plan hors demande). Deux postes de même fonction sur le même segment donnent
 * donc le même jugement pour une personne, au motif Baustelle près : la clé de mémoire est (personne, fonction,
 * segment, « Baustelle refusée oui/non »). Chaque appel rend une COPIE (tableaux neufs) : aucune référence partagée.
 * La sortie est celle de `kandidatPruefen`, motif pour motif et dans le même ordre (banc : suchen-schnell-1219.test.js).
 */
function urteilGedaechtnis(ruhe) {
  const proPerson = new Map();   // person → Map(funktion|von|bis → [jugement Baustelle admise, jugement Baustelle refusée])
  return (person, slot, beschaeftigt) => {
    const e = person.eigenschaften || {};
    const raus = istArr(e.baustellen) && slot.baustelle && !e.baustellen.includes(slot.baustelle) ? 1 : 0;
    let m = proPerson.get(person);
    if (!m) { m = new Map(); proPerson.set(person, m); }
    const k = `${slot.funktion}|${slot.segment.von}|${slot.segment.bis}`;
    let paar = m.get(k);
    if (!paar) { paar = [null, null]; m.set(k, paar); }
    const u = paar[raus] || (paar[raus] = kandidatPruefen(person, slot, beschaeftigt, ruhe));
    return { ok: u.ok, sicher: u.sicher, belegt: u.belegt, nein: [...u.nein], vorbehalt: [...u.vorbehalt] };
  };
}

// ------------------------------------------------------------
//  ③ LA RECHERCHE COMMUNE : séparation et évaluation, avec retour sur les choix.
//  Objectif, dans l'ordre (ch. 8.2) : équipes protégées complètes, équipes complètes, postes tenus, postes sûrs.
// ------------------------------------------------------------
function besser(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

function suchen({ slots, teams, fest, kandidaten, ruhe, grenze }) {
  const offen = slots.filter((s) => !fest.has(s.key));
  // Les postes les plus rares d'abord (ch. 7.2 ⑥) ; ordre stable.
  offen.sort((a, b) => kandidaten.get(a.key).length - kandidaten.get(b.key).length || vergleiche(a.key, b.key));
  const belegung = new Map(fest);                 // slot.key → { rid, sicher }
  const personSegs = new Map();                   // rid → [{ segment, engagementId, zweit }]
  for (const s of slots) {
    const f = fest.get(s.key);
    if (!f) continue;
    const l = personSegs.get(f.rid) || []; l.push({ segment: s.segment, engagementId: s.engagementId }); personSegs.set(f.rid, l);
  }
  const leerProTeam = new Map(teams.map((t) => [t.key, 0]));
  const teamVon = new Map(slots.map((s) => [s.key, s.teamKey]));
  let best = null;
  let bestScore = null;

  const score = (gefuellt, sicher) => {
    let gesch = 0, voll = 0;
    for (const t of teams) {
      if (leerProTeam.get(t.key) === 0) { voll++; if (t.geschuetzt) gesch++; }
    }
    return [gesch, voll, gefuellt, sicher];
  };
  const obergrenze = (gefuellt, sicher, rest) => {
    const s = score(0, 0);   // équipes encore possibles : aucun poste laissé vide
    return [s[0], s[1], gefuellt + rest, sicher + rest];
  };
  let gefuellt0 = 0, sicher0 = 0;
  for (const v of fest.values()) { gefuellt0++; if (v.sicher) sicher0++; }

  const passt = (rid, slot) => {
    for (const x of personSegs.get(rid) || []) if (konflikt(slot.segment, x.segment, ruhe)) return false;
    return true;
  };
  let gefuellt = gefuellt0, sicher = sicher0;              // compteurs du chemin courant (le solveur commun pose et enlève)
  const { knoten, abgebrochen } = durchsuchen({
    tiefe: offen.length,
    kandidaten: (i) => kandidaten.get(offen[i].key),
    frei: (i, k) => passt(k.rid, offen[i]),
    setzen: (i, k) => {
      const slot = offen[i];
      belegung.set(slot.key, { rid: k.rid, sicher: k.sicher });
      const l = personSegs.get(k.rid) || []; l.push({ segment: slot.segment, engagementId: slot.engagementId }); personSegs.set(k.rid, l);
      gefuellt += 1; if (k.sicher) sicher += 1;
    },
    loesen: (i, k) => { personSegs.get(k.rid).pop(); belegung.delete(offen[i].key); gefuellt -= 1; if (k.sicher) sicher -= 1; },
    blatt: () => {
      const sc = score(gefuellt, sicher);
      if (!bestScore || besser(sc, bestScore)) { bestScore = sc; best = new Map(belegung); }
    },
    schranke: (i) => !!bestScore && !besser(obergrenze(gefuellt, sicher, offen.length - i), bestScore),
    leer: {
      rein: (i) => { const t = teamVon.get(offen[i].key); leerProTeam.set(t, leerProTeam.get(t) + 1); },
      raus: (i) => { const t = teamVon.get(offen[i].key); leerProTeam.set(t, leerProTeam.get(t) - 1); },
    },
    grenze,
  });
  return { belegung: best || new Map(fest), vollstaendig: !abgebrochen, knoten };
}

// ------------------------------------------------------------
//  ④ LE MOTEUR.
// ------------------------------------------------------------
export function personalPruefen({
  bedarfe = [], ressourcen = [], zuteilungen = [], quellen = {}, pflichtQuellen = null,
  regeln = {}, grenzeKnoten = GRENZE_KNOTEN, schnell = false,
} = {}) {
  const ruhe = Number.isFinite(regeln && regeln.ruheMinuten) ? regeln.ruheMinuten : RUHE_STANDARD;
  const n = normalisieren({ bedarfe, ressourcen, zuteilungen });
  const qMap = quellen && typeof quellen === "object" ? { ...quellen } : {};
  const pflicht = istArr(pflichtQuellen) ? pflichtQuellen : Object.keys(qMap);
  const fehlendeQuellen = pflicht.filter((q) => qMap[q] !== "gelesen").sort();
  for (const q of pflicht) if (!(q in qMap)) qMap[q] = NICHT_GELESEN;

  // Les postes : un poste = une place à tenir par UNE personne.
  const slots = [];
  const teams = new Map();
  const imAuftrag = new Set(n.bedarfe.map((b) => b.engagementId));
  for (const b of n.bedarfe) {
    const zaehler = new Map();
    for (const p of istArr(b.posten) ? b.posten : []) {
      const f = String((p && p.funktion) || "").trim();
      const anz = Math.trunc(Number(p && p.anzahl));
      if (!f || !Number.isFinite(anz) || anz <= 0) continue;
      for (let i = 0; i < anz; i++) {
        const nr = zaehler.get(f) || 0; zaehler.set(f, nr + 1);
        // `teilbar` (kern) : chaque poste est sa propre équipe ; sinon l'équipe nommée, ou l'engagement entier.
        const team = b.teilbar === true ? `${f}#${nr}` : p.team == null ? "" : String(p.team);
        const teamKey = `${b.engagementId}#${team}`;
        if (!teams.has(teamKey)) teams.set(teamKey, { key: teamKey, engagementId: b.engagementId, team, geschuetzt: !!b.geschuetzt, slots: [] });
        const s = { key: `${b.engagementId}|${f}#${nr}`, engagementId: b.engagementId, baustelle: b.baustelle || "", segment: b.segment, funktion: f, teamKey, pflicht: p.pflicht !== false };
        slots.push(s); teams.get(teamKey).slots.push(s);
      }
    }
  }
  const teamListe = [...teams.values()].sort((a, b) => vergleiche(a.key, b.key));

  // Ce que chaque personne fait déjà HORS de la demande (le plan protégé).
  const beschaeftigt = new Map();
  for (const z of n.zuteilungen) {
    if (imAuftrag.has(z.engagementId)) continue;
    const l = beschaeftigt.get(z.ressourceId) || []; l.push(z); beschaeftigt.set(z.ressourceId, l);
  }
  const personenSortiert = [...n.personen.values()].sort((a, b) => vergleiche(a.id, b.id));

  // Le juge, poste par poste ; chaque refus garde son motif.
  const urteil = new Map();   // slot.key → Map(rid → urteil)
  const kandVon = (m) => {
    const ok = personenSortiert.filter((p) => m.get(p.id).ok).map((p) => p.id);
    const rang = (rid) => (m.get(rid).belegt ? 0 : m.get(rid).sicher ? 1 : 2);
    ok.sort((a, b) => rang(a) - rang(b) || vergleiche(a, b));
    return ok.map((rid) => ({ rid, sicher: m.get(rid).belegt }));   // la recherche préfère le titre valable ; ce qu'on dit de la personne vient de `urteil`, après elle
  };
  // 25.12. (preuve des moteurs) : deux places de même fonction sur le même segment ont le MÊME jugement ; il est partagé, et une personne n'est jugée que si quelqu'un le demande
  // (une place déjà tenue n'a pas besoin des 100 autres). `planZaehlt` corrige place par place : là, tout est jugé d'avance, comme avant.
  const teilen = schnell === true && !(regeln && regeln.planZaehlt === true);
  let kandidaten = new Map();
  if (teilen) {
    const geteilt = new Map(), kandJe = new Map(), mitBau = personenSortiert.some((p) => istArr((p.eigenschaften || {}).baustellen));
    for (const s of slots) {
      const kf = `${s.funktion}|${s.segment.von}|${s.segment.bis}|${s.baustelle}`, k = mitBau ? kf : `${s.funktion}|${s.segment.von}|${s.segment.bis}`;
      let m = geteilt.get(k);
      if (!m) {
        const je = new Map();
        m = { get: (rid) => { let u = je.get(rid); if (u === undefined) { const p = n.personen.get(rid); if (!p) return undefined; u = mitPlan(festVon(p, s, k), p, s, beschaeftigt.get(rid), ruhe); je.set(rid, u); } return u; } };
        geteilt.set(k, m);
      }
      urteil.set(s.key, m);
    }
    kandidaten = { get: (key) => { const m = urteil.get(key); let l = kandJe.get(m); if (!l) { l = kandVon(m); kandJe.set(m, l); } return l; } };
  } else {
    const gemerkt = schnell === true ? urteilGedaechtnis(ruhe) : null;   // F13 (clé concept:v2_perf_1219) : même juge, une fois par personne × fonction × segment
    for (const s of slots) {
      const m = new Map();
      for (const p of personenSortiert) m.set(p.id, gemerkt ? gemerkt(p, s, beschaeftigt.get(p.id)) : kandidatPruefen(p, s, beschaeftigt.get(p.id), ruhe));
      urteil.set(s.key, m);
      kandidaten.set(s.key, kandVon(m));
    }
  }

  // Le plan réel sur la demande : les postes déjà tenus restent tenus (protégés) — sauf si la personne n'est plus
  // admissible (on rouvre ce seul poste, ch. 7.2 ④) ou si le plan l'a mise deux fois au même instant.
  const fest = new Map();
  const hinweise = [...n.hinweise];
  const wiedereroeffnet = [];
  const festProPerson = new Map();
  for (const z of n.zuteilungen) {
    if (!imAuftrag.has(z.engagementId) || n.doppelBelegt.has(z)) continue;
    const frei = slots.find((s) => s.engagementId === z.engagementId && s.funktion === String(z.rolle || "") && !fest.has(s.key));
    if (!frei) continue;
    const u = urteil.get(frei.key).get(z.ressourceId);
    const fruehere = festProPerson.get(z.ressourceId) || [];
    const kollidiert = fruehere.some((x) => !(x.engagementId === frei.engagementId && z.zweitfunktion) && konflikt(frei.segment, x.segment, ruhe));
    if (!u || !u.ok || kollidiert) {
      wiedereroeffnet.push({ slot: frei, ressourceId: z.ressourceId, gruende: u ? u.nein : [] });
      continue;
    }
    fest.set(frei.key, { rid: z.ressourceId, sicher: u.belegt, fest: true });
    if (!z.zweitfunktion) { fruehere.push(frei); festProPerson.set(z.ressourceId, fruehere); }
  }

  // 22.12 (AU-7.6, `regeln.planZaehlt`, facultatif : absent → rien ne change) : une place rouverte (dossier bloqué, double inscription) reste au PLAN
  // de la personne, qui y va toujours. Elle n'est donc ni libre ni reposée pour une AUTRE Schicht ; ses propres places planifiées restent jugées comme avant.
  if (regeln && regeln.planZaehlt === true) {
    const gehalten = new Set([...fest].map(([key, f]) => `${key}§${f.rid}`)), planVon = new Map();
    for (const z of n.zuteilungen) if (imAuftrag.has(z.engagementId)) planVon.set(z.ressourceId, [...(planVon.get(z.ressourceId) || []), z]);
    for (const [rid, plan] of planVon) {
      const eigene = new Set(plan.map((z) => z.engagementId));
      const offen = plan.filter((z) => !slots.some((s) => s.engagementId === z.engagementId && gehalten.has(`${s.key}§${rid}`)));
      if (!offen.length) continue;
      for (const s of slots) {
        const u = eigene.has(s.engagementId) ? null : urteil.get(s.key).get(rid);
        if (!u) continue;
        for (const z of offen) { const k = konflikt(s.segment, z.segment, ruhe); if (k && !u.nein.includes(k)) u.nein.push(k); }
        if (u.ok && u.nein.length) { u.ok = false; u.sicher = false; kandidaten.set(s.key, kandidaten.get(s.key).filter((x) => x.rid !== rid)); }
      }
    }
  }

  const { belegung, vollstaendig, knoten } = schnell === true
    ? suchenSchnell({ slots, teams: teamListe, fest, kandidaten, ruhe, grenze: grenzeKnoten, konflikt, vergleiche })
    : suchen({ slots, teams: teamListe, fest, kandidaten, ruhe, grenze: grenzeKnoten });

  for (const [key, b] of belegung) if (b) belegung.set(key, { ...b, sicher: urteil.get(key).get(b.rid).sicher });

  // ⑤ LES VERDICTS, un par engagement.
  const zuteilungenAus = [];
  for (const s of slots) {
    const b = belegung.get(s.key);
    if (b) zuteilungenAus.push({ ressourceId: b.rid, engagementId: s.engagementId, segment: { ...s.segment }, rolle: s.funktion, fest: !!fest.get(s.key), sicher: b.sicher });
  }
  // C2-PERF (`schnell`) : les affectations rangées une fois par personne (même contenu, même ordre que le filtre ; lues seulement)
  const proPerson = schnell === true ? zuteilungenAus.reduce((m, z) => m.set(z.ressourceId, [...(m.get(z.ressourceId) || []), z]), new Map()) : null;
  const engagementVon = proPerson ? (rid) => proPerson.get(rid) || [] : (rid) => zuteilungenAus.filter((z) => z.ressourceId === rid);
  const verdikte = [];
  let stundenGefordert = 0, stundenBesetzbar = 0, stundenBereit = 0;
  const betroffen = new Map();   // slot.key → segment : chaque poste une fois (union, jamais la somme des causes)
  let postenFehlend = 0, bloeckeImDefizit = 0, teamsVoll = 0;

  for (const b of n.bedarfe) {
    const meineTeams = teamListe.filter((t) => t.engagementId === b.engagementId);
    const meineSlots = slots.filter((s) => s.engagementId === b.engagementId);
    const gruende = [];
    const fehlend = [];
    const quellenStand = { ...qMap };
    let unmoeglich = false, vorbehalt = false;
    const dauerMin = b.segment.bis - b.segment.von;
    stundenGefordert += dauerMin * meineSlots.length;
    let fehltHier = 0;
    const teamDetail = [];
    for (const t of meineTeams) {
      const leer = t.slots.filter((s) => !belegung.get(s.key));
      const voll = leer.length === 0;
      stundenBesetzbar += dauerMin * (t.slots.length - leer.length);
      if (voll) teamsVoll++;
      const unsichereSlots = t.slots.filter((s) => belegung.get(s.key) && !belegung.get(s.key).sicher);
      if (voll && !unsichereSlots.length) stundenBereit += dauerMin * t.slots.length;
      if (!voll) {
        fehltHier += leer.length;
        for (const s of t.slots) betroffen.set(s.key, s.segment);
        const proFunktion = new Map();
        for (const s of leer) proFunktion.set(s.funktion, (proFunktion.get(s.funktion) || 0) + 1);
        const teil = [...proFunktion].map(([f, a]) => `${a} × ${f}`).join(", ");
        for (const [f, a] of proFunktion) fehlend.push({ funktion: f, segment: { ...b.segment }, anzahl: a });
        const teamStd = std(dauerMin * t.slots.length);
        if (vollstaendig) {
          unmoeglich = true;
          gruende.push(t.slots.length > 1
            ? { code: "TEAM_UNVOLLSTAENDIG", quelle: "Personal",
              // K-TEILBAR-REGEL (fix:v2_teilbar_regel_1219, `teilbarZuPruefen` posé par szenario/gesamt.js) : règle inconnue ET équipe
              // en partie couverte → les deux lectures ; sinon (AUS, règle connue, rien de couvert) : la phrase d'avant, à l'octet.
              text: b.teilbarZuPruefen === true && leer.length < t.slots.length
                ? `Team nicht vollständig: ${teil} fehlt. Teilbarkeit zu prüfen (keine Regel für diese Leistung): als unteilbar gerechnet kann das ganze Team nicht arbeiten (${teamStd} betroffen); falls teilbar, sind ${std(dauerMin * (t.slots.length - leer.length))} von ${teamStd} besetzbar.`
                : `Team nicht vollständig: ${teil} fehlt. Ohne diese Funktion kann das ganze Team nicht arbeiten (${teamStd} betroffen).` }
            : { code: "FEHLT", text: `${teil} fehlt (${teamStd} betroffen).`, quelle: "Personal" });
        } else {
          vorbehalt = true;
          gruende.push({ code: "SUCHE_ABGEBROCHEN", text: `Keine vollständige Besetzung gefunden (${teil} offen, ${teamStd} betroffen). Die Suche wurde abgebrochen; eine andere Lösung ist möglich.`, quelle: "Personal" });
        }
        // Les ressources disputées : admissibles ici, mais tenues ailleurs dans la solution commune.
        for (const s of leer) {
          for (const k of kandidaten.get(s.key)) {
            const woanders = engagementVon(k.rid).filter((z) => z.engagementId !== b.engagementId);
            if (!woanders.length) continue;
            const ziel = woanders.map((z) => z.engagementId).join(", ");
            gruende.push({ code: "RESSOURCE_GETEILT", text: `${name(n.personen.get(k.rid))} könnte ${s.funktion} übernehmen, ist aber in der gemeinsamen Lösung bei ${ziel} eingeteilt und kann nur an einer Stelle arbeiten.`, quelle: "Personal", ressourceId: k.rid });
          }
          if (!kandidaten.get(s.key).length) gruende.push({ code: "KEIN_KANDIDAT", text: `Für ${s.funktion} gibt es niemanden, der zu dieser Zeit zulässig ist.`, quelle: "Personal" });
        }
      } else if (unsichereSlots.length) {
        vorbehalt = true;
        const wer = unsichereSlots.map((s) => {
          const u = urteil.get(s.key).get(belegung.get(s.key).rid);
          return `${name(n.personen.get(belegung.get(s.key).rid))} (${s.funktion}: ${u.vorbehalt.filter((g) => !NUR_HINWEIS.has(g)).map((g) => grundText(g, s.funktion, ruhe)).join(", ")})`;
        }).join("; ");
        gruende.push({ code: "BESTAETIGUNG_OFFEN", text: `Team besetzbar, aber noch zu bestätigen: ${wer}.`, quelle: "Personal" });
      }
      teamDetail.push({
        team: t.team, vollstaendig: voll,
        posten: t.slots.map((s) => {
          const bel = belegung.get(s.key);
          const einer = (p) => {
              const u = urteil.get(s.key).get(p.id);
              const anderswo = u.ok && !(bel && bel.rid === p.id) && engagementVon(p.id).some((z) => z.engagementId !== b.engagementId || z.rolle !== s.funktion);
              return { ressourceId: p.id, zulaessig: u.ok, sicher: u.sicher, gruende: anderswo ? [...u.vorbehalt, GRUND.IN_LOESUNG_ANDERSWO] : u.ok ? u.vorbehalt : u.nein,
                text: (anderswo ? [...u.vorbehalt, GRUND.IN_LOESUNG_ANDERSWO] : u.ok ? u.vorbehalt : u.nein).map((g) => grundText(g, s.funktion, ruhe)).join("; ") };
            }, alleKandidaten = () => personenSortiert.map(einer);
          const aus = { funktion: s.funktion, ressourceId: bel ? bel.rid : null, sicher: bel ? bel.sicher : false, fest: !!fest.get(s.key) };
          if (schnell !== true) return { ...aus, kandidaten: alleKandidaten() };
          // la liste de tous les candidats, avec leurs phrases, se bâtit à la première lecture : la plupart des calculs ne la lisent jamais
          // `kandidat(id)` : un seul, sans bâtir la liste (hors de l'objet lisible : ni copié, ni comparé)
          Object.defineProperty(aus, "kandidat", { enumerable: false, value: (rid) => { const p = n.personen.get(rid); return p ? einer(p) : undefined; } });
          return Object.defineProperty(aus, "kandidaten", { enumerable: true, configurable: true, get() { const v = alleKandidaten(); Object.defineProperty(aus, "kandidaten", { value: v, enumerable: true, configurable: true, writable: true }); return v; } });
        }),
      });
    }
    if (fehltHier) { postenFehlend += fehltHier; bloeckeImDefizit++; }
    for (const w of wiedereroeffnet.filter((x) => x.slot.engagementId === b.engagementId)) {
      gruende.push({ code: "PLAN_POSTEN_WIEDER_OFFEN", text: `${name(n.personen.get(w.ressourceId))} steht im Plan auf ${w.slot.funktion}, ist aber nicht mehr zulässig (${w.gruende.map((g) => grundText(g, w.slot.funktion, ruhe)).join(", ") || "zur selben Zeit doppelt"}). Der Posten wurde neu geprüft.`, quelle: "Wochenplan", ressourceId: w.ressourceId });
    }
    for (const k of n.konflikte.filter((x) => x.engagementIds.includes(b.engagementId))) gruende.push({ code: k.code, text: k.text, quelle: "Wochenplan", ressourceId: k.ressourceId });
    for (const h of hinweise.filter((x) => x.engagementId === b.engagementId)) gruende.push({ code: h.code, text: h.text, quelle: h.quelle });
    if (!meineSlots.length) { vorbehalt = true; gruende.push({ code: "KEIN_POSTEN", text: "Für diesen Einsatz ist keine Funktion angegeben.", quelle: "Bedarf" }); }
    if (fehlendeQuellen.length) {
      vorbehalt = true;
      gruende.push(datenFehlen(fehlendeQuellen.map((q) => `${q} nicht gelesen`), fehlendeQuellen.join(", ")));
    }
    gruende.push({ code: "NUR_PERSONAL", text: "Nur Personal geprüft: Fahrzeug, Unterkunft und Material sind in diesem Verdikt nicht enthalten.", quelle: "Personal" });
    // le rappel, en dernier et sans rien demander : qui travaille avec un Nachweis absent ou échu (le Verwaltung le renouvelle, la Schicht part)
    for (const s of meineSlots) { const bel = belegung.get(s.key); if (!bel) continue;
      for (const g of urteil.get(s.key).get(bel.rid).vorbehalt) if (NUR_HINWEIS.has(g)) gruende.push({ code: g, text: `${name(n.personen.get(bel.rid))} (${s.funktion}: ${grundText(g, s.funktion, ruhe)})`, quelle: "Personal" }); }
    const zustand = unmoeglich ? ZUSTAND.NICHT_MOEGLICH : vorbehalt ? ZUSTAND.ZU_BESTAETIGEN : ZUSTAND.BEREIT;
    // Le verdict est construit par le kern (id stable, règle 1, validation) ; le détail du lot s'y ajoute.
    const kernV = verdikt({ engagementId: b.engagementId, segment: b.segment, domaene: DOMAENE, zustand, gruende, fehlend, quellen: quellenStand });
    verdikte.push({
      ...kernV,
      engagementId: b.engagementId, baustelle: b.baustelle || "", segment: { von: b.segment.von, bis: b.segment.bis }, geschuetzt: !!b.geschuetzt,
      detail: { teams: teamDetail },
    });
  }
  if (fehlendeQuellen.length) stundenBereit = 0;   // règle 1 : rien n'est « bereit » tant qu'une source obligatoire manque
  const stundenBetroffen = [...betroffen.values()].reduce((s, seg) => s + (seg.bis - seg.von), 0);
  return {
    kopie: true, schreibt: false,
    verdikte,
    zuteilungen: zuteilungenAus,
    konflikte: n.konflikte,
    hinweise,
    suche: { vollstaendig, knoten },
    summe: {
      postenGesamt: slots.length, postenBesetzt: slots.length - postenFehlend, postenFehlend,
      teamsGesamt: teamListe.length, teamsVollstaendig: teamsVoll, bloeckeImDefizit,
      minutenGefordert: stundenGefordert, minutenBesetzbar: stundenBesetzbar, minutenBereit: stundenBereit, minutenBetroffen: stundenBetroffen,
      text: `${std(stundenBereit)} von ${std(stundenGefordert)} bereit · ${postenFehlend} ${postenFehlend === 1 ? "Posten fehlt" : "Posten fehlen"} in ${bloeckeImDefizit} ${bloeckeImDefizit === 1 ? "Block" : "Blöcken"}`,
    },
    quellen: qMap,
  };
}

/** Minutes distinctes d'une liste de segments (union, kern). */
export { minutenEinmal };
