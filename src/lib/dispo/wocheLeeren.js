// ============================================================
//  SEPTEMBRE VIDÉ (06.11.2026, ordre de Wilfrid relayé par le coordinateur) —
//  LA PARTIE PURE DE `scripts/dispo/woche-leeren.mjs`.
//
//  « Vider septembre » : SEULEMENT LE PLAN. Les Kästen et les Schichten des
//  jours demandés disparaissent du Wochenplan (KV plan:week ET tables) ;
//  state:ist, conf2, ln, warueck, Tankbelege… restent tels quels, sans
//  recalage ni mise de côté.
//
//  D'où la règle de forme :
//   · les SEPT jours vidés : la semaine sans Kasten (`blocks: []`), la forme
//     vide de packWeek ;
//   · une partie des jours : AUCUN Kasten ne change de rang. Chaque Kasten
//     reste à sa place, ses jours vidés deviennent des cases vides (titre,
//     Schicht, personnes, matériel daté de ce jour) ; ses autres jours
//     restent tels quels (kastenTeil, la règle d'okt-umschluesseln : le titre
//     EFFECTIF d'un jour gardé ne change pas). Retirer un Kasten vide
//     décalerait les clés `tag_bi_d_pi` des jours gardés — exactement la
//     corruption que le recalage d'octobre a dû réparer.
// ============================================================
import { packWeek, unpackWeek } from "../woche.js";
import { tageLesen, kastenTeil } from "./wocheUmschluesseln.js";

const t = (v) => (v == null ? "" : String(v).trim());
const aktiv = (D) => !!(D && (t(D.uhrzeit) || t(D.kunde) || t(D.anr)));
const titelAm = (b, d) => t(((b && b.titles) || [])[d]) || t(((b && b.titles) || []).find(Boolean));
const belegt = (x) => !!(x && (t(x.gemeldet) || t(x.abgerechnet)));
const zelleVoll = (x) => !!(x && (t(x.gemeldet) || t(x.abgerechnet) || t(x.funktion) || t(x.auto)));
/** Le jour porte-t-il quelque chose : une Schicht ou une case de personne remplie ? */
const traegt = (b, d) => aktiv(b && b.days && b.days[d]) || ((b && b.pers) || []).some((p) => zelleVoll(p && p.perDay && p.perDay[d]));
const ALLE = [0, 1, 2, 3, 4, 5, 6];

/** La semaine (forme stockée, packWeek) vidée sur `tage` ; rend la forme stockée. */
export function wocheLeeren(gepackt, tage = ALLE) {
  const T = tageLesen(tage);
  const alt = unpackWeek(gepackt || {});
  const blocks = T.size === 7 ? [] : (alt.blocks || []).map((b) => {
    const k = kastenTeil(b, (d) => d < 0 || !T.has(d));
    //  06.11 (plan prod du 28.09) : kastenTeil ne fige le titre effectif que
    //  sur un jour gardé AVEC Schicht ; un jour gardé qui ne porte qu'une
    //  personne le garde aussi (sinon elle resterait sous un Kasten sans nom).
    for (let d = 0; d < 7; d++) if (!T.has(d) && !t(k.titles[d]) && traegt(b, d)) k.titles[d] = titelAm(b, d);
    return k;
  });
  return packWeek(unpackWeek(packWeek({ tag: alt.tag, monday: alt.monday, blocks })));
}

/** Par jour : Kästen actifs (Schichten), affectations, matériel daté. Forme stockée. */
export function tageZaehlen(gepackt) {
  const w = unpackWeek(gepackt || {});
  return ALLE.map((d) => {
    let schichten = 0, personen = 0, material = 0;
    for (const b of w.blocks || []) {
      if (aktiv(b.days && b.days[d])) schichten += 1;
      for (const p of b.pers || []) if (belegt(p && p.perDay && p.perDay[d])) personen += 1;
      material += (b.mat || []).filter((m) => t(m && m.name) && t(m && m.tag) === String(d)).length;
    }
    return { tag: d, schichten, personen, material };
  });
}

/** Ce que porte un jour, sans nom de personne : titre, heure, nombre d'affectations. */
export function tagInhalt(gepackt, d) {
  const w = unpackWeek(gepackt || {});
  return (w.blocks || []).map((b, bi) => ({ bi, titel: titelAm(b, d), uhrzeit: t(b.days && b.days[d] && b.days[d].uhrzeit),
    aktiv: aktiv(b.days && b.days[d]), personen: (b.pers || []).filter((p) => belegt(p && p.perDay && p.perDay[d])).length }))
    .filter((x) => x.aktiv || x.personen);
}

/** Les jours hors `tage` sont-ils restés identiques, case par case ? Rend la liste des écarts. */
export function ausserhalbGleich(vorher, nachher, tage) {
  const T = tageLesen(tage);
  const a = unpackWeek(vorher || {}), n = unpackWeek(nachher || {});
  const ecarts = [];
  if (T.size === 7) return ecarts;
  if ((a.blocks || []).length !== (n.blocks || []).length) ecarts.push(`nombre de Kästen ${(a.blocks || []).length} → ${(n.blocks || []).length}`);
  (a.blocks || []).forEach((b, bi) => {
    const c = (n.blocks || [])[bi];
    for (const d of ALLE) {
      if (T.has(d)) continue;
      //  Le titre EFFECTIF ne compte que sur un jour qui porte quelque chose :
      //  sur un jour vide, c'est le repli d'un autre jour, qui ne désigne rien
      //  (06.11, plan prod du 28.09 : 6 Kästen qui n'existaient que lun-mer).
      const titel = (x) => (traegt(b, d) || traegt(x, d) ? titelAm(x, d) : "");
      const A = JSON.stringify([titel(b), b.days && b.days[d], (b.pers || []).map((p) => p && p.perDay && p.perDay[d])]);
      const N = c ? JSON.stringify([titel(c), c.days && c.days[d], (c.pers || []).map((p) => p && p.perDay && p.perDay[d])]) : "absent";
      if (A !== N) ecarts.push(`Kasten ${bi} jour ${d} a changé`);
    }
  });
  return ecarts;
}
