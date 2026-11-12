// ============================================================
//  08.10.2026 · Wortlaut 452 : LA CHECKLISTE ET LA KONTROLLE SUIVENT LE PLAN.
//  « c est le dernier etat de modification qui est reel et tout doit se
//  recalculer » (le propriétaire, 08.10.2026, 0 h 34).
//
//  LE DERNIER ÉTAT DATÉ N'EST PAS DÉCIDÉ ICI. La fonction unique des trois
//  documents est `dokumentLetzterStand` (lib/lnwStand.js, lot 410) ; ce
//  fichier ne fait que lui donner ce que la Checkliste et la Kontrolle ont en
//  propre : les dates du plan de LEUR grappe (`planStaende`, lues sur
//  `day.stand`, jamais calculées), la clé d'une de leurs lignes et le jour
//  qu'elle porte. Puis il traduit sa réponse en un geste pour la porte
//  `dokumentAblage.nachfuehren`, qui juge le droit, relie une version neuve
//  et trace au Verlauf. Une version signée ou partie reste telle quelle : la
//  porte relie la suivante après elle.
//
//  QUAND LE PLAN NE PORTE PAS ENCORE DE DATE (`unbekannt`, Schichten écrites
//  avant la clause 410), on ne sait pas lequel est le dernier, et on le dit.
//  Le contenu, lui, se compare : si la préparation tirée du plan d'aujourd'hui
//  n'est plus celle qui est rangée, le plan a changé depuis, c'est un fait ;
//  la version neuve se relie, et le Verlauf dit que l'heure du changement est
//  inconnue. `ohneFelder` écarte de cette comparaison ce qui dit QUI regarde
//  (« vorbereitet_von » de la Kontrolle) : sans cela, chaque personne qui
//  ouvre l'écran relierait une version.
// ============================================================
import { normDokument } from "./objekt.js";
import { dokumentLetzterStand, STAND_AKTION } from "../lnwStand.js";
import { gruppenKaesten } from "../checkliste.js";
import { schichtInhalt, schichtHatInhalt } from "../planStand.js";
import { dayDate, isoDay } from "../dates.js";

export const NACHFUEHRUNG = Object.freeze({ KEINE: "keine", NACHZIEHEN: "nachziehen" });

/** Les deux grunds écrits au Verlauf quand la préparation suit le plan. */
export const NACHFUEHRUNG_GRUND = "Aus dem aktuellen Wochenplan nachgeführt (Echtzeit)";
export const NACHFUEHRUNG_GRUND_OHNE_DATUM = "Aus dem aktuellen Wochenplan nachgeführt (Änderungszeit unbekannt)";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les dates du plan d'UN Kasten d'une semaine, une entrée par case du jour
 *  (même vide : vider une Schicht est un changement du plan). */
export function planStaendeDesKastens(week, bi) {
  const b = week && Array.isArray(week.blocks) ? week.blocks[Number(bi)] : null;
  if (!b) return [];
  const out = [];
  const tage = Array.isArray(b.days) ? b.days : [];
  for (let d = 0; d < tage.length; d += 1) {
    const iso = isoDay(dayDate(week.monday, d));
    if (!iso || !tage[d]) continue;
    out.push({ sid: tage[d].sid || null, datum: iso, stand: tage[d].stand || null, inhalt: schichtHatInhalt(schichtInhalt(b, d)) });
  }
  return out;
}

/** Les dates du plan de toute la grappe d'une Checkliste. */
export function planStaendeDerGruppe(weeks, gruppe) {
  if (!gruppe) return [];
  const out = [];
  for (const { kasten, week } of gruppenKaesten(weeks, gruppe)) out.push(...planStaendeDesKastens(week, kasten.bi));
  return out;
}

/** « 28.09.2026 » ou « 2026-09-28 » → ISO ; une plage ou un texte → `null`. */
function isoAusText(s) {
  const t = txt(s);
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(t);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

/** La clé d'une ligne de Checkliste ou de Kontrolle : la personne et son
 *  jour pour le personnel ; aucune pour une position imprimée (sa place la
 *  dit). */
export function zeilenSchluesselCK(tabelle, r) {
  if (!r || typeof r !== "object" || tabelle !== "personal") return null;
  const name = txt(r.name || r.mitarbeiter).toLowerCase();
  const tag = txt(r.datum || r.einsatzdatum);
  return name ? `${name}|${tag}` : null;
}

/** Le jour d'une ligne, quand elle en porte UN. */
export function tagVonCK(_tabelle, r) {
  return r && typeof r === "object" ? isoAusText(r.datum || r.einsatzdatum) : null;
}

/** Le contenu comparé : ce que le plan porte, sans ce qui dit qui regarde. */
export function vorbereitungInhalt(dok, { ohneFelder = [] } = {}) {
  const d = normDokument(dok);
  if (!d) return null;
  const f = d.felder && typeof d.felder === "object" ? { ...d.felder } : {};
  for (const n of ohneFelder) delete f[n];
  return JSON.stringify([f, d.tabellen, d.zuErgaenzen]);
}

/**
 *  LE GESTE À FAIRE, pour la dernière version rangée `letzte` et la
 *  préparation `entwurf` recalculée sur le plan d'aujourd'hui.
 *  Rend `{ art, inhalt, von, stand, ohneDatum, neueVersion }` :
 *  `art` "nachziehen" quand une version neuve est à relier, avec `inhalt`
 *  (`{ felder, tabellen, zuErgaenzen }`) et `von` (qui a fait le dernier
 *  changement, quand le plan le dit ; sinon `null`).
 */
export function nachfuehrEntscheid({ letzte = null, entwurf = null, planStaende = [], ohneFelder = [] } = {}) {
  const keine = (stand = null, neueVersion = false) => ({ art: NACHFUEHRUNG.KEINE, inhalt: null, von: null, stand, ohneDatum: false, neueVersion });
  if (!letzte || !entwurf) return keine();
  const r = dokumentLetzterStand({
    entwurf, dokument: letzte, planStaende, schluessel: zeilenSchluesselCK, tagVon: tagVonCK,
  });
  if (r.aktion === STAND_AKTION.NACHZIEHEN && r.inhalt) {
    const inhalt = { felder: r.inhalt.felder, tabellen: r.inhalt.tabellen, zuErgaenzen: r.inhalt.zuErgaenzen };
    if (vorbereitungInhalt({ ...letzte, ...inhalt }, { ohneFelder }) === vorbereitungInhalt(letzte, { ohneFelder })) {
      return keine(r.stand, r.neueVersion);
    }
    return { art: NACHFUEHRUNG.NACHZIEHEN, inhalt, von: txt(r.stand && r.stand.von) || null, stand: r.stand, ohneDatum: false, neueVersion: r.neueVersion };
  }
  if (r.aktion === STAND_AKTION.UNBEKANNT) {
    const inhalt = { felder: entwurf.felder, tabellen: entwurf.tabellen, zuErgaenzen: entwurf.zuErgaenzen };
    if (vorbereitungInhalt({ ...letzte, ...inhalt }, { ohneFelder }) !== vorbereitungInhalt(letzte, { ohneFelder })) {
      return { art: NACHFUEHRUNG.NACHZIEHEN, inhalt, von: null, stand: r.stand, ohneDatum: true, neueVersion: r.neueVersion };
    }
  }
  return keine(r.stand, r.neueVersion);
}
