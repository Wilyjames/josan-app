// ============================================================
//  PROJEKTIERUNG · LES POSTES DU SICHERUNGSPLAN, ET QUI LES TIENDRAIT (calcul pur)
//
//  Concept d'optimisation, Baustein 4 (« Go » du propriétaire, 17.11.2026) :
//  quand il manque du monde sur une Schicht, le module ne se contente plus
//  de le dire. Il sait, par le Sicherungsplan, QUELLES fonctions manquent :
//    ① il pose ces postes OUVERTS dans le Kasten (une fonction, aucun nom),
//       dans la forme que la maison connaît (`offenePosten`, « 1-Klick
//       einplanen », la liste « Zu tun » du Planungsassistent) ;
//    ② il montre qui la maison proposerait pour chacun : le brouillon de
//       `lib/planung/wochenVorschlag.js`, donc la porte de planification, les
//       titres, le repos et les heures de la semaine — la même liste, le
//       même ordre et les mêmes refus que le Wochenplan ; le module n'en
//       garde que les personnes dont le titre est au registre et valable.
//
//  CE QUE CE FICHIER NE FAIT PAS : poser un nom. Une personne n'entre au
//  plan que par la porte du Wochenplan (`setP` : mois clos, porte, ArbZG,
//  trace, cloche). Le module prépare les postes et dit la proposition ; le
//  planificateur confirme là où la maison écrit.
//
//  Banc : __tests__/besetzungVorschlag.test.js
// ============================================================
import { funktionsLabel } from "../../lib/funktionen.js";
import { dayDate } from "../../lib/dates.js";
import { leereZeile } from "../einsatzsteuerung/logic.js";
import { sipo425An } from "../verwaltung/sipo425.js";
import { OFFEN_GRUND, wochenVorschlag, offenText, vorschlagGruende } from "../../lib/planung/wochenVorschlag.js";
import { ROLLE, ROLLEN_CODES, ROLLEN_FOLGE, personalDerSchicht } from "./besetzung.js";

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);

/** `weekTag|bi|tag` (wochenplan.js `schichtSchluessel`) → ses trois parts, ou null. */
export function schichtOrtAus(schluessel) {
  const t = String(schluessel || "").split("|");
  if (t.length !== 3) return null;
  const bi = Number(t[1]); const tag = Number(t[2]);
  if (!t[0] || !Number.isInteger(bi) || bi < 0 || !Number.isInteger(tag) || tag < 0 || tag > 6) return null;
  return { weekTag: t[0], bi, tag };
}

/** La fonction du Wochenplan sous laquelle un rôle se pose. Le Handschalter se tient par un
 *  100 SI quand l'interrupteur de la maison « Sipo ⇒ 425 » est allumé (besetzung.js). */
function codesFuer(rolle, sipoAls425) {
  const codes = ROLLEN_CODES[rolle] || [];
  return rolle === ROLLE.HFE && sipoAls425 ? ["100", ...codes] : [...codes];
}

/**
 * Ce qui manque à une Schicht, en postes : par rôle, combien de postes ouverts existent déjà
 * dans le Kasten et combien restent à poser.
 * @param {object} schicht  une ligne de `besetzungAbgleich().schichten` (`rollen` avec `fehlt`)
 * @param {object} block    le Kasten (`week.blocks[bi]`)
 * @param {number} tag      0 = lundi
 * @param {{sipoAls425?:boolean}} [optionen]
 * @returns {Array<{rolle:string, code:string, funktion:string, fehlt:number, offen:number, anlegen:number}>}
 */
export function fehlendePositionen(schicht, block, tag, optionen = {}) {
  const sipoAls425 = optionen.sipoAls425 ?? sipo425An();
  const rollen = new Map(((schicht && schicht.rollen) || []).map((r) => [r.rolle, r]));
  // Les postes déjà ouverts (une fonction, aucun nom), par code de fonction.
  const offen = new Map();
  for (const o of personalDerSchicht(block, tag).offenePositionen) if (o.code) offen.set(o.code, (offen.get(o.code) || 0) + 1);
  const aus = [];
  for (const rolle of ROLLEN_FOLGE) {
    const r = rollen.get(rolle);
    if (!r || !istZahl(r.fehlt) || r.fehlt <= 0) continue;
    const codes = codesFuer(rolle, sipoAls425);
    let da = 0;
    for (const c of codes) {
      const n = Math.min(offen.get(c) || 0, r.fehlt - da);
      if (n > 0) { offen.set(c, offen.get(c) - n); da += n; }
    }
    aus.push({ rolle, code: codes[0], funktion: funktionsLabel(codes[0]), fehlt: r.fehlt, offen: da, anlegen: r.fehlt - da });
  }
  return aus;
}

/** Le mutateur de `updateWeek` : une ligne neuve par poste à poser, la fonction ce jour-là, aucun nom. */
export function positionenMutator(bi, tag, positionen) {
  return (week) => {
    const b = week && Array.isArray(week.blocks) ? week.blocks[bi] : null;
    if (!b) return;
    if (!Array.isArray(b.pers)) b.pers = [];
    for (const p of positionen || []) {
      for (let i = 0; i < (p.anlegen || 0); i += 1) {
        const zeile = leereZeile();
        zeile.perDay[tag].funktion = p.funktion;
        b.pers.push(zeile);
      }
    }
  };
}

/**
 * Le geste « Positionen im Wochenplan anlegen », décidé : un refus (code de `kontrolleSatz`)
 * ou l'écriture à passer à `updateWeek`.
 * @returns {{fehler:string}|{weekTag:string, bi:number, tag:number, mutator:Function, anzahl:number, positionen:Array}}
 */
export function positionenAnlegen({ schicht, weeks = [], heute = null, darf = false, sipoAls425 = undefined } = {}) {
  if (!darf) return { fehler: "anlegen_kein_recht" };
  const ort = schichtOrtAus(schicht && schicht.schluessel);
  const week = ort ? (weeks || []).find((w) => w && w.tag === ort.weekTag) : null;
  const block = week && Array.isArray(week.blocks) ? week.blocks[ort.bi] : null;
  if (!block) return { fehler: "positionen_schicht_fehlt" };
  if (heute && schicht.datum && schicht.datum < heute) return { fehler: "anlegen_vergangen" };
  const positionen = fehlendePositionen(schicht, block, ort.tag, { sipoAls425 });
  const anzahl = positionen.reduce((s, p) => s + p.anlegen, 0);
  if (!anzahl) return { fehler: "positionen_keine_offen" };
  return { ...ort, mutator: positionenMutator(ort.bi, ort.tag, positionen), anzahl, positionen };
}

/**
 * Qui la maison proposerait pour les postes de cette Schicht — ceux déjà ouverts et ceux que le
 * plan demande encore. Le brouillon se pose sur une COPIE de la semaine : rien n'est écrit.
 * @param {object} p
 * @param {object} p.schicht
 * @param {Array}  p.weeks
 * @param {Function|null} p.ctxFuer  `(Date) => ctx`, le contexte du Planungsassistent ; null = non lu
 * @param {Function} [p.t]           la traduction des phrases de la maison
 * @returns {{gemessen:false, grund:string}|{gemessen:true, zeilen:Array<{funktion:string, vorschlag:string|null,
 *   gruende:string[], weitere:string[], offen:string}>, zahl:{offen:number, vorgeschlagen:number, leer:number}}}
 */
export function besetzungVorschlag({ schicht, weeks = [], ctxFuer = null, sipoAls425 = undefined, t = (x) => x } = {}) {
  const ort = schichtOrtAus(schicht && schicht.schluessel);
  const week = ort ? (weeks || []).find((w) => w && w.tag === ort.weekTag) : null;
  const block = week && Array.isArray(week.blocks) ? week.blocks[ort.bi] : null;
  if (!block) return { gemessen: false, grund: "plan_ungelesen" };
  if (typeof ctxFuer !== "function" || !week.monday || !ctxFuer(dayDate(week.monday, ort.tag))) return { gemessen: false, grund: "kontext_ungelesen" };
  const positionen = fehlendePositionen(schicht, block, ort.tag, { sipoAls425 });
  // La semaine telle qu'elle serait après le geste : les postes ouverts en plus, sur une copie.
  const probe = { ...week, blocks: week.blocks.map((b, i) => (i === ort.bi && b ? { ...b, pers: (b.pers || []).map((z) => ({ ...z, perDay: (z.perDay || []).map((c) => ({ ...c })) })) } : b)) };
  positionenMutator(ort.bi, ort.tag, positionen)(probe);
  // Un poste de Sicherung ne se propose qu'à quelqu'un dont le titre est au registre et valable. La
  // maison, elle, propose aussi quand AUCUN candidat libre ne porte le titre (« un fichier muet ne
  // déclasse personne ») — ici ce serait proposer un écart que l'Abgleich signalerait aussitôt.
  // Un tel poste reste donc vide, ET il est retiré du brouillon avant de le rejouer : sinon la personne
  // sans titre y resterait « prise » et manquerait au poste suivant, où elle est peut-être qualifiée.
  const qualifiziert = (z) => [z.vorschlag ? { name: z.vorschlag, fakten: z.fakten } : null, ...(z.alternativen || [])].filter((k) => k && k.fakten && k.fakten.schein === "ja");
  const ohneTitel = new Map();   // pi → la ligne du poste resté sans titulaire
  let r = null;
  for (let runde = 0; runde <= probe.blocks[ort.bi].pers.length; runde += 1) {
    r = wochenVorschlag({ week: probe, ctxFuer, tage: [ort.tag], kaesten: [ort.bi] });
    if (!r.gemessen) return { gemessen: false, grund: r.grund || "kontext_ungelesen" };
    // UN poste par tour, le premier : ceux d'après ont pu perdre leur titulaire à cause de lui.
    const z = r.zeilen.find((x) => !x.virtuell && x.vorschlag && !qualifiziert(x).length);
    if (!z) break;
    ohneTitel.set(z.pi, z);
    probe.blocks[ort.bi].pers[z.pi].perDay[ort.tag].funktion = "";
  }
  const zeilen = [...r.zeilen.filter((z) => !z.virtuell), ...ohneTitel.values()].sort((a, b) => a.pi - b.pi).map((z) => {
    const reihe = ohneTitel.has(z.pi) ? [] : qualifiziert(z);
    const erste = reihe[0] || null;
    return {
      funktion: z.funktion, vorschlag: erste ? erste.name : null,
      gruende: erste ? vorschlagGruende(erste.fakten, t).map((g) => g.text) : [],
      weitere: reihe.slice(1).map((k) => k.name),
      offen: erste ? "" : offenText(ohneTitel.has(z.pi) ? { offenGrund: OFFEN_GRUND.KEIN_NACHWEIS } : z, t),
    };
  });
  const vorgeschlagen = zeilen.filter((z) => z.vorschlag).length;
  return { gemessen: true, zeilen, zahl: { offen: zeilen.length, vorgeschlagen, leer: zeilen.length - vorgeschlagen } };
}
