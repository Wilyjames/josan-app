// ============================================================
//  P2 · 02.10.2026 — LE PLANUNGSASSISTENT, LOTS E, F ET G.
//  (Wortlaut 340 ; docs/KONZEPT-PLANUNGSASSISTENT-V2.md, sections 6, 7 et 8.)
//
//  CE QUE CE FICHIER EST : PUR, comme `wochenVorschlag.js` dont il se sert. Il
//  ne classe personne lui-même : chaque proposition vient du MÊME brouillon,
//  donc de la même porte et du même classement que l'écran.
//
//   · LOT E  `ersatzVorschlag`   — une affectation qui ne tient plus (la porte
//            la refuse, ou le planificateur veut la changer) : qui la reprend,
//            pourquoi, et ce que cela change à ses heures de la semaine.
//   · LOT F  `stundenJePerson`, `fairness`, `variantenVergleich`,
//            `wasWaereWenn` — comparer avant de décider, sans rien écrire.
//   · LOT G  `fehlendeAdressen`  — les chantiers et les personnes sans
//            adresse : une file courte, au lieu d'un constat rouge.
//
//  CE QUI N'EST PAS MESURÉ ICI, ET QUI SE DIT : les kilomètres et les nuits de
//  logement d'un changement. Le concept les nomme (section 6.1, section 7.1) ;
//  ce fichier n'a ni la matrice des distances ni les cas de logement, et il ne
//  les invente pas : `km` et `naechte` valent `null`, « nicht berechnet ». Un
//  zéro se lirait comme « aucun kilomètre », ce qui serait faux.
// ============================================================
import { vorschlagLauf, offenePosten, tagAktiv } from "./wochenVorschlag.js"; import { amStueck } from "./inRuhe.js";
import { kandidatenBefund } from "../planungsAssistent.js";
import { gewichteFuer, STRATEGIE } from "../../modules/einsatzsteuerung/logic.js";
import { netMinutes } from "../lohn.js"; import { markenVon } from "../tagMarken.js";
import { clean, splitUhrzeit } from "../format.js"; import { istStorniert } from "../istStorniert.js";

const STORNIERT = "Storniert";

/** Des minutes en heures lisibles : « 7,5 h ». `null` (non mesuré) rend un
 *  texte vide, jamais « 0 h ». */
export const stundenText = (minuten) =>
  (minuten == null ? "" : `${String(Math.round((minuten / 60) * 10) / 10).replace(".", ",")} h`);

/** La semaine copiée jusqu'aux cellules. */
function kopie(week) {
  return { ...week, blocks: (week.blocks || []).map((b) => (b ? {
    ...b, pers: (b.pers || []).map((p) => (p ? { ...p, perDay: (p.perDay || []).map((z) => ({ ...(z || null) })) } : p)),
  } : b)) };
}

/** Les minutes nettes d'une Schicht, ou `null` quand son horaire ne se lit pas. */
function schichtMinuten(uhrzeit) {
  const [von, bis] = splitUhrzeit(uhrzeit);
  if (!von || !bis) return null;
  const m = netMinutes(von, bis);
  return m > 0 ? m : null;
}

// ------------------------------------------------------------
//  LOT F — LES HEURES DE LA SEMAINE, PAR PERSONNE.
// ------------------------------------------------------------
/**
 *  Rend `{ minuten: Map<name, minutes>, ungemessen }`. `ungemessen` compte les
 *  affectations dont l'horaire ne se lit pas : elles ne valent pas zéro heure,
 *  et la barre d'équité doit pouvoir dire qu'elle ne les a pas comptées.
 */
export function stundenJePerson(week) {
  const minuten = new Map();
  let ungemessen = 0;
  if (!week || !Array.isArray(week.blocks)) return { minuten, ungemessen };
  for (const b of week.blocks) {
    if (!b) continue;
    for (let d = 0; d < 7; d++) {
      const D = (b.days && b.days[d]) || {};
      if (clean(D.status) === STORNIERT) continue;
      const m = schichtMinuten(D.uhrzeit);
      for (const p of b.pers || []) {
        const z = (p && p.perDay && p.perDay[d]) || {};
        const name = clean(z.abgerechnet) || clean(z.gemeldet);
        if (!name) continue;
        if (m == null) { ungemessen += 1; if (!minuten.has(name)) minuten.set(name, 0); continue; }
        minuten.set(name, (minuten.get(name) || 0) + m);
      }
    }
  }
  return { minuten, ungemessen };
}

/**
 *  LA BARRE D'ÉQUITÉ : qui a le plus et le moins d'heures, AVANT et APRÈS le
 *  brouillon. Elle ne connaît que les personnes du plan et du brouillon : une
 *  personne qui n'a aucune Schicht cette semaine et n'est proposée nulle part
 *  n'y figure pas, et `umfang` le dit (« semaine affichée »).
 *
 *  @param vorschlag  le retour de `wochenVorschlag`, ou `null` (avant seul).
 */
export function fairness({ week = null, vorschlag = null } = {}) {
  if (!week || !Array.isArray(week.blocks)) return { gemessen: false, grund: "plan_ungelesen" };
  const { minuten, ungemessen } = stundenJePerson(week);
  const nach = new Map(minuten);
  let vorschlagUngemessen = 0;
  for (const z of (vorschlag && vorschlag.gemessen && vorschlag.zeilen) || []) {
    if (!z.vorschlag) continue;
    const m = schichtMinuten(z.uhrzeit);
    if (m == null) { vorschlagUngemessen += 1; if (!nach.has(z.vorschlag)) nach.set(z.vorschlag, 0); continue; }
    nach.set(z.vorschlag, (nach.get(z.vorschlag) || 0) + m);
  }
  const personen = [...nach.keys()].sort((a, b) => a.localeCompare(b)).map((name) => ({
    name, vorher: minuten.get(name) || 0, nachher: nach.get(name) || 0,
  }));
  const rand = (feld) => {
    if (!personen.length) return null;
    const sortiert = personen.slice().sort((a, b) => a[feld] - b[feld] || a.name.localeCompare(b.name));
    const min = sortiert[0], max = sortiert[sortiert.length - 1];
    return { min: { name: min.name, minuten: min[feld] }, max: { name: max.name, minuten: max[feld] }, spanne: max[feld] - min[feld] };
  };
  return { gemessen: true, umfang: "woche", personen, vorher: rand("vorher"), nachher: rand("nachher"),
    ungemessen: ungemessen + vorschlagUngemessen };
}

// ------------------------------------------------------------
//  LOT E — LA RÉPARATION SUR PLACE.
// ------------------------------------------------------------
/**
 *  « Ersatz vorschlagen » pour UNE affectation `{ bi, pi, d }`. La cellule est
 *  vidée sur une copie, la personne remplacée est retirée de la proposition,
 *  et le brouillon du jour dit qui reprend le poste.
 *
 *  Rend `{ gemessen, ersetzt, zeile, kosten }` :
 *   · `zeile`  la ligne du brouillon pour ce poste (proposition, raisons,
 *              suivants, passés, motif si personne ne peut) ;
 *   · `kosten` ce que le changement coûte au remplaçant : les minutes de la
 *              Schicht, ses heures de la semaine avant et après. `km` et
 *              `naechte` valent `null` : non mesurés ici.
 */
export function ersatzVorschlag(o = {}) { return amStueck(ersatzLauf(o)); }
/** S6-PLANEN : le même, une étape par personne (inRuhe.js). `richter` : voir wochenVorschlag. */
export function* ersatzLauf({ week = null, ctxFuer = null, gewichte = null, punkt = null, richter = null } = {}) {
  if (!week || !Array.isArray(week.blocks)) return { gemessen: false, grund: "plan_ungelesen" };
  if (typeof ctxFuer !== "function") return { gemessen: false, grund: "kontext_ungelesen" };
  const b = punkt && week.blocks[punkt.bi];
  const zelle = b && b.pers && b.pers[punkt.pi] && b.pers[punkt.pi].perDay && b.pers[punkt.pi].perDay[punkt.d];
  if (!zelle) return { gemessen: false, grund: "posten_unbekannt" };
  const ersetzt = clean(zelle.abgerechnet) || clean(zelle.gemeldet);
  if (!ersetzt) return { gemessen: false, grund: "posten_unbesetzt" };
  if (!clean(zelle.funktion)) return { gemessen: false, grund: "posten_ohne_funktion" };

  const sim = kopie(week);
  const frei = sim.blocks[punkt.bi].pers[punkt.pi].perDay[punkt.d];
  frei.gemeldet = ""; frei.abgerechnet = ""; frei.maId = "";
  const v = yield* vorschlagLauf({ week: sim, ctxFuer, gewichte, tage: [punkt.d], ausgeschlossen: [ersetzt], richter });
  if (!v.gemessen) return { gemessen: false, grund: v.grund };
  const zeile = v.zeilen.find((z) => z.bi === punkt.bi && z.pi === punkt.pi && z.d === punkt.d) || null;
  if (!zeile) return { gemessen: false, grund: "posten_nicht_offen" };

  const { minuten } = stundenJePerson(week);
  const dauer = schichtMinuten(zeile.uhrzeit);
  const vorher = zeile.vorschlag ? (minuten.get(zeile.vorschlag) || 0) : null;
  return {
    gemessen: true, ersetzt, zeile,
    kosten: zeile.vorschlag ? {
      minuten: dauer,                                   // null = horaire illisible
      wocheVorher: vorher,
      wocheNachher: dauer == null ? null : vorher + dauer,
      km: kmVon(zeile), naechte: null,                  // km : la règle du Planspiel l'a lu (richter) ; sinon non mesuré ici
    } : null,
  };
}

// ------------------------------------------------------------
//  LOT F — DEUX VARIANTES CÔTE À CÔTE, ET « WAS WÄRE WENN ».
// ------------------------------------------------------------
/** Les chiffres d'un brouillon, pour le comparer à un autre. */
function kennzahlen(week, v) {
  const f = fairness({ week, vorschlag: v });
  const namen = v.zeilen.filter((z) => z.vorschlag).map((z) => z.vorschlag);
  let minuten = 0, ungemessen = 0;
  for (const z of v.zeilen) {
    if (!z.vorschlag) continue;
    const m = schichtMinuten(z.uhrzeit);
    if (m == null) ungemessen += 1; else minuten += m;
  }
  return {
    besetzt: v.zahl.vorgeschlagen, leer: v.zahl.leer,
    personen: new Set(namen).size,
    minuten, ungemessen,
    spanne: f.gemessen && f.nachher ? f.nachher.spanne : null,
    ...wegUndNaechte(v),
  };
}
const kmVon = (z) => { const m = z && z.fakten && z.fakten.machbar; return m && m.km != null ? m.km : null; };
/** Les km (aller simple, une fois par Schicht) et les nuits d'un brouillon jugé par la règle du Planspiel ; sans elle : `null`, non mesurés.
 *  Une distance non lue ne compte jamais pour 0 : elle est comptée à part. */
function wegUndNaechte(v) {
  if (!v.machbarGelesen) return { km: null, naechte: null };
  const z = v.zeilen.filter((x) => x.vorschlag && x.fakten && x.fakten.machbar), mit = z.filter((x) => kmVon(x) != null);
  const bett = z.map((x) => x.fakten.machbar.unterkunft).filter(Boolean);
  return { km: mit.length ? Math.round(mit.reduce((n, x) => n + kmVon(x), 0)) : null, kmUngelesen: z.length - mit.length,
    naechte: bett.filter((b) => b.art === "belegt" || b.art === "frei" || b.art === "suchen").length, naechteUngelesen: bett.filter((b) => b.art === "nicht_gelesen").length + (z.length - bett.length) };
}

/**
 *  Deux ordres de préférence, deux brouillons, côte à côte. Par défaut ceux du
 *  concept : « günstigste » contre « wenigste Änderungen ».
 *
 *  Rend `{ gemessen, varianten: [{ strategie, vorschlag, zahlen }, …],
 *  unterschiede }` — `unterschiede` nomme les postes où les deux ne proposent
 *  pas la même personne. Deux variantes identiques rendent `unterschiede: []`,
 *  et c'est une réponse : le choix de l'ordre ne change rien cette semaine.
 */
export function variantenVergleich(o = {}) { return amStueck(variantenLauf(o)); }
export function* variantenLauf({ week = null, ctxFuer = null, eigene = null, richter = null,
  strategien = [STRATEGIE.GUENSTIG, STRATEGIE.WENIGSTE_AENDERUNGEN] } = {}) {
  if (!week || !Array.isArray(week.blocks)) return { gemessen: false, grund: "plan_ungelesen" };
  if (typeof ctxFuer !== "function") return { gemessen: false, grund: "kontext_ungelesen" };
  const varianten = [];
  for (const strategie of strategien) {
    const v = yield* vorschlagLauf({ week, ctxFuer, gewichte: gewichteFuer(strategie, eigene), richter });
    if (!v.gemessen) return { gemessen: false, grund: v.grund };
    varianten.push({ strategie, vorschlag: v, zahlen: kennzahlen(week, v) });
  }
  const [a, b] = varianten;
  const unterschiede = [];
  if (a && b) {
    a.vorschlag.zeilen.forEach((z, i) => {
      const y = b.vorschlag.zeilen[i];
      if (!y || z.vorschlag === y.vorschlag) return;
      unterschiede.push({ bi: z.bi, pi: z.pi, d: z.d, datum: z.datum, funktion: z.funktion, baustelle: z.baustelle,
        a: z.vorschlag, b: y.vorschlag });
    });
  }
  return { gemessen: true, varianten, unterschiede };
}

/**
 *  « Was wäre wenn » : retirer UNE personne de la semaine, et voir ce que le
 *  plan devient. Rien n'est écrit : ses cellules sont vidées sur une copie,
 *  elle est retirée de la proposition, et le brouillon dit qui reprend chacun
 *  de ses postes, ou pourquoi personne ne le peut.
 */
export function wasWaereWenn(o = {}) { return amStueck(wasWaereLauf(o)); }
export function* wasWaereLauf({ week = null, ctxFuer = null, gewichte = null, ohne = "", richter = null } = {}) {
  if (!week || !Array.isArray(week.blocks)) return { gemessen: false, grund: "plan_ungelesen" };
  if (typeof ctxFuer !== "function") return { gemessen: false, grund: "kontext_ungelesen" };
  const name = clean(ohne);
  if (!name) return { gemessen: false, grund: "person_fehlt" };
  const sim = kopie(week);
  // ------------------------------------------------------------
  //  S077-5 (BUGS-947) — « OHNE EINGETRAGENE FUNKTION » DISAIT AUSSI LES
  //  CELLULES D'UN JOUR QUI NE PORTE AUCUNE SCHICHT.
  //
  //  Le compte se faisait par SOUSTRACTION : `frei.length - zeilen.length`,
  //  « tout ce que le brouillon ne m'a pas rendu ». Or `offenePosten` saute
  //  aussi les jours que `tagAktiv` refuse (ni horaire, ni client, ni n° de
  //  commande, ni titre). Une cellule posée sur un tel jour, fonction écrite
  //  ou non, tombait donc dans « ohne eingetragene Funktion » : la phrase de
  //  l'écran accusait une saisie incomplète qui n'existe pas.
  //
  //  Chaque cellule est maintenant NOMMÉE par ce qu'elle est, au lieu d'être
  //  déduite d'un reste : un POSTE de la semaine (jour actif — avec sa
  //  fonction, donc une ligne du brouillon, ou sans, donc « ohne Funktion »),
  //  ou une cellule d'un JOUR AU REPOS, qui n'est pas un poste du tout et se
  //  compte à part. La phrase de l'écran garde ainsi sa somme :
  //  `posten === uebernommen + offen + ohneFunktion` (banc K de
  //  `lib/assistent`), et `ruhenderTag` ne s'y glisse plus.
  //
  //  Et la LIBÉRATION, elle, reste entière : les trois champs sont vidés dans
  //  tous les cas, car c'est la simulation — la personne doit disparaître
  //  partout, y compris d'un jour qui ne porte aucune Schicht.
  // ------------------------------------------------------------
  const frei = [];
  let ohneFunktion = 0;
  let ruhenderTag = 0;
  sim.blocks.forEach((b, bi) => {
    (b && b.pers ? b.pers : []).forEach((p, pi) => {
      (p && p.perDay ? p.perDay : []).forEach((z, d) => {
        if ((clean(z.abgerechnet) || clean(z.gemeldet)) !== name) return;
        if (clean(((b.days && b.days[d]) || {}).status) === STORNIERT) return;
        if (!tagAktiv(b, d)) ruhenderTag++;
        else { frei.push({ bi, pi, d }); if (!clean(z.funktion)) ohneFunktion++; }
        z.gemeldet = ""; z.abgerechnet = ""; z.maId = "";
      });
    });
  });
  const v = yield* vorschlagLauf({ week: sim, ctxFuer, gewichte, ausgeschlossen: [name], richter });
  if (!v.gemessen) return { gemessen: false, grund: v.grund };
  const ihre = new Set(frei.map((x) => `${x.bi}|${x.pi}|${x.d}`));
  const zeilen = v.zeilen.filter((z) => ihre.has(`${z.bi}|${z.pi}|${z.d}`));
  return { gemessen: true, ohne: name, posten: frei.length, zeilen,
    zahl: { uebernommen: zeilen.filter((z) => z.vorschlag).length, offen: zeilen.filter((z) => !z.vorschlag).length,
      // Un poste de la personne SANS fonction écrite n'est pas un poste ouvert
      // pour le brouillon : il n'a pas de ligne, et il se compte à part.
      ohneFunktion,
      // Une cellule posée sur un jour qui ne porte aucune Schicht n'est pas un
      // poste : elle est HORS de `posten`, et comptée ici pour que rien ne se
      // perde en silence. L'écran (`PlanungsVergleich.jsx`, lot L10) ne
      // l'affiche pas encore : c'est routé dans le rapport du lot L14.
      ruhenderTag } };
}

// ------------------------------------------------------------
//  LOT G — LES ADRESSES QUI MANQUENT, COMME UNE FILE.
// ------------------------------------------------------------
/**
 *  Les chantiers de la semaine sans adresse, et les personnes sans adresse de
 *  départ. `stammdaten` absent : les personnes ne sont PAS lues, et
 *  `personenGelesen` le dit, au lieu de rendre une liste vide qui se lirait
 *  « tout le monde a son adresse ».
 */
export function fehlendeAdressen({ week = null, stammdaten = null } = {}) {
  if (!week || !Array.isArray(week.blocks)) return { gemessen: false, grund: "plan_ungelesen" };
  const baustellen = [];
  week.blocks.forEach((b, bi) => {
    if (!b || clean(b.addr)) return;
    const titel = clean((b.titles || []).find((t) => clean(t)) || "");
    const aktiv = [0, 1, 2, 3, 4, 5, 6].some((d) => {
      const D = (b.days && b.days[d]) || {};
      return clean(D.status) !== STORNIERT && !!(clean(D.uhrzeit) || clean(D.kunde) || clean(D.anr) || clean((b.titles || [])[d]) || markenVon(D).geplant);   // revue 11.11 (l-revue-d W1)
    });
    if (aktiv) baustellen.push({ bi, titel });
  });
  const liste = stammdaten && Array.isArray(stammdaten.mitarbeiter) ? stammdaten.mitarbeiter : null;
  const personen = liste
    ? liste.filter((m) => m && clean(m.name) && !clean(m.start || m.adresse)).map((m) => ({ id: m.id || null, name: clean(m.name) }))
      .sort((a, b) => a.name.localeCompare(b.name))
    : null;
  return { gemessen: true, baustellen, personen, personenGelesen: !!liste,
    zahl: { baustellen: baustellen.length, personen: personen ? personen.length : null,
      personenGesamt: liste ? liste.filter((m) => m && clean(m.name)).length : null } };
}

// ============================================================
//  08.10.2026 · Wortlaut 455, lot F — §6.2 du concept : « Une Schicht annulée
//  libère ses hommes : l'assistant propose où ils manquent. »
//
//  Une Schicht est annulée quand son jour porte « Storniert ». Les personnes
//  qui y figuraient (la personne effective : « abgerechnet als », sinon
//  « gemeldet als », clause 436) et qui ne sont planifiées nulle part
//  ailleurs ce jour-là sont LIBRES. Pour chacune, les postes ouverts du MÊME
//  jour où la porte la laisse passer (`kandidatenBefund`, la même liste et
//  les mêmes refus que l'écran), dans l'ordre du classement. Rien n'est
//  écrit : l'écran pose par sa porte, après le oui.
// ============================================================
const effektiv = (z) => clean(z && z.abgerechnet) || clean(z && z.gemeldet);

/**
 *  @returns `{ gemessen, personen:[{ name, von:{bi,d,baustelle}, vorschlaege:[posten…] }] }`
 *           ou `{ gemessen:false, grund }`.
 */
export function freiGeworden({ week = null, ctxFuer = null, gewichte = null, max = 3, jeNachRegler = false } = {}) {
  if (!week || !Array.isArray(week.blocks)) return { gemessen: false, grund: "plan_ungelesen" };
  if (typeof ctxFuer !== "function") return { gemessen: false, grund: "kontext_ungelesen" };
  // S077-6 (BUGS-947) — SANS LUNDI, LE CONTEXTE ETAIT INTERROGE SUR UNE DATE
  // INVALIDE. `offenePosten` pose `datum: null` quand la semaine n'a pas de
  // lundi ; `new Date("nullT12:00:00")` est une Invalid Date, et `ctxFuer` la
  // recevait sans un mot — donc des propositions calculées sur un jour qui
  // n'existe pas. On REFUSE, avec un motif nommé : rien n'est mesuré ici,
  // et cela se dit, au lieu de rendre une liste qui se lirait « personne ».
  if (!clean(week.monday)) return { gemessen: false, grund: "montag_fehlt" };
  const personen = [];
  for (let d = 0; d < 7; d++) {
    const storniert = [];
    const eingeplant = new Set();
    week.blocks.forEach((b, bi) => {
      const D = (b && b.days && b.days[d]) || {};
      const namen = ((b && b.pers) || []).map((p) => effektiv(p && p.perDay && p.perDay[d])).filter(Boolean);
      if (istStorniert(D.status)) { for (const n of namen) storniert.push({ name: n, bi, baustelle: clean((b.titles && b.titles[d]) || "") }); }
      else for (const n of namen) eingeplant.add(n.toLowerCase());
    });
    if (!storniert.length) continue;
    const posten = offenePosten(week, { tage: [d] }).filter((p) => !p.virtuell);   // L-REFUS-7 · F-BA02-01b : un poste virtuel n'a pas de ligne où l'hôte poserait le nom
    const befunde = new Map();
    const befundFuer = (p) => {
      const k = `${p.funktion}|${p.adresse || ""}`;
      if (!befunde.has(k)) {
        const ctx = ctxFuer(new Date(`${p.datum}T12:00:00`));
        befunde.set(k, kandidatenBefund(week, d, ctx, { funktion: p.funktion, adresse: p.adresse, gewichte }));
      }
      return befunde.get(k);
    };
    const gesehen = new Set();
    for (const s of storniert) {
      const key = s.name.toLowerCase();
      if (eingeplant.has(key) || gesehen.has(key)) continue;
      gesehen.add(key);
      const vorschlaege = [];
      for (const p of posten) {
        const bf = befundFuer(p);
        // ------------------------------------------------------------
        //  S077-7 (BUGS-947) — UNE DIFFERENCE DE CASSE FAISAIT PASSER UN HOMME
        //  QUE LE TITRE AVAIT FAIT RECULER.
        //
        //  Le candidat était reconnu en minuscules (`clean(n).toLowerCase()
        //  === key`), mais le passage derrière faute de Nachweis était, lui,
        //  testé sur le nom BRUT de la cellule du plan (`hinten.has(s.name)`).
        //  Or `nachgereiht.namen` vient des Stammdaten, pas de la cellule :
        //  « hans meier » dans le plan contre « Hans Meier » en base, et le
        //  refus ne portait plus. Un homme sans Schein valide était proposé.
        //
        //  Les deux cotés se comparent désormais sur la MÊME forme.
        // ------------------------------------------------------------
        const hinten = new Set((((bf.nachgereiht && bf.nachgereiht.namen) || []))
          .map((n) => clean(n).toLowerCase()).filter(Boolean));
        const ok = (bf.kandidaten || []).some((n) => clean(n).toLowerCase() === key) && (jeNachRegler || !hinten.has(key));   // jeNachRegler (clé AN) : la règle du Chef, proposé sauf gesperrt par l'app
        if (ok) vorschlaege.push(p);
        if (vorschlaege.length >= max) break;
      }
      personen.push({ name: s.name, von: { bi: s.bi, d, baustelle: s.baustelle }, vorschlaege, offeneAmTag: posten.length });   // A1 23.12 : 0 = aucun poste ouvert ce jour ; > 0 = la porte a refusé
    }
  }
  return { gemessen: true, personen };
}
