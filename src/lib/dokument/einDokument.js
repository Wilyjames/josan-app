// ============================================================
//  EXT-28 · D2 (K3-D2, 29.10.2026, #20 6491415913) — UN DOCUMENT (ET SA
//  CHAÎNE) SANS TIRER LE CATALOGUE, DERRIÈRE read_from["kvs:dokumente"].
//
//  POURQUOI. `state:dokumente` (3,7 Mo en Prod) est lu entier pour ouvrir UNE
//  fiche. Les portes serveur `dokument_lesen` / `dokument_kette_lesen`
//  (20261031021000) rendent la fiche, ou la chaîne de versions d'une racine,
//  sous le MÊME droit que le KV, depuis le miroir `ausgangsdokumente` quand le
//  mode le dit, avec repli sur le KV dans la même requête.
//
//  LE MODE (backendFlag.modusFuer, Standard kv) :
//   · kv     → le catalogue (dokumentAblage.liste), AUCUN appel serveur : rien
//              ne change ;
//   · dual   → le catalogue fait foi ; la porte serveur se lit à côté et se
//              compare (fiche normalisée) — un écart se compte, jamais une
//              valeur ; une panne de la porte se compte et ne gêne rien ;
//   · tables → la porte serveur ; sur erreur, repli sur le catalogue.
//  Le serveur lit son propre mode (le même interrupteur) : un client en
//  retard sur la carte (cache 5 min) reçoit au pire la fiche du KV.
//
//  Écrire ne passe pas ici : toutes les écritures restent celles de
//  ablage.js (CAS sur la clé, dokument_setzen). Aucune vue n'est encore
//  branchée (App.jsx neutre) : `einDokument.lesen(id)` / `.kette(wurzel)`.
//  Banc : src/__tests__/ext28/d2-ein-dokument-modul.test.js.
// ============================================================
import { normDokument, versionsKette } from "./objekt.js";
import { ausstehendeSchreibungen } from "../storage.js";
const DOKUMENTE_KEY = "state:dokumente";   // = ablage.js#DOKUMENTE_KEY (pas d'import : ablage.js se charge paresseusement ici)

/** Le domaine de lecture dans app_config.read_from (kvLeseQuellen.js, LESE_PRAEFIX). */
export const D2_DOMAENE = "kvs:dokumente";

const MODI = ["kv", "dual", "tables"];
// Égalité de CONTENU : le miroir est jsonb, qui range les clés à sa façon ; l'ordre des clés ne compte pas, celui des listes si.
const stabil = (v) => (Array.isArray(v) ? v.map(stabil)
  : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stabil(v[k])])) : v);
export const gleich = (a, b) => JSON.stringify(stabil(a)) === JSON.stringify(stabil(b));

/**
 * @param {object} o
 * @param {(id: string, demo: boolean) => Promise<any>} o.lesenRpc   dokument_lesen
 * @param {(wurzel: string, demo: boolean) => Promise<any>} o.ketteRpc dokument_kette_lesen
 * @param {() => Promise<any[]>} o.katalog  la liste du magasin (dokumentAblage.liste)
 * @param {() => (string|Promise<string>)} o.modus
 */
export function einDokumentAnbinden({ lesenRpc, ketteRpc, katalog, modus, warn = () => {}, dokumenteInFile = () => false }) {
  const zaehler = { katalog: 0, server: 0, abweichend: 0, rueckfall: 0 };
  const modusLesen = async () => { let m; try { m = await modus(); } catch { m = "kv"; } return MODI.includes(m) ? m : "kv"; };
  const liste = async () => { zaehler.katalog += 1; const l = await katalog(); return Array.isArray(l) ? l : []; };

  async function ausKatalogEins(id) {
    const d = (await liste()).find((x) => x && x.id === id) || null;
    return { da: !!d, dokument: d, quelle: "katalog" };
  }
  async function ausKatalogKette(w) {
    const k = versionsKette(await liste(), w);
    return { da: k.length > 0, kette: k, quelle: "katalog" };
  }
  async function vomServerEins(id, demo) {
    zaehler.server += 1;
    const r = await lesenRpc(id, demo);
    if (!r || typeof r !== "object") throw new Error("dokument_lesen : leer");
    const d = r.da && r.dokument ? normDokument(r.dokument) : null;
    return { da: !!d, dokument: d, quelle: r.quelle || "server", version: r.version == null ? null : Number(r.version) };
  }
  async function vomServerKette(w, demo) {
    zaehler.server += 1;
    const r = await ketteRpc(w, demo);
    if (!r || typeof r !== "object" || !Array.isArray(r.kette)) throw new Error("dokument_kette_lesen : leer");
    const k = versionsKette(r.kette, w);
    return { da: k.length > 0, kette: k, quelle: r.quelle || "server", version: r.version == null ? null : Number(r.version) };
  }

  async function gemessen(m, ausKatalog, vomServer, vergleich) {
    if (m === "kv") return ausKatalog();
    if (m === "dual") {
      const k = await ausKatalog();
      try { const s = await vomServer(); if (!vergleich(k, s)) zaehler.abweichend += 1; }
      catch (e) { zaehler.rueckfall += 1; warn("[d2] Server-Lesung im dual-Modus fehlgeschlagen", e); }
      return k;
    }
    try { return await vomServer(); }
    catch (e) { zaehler.rueckfall += 1; warn("[d2] Server-Lesung fehlgeschlagen — Katalog", e); return ausKatalog(); }
  }

  // DOKUMENTE-TETES (06.11.2026) — `server: true` : la porte serveur MÊME en kv
  // (le serveur y lit le KV, sous le même droit), avec le repli de `tables` sur
  // le catalogue si elle tombe. Pour les vues de liste qui lisent les TÊTES
  // (listenLeser.js) : la fiche complète sans tirer le catalogue. dual inchangé.
  // SAUF si une écriture de state:dokumente de CE poste attend encore en file
  // (VERDICT C.rel-doktet, Majeur) : la porte rendrait la fiche d'AVANT la saisie,
  // et un geste qui range la fiche entière (quittance) l'écraserait sans bruit.
  // Le catalogue rend alors la valeur en file (sGet), comme koepfe.js le fait.
  const inFile = () => { try { return !!dokumenteInFile(); } catch { return true; } };   // au moindre doute : le catalogue
  const mitServer = (m, server) => (server && m === "kv" && !inFile() ? "tables" : m);

  return {
    /** Une fiche par id (normalisée), ou `{ da: false }`. */
    async lesen(id, { demo = false, server = false } = {}) {
      const i = String(id == null ? "" : id).trim();
      if (!i) return { da: false, dokument: null, quelle: "ohne_id" };
      return gemessen(mitServer(await modusLesen(), server), () => ausKatalogEins(i), () => vomServerEins(i, demo),
        (k, s) => k.da === s.da && gleich(k.dokument, s.dokument));
    },
    /** La chaîne de versions d'une racine, triée par version (objekt.js#versionsKette). */
    async kette(wurzel, { demo = false, server = false } = {}) {
      const w = String(wurzel == null ? "" : wurzel).trim();
      if (!w) return { da: false, kette: [], quelle: "ohne_id" };
      return gemessen(mitServer(await modusLesen(), server), () => ausKatalogKette(w), () => vomServerKette(w, demo),
        (k, s) => gleich(k.kette, s.kette));
    },
    /** Diagnostic : compteurs seulement, jamais une valeur. */
    status: async () => ({ modus: await modusLesen(), ...zaehler }),
  };
}

/** Le branchement de l'application (imports paresseux : ni supabase.js ni ablage.js au chargement). */
export const einDokument = einDokumentAnbinden({
  lesenRpc: async (id, demo) => {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("dokument_lesen", { p_id: id, p_demo: !!demo });
    if (error) throw error;
    if (data && data.quelle === "verweigert" && !demo) {   // r363.8 (Schalter e16_01 EIN, MA-Sitzung) : die Kette über die Server-Tür
      const k = await (await import("./dokumentKetten.js")).kettenDerIdsLesen([id]);
      const d = k ? k.liste.find((x) => x && x.id === id) || null : null;
      if (k) return { da: !!d, dokument: d, version: k.version, quelle: "kette" };
    }
    return data;
  },
  ketteRpc: async (w, demo) => {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("dokument_kette_lesen", { p_wurzel: w, p_demo: !!demo });
    if (error) throw error;
    if (data && data.quelle === "verweigert" && !demo) {   // r363.8 : wie oben, die Kette der Wurzel
      const k = await (await import("./dokumentKetten.js")).kettenDerIdsLesen([w]);
      if (k) return { da: k.liste.length > 0, kette: k.liste, version: k.version, quelle: "kette" };
    }
    return data;
  },
  katalog: async () => (await import("./ablage.js")).dokumentAblage.liste(),
  modus: async () => (await import("../../data/backendFlag.js")).modusFuer(D2_DOMAENE),
  warn: (t, e) => console.warn(t, e),
  dokumenteInFile: () => ausstehendeSchreibungen().some((x) => x && x.key === DOKUMENTE_KEY),
});
