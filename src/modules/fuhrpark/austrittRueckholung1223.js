// ============================================================
//  A4 (23.12.2026, manque vu par MA-RECETTE) — UN MITARBEITER PART, SA VOITURE ET SA CLÉ SONT ENCORE CHEZ LUI.
//  La cascade du départ ferme sa Zuordnung et rend la voiture « frei » ; le Material sonnait, le Fuhrpark n'apprenait rien.
//  Une cloche par voiture, à `dispo:fuhrpark` seulement (jamais à la personne) : qui, quelle voiture, où, qui la récupère, jusqu'à quand.
//  Rien d'inventé : l'app ne connaît pas l'endroit où une voiture est garée et personne n'est encore désigné — elle le dit.
//  La cloche se retire quand un Protokoll est signé pour la voiture ou qu'elle est donnée à quelqu'un d'autre.
//  Type `fz_protokoll` : c'est un Rückgabe-Protokoll qui manque ; le type est déjà connu du serveur (notify) et du catalogue.
// ============================================================
import { berlinDatum, berlinTag } from "../../lib/dates.js";

const txt = (v) => (v == null ? "" : String(v).trim());
export const AUSTRITT_GRUND = "Mitarbeiter entfernt";
export const rueckholId = (fahrzeugId, maId) => `fz-austritt:${fahrzeugId}:${maId}`;

/** Les voitures que cette personne a en main : celles à son nom, et celles d'une période déjà commencée (une période future n'est qu'un plan). */
export function wagenBeiPerson({ fahrzeuge = [], zuordnungen = [] } = {}, maId, jetztIso) {
  const offen = (zuordnungen || []).filter((z) => z && z.mitarbeiterId === maId && !z.bis && (!z.von || String(z.von) <= jetztIso));
  return (fahrzeuge || []).filter((f) => f && (f.mitarbeiterId === maId || (!f.mitarbeiterId && offen.some((z) => z.fahrzeugId === f.id))))
    .map((f) => ({ fahrzeug: f, zuordnung: offen.find((z) => z.fahrzeugId === f.id) || null }));
}

/** La cloche d'une voiture. `fahrten` : les Fahrgemeinschaften lues, ou null (pas lues : dit, jamais « keine Fahrt »). PUR. */
export function rueckholMeldung({ fahrzeug, zuordnung = null, maId, name = "", fahrten = null, jetzt = new Date() }) {
  const heute = berlinTag(jetzt), wer = txt(name) || txt(zuordnung && zuordnung.mitarbeiterName) || "Die Person";
  const kz = txt(fahrzeug.kennzeichen) || "Fahrzeug ohne Kennzeichen";
  const eigene = Array.isArray(fahrten) ? fahrten.filter((f) => f && f.fahrzeugId === fahrzeug.id && /^\d{4}-\d{2}-\d{2}$/.test(txt(f.datum))).sort((a, b) => a.datum.localeCompare(b.datum)) : null;
  const letzte = eigene && eigene.filter((f) => f.datum <= heute).pop(), naechste = eigene && eigene.find((f) => f.datum > heute);
  const fahrt = (f) => `${berlinDatum(f.datum)}${txt(f.baustelle) ? `, ${txt(f.baustelle)}` : ""}`;
  return {
    id: rueckholId(fahrzeug.id, maId), an: "dispo:fuhrpark", typ: "fz_protokoll", prioritaet: "wichtig",
    titel: `Fahrzeug und Schlüssel zurückholen: ${kz}`,
    text: [
      `${wer} ist nicht mehr Mitarbeiter und hatte das Fahrzeug${zuordnung && zuordnung.von ? ` seit ${berlinDatum(zuordnung.von)}` : ""}.`,
      `Wo es steht, ist nicht eingetragen.${letzte ? ` Letzte geplante Fahrt: ${fahrt(letzte)}.` : ""}`,
      "Wer es holt, ist noch offen.",
      eigene === null ? "Bis wann: Fahrten nicht gelesen, bitte im Plan nachsehen." : naechste ? `Bis wann: vor der nächsten geplanten Fahrt am ${fahrt(naechste)}.` : "Bis wann: keine weitere Fahrgemeinschaft damit geplant, bitte einen Tag festlegen.",
      "Bei der Rückgabe das Protokoll ausfüllen.",
    ].join(" "),
    ziel: { view: "fzprotokoll" },
  };
}

/** Une voiture au nom de quelqu'un SANS période enregistrée ne laissait aucune trace au départ : la fiche la garde (`rueckholung`), dans la forme d'une période close. */
export const rueckholSpur = (f, maId, name, jetztIso) => ({ ...f, rueckholung: { fahrzeugId: f.id, mitarbeiterId: maId, mitarbeiterName: txt(name) || "", beendetAm: jetztIso, beendetGrund: AUSTRITT_GRUND } });
const abgaenge = ({ zuordnungen = [], fahrzeuge = [] } = {}, fahrzeugId) => [...(zuordnungen || []), ...(fahrzeuge || []).filter((f) => f && f.id === fahrzeugId && f.rueckholung).map((f) => f.rueckholung)]
  .filter((z) => z && z.fahrzeugId === fahrzeugId && z.beendetGrund === AUSTRITT_GRUND);

/** « Ist zurück », dit par le Fuhrpark sans Protokoll : l'état à écrire, ou null si rien n'est ouvert. PUR. */
export function rueckholungBestaetigt(S, fahrzeugId, { wer = "", jetzt = new Date().toISOString() } = {}) {
  const z = rueckholungOffen(S, fahrzeugId); if (!z) return null;
  const fertig = { ...z, zurueckAm: jetzt, zurueckVon: txt(wer) };
  return { z, S: { ...S, zuordnungen: (S.zuordnungen || []).map((x) => (x === z ? fertig : x)), fahrzeuge: (S.fahrzeuge || []).map((f) => (f && f.rueckholung === z ? { ...f, rueckholung: fertig } : f)) } };
}

/** Les cloches à retirer quand cette voiture a un nouveau Protokoll ou un nouveau conducteur. PUR. */
export function rueckholIdsWeg(S, fahrzeugId) {
  return [...new Set(abgaenge(S, fahrzeugId).filter((z) => z.mitarbeiterId).map((z) => rueckholId(fahrzeugId, z.mitarbeiterId)))];
}

/** La voiture est-elle encore chez une personne partie ? La Zuordnung close par le départ, si rien n'est venu depuis (Protokoll, autre conducteur) ; sinon null. PUR. */
export function rueckholungOffen({ zuordnungen = [], protokolle = [], fahrzeuge = [] } = {}, fahrzeugId) {
  const eigene = (zuordnungen || []).filter((z) => z && z.fahrzeugId === fahrzeugId), fz = (fahrzeuge || []).find((f) => f && f.id === fahrzeugId);
  const z = abgaenge({ zuordnungen, fahrzeuge }, fahrzeugId).filter((x) => x.beendetAm).sort((a, b) => String(a.beendetAm).localeCompare(String(b.beendetAm))).pop();
  if (!z || z.zurueckAm || (fz && fz.mitarbeiterId)) return null;
  const danach = (protokolle || []).some((p) => p && p.fahrzeugId === fahrzeugId && !p.widerrufen && String(p.ts || "") > z.beendetAm) || eigene.some((x) => x !== z && String(x.von || "") > z.beendetAm && String(x.von) <= new Date().toISOString());
  return danach ? null : z;
}

/** Les Fahrgemeinschaften, ou null si la lecture n'a pas abouti. */
export async function fahrtenGelesen() {
  try {
    const [{ fahrgemeinschaftenRepository: R, FAHRGN_KEY }, { leseFehlerFuer }] = await Promise.all([import("../fahrgemeinschaft/repository.js"), import("../../lib/leseFehler.js")]);
    const l = await R.liste();
    return Array.isArray(l) && !leseFehlerFuer(FAHRGN_KEY) ? l : null;
  } catch { return null; }
}
