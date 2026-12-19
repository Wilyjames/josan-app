// ============================================================
//  V2 · REMISE EN SERVICE D'UNE RESSOURCE (plan 1217, compte 2, lot F30 C2-RESSOURCE-RETOUR, 19.12.2026).
//  Concept §16.2 l. 1219 « disponibilité après restitution », §16.3 l. 1234 « temps de remise en service »,
//  §16.7 l. 1270 « date de réemploi », §5 l. 309 « Matériel … retour attendu : contrôle ou transport avant réemploi »,
//  §7.8 l. 555 « une radio de retour … utilisable sur B qu'après contrôle et transfert ». Audit : AUDIT-16.md, lot G4.
//  Clé concept:v2_ressource_rueckkehr_1219, livrée AUS. AUS : `mitRueckkehr` rend EXACTEMENT ses entrées (mêmes
//  références) et `rueckkehrErkennen` ne regarde rien (liste vide).
//
//  LECTURE SEULE des sources que l'app tient déjà ; le calcul se fait sur une COPIE ; aucune écriture, aucun réseau.
//   · Véhicule réparé : statut « werkstatt » posé par une panne (marque `panneWerkstatt` du Fuhrpark, clé
//     business:fz_panne_werkstatt_1213) dont l'Ereignis est « erledigt ». C'est la règle du Fuhrpark lui-même
//     (`fahrzeugeNachReparatur`) : la copie V2 le rend « verfuegbar ». Un « werkstatt » mis à la main n'est JAMAIS
//     libéré (la même règle ne l'écrase pas) : il est seulement dit « Rückkehr nicht gelesen ». « stillgelegt » : rien.
//   · Matériel de retour : des pièces dehors sur une Baustelle X (`jeBaustelle`, calculé par artikelStand) dont le
//     plan à X se termine → de retour au Lager après la fin du dernier jour prévu à X, plus le contrôle et le transport.
//     Sans jour prévu à X à partir du jour du calcul, aucun retour n'est inventé : « Rückgabe nicht gelesen ».
//     Les retours déjà saisis (Rückgabe, defekt_erledigt « repariert ») sont déjà dans le stock d'artikelStand.
//   · Personne de retour : « wieder da » le premier jour non absent qui suit un jour absent. Le juge d'absence de la
//     maison est INJECTÉ (jamais importé : son module tire la paie) ; seul le oui/non compte, l'objet rendu (type,
//     motif) est jeté sans être lu. Jamais de motif : le texte est « wieder da », rien d'autre.
//  PUR (le lecteur de clé de schalterKarte.js est pur).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { tagSegment, plusTage, istIsoTag, istSegment, datumDe } from "./kernBruecke.js";
const personSchluessel = (maId, name) => (maId ? String(maId) : `name:${String(name || "").trim().toLowerCase().replace(/\s+/g, " ")}`); export { personSchluessel as _personSchluesselKopie };   // C2-ROUGES-POSE-N : copie de personal/lesen/planLesen.js personSchluessel (concept 16.1 §1b n°5 : ressourcen → kern seulement) ; égalité prouvée par le banc

export const V2_RUECKKEHR_SCHALTER = "concept:v2_ressource_rueckkehr_1219";
export const rueckkehrAn = () => { try { return schalterAn(V2_RUECKKEHR_SCHALTER) === true; } catch { return false; } };

/** Valeurs par défaut posées (source dans la fiche docs/schalter/concept-v2-ressource-rueckkehr-1219.md). */
export const NACHLAUF = Object.freeze({
  // Fuhrpark logic.js (Werkstatt) : « Zuordnung möglich, Zustand vor Fahrtantritt prüfen » — le contrôle se fait au départ.
  fahrzeug: 0,
  // Concept 5 l. 309 + 7.8 l. 555 (contrôle et transfert avant réemploi) ; le module Material compte à la journée.
  material: 1440,
  // Une personne : aucun délai — elle est là le jour où elle n'est plus absente.
  person: 0,
});

export const RK_TEXT = Object.freeze({
  FAHRZEUG: "Reparatur erledigt — wieder einsatzbereit (Zustand vor Fahrtantritt prüfen)",
  FAHRZEUG_OFFEN: "In der Werkstatt — Rückkehr nicht gelesen",
  MATERIAL: "zurück im Lager nach Kontrolle und Transport",
  MATERIAL_OFFEN: "draußen — Rückgabe nicht gelesen",
  PERSON: "wieder da",
});

const text = (s) => String(s == null ? "" : s).trim();
const norm = (s) => text(s).toLowerCase().replace(/\s+/g, " ");
const R2 = (x) => Math.round(x * 100) / 100;
const OFFEN = 9e12;

function startVon(stichtag) {
  if (!istIsoTag(stichtag)) throw new TypeError("stichtag: AAAA-MM-JJ nötig");
  return tagSegment(stichtag).von;
}

/** Véhicules réparés : [{ typ, id, ab, nachlauf, text, quelle }] + offen [{ typ, id, text }]. */
function fahrzeugeZurueck(fahrzeugeRoh, ereignisse, start) {
  const zurueck = [], offen = [];
  const ev = new Map((Array.isArray(ereignisse) ? ereignisse : []).filter((e) => e && e.id).map((e) => [e.id, e]));
  for (const f of Array.isArray(fahrzeugeRoh) ? fahrzeugeRoh : []) {
    if (!f || !f.id || text(f.status) !== "werkstatt") continue;
    const k = text(f.kennzeichen) || f.id;
    const p = f.panneWerkstatt && f.panneWerkstatt.panneId ? ev.get(f.panneWerkstatt.panneId) : null;
    if (p && p.fahrzeugId === f.id && text(p.typ) === "panne" && p.panneStatus === "erledigt") {
      zurueck.push({ typ: "fahrzeug", id: f.id, ab: start + NACHLAUF.fahrzeug, nachlauf: NACHLAUF.fahrzeug,
        text: `${k}: ${RK_TEXT.FAHRZEUG}`, quelle: "Fahrzeuge (Panne erledigt)" });
    } else offen.push({ typ: "fahrzeug", id: f.id, text: `${k}: ${RK_TEXT.FAHRZEUG_OFFEN}` });
  }
  return { zurueck, offen };
}

/** Matériel dehors dont le plan sur sa Baustelle se termine. `plan` : les réservations datées de TOUTES les Baustellen. */
function materialZurueck(artikel, plan, start) {
  const zurueck = [], offen = [];
  const res = (Array.isArray(plan) ? plan : []).filter((r) => r && r.artikelId && istSegment(r.segment));
  for (const a of Array.isArray(artikel) ? artikel : []) {
    if (!a || !a.id) continue;
    for (const [bs, nRoh] of Object.entries(a.jeBaustelle || {})) {
      const n = R2(Number(nRoh) || 0);
      if (!(n > 0)) continue;
      const tage = res.filter((r) => r.artikelId === a.id && norm(r.baustelle) === norm(bs) && r.segment.bis > start);
      const name = text(a.name) || a.id;
      if (!tage.length) { offen.push({ typ: "material", id: a.id, baustelle: bs, menge: n, text: `${n} × ${name} auf ${bs}: ${RK_TEXT.MATERIAL_OFFEN}` }); continue; }
      const ende = Math.max(...tage.map((r) => r.segment.bis));
      const ab = ende + NACHLAUF.material;
      zurueck.push({ typ: "material", id: a.id, baustelle: bs, menge: n, ab, nachlauf: NACHLAUF.material,
        text: `${n} × ${name} von ${bs}: ${RK_TEXT.MATERIAL}`, quelle: "Material-Bestand + Plan" });
    }
  }
  return { zurueck, offen };
}

/** Personnes de retour. `abwesenheitAm({antraege}, ma, iso)` : juge de la maison, injecté ; seul son oui/non compte. */
function personenZurueck(mitarbeiter, antraege, abwesenheitAm, stichtag, tage) {
  const zurueck = [];
  if (!Array.isArray(mitarbeiter) || !Array.isArray(antraege) || typeof abwesenheitAm !== "function") return { zurueck, gelesen: false };
  const liste = [plusTage(stichtag, -1), ...(Array.isArray(tage) && tage.length ? tage : [stichtag])].filter(istIsoTag);
  for (const ma of mitarbeiter) {
    if (!ma || (!ma.id && !ma.name)) continue;
    const abw = liste.map((iso) => !!abwesenheitAm({ antraege }, ma, iso));   // l'objet rendu n'est pas lu
    for (let i = 1; i < liste.length; i += 1) {
      if (abw[i - 1] && !abw[i] && plusTage(liste[i - 1], 1) === liste[i]) {
        zurueck.push({ typ: "person", id: personSchluessel(ma.id, ma.name), ab: tagSegment(liste[i]).von, abTag: liste[i],
          nachlauf: NACHLAUF.person, text: `${RK_TEXT.PERSON} ab ${datumDe(liste[i])}`, quelle: "Abwesenheiten (nur ob, nie warum)" });
        break;
      }
    }
  }
  return { zurueck, gelesen: true };
}

/**
 * Détecte les retours dans les sources déjà lues. AUS → { zurueck: [], offen: [], quellen: {} }.
 * @param {object} e
 * @param {string} e.stichtag            jour du calcul (Europe/Berlin), « AAAA-MM-JJ »
 * @param {string[]} [e.tage]            jours à juger pour les personnes (sinon le stichtag seul)
 * @param {Array|null} e.fahrzeugeRoh    state:fuhrpark.fahrzeuge (tel que l'app l'a chargé) ; null = non lu
 * @param {Array|null} e.ereignisse      state:fuhrpark.ereignisse ; null = non lu
 * @param {Array|null} e.artikel         artikel V2 (materialAusApp) ; null = non lu
 * @param {Array} e.plan                 réservations datées de TOUTES les Baustellen (materialAusApp sans ohneBaustelle)
 * @param {Array|null} e.mitarbeiter, e.antraege ; e.abwesenheitAm (juge injecté)
 */
export function rueckkehrErkennen(e = {}, { an = rueckkehrAn } = {}) {
  if (!an()) return { zurueck: [], offen: [], quellen: {} };
  const start = startVon(e.stichtag);
  const fzLesbar = Array.isArray(e.fahrzeugeRoh) && Array.isArray(e.ereignisse);
  const fz = fzLesbar ? fahrzeugeZurueck(e.fahrzeugeRoh, e.ereignisse, start) : { zurueck: [], offen: [] };
  const mat = Array.isArray(e.artikel) ? materialZurueck(e.artikel, e.plan, start) : { zurueck: [], offen: [] };
  const ps = personenZurueck(e.mitarbeiter, e.antraege, e.abwesenheitAm, e.stichtag, e.tage);
  return {
    zurueck: [...fz.zurueck, ...mat.zurueck, ...ps.zurueck],
    offen: [...fz.offen, ...mat.offen],
    quellen: {
      Fahrzeuge: fzLesbar ? "gelesen" : "nicht gelesen",
      Material: Array.isArray(e.artikel) ? "gelesen" : "nicht gelesen",
      Abwesenheiten: ps.gelesen ? "gelesen" : "nicht gelesen",
    },
  };
}

/**
 * Les entrées des moteurs V2, sur une COPIE, avec les ressources revenues de nouveau disponibles.
 * AUS → l'objet `eingabe` lui-même (même référence), `rueckkehr` vide.
 * @param {object} eingabe   { fahrzeuge (Ressource[] fahrzeugeAusApp), artikel, reservierungen, personen (Ressource[] personenLesen) }
 * @param {object} erkannt   le résultat de rueckkehrErkennen
 * → { eingabe: copie, rueckkehr: erkannt.zurueck }
 */
export function mitRueckkehr(eingabe, erkannt, { an = rueckkehrAn } = {}) {
  if (!an() || !eingabe || !erkannt || !Array.isArray(erkannt.zurueck) || !erkannt.zurueck.length) return { eingabe, rueckkehr: [] };
  const z = erkannt.zurueck;
  const fzJe = new Map(z.filter((x) => x.typ === "fahrzeug").map((x) => [x.id, x]));
  const psJe = new Map(z.filter((x) => x.typ === "person").map((x) => [x.id, x]));
  const matJe = new Map();
  for (const x of z.filter((y) => y.typ === "material")) (matJe.get(x.id) || matJe.set(x.id, []).get(x.id)).push(x);
  const out = { ...eingabe };
  if (Array.isArray(eingabe.fahrzeuge)) out.fahrzeuge = eingabe.fahrzeuge.map((f) => {
    const r = f && fzJe.get(f.id);
    if (!r) return f;
    const e = f.eigenschaften || {};
    return { ...f, verfuegbar: [{ von: r.ab, bis: OFFEN }], eigenschaften: { ...e, status: "verfuegbar", rueckkehr: { ab: r.ab, text: r.text } } };
  });
  if (Array.isArray(eingabe.artikel)) {
    const extra = [];
    out.artikel = eingabe.artikel.map((a) => {
      const l = a && matJe.get(a.id);
      if (!l) return a;
      const menge = R2(l.reduce((s, x) => s + x.menge, 0));
      // la pièce compte au Lager, mais une consommation datée la tient jusqu'à son retour : rien n'est libre avant `ab`
      for (const x of l) extra.push({ artikelId: a.id, menge: x.menge, segment: { von: 0, bis: x.ab }, baustelle: x.baustelle, engagementId: `rueckkehr:${a.id}:${x.baustelle}` });
      return { ...a, imLager: R2((Number(a.imLager) || 0) + menge), rueckkehr: l.map((x) => ({ ab: x.ab, menge: x.menge, von: x.baustelle })) };
    });
    out.reservierungen = [...(Array.isArray(eingabe.reservierungen) ? eingabe.reservierungen : []), ...extra];
  }
  if (Array.isArray(eingabe.personen)) out.personen = eingabe.personen.map((p) => {
    const r = p && psJe.get(p.id);
    if (!r) return p;
    return { ...p, eigenschaften: { ...(p.eigenschaften || {}), wiederDa: r.abTag } };
  });
  return { eingabe: out, rueckkehr: z };
}
