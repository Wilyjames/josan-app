// ============================================================
//  V2 · ANSICHT · exposition/expositionEcht.js (compte 2, I158g, 19.12.2026) — R44 « exposition unique » SUR LES VRAIES DONNÉES
//  (concept §6.7 et tableau R : « Une vacation de 8 h et deux causes complètes, puis deux remontées identiques du logement
//  seul → toujours 8 h distinctes ; respectivement 2 et 1 causes ; dans le premier cas, en lever une ne libère aucune heure »).
//  Le moteur existe (dossier/segmente.js, banc segmente.test.js) mais n'était nourri que par des données fictives. Ici : la
//  semaine RÉELLE de `anschluss/echt.js lauf` (lecture seule, aucune modification de anschluss/) → une unité par Schicht
//  (indivisible : l'équipe n'est prête que si tout est levé), un signal par manque réel (`jeEngagement[].luecken` de
//  szenario/gesamt.js : lit, matériel, véhicule, personnel), dédoublonné par son identité (Schicht · domaine · type · objet) :
//  une remontée répétée du même manque reste UNE ; plusieurs manques du même domaine restent UNE cause.
//  Rangé sous ansicht/ (pas dossier/) : un moteur n'importe pas anschluss/ (architektur-16-1-2, n° 3) ; le moteur segmente.js reste pur.
//  Clé `concept:v2_exposition_echt_1219`, livrée AUS ; agit seulement avec `concept:v2_echte_daten_1217` AN.
//  AUS (l'une des deux) : `expositionEchtLesen` rend `{ aus: true }` SANS appeler `lauf`. Aucun fichier de l'app n'importe ce
//  fichier : app identique à l'octet. Fiche docs/schalter/concept-v2-exposition-echt-1219.md.
//  Lecture en échec (`lauf` lève, état non chargé, aucune ressource lue) → « Exposition: nicht gelesen », jamais la Kopie,
//  jamais 0 Std. Un domaine non lu pour une Schicht n'y compte pas et est nommé (« Unterkunft nicht gelesen »).
//  Aucun nom de personne, aucun motif d'absence, aucune ville de Mitarbeiter : la Schicht est nommée par sa Baustelle et son
//  heure (Berlin, TT.MM.JJJJ). La paie n'est ni lue ni importée (banc : graphe d'import parcouru).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { lauf } from "../../anschluss/echt.js";
import { berlinTeile, stundenText } from "../../kern/zeit.js";
import { expositionZusammenfassung } from "../../dossier/segmente.js";

export const V2_EXPOSITION_ECHT = "concept:v2_exposition_echt_1219";
const ECHTE_DATEN = "concept:v2_echte_daten_1217";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const expositionEchtAn = () => an(V2_EXPOSITION_ECHT) && an(ECHTE_DATEN);

export const NICHT_GELESEN_TEXT = "Exposition: nicht gelesen (keine Ressource gelesen)";
const NAME = { personal: "Personal", fahrzeug: "Fahrzeug", bett: "Unterkunft", material: "Material" };
const WEITERE = "weitere Ressource";   // I172e (réserve r25-r44) : domaine inconnu → libellé neutre allemand
const RESSOURCEN = ["fahrzeug", "bett", "material"];
const txt = (v) => (v == null ? "" : String(v)).trim();
const datumDe = (tag) => { const [j, m, d] = txt(tag).split("-"); return j && m && d ? `${d}.${m}.${j}` : ""; };
const zeitText = (seg) => { const a = berlinTeile(seg.von), b = berlinTeile(seg.bis); return `${datumDe(a.tag)} ${a.uhr}–${b.uhr}`; };

/** L'identité d'un manque : une remontée répétée du même manque garde la même identité. */
const signalId = (eid, f) => [eid, f.domaene, txt(f.typ), txt(f.artikelId || f.fahrzeugId || f.ort || f.funktion || f.postenId)].join("|");

/** PUR : le résultat de `lauf` → { gelesen:false, text } | { gelesen:true, schichten:[…], minuten, text, nichtGelesen:[…] }. */
export function expositionAusLauf(l) {
  if (!l || !l.gelesen || !l.g || !Array.isArray(l.g.jeEngagement) || !l.pruef) return { gelesen: false, text: NICHT_GELESEN_TEXT };
  const woche = l.woche instanceof Set ? l.woche : new Set();
  const nichtGelesen = new Set();
  let gelesenIrgendwo = false;
  const schichten = [];
  for (const e of l.g.jeEngagement) {
    if (!e || !woche.has(e.engagementId) || !e.segment) continue;
    const p = l.pruef[e.engagementId] || {};
    const gelesenD = (d) => d === "personal" || !!(p[d] && p[d].geprueft);
    for (const d of RESSOURCEN) { if (p[d] && p[d].geprueft) gelesenIrgendwo = true; else if (p[d] && /nicht gelesen/i.test(txt(p[d].grund))) nichtGelesen.add(NAME[d]); }
    const posten = [{ id: e.engagementId, engagementId: e.engagementId, segment: e.segment, teilbar: false, team: null }];
    const signale = (Array.isArray(e.luecken) ? e.luecken : []).filter((f) => f && gelesenD(f.domaene))
      .map((f) => ({ id: signalId(e.engagementId, f), ursache: NAME[f.domaene] || WEITERE, dienst: NAME[f.domaene] || WEITERE,   /* I172e : jamais le code brut du domaine */ postenId: e.engagementId, segment: f.segment && f.segment.bis > f.segment.von ? f.segment : e.segment }));
    if (!signale.length) continue;
    const z = expositionZusammenfassung(posten, signale);
    if (!z.exposition.direktMinuten) continue;
    schichten.push({ engagementId: e.engagementId, baustelle: txt(e.baustelle), wann: zeitText(e.segment), minuten: z.exposition.direktMinuten,
      ursachen: z.exposition.ursachen, bestEinzeln: z.bestEinzeln, alle: z.alle.gewinn, meldungen: signale.length, text: z.text });
  }
  if (!gelesenIrgendwo) return { gelesen: false, text: `${NICHT_GELESEN_TEXT}${nichtGelesen.size ? ` · ${[...nichtGelesen].sort().map((n) => `${n} nicht gelesen`).join(" · ")}` : ""}` };
  const minuten = schichten.reduce((s, x) => s + x.minuten, 0);
  const ng = [...nichtGelesen].sort();
  const text = `Exposition (Einheit: Schicht, jede Stunde einmal): ${stundenText(minuten)} bedroht in ${schichten.length} Schicht${schichten.length === 1 ? "" : "en"}`
    + (ng.length ? ` · ${ng.map((n) => `${n} nicht gelesen`).join(" · ")}` : "");
  return { gelesen: true, schichten, minuten, nichtGelesen: ng, text };
}

/** La semaine réelle (état de l'app déjà chargé) → { aus:true } | expositionAusLauf(…). `lesen` = injecté par les bancs. */
export function expositionEchtLesen(stand, { heute = "", lesen = lauf } = {}) {
  if (!expositionEchtAn()) return { aus: true };
  let l = null;
  try { l = stand ? lesen(stand, { heute }) : null; } catch { l = null; }
  return { aus: false, ...expositionAusLauf(l) };
}
