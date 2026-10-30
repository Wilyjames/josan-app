// ============================================================
//  A1 / G1 · Repository « Erlös je Schicht » (K1-ERLOES, 30.10.2026).
//
//  Le magasin `state:erloeszuordnung` : carte `<weekTag>|<bi>|<d>` →
//  { nr, von, ts }. Deux gestes, chacun journalisé au Verlauf (domaine ln) :
//    · zuordnen : une Nr. du Rechnungsausgang sur une ou plusieurs Schichten ;
//    · entfernen : la Nr. quitte ces Schichten (@rueckweg de zuordnen).
//  Le droit : `schreiben.erloes_zuordnung` (roles.js SCHREIB_BEREICHE,
//  standard Statistiker + LN-Manager, Inhaber QCM A1 ; master/chefin comme partout) — la garde de la porte
//  (torWache) ici, la matrice serveur (migration 20261031099910) là-bas.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "./managementRepository.js";
import { ERLOES_SCHICHT_KEY, ERLOES_SCHICHT_QK, schichtAusKey, zuordnungPruefen } from "./erloesSchicht.js";

const invalidate = () => { try { queryClient.invalidateQueries({ queryKey: ERLOES_SCHICHT_QK }); } catch { /* hors React */ } };
const gueltig = (keys) => [...new Set((keys || []).map(String))].filter((k) => schichtAusKey(k));

const _roh = {
  async list() { return (await sGet(ERLOES_SCHICHT_KEY, {})) || {}; },

  /** @rueckweg entfernen — la Nr. posée se retire Schicht par Schicht. */
  async zuordnen({ keys = [], nr, rechnreg, akteur = "", baustelle = "" }) {
    const ks = gueltig(keys);
    const p = zuordnungPruefen(rechnreg, nr);
    if (!p.ok) throw new Error(p.grund);
    if (!ks.length) throw new Error("Keine Schicht gewählt.");
    const n = clean(nr);
    const alt = (await sGet(ERLOES_SCHICHT_KEY, {})) || {};
    const neu = ks.filter((k) => !(alt[k] && clean(alt[k].nr) === n));
    if (!neu.length) return { zuordnung: alt, geaendert: 0 };   // rejoué à l'identique : rien à écrire
    const ts = new Date().toISOString();
    const z = { ...alt };
    neu.forEach((k) => { z[k] = { nr: n, von: akteur || "", ts }; });
    await sSet(ERLOES_SCHICHT_KEY, z);
    await logEreignis({ aktion: "erloes_schicht_zugeordnet", ...(akteur ? { akteur } : {}), ref: neu.join(","),
      details: { nr: n, baustelle: clean(baustelle), schichten: neu,
        ersetzt: neu.filter((k) => alt[k] && clean(alt[k].nr)).map((k) => ({ schicht: k, nr: clean(alt[k].nr) })),
        geldeingang: p.row && p.row.eingNetto != null ? Number(p.row.eingNetto) : null } });
    invalidate();
    return { zuordnung: z, geaendert: neu.length };
  },

  /** Le retrait exige un MOTIF : il ôte un Geldeingang d'une Baustelle, et le
   *  Verlauf doit dire pourquoi (gate-sweep MISSING REASON). */
  async entfernen({ keys = [], akteur = "", baustelle = "", grund = "" }) {
    if (!clean(grund)) throw new Error("Ohne Begründung lässt sich die Rechnung nicht von der Schicht entfernen.");
    const alt = (await sGet(ERLOES_SCHICHT_KEY, {})) || {};
    const weg = gueltig(keys).filter((k) => alt[k]);
    if (!weg.length) return { zuordnung: alt, geaendert: 0 };
    const z = { ...alt };
    weg.forEach((k) => { delete z[k]; });
    await sSet(ERLOES_SCHICHT_KEY, z);
    await logEreignis({ aktion: "erloes_schicht_entfernt", ...(akteur ? { akteur } : {}), ref: weg.join(","),
      details: { baustelle: clean(baustelle), grund: clean(grund), schichten: weg.map((k) => ({ schicht: k, nr: clean(alt[k].nr) })) } });
    invalidate();
    return { zuordnung: z, geaendert: weg.length };
  },
};

export const erloesSchichtRepository = seriellesRepository(ERLOES_SCHICHT_KEY, _roh, {
  nurLesen: ["list"],
  // Le domaine en LITTÉRAL (= ERLOES_BEREICH) : le Gate Sweep lit la porte dans CE fichier et ne résout pas un import.
  wache: torWache("erloes_zuordnung", { ohneWache: ["list"] }),
});
