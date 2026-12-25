// ============================================================
//  ZIEL → PLAN · STUNDEN: VERSPROCHEN UND GELAUFEN (ZWILLING-SMART-4, 25.12.2026 ; décision COORD : sans table). PUR.
//  Le « Ja » laisse au Verlauf l'heure de la Schicht et les minutes promises (uebernehmenTuer.js). Ici : la même chose, comptée dans la semaine d'aujourd'hui.
//  Gelaufen : les Einsätze abgerechnet, avec l'heure du Wochenplan. Les heures réelles servent à la paie : elles ne sont pas lues ici.
//  Un Einsatz passé et pas encore abgerechnet n'est ni gelaufen ni perdu : il est nommé à part. Un jour à venir ne compte pas. Jamais une personne.
// ============================================================
import { plusTage, stundenText } from "../v2/kern/index.js";
import { normOrt, normZeit } from "../../lib/schichtNorm.js";

const txt = (v) => (v == null ? "" : String(v)).trim(), L = (x) => (Array.isArray(x) ? x : []);

/** « 22:00-06:00 » → 480 ; illisible ou sans durée : null. */
export function schichtMinuten(uhrzeit) {
  const m = /^(\d{1,2}):(\d{2})[-–](\d{1,2}):(\d{2})/.exec(normZeit(uhrzeit)); if (!m) return null;
  const [a, b, c, d] = m.slice(1).map(Number); if (a > 24 || c > 24 || b > 59 || d > 59) return null;
  return ((c * 60 + d - a * 60 - b + 1440) % 1440) || null;
}
/** Ce que le « Ja » promet : { uhrzeit, minuten } ; rien si l'heure ne se lit pas. */
export function versprochenAus(uhrzeit, geplant) {
  const je = schichtMinuten(uhrzeit), n = Object.values(geplant || {}).reduce((s, l) => s + L(l).length, 0);
  return je && n ? { uhrzeit: normZeit(uhrzeit), minuten: je * n } : {};
}

/**
 * @param p   un plan de zielPlaeneAus (planIst.js)   @param w  la semaine dépliée   @param mo son lundi
 * @returns { geplant, gelaufen, offen } en minutes, pour les jours passés ; null : le « Ja » n'a pas laissé d'heures, ou rien n'est encore passé
 */
export function planStunden(p, w, mo, heute) {
  const je = schichtMinuten(p.uhrzeit); if (!je || !p.geplant) return null;
  const s = { geplant: 0, gelaufen: 0, offen: 0 }, hier = (b, d) => !!b && normOrt(L(b.titles)[d]) === normOrt(p.baustelle) && txt((L(b.days)[d] || {}).status) !== "Storniert";
  //  le Kasten neuf : à sa place, sinon le dernier du même chantier que le plan n'a pas seulement complété
  const B = L(w.blocks), traegt = (b) => !!b && L(b.titles).some((t) => normOrt(t) === normOrt(p.baustelle)), voll = new Set(p.plaetze.map((x) => x[0]));
  const k = p.neu == null ? null : traegt(B[p.neu]) ? B[p.neu] : [...B].reverse().find((b) => traegt(b) && !voll.has(B.indexOf(b))) || null;
  const zaehle = (b, d, z) => { if (!z) return; const m = schichtMinuten((L(b.days)[d] || {}).uhrzeit) || je; if (txt(z.abgerechnet)) s.gelaufen += m; else if (txt(z.maId) || txt(z.gemeldet)) s.offen += m; };
  for (const [t, ids] of Object.entries(p.geplant)) {
    const d = Number(t); if (plusTage(mo, d) >= heute) continue;
    s.geplant += L(ids).length * je;
    //  le Kasten neuf est au plan tout entier : qui remplace compte aussi ; dans un Kasten qui existait, seulement les places que le plan a remplies
    if (hier(k, d)) for (const r of L(k.pers)) zaehle(k, d, L(r && r.perDay)[d]);
    for (const [b, pi, tag] of p.plaetze) if (tag === d && hier(B[b], d)) zaehle(B[b], d, L((L(B[b].pers)[pi] || {}).perDay)[d]);
  }
  return s.geplant ? s : null;
}
/** « 60 Std. geplant, 52 gelaufen, 8 noch nicht abgerechnet ». */
export function stundenSatz(s) {
  const zahl = (m) => stundenText(m).replace(/ Std\.$/, "");
  return `${stundenText(s.geplant)} geplant, ${zahl(s.gelaufen)} gelaufen${s.offen ? `, ${zahl(s.offen)} noch nicht abgerechnet` : ""}`;
}
/** La ligne au-dessus des trois plans ; la raison d'un changement suit dans les lignes « Gelernt ». `gelernt` : ce que le but a déjà appris. */
export function stundenZeile(e, gelernt = []) {
  if (!e || !e.geplant) return null;
  const danach = e.offen ? " Daraus lernt der Vorschlag erst, wenn alles abgerechnet ist." : gelernt.length ? "" : " Der Vorschlag bleibt so.";
  return { feld: "stunden", gilt: false, text: `Letzter Plan (KW ${e.kw}): ${stundenSatz(e)}.${danach}` };
}
