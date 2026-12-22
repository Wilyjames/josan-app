// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — LES SOURCES QUI MANQUAIENT AUX MODÈLES « Unterkunft », « Fahrgemeinschaft » ET « Material »
//  (clé planspiel:innen_modell_1222, AUS par défaut ; la porte planspiel:innen_quellen_1218 reste la première).
//  Ces données existent dans l'app, l'hôte ne les lisait pas : la Zuordnung des maisons aux Baustellen, les Verträge, les problèmes
//  signalés, les trajets écrits à la main, les véhicules d'un trajet, le matériel écrit au Wochenplan.
//  Chaque entrée : ({ rechte, basis }) => la source, en LISTE BLANCHE, ou null (« nicht gelesen », jamais 0).
//   · seulement si la personne qui regarde a l'écran de cette donnée (mêmes vues que l'app) ;
//   · la lecture passe par sGet, comme l'écran ; une lecture tombée ou restée en cache (leseFehlerFuer, frischGelesen) rend null.
//  JAMAIS : un montant (miete, kosten, kaution, betrag, preis), une adresse, un contact, une note, le texte d'un problème.
//  LECTURE SEULE : aucune écriture, aucune minuterie. Le besoin en matériel vient des semaines que l'hôte a déjà.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { innenModellAn } from "../../../lib/planspielInnenModell1222.js";
import { fuehrerscheineSicht } from "../../../lib/befaehigungen.js";
import { darfInnen } from "../lesen/innen/_innen.js";
import { materialAusWeeks } from "./innenBauMaterial1220.js";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const nur = (felder) => (o) => Object.fromEntries(felder.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const auszug = (felder, dazu = () => ({})) => (reihe) => reihe.filter(istObj).map((o) => ({ ...nur(felder)(o), ...dazu(o) }));
const person = nur(["maId", "name"]);

export const zuordnungenAuszug = auszug(["id", "unterkunftId", "baustelle", "von", "bis", "geplant", "beendet"]);
export const vertraegeAuszug = auszug(["id", "unterkunftId", "von", "bis", "status", "kuendigungsfristTage"]);
export const problemeAuszug = auszug(["id", "unterkunftId", "haus", "maId", "status", "ts", "fotoId", "inBearbeitungVon", "inBearbeitungAm"]);
export const fahrtenAuszug = auszug(["id", "datum", "baustelle", "fahrerId", "fahrerName", "fahrzeugId", "fahrzeugArt", "plaetze", "abfahrtZeit"], (f) => ({
  mitfahrer: (Array.isArray(f.mitfahrer) ? f.mitfahrer : []).filter(istObj).map(person),
  treffpunkt: f.treffpunkt || f.abfahrtOrt ? "eingetragen" : "",   // l'adresse ne sort pas : seulement si elle est écrite
}));
export const fahrzeugeAuszug = auszug(["id", "kennzeichen", "name", "typ", "status", "tuevBis", "sitze"]);
/** Les permis : une ligne par personne, « eingetragen » et le jour de fin ; jamais le numéro ni les classes. */
export const scheineAuszug = (o) => Object.entries(o).filter(([, f]) => istObj(f)).map(([maId, f]) => ({ maId, eingetragen: !!String(f.nummer == null ? "" : f.nummer).trim(), gueltigBis: f.gueltigBis || null }));

/** Un registre entier, ou null si le serveur n'a pas répondu ({} : lu, vide). `ports` : pour le banc. */
async function rohLesen(schluessel, ports) {
  try {
    let p = ports;
    if (!p) {
      const [st, lf] = await Promise.all([import("../../../lib/storage.js"), import("../../../lib/leseFehler.js")]);
      p = { sGet: st.sGet, sicher: (k) => st.frischGelesen(k) && !lf.leseFehlerFuer(k) };
    }
    const roh = await p.sGet(schluessel, null);
    if (!p.sicher(schluessel) || (roh != null && !istObj(roh))) return null;
    return roh || {};
  } catch { return null; }
}
/** La lecture d'un registre `{ [feld]: [...] }`, ou null si le serveur n'a pas répondu. */
export async function registerLesen(schluessel, feld, { ports = null } = {}) {
  const roh = await rohLesen(schluessel, ports);
  if (!roh) return null;
  const v = roh[feld];
  return v == null ? [] : Array.isArray(v) ? v : null;
}
/** Les permis, par la règle de l'écran Fuhrpark (les Dokumente d'abord, l'ancienne fiche en repli). Une des deux lectures manque : null. */
export async function scheineLesen({ ports = null } = {}) {
  const [f, v] = await Promise.all([rohLesen("state:fuhrpark", ports), rohLesen("state:verwaltung", ports)]);
  if (!f || !v) return null;
  return fuehrerscheineSicht(istObj(f.fuehrerscheine) ? f.fuehrerscheine : {}, v);
}

/** Les signalements ne sont suivis que sous leur propre clé : sans elle, l'app n'a pas de liste, et « aucun problème » serait faux. */
const problemListeAn = (an) => { try { return an("unterkunft:meldung_status") === true; } catch { return false; } };

export function jeModellW2Bauen({ lesen = registerLesen, scheine = scheineLesen, an = schalterAn } = {}) {
  const mit = (ansichten, f) => ({ rechte = null, basis = null } = {}) => (darfInnen(rechte, ansichten) ? f(basis) : null);
  const register = (ansichten, schluessel, feld, form) => mit(ansichten, () => Promise.resolve(lesen(schluessel, feld)).then((r) => (Array.isArray(r) ? form(r) : null)));
  const probleme = register(["unterkunft"], "state:unterkunft_probleme", "probleme", problemeAuszug);
  return Object.freeze({
    unterkunft: {
      zuordnungen: register(["unterkunft"], "state:unterkunft_zuordnungen", "zuordnungen", zuordnungenAuszug),
      vertraege: register(["unterkunft"], "state:unterkunft_vertraege", "vertraege", vertraegeAuszug),
      probleme: (o) => (problemListeAn(an) ? probleme(o) : null),
    },
    fahrgemeinschaft: {
      fahrten: register(["fahrgemeinschaft"], "state:fahrgemeinschaft", "fahrten", fahrtenAuszug),
      fahrzeuge: register(["fahrgemeinschaft"], "state:fuhrpark", "fahrzeuge", fahrzeugeAuszug),
      scheine: mit(["fahrgemeinschaft"], () => Promise.resolve(scheine()).then((r) => (istObj(r) ? scheineAuszug(r) : null))),
    },
    material: {
      bedarf: mit(["material", "matverfolgung"], (basis) => {
        const r = istObj(basis) ? materialAusWeeks(basis.weeks, { baustellen: basis.baustellen }) : null;
        return r ? r.material : null;
      }),
    },
  });
}
export const JE_MODELL_W2 = jeModellW2Bauen();

/** Ce que la clé ajoute au plan d'un domaine ; AUS ou autre domaine : null. */
export const jeModellW2 = (domaene, an = schalterAn, je = JE_MODELL_W2) => (innenModellAn(an) && istObj(je) && istObj(je[domaene]) ? je[domaene] : null);
