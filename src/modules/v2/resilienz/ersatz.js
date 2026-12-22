// ============================================================
//  V2 · L5 RÉSILIENCE (T-C) · ersatz.js — LA MEILLEURE AFFECTATION COMMUNE D'UN GROUPE D'ENGAGEMENTS SIMULTANÉS,
//  AVEC OU SANS CERTAINES RESSOURCES. C'est la brique du « remplaçant indépendant » (8.3 : retirer le titulaire puis
//  chercher une AUTRE affectation complète, ressources secondaires comprises) et de l'épreuve de résistance (9.4).
//
//  INTERFACE LOCALE (CONTRAT §4) : l'affectation détaillée des personnes appartient à R-B (v2/personal) et celle des
//  ressources à R-C (v2/ressourcen). Lot F2 (18.12.2026) : le PARCOURS est désormais le solveur commun ziel/loeser.js
//  (le même que personal/motor.js et ziel/suche.js) ; ce fichier n'en garde que son juge, sa règle de conflit
//  (retour/contrôle, R08) et son critère (8.2). Même entrée Welt, même sortie, mêmes nœuds (banc ziel/loeser-1218).
//
//  Règles tenues :
//   · une ressource × un instant = un seul engagement (kern zuteilungKonflikte), retour/contrôle compris (R08) ;
//   · équipe INDIVISIBLE (règle 2) : un engagement n'est couvert que si TOUS ses postes le sont ; un engagement partiel
//     ne consomme rien ;
//   · retour sur un choix temporaire (7.6) : recherche exhaustive bornée, l'ordre des entrées ne change pas le résultat ;
//   · ordre (8.2) : engagements protégés d'abord, puis le volume du reste, puis le coût CONNU ; un coût « nicht gemessen »
//     n'est jamais compté comme 0, il est listé à part ;
//   · borne de calcul : au-delà de `maxKnoten`, « abgebrochen » (7.5 recherche interrompue, jamais une fausse impossibilité).
//  PUR : kern + modell + ziel/loeser.js.
// ============================================================
import { zuteilungKonflikte } from "../kern/index.js";
import { liste, passt, verfuegbarFuer, stoertSich, unbrauchbar, preisVon, engagementsVon } from "./modell.js";
import { durchsuchen } from "../ziel/loeser.js";
import { ersatzEchtAn, istEchteWelt, zuteilungEcht } from "./ersatzEcht.js";   // ERSATZ-ECHT (C2-SIM-KERN, fix:ersatz_echte_personen_1222, AUS : la forme des bancs seule)
import { fragilitaetDoppelAn } from "./doppelSchalter.js";   // FRAGILITAET-DOPPEL (c3, fix:fragilitaet_doppel_1219, AUS : la règle d'hier)

const txt = (v) => (v == null ? "" : String(v)).trim();
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Les postes individuels des engagements choisis : une ligne « 2 SI » donne deux postes. */
export function postenVon(welt, engagementIds) {
  const e = engagementsVon(welt && welt.bedarfe);
  const out = [];
  for (const id of engagementIds) {
    for (const [bi, b] of liste(e.get(id)).entries()) {
      for (const [pi, p] of liste(b.posten).entries()) {
        for (let k = 0; k < (Number.isInteger(p.anzahl) ? p.anzahl : 0); k += 1) {
          out.push({ key: `${id}#${bi}.${pi}.${k}`, engagementId: id, segment: b.segment, funktion: txt(p.funktion), team: p.team || null });
        }
      }
    }
  }
  return out;
}

/**
 * @param welt  { bedarfe, ressourcen, quellen }
 * @param o.engagements  ids à couvrir ensemble (défaut : tous)
 * @param o.geschuetzt   ids protégés (priorité 1)
 * @param o.ohne         ressources retirées (et, par haengtAn, tout ce qui en dépend)
 * @param o.fest         Zuteilungen déjà prises ailleurs (non modifiables) : elles occupent leurs ressources
 * @returns { zuteilungen, gedeckt[], offen[{engagementId, fehlend[]}], kosten{bekannt, posten[], nichtGemessen[]},
 *            unbestaetigt[], abgebrochen, knoten, ausgeschlossen: Map-like [{id, warum}] }
 */
export function besteZuteilung(welt = {}, { engagements = null, geschuetzt = [], ohne = [], fest = [], maxKnoten = 200000, halten = [], verloren = [] } = {}) {
  if (ersatzEchtAn() && istEchteWelt(welt)) return zuteilungEcht(welt, { engagements, geschuetzt, ohne, fest, maxKnoten, halten, verloren });   // ERSATZ-ECHT
  const alleE = [...engagementsVon(welt.bedarfe).keys()];
  const ids = (engagements ? liste(engagements) : alleE).filter((x) => alleE.includes(x));
  const schutz = new Set(liste(geschuetzt));
  const weg = unbrauchbar(welt.ressourcen, ohne);
  const res = liste(welt.ressourcen).filter((r) => r && !weg.has(r.id));
  const byId = new Map(res.map((r) => [r.id, r]));
  const posten = postenVon(welt, ids);

  const kandidaten = new Map(posten.map((p) => [p.key, res.filter((r) => passt(r, p.funktion, p.engagementId) && verfuegbarFuer(r, p.segment))
    .filter((r) => !liste(fest).some((z) => z.ressourceId === r.id && stoertSich(r, z.segment, p.segment)))
    .sort((a, b) => cmp(a.id, b.id))]));
  // les postes les plus rares d'abord (7.2 point 6), puis un ordre stable indépendant de l'entrée
  const reihe = [...posten].sort((a, b) => kandidaten.get(a.key).length - kandidaten.get(b.key).length || cmp(a.key, b.key));

  const wahl = new Map();            // postenKey → ressourceId
  const belegt = new Map();          // ressourceId → [segments]
  let best = null;

  const bewerten = () => {
    const gedeckt = ids.filter((e) => posten.filter((p) => p.engagementId === e).every((p) => wahl.has(p.key)));
    const nGesch = gedeckt.filter((e) => schutz.has(e)).length;
    let bekannt = 0, nichtGemessen = 0, unbest = 0;
    const genutzt = new Set();
    for (const p of posten) if (gedeckt.includes(p.engagementId) && wahl.has(p.key)) genutzt.add(wahl.get(p.key));
    for (const rid of genutzt) {
      const pr = preisVon(byId.get(rid));
      if (pr.art === "betrag") bekannt += pr.betrag; else if (pr.art === "nicht_gemessen") nichtGemessen += 1;
      if (byId.get(rid).eigenschaften && byId.get(rid).eigenschaften.bestaetigt === false) unbest += 1;
    }
    const sig = [...genutzt].sort().join(",");
    return { gedeckt, score: [-nGesch, -gedeckt.length, nichtGemessen, bekannt, unbest], sig, map: new Map(wahl) };
  };
  const besser = (a, b) => {
    if (!b) return true;
    for (let i = 0; i < a.score.length; i += 1) if (a.score[i] !== b.score[i]) return a.score[i] < b.score[i];
    return a.sig < b.sig;                                   // égalité : départage stable et explicable (R02)
  };

  const vorher = [];                                         // pile : les segments de la ressource avant le choix
  const { knoten, abgebrochen } = durchsuchen({
    tiefe: reihe.length,
    kandidaten: (i) => kandidaten.get(reihe[i].key),
    frei: (i, r) => !(belegt.get(r.id) || []).some((s) => stoertSich(r, s, reihe[i].segment)),
    setzen: (i, r) => { const segs = belegt.get(r.id) || []; vorher.push(segs); wahl.set(reihe[i].key, r.id); belegt.set(r.id, [...segs, reihe[i].segment]); },
    loesen: (i, r) => { wahl.delete(reihe[i].key); belegt.set(r.id, vorher.pop()); },
    blatt: () => { const s = bewerten(); if (besser(s, best)) best = s; },
    leer: { rein: () => {}, raus: () => {} },               // le poste peut rester vide (l'engagement sera alors non couvert)
    grenze: maxKnoten,
  });

  const gedeckt = best ? best.gedeckt : [];
  const zuteilungen = [];
  for (const p of posten) {
    if (!gedeckt.includes(p.engagementId)) continue;
    zuteilungen.push({ ressourceId: best.map.get(p.key), engagementId: p.engagementId, segment: p.segment, rolle: p.funktion });
  }
  //  FRAGILITAET-DOPPEL (c3, 19.12.2026) : clé AN, une double affectation DÉJÀ présente dans `fest` (le plan réel figé) n'est
  //  pas une faute du calcul : seuls les conflits qui touchent une affectation NOUVELLE lèvent. Paires : (nouveau,nouveau) +
  //  (nouveau,fest) + (fest,fest) ; « plus que celles de fest seul » ⇔ au moins un conflit touche le résultat. AUS : 0 toléré.
  const festDoppel = fragilitaetDoppelAn() ? zuteilungKonflikte(liste(fest)).length : 0;   // FRAGILITAET-DOPPEL
  if (zuteilungKonflikte([...zuteilungen, ...liste(fest)]).length > festDoppel) throw new Error("Resilienz: Doppelbelegung im Ergebnis (Programmfehler)");   // FRAGILITAET-DOPPEL : était « .length) throw »
  const offen = ids.filter((e) => !gedeckt.includes(e)).map((e) => ({
    engagementId: e,
    fehlend: zaehle(posten.filter((p) => p.engagementId === e && !(kandidaten.get(p.key) || []).some((r) => !zuteilungen.some((z) => z.ressourceId === r.id && stoertSich(r, z.segment, p.segment))))),
    postenOhneKandidat: posten.filter((p) => p.engagementId === e && !(kandidaten.get(p.key) || []).length).map((p) => p.funktion),
  }));
  const kosten = { bekannt: 0, posten: [], nichtGemessen: [] };
  const unbestaetigt = [];
  for (const rid of [...new Set(zuteilungen.map((z) => z.ressourceId))].sort()) {
    const r = byId.get(rid), pr = preisVon(r);
    if (pr.art === "betrag") { kosten.bekannt += pr.betrag; kosten.posten.push({ ressourceId: rid, betrag: pr.betrag, quelle: pr.quelle }); }
    if (pr.art === "nicht_gemessen") kosten.nichtGemessen.push(rid);
    if (r.eigenschaften && r.eigenschaften.bestaetigt === false) unbestaetigt.push(rid);
  }
  return {
    zuteilungen, gedeckt, offen, kosten, unbestaetigt, abgebrochen, knoten,
    geschuetztOffen: offen.filter((o) => schutz.has(o.engagementId)).map((o) => o.engagementId),
    ausgeschlossen: [...weg.entries()].map(([id, warum]) => ({ id, warum })),
  };
}

function zaehle(posten) {
  const m = new Map();
  for (const p of posten) {
    const k = `${p.funktion}|${p.segment.von}|${p.segment.bis}`;
    if (!m.has(k)) m.set(k, { funktion: p.funktion, segment: p.segment, anzahl: 0 });
    m.get(k).anzahl += 1;
  }
  return [...m.values()];
}
