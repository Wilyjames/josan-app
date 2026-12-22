// ============================================================
//  07.10.2026 · Wortlaut 374, 375 et 378 — DUPLIQUER UN JOUR À 100 %.
//
//  « quand un baustelle est programmer sur plusieurs jour on doit avoir la
//  possibilité de dupliquer completement toutes ls infos du baustellekasten
//  pour le jour suivant.( mitarbeiter , ansprechspartner , nom du baustelle ,
//  A-nummer , materiel  usw) bref la duplication 100% du jour concerné doit
//  etre possible. avant maintenant d adapter ou de modifier le jour dupliqué
//  selon la convenance » (374).
//  « ca doit etre le plus confortable possible on doit avoir tout les outils
//  a notre dispo » (375, réponse 4) ; « Ne pas copier le vécu » (375, réponse
//  3) ; « abgerechnet als » part avec la copie (378).
//
//  CE FICHIER NE SAIT PAS ÉCRIRE. Il prend un Kasten déplié, rend un Kasten
//  déplié et dit ce qu'il a fait. L'écriture reste à la porte du plan (`mut`
//  dans l'écran), la porte des personnes (`kopieDurchDieTuer`) juge ensuite
//  chaque nom copié sur le jour CIBLE.
//
//  CE QUI EST COPIÉ, trois parts que l'écran peut décocher une à une :
//    · « infos » : le nom de la Baustelle du jour, l'Uhrzeit, le Kunde,
//      l'A-Nummer, la Projekt-Nr, la Share-ID, la SAP-Nr, le Treffpunkt,
//      l'Ansprechpartner, le Zusatz, et les marques « Kein Material nötig »
//      et « Ohne Fahrzeug » ;
//    · « team » : chaque ligne de personnel, Funktion, Zweitfunktion,
//      « gemeldet als », « abgerechnet als », leurs identifiants, « mit
//      Auto », la lettre du Leistungsnachweis ;
//    · « material » : chaque ligne de matériel du jour, quantité, unité, Box,
//      destinataire, lieu.
//  CE QUI NE L'EST JAMAIS (le vécu, réponse 3) : le statut, « kritisch », les
//  coches LN, RE, LO, l'état d'un matériel (sortie, scan), les confirmations
//  et les Ist-Zeiten (qui ne vivent pas dans la cellule et ne sont donc pas
//  touchées). L'identité de la case cible (`sid`) reste la sienne.
//
//  LES DEUX MODES quand la cible porte déjà quelque chose :
//    · « ueberschreiben » : la cible devient la copie de la source ;
//    · « ergaenzen » : seuls les champs VIDES de la cible se remplissent,
//      ligne par ligne pour le personnel, nom par nom pour le matériel.
//  La case copiée porte `marken.kopiertVon` (concept §5.7) jusqu'à ce que le
//  planificateur la touche.
// ============================================================
import { clean } from "./format.js";
import { markenVon, markenNormalisieren, tagGeplant, identitaetAn } from "./tagMarken.js";

export const DUP_MODUS = Object.freeze({ UEBERSCHREIBEN: "ueberschreiben", ERGAENZEN: "ergaenzen" });
const INFO_FELDER = ["uhrzeit", "kunde", "anr", "pnr", "shareId", "sap", "tp", "ap"];
const PERSON_FELDER = ["funktion", "zweitfunktion", "gemeldet", "maId", "abgerechnet", "abMaId", "auto", "lnwBuchstabe"];
const VERLEBT_TAG = { status: "", kritisch: "", ln: "", lo: "", re: "" };

const tief = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
const leer = (v) => !clean(v);

/** La case cible porte-t-elle déjà quelque chose qu'une copie écraserait ? */
export function zielBelegt(block, tag) {
  const b = block || {};
  const D = (b.days || [])[tag];
  if (tagGeplant(D)) return true;
  if ((b.pers || []).some((p) => { const x = p && p.perDay && p.perDay[tag];
    return x && (clean(x.funktion) || clean(x.gemeldet) || clean(x.abgerechnet)); })) return true;
  return (b.mat || []).some((m) => m && Number(m.tag) === Number(tag) && clean(m.name));
}

/** Ce que la case porte, en trois chiffres, pour l'aperçu de la feuille. */
export function zielAnsicht(block, tag) {
  const b = block || {};
  const D = (b.days || [])[tag] || {};
  const personen = (b.pers || []).filter((p) => { const x = p && p.perDay && p.perDay[tag];
    return x && (clean(x.gemeldet) || clean(x.abgerechnet)); }).length;
  const material = (b.mat || []).filter((m) => m && Number(m.tag) === Number(tag) && clean(m.name)).length;
  return { uhrzeit: clean(D.uhrzeit), titel: clean((b.titles || [])[tag]), personen, material };
}

/**
 * Dupliquer un jour dans le MÊME Kasten (le cas courant de la feuille).
 * @param {object} block  le Kasten déplié (non muté : une copie est rendue)
 * @param {number} von    le jour source, 0..6
 * @param {number} nach   le jour cible, 0..6
 * @param {{modus?:string, teile?:{infos?:boolean,team?:boolean,material?:boolean}}} opts
 * @returns {{block:object, kopiert:{infos:boolean,personen:number,material:number}, entfernt:object[]} | {refus:{code:string}}}
 */
export function tagDuplizieren(block, von, nach, opts = {}) {
  if (von === nach) return { refus: { code: "gleicher_tag" } };
  return tagUebertragen(block, von, block, nach, opts);
}

/**
 * 07.10.2026 · concept §5.6 et §8.2 — LE MÊME GESTE, D'UN KASTEN À UN AUTRE.
 * Le dimanche dupliqué « vers le lundi » passe dans la semaine suivante :
 * la source et la cible sont alors deux Kästen de deux semaines (la même
 * ligne de Baustelle). Les lignes de personnel se répondent par leur rang ;
 * la cible en reçoit autant qu'il en faut.
 * `kopiertVon` dit d'où vient la case : l'index du jour dans le même Kasten,
 * ou « <tag de semaine>:<index> » quand la source est dans une autre semaine.
 */
export function tagUebertragen(quelle, von, ziel, nach, { modus = DUP_MODUS.UEBERSCHREIBEN, teile = {}, kopiertVon = null } = {}) {
  const t = { infos: teile.infos !== false, team: teile.team !== false, material: teile.material !== false };
  if (!quelle || !Array.isArray(quelle.days) || !ziel || !Array.isArray(ziel.days)) return { refus: { code: "kein_kasten" } };
  if (!Number.isInteger(von) || !Number.isInteger(nach) || von < 0 || nach < 0 || von > 6 || nach > 6)
    return { refus: { code: "tag_ungueltig" } };
  const Q = quelle.days[von];
  if (!tagGeplant(Q)) return { refus: { code: "quelle_leer" } };
  const qPers = (quelle.pers || []).map((p) => (p && Array.isArray(p.perDay) ? p.perDay[von] || {} : {}));
  const qMat = (quelle.mat || []).filter((m) => m && Number(m.tag) === Number(von) && clean(m.name)).map(tief);
  const qTitel = clean((quelle.titles || [])[von]) || clean((quelle.titles || []).find(Boolean));
  const b = tief(ziel);
  if (!Array.isArray(b.titles)) b.titles = Array(7).fill("");
  const ueber = modus !== DUP_MODUS.ERGAENZEN;
  const Z = b.days[nach] || (b.days[nach] = {});
  const zielWar = zielBelegt(ziel, nach);
  const kopiert = { infos: false, personen: 0, material: 0 };
  // FAUTE-A2-plan-06 (audit 13.11) : la personne que l'écrasement RETIRE de la case
  // cible est rendue (`entfernt`, même forme que `aenderungUebertragen`) pour que
  // l'écran la prévienne (`meldeEntfernt`), comme tout autre retrait du plan.
  const entfernt = [];
  const personVon = (z) => clean(z && z.abgerechnet) || clean(z && z.gemeldet);
  const idVon = (z) => clean(z && z.abgerechnet) ? clean(z && z.abMaId) : clean(z && z.maId);
  const gleichePerson = (a, c) => { const ia = idVon(a), ic = idVon(c);
    return ia && ic ? ia === ic : personVon(a).toLowerCase() === personVon(c).toLowerCase(); };
  const merkeEntfernt = (pi, z) => { if (!personVon(z)) return;
    entfernt.push({ pi, gemeldet: clean(z.gemeldet), abgerechnet: clean(z.abgerechnet),
      maId: clean(z.maId), abMaId: clean(z.abMaId) }); };

  if (t.infos) {
    if (ueber || leer(b.titles[nach])) b.titles[nach] = qTitel;
    for (const f of INFO_FELDER) if (ueber || leer(Z[f])) Z[f] = Q[f] || "";
    if (Q.z && (ueber || !Z.z)) Z.z = tief(Q.z);
    else if (ueber && !Q.z) delete Z.z;
    kopiert.infos = true;
  }
  // S086-1 — UNE COPIE DE MATERIEL SEUL EFFACAIT LE VECU DU JOUR CIBLE.
  // `VERLEBT_TAG` remet a vide le statut, le « kritisch », le LN, le LO et le
  // RE : c'est juste quand le jour cible devient un AUTRE jour planifie, donc
  // quand les infos ou l'equipe sont copiees. En mode « ecraser » avec la
  // seule part MATERIEL cochee, le jour cible gardait son plan et perdait son
  // vecu — un LN et un statut effaces par une copie de deux casques.
  if (ueber && (t.infos || t.team)) Object.assign(Z, VERLEBT_TAG);

  // Les marques : le jour est planifié ; les deux réponses d'information
  // suivent la part « infos » ; la case dit d'où elle vient.
  // S086-1, suite : « planifie » et « copie de » ne se posent que si une part
  // a vraiment ete choisie. Aucune part cochee ne copie rien, et ne doit donc
  // rien affirmer sur le jour cible.
  const etwasGewaehlt = t.infos || t.team || t.material;
  const mq = markenVon(Q);
  const mz = { ...markenVon(Z),
    ...(etwasGewaehlt ? { geplant: true, kopiertVon: kopiertVon == null ? von : kopiertVon } : {}) };
  if (t.infos) for (const k of ["ohneMaterial", "ohneFahrzeug"]) {
    if (ueber) { if (mq[k]) mz[k] = true; else delete mz[k]; }
    else if (mq[k] && !mz[k]) mz[k] = true;
  }
  // V2 §5.4 : la case remplacée en entier (ou qui était vide) est la copie de la source ; une case seulement complétée
  // reste elle-même. AUS : rien n'est posé.
  if ((t.infos || t.team) && (ueber || !zielWar)) { if (identitaetAn() && Q.sid) mz.ursprung = String(Q.sid); else delete mz.ursprung; }
  const n = markenNormalisieren(mz);
  if (n) Z.marken = n; else delete Z.marken;

  if (t.team) {
    if (!Array.isArray(b.pers)) b.pers = [];
    const leerZeile = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
    const zeilen = Math.max(b.pers.length, qPers.length);
    for (let i = 0; i < zeilen; i++) {
      const q = qPers[i] || {};
      const qHat = clean(q.funktion) || clean(q.gemeldet) || clean(q.abgerechnet);
      // Jamais de trou dans le tableau : une ligne manquante AVANT une ligne
      // remplie devient une ligne vide (mesuré le 07.10 : un trou faisait
      // tomber le gardien de l'Unterkunft, qui lit chaque ligne).
      if (!b.pers[i]) { if (!qHat) continue; while (b.pers.length <= i) b.pers.push(leerZeile()); }
      if (!b.pers[i]) b.pers[i] = leerZeile();
      const p = b.pers[i];
      if (!Array.isArray(p.perDay)) p.perDay = leerZeile().perDay;
      const z = p.perDay[nach] || (p.perDay[nach] = {});
      const zHat = clean(z.funktion) || clean(z.gemeldet) || clean(z.abgerechnet);
      if (!qHat) {
        // La source n'a personne sur cette ligne : en écrasant, la cible
        // devient la même ligne vide (les quatre champs de base, sans
        // identifiant ni surcharge que personne n'a posés).
        if (ueber && zHat) {
          merkeEntfernt(i, z);
          for (const f of PERSON_FELDER) delete z[f];
          Object.assign(z, { funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
        }
        continue;
      }
      if (!ueber && zHat) continue;
      if (personVon(z) && !gleichePerson(z, q)) merkeEntfernt(i, z);
      for (const f of PERSON_FELDER) { if (q[f] !== undefined) z[f] = q[f]; else delete z[f]; }
      kopiert.personen += (clean(q.gemeldet) || clean(q.abgerechnet)) ? 1 : 0;
    }
  }

  if (t.material) {
    if (!Array.isArray(b.mat)) b.mat = [];
    // FAUTE-A2-plan-10 : écraser ne retire que le matériel PRÉVU du jour ; une
    // ligne déjà sortie ou scannée (status non vide) est du vécu, elle reste,
    // et la source ne la double pas.
    if (ueber) b.mat = b.mat.filter((m) => !(m && Number(m.tag) === Number(nach) && !clean(m.status)));
    // Après ce filtre, en écrasant, `da` ne garde que les noms vécus.
    const da = new Set(b.mat.filter((m) => m && Number(m.tag) === Number(nach)).map((m) => clean(m.name).toLowerCase()));
    for (const m of qMat) {
      if (da.has(clean(m.name).toLowerCase())) continue;
      // L'état d'un matériel (sorti, scanné) est du vécu : il ne suit pas.
      b.mat.push({ ...m, tag: nach, status: "" });
      kopiert.material++;
    }
  }
  return { block: b, kopiert, entfernt };
}

/**
 * Concept §8.2 — LA MÊME LIGNE DANS UNE AUTRE SEMAINE : le Kasten qui porte
 * la même `zeile` (et la même Spur), sinon le même nom de Baustelle et la
 * même Spur. Rend l'index, ou -1.
 */
export function zeileInWoche(week, quelle) {
  const blocks = (week && week.blocks) || [];
  const zl = clean(quelle && quelle.zeile), sp = clean(quelle && quelle.spur);
  if (zl) {
    const i = blocks.findIndex((b) => b && clean(b.zeile) === zl && clean(b.spur) === sp);
    if (i >= 0) return i;
  }
  const name = clean(((quelle && quelle.titles) || []).find(Boolean)).toLowerCase();
  if (!name) return -1;
  return blocks.findIndex((b) => b && clean((b.titles || []).find(Boolean)).toLowerCase() === name && clean(b.spur) === sp);
}

/** Le Kasten neuf qui continue une ligne dans une autre semaine : même ligne,
 *  même Spur, même Sollbesetzung, même adresse ; aucun jour encore planifié. */
export function kastenFortsetzen(quelle, leer) {
  const b = leer;
  if (clean(quelle && quelle.zeile)) b.zeile = quelle.zeile;
  if (clean(quelle && quelle.spur)) b.spur = quelle.spur;
  if (Array.isArray(quelle && quelle.soll)) b.soll = tief(quelle.soll);
  b.addr = (quelle && quelle.addr) || "";
  return b;
}

/** Les jours cibles d'un choix rapide de la feuille, à partir du jour source.
 *  `bis` : "folgetag" | "freitag" | "sonntag" | "werktage". Les jours d'une
 *  même semaine seulement : le passage à la semaine suivante suit la ligne
 *  d'une semaine à l'autre (concept §8.2, lot F). */
export function zielTage(von, bis) {
  const v = Number(von);
  if (!Number.isInteger(v) || v < 0 || v > 6) return [];
  const bisTag = bis === "folgetag" ? Math.min(v + 1, 6) : bis === "freitag" ? 4 : 6;
  const out = [];
  for (let d = v + 1; d <= bisTag; d++) if (bis !== "werktage" || d <= 4) out.push(d);
  return out;
}
