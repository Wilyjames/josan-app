// ============================================================
//  M3 · NACHTRAG TERRAIN (08.12.2026) — LES PORTES DES TROIS PAS DU TERRAIN.
//  Sous read_from["projekte:nachtrag_terrain_1208"] = "an" ; AUS : chaque porte refuse,
//  rien ne s'écrit (le serveur refuse aussi : 20261208011700_nachtrag_terrain_nachweis.sql).
//
//   · mehrleistungMelden     (pas 1a) — droit `nachtrag_nachweis` OU `nachtrag` ;
//   · nachtragNachweisErgaenzen (pas 3a) — même droit ; l'union, jamais un retrait ;
//   · mehrleistungBestaetigen (pas 3b) — même droit ; une fois ;
//   · mehrleistungUebernehmen (pas 2, le Projektmanager) — droit `nachtrag` seul.
//  Aucune porte ne touche un montant, un statut, une facture ou la paie.
// ============================================================
import { sGet, sSet, sSeriell } from "../../lib/storage.js"; import { nurBekannt } from "./nurBekannt1224.js";
import { torWache } from "../../lib/torwache.js";
import { uid, clean } from "../../lib/format.js";
import { logEreignis, akteurPerson } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js";
import { NACHTRAG_KEY } from "./logic.js";
export { MEHRLEISTUNG_QK };
import {
  MEHRLEISTUNG_KEY, MEHRLEISTUNG_QK, NACHWEIS_BEREICH, nachtragTerrainAn, mehrleistungBauen, mehrleistungGlocke, bestaetigtGlocke,
  nachweisVereinen, nachweisAenderungFehler,
} from "./nachtragTerrain.js"; import { pontFrueh } from "../../lib/vernetzung/pontHoerer.js";

export const TERRAIN_AUS = "Mehrleistung & Nachweis vom Einsatz sind noch nicht freigeschaltet";

const wacheEng = torWache(NACHWEIS_BEREICH);
const wacheVoll = torWache("nachtrag");
/** Le circuit complet passe sans bruit ; sinon le droit étroit juge (et trace son refus). */
function wacheTerrain(porte) {
  if (wacheVoll.still(porte) === null) return null;
  return wacheEng(porte);
}
function pruefen(wache, porte) {
  if (!nachtragTerrainAn()) throw new Error(TERRAIN_AUS);
  const f = wache(porte);
  if (f) throw new Error(f);
}
const invalidiere = async () => { try { await queryClient.invalidateQueries({ queryKey: ["projekte"] }); } catch { /* rien */ } };
const glocke = (g) => { try { notificationsRepository.sendeAlle([g]).catch(() => {}); } catch { /* une cloche qui échoue ne défait pas le geste */ } };

export const nachtragTerrainRepository = {
  async mehrleistungen() { return await sGet(MEHRLEISTUNG_KEY, []); },

  /** Pas 1a — l'Einsatzleitung déclare ce qu'elle a fait en plus. */
  async mehrleistungMelden(felder, akteur) {
    pruefen(wacheTerrain, "mehrleistungMelden");
    let neu = null, schon = null;
    const crid = clean(felder && felder.clientRequestId);
    await sSeriell(MEHRLEISTUNG_KEY, async () => {
      const lage = {}; const alle = nurBekannt(lage, await sGet(MEHRLEISTUNG_KEY, null, lage));   // P1 24.12 : jamais lue et serveur muet → le dire, le formulaire reste
      const liste = Array.isArray(alle) ? alle : [];
      if (crid) schon = liste.find((x) => x && x.clientRequestId === crid) || null;   // un geste = une Mehrleistung (double tap, rejeu)
      if (schon) return;
      neu = mehrleistungBauen(felder, { id: uid(), von: akteurPerson(akteur) });
      await sSet(MEHRLEISTUNG_KEY, [...liste, neu]);
    });
    if (schon) return { ...schon, schonVorhanden: true };
    await logEreignis({ domaene: "projekte", aktion: "mehrleistung_gemeldet", akteur,
      ref: { mehrleistungId: neu.id, projektId: neu.projektId, baustelle: neu.baustelle }, nachher: `${neu.menge} ${neu.einheit}` });
    glocke(mehrleistungGlocke(neu));
    await invalidiere();
    return neu;
  },

  /** Pas 2 — le Projektmanager a repris la Mehrleistung dans un Nachtrag. */
  async mehrleistungUebernehmen(id, { nachtragId, nachtragNr = "" } = {}, akteur) {
    pruefen(wacheVoll, "mehrleistungUebernehmen");
    if (!clean(nachtragId)) throw new Error("Nachtrag fehlt");
    let m = null, schon = false;
    await sSeriell(MEHRLEISTUNG_KEY, async () => {
      const alle = await sGet(MEHRLEISTUNG_KEY, []);
      const i = (alle || []).findIndex((x) => x && x.id === id);
      if (i < 0) throw new Error("Mehrleistung nicht gefunden");
      if (alle[i].nachtragId === clean(nachtragId)) { m = alle[i]; schon = true; return; }   // rot-q 11.12 : même Nachtrag = rien à refaire (double clic, rejeu), ni écriture ni trace
      if (alle[i].nachtragId || alle[i].status === "uebernommen") throw new Error(`Diese Mehrleistung ist schon in den Nachtrag ${clean(alle[i].nachtragNr || alle[i].nachtragId) || "eines anderen Vorgangs"} übernommen — sie kann nicht in einen zweiten Nachtrag übernommen werden`);   // rot-q 11.12 : une Mehrleistung reprise ne se relie pas à un AUTRE Nachtrag (le refus dit pourquoi)
      m = { ...alle[i], status: "uebernommen", nachtragId: clean(nachtragId), nachtragNr: clean(nachtragNr),
        uebernommenVon: akteurPerson(akteur), uebernommenTs: new Date().toISOString() };
      const kopie = [...alle]; kopie[i] = m;
      await sSet(MEHRLEISTUNG_KEY, kopie);
    });
    if (schon) return { ...m, schonVorhanden: true };
    await logEreignis({ domaene: "projekte", aktion: "mehrleistung_uebernommen", akteur,
      ref: { mehrleistungId: id, nachtragId: m.nachtragId, nr: m.nachtragNr, projektId: m.projektId } });
    await invalidiere();
    return m;
  },

  /** P3 (23.12) — le retour du pas 2 : la Mehrleistung reliée à CE Nachtrag redevient « gemeldet » (rien d'autre ne change). @rueckweg mehrleistungUebernehmen */
  async mehrleistungWiederOeffnen(id, { nachtragId } = {}, akteur) {
    pruefen(wacheVoll, "mehrleistungWiederOeffnen");
    let m = null;
    await sSeriell(MEHRLEISTUNG_KEY, async () => {
      const alle = await sGet(MEHRLEISTUNG_KEY, []);
      const i = (alle || []).findIndex((x) => x && x.id === id);
      if (i < 0 || !clean(nachtragId) || alle[i].nachtragId !== clean(nachtragId)) return;   // déjà rouverte, ou reliée à un autre Nachtrag : rien
      m = { ...alle[i], status: "gemeldet", wiederOffen: (+alle[i].wiederOffen || 0) + 1 };
      for (const k of ["nachtragId", "nachtragNr", "uebernommenVon", "uebernommenTs"]) delete m[k];
      const kopie = [...alle]; kopie[i] = m;
      await sSet(MEHRLEISTUNG_KEY, kopie);
    });
    if (!m) return null;
    await logEreignis({ domaene: "projekte", aktion: "mehrleistung_wieder_offen", akteur, ref: { mehrleistungId: id, nachtragId: clean(nachtragId), projektId: m.projektId } });
    await invalidiere();
    return m;
  },

  /** Pas 3a — joindre LN, Einsätze, pièces : l'union avec ce qui est déjà là. */
  async nachtragNachweisErgaenzen({ id, dateien = [], einsaetze = [], lnIds = [] } = {}, akteur) {
    pruefen(wacheTerrain, "nachtragNachweisErgaenzen");
    let n = null, alt = null, gleich = false;
    await sSeriell(NACHTRAG_KEY, async () => {
      const alle = await sGet(NACHTRAG_KEY, []);
      const i = (alle || []).findIndex((x) => x && x.id === id);
      if (i < 0) throw new Error("Nachtrag nicht gefunden");
      alt = alle[i];
      const vereint = nachweisVereinen(alt, { dateien, einsaetze, lnIds });
      if (JSON.stringify(vereint) === JSON.stringify(nachweisVereinen(alt, {}))) { n = { ...alt, unveraendert: true }; gleich = true; return; }   // rot-q 11.12 : rien de neuf = ni écriture ni trace
      n = { ...alt, ...vereint };
      const f = nachweisAenderungFehler(alt, n);
      if (f) throw new Error(f);
      const kopie = [...alle]; kopie[i] = n;
      await sSet(NACHTRAG_KEY, kopie);
    });
    if (gleich) return n;
    await logEreignis({ domaene: "projekte", aktion: "nachtrag_nachweis_ergaenzt", akteur,
      ref: { nachtragId: id, nr: n.nr, projektId: n.projektId },
      details: { dateien: n.dateien.length, einsaetze: n.einsaetze.length, lnIds: n.lnIds.length, terrain: true } });
    await invalidiere();
    return n;
  },

  /** Pas 3b — l'Einsatzleitung confirme que la Mehrleistung du Nachtrag a bien été faite. */
  async mehrleistungBestaetigen(id, akteur, { rolle = "" } = {}) {
    pruefen(wacheTerrain, "mehrleistungBestaetigen");
    let n = null, gleich = false;
    await sSeriell(NACHTRAG_KEY, async () => {
      const alle = await sGet(NACHTRAG_KEY, []);
      const i = (alle || []).findIndex((x) => x && x.id === id);
      if (i < 0) throw new Error("Nachtrag nicht gefunden");
      if (alle[i].mehrleistungBestaetigt) { n = alle[i]; gleich = true; return; }
      n = { ...alle[i], mehrleistungBestaetigt: { von: akteurPerson(akteur), rolle: clean(rolle) || null, ts: new Date().toISOString() } };
      const kopie = [...alle]; kopie[i] = n;
      await sSet(NACHTRAG_KEY, kopie);
    });
    if (gleich) return n;
    await logEreignis({ domaene: "projekte", aktion: "mehrleistung_bestaetigt", akteur,
      ref: { nachtragId: id, nr: n.nr, projektId: n.projektId } });
    glocke(bestaetigtGlocke(n));
    await invalidiere();
    return n;
  },
};
pontFrueh(nachtragTerrainRepository);   // K7 25.12 : la file du pont des Abläufe (pontHoerer.js)
