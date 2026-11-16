// ============================================================
//  PROJEKTIERUNG · LA SIGNALISATION D'UNE LANGSAMFAHRSTELLE (calcul pur)
//
//  Une Langsamfahrstelle temporaire se signale par trois signaux (Signalbuch,
//  Ril 301) : la Langsamfahrscheibe Lf 1 annonce la vitesse au Bremsweg de la
//  ligne avant la zone, l'Anfangscheibe Lf 2 marque son début, l'Endscheibe
//  Lf 3 sa fin. La Kennziffer du Lf 1 est la vitesse divisée par dix.
//
//  Le Sicherungsplan ne porte PAS l'étendue de la Langsamfahrstelle : elle
//  vient de la Betra ou de la La. Les entrées se saisissent donc, et rien
//  n'est deviné :
//    · le Bremsweg der Strecke (400, 700 ou 1000 m selon la ligne, lu dans
//      le VzG) n'a pas de valeur par défaut ;
//    · l'équipement PZB (Gleismagnete, Geschwindigkeitsprüfabschnitt) relève
//      d'une règle de planification de la DB qui n'est pas publique : le
//      module ne propose aucun aimant de lui-même. Ceux que la Betra demande
//      se saisissent (`magnete`), et le module calcule leur km.
//
//  Sens : "steigend" = le train roule vers les km croissants.
// ============================================================
import { kmZahl } from "./regeln.js";
import { regelwerk } from "./regelwerk.js";

const rund3 = (x) => Math.round(x * 1000) / 1000;
const RICHTUNGEN = ["steigend", "fallend"];
const BEZUEGE = ["lf1", "lf2", "lf3"];

/**
 * @param {{gleis?:string, kmVon:any, kmBis:any, vKmh:number, richtungen?:string[],
 *   magnete?:Array<{art:string, bezug:"lf1"|"lf2"|"lf3", versatzM?:number}>}} stelle
 *   versatzM > 0 : dans le sens de marche, après le signal ; < 0 : avant lui.
 * @param {object} optionen  `werte` déjà résolus, ou lfBremswegM / lfEndeVersatzM
 * @returns {{gleis:string|null, vKmh:number, kennziffer:number, laengeM:number,
 *   richtungen:Array<{richtung:string, lf1Km:number, lf2Km:number, lf3Km:number, magnete:Array}>,
 *   bedarf:{lf1:number, lf2:number, lf3:number, magnete:object}} | {fehler:string}}
 */
export function lfSignalisierung(stelle, optionen = {}) {
  const w = optionen.werte || regelwerk(optionen).werte;
  const a = kmZahl(stelle.kmVon);
  const b = kmZahl(stelle.kmBis);
  if (a == null || b == null) return { fehler: "km_fehlt" };
  const v = stelle.vKmh;
  if (typeof v !== "number" || !Number.isFinite(v) || v <= 0) return { fehler: "geschwindigkeit_fehlt" };
  // La Kennziffer montre des dizaines de km/h : une vitesse qui n'en est pas
  // un multiple ne se signale pas par Lf 1.
  if (Math.abs(v / 10 - Math.round(v / 10)) > 1e-9) return { fehler: "lf_geschwindigkeit_kein_zehner" };
  const bremsweg = w.lfBremswegM;
  if (typeof bremsweg !== "number" || !(bremsweg > 0)) return { fehler: "lf_bremsweg_fehlt" };
  const richtungen = stelle.richtungen && stelle.richtungen.length ? stelle.richtungen : RICHTUNGEN;
  if (richtungen.some((r) => !RICHTUNGEN.includes(r))) return { fehler: "lf_richtung_unbekannt" };
  const magnete = stelle.magnete || [];
  if (magnete.some((m) => !m || !m.art || !BEZUEGE.includes(m.bezug))) return { fehler: "lf_magnet_unvollstaendig" };

  const klein = Math.min(a, b);
  const gross = Math.max(a, b);
  const versatz = w.lfEndeVersatzM || 0;
  const liste = richtungen.map((richtung) => {
    const s = richtung === "steigend" ? 1 : -1;
    const anfang = s > 0 ? klein : gross;
    const ende = s > 0 ? gross : klein;
    const orte = {
      lf1: rund3(anfang - (s * bremsweg) / 1000),
      lf2: rund3(anfang),
      lf3: rund3(ende + (s * versatz) / 1000),
    };
    return {
      richtung, lf1Km: orte.lf1, lf2Km: orte.lf2, lf3Km: orte.lf3,
      magnete: magnete.map((m) => ({ art: m.art, bezug: m.bezug, versatzM: m.versatzM || 0, km: rund3(orte[m.bezug] + (s * (m.versatzM || 0)) / 1000) })),
    };
  });
  const jeArt = {};
  for (const m of magnete) jeArt[m.art] = (jeArt[m.art] || 0) + richtungen.length;
  return {
    gleis: stelle.gleis || null, vKmh: v, kennziffer: Math.round(v / 10),
    laengeM: Math.round((gross - klein) * 1000), bremswegM: bremsweg,
    richtungen: liste,
    bedarf: { lf1: richtungen.length, lf2: richtungen.length, lf3: richtungen.length, magnete: jeArt },
  };
}
