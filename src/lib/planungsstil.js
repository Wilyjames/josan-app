// ============================================================
//  W4 · 29.09.2026 (clause 241 ④) — LE STYLE DE L'EINSATZLEITER.
//
//  LE WORTLAUT : « meme le systeme e fonction de son style doit pouvoir lui
//  faire des propositions ».
//
//  CE QUE CE FICHIER LIT, ET CE QU'IL N'INVENTE PAS. Il lit les semaines
//  DEJA PLANIFIEES — rien d'autre. Il en tire ce qui SE REPETE : les
//  personnes habituelles d'une Baustelle et d'un Kunde, l'equipe qui revient
//  ensemble, le Sakra du site, la personne habituelle d'une fonction, les
//  jours et les horaires ou ce chantier tourne, les paires qui travaillent
//  cote a cote.
//
//  LA REGLE QUI COMMANDE TOUT LE RESTE : UN STYLE EST UNE MESURE, PAS UNE
//  IMPRESSION. En dessous de `SCHWELLE_WOCHEN` semaines qui parlent, il n'y
//  a pas de style — il y a un echantillon trop maigre, et la fonction le
//  DIT (`erkannt: false`, « kein Stil erkennbar (n Wochen) »). Proposer une
//  equipe sur deux semaines d'historique, c'est fabriquer une habitude a
//  partir d'une coincidence, et l'Einsatzleiter n'aurait aucun moyen de le
//  voir. Chaque chiffre rendu porte donc sa `stichprobe` : combien de
//  semaines l'ont dit, sur combien.
//
//  LA PERSONNE D'UNE LIGNE EST L'EFFECTIVE. Convention de la maison
//  (woche.js l.966, `weekEinsaetze`) : `abgerechnet || gemeldet`, parce que
//  le champ « abgerechnet » vide signifie « wie gemeldet ». C'est CELUI QUI
//  SERA LA qui fait l'habitude, jamais celui qu'on avait annonce. La
//  resolution est locale a ce fichier et volontairement PRIVEE : W1 pose au
//  meme moment `effektivePerson` dans woche.js, et deux exports du meme nom
//  se battraient a la fusion. L'integration (W5) les reunira — c'est dit
//  dans le rapport, ce n'est pas un oubli.
//
//  AUCUNE DONNEE PERSONNELLE N'ENTRE ICI : on compte des noms de cellule et
//  des identifiants d'app, jamais une adresse, un telephone, une note.
// ============================================================
import { clean, namensSchluessel } from "./format.js";
import { funktionsCode, normFunktion } from "./funktionen.js";
import { revDate, isoDay } from "./dates.js";
import { isSakraFn } from "./lohn.js";
import { istStorniert } from "./istStorniert.js";

/** En dessous de trois semaines qui parlent, il n'y a pas d'habitude — il y
 *  a une coincidence. Le nombre est NOMME pour qu'un banc parle de lui et
 *  pour que l'ecran puisse l'afficher : « kein Stil erkennbar (2 Wochen) ». */
export const SCHWELLE_WOCHEN = 3;

/** La part en dessous de laquelle une personne n'est pas « habituelle ».
 *  Deux presences sur neuf semaines ne font pas une habitude. */
export const SCHWELLE_ANTEIL = 0.5;

/** Combien de semaines on regarde en arriere par defaut. Au dela, ce n'est
 *  plus le style de l'Einsatzleiter : c'est l'histoire de l'entreprise. */
export const FENSTER_WOCHEN = 12;

/** Combien de membres au plus dans une equipe habituelle proposee. */
export const STAMMTEAM_MAX = 8;

const norm = (s) => namensSchluessel(clean(s));

/** La personne EFFECTIVE d'une cellule — `abgerechnet` prime sur `gemeldet`,
 *  et son identifiant suit le meme ordre. Prive : voir l'en-tete. */
function zeilenPerson(pd) {
  const z = pd || {};
  const ab = clean(z.abgerechnet), gm = clean(z.gemeldet);
  const name = ab || gm;
  if (!name) return null;
  const maId = clean(ab ? (z.abMaId || z.maId) : z.maId);
  return { name, maId, quelle: ab ? "abgerechnet" : "gemeldet" };
}

/** Le jour porte-t-il une Schicht ? Meme condition que `weekEinsaetze` —
 *  deux conditions pour un meme fait, c'est deux endroits ou il diverge. */
function tagBesetzt(b, d) {
  const D = (b.days && b.days[d]) || {};
  // FAUTE-A2-plan-12 : un jour annulé n'est pas une habitude (n°177).
  if (istStorniert(D.status)) return false;
  return !!(clean(D.uhrzeit) || clean(D.kunde) || clean(D.anr) || clean(b.titles && b.titles[d]));
}

/** Un compteur nomme : `{cle: {schluessel, anzahl, wochen:Set}}`. On garde
 *  l'orthographe la PLUS FREQUENTE d'un nom, jamais la premiere vue — une
 *  faute de frappe unique ne doit pas devenir le libelle du chantier. */
function zaehlerNeu() { return new Map(); }
function zaehlen(map, schluessel, anzeige, weekTag) {
  if (!schluessel) return null;
  let e = map.get(schluessel);
  if (!e) { e = { schluessel, anzahl: 0, wochen: new Set(), schreibweisen: new Map() }; map.set(schluessel, e); }
  e.anzahl++;
  if (weekTag) e.wochen.add(weekTag);
  if (anzeige) e.schreibweisen.set(anzeige, (e.schreibweisen.get(anzeige) || 0) + 1);
  return e;
}
/** L'orthographe la plus frequente, a egalite la premiere par ordre stable. */
function haeufigsteSchreibweise(e) {
  let best = "", n = -1;
  for (const [w, c] of e.schreibweisen) if (c > n) { best = w; n = c; }
  return best;
}

/** Les semaines retenues : PASSEES (lundi strictement avant `bis`), les
 *  `fenster` plus recentes, de la plus ancienne a la plus recente.
 *
 *  `bis` absent = aujourd'hui. Une semaine sans lundi lisible est ECARTEE
 *  et comptee comme telle : on ne devine pas sa place dans le temps.
 *
 *  ELLE NE S'APPELLE PAS `wochenFenster`, ET C'EST VOULU. Ce nom-la existe
 *  deja dans `lib/ladeplan.js` pour une tout autre question — QUELLES
 *  semaines charger au demarrage (240 jours en arriere, 420 en avant) — et
 *  App.jsx l'importe sous ce nom. Deux exports du meme nom dans deux modules
 *  ne cassent rien tant que personne ne les importe ensemble ; le jour ou
 *  l'integration les reunit, l'un des deux doit changer de nom sous la
 *  pression, ce qui est le pire moment pour le faire. */
export function stilFenster(wochen, { bis = null, fenster = FENSTER_WOCHEN } = {}) {
  const grenze = revDate(bis) || new Date();
  const g = isoDay(grenze);
  const mit = [], ohneDatum = [];
  for (const w of (wochen || [])) {
    if (!w) continue;
    const m = revDate(w.monday);
    if (!m) { ohneDatum.push(w); continue; }
    const iso = isoDay(m);
    if (g && iso >= g) continue;         // la semaine en cours et les suivantes ne sont pas de l'histoire
    mit.push({ w, iso });
  }
  mit.sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0));
  const n = Math.max(0, Number(fenster) || 0) || mit.length;
  return { wochen: mit.slice(-n).map((x) => x.w), ohneDatum: ohneDatum.length };
}

// ------------------------------------------------------------
//  LE PROFIL
// ------------------------------------------------------------
/** Ce que l'Einsatzleitung fait D'HABITUDE, lu sur les semaines passees.
 *
 *  `wochen`  : les semaines DEPLIEES (`data.weeks`), toutes ; le fenetrage
 *              se fait ici.
 *  `bis`     : la date de reference (defaut : aujourd'hui).
 *  `fenster` : combien de semaines en arriere (defaut 12).
 *  `verlauf` : facultatif — les entrees de Verlauf du domaine « plan » deja
 *              LUES par l'appelant (`verlaufListe("plan")` est asynchrone,
 *              cette fonction est pure). Elles servent a dire qui a pose
 *              quoi. Absent : `autor` vaut `null` et l'ecran ecrit
 *              « nicht bekannt », jamais « moi ».
 *
 *  Le resultat est SERIALISABLE : aucune Date, aucun Set, aucune fonction. */
export function planungsstil(wochen, { bis = null, fenster = FENSTER_WOCHEN, verlauf = null } = {}) {
  const fen = stilFenster(wochen, { bis, fenster });
  const benutzte = fen.wochen;

  // Par Baustelle et par Kunde : les memes compteurs, deux cles.
  const orte = new Map();     // schluessel -> etat
  const kunden = new Map();

  const ortNeu = (schluessel) => ({
    schluessel,
    titelZaehler: zaehlerNeu(),
    personen: zaehlerNeu(),
    jeFunktion: new Map(),    // code -> zaehler
    sakra: zaehlerNeu(),
    paare: zaehlerNeu(),
    teams: zaehlerNeu(),      // signature d'equipe d'un jour -> compte
    tage: Array(7).fill(0),
    uhrzeiten: zaehlerNeu(),
    wochen: new Set(),
    einsaetze: 0,
  });

  let einsaetzeGesamt = 0, tageGesamt = 0;

  for (const w of benutzte) {
    const weekTag = (w && w.tag) || "";
    for (const b of ((w && w.blocks) || [])) {
      if (!b) continue;
      for (let d = 0; d < 7; d++) {
        if (!tagBesetzt(b, d)) continue;
        const D = (b.days && b.days[d]) || {};
        const titel = clean((b.titles && (b.titles[d] || b.titles.find(Boolean))) || "");
        const kunde = clean(D.kunde);
        const tSchl = norm(titel), kSchl = norm(kunde);
        const ziele = [];
        if (tSchl) { if (!orte.has(tSchl)) orte.set(tSchl, ortNeu(tSchl)); ziele.push(orte.get(tSchl)); }
        if (kSchl) { if (!kunden.has(kSchl)) kunden.set(kSchl, ortNeu(kSchl)); ziele.push(kunden.get(kSchl)); }
        if (!ziele.length) continue;
        tageGesamt++;

        const personenDesTages = [];
        for (const p of ((b.pers) || [])) {
          const pd = (p && p.perDay && p.perDay[d]) || null;
          const person = zeilenPerson(pd);
          if (!person) continue;
          einsaetzeGesamt++;
          personenDesTages.push({ ...person, funktion: normFunktion(pd.funktion) });
        }
        // Signature d'equipe du jour : les noms normalises, tries. Deux jours
        // avec les memes gens portent la MEME signature, quel que soit
        // l'ordre des lignes.
        const sig = [...new Set(personenDesTages.map((x) => norm(x.name)))].sort();

        for (const z of ziele) {
          z.wochen.add(weekTag);
          z.einsaetze += personenDesTages.length;
          z.tage[d]++;
          zaehlen(z.titelZaehler, tSchl || kSchl, titel || kunde, weekTag);
          if (clean(D.uhrzeit)) zaehlen(z.uhrzeiten, clean(D.uhrzeit), clean(D.uhrzeit), weekTag);
          for (const x of personenDesTages) {
            zaehlen(z.personen, norm(x.name), x.name, weekTag);
            const code = funktionsCode(x.funktion);
            if (code) {
              if (!z.jeFunktion.has(code)) z.jeFunktion.set(code, zaehlerNeu());
              zaehlen(z.jeFunktion.get(code), norm(x.name), x.name, weekTag);
            }
            if (isSakraFn(x.funktion)) zaehlen(z.sakra, norm(x.name), x.name, weekTag);
          }
          for (let i = 0; i < sig.length; i++) {
            for (let j = i + 1; j < sig.length; j++) zaehlen(z.paare, `${sig[i]}|${sig[j]}`, "", weekTag);
          }
          if (sig.length) zaehlen(z.teams, sig.join("|"), "", weekTag);
        }
      }
    }
  }

  const stichprobe = {
    wochen: benutzte.length,
    tage: tageGesamt,
    einsaetze: einsaetzeGesamt,
    ohneDatum: fen.ohneDatum,
    fenster: Number(fenster) || FENSTER_WOCHEN,
  };
  const erkannt = benutzte.length >= SCHWELLE_WOCHEN;

  return {
    schwelle: SCHWELLE_WOCHEN,
    stichprobe,
    erkannt,
    // Rien n'est tu quand le seuil n'est pas atteint : les comptes restent
    // lisibles, ce sont les PROPOSITIONS qui n'ont pas le droit de naitre
    // (planungsVorschlaege.js). Cacher les comptes ferait croire a une
    // absence de donnee ; ce qui manque, c'est la REPETITION.
    baustellen: ausgeben(orte),
    kunden: ausgeben(kunden),
    autor: autorProfil(verlauf, benutzte),
  };
}

/** Un compteur devient une liste ordonnee et serialisable. */
function liste(z, gesamtWochen) {
  return [...z.values()]
    .map((e) => ({
      name: haeufigsteSchreibweise(e) || e.schluessel,
      schluessel: e.schluessel,
      anzahl: e.anzahl,
      wochen: e.wochen.size,
      anteil: gesamtWochen > 0 ? e.wochen.size / gesamtWochen : null,
    }))
    .sort((a, b) => (b.wochen - a.wochen) || (b.anzahl - a.anzahl) || (a.schluessel < b.schluessel ? -1 : 1));
}

function ausgeben(map) {
  const out = {};
  for (const [schluessel, z] of map) {
    const wochenZahl = z.wochen.size;
    const personen = liste(z.personen, wochenZahl);
    const jeFunktion = {};
    for (const [code, zz] of z.jeFunktion) jeFunktion[code] = liste(zz, wochenZahl);
    const sakra = liste(z.sakra, wochenZahl);
    // L'equipe habituelle : les personnes dont la part atteint le seuil.
    // Elle n'est PAS l'equipe la plus frequente prise telle quelle — une
    // signature exacte ne se repete presque jamais (un remplacant suffit a
    // la casser), et la prendre pour l'habitude donnerait « 1 von 9 »
    // partout. On prend donc les PERSONNES habituelles, ce que le Wortlaut
    // appelle « les équipes habituelles par Baustelle ».
    const kern = personen.filter((p) => p.anteil != null && p.anteil >= SCHWELLE_ANTEIL).slice(0, STAMMTEAM_MAX);
    out[schluessel] = {
      schluessel,
      titel: haeufigsteSchreibweise(z.titelZaehler.get(schluessel) || { schreibweisen: new Map() }) || schluessel,
      wochen: wochenZahl,
      tage: z.tage.slice(),
      einsaetze: z.einsaetze,
      personen,
      stammteam: {
        namen: kern.map((p) => p.name),
        groesse: kern.length,
        // La base se dit en toutes lettres a l'ecran : « 7 von 9 Wochen ».
        // Le nombre le plus BAS du noyau, parce qu'une equipe ne vaut que
        // par son membre le moins regulier.
        wochen: kern.length ? Math.min(...kern.map((p) => p.wochen)) : 0,
        vonWochen: wochenZahl,
        vertrauen: kern.length && wochenZahl > 0 ? Math.min(...kern.map((p) => p.anteil)) : null,
      },
      sakra: sakra.length ? sakra[0] : null,
      jeFunktion,
      uhrzeiten: liste(z.uhrzeiten, wochenZahl).slice(0, 5),
      paare: [...z.paare.values()]
        .map((e) => ({ paar: e.schluessel.split("|"), anzahl: e.anzahl, wochen: e.wochen.size,
          anteil: wochenZahl > 0 ? e.wochen.size / wochenZahl : null }))
        .filter((p) => p.wochen > 1)
        .sort((a, b) => (b.wochen - a.wochen) || (b.anzahl - a.anzahl))
        .slice(0, 10),
    };
  }
  return out;
}

// ------------------------------------------------------------
//  QUI A POSE QUOI
// ------------------------------------------------------------
/** Ce que le Verlauf sait dire de l'auteur des plans.
 *
 *  MESURE (29.09, sur la tete de v2-socle) : les ecritures du plan passent
 *  par `logEreignis({domaene:"plan"|"planung"|"einsatzsteuerung", …})`, et
 *  `logEreignis` pose `akteur` et `rolle` depuis `verlaufAkteur()`. L'auteur
 *  EST donc lisible — mais seulement par une lecture ASYNCHRONE
 *  (`verlaufListe`). Cette fonction-ci est pure : elle prend ce que
 *  l'appelant lui donne, et rend `null` s'il ne lui donne rien.
 *
 *  `null` n'est PAS `[]` : « je n'ai pas lu le journal » et « personne n'a
 *  rien pose » ne s'ecrivent pas du meme mot. */
function autorProfil(verlauf, benutzte) {
  if (!Array.isArray(verlauf)) return null;
  const tags = new Set(benutzte.map((w) => (w && w.tag) || "").filter(Boolean));
  const zaehler = new Map();
  let gelesen = 0;
  for (const e of verlauf) {
    if (!e || !e.akteur) continue;
    const ref = e.ref;
    const refTag = typeof ref === "string" ? ref.split(":")[0] : (ref && ref.weekTag) || "";
    if (tags.size && refTag && !tags.has(refTag)) continue;
    gelesen++;
    const k = String(e.akteur);
    zaehler.set(k, (zaehler.get(k) || 0) + 1);
  }
  const reihe = [...zaehler.entries()].map(([akteur, anzahl]) => ({ akteur, anzahl }))
    .sort((a, b) => (b.anzahl - a.anzahl) || (a.akteur < b.akteur ? -1 : 1));
  return { eintraege: gelesen, akteure: reihe };
}

// ------------------------------------------------------------
//  CE QUE L'ECRAN DIT DU STYLE
// ------------------------------------------------------------
/**
 *  DE QUI CES HABITUDES SONT FAITES — clause 250 (6), 29.09.2026 : « L'Assistent
 *  part des habitudes de TOUTE LA MAISON, puis s'affine par planificateur quand
 *  le plan porte son auteur ».
 *
 *  TROIS ETATS, TROIS PHRASES, et ils ne se confondent pas.
 *   · `autor === null` — le journal n'a pas ete LU. On ne dit RIEN : preter a
 *     la maison un auteur qu'on n'a pas mesure serait un fait invente.
 *   · `autor.akteure` VIDE — le journal a ete lu, et aucune ecriture de plan
 *     ne porte de nom. Cela se DIT, parce que c'est une mesure, pas un
 *     silence (`null` n'est pas `[]`).
 *   · un ou plusieurs noms — le premier est nomme, avec sa PART, chiffres
 *     hors de la cle de traduction (S74 : une cle qui porte un compte ne se
 *     retrouve jamais).
 *
 *  CE QUE CETTE PHRASE NE FAIT PAS : elle ne CHANGE aucune proposition. Le
 *  classement reste celui de la maison entiere. Affiner le POIDS par
 *  planificateur demande une regle que personne n'a encore ecrite (combien de
 *  semaines de lui avant de le suivre ? que faire quand deux planificateurs se
 *  partagent la meme semaine ?) — et une regle de ce genre se decide, elle ne
 *  se devine pas. Tant qu'elle manque, l'ecran dit d'ou vient le style au lieu
 *  de laisser croire qu'il est deja le votre.
 */
function autorZusatz(s, t) {
  const a = s.autor;
  if (!a || !Array.isArray(a.akteure)) return "";            // pas lu : on se tait
  if (!a.akteure.length) return ` · ${t("kein Planer im Verlauf")}`;
  const erste = a.akteure[0];
  const gesamt = a.akteure.reduce((x, e) => x + ((e && e.anzahl) || 0), 0);
  if (a.akteure.length === 1) return ` · ${t("geplant von")} ${erste.akteur}`;
  return ` · ${t("überwiegend geplant von")} ${erste.akteur} (${erste.anzahl}/${gesamt})`;
}

/** La phrase d'etat du style, avec ses nombres A COTE de la cle (S74 :
 *  une cle qui porte un compte ne se retrouve jamais). */
export function stilText(stil, tt = (x) => x) {
  const t = typeof tt === "function" ? tt : (x) => x;
  const s = stil || {};
  const n = (s.stichprobe && s.stichprobe.wochen) || 0;
  const basis = s.erkannt
    ? `${t("Stil aus")} ${n} ${t("Wochen")}`
    : `${t("Kein Stil erkennbar")} (${n} ${t("Wochen")})`;
  return basis + autorZusatz(s, t);
}

/** Le style d'UNE Baustelle (ou d'un Kunde), par son titre brut. Rend `null`
 *  quand ce chantier n'a pas parle — jamais un objet vide, qui se lirait
 *  « aucune habitude » alors qu'il veut dire « aucune donnee ». */
export function stilFuer(stil, titel, { kunde = false } = {}) {
  const s = stil || {};
  const schl = norm(titel);
  if (!schl) return null;
  const quelle = kunde ? s.kunden : s.baustellen;
  return (quelle && quelle[schl]) || null;
}
