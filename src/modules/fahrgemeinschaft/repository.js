// ============================================================
//  Repository Fahrgemeinschaft — cahier §9 (Bloc 3.2).
//  state:fahrgemeinschaft = { fahrten: [...] } — géré à DEUX MAINS
//  (Einsatzplanung + Fuhrpark) : les deux profils écrivent ICI, la file
//  sérialisée empêche qu'ils s'écrasent. Chaque acte est tracé (§1).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { fahrtFehler, freiePlaetze } from "./logic.js";

export const FAHRG_KEY = "state:fahrgemeinschaft";
export const FAHRG_QK = ["fahrgemeinschaft"];

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const invalidiere = () => { try { queryClient.invalidateQueries({ queryKey: FAHRG_QK }); } catch { /* hors React */ } };

const _roh = {
  async liste() {
    const s = await sGet(FAHRG_KEY, {});
    return Array.isArray(s.fahrten) ? s.fahrten : [];
  },

  async anlegen(daten, akteur) {
    const fehler = fahrtFehler(daten);
    if (fehler) throw new Error(fehler);
    const f = { id: rid(), datum: daten.datum, baustelle: daten.baustelle,
      abfahrtOrt: daten.abfahrtOrt || "", abfahrtZeit: daten.abfahrtZeit || "",
      fahrzeugId: daten.fahrzeugId || null, fahrerId: daten.fahrerId || null,
      fahrerName: daten.fahrerName || "", plaetze: +daten.plaetze || 0,
      mitfahrer: [], ts: new Date().toISOString() };
    const alt = await _roh.liste();
    await sSet(FAHRG_KEY, { fahrten: [...alt, f] });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrt_angelegt", akteur,
      ref: f.id, details: { datum: f.datum, ziel: f.baustelle, fahrer: f.fahrerName } });
    invalidiere();
    return f;
  },

  async aendern(id, patch, akteur) {
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fahrt nicht gefunden.");
    const neu = { ...f, ...patch, id: f.id, mitfahrer: f.mitfahrer };
    const fehler = fahrtFehler(neu);
    if (fehler) throw new Error(fehler);
    await sSet(FAHRG_KEY, { fahrten: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrt_geaendert", akteur,
      ref: id, details: { felder: Object.keys(patch || {}) } });
    invalidiere();
    return neu;
  },

  async loeschen(id, akteur, grund) {
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) return false;
    await sSet(FAHRG_KEY, { fahrten: alt.filter((x) => x.id !== id) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "fahrt_geloescht", akteur,
      grund: grund || null, details: { datum: f.datum, ziel: f.baustelle, mitfahrer: (f.mitfahrer || []).length } });
    invalidiere();
    return true;
  },

  /** Monter dans une voiture — refusé quand elle est pleine : une place
   *  promise qui n'existe pas laisse un homme au bord de la route. */
  async einsteigen(id, { maId, name }, akteur) {
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fahrt nicht gefunden.");
    // « déjà assis » se juge AVANT « complet » : remonter dans sa propre
    // voiture n'est pas un problème de place, c'est un doublon.
    const schon = (f.mitfahrer || []).some((m) => (maId && m.maId === maId) || (name && m.name === name));
    if (schon) throw new Error("Sitzt schon in diesem Auto.");
    if (freiePlaetze(f) < 1) throw new Error("Kein freier Platz — Auto ist voll.");
    const neu = { ...f, mitfahrer: [...(f.mitfahrer || []), { maId: maId || null, name: name || "" }] };
    await sSet(FAHRG_KEY, { fahrten: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "eingestiegen", akteur,
      ref: id, details: { wer: name || maId, ziel: f.baustelle, datum: f.datum } });
    invalidiere();
    return neu;
  },

  async aussteigen(id, maIdOderName, akteur) {
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fahrt nicht gefunden.");
    const neu = { ...f, mitfahrer: (f.mitfahrer || []).filter((m) =>
      m.maId !== maIdOderName && m.name !== maIdOderName) };
    await sSet(FAHRG_KEY, { fahrten: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "ausgestiegen", akteur,
      ref: id, details: { wer: maIdOderName, ziel: f.baustelle, datum: f.datum } });
    invalidiere();
    return neu;
  },
};

export const fahrgemeinschaftRepository = seriellesRepository(FAHRG_KEY, _roh, { nurLesen: ["liste"] });
