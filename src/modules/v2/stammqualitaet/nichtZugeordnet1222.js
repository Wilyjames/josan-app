// ============================================================
//  V2 · STAMMQUALITÄT · nichtZugeordnet1222.js (C2-KONZEPT-RESTE P6c, concept 5.4) — LES QUANTITÉS « NICHT ZUGEORDNET ».
//  « Les quantités restent dans la catégorie „nicht zugeordnet“, avec les candidats, la pièce manquante et la fonction chargée
//  de lever le doute » ; un homonyme ne suffit jamais à fusionner. Trois familles :
//   · Schichten → projet : « mehrdeutig » (plusieurs Lose ou projets répondent) et « ohne Projekt » (aucun ne répond) ;
//   · Personen : dossier/identitaet.js#mengenZuordnen (id natif = eindeutig ; nom seul = zu bestätigen ; homonymes = offen) ;
//   · Fahrzeuge : dossier/lesen/fuhrpark.js (affectation sans Personalnummer).
//  Une source non lue → `null` et « nicht gelesen », jamais 0. PUR : aucune lecture, aucune écriture, aucun montant.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { mengenZuordnen } from "../dossier/identitaet.js";
import { fuhrparkLesen } from "../dossier/lesen/fuhrpark.js";

export const V2_NICHT_ZUGEORDNET = "concept:v2_nicht_zugeordnet_1222";
export const nichtZugeordnetAn = () => { try { return schalterAn(V2_NICHT_ZUGEORDNET) === true; } catch { return false; } };
/** Combien de semaines en arrière compter (l'à-venir entier s'y ajoute). */
export const RUECKBLICK_WOCHEN = 4;

const txt = (v) => (v == null ? "" : String(v)).trim();
const r2 = (n) => Math.round(n * 100) / 100;
const FEHLT = Object.freeze({
  mehrdeutig: { titel: "Mehrere Projekte oder Lose passen", fehlt: "eindeutige Projekt- oder Los-Nummer in der Schicht", zustaendig: "Projektmanager", ziel: Object.freeze({ view: "plan", anker: "plan" }) },
  kein_projekt: { titel: "Kein Projekt passt", fehlt: "Projekt-Nummer in der Schicht oder die Baustelle im Projekt", zustaendig: "Projektmanager", ziel: Object.freeze({ view: "plan", anker: "plan" }) },
});

function schichtGruppe(art, schichten) {
  const je = new Map();
  for (const s of schichten.filter((x) => x.art === art)) {
    const k = `${s.baustelle}|${s.kandidaten.join("|")}`;
    const g = je.get(k) || { baustelle: s.baustelle, kandidaten: s.kandidaten, schichten: 0, stunden: 0, ohneZeit: 0, von: s.datum, bis: s.datum };
    g.schichten += 1; g.stunden = r2(g.stunden + s.stunden); g.ohneZeit += s.ohneZeit;
    if (s.datum < g.von) g.von = s.datum; if (s.datum > g.bis) g.bis = s.datum;
    je.set(k, g);
  }
  const faelle = [...je.values()].sort((a, b) => b.stunden - a.stunden || a.baustelle.localeCompare(b.baustelle));
  return { art, ...FEHLT[art], schichten: faelle.reduce((n, g) => n + g.schichten, 0), stunden: r2(faelle.reduce((n, g) => n + g.stunden, 0)), ohneZeit: faelle.reduce((n, g) => n + g.ohneZeit, 0), faelle };
}

/** @param zeilen résultat de src/lib/v2NichtZugeordnet1222.js, ou null (non lu) ; mitarbeiter, zuordnungen : listes ou null. */
export function nichtZugeordnet({ zeilen = null, mitarbeiter = null, zuordnungen = null } = {}) {
  const plan = !!zeilen && Array.isArray(zeilen.schichten);
  const projekte = plan && zeilen.projekteGelesen === true ? {
    gesamtStunden: r2(zeilen.schichten.reduce((n, s) => n + s.stunden, 0)), gesamtSchichten: zeilen.schichten.length,
    gruppen: ["mehrdeutig", "kein_projekt"].map((a) => schichtGruppe(a, zeilen.schichten)),
  } : null;
  let personen = null;
  if (plan && Array.isArray(mitarbeiter)) {
    const kand = mitarbeiter.filter((m) => m && txt(m.id)).map((m) => ({ art: "person", id: txt(m.id), name: txt(m.name) }));
    const m = mengenZuordnen((zeilen.personen || []).filter((p) => p.maId || p.name).map((p) => ({ merkmal: { id: p.maId, name: p.name }, menge: p.stunden })), kand);
    const summe = (art) => { const l = m.nichtZugeordnet.faelle.filter((f) => f.zuordnung.art === art); return { stunden: r2(l.reduce((n, f) => n + f.menge, 0)), einsaetze: l.length, namen: [...new Set(l.map((f) => f.merkmal.name).filter(Boolean))].sort() }; };
    personen = { nurName: summe("vorschlag"), mehrere: summe("nicht_zugeordnet"), unbekannt: summe("unbekannt"), fehlt: "Personalnummer", zustaendig: "Disposition" };
  }
  const fz = fuhrparkLesen(Array.isArray(zuordnungen) ? zuordnungen : null);
  const fahrzeuge = fz.zustand === "gelesen" ? { anzahl: fz.nichtZugeordnet.length, fehlt: "Personalnummer", zustaendig: "Fuhrpark" } : null;
  return { projekte, personen, fahrzeuge };
}

const zahl = (n) => String(r2(n)).replace(".", ",");
/** Une phrase : ce qui manque d'abord. Rien de lu → « nicht gelesen ». */
export function kopfSatz(r) {
  if (!r || !r.projekte) return "Projekt-Zuordnung der Schichten: nicht gelesen.";
  const [m, k] = r.projekte.gruppen, h = r2(m.stunden + k.stunden), n = m.schichten + k.schichten;
  if (!n) return "Jede gelesene Schicht gehört zu genau einem Projekt.";
  return `${zahl(h)} von ${zahl(r.projekte.gesamtStunden)} geplanten Stunden sind keinem Projekt sicher zugeordnet (${n} von ${r.projekte.gesamtSchichten} Schichten).`;
}
export const stundenText = (n) => `${zahl(n)} Std.`;
