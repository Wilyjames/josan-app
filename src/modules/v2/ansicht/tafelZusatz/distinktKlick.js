// ============================================================
//  V2 · ÉCRANS · tafelZusatz/distinktKlick.js (compte 3, K-CONCEPT-TAFEL, lot T2, 20.12.2026) — concept 6.7, l.460 :
//  « 8 Std. menacées · 2 causes · 0 Std. rétablie par une seule intervention · 8 Std. si les deux sont levées ». Au clic, les deux
//  responsables voient les MÊMES vacations.
//  Moteur déjà là (non modifié) : `distinkteStunden`, le moteur 6.7 du dossier modell/, réexporté par tafel/tafelWelt.js
//  (seul tafel/ importe les modules de chiffres, banc chiffres-1219) — union par poste, liste des postes par service,
//  postes communs). Ajouté ici : la traduction des verdicts de la Lage (ceux que la Tafel lit déjà) en postes et signaux,
//  et un libellé NEUTRE par Einsatz (« Einsatz 2 · 14.12.2026, 22:00–06:00 Uhr ») : le même numéro dans la liste de chaque
//  service ; aucun id technique, aucune Baustelle, aucune ville, aucun nom.
//  Données réelles seulement : une cause = un domaine que le verdict a JUGÉ « nicht_moeglich » (verdict.domaenen, sinon le
//  verdict Personal lui-même). Un domaine que les verdicts ne jugent pas est dit « nicht geprüft », jamais compté 0.
//  Les manques ne portent pas d'intervalle propre à l'écran : la cause couvre l'Einsatz entier (niveau dit en clair).
//  Clé concept:v2_distinkt_klick_1220, livrée AUS (fiche docs/schalter/concept-v2-distinkt-klick-1220.md) : AUS (ou la copie
//  17.2, echte_daten AUS) → TafelZusatz.jsx ne calcule rien, aucun champ ajouté, écran identique à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { distinkteStunden } from "../tafel/tafelWelt.js";
import { berlinTeile, stundenText } from "../../kern/zeit.js";

export const V2_DISTINKT_KLICK = "concept:v2_distinkt_klick_1220";
export const distinktKlickAn = () => { try { return schalterAn(V2_DISTINKT_KLICK) === true; } catch { return false; } };

/** Domaine jugé → cause (nom) et service responsable (profil qui lève la cause). */
export const DIENST_JE_DOMAENE = Object.freeze({
  personal: Object.freeze({ ursache: "Personal", dienst: "Disposition" }),
  fahrzeug: Object.freeze({ ursache: "Fahrzeug", dienst: "Fuhrpark" }),
  bett: Object.freeze({ ursache: "Unterkunft", dienst: "Unterkunft" }),
  material: Object.freeze({ ursache: "Material", dienst: "Material" }),
});
const DOMAENEN = Object.keys(DIENST_JE_DOMAENE);

const txt = (v) => (v == null ? "" : String(v)).trim();
const istSeg = (s) => s && Number.isInteger(s.von) && Number.isInteger(s.bis) && s.bis > s.von;
const datum = (m) => { const t = berlinTeile(m); const [j, mo, d] = t.tag.split("-"); return { tag: `${d}.${mo}.${j}`, uhr: t.uhr }; };
/** « 14.12.2026, 22:00–06:00 Uhr » (TT.MM.JJJJ, fuseau de Josan). */
export function einsatzZeit(s) {
  const a = datum(s.von), b = datum(s.bis);
  return `${a.tag}, ${a.uhr}–${b.uhr} Uhr`;
}
/** Les domaines jugés d'un verdict : { domaine: zustand }. Sans `domaenen` : le verdict Personal seul. */
const gepruefteDomaenen = (v) => (v.domaenen && typeof v.domaenen === "object" ? v.domaenen : { personal: v.zustand });

/**
 * @param verdikte les verdicts de la Lage (forme des écrans : id, zustand, segment, domaenen?)
 * @returns { gelesen, text, niveau, dienste: [{ dienst, ursache, stunden, einsaetze: [libellés] }], gemeinsam: [libellés],
 *   nichtGeprueft: [causes non jugées] }
 */
export function distinktKlick(verdikte = []) {
  const v = (Array.isArray(verdikte) ? verdikte : []).filter((x) => x && txt(x.id) && istSeg(x.segment));
  if (!v.length) return { gelesen: false, text: "Bedrohte Stunden: nicht gelesen", niveau: null, dienste: [], gemeinsam: [], nichtGeprueft: [] };
  const geprueft = new Set();
  for (const x of v) for (const d of Object.keys(gepruefteDomaenen(x))) if (DIENST_JE_DOMAENE[d]) geprueft.add(d);
  const nichtGeprueft = DOMAENEN.filter((d) => !geprueft.has(d)).map((d) => DIENST_JE_DOMAENE[d].ursache);
  const sortiert = [...v].sort((a, b) => a.segment.von - b.segment.von || (txt(a.id) < txt(b.id) ? -1 : 1));
  const name = new Map(sortiert.map((x, i) => [txt(x.id), `Einsatz ${i + 1} · ${einsatzZeit(x.segment)}`]));
  const posten = sortiert.map((x) => ({ id: txt(x.id), engagementId: txt(x.engagementId) || txt(x.id), segment: { von: x.segment.von, bis: x.segment.bis } }));
  const signale = [];
  for (const x of sortiert) {
    for (const [d, z] of Object.entries(gepruefteDomaenen(x))) {
      if (z !== "nicht_moeglich" || !DIENST_JE_DOMAENE[d]) continue;
      signale.push({ id: `${txt(x.id)}|${d}`, ursache: DIENST_JE_DOMAENE[d].ursache, dienst: DIENST_JE_DOMAENE[d].dienst, postenId: txt(x.id), segment: { von: x.segment.von, bis: x.segment.bis } });
    }
  }
  const umfang = `${v.length} ${v.length === 1 ? "Einsatz" : "Einsätze"} gelesen`;
  if (!signale.length) return { gelesen: true, text: `0 Std. bedroht · ${umfang}`, niveau: null, dienste: [], gemeinsam: [], nichtGeprueft };
  const r = distinkteStunden(posten, signale);
  const ursacheVon = Object.fromEntries(signale.map((s) => [s.dienst, s.ursache]));
  const dienste = Object.keys(r.jeDienst).sort().map((d) => ({ dienst: d, ursache: ursacheVon[d] || d, stunden: stundenText(r.jeDienst[d].minuten),
    einsaetze: r.jeDienst[d].posten.map((id) => name.get(id)).filter(Boolean).sort(nachNummer) }));
  return { gelesen: true, text: `${r.text} · ${umfang}`, niveau: `${r.niveau.text} · ein Posten = ein ganzer Einsatz`, dienste,
    gemeinsam: r.gemeinsam.map((id) => name.get(id)).filter(Boolean).sort(nachNummer), nichtGeprueft };
}
const nr = (s) => Number((/^Einsatz (\d+)/.exec(s) || [])[1]);
const nachNummer = (a, b) => nr(a) - nr(b);
