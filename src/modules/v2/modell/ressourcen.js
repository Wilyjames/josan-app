// ============================================================
//  V2 · MODELL · ressourcen.js (fenêtre V2, Lot F4, 18.12.2026) — MATÉRIEL PAR NUMÉRO D'INVENTAIRE, SOURCE DE LA DURÉE DE
//  TRAJET, NUITS INUTILISÉES, PRÉFÉRENCES APRÈS LES OBLIGATIONS.
//  Concept V2 : 5.1 (Matériel « article, quantité ou numéro de série, site, état, réservation, retour attendu » ; « un
//  équipement retourné peut nécessiter un contrôle ou un transport avant réemploi »), 7.3 (contraintes bloquantes et
//  préférences : continuité de l'équipe, équilibre de charge, réserve de compétences rares, moins de km, moins de nuits
//  vides ; « Aucune préférence ne lève une contrainte obligatoire »), 8.4 (préparation + trajet avant la prise de poste).
//  Étude V2·1 : E1-254, E1-255, E1-256, E1-257, E1-258, E1-261.
//
//  Ce fichier ne remplace aucun moteur de ressourcen/ (stock interchangeable, véhicules, lits) : il ajoute ce qui y manque.
//  Une donnée absente reste « nicht gemessen » / « nicht gelesen » ; jamais 0, jamais « possible ».
//  PUR : importe seulement le kern.
// ============================================================
import { istSegment, ueberlappt, aufenthaltNaechte, istIsoTag, stundenText } from "../kern/zeit.js"; import { ZUSTAENDE } from "../kern/vertrag.js";

const [BEREIT, ZU_BESTAETIGEN, NICHT_MOEGLICH] = ZUSTAENDE;
const txt = (v) => (v == null ? "" : String(v)).trim();
const istObjekt = (o) => !!o && typeof o === "object" && !Array.isArray(o);
const ganz = (n) => Number.isInteger(n) && n >= 0;
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// ------------------------------------------------------------
//  1. Matériel individualisé : chaque unité par son numéro d'inventaire (5.1, 7.8)
// ------------------------------------------------------------
export const INVENTAR_ZUSTAENDE = Object.freeze(["einsatzbereit", "defekt", "in_pruefung"]);

/**
 * @param einheiten [{ inventarNr, artikel, ort, zustand?, reserviert?: [{ engagementId, segment }],
 *                     rueckgabe?: { erwartet: minute, pruefungMin?: n, transportMin?: n } }]
 * @param anfrage   { engagementId, artikel, anzahl, segment, ort }
 * @returns { zustand, gewaehlt: [inventarNr], vorbehalt: [{ inventarNr, text }], fehlen, gruende: [text] }
 *  Ordre de choix (déterministe) : sur place et sûre, puis sûre ailleurs (transport à confirmer), puis à confirmer ;
 *  à égalité, numéro d'inventaire croissant. Une unité défectueuse, déjà réservée sur l'intervalle ou dont le retour
 *  (+ contrôle + transport) finit après le début n'est jamais prise.
 */
export function inventarPruefen(einheiten = [], anfrage = {}) {
  const gruende = [];
  if (!istObjekt(anfrage) || !txt(anfrage.artikel) || !istSegment(anfrage.segment) || !Number.isInteger(anfrage.anzahl) || anfrage.anzahl < 1) {
    return { zustand: ZU_BESTAETIGEN, gewaehlt: [], vorbehalt: [], fehlen: null, gruende: ["Anfrage unvollständig: Artikel, Anzahl und Zeitfenster nötig"] };
  }
  if (!Array.isArray(einheiten)) return { zustand: ZU_BESTAETIGEN, gewaehlt: [], vorbehalt: [], fehlen: null, gruende: ["Inventar nicht gelesen"] };
  const kandidaten = [];
  const nrGesehen = new Set();
  for (const e of einheiten) {
    if (!istObjekt(e) || !txt(e.inventarNr) || txt(e.artikel) !== txt(anfrage.artikel)) continue;
    const nr = txt(e.inventarNr);
    if (nrGesehen.has(nr)) { gruende.push(`Inventarnummer ${nr} doppelt – nur einmal gezählt`); continue; }
    nrGesehen.add(nr);
    if (e.zustand === "defekt") continue;
    if ((Array.isArray(e.reserviert) ? e.reserviert : []).some((r) => istObjekt(r) && istSegment(r.segment) && ueberlappt(r.segment, anfrage.segment) && txt(r.engagementId) !== txt(anfrage.engagementId))) continue;
    const vorbehalt = [];
    let rang = 0;
    if (!INVENTAR_ZUSTAENDE.includes(e.zustand)) { vorbehalt.push("Zustand nicht gelesen"); rang = 2; }
    else if (e.zustand === "in_pruefung") { vorbehalt.push("in Prüfung"); rang = 2; }
    const rg = istObjekt(e.rueckgabe) ? e.rueckgabe : null;
    if (rg) {
      if (!Number.isInteger(rg.erwartet)) { vorbehalt.push("Rückgabe erwartet, Zeitpunkt unbekannt"); rang = 2; }
      else {
        const pruef = ganz(rg.pruefungMin) ? rg.pruefungMin : null, trans = ganz(rg.transportMin) ? rg.transportMin : null;
        if (pruef == null || trans == null) { vorbehalt.push("Rückgabe erwartet, Prüf- oder Transportdauer nicht gemessen"); rang = 2; }
        if (rg.erwartet + (pruef || 0) + (trans || 0) > anfrage.segment.von) continue;
      }
    }
    if (txt(e.ort) && txt(anfrage.ort) && txt(e.ort) !== txt(anfrage.ort)) { vorbehalt.push(`steht in ${txt(e.ort)} – Transport bestätigen`); rang = Math.max(rang, 1); }
    else if (!txt(e.ort)) { vorbehalt.push("Standort nicht gelesen"); rang = 2; }
    kandidaten.push({ nr, rang, vorbehalt });
  }
  kandidaten.sort((a, b) => a.rang - b.rang || cmp(a.nr, b.nr));
  const gewaehlt = kandidaten.slice(0, anfrage.anzahl);
  const fehlen = Math.max(0, anfrage.anzahl - gewaehlt.length);
  const zustand = fehlen > 0 ? NICHT_MOEGLICH : gewaehlt.some((k) => k.rang > 0) ? ZU_BESTAETIGEN : BEREIT;
  if (fehlen) gruende.push(`${fehlen} ${txt(anfrage.artikel)} fehlen über den ganzen Einsatz`);
  return { zustand, gewaehlt: gewaehlt.map((k) => k.nr), vorbehalt: gewaehlt.filter((k) => k.vorbehalt.length).map((k) => ({ inventarNr: k.nr, text: k.vorbehalt.join(" · ") })), fehlen, gruende };
}

// ------------------------------------------------------------
//  2. La durée de trajet et sa source (7.3 Trajet, 8.4)
// ------------------------------------------------------------
export const FAHRZEIT_QUELLEN = Object.freeze(["gemessen", "planwert"]);
export const FAHRZEIT_QUELLE_TEXT = Object.freeze({ gemessen: "gemessen", planwert: "Planwert" });

/**
 * @param angaben [{ von, nach, minuten, quelle: gemessen|planwert, stand?: "YYYY-MM-DD" }] — de lieu à lieu (orienté)
 * @returns { minuten, quelle, text } — la mesure prime sur le plan ; la plus récente à égalité ; sinon « nicht gemessen ».
 *  Un lieu inconnu → « Ort nicht bekannt – Fahrten nicht berechenbar » (même texte que modell/auftrag.js ortLesen).
 */
export function fahrzeitLesen(von, nach, angaben = []) {
  if (!txt(von) || !txt(nach)) return { minuten: null, quelle: null, text: "Ort nicht bekannt – Fahrten nicht berechenbar" };
  if (txt(von) === txt(nach)) return { minuten: 0, quelle: "ort", text: "gleicher Ort" };
  const l = (Array.isArray(angaben) ? angaben : []).filter((a) => istObjekt(a) && txt(a.von) === txt(von) && txt(a.nach) === txt(nach)
    && ganz(a.minuten) && FAHRZEIT_QUELLEN.includes(a.quelle))
    .sort((a, b) => FAHRZEIT_QUELLEN.indexOf(a.quelle) - FAHRZEIT_QUELLEN.indexOf(b.quelle)
      || cmp(istIsoTag(b.stand) ? b.stand : "", istIsoTag(a.stand) ? a.stand : "") || a.minuten - b.minuten);
  if (!l.length) return { minuten: null, quelle: null, text: "Fahrzeit nicht gemessen" };
  const a = l[0];
  return { minuten: a.minuten, quelle: a.quelle, text: `${stundenText(a.minuten)} (${FAHRZEIT_QUELLE_TEXT[a.quelle]}${istIsoTag(a.stand) ? `, Stand ${a.stand.split("-").reverse().join(".")}` : ""})` };
}

/**
 * Arrive-t-on à temps ? (préparation + trajet avant la prise de poste, 8.4)
 * @returns { zustand: "ja" | "nein" | "unbekannt", spaetesteAbfahrt, text }
 */
export function rechtzeitig({ frei, beginn, fahrzeit, vorbereitungMin = 0 }) {
  if (!Number.isInteger(frei) || !Number.isInteger(beginn)) return { zustand: "unbekannt", spaetesteAbfahrt: null, text: "Zeitpunkt nicht gelesen" };
  if (!fahrzeit || !ganz(fahrzeit.minuten)) return { zustand: "unbekannt", spaetesteAbfahrt: null, text: (fahrzeit && fahrzeit.text) || "Fahrzeit nicht gemessen" };
  if (!ganz(vorbereitungMin)) return { zustand: "unbekannt", spaetesteAbfahrt: null, text: "Vorbereitungszeit nicht gemessen" };
  const spaetesteAbfahrt = beginn - fahrzeit.minuten;
  const ok = frei + vorbereitungMin <= spaetesteAbfahrt;
  return { zustand: ok ? "ja" : "nein", spaetesteAbfahrt, text: ok ? "rechtzeitig vor Schichtbeginn" : "Vorbereitung und Fahrt passen nicht vor den Schichtbeginn" };
}

// ------------------------------------------------------------
//  3. Les nuits réservées et inutilisées (7.3 Logement « moins de nuits vides »)
// ------------------------------------------------------------
/**
 * @param reservierungen [{ id, bettId, anreise: ISO, abreise: ISO }] — nuits = arrivée incluse, départ exclu (kern)
 * @param belegung       [{ bettId, nacht: ISO }] — les nuits réellement prévues pour une personne
 * @returns { leer: [{ reservierungId, bettId, naechte: [ISO] }], anzahl, ohneReservierung: [{ bettId, nacht }] }
 *  Convention : `abreise` = jour du départ (la nuit précédente est la dernière). La convention de l'Unterkunft
 *  (« bis » = dernière nuit ?) reste à confirmer avec le module ; ici elle est explicite dans le nom du champ.
 */
export function ungenutzteNaechte(reservierungen = [], belegung = []) {
  const belegt = new Set((Array.isArray(belegung) ? belegung : []).filter((b) => istObjekt(b) && txt(b.bettId) && istIsoTag(b.nacht)).map((b) => `${txt(b.bettId)}|${b.nacht}`));
  const reserviert = new Set();
  const leer = [];
  for (const r of Array.isArray(reservierungen) ? reservierungen : []) {
    if (!istObjekt(r) || !txt(r.bettId)) continue;
    const n = aufenthaltNaechte(r.anreise, r.abreise);
    n.forEach((d) => reserviert.add(`${txt(r.bettId)}|${d}`));
    const frei = n.filter((d) => !belegt.has(`${txt(r.bettId)}|${d}`));
    if (frei.length) leer.push({ reservierungId: txt(r.id), bettId: txt(r.bettId), naechte: frei });
  }
  const ohneReservierung = [...belegt].filter((k) => !reserviert.has(k)).sort().map((k) => { const [bettId, nacht] = k.split("|"); return { bettId, nacht }; });
  return { leer, anzahl: leer.reduce((s, x) => s + x.naechte.length, 0), ohneReservierung };
}

// ------------------------------------------------------------
//  4. Les préférences, appliquées seulement après les obligations (7.3, E1-261)
// ------------------------------------------------------------
/**
 * Indicateurs de préférence d'une solution (plus petit = mieux pour chacun ; null = non mesuré, compté en dernier) :
 *  · wechsel        : postes dont la personne change par rapport au plan précédent du même engagement (continuité) ;
 *  · lastSpanne     : écart en minutes entre la personne la plus chargée et la moins chargée parmi celles affectées ;
 *  · seltenVerbraucht : personnes porteuses d'une fonction rare (≤ `seltenGrenze` titulaires) prises pour une autre fonction ;
 *  · km             : kilomètres connus de la solution, null si un trajet n'est pas mesuré ;
 *  · leereNaechte   : nuits réservées inutilisées.
 * @param loesung  { zuteilungen: [{ ressourceId, engagementId, segment, rolle }], km?, leereNaechte? }
 * @param kontext  { vorher: [{ ressourceId, engagementId, rolle }], funktionen: { [ressourceId]: [funktion] }, seltenGrenze = 1 }
 */
export function praeferenzen(loesung = {}, kontext = {}) {
  const z = (Array.isArray(loesung.zuteilungen) ? loesung.zuteilungen : []).filter((x) => istObjekt(x) && txt(x.ressourceId));
  const vorher = new Map((Array.isArray(kontext.vorher) ? kontext.vorher : []).filter(istObjekt).map((v) => [`${txt(v.engagementId)}|${txt(v.rolle)}`, txt(v.ressourceId)]));
  const wechsel = vorher.size ? z.filter((x) => vorher.has(`${txt(x.engagementId)}|${txt(x.rolle)}`) && vorher.get(`${txt(x.engagementId)}|${txt(x.rolle)}`) !== txt(x.ressourceId)).length : null;
  const last = new Map();
  for (const x of z) if (istSegment(x.segment)) last.set(txt(x.ressourceId), (last.get(txt(x.ressourceId)) || 0) + (x.segment.bis - x.segment.von));
  const lasten = [...last.values()];
  const lastSpanne = lasten.length ? Math.max(...lasten) - Math.min(...lasten) : null;
  const funk = istObjekt(kontext.funktionen) ? kontext.funktionen : null;
  let seltenVerbraucht = null;
  if (funk) {
    const grenze = Number.isInteger(kontext.seltenGrenze) ? kontext.seltenGrenze : 1;
    const zaehl = new Map();
    for (const l of Object.values(funk)) for (const f of new Set((Array.isArray(l) ? l : []).map(txt))) zaehl.set(f, (zaehl.get(f) || 0) + 1);
    const selten = new Set([...zaehl].filter(([, n]) => n <= grenze).map(([f]) => f));
    seltenVerbraucht = new Set(z.filter((x) => (funk[txt(x.ressourceId)] || []).map(txt).some((f) => selten.has(f) && f !== txt(x.rolle))).map((x) => txt(x.ressourceId))).size;
  }
  const km = typeof loesung.km === "number" && Number.isFinite(loesung.km) ? loesung.km : null;
  const leereNaechte = ganz(loesung.leereNaechte) ? loesung.leereNaechte : null;
  return { wechsel, lastSpanne, seltenVerbraucht, km, leereNaechte, ...(istObjekt(kontext.readFrom) && kontext.readFrom["fix:v2_fermeture_1219"] === "an" ? { nichtGelesen: Object.freeze({ fahrzeug: "nicht gelesen", material: "nicht gelesen", projekt: "nicht gelesen", buero: "nicht gelesen" }) } : {}) };   // A48 : préférences absentes de l'app, dites, jamais devinées ni classées
}

export const PRAEFERENZ_REIHE = Object.freeze(["wechsel", "seltenVerbraucht", "leereNaechte", "km", "lastSpanne"]);

/**
 * Classe des solutions : D'ABORD par leurs obligations (`pflicht` : vecteur, plus grand = mieux, comparé dans l'ordre),
 * ENSUITE seulement par préférences (PRAEFERENZ_REIHE, plus petit = mieux, non mesuré en dernier), enfin l'ordre d'entrée.
 * Une préférence ne fait jamais passer une solution devant une autre dont les obligations sont meilleures.
 * @param liste [{ pflicht: number[], praeferenz: ReturnType<praeferenzen>, ... }]
 */
export function nachPraeferenz(liste = []) {
  const p = (x, k) => (x && x.praeferenz && typeof x.praeferenz[k] === "number" ? x.praeferenz[k] : Infinity);
  return (Array.isArray(liste) ? liste : []).map((x, i) => ({ x, i })).sort((a, b) => {
    const pa = Array.isArray(a.x && a.x.pflicht) ? a.x.pflicht : [], pb = Array.isArray(b.x && b.x.pflicht) ? b.x.pflicht : [];
    for (let k = 0; k < Math.max(pa.length, pb.length); k += 1) {
      const d = (pb[k] ?? -Infinity) - (pa[k] ?? -Infinity);
      if (d) return d;
    }
    for (const k of PRAEFERENZ_REIHE) {
      const va = p(a.x, k), vb = p(b.x, k);
      if (va !== vb) return va === Infinity ? 1 : vb === Infinity ? -1 : va - vb;
    }
    return a.i - b.i;
  }).map((e) => e.x);
}
