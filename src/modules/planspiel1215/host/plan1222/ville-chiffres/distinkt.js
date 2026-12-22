// ============================================================
//  PLANSPIEL 1222 · ville-chiffres — LES HEURES DISTINCTES (concept V2 6.3, 6.7). PUR.
//  Le calcul est celui de v2/dossier/segmente.js (découpe, union, équipe indivisible, gain rejoué) ; les Schichten, leurs heures et leurs
//  conditions sont celles de l'état commun (stunde/). Ici on ne fait que les présenter l'un à l'autre, par équipe (même Baustelle, même
//  jour, mêmes heures), et dire combien d'heures seraient comptées deux fois si l'on additionnait les services.
//  Une cause touche toujours la Schicht entière : aucune source de l'app ne dit une heure de blocage plus fine.
// ============================================================
import { expositionZusammenfassung } from "../../../../v2/dossier/segmente.js";
import { BEDINGUNGEN, minuten } from "../stunde/_vertrag.js";
import { stundenSegment } from "./zeit.js";

export const UNBESETZT = "Schicht nicht besetzt", UNBESTAETIGT = "Einsatz nicht bestätigt";
/** La condition dite comme ce qui manque : « Person in Regel » serait lu comme une bonne nouvelle. */
export const FEHLT = Object.freeze({ person_regel: "Person nicht in Regel", einweisung: "Einweisung fehlt", fahrzeug: "Fahrzeug oder Fahrer fehlt", fahrt: "Fahrt nicht geklärt", unterkunft: "Unterkunft fehlt", material: "Material fehlt", kraftstoff: "Kraftstoff nicht geklärt", system: "Zugang zur App fehlt" });
const teamVon = (s) => [s.projekt, s.baustelle, s.datum, s.zeit && s.zeit.von, s.zeit && s.zeit.bis].join("|");
/** Les causes d'une Schicht : [{ key, ursache, profil }]. `nurBedingungen` : ce que compte le Leitstand sous « Bedingungen ». */
export function ursachenVon(s, { nurBedingungen = false } = {}) {
  const l = BEDINGUNGEN.filter((b) => s.bedingungen && s.bedingungen[b.key] === "blockiert").map((b) => ({ key: b.key, ursache: FEHLT[b.key] || b.label, profil: b.profil }));
  if (nurBedingungen) return l;
  if (!s.besetzt) l.push({ key: "unbesetzt", ursache: UNBESETZT, profil: "einsatzleiter" });
  else if (s.stufen && s.stufen[3] === "nein") l.push({ key: "unbestaetigt", ursache: UNBESTAETIGT, profil: "einsatzleiter" });
  return l;
}

/** @returns { minuten (chacune une fois), einzelnMinuten (somme des causes), doppeltMinuten, teamMinuten, alleGewinn, ursachen[{ key, ursache, profil, minuten, allein, gewinn, schichten[id] }], schichten[{ s, ursachen }], teams[] } */
export function distinkt(schichten = [], opt = {}) {
  const teams = new Map(), U = new Map(), aus = { minuten: 0, einzelnMinuten: 0, doppeltMinuten: 0, teamMinuten: 0, alleGewinn: 0, ursachen: [], schichten: [], teams: [] };
  for (const s of schichten) { const seg = stundenSegment(s); if (!seg) continue; const t = teamVon(s); if (!teams.has(t)) teams.set(t, []); teams.get(t).push({ s, seg, u: ursachenVon(s, opt) }); }
  for (const [t, l] of teams) {
    if (!l.some((x) => x.u.length)) continue;
    const posten = l.map((x) => ({ id: x.s.id, engagementId: t, team: t, segment: x.seg, teilbar: false }));
    const signale = l.flatMap((x) => x.u.map((u) => ({ id: `${x.s.id}|${u.key}`, ursache: u.key, dienst: u.profil, postenId: x.s.id, segment: x.seg })));
    const z = expositionZusammenfassung(posten, signale);
    aus.minuten += z.exposition.direktMinuten; aus.teamMinuten += z.exposition.erweitertMinuten; aus.alleGewinn += z.alle.gewinn;
    aus.teams.push({ id: t, baustelle: l[0].s.baustelle, minuten: z.exposition.direktMinuten, beginn: Math.min(...l.map((x) => x.seg.von)), erste: l.find((x) => x.u.length).s, ursachen: z.exposition.ursachen });
    for (const x of l) {
      if (!x.u.length) continue;
      aus.schichten.push({ s: x.s, ursachen: x.u });
      for (const u of x.u) {
        if (!U.has(u.key)) U.set(u.key, { ...u, minuten: 0, allein: 0, gewinn: 0, schichten: [] });
        const e = U.get(u.key); e.schichten.push(x.s.id); if (x.u.length === 1) e.allein += minuten(x.s.stunden);
      }
    }
    for (const [k, m] of Object.entries(z.exposition.jeUrsache)) U.get(k).minuten += m;
    for (const e of z.einzeln) U.get(e.ursache).gewinn += e.gewinn;
  }
  aus.ursachen = [...U.values()].sort((a, b) => b.minuten - a.minuten || a.ursache.localeCompare(b.ursache, "de"));
  aus.einzelnMinuten = aus.ursachen.reduce((n, u) => n + u.minuten, 0); aus.doppeltMinuten = aus.einzelnMinuten - aus.minuten;
  aus.schichten.sort((a, b) => schluessel(a.s).localeCompare(schluessel(b.s), "de")); aus.teams.sort((a, b) => a.beginn - b.beginn);
  return aus;
}
const schluessel = (s) => `${s.datum} ${(s.zeit && s.zeit.von) || ""} ${s.baustelle}`;

/**
 * Le rapprochement avec le Leitstand : ce qu'il mesure condition par condition → les mêmes heures, chacune une fois. Rien n'est ajusté :
 * ce qui ne retrouve aucune Schicht de la semaine comptée reste à part, avec son signe.
 */
export function leitstandAbgleich(stand) {
  const d = distinkt(stand.schichten.filter((s) => s.gezaehlt), { nurBedingungen: true });
  const inStd = stand.bedingungen.filter((b) => b.messung.ist != null && b.messung.einheit === "h");
  const leitstand = inStd.reduce((n, b) => n + minuten(b.messung.ist), 0), keys = new Set(inStd.map((b) => b.key));
  const einzeln = d.ursachen.filter((u) => keys.has(u.key)).reduce((n, u) => n + u.minuten, 0);
  return { leitstand, einmal: d.minuten, doppelt: d.doppeltMinuten, rest: leitstand - einzeln, erbracht: d.schichten.filter((x) => x.s.stufen[4] === "ja").reduce((n, x) => n + minuten(x.s.stunden), 0),
    nichtGelesen: stand.bedingungen.filter((b) => b.messung.ist == null).map((b) => b.label), inFaellen: stand.bedingungen.filter((b) => b.messung.ist != null && b.messung.einheit !== "h" && b.faelle > 0).map((b) => ({ label: b.label, faelle: b.faelle })) };
}
/** Les heures encore à venir et menacées. Conditions pas lues : `nichtGelesen` les nomme, elles ne valent pas « frei ». */
export function bedrohtVorUns(stand, jetzt) {
  const l = stand.schichten.filter((s) => { const g = stundenSegment(s); return !s.gezaehlt && g && g.von > jetzt; });
  return { ...distinkt(l), basisMinuten: l.reduce((n, s) => n + minuten(s.stunden), 0), anzahl: l.length, nichtGelesen: stand.bedingungen.filter((b) => b.messung.ist == null).map((b) => b.label) };
}
