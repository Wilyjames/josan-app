// ============================================================
//  V2 · L0 · personentagUhrzeit.js (C3, 20.12.2026) — LA JOURNÉE-PERSONNE ET SON HEURE (concept 19.2g, l. 1514 :
//  « Journée-personne : capacité d'une personne sur une journée selon le mode de calcul. Sa disponibilité sur une heure
//  précise reste à vérifier »).
//  `gemeinsameTage` (regeln.js) dit quels JOURS toute l'équipe est libre ; il ne lit pas l'heure. Ici, l'heure d'une
//  fenêtre (segment en minutes, Berlin) est vérifiée sur une donnée RÉELLE déjà lue par l'app : les Zuteilungen du plan
//  (`personal/lesen/planLesen.js` : { ressourceId, engagementId, segment }) — une personne déjà inscrite ailleurs sur cette
//  heure est « belegt ». L'absence reste « Abwesend » (oui / non, JAMAIS le motif) quand l'appelant la lit.
//  Donnée absente (plan non lu, fenêtre illisible, absences non lues) → « nicht gelesen », jamais « frei » ni 0.
//  PUR : importe le kern et regeln.js. Aucune clé ici (la porte `personentagUhrzeitTor.js` lit la clé). Rien n'est écrit.
//  @param r      le résultat de gemeinsameTage
//  @param daten  { fenster: Segment, frei: { personId: [iso] }, zuteilungen: [..]|null, ausser?: engagementId,
//                  abwesend?: { personId: true | false | "nicht gelesen" } }
// ============================================================
import { istSegment, ueberlappt, tagVon, berlinTeile } from "../kern/zeit.js";

export const NICHT_GELESEN = "nicht gelesen";
const txt = (v) => (v == null ? "" : String(v)).trim();
const uhrText = (s) => `${berlinTeile(s.von).uhr}–${berlinTeile(s.bis).uhr} Uhr`;

const ergebnis = (stundeGeprueft, stundeText, extra = {}) =>
  ({ stundeGeprueft, stundeText, fenster: null, personen: 0, frei: 0, belegt: 0, abwesend: 0, nichtGelesen: 0, alleFrei: false, ...extra });

export function personentagUhrzeit(r, daten) {
  const d = daten && typeof daten === "object" ? daten : {};
  if (!r || !r.machbar) return ergebnis(false, "Uhrzeit nicht geprüft");
  if (!istSegment(d.fenster)) return ergebnis(false, "Uhrzeit nicht gelesen");
  const fenster = { von: d.fenster.von, bis: d.fenster.bis };
  const tag = tagVon(fenster.von);
  if (!Array.isArray(r.gemeinsam) || !r.gemeinsam.includes(tag)) return ergebnis(false, "Tag nicht gemeinsam frei", { fenster });
  const ids = Object.keys(d.frei && typeof d.frei === "object" ? d.frei : {}).sort();
  if (!ids.length) return ergebnis(false, "Personen nicht gelesen", { fenster });
  const plan = Array.isArray(d.zuteilungen) ? d.zuteilungen : null;
  const abw = d.abwesend && typeof d.abwesend === "object" ? d.abwesend : null;
  const ausser = txt(d.ausser);
  let frei = 0, belegt = 0, abwesend = 0, nichtGelesen = 0;
  for (const id of ids) {
    if (abw && abw[id] === true) { abwesend += 1; continue; }
    if (plan && plan.some((z) => z && txt(z.ressourceId) === id && txt(z.engagementId) !== ausser && ueberlappt(z.segment, fenster))) { belegt += 1; continue; }
    if (!plan || (abw && abw[id] === NICHT_GELESEN)) { nichtGelesen += 1; continue; }
    frei += 1;
  }
  const n = ids.length, uhr = uhrText(fenster);
  const basis = { fenster, personen: n, frei, belegt, abwesend, nichtGelesen };
  if (nichtGelesen) {
    return ergebnis(false, `Uhrzeit ${uhr} nicht gelesen für ${nichtGelesen} von ${n} Personen${plan ? "" : " (Wochenplan nicht gelesen)"}`, basis);
  }
  const alleFrei = frei === n;
  const rest = [belegt ? `${belegt} belegt` : "", abwesend ? `${abwesend} Abwesend` : ""].filter(Boolean).join(" · ");
  return ergebnis(true, alleFrei ? `Tag frei, Uhrzeit geprüft: ${n} von ${n} Personen frei ${uhr}` : `Uhrzeit geprüft: ${frei} von ${n} Personen frei ${uhr} · ${rest}`, { ...basis, alleFrei });
}
