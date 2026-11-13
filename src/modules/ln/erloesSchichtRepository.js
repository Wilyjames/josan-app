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
import { ERLOES_SCHICHT_KEY, ERLOES_SCHICHT_QK, schichtAusKey, zuordnungPruefen, schichtNummern } from "./erloesSchicht.js"; import { registerV5An } from "./registerV5.js";   // HOTFIX 13.11 : EIN = plusieurs factures par Schicht

const invalidate = () => { try { queryClient.invalidateQueries({ queryKey: ERLOES_SCHICHT_QK }); } catch { /* hors React */ } };
const gueltig = (keys) => [...new Set((keys || []).map(String))].filter((k) => schichtAusKey(k));

const _roh = {
  async list() { return (await sGet(ERLOES_SCHICHT_KEY, {})) || {}; },

  /** @rueckweg entfernen — la Nr. posée se retire Schicht par Schicht. */
  async zuordnen({ keys = [], nr, rechnreg, akteur = "", baustelle = "", mehrere = registerV5An() }) {
    const ks = gueltig(keys);
    const p = zuordnungPruefen(rechnreg, nr);
    if (!p.ok) throw new Error(p.grund);
    if (!ks.length) throw new Error("Keine Schicht gewählt.");
    const n = clean(nr);
    const alt = (await sGet(ERLOES_SCHICHT_KEY, {})) || {};
    // HOTFIX 13.11 · `mehrere` (EIN) : la Nr. s'AJOUTE à la liste de la Schicht ; AUS : elle remplace, comme avant.
    const neu = ks.filter((k) => (mehrere ? !schichtNummern(alt[k]).includes(n) : !(alt[k] && clean(alt[k].nr) === n)));
    if (!neu.length) return { zuordnung: alt, geaendert: 0 };   // rejoué à l'identique : rien à écrire
    const ts = new Date().toISOString();
    const z = { ...alt };
    neu.forEach((k) => { const liste = mehrere ? [...schichtNummern(alt[k]), n] : [n]; z[k] = { nr: liste[0], ...(liste.length > 1 ? { nrs: liste } : {}), von: akteur || "", ts }; });
    await sSet(ERLOES_SCHICHT_KEY, z);
    await logEreignis({ aktion: "erloes_schicht_zugeordnet", ...(akteur ? { akteur } : {}), ref: neu.join(","),
      details: { nr: n, baustelle: clean(baustelle), schichten: neu,
        ersetzt: mehrere ? [] : neu.filter((k) => alt[k] && clean(alt[k].nr)).map((k) => ({ schicht: k, nr: clean(alt[k].nr) })),
        geldeingang: p.row && p.row.eingNetto != null ? Number(p.row.eingNetto) : null } });
    invalidate();
    return { zuordnung: z, geaendert: neu.length };
  },

  /** Le retrait exige un MOTIF : il ôte un Geldeingang d'une Baustelle, et le
   *  Verlauf doit dire pourquoi (gate-sweep MISSING REASON). */
  async entfernen({ keys = [], akteur = "", baustelle = "", grund = "", nr = "" }) {
    if (!clean(grund)) throw new Error("Ohne Begründung lässt sich die Rechnung nicht von der Schicht entfernen.");
    const alt = (await sGet(ERLOES_SCHICHT_KEY, {})) || {};
    const n = clean(nr);   // HOTFIX 13.11 : avec `nr`, seule CETTE facture quitte la Schicht ; les autres restent
    const weg = gueltig(keys).filter((k) => alt[k] && (!n || schichtNummern(alt[k]).includes(n)));
    if (!weg.length) return { zuordnung: alt, geaendert: 0 };
    const z = { ...alt };
    weg.forEach((k) => {
      const rest = n ? schichtNummern(alt[k]).filter((x) => x !== n) : [];
      if (!rest.length) { delete z[k]; return; }
      const ohne = { ...alt[k] }; delete ohne.nrs;
      z[k] = { ...ohne, nr: rest[0], ...(rest.length > 1 ? { nrs: rest } : {}) };
    });
    await sSet(ERLOES_SCHICHT_KEY, z);
    await logEreignis({ aktion: "erloes_schicht_entfernt", ...(akteur ? { akteur } : {}), ref: weg.join(","),
      details: { baustelle: clean(baustelle), grund: clean(grund), schichten: weg.map((k) => ({ schicht: k, nr: n || schichtNummern(alt[k]).join(", ") })) } });
    invalidate();
    return { zuordnung: z, geaendert: weg.length };
  },
};

export const erloesSchichtRepository = seriellesRepository(ERLOES_SCHICHT_KEY, _roh, {
  nurLesen: ["list"],
  // Le domaine en LITTÉRAL (= ERLOES_BEREICH) : le Gate Sweep lit la porte dans CE fichier et ne résout pas un import.
  wache: torWache("erloes_zuordnung", { ohneWache: ["list"] }),
});
