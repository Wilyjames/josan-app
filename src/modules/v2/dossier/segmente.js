// ============================================================
//  V2 · DOSSIER (T-A, 16.12.2026) · segmente.js — LES SEGMENTS DE TEMPS COMMUNS AUX ALERTES (concept 6.3, 6.7 ; R10, R44, R45 ;
//  essai 4 du ch. 3.3).
//  Pourquoi un nouveau calcul : l'existant dédoublonne déjà, mais PAR SCHICHT ENTIÈRE et PAR CAUSE
//  (zwillingRegler/stundenKette.js:300-306 « une heure bloquée deux fois ne compte qu'une fois » via e.id ;
//  leitstand/stundenEinmal.js:55 et :75 ; leitstand/ausnahmen.js:103-109 qui plafonne à la semaine). Il ne sait pas
//  qu'un logement 22–2 Std. et un matériel 0–6 Std. se recouvrent de 2 Std. sur un même poste. Ici, au poste et à la minute.
//  · Unité : un poste daté { id, engagementId, team, segment, teilbar }. Un signal { id, ursache, dienst, postenId | team,
//    segment, vorfall? } menace l'intervalle `segment` de ce poste (ou de toute l'équipe nommée).
//  · Par poste : découpe aux débuts et fins des blocages ; chaque morceau porte la liste de ses causes actives et compte
//    UNE fois. Exposition = union des morceaux (jamais la somme des alertes). Deux personnes = deux contributions.
//  · Impact DIRECT et impact ÉTENDU séparés : une équipe indivisible (teilbar ≠ true) propage le blocage d'un membre aux
//    autres postes de l'équipe pendant la période d'indisponibilité.
//  · Par service (dienst) et par cause : union des segments liés à ses propres causes (« 8 Std. pour chacun des métiers »).
//  · Un signal sans poste certain reste « offen » : compté et estimé à part, jamais ajouté à l'exposition.
//  · Gain : on rejoue sans les causes levées. Poste fractionnable : minutes rendues ; indivisible : tout ou rien ;
//    équipe : prête seulement si tous ses postes le sont.
//  PUR : importe seulement le kern (R-A).
// ============================================================
import { istSegment, schnitt, vereinigung, ohne, minutenEinmal, dauer, stundenText } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const istTeilbar = (p) => p.teilbar === true;
const teamVon = (p) => (istTeilbar(p) ? null : txt(p.team) || null);

/** Ne garde qu'un signal par id (une retransmission technique du même signal reste unique). */
function signaleEinmal(signale) {
  const m = new Map();
  for (const s of Array.isArray(signale) ? signale : []) if (s && txt(s.id) && istSegment(s.segment) && !m.has(txt(s.id))) m.set(txt(s.id), s);
  return [...m.values()];
}

/** Découpe les intervalles d'un poste aux bornes des signaux : [{ segment, ursachen: [..], signale: [..] }]. */
export function stuecke(postenSegment, treffer) {
  const teile = treffer.map((t) => ({ seg: schnitt(t.signal.segment, postenSegment), s: t.signal })).filter((x) => x.seg);
  const grenzen = [...new Set(teile.flatMap((x) => [x.seg.von, x.seg.bis]))].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i + 1 < grenzen.length; i += 1) {
    const von = grenzen[i], bis = grenzen[i + 1];
    const aktiv = teile.filter((x) => x.seg.von <= von && bis <= x.seg.bis);
    if (!aktiv.length) continue;
    out.push({ segment: { von, bis }, ursachen: [...new Set(aktiv.map((x) => txt(x.s.ursache)))].sort(), signale: aktiv.map((x) => txt(x.s.id)).sort() });
  }
  return out;
}

function zielPosten(signal, posten) {
  if (txt(signal.postenId)) return posten.filter((p) => txt(p.id) === txt(signal.postenId));
  if (txt(signal.team)) return posten.filter((p) => txt(p.team) === txt(signal.team));
  return [];
}

/**
 * L'exposition commune.
 * @returns {
 *   jePosten: { [postenId]: { direkt: Segment[], stuecke, erweitert: Segment[], ursachen: [] } },
 *   direktMinuten, erweitertMinuten (direct + extension d'équipe),
 *   jeUrsache: { [ursache]: minutes }, jeDienst: { [dienst]: minutes },
 *   ursachen: [], offen: { anzahl, signale: [id], minutenGeschaetzt }
 * }
 */
export function exposition(posten = [], signale = [], { ohneUrsachen = [], ohneSignale = [] } = {}) {
  const P = (Array.isArray(posten) ? posten : []).filter((p) => p && txt(p.id) && istSegment(p.segment));
  const weg = new Set((ohneUrsachen || []).map(txt)), wegS = new Set((ohneSignale || []).map(txt));
  const S = signaleEinmal(signale).filter((s) => !weg.has(txt(s.ursache)) && !wegS.has(txt(s.id)));
  const jePosten = {}, offenSig = [];
  for (const p of P) jePosten[p.id] = { treffer: [] };
  for (const s of S) {
    const z = zielPosten(s, P);
    if (!z.length) { offenSig.push(s); continue; }
    for (const p of z) jePosten[p.id].treffer.push({ signal: s });
  }
  const jeUrsache = {}, jeDienst = {};
  for (const p of P) {
    const e = jePosten[p.id];
    e.stuecke = stuecke(p.segment, e.treffer);
    e.direkt = vereinigung(e.stuecke.map((x) => x.segment));
    e.ursachen = [...new Set(e.stuecke.flatMap((x) => x.ursachen))].sort();
    const nach = (key) => {
      const m = {};
      for (const t of e.treffer) { const k = txt(key(t.signal)); const seg = schnitt(t.signal.segment, p.segment); if (seg) (m[k] = m[k] || []).push(seg); }
      return m;
    };
    for (const [k, l] of Object.entries(nach((s) => s.ursache))) jeUrsache[k] = (jeUrsache[k] || 0) + minutenEinmal(l);
    for (const [k, l] of Object.entries(nach((s) => s.dienst || s.ursache))) jeDienst[k] = (jeDienst[k] || 0) + minutenEinmal(l);
  }
  // Extension d'équipe : le blocage d'un membre vaut pour tous les postes de l'équipe indivisible, sur sa période.
  const teams = {};
  for (const p of P) { const t = teamVon(p); if (t) (teams[t] = teams[t] || []).push(p); }
  for (const p of P) {
    const e = jePosten[p.id], t = teamVon(p);
    const gesperrt = t ? vereinigung(teams[t].flatMap((q) => jePosten[q.id].direkt)) : e.direkt;
    e.erweitert = vereinigung(gesperrt.map((g) => schnitt(g, p.segment)).filter(Boolean));
    e.nurErweitert = ohne(e.erweitert, e.direkt);
    delete e.treffer;
  }
  const summe = (f) => P.reduce((a, p) => a + minutenEinmal(f(jePosten[p.id])), 0);
  return {
    jePosten, direktMinuten: summe((e) => e.direkt), erweitertMinuten: summe((e) => e.erweitert),
    jeUrsache, jeDienst, ursachen: [...new Set(Object.keys(jeUrsache))].sort(),
    offen: { anzahl: offenSig.length, signale: offenSig.map((s) => txt(s.id)).sort(), minutenGeschaetzt: minutenEinmal(offenSig.map((s) => s.segment)), geschaetzt: true },
  };
}

/**
 * Les minutes de SERVICE PRÊT (si tout le reste est satisfait) : poste fractionnable → minutes non exposées ;
 * poste indivisible seul → tout ou rien ; équipe indivisible → la somme de ses postes, seulement si aucun n'est exposé.
 */
export function bereitMinuten(posten = [], expo) {
  const P = (Array.isArray(posten) ? posten : []).filter((p) => p && txt(p.id) && istSegment(p.segment));
  let summe = 0;
  const teams = {};
  for (const p of P) {
    const e = expo.jePosten[p.id];
    if (istTeilbar(p)) summe += dauer(p.segment) - minutenEinmal(e.direkt);
    else if (!teamVon(p)) summe += e.direkt.length ? 0 : dauer(p.segment);
    else (teams[teamVon(p)] = teams[teamVon(p)] || []).push(p);
  }
  for (const l of Object.values(teams)) if (l.every((p) => !expo.jePosten[p.id].direkt.length)) summe += l.reduce((a, p) => a + dauer(p.segment), 0);
  return summe;
}

/** Le gain net en minutes de service prêt si l'on lève ces causes (et/ou ces signaux), toutes autres choses égales. */
export function gewinn(posten, signale, { ohneUrsachen = [], ohneSignale = [] } = {}) {
  const vor = bereitMinuten(posten, exposition(posten, signale));
  const nach = bereitMinuten(posten, exposition(posten, signale, { ohneUrsachen, ohneSignale }));
  return { vorher: vor, nachher: nach, gewinn: nach - vor };
}

/** Le résumé du ch. 6.7 : heures menacées, nombre de causes, meilleur gain d'une seule intervention, gain si tout est levé. */
export function expositionZusammenfassung(posten, signale) {
  const e = exposition(posten, signale);
  const einzeln = e.ursachen.map((u) => ({ ursache: u, ...gewinn(posten, signale, { ohneUrsachen: [u] }) }));
  const alle = gewinn(posten, signale, { ohneUrsachen: e.ursachen });
  const bestEinzeln = einzeln.reduce((m, x) => Math.max(m, x.gewinn), 0);
  const n = e.ursachen.length;
  const text = `${stundenText(e.direktMinuten)} bedroht · ${n} ${n === 1 ? "Ursache" : "Ursachen"} · `
    + `${stundenText(bestEinzeln)} durch eine einzelne Maßnahme · ${stundenText(alle.gewinn)}, wenn ${n === 2 ? "beide" : "alle"} behoben sind`;
  return { exposition: e, einzeln, alle, bestEinzeln, text };
}
