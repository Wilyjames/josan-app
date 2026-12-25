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
import { isX } from "../../../lib/format.js";
import { darfInnen, txt, liste, istObj as istO, isoTag, baustellenIndex } from "../lesen/innen/_innen.js";
import { idVonNameEindeutig } from "../lesen/innen/_schichten.js";
import { kwGrenzen } from "../lesen/innen/kw.js";
import { materialAusWeeks } from "./innenBauMaterial1220.js";
import { buchungLesen } from "./innenBuchung1223.js";
// C2-ANSCHLUSS-MITTEL 23.12. : chargés au moment de lire seulement, sinon ce fichier tirerait toute la logique Kraftstoff au démarrage
const fahrtenLesen = async (...a) => (await import("./innenFahrten1223.js")).fahrtenLesen(...a), wegeLesen = async (...a) => (await import("./innenWege1223.js")).wegeLesen(...a);

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const nur = (felder) => (o) => Object.fromEntries(felder.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const auszug = (felder, dazu = () => ({})) => (reihe) => reihe.filter(istObj).map((o) => ({ ...nur(felder)(o), ...dazu(o) }));
const person = nur(["maId", "name"]);

export const zuordnungenAuszug = auszug(["id", "unterkunftId", "baustelle", "von", "bis", "geplant", "tatsaechlich", "beendet"]);
export const vertraegeAuszug = auszug(["id", "unterkunftId", "von", "bis", "status", "kuendigungsfristTage"]);
export const problemeAuszug = auszug(["id", "unterkunftId", "haus", "maId", "status", "ts", "fotoId", "inBearbeitungVon", "inBearbeitungAm"]);
export const fahrtenAuszug = auszug(["id", "datum", "baustelle", "fahrerId", "fahrerName", "fahrzeugId", "fahrzeugArt", "plaetze", "abfahrtZeit"], (f) => ({
  mitfahrer: (Array.isArray(f.mitfahrer) ? f.mitfahrer : []).filter(istObj).map(person),
  treffpunkt: f.treffpunkt || f.abfahrtOrt ? "eingetragen" : "",   // l'adresse ne sort pas : seulement si elle est écrite
}));
const ortNorm = (n) => txt(n).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
/** Le « Ziel » écrit à part d'une Fahrt (K3) : gardé SEULEMENT s'il est le nom d'une Baustelle du Wochenplan lu ; sinon c'est peut-être une adresse, elle ne sort pas. */
export const mitZiel = (reihe, weeks) => {
  const namen = new Set(liste(weeks).filter(istO).flatMap((w) => liste(w.blocks).filter(istO).flatMap((b) => liste(b.titles))).map(ortNorm).filter(Boolean));
  const je = new Map(reihe.filter(istObj).map((f) => [f.id, f.zielOrt]));
  return fahrtenAuszug(reihe).map((f) => (namen.has(ortNorm(je.get(f.id))) ? { ...f, zielOrt: txt(je.get(f.id)) } : f));
};
export const fahrzeugeAuszug = auszug(["id", "kennzeichen", "name", "typ", "status", "tuevBis", "sitze"]);
/** Les permis : une ligne par personne, « eingetragen » et le jour de fin ; jamais le numéro ni les classes. */
export const scheineAuszug = (o) => Object.entries(o).filter(([, f]) => istObj(f)).map(([maId, f]) => ({ maId, eingetragen: !!String(f.nummer == null ? "" : f.nummer).trim(), gueltigBis: f.gueltigBis || null }));

export const fzZuordnungenAuszug = auszug(["fahrzeugId", "mitarbeiterId", "von", "bis"]);
const istStorniert = (d) => /storn|abgesagt|entf/i.test(txt(d && d.status));
/** La case « Auto » du Wochenplan (perDay.auto, la règle isX de l'app) : qui vient avec une voiture, quel jour, sur quelle Baustelle. Une personne sans
 *  identifiant sûr n'est pas sortie. null : les semaines n'ont pas été lues. */
export function autosAusWeeks(weeks, { baustellen = null, mitarbeiter = null } = {}) {
  if (!Array.isArray(weeks)) return null;
  const bauId = baustellenIndex(baustellen) || (() => null), idVon = idVonNameEindeutig(mitarbeiter), norm = (n) => txt(n).normalize("NFC").toLowerCase().replace(/\s+/g, " "), aus = [];
  for (const w of weeks) {
    const g = istO(w) ? kwGrenzen(isoTag(w.monday)) : null; if (!g) continue;
    for (const b of liste(w.blocks)) for (let d = 0; istO(b) && d < 7; d++) {
      const name = txt(liste(b.titles)[d]); if (!name || istStorniert(liste(b.days)[d])) continue;
      for (const r of liste(b.pers)) {
        const p = istO(r) ? liste(r.perDay)[d] : null; if (!istO(p) || !isX(p.auto)) continue;
        const ma = txt(p.maId) || idVon.get(norm(p.gemeldet)) || null;
        if (ma) aus.push({ datum: g.tage[d], baustelle: bauId(name), ma });
      }
    }
  }
  return aus;
}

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

export function jeModellW2Bauen({ lesen = registerLesen, scheine = scheineLesen, buchung = buchungLesen, fahrten = fahrtenLesen, wege = wegeLesen, an = schalterAn } = {}) {
  const mit = (ansichten, f) => ({ rechte = null, basis = null } = {}) => (darfInnen(rechte, ansichten) ? f(basis) : null);
  const register = (ansichten, schluessel, feld, form) => mit(ansichten, () => Promise.resolve(lesen(schluessel, feld)).then((r) => (Array.isArray(r) ? form(r) : null)));
  const probleme = register(["unterkunft"], "state:unterkunft_probleme", "probleme", problemeAuszug);
  return Object.freeze({
    fuhrpark: { fahrten: ({ rechte = null, basis = null } = {}) => fahrten(istObj(basis) ? basis : {}, rechte) },   // C2-ANSCHLUSS-MITTEL 23.12. : l'écran « Fahrten je Fahrzeug », avec son droit
    kraftstoff: { buchung: ({ rechte = null, profil = null, basis = null } = {}) => (darfInnen(rechte, ["fuel"]) ? buchung({ profil, basis }) : null) },
    unterkunft: {
      zuordnungen: register(["unterkunft"], "state:unterkunft_zuordnungen", "zuordnungen", zuordnungenAuszug),
      vertraege: register(["unterkunft"], "state:unterkunft_vertraege", "vertraege", vertraegeAuszug),
      probleme: (o) => (problemListeAn(an) ? probleme(o) : null),
    },
    fahrgemeinschaft: {
      fahrten: mit(["fahrgemeinschaft"], (basis) => Promise.resolve(lesen("state:fahrgemeinschaft", "fahrten")).then((r) => (Array.isArray(r) ? mitZiel(r, istObj(basis) ? basis.weeks : null) : null))),
      fahrzeuge: register(["fahrgemeinschaft"], "state:fuhrpark", "fahrzeuge", fahrzeugeAuszug),
      scheine: mit(["fahrgemeinschaft"], () => Promise.resolve(scheine()).then((r) => (istObj(r) ? scheineAuszug(r) : null))),
      fzZuordnungen: register(["fahrgemeinschaft"], "state:fuhrpark", "zuordnungen", fzZuordnungenAuszug),
      wege: ({ rechte = null, basis = null } = {}) => (darfInnen(rechte, ["fahrgemeinschaft"]) && istObj(basis) ? wege(basis, rechte) : null),   // C2-ANSCHLUSS-MITTEL 23.12.
      autos: mit(["fahrgemeinschaft"], (basis) => (istObj(basis) ? autosAusWeeks(basis.weeks, { baustellen: basis.baustellen, mitarbeiter: basis.mitarbeiter }) : null)),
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
