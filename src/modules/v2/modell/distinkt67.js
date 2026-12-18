// ============================================================
//  V2 · MODELL · distinkt67.js (compte 2, fenêtre C2-CHIFFRES, lot 1, 19.12.2026) — HEURES DISTINCTES SANS EFFACER LE
//  TRAVAIL DE CHAQUE SERVICE : CE QUI MANQUAIT À L'EXISTANT (concept 6.7 ; libellé du niveau retenu, concept 6.3).
//
//  Déjà là (non refait, non modifié) : dossier/segmente.js — `exposition` (découpe par poste, union, impact direct et étendu
//  à l'équipe indivisible, par cause, par service, signaux sans poste « offen ») et `expositionZusammenfassung` (« 8 Std.
//  bedroht · 2 Ursachen · 0 Std. … ») ; zeit/zahlen.js `stundenJeDienst` ; bancs dossier/segmente.test.js, zeit.test.js.
//  Ajouté ici :
//   · kennungAufloesen() : « une identité stable à travers les remplacements » — un signal qui nomme l'ancienne affectation
//     (avant un remplacement) est rattaché au poste actuel ; chaîne suivie, boucle détectée (→ « zu klären », jamais deviné) ;
//   · distinkteStunden() : pour CHAQUE service, la liste des MÊMES identifiants de poste et d'engagement (« au clic, les deux
//     responsables voient les mêmes identifiants de vacation »), les identifiants partagés par plusieurs services, le niveau
//     retenu dit en clair (direct / étendu à l'équipe, 6.3), et les agrégats non rapprochés gardés à part, JAMAIS additionnés
//     (« les 107 h et les 176,5 h vues en ligne restent des agrégats distincts tant que ce détail n'est pas rapproché »).
//  Clé : concept:v2_chiffres_1219 (modell/chiffresSchalter.js), livrée AUS ; ce module est PUR et ne la lit pas.
//  PUR : importe seulement dossier/segmente.js et kern.
// ============================================================
import { exposition, expositionZusammenfassung } from "../dossier/segmente.js";
import { stundenText } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const de = (x) => (Math.round(Number(x) * 10) / 10).toLocaleString("de-DE", { maximumFractionDigits: 1 });

/**
 * @param ref       identifiant nommé par le signal (poste ou affectation)
 * @param ersetzt   [{ alt, neu }] : remplacements connus (l'affectation `alt` est devenue `neu`)
 * @returns { id, weg: [..], zuKlaeren: bool }
 */
export function kennungAufloesen(ref, ersetzt = []) {
  const m = new Map((Array.isArray(ersetzt) ? ersetzt : []).filter((e) => e && txt(e.alt) && txt(e.neu)).map((e) => [txt(e.alt), txt(e.neu)]));
  let id = txt(ref);
  const weg = [id];
  while (m.has(id)) {
    id = m.get(id);
    if (weg.includes(id)) return { id: null, weg: [...weg, id], zuKlaeren: true };
    weg.push(id);
  }
  return { id: id || null, weg, zuKlaeren: false };
}

/**
 * @param posten  [{ id, engagementId?, team?, segment, teilbar? }]
 * @param signale [{ id, ursache, dienst, postenId | team, segment }]
 * @param o.ersetzt   remplacements [{ alt, neu }]
 * @param o.aggregate [{ name, stunden }] agrégats vus ailleurs, non rapprochés au poste
 * @returns { exposition, jeDienst: { [dienst]: { minuten, posten: [ids], engagements: [ids] } }, gemeinsam: [ids de poste
 *   touchés par ≥ 2 services], niveau: { direktMinuten, erweitertMinuten, text }, zuKlaeren: [ids de signaux], aggregate, text }
 */
export function distinkteStunden(posten = [], signale = [], { ersetzt = [], aggregate = [] } = {}) {
  const zuKlaeren = [];
  const S = (Array.isArray(signale) ? signale : []).filter(Boolean).map((s) => {
    if (!txt(s.postenId)) return s;
    const k = kennungAufloesen(s.postenId, ersetzt);
    if (k.zuKlaeren) { zuKlaeren.push(txt(s.id)); return { ...s, postenId: null, team: null }; }
    return { ...s, postenId: k.id };
  });
  const zus = expositionZusammenfassung(posten, S);
  const e = zus.exposition;
  const P = new Map((Array.isArray(posten) ? posten : []).filter((p) => p && txt(p.id)).map((p) => [txt(p.id), p]));
  const jeDienst = {};
  const dienstVon = (s) => txt(s.dienst) || txt(s.ursache);
  for (const s of S) {
    const ziel = txt(s.postenId) ? [txt(s.postenId)] : txt(s.team) ? [...P.values()].filter((p) => txt(p.team) === txt(s.team)).map((p) => txt(p.id)) : [];
    for (const id of ziel) {
      if (!P.has(id) || !(e.jePosten[id] && e.jePosten[id].direkt.length)) continue;
      const d = dienstVon(s);
      const x = jeDienst[d] || (jeDienst[d] = { minuten: e.jeDienst[d] || 0, posten: new Set(), engagements: new Set() });
      x.posten.add(id);
      if (txt(P.get(id).engagementId)) x.engagements.add(txt(P.get(id).engagementId));
    }
  }
  const out = {};
  for (const d of Object.keys(jeDienst).sort()) out[d] = { minuten: jeDienst[d].minuten, posten: [...jeDienst[d].posten].sort(), engagements: [...jeDienst[d].engagements].sort() };
  const zaehl = new Map();
  for (const x of Object.values(out)) for (const id of x.posten) zaehl.set(id, (zaehl.get(id) || 0) + 1);
  const gemeinsam = [...zaehl].filter(([, n]) => n > 1).map(([id]) => id).sort();
  const nurTeam = e.erweitertMinuten - e.direktMinuten;
  const niveau = { direktMinuten: e.direktMinuten, erweitertMinuten: e.erweitertMinuten,
    text: nurTeam > 0 ? `direkt ${stundenText(e.direktMinuten)} · auf das ganze Team erweitert ${stundenText(e.erweitertMinuten)}` : `direkt ${stundenText(e.direktMinuten)} (Ebene: Posten)` };
  const agg = (Array.isArray(aggregate) ? aggregate : []).filter((a) => a && txt(a.name) && Number.isFinite(Number(a.stunden)));
  const aggText = agg.length > 1 ? `${agg.map((a) => `${de(a.stunden)} Std. (${txt(a.name)})`).join(" und ")} bleiben getrennte Summen, bis die Schichten abgeglichen sind`
    : agg.length === 1 ? `${de(agg[0].stunden)} Std. (${txt(agg[0].name)}) noch nicht mit den Schichten abgeglichen` : null;
  return { exposition: e, jeDienst: out, gemeinsam, niveau, zuKlaeren: zuKlaeren.sort(),
    aggregate: { liste: agg.map((a) => ({ name: txt(a.name), stunden: Number(a.stunden), abgeglichen: false })), text: aggText },
    text: zus.text };
}
