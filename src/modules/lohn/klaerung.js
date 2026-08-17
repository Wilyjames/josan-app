// ============================================================
//  LOHN-KLÄRUNG — Bloc 13 (mission 48).
//
//  « Le Lohnmanager doit disposer d'une liste des cas à clarifier.
//    Il doit pouvoir communiquer avec l'Einsatzleiter directement depuis
//    le cas concerné. Statuts suggérés : Klärung erforderlich ; Frage
//    gesendet ; Antwort erhalten ; geklärt ; für Lohn freigegeben. »
//
//  Un cas vit sur UN Mitarbeiter et un mois (Schicht éventuelle en
//  référence) : le Lohnmanager le crée, pose sa question à
//  l'Einsatzleitung DEPUIS le cas, la réponse revient dessus, il tranche
//  (geklärt) puis libère pour le Lohn. Chaque pas se trace au Verlauf —
//  distinct du fil LN (modules/ln/klaerung.js) : autre domaine, autre
//  circuit, autres statuts.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { clean } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
import { dayDate, isoDay } from "../../lib/dates.js";

export const LOHN_KLAERUNG_KEY = "state:lohnklaerung";
export const LOHN_KLAERUNG_QK = ["lohn", "klaerung"];

// Les cinq statuts de la mission — MOT À MOT, dans l'ordre du circuit.
export const LOHN_KLAERUNG_STATUS = [
  "Klärung erforderlich",
  "Frage gesendet",
  "Antwort erhalten",
  "geklärt",
  "für Lohn freigegeben",
];
const FREI = "für Lohn freigegeben";

export const offeneFaelle = (liste) => (liste || []).filter((f) => f.status !== FREI);

// ============================================================
//  n°236 — LE DERNIER STATUT S'APPELLE « FÜR LOHN FREIGEGEBEN »
//  ET NE LIBÉRAIT RIEN.
//
//  Mesuré en production le 18.08.2026 (TEST 51, chunk index-DaSlNqXL.js) :
//  un cas ouvert sur T4-MA-STORNO / août 2026 — motif « Schicht mit Stunden,
//  aber ohne Durchführungs-Nachweis: bezahlen oder nicht? » — laissait la
//  ligne du mois à `4:00 · 88,00 € · Auszahlung 88,00 €` et la clôture à
//  `16 OFFEN` sur ses six points, IDENTIQUES à l'état sans aucun cas. Aux
//  cinq statuts du circuit, y compris « Klärung erforderlich » avant même
//  que la question soit posée, l'argent était payable et le mois fermable.
//  Le fait était écrit, tracé, affiché sur son propre onglet — aucune porte
//  de la paie ne le lisait. Famille (ii) : une valeur que personne ne lit.
//
//  UNE SEULE AUTORITÉ pour « quels cas de ce mois attendent encore » : la
//  fonction ci-dessous. L'écran du Lohn et la clôture du mois la lisent tous
//  les deux — elles ne refiltrent jamais la liste elles-mêmes.
//
//  Elle NE retire aucun euro : un cas porte un Mitarbeiter et un mois, pas un
//  montant. Déduire serait inventer une règle. Elle fait ce que le Wortlaut
//  demande — le point contesté n'est pas « freigegeben », donc le mois ne se
//  déclare pas prêt et la ligne le dit.
// ============================================================
export const offeneFaelleImMonat = (liste, monat) =>
  offeneFaelle(liste).filter((f) => !monat || f.monat === monat);

/** La LISTE se nourrit d'elle-même : les cas où le Lohn ne peut pas
 *  trancher seul — Ausfall « Entscheidung offen » (wirk.pending) et
 *  Schichten non confirmées — remontent comme candidats du mois.
 *  Pure : rien ne s'écrit tant que le Lohnmanager n'ouvre pas le cas. */
export function klaerungsKandidaten(einsaetze = [], monat = null) {
  const out = [];
  for (const e of einsaetze) {
    const offen = e.wirk && e.wirk.pending;
    if (!offen && !e.unbestaetigt) continue;
    const d = e.date || dayDate(e.monday, e.tag);
    if (!d) continue;
    const iso = d instanceof Date ? (isNaN(d) ? null : isoDay(d)) : String(d);
    if (!iso || (monat && iso.slice(0, 7) !== monat)) continue;
    out.push({
      name: e.name, datum: iso, baustelle: e.baustelle || "",
      grund: offen
        ? "Ausfallschicht — Entscheidung bezahlt/unbezahlt offen"
        : "Schicht nicht bestätigt — zählt noch nicht",
    });
  }
  return out.sort((a, b) => a.datum.localeCompare(b.datum) || a.name.localeCompare(b.name));
}

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const invalidiere = () => { try { queryClient.invalidateQueries({ queryKey: LOHN_KLAERUNG_QK }); } catch { /* hors React */ } };
const melde = async (n) => { try { await notificationsRepository.sende(n); } catch (e) { console.warn("[lohnklaerung]", e); } };
const spur = (aktion, f, extra = {}) =>
  logEreignis({ domaene: "lohn", aktion, akteur: extra.akteur,
    ref: f.id, vorher: extra.vorher, nachher: f.status,
    details: { name: f.name, monat: f.monat, schicht: f.schicht, ...extra.details } });

const _roh = {
  async liste() {
    const l = await sGet(LOHN_KLAERUNG_KEY, []);
    return Array.isArray(l) ? l : [];
  },

  /** Le Lohnmanager ouvre le cas — « Klärung erforderlich ». */
  async anlegen({ name, monat, schicht, grund }, akteur) {
    if (!clean(name)) throw new Error("Mitarbeiter ist Pflicht");
    if (!clean(grund)) throw new Error("Der Grund ist Pflicht");
    const f = { id: rid(), name: clean(name), monat: clean(monat) || "",
      schicht: clean(schicht) || "", grund: clean(grund),
      status: "Klärung erforderlich",
      frage: null, frageTs: null,
      antwort: null, antwortVon: null, antwortTs: null,
      entscheidung: null, geklaertVon: null, geklaertTs: null,
      freigegebenVon: null, freigabeTs: null,
      von: akteur || "Lohn", createdAt: new Date().toISOString() };
    const alt = await _roh.liste();
    await sSet(LOHN_KLAERUNG_KEY, [...alt, f]);
    await spur("lohnklaerung_angelegt", f, { akteur: f.von, details: { grund: f.grund } });
    invalidiere();
    return f;
  },

  /** DEPUIS le cas : la question part à l'Einsatzleitung — « Frage gesendet ». */
  async fragen(id, frage, akteur) {
    if (!clean(frage)) throw new Error("Die Frage ist Pflicht");
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fall nicht gefunden");
    if (f.status === FREI) throw new Error("Bereits für Lohn freigegeben");
    const neu = { ...f, frage: clean(frage), frageTs: new Date().toISOString(),
      status: "Frage gesendet" };
    await sSet(LOHN_KLAERUNG_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await spur("lohnklaerung_gefragt", neu, { akteur, vorher: f.status, details: { frage: neu.frage } });
    await melde({ an: "dispo:einsatzleiter", typ: "lohn_klaerung", prioritaet: "wichtig",
      titel: "Lohn-Klärung: " + neu.name + (neu.schicht ? " · " + neu.schicht : ""),
      text: neu.frage, ziel: { view: "plan" } });
    invalidiere();
    return neu;
  },

  /** L'Einsatzleitung répond — « Antwort erhalten », le Lohn est prévenu. */
  async antworten(id, antwort, akteur) {
    if (!clean(antwort)) throw new Error("Die Antwort ist Pflicht");
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fall nicht gefunden");
    if (f.status !== "Frage gesendet") throw new Error("Keine offene Frage zu diesem Fall");
    const neu = { ...f, antwort: clean(antwort), antwortVon: akteur || "Einsatzleitung",
      antwortTs: new Date().toISOString(), status: "Antwort erhalten" };
    await sSet(LOHN_KLAERUNG_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await spur("lohnklaerung_beantwortet", neu, { akteur: neu.antwortVon, vorher: f.status, details: { antwort: neu.antwort } });
    await melde({ an: "dispo:lohn", typ: "lohn_klaerung", prioritaet: "normal",
      titel: "Antwort der Einsatzleitung — " + neu.name,
      text: neu.antwort, ziel: { view: "lohn" } });
    invalidiere();
    return neu;
  },

  /** Le Lohnmanager tranche — « geklärt », la décision est documentée.
   *  Aussi possible SANS question envoyée (le cas s'est éclairci seul). */
  async geklaert(id, entscheidung, akteur) {
    if (!clean(entscheidung)) throw new Error("Die Entscheidung ist Pflicht");
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fall nicht gefunden");
    if (f.status === FREI) throw new Error("Bereits für Lohn freigegeben");
    const neu = { ...f, entscheidung: clean(entscheidung),
      geklaertVon: akteur || "Lohn", geklaertTs: new Date().toISOString(),
      status: "geklärt" };
    await sSet(LOHN_KLAERUNG_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await spur("lohnklaerung_geklaert", neu, { akteur: neu.geklaertVon, vorher: f.status, details: { entscheidung: neu.entscheidung } });
    invalidiere();
    return neu;
  },

  /** Dernier pas : « für Lohn freigegeben » — seulement après geklärt. */
  async freigeben(id, akteur) {
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fall nicht gefunden");
    if (f.status !== "geklärt") throw new Error("Erst klären, dann freigeben");
    const neu = { ...f, freigegebenVon: akteur || "Lohn",
      freigabeTs: new Date().toISOString(), status: FREI };
    await sSet(LOHN_KLAERUNG_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await spur("lohnklaerung_freigegeben", neu, { akteur: neu.freigegebenVon, vorher: f.status });
    invalidiere();
    return neu;
  },
};

export const lohnKlaerungRepository = seriellesRepository(LOHN_KLAERUNG_KEY, _roh, { nurLesen: ["liste"] });
