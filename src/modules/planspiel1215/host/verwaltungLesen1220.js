// ============================================================
//  PS-C4 · 20.12.2026 — LA LECTURE « VERWALTUNG, PSA, SCHULUNGEN » SANS LA PERSONALAKTE
//  (clé fix:planspiel_innen_verwaltung_lesen_1220, AUS par défaut ; fiche docs/schalter/fix-planspiel-innen-verwaltung-lesen-1220.md).
//  Rapport PLANSPIEL-PROD-1220 §2.3 et §4 point 11 : `verwaltungRepository.uebersicht()` fusionne la Personalakte, donc
//  l'hôte ne l'appelait pas et l'intérieur Verwaltung (et la partie PSA de Material) restait vide en prod.
//  Ici : UNE lecture de `state:verwaltung` (le même dépôt clé-valeur, les mêmes droits serveur que l'écran Verwaltung), JAMAIS de
//  `state:personalakte`, et un extrait à LISTE BLANCHE — ni fichier, ni note, ni coût, ni prix, ni fournisseur, ni la remise
//  de PSA à une personne.
//  LECTURE SEULE : aucune écriture, aucun rpc, aucune file d'envoi, aucune minuterie. Aucune paie, aucun Projekte.
//  Lecture non sûre (réseau tombé, droit refusé) → null → la source n'est pas posée → « nicht gelesen » (jamais 0).
//  Une table vide en prod donne un extrait VIDE (« 0 … » réel), pas un défaut.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { darfInnen } from "../lesen/innen/_innen.js";

export const VERWALTUNG_LESEN_SCHALTER = "fix:planspiel_innen_verwaltung_lesen_1220";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const VERWALTUNG_STATE_KEY = "state:verwaltung";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const liste = (v) => (Array.isArray(v) ? v.filter(istObj) : []);
const text = (v) => (typeof v === "string" ? v : v == null ? "" : String(v));
const zahl = (v) => (v == null || text(v) === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const PRUEF_STATUS = ["geprueft", "unklar", "ungueltig"];   // = verwaltung/logic.js PRUEF_STATUS

/** La clé, lue comme toutes les autres (read_from). Seul « an » allume. */
export function verwaltungLesenAn(an = schalterAn) {
  try { return an(VERWALTUNG_LESEN_SCHALTER) === true; } catch { return false; }
}

/** C2-ANSCHLUSS-MITTEL 23.12. : pour quelles fonctions ce papier est demandé, les cases de l'écran « Plansperre — je Funktion » (codes, aucune personne). Rien de réglé : aucun champ. */
const fuerWen = (t) => Object.fromEntries([["verlangtFuer", t.voraussetzungFuerFunktionen], ["hinweisFuer", t.hinweisFuerFunktionen]].filter(([, l]) => Array.isArray(l) && l.length).map(([k, l]) => [k, l.map(text).filter(Boolean)]));

/**
 * L'extrait de `state:verwaltung` que les lecteurs attendent, par LISTE BLANCHE. `roh` = le registre tel que le dépôt le lit.
 * JAMAIS repris : dateiId, fname, notiz, pruefung.notiz (la Personalakte), kosten, betrag, lieferant, thema, ni la remise de PSA
 * à une personne. Les types médicaux, leurs documents, les corbeilles et les lignes supprimées ne sortent pas.
 */
export function verwaltungAuszug(roh, { maPlanbar = null, heute = new Date() } = {}) {
  const S = istObj(roh) ? roh : {};
  // 23.12. (ohne Sperre kein Blockieren) : `sperrt` seulement si la porte de l'app ferme la personne aujourd'hui à cause de CE document ; un oui, jamais un motif
  const jePerson = new Map(), zu = new Set();
  if (maPlanbar) {
    for (const d of liste(S.maDokumente)) if (!d.deletedAt) jePerson.set(text(d.mitarbeiterId), [...(jePerson.get(text(d.mitarbeiterId)) || []), d]);
    for (const [ma, docs] of jePerson) { const fn = istObj(S.maFunktionen) && Array.isArray(S.maFunktionen[ma]) ? S.maFunktionen[ma] : null;
      for (const g of maPlanbar(docs, liste(S.dokumentTypen), fn, heute, null, { maId: ma }).gruende) if (g.dokumentId) zu.add(text(g.dokumentId)); }
  }
  const alleTypen = liste(S.dokumentTypen).filter((t) => text(t.id) && !t.deletedAt);
  const istMed = (t) => !text(t.kategorie).trim() || t.kategorie === "medizinisch" || t.medizinisch === true;   // la CATÉGORIE, comme au serveur (20261106120500) : médical, ou sans catégorie ; jamais le nom
  const typen = alleTypen.filter((t) => !istMed(t)).map((t) => ({ id: text(t.id), name: text(t.name), pflicht: t.pflicht === true, medizinisch: false, ...fuerWen(t) }));   // un type médical ne sort pas, ni son nom
  const dokumente = liste(S.maDokumente).filter((d) => text(d.id) && !d.deletedAt && typen.some((t) => t.id === text(d.typId))).map((d) => ({
    id: text(d.id), mitarbeiterId: text(d.mitarbeiterId), typId: text(d.typId),
    status: istObj(d.pruefung) && PRUEF_STATUS.includes(d.pruefung.status) ? d.pruefung.status : null,
    ausgestelltAm: d.ausgestelltAm || null, ablaufAm: d.ablaufAm || null, ...(maPlanbar ? { sperrt: zu.has(text(d.id)) } : {}),   // false = la porte a tourné et ne ferme pas (une Ausnahme, un autre papier valable) ; absent = pas calculé
  }));
  const schulungen = liste(S.schulungen).filter((s) => text(s.id) && !s.deletedAt).map((s) => ({
    id: text(s.id), mitarbeiterId: text(s.mitarbeiterId), datum: s.datum || s.von || null, ablaufAm: s.ablaufAm || null,
  }));
  const psaArtikel = liste(S.psaArtikel).filter((a) => text(a.id) && !a.deletedAt).map((a) => ({
    id: text(a.id), name: text(a.name), kategorie: text(a.kategorie), groesse: text(a.groesse), bestand: zahl(a.bestand), mindest: zahl(a.mindest),
    einheit: text(a.einheit),
    ausgabeBuchungen: Object.fromEntries(Object.entries(istObj(a.ausgabeBuchungen) ? a.ausgabeBuchungen : {}).filter(([, b]) => istObj(b))
      .map(([k, b]) => [k, { menge: zahl(b.menge), abgebucht: zahl(b.abgebucht), zurueck: b.zurueck ? true : null }])),
  }));
  const psaBestellungen = liste(S.psaBestellungen).filter((b) => text(b.id) && !b.deletedAt).map((b) => ({
    id: text(b.id), artikelId: text(b.artikelId), menge: zahl(b.menge), status: text(b.status), datum: b.datum || null,
  }));
  return { typen, dokumente, schulungen, psaArtikel, psaBestellungen };
}

/**
 * La lecture du registre : `state:verwaltung` SEUL (jamais la Personalakte), par `sGet` (la porte de lecture de l'app, ses droits).
 * Rend l'extrait, ou null quand la lecture n'est pas sûre. `ports` : { sGet, sicher } pour les bancs.
 */
export async function verwaltungLesen1220({ ports = null } = {}) {
  try {
    let p = ports;
    if (!p) {
      const [st, lf] = await Promise.all([import("../../../lib/storage.js"), import("../../../lib/leseFehler.js")]);
      p = { sGet: st.sGet, sicher: (k) => st.frischGelesen(k) && !lf.leseFehlerFuer(k), maPlanbar: (await import("../../v2/anschluss/juges/richter.js")).RICHTER_OHNE_LOHN.maPlanbar };
    }
    const aus = { gefallen: null };
    const roh = await p.sGet(VERWALTUNG_STATE_KEY, null, aus);
    if (aus.gefallen && roh == null) return null;
    if (!p.sicher(VERWALTUNG_STATE_KEY)) return null;
    if (roh != null && !istObj(roh)) return null;
    return verwaltungAuszug(roh, { maPlanbar: p.maPlanbar || null });
  } catch { return null; }
}

/**
 * Les lectures ajoutées par domaine : nom attendu par le lecteur → ({ rechte }) => la source (ou null). Un domaine à la fois ;
 * Material ne lit que si le profil a l'écran « PSA & Kleidung » (le lecteur dit sinon « kein Recht »).
 * @param {{ lesen?: () => Promise<object|null> }} [o]
 */
export function jeNeuBauen({ lesen = () => verwaltungLesen1220() } = {}) {
  return Object.freeze({
    verwaltung: { verwaltung: () => lesen().then((a) => (a ? { typen: a.typen, dokumente: a.dokumente } : null)) },
    material: { verwaltung: ({ rechte } = {}) => (darfInnen(rechte, ["psakleidung"])
      ? lesen().then((a) => (a ? { psaArtikel: a.psaArtikel, psaBestellungen: a.psaBestellungen } : null)) : null) },
  });
}
export const JE_NEU_1220 = jeNeuBauen();
