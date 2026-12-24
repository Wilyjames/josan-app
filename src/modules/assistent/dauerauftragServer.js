// ============================================================
//  PLAN SMART 12.11 · CH12 — LES ORDRES PERMANENTS SUR LE COMPTE, PRÉPARÉS PAR LE SERVEUR.
//
//  « Jeden Freitag um 15 Uhr: bereite die LN der Woche vor » : à l'heure dite, le serveur
//  pose une PRÉPARATION « wartet auf Ja » (20261112420400, smart_dauerauftraege_vorbereiten,
//  pg_cron toutes les 15 min). Rien n'est exécuté : le oui (ou le non) de la personne est la
//  seule chose qui change la préparation, et le geste lui-même reste celui de l'écran.
//
//  AUS par défaut : `read_from["smart.dauerauftrag_server"] = "ein"`. À AUS, ce client n'est
//  pas appelé (`dauerauftragServerAn` faux) et la liste reste sur l'appareil, comme hier
//  (lib/assistent/dauerauftraege.js). Fiche : docs/schalter/smart-dauerauftrag-server.md.
//
//  `rpc(name, args)` est injecté : le banc pglite passe le vrai Postgres, l'app la porte
//  supabase (importée à la demande — rien de plus au démarrage).
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { rhythmusLesen, DAUER_STAND } from "../../lib/assistent/dauerauftraege.js";

const txt = (v) => String(v == null ? "" : v).trim();

export const SMART_DAUERAUFTRAG_SERVER = "smart.dauerauftrag_server";

export function dauerauftragServerAn(karte) {
  try {
    const k = karte === undefined ? readFromKarte() : karte;
    return !!k && typeof k === "object" && k[SMART_DAUERAUFTRAG_SERVER] === "ein";
  } catch { return false; }
}

/** La porte de l'app : supabase.rpc, l'erreur jetée avec son code SQL. */
export async function standardRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error, status } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message); e.code = error.code; e.status = status; throw e; }
  return data;
}

/** Les préparations, telles que l'écran les lit : celles qui attendent d'abord. */
export const VORBEREITUNG_STAND = Object.freeze({ WARTET: "wartet_auf_ja", JA: "ja", NEIN: "nein" });

export function dauerauftragServer({ rpc = standardRpc } = {}) {
  return {
    /** MES ordres permanents (liste, plus récents d'abord). */
    async lesen() {
      const r = await rpc("smart_dauerauftraege_lesen", {});
      return Array.isArray(r) ? r : [];
    },
    /** Poser ou changer UN ordre (même forme que dauerauftragNeu). Refus local d'abord :
     *  un rythme illisible ne part pas au serveur. */
    async setzen(auftrag) {
      const a = auftrag && typeof auftrag === "object" ? auftrag : {};
      const r = rhythmusLesen(a.rhythmus);
      if (!txt(a.id) || !txt(a.satz) || !r) return { refus: "ungueltig" };
      const stand = Object.values(DAUER_STAND).includes(txt(a.stand)) ? txt(a.stand) : DAUER_STAND.AKTIV;
      return rpc("smart_dauerauftrag_setzen", { p_id: txt(a.id), p_satz: txt(a.satz), p_rhythmus: r, p_stand: stand });
    },
    /** Ce que l'appareil tient déjà passe sur le compte, une fois (rien n'est perdu au passage). */
    async uebernehmen(lokaleListe) {
      const aus = [];
      for (const a of Array.isArray(lokaleListe) ? lokaleListe : []) {
        try { const r = await this.setzen(a); aus.push({ id: txt(a && a.id), ok: !(r && r.refus) }); }
        catch (e) { aus.push({ id: txt(a && a.id), ok: false, code: e && e.code }); }
      }
      return aus;
    },
    /** MES préparations : `wartet_auf_ja` d'abord. */
    async vorbereitungen() {
      const r = await rpc("smart_vorbereitungen_lesen", {});
      return Array.isArray(r) ? await mitEinerHand(r) : [];   // Z1 fix 4 (zwilling:alle_sinne_1213) : AUS, la liste telle quelle
    },
    /** Le oui ou le non à UNE préparation — rien d'autre n'est écrit. */
    async antworten(vorbereitung, ja) {
      const v = vorbereitung || {};
      return rpc("smart_vorbereitung_antworten", { p_dauerauftrag_id: txt(v.dauerauftragId), p_faellig_am: txt(v.faelligAm), p_ja: !!ja });
    },
  };
}

/** Ce qui attend un oui, pour la Lage et l'onglet Heute : `null` = pas lu (jamais « rien »). */
export function wartendeVorbereitungen(liste) {
  if (!Array.isArray(liste)) return null;
  return liste.filter((v) => v && txt(v.stand) === VORBEREITUNG_STAND.WARTET);
}

/** La clé de lecture de l'onglet Heute (vorbereitungen + liste du compte). */
export const VORBEREITUNGEN_QK = ["smart", "dauerauftrag-server"];

/** Les trois gestes, sans React : le oui répond « ja » PUIS ouvre le chemin d'hier ; le non
 *  ne fait que répondre ; sichern passe les ordres de l'appareil sur le compte. */
export function vorbereitungsGesten(r, { dauerListe = null, onVorbereiten = null } = {}) {
  return {
    ja: async (v) => { await r.antworten(v, true); if (typeof onVorbereiten === "function") onVorbereiten({ id: v.dauerauftragId, satz: v.satz }); },
    nein: async (v) => { await r.antworten(v, false); },
    sichern: async () => { await r.uebernehmen(dauerListe); },
  };
}

// Z1 · FIX 4 (13.12.2026) — « une seule main » : une préparation « wartet auf Ja » tant que la ligne du catalogue
// (« Vom Server vorbereitet ») n'est pas au niveau 4 ; la raison voyage avec elle. AUS : la liste reçue, intacte.
import { eineHandLesen, dauerauftragHand } from "../../lib/ketten/eineHand.js";
export async function mitEinerHand(liste, { lesen = eineHandLesen } = {}) {
  const hand = await lesen();
  if (!hand) return liste;
  const h = dauerauftragHand(hand);
  return liste.map((v) => (v && txt(v.stand) === VORBEREITUNG_STAND.WARTET && h ? { ...v, hand: h } : v));
}
