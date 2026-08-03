// ============================================================
//  Repository Unterkunft — cahier §9 (Bloc 3.1).
//  state:unterkunft = { unterkuenfte: [...] } — source unique du module.
//  Chaque opération passe par la trace universelle (cahier §1) : quoi,
//  quand, qui, ancien → nouveau, motif. Écritures sérialisées.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { unterkunftFehler } from "./logic.js";

export const UNTERKUNFT_KEY = "state:unterkunft";
export const UNTERKUNFT_QK = ["unterkunft"];

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const invalidiere = () => { try { queryClient.invalidateQueries({ queryKey: UNTERKUNFT_QK } ); } catch { /* hors React */ } };

const _roh = {
  async liste() {
    const s = await sGet(UNTERKUNFT_KEY, {});
    return Array.isArray(s.unterkuenfte) ? s.unterkuenfte : [];
  },

  async anlegen(daten, akteur) {
    const fehler = unterkunftFehler(daten);
    if (fehler) throw new Error(fehler);
    const u = { id: rid(), name: daten.name, adresse: daten.adresse || "",
      baustelle: daten.baustelle || "", entfernungKm: +daten.entfernungKm || 0,
      plaetze: +daten.plaetze || 0, kostenMonat: +daten.kostenMonat || 0,
      vertragsEnde: daten.vertragsEnde || "", belegungen: [], ts: new Date().toISOString() };
    const alt = await _roh.liste();
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: [...alt, u] });
    await logEreignis({ domaene: "unterkunft", aktion: "angelegt", akteur, ref: u.id,
      details: { name: u.name, adresse: u.adresse } });
    invalidiere();
    return u;
  },

  async aendern(id, patch, akteur) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    if (!u) throw new Error("Unterkunft nicht gefunden.");
    const neu = { ...u, ...patch, id: u.id, belegungen: u.belegungen };
    const fehler = unterkunftFehler(neu);
    if (fehler) throw new Error(fehler);
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "geaendert", akteur, ref: id,
      details: { felder: Object.keys(patch || {}) } });
    invalidiere();
    return neu;
  },

  /** Suppression = cascade documentée (Wortlaut 40) : le logement part avec
   *  ses occupations ; seul le Verlauf garde l'acte, motivé. */
  async loeschen(id, akteur, grund) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    if (!u) return false;
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.filter((x) => x.id !== id) });
    await logEreignis({ domaene: "unterkunft", aktion: "geloescht", akteur,
      grund: grund || null, details: { geloescht: [u.name], belegungen: (u.belegungen || []).length } });
    invalidiere();
    return true;
  },

  /** Loger un Mitarbeiter sur une période. */
  async belegen(id, { maId, name, von, bis = "" }, akteur) {
    if (!von) throw new Error("Beginn (von) ist Pflicht.");
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    if (!u) throw new Error("Unterkunft nicht gefunden.");
    const b = { id: rid(), maId: maId || null, name: name || "", von, bis };
    const neu = { ...u, belegungen: [...(u.belegungen || []), b] };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "belegt", akteur, ref: id,
      details: { wer: name || maId, von, bis: bis || "offen" } });
    invalidiere();
    return b;
  },

  /** Clore une occupation (départ) — la période reste, bornée, pour l'histoire. */
  async freigeben(id, belegungId, bis, akteur) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    const b = u && (u.belegungen || []).find((x) => x.id === belegungId);
    if (!b) throw new Error("Belegung nicht gefunden.");
    const ende = bis || new Date().toISOString().slice(0, 10);
    const neu = { ...u, belegungen: u.belegungen.map((x) => (x.id === belegungId ? { ...x, bis: ende } : x)) };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === u.id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "freigegeben", akteur, ref: id,
      vorher: b.bis || "offen", nachher: ende, details: { wer: b.name || b.maId } });
    invalidiere();
    return true;
  },
};

export const unterkunftRepository = seriellesRepository(UNTERKUNFT_KEY, _roh, { nurLesen: ["liste"] });
