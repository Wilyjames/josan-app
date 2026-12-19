// ============================================================
//  V2-MZ · LOT C · C (18.12, plan 1217, concept 5.2, E1-176) — « un clic sur le véhicule affiche tous les trajets qui en
//  dépendent ». Le moteur existait (dossier/graph.js wasHaengtAb) ; ici le modèle de l'écran, PUR (aucun React, aucune
//  lecture, aucune écriture), sur la COPIE du ch. 09 (kriseWelt) et le plan choisi (P0 · P1 · P2) :
//   · une Fahrt par Einsatz (Hin- und Rückfahrt de la Schicht) : nœud « fahrt:<Einsatz> » ;
//   · relations : fahrt → fahrzeug « faehrt_mit » (le véhicule que gesamtPruefen a mis sur l'Einsatz) ;
//     fahrt → fahrzeug « kandidat » (admis pour l'Einsatz, pas mis : réserve, location, atelier) ;
//     person → fahrt « mitfahrer » (l'équipe mise sur l'Einsatz) ;
//   · le véhicule cliqué : wasHaengtAb(g, fahrzeug, { zielArt: "fahrt" }) — sens retour, mêmes relations, sans boucle ;
//     chaque Fahrt garde le chemin (ids de relation) qui y mène : le graphe reste lisible en liste.
//  Un véhicule à l'atelier : ses Fahrten « fallen aus » (rien n'est changé dans le Fuhrpark). Profil sans droit : les
//  Mitfahrer sont « nicht freigegeben ». Clé concept:v2_warum_1218 (lue par l'écran, pas ici).
// ============================================================
import { beziehung, knoten } from "../../dossier/beziehung.js";
import { graphBauen, wasHaengtAb } from "../../dossier/graph.js";
import { mitOptionen } from "../../szenario/krise.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";
import { kriseWelt, OPTIONEN, PLAENE, TAG_TEXT } from "../kriseWelt.js";
import { NICHT_FREIGEGEBEN } from "./dossier.js";

const STATUS_TEXT = { verfuegbar: "verfügbar", werkstatt: "in der Werkstatt" };

/** Le monde du plan (copie) et le résultat de gesamtPruefen : { welt, ergebnis, engagements }. */
export function planWelt(planId = "P1") {
  const p = PLAENE[planId];
  if (!p) throw new TypeError(`Plan unbekannt: ${planId}`);
  const opts = OPTIONEN.filter((o) => p.optionen.includes(o.id));
  const welt = mitOptionen(kriseWelt(), opts, { nur: p.engagements });
  return { welt, ergebnis: gesamtPruefen(welt), engagements: [...p.engagements] };
}

/** Les relations de la copie pour un plan (ordre stable). */
export function fahrtBeziehungen(planId = "P1") {
  const { welt, ergebnis, engagements } = planWelt(planId);
  const out = [];
  for (const e of welt.engagements.filter((x) => engagements.includes(x.engagementId))) {
    const seg = { von: e.segment.von, bis: e.segment.bis };
    const fahrt = { art: "fahrt", id: e.engagementId };
    const zu = ergebnis.zuteilungen.filter((z) => z.engagementId === e.engagementId);
    const fz = zu.find((z) => z.rolle === "fahrzeug");
    if (fz) out.push(beziehung({ von: fahrt, nach: { art: "fahrzeug", id: fz.ressourceId }, typ: "faehrt_mit", segment: seg, quelle: "Fahrzeug-Zuordnungen", pruefung: "offen", merkmale: { kopie: true } }));
    for (const f of welt.fahrzeug.fahrzeuge) {
      const eig = f.eigenschaften || {};
      if ((fz && f.id === fz.ressourceId) || !(eig.zulaessigFuer || []).includes(e.engagementId)) continue;
      out.push(beziehung({ von: fahrt, nach: { art: "fahrzeug", id: f.id }, typ: "kandidat", bindung: "alternativ", gruppe: `fahrt|${e.engagementId}`, segment: seg, quelle: "Fahrzeuge", pruefung: "geprueft" }));
    }
    for (const z of zu.filter((x) => x.rolle !== "fahrzeug")) {
      out.push(beziehung({ von: { art: "person", id: z.ressourceId }, nach: fahrt, typ: "mitfahrer", segment: seg, quelle: "Wochenplan", pruefung: z.sicher ? "geprueft" : "offen", merkmale: { rolle: z.rolle } }));
    }
  }
  return out;
}

/** Les véhicules du plan : [{ id, status, text }] (le texte dit l'atelier, la réserve, la location). */
export function fahrzeugeImPlan(planId = "P1") {
  return planWelt(planId).welt.fahrzeug.fahrzeuge.map((f) => {
    const eig = f.eigenschaften || {};
    const art = eig.extern ? "Mietwagen" : eig.reserve ? "Reserve" : null;
    return { id: f.id, status: eig.status || "unbekannt", text: [STATUS_TEXT[eig.status] || "Status nicht gelesen", art].filter(Boolean).join(" · ") };
  });
}

/**
 * « Welche Fahrten hängen an diesem Fahrzeug? » → { fahrzeug, status, text, fahrten: [{ knoten, engagementId, zeit, wie,
 * mitfahrer: [text], pfad: [bzId] }] }. Ordre : Einsatz. `darf` false : Mitfahrer « nicht freigegeben ».
 */
export function fahrtenVon(fahrzeugId, { planId = "P1", darf = true } = {}) {
  const liste = fahrtBeziehungen(planId);
  const g = graphBauen(liste);
  const r = wasHaengtAb(g, knoten("fahrzeug", fahrzeugId), { zielArt: "fahrt" });
  const fz = fahrzeugeImPlan(planId).find((f) => f.id === fahrzeugId) || { id: fahrzeugId, status: "unbekannt", text: "nicht im Plan" };
  const fahrten = r.betroffen.map((k) => {
    const engagementId = k.slice("fahrt:".length);
    const pfad = r.pfade[k][0] || [];
    const typ = g.kanten.get(pfad[pfad.length - 1]).typ;   // la relation qui touche la Fahrt (sens retour : la dernière)
    const wie = fz.status === "werkstatt" ? "fällt aus: Fahrzeug in der Werkstatt"
      : typ === "faehrt_mit" ? "eingeteilt (Kopie)" : "könnte fahren (nicht eingeteilt)";
    const mit = liste.filter((b) => b.typ === "mitfahrer" && b.nach.id === engagementId)
      .map((b) => `${b.merkmale.rolle} · ${darf ? b.von.id : NICHT_FREIGEGEBEN}`).sort();
    return { knoten: k, engagementId, fahrt: `Fahrt ${engagementId}`, zeit: TAG_TEXT, wie, mitfahrer: typ === "faehrt_mit" ? mit : [], pfad };
  }).sort((a, b) => (a.engagementId < b.engagementId ? -1 : 1));
  return { fahrzeug: String(fahrzeugId), status: fz.status, text: fz.text, fahrten };
}
