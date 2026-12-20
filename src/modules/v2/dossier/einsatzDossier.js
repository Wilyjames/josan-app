// ============================================================
//  V2 · DOSSIER (T-A, 16.12.2026) · einsatzDossier.js — LE DOSSIER D'ENGAGEMENT (lot L1, concept 5.1-5.3, 6.7, 17.1).
//  Un Bedarf (kern) → des postes individuels datés, chacun avec ses relations (personne, véhicule, lit, article, bureau),
//  parcourues dans les deux sens, l'exposition commune des alertes et un Verdikt du kern (domaine « dossier »).
//  Ce module NE décide PAS de la faisabilité (L2 : R-B personnel, R-C ressources) : il rassemble les dépendances
//  datées et dit ce qui est vérifié, ouvert, inconnu ou non lu. Règles du verdict :
//   · une source obligatoire « nicht gelesen » → jamais « bereit » (kern, règle 1) ;
//   · un poste obligatoire sans personne reliée → `fehlend` ; équipe indivisible → toute l'équipe est empêchée (règle 2) ;
//   · une relation obligatoire non vérifiée ou provisoire → « zu_bestaetigen » ; un groupe d'alternatives suffit
//     dès qu'UNE relation du groupe est vérifiée ;
//   · une exposition active (signal) → « zu_bestaetigen » avec les heures distinctes (union, règle 4) ;
//   · « nicht_moeglich » seulement si l'appelant fournit une incompatibilité démontrée (`unmoeglich`), jamais déduit ici.
//  PUR : importe le kern et les modules purs du dossier.
// ============================================================
import { verdikt, GRUND, datenFehlen } from "../kern/verdikt.js";
import { istSegment, stundenText, minutenEinmal } from "../kern/zeit.js";
import { knoten } from "./beziehung.js";
import { graphBauen, abhaengigkeiten, hinUndZurueck } from "./graph.js";
import { exposition } from "./segmente.js";

export const DOMAENE = "dossier";
const txt = (v) => (v == null ? "" : String(v)).trim();

/**
 * Développe un Bedarf en postes individuels : « 3 SI » = trois postes. Id stable « <engagementId>|<funktion>|<n> ».
 * Équipe : `team` du poste, sinon (service indivisible, teilbar absent = false, décision R-A) l'engagement entier.
 */
export function postenAusBedarf(bedarf) {
  const out = [];
  const zaehler = {};
  for (const p of (bedarf && bedarf.posten) || []) {
    for (let i = 0; i < (p.anzahl || 0); i += 1) {
      zaehler[p.funktion] = (zaehler[p.funktion] || 0) + 1;
      out.push({
        id: `${txt(bedarf.engagementId)}|${txt(p.funktion)}|${zaehler[p.funktion]}`, engagementId: txt(bedarf.engagementId),
        baustelle: txt(bedarf.baustelle), funktion: txt(p.funktion), segment: bedarf.segment, pflicht: p.pflicht !== false,
        teilbar: bedarf.teilbar === true, team: bedarf.teilbar === true ? (txt(p.team) || null) : (txt(p.team) || txt(bedarf.engagementId)),
      });
    }
  }
  return out;
}

const postenKnoten = (p) => knoten("posten", p.id);

function bindungErfuellt(kanten) {
  // pflicht : toutes vérifiées ; alternativ : au moins une vérifiée par groupe ; fakultativ : ignorée ; provisorisch : jamais vérifiée.
  const offen = [];
  const gruppen = {};
  for (const b of kanten) {
    if (b.bindung === "fakultativ") continue;
    if (b.bindung === "alternativ") { (gruppen[b.gruppe] = gruppen[b.gruppe] || []).push(b); continue; }
    if (b.bindung === "provisorisch" || b.pruefung !== "geprueft") offen.push(b);
  }
  for (const [g, l] of Object.entries(gruppen)) if (!l.some((b) => b.pruefung === "geprueft")) offen.push({ ...l[0], gruppe: g, alternativen: l.map((x) => x.id) });
  return offen;
}

/**
 * @param o.bedarf        Bedarf du kern
 * @param o.beziehungen   relations datées (beziehung.js), toutes sources réunies
 * @param o.quellen       { wochenplan: "gelesen"|"nicht gelesen", fuhrpark: …, unterkunft: …, lager: …, … }
 * @param o.pflichtQuellen noms des sources obligatoires pour ce dossier (défaut : toutes celles de `quellen`)
 * @param o.signale       alertes (segmente.js) ; postenId = id de poste, team = engagementId pour l'équipe
 * @param o.fenster       fenêtre de lecture des relations (défaut : le segment du Bedarf) — un lit pris après la mission
 *                        demande une fenêtre élargie, fournie par l'appelant (aucune nuit déduite d'office, ch. 9.1)
 * @param o.fehlendeDaten  [« Daten fehlen: … »] à reporter
 * @param o.unmoeglich    [{ code, text }] incompatibilités démontrées par un moteur L2 (sinon jamais nicht_moeglich)
 */
export function einsatzDossier({ bedarf, beziehungen = [], quellen = {}, pflichtQuellen = null, signale = [], fenster = null, fehlendeDaten = [], unmoeglich = [] } = {}) {
  if (!bedarf || !istSegment(bedarf.segment)) throw new TypeError("Einsatzdossier: Bedarf mit gültigem Segment nötig");
  const posten = postenAusBedarf(bedarf);
  const g = graphBauen(beziehungen);
  const f = fenster && istSegment(fenster) ? fenster : bedarf.segment;
  const pflicht = pflichtQuellen || Object.keys(quellen);
  const q = {};
  for (const k of pflicht) q[k] = quellen[k] === "gelesen" ? "gelesen" : "nicht gelesen";

  const gruende = [], fehlend = [];
  const postenAus = posten.map((p) => {
    const k = postenKnoten(p);
    const direkt = (g.aus.get(k) || []).map((id) => g.kanten.get(id)).filter((b) => b && (!f || b.segment.von < f.bis) && (b.segment.bis == null || b.segment.bis > f.von));
    // « person-unbestimmt » (un nom sans identifiant, lesen/wochenplan.js) : le poste est tenu mais l'identité reste à
    // confirmer — relation « offen », donc « zu bestätigen » ; jamais compté comme poste manquant.
    const personen = direkt.filter((b) => b.nach.art === "person" || b.nach.art === "person-unbestimmt");
    const alle = abhaengigkeiten(g, k, { richtung: "vor", fenster: f });
    const kanten = alle.kanten.map((id) => g.kanten.get(id));
    const pruefen = hinUndZurueck(g, k, { fenster: f });
    return { ...p, knoten: k, personen: personen.map((b) => `${b.nach.art}:${b.nach.id}`), erreicht: alle.erreicht, pfade: alle.pfade,
      offeneBindungen: bindungErfuellt(kanten).map((b) => ({ id: b.id, typ: b.typ, bindung: b.bindung, pruefung: b.pruefung, quelle: b.quelle, alternativen: b.alternativen || null })),
      hinUndZurueck: pruefen };
  });

  // Postes non pourvus → fehlend ; équipe indivisible → toute l'équipe empêchée.
  const leer = postenAus.filter((p) => p.pflicht && !p.personen.length);
  const jeFunktion = {};
  for (const p of leer) jeFunktion[p.funktion] = (jeFunktion[p.funktion] || 0) + 1;
  for (const [funktion, anzahl] of Object.entries(jeFunktion).sort()) {
    fehlend.push({ funktion, segment: { von: bedarf.segment.von, bis: bedarf.segment.bis }, anzahl });
    gruende.push({ code: GRUND.FEHLT, text: `Es fehlt ${anzahl}× ${funktion} (${stundenText(bedarf.segment.bis - bedarf.segment.von)} je Posten).`, quelle: "dossier" });
  }
  const teamsLeer = [...new Set(leer.map((p) => p.team).filter(Boolean))].sort();
  for (const t of teamsLeer) {
    const im = postenAus.filter((p) => p.team === t);
    const min = minutenEinmal([bedarf.segment]) * im.length;
    gruende.push({ code: GRUND.TEAM_UNVOLLSTAENDIG, text: `Team unvollständig: ${im.length} Posten stehen zusammen still (${stundenText(min)}).`, quelle: "dossier" });
  }
  // Relations obligatoires non vérifiées.
  const offenB = postenAus.flatMap((p) => p.offeneBindungen.map((b) => ({ ...b, posten: p.id })));
  const offenIds = [...new Set(offenB.map((b) => b.id))];
  if (offenIds.length) gruende.push({ code: "BINDUNG_OFFEN", text: `${offenIds.length} Abhängigkeit${offenIds.length === 1 ? "" : "en"} noch nicht bestätigt.`, quelle: "dossier" });
  // Exposition commune.
  const expo = exposition(posten, signale);
  if (expo.direktMinuten > 0) {
    const n = expo.ursachen.length;
    gruende.push({ code: "EXPONIERT", text: `${stundenText(expo.direktMinuten)} bedroht (${n} ${n === 1 ? "Ursache" : "Ursachen"}, jede Stunde einmal gezählt).`, quelle: "segmente" });
  }
  if (expo.offen.anzahl) gruende.push({ code: "SIGNAL_OHNE_POSTEN", text: `${expo.offen.anzahl} Meldung${expo.offen.anzahl === 1 ? "" : "en"} noch keinem Posten zugeordnet.`, quelle: "segmente" });
  if (fehlendeDaten.length) gruende.push(datenFehlen(fehlendeDaten, "dossier"));
  for (const u of unmoeglich) gruende.push({ code: txt(u.code) || "UNMOEGLICH", text: txt(u.text), quelle: txt(u.quelle) || "l2" });

  const zustand = unmoeglich.length ? "nicht_moeglich"
    : (fehlend.length || offenIds.length || expo.direktMinuten > 0 || expo.offen.anzahl || fehlendeDaten.length) ? "zu_bestaetigen" : "bereit";
  const v = verdikt({ engagementId: bedarf.engagementId, segment: bedarf.segment, domaene: DOMAENE, zustand, gruende, fehlend, quellen: q });
  return {
    engagementId: txt(bedarf.engagementId), baustelle: txt(bedarf.baustelle), segment: bedarf.segment, fenster: f,
    posten: postenAus, exposition: expo, verdikt: v, kopie: true,
    abhaengigkeitenGleich: postenAus.every((p) => p.hinUndZurueck.gleich),
  };
}
