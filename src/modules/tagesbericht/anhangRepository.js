// ============================================================
//  TAGESBERICHT · ANHÄNGE — LA PORTE CLIENT (clé tagesbericht:anhang, migration 20261127120000_tagesbericht_anhang.sql).
//  Fichier à part de repository.js (liste fermée des RPC de la Stufe A), comme fristenRepository.js. Mêmes règles : la
//  forme du serveur, ou `{ fehler, code }`, jamais une exception. Les noms des RPC et du bucket sont écrits EN LITTÉRAL.
//
//  ENVOYER un fichier (hochladen) = trois pas, chacun annoncé à `onPhase` :
//    ① « anmelden »  : tagesbericht_anhang_anmelden(datum, name, typ, groesse) — le serveur juge (soi, jour enregistré,
//      ≤ 10 Mo, ≤ 10 par jour, type) et rend le chemin ;
//    ② « senden »    : le fichier va au bucket PRIVÉ `tagesbericht-anhang` sous ce chemin (upsert interdit : la policy
//      n'ouvre que l'INSERT, au chemin annoncé, pendant 30 minutes) ;
//    ③ « bestaetigen » : tagesbericht_anhang_bestaetigen(id) — le serveur relit l'objet et sa taille.
//  Un pas tombé rend `{ fehler, code }` : rien n'est montré comme joint tant que ③ n'a pas répondu.
//  OUVRIR : une URL signée COURTE (ANHANG_URL_S, 2 min), demandée au moment du clic (la policy SELECT juge : soi, ou
//  la leitung). RETIRER : tagesbericht_anhang_archivieren(id) — depuis 20261128300000 (Art. 17) un EFFACEMENT : la ligne
//  part, le chemin du fichier va dans la file que vide supabase/functions/tagesbericht-anhang-loeschen.
//
//  DÉMO (mode démo de la maison) : un petit magasin en mémoire, aux mêmes formes et aux mêmes refus de limite ; le
//  fichier reste dans l'onglet (URL d'objet du navigateur), rien ne part.
//  Aucun lien avec la paie.
// ============================================================
import { demoAktiv, fehlerAus, demoStoerungAntwort } from "./repository.js";
import { demoStoerung } from "./demo.js";
import { ANHANG_MAX_TAG, ANHANG_URL_S, anhangPruefen, anhangTyp, endung } from "./anhang.js";

const GELESEN_NICHT = "Anhänge konnten nicht geladen werden.";
const GESENDET_NICHT = "Datei nicht gesendet — bitte erneut versuchen.";
const OFFEN_NICHT = "Datei konnte nicht geöffnet werden.";
const ENTFERNT_NICHT = "Anhang nicht entfernt — bitte erneut versuchen.";

/** Les RPC du lot (le banc les compare à la migration). */
export const ANHANG_RPC = Object.freeze(["tagesbericht_anhaenge_lesen", "tagesbericht_anhang_anmelden",
  "tagesbericht_anhang_archivieren", "tagesbericht_anhang_bestaetigen"]);

let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison, chargé au premier appel). */
export function _bancAnhangClientSetzen(c) { bancClient = c || null; }
const client = async () => bancClient || (await import("../../supabase.js")).supabase;
async function aufruf(generisch, rufen) {
  let res;
  try { res = await rufen(await client()); } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) return fehlerAus(error, generisch);
  return data;
}
const demo = (fn, art = {}) => Promise.resolve().then(() => demoStoerungAntwort(demoStoerung(), art) || fn());

// ---- démo ----
const DEMO = { liste: [], n: 0 };
/** Bancs : vider le magasin de démo. */
export function _demoAnhangZuruecksetzen() {
  for (const a of DEMO.liste) { try { if (a._url && typeof URL !== "undefined" && URL.revokeObjectURL) URL.revokeObjectURL(a._url); } catch { /* rien */ } }
  DEMO.liste = []; DEMO.n = 0;
}
/** Démo et bancs : poser une pièce jointe SIMULÉE (aucun fichier) au jour d'un profil (`profil` null = soi), pour montrer
 *  la lecture de la leitung sans envoi. Jamais appelé par l'app. */
export function _demoAnhangSimulieren({ profil = null, datum, name, typ, groesse = 1 } = {}) {
  DEMO.n += 1;
  const id = "demo-anhang-" + DEMO.n;
  DEMO.liste.push({ id, profil: profil || "ich", datum, name, typ: typ || anhangTyp(name, "") || "application/pdf", groesse: Number(groesse),
    pfad: "demo/" + datum + "/" + id + "." + endung(name), erstellt_am: new Date().toISOString(), _url: null });
  return id;
}
const demoJson = (a) =>({ id: a.id, datum: a.datum, name: a.name, typ: a.typ, groesse: a.groesse, pfad: a.pfad,
  erstellt_am: a.erstellt_am, hochgeladen: true, archiviert: !!a.archiviert });
const demoPorte = {
  lesen({ profil, von, bis }) {
    const wer = profil || "ich";
    return { profil_id: profil || null, von, bis, grenzen: { max_bytes: 10485760, max_tag: ANHANG_MAX_TAG },
      anhaenge: DEMO.liste.filter((a) => a.profil === wer && !a.archiviert && a.datum >= von && a.datum <= bis).map(demoJson) };
  },
  hochladen({ datum, datei }) {
    const da = DEMO.liste.filter((a) => a.profil === "ich" && a.datum === datum && !a.archiviert).length;
    const nein = anhangPruefen(datei, da);
    if (nein) return { fehler: nein, code: "22023" };
    DEMO.n += 1;
    const id = "demo-anhang-" + DEMO.n;
    let url = null;
    try { if (typeof URL !== "undefined" && URL.createObjectURL && typeof Blob !== "undefined" && datei instanceof Blob) url = URL.createObjectURL(datei); } catch { url = null; }
    const a = { id, profil: "ich", datum, name: String(datei.name), typ: anhangTyp(datei.name, datei.type), groesse: Number(datei.size),
      pfad: "demo/" + datum + "/" + id + "." + endung(datei.name), erstellt_am: new Date().toISOString(), _url: url };
    DEMO.liste.push(a);
    return demoJson(a);
  },
  oeffnen({ pfad }) {
    const a = DEMO.liste.find((x) => x.pfad === pfad && !x.archiviert);
    return a ? { url: a._url || "about:blank" } : { fehler: OFFEN_NICHT, code: null };
  },
  archivieren({ id }) {
    const a = DEMO.liste.find((x) => x.id === id && x.profil === "ich");
    if (!a) return { fehler: "Keine Berechtigung — nur die eigenen Anhänge", code: "42501" };
    DEMO.liste.splice(DEMO.liste.indexOf(a), 1);   // Art. 17 (20261128300000) : effacé, plus seulement archivé
    try { if (a._url && typeof URL !== "undefined" && URL.revokeObjectURL) URL.revokeObjectURL(a._url); } catch { /* rien à libérer */ }
    return { id, archiviert: true, geloescht: true };
  },
};

export const anhangRepository = Object.freeze({
  /** Les pièces jointes d'une période (≤ 62 jours) : les siennes (`profil` null), ou celles d'un autre (leitung). */
  lesen({ profil = null, von, bis } = {}) {
    if (demoAktiv()) return demo(() => demoPorte.lesen({ profil, von, bis }));
    return aufruf(GELESEN_NICHT, (s) => s.rpc("tagesbericht_anhaenge_lesen", { p_profil: profil || null, p_von: von, p_bis: bis }));
  },
  /** Joindre `datei` (File) à SON jour `datum`. `schonDa` = pièces déjà jointes ce jour-là (refus clair avant l'envoi).
   *  `onPhase(phase)` : "anmelden" | "senden" | "bestaetigen". → l'Anhang confirmé | { fehler, code } */
  async hochladen({ datum, datei, schonDa = 0, onPhase } = {}) {
    const phase = (p) => { try { if (typeof onPhase === "function") onPhase(p); } catch { /* écran démonté */ } };
    const vorher = anhangPruefen(datei, schonDa);
    if (vorher) return { fehler: vorher, code: "22023" };
    const typ = anhangTyp(datei.name, datei.type);
    phase("anmelden");
    if (demoAktiv()) {
      const r = await demo(() => null, { schreibt: true });
      if (r) return r;
      phase("senden");
      await new Promise((ok) => setTimeout(ok, 250));
      phase("bestaetigen");
      return demoPorte.hochladen({ datum, datei });
    }
    const a = await aufruf(GESENDET_NICHT, (s) => s.rpc("tagesbericht_anhang_anmelden",
      { p_datum: datum, p_name: datei.name, p_typ: typ, p_groesse: Number(datei.size) }));
    if (!a || a.fehler) return a || { fehler: GESENDET_NICHT, code: null };
    phase("senden");
    const hoch = await aufruf(GESENDET_NICHT, (s) => s.storage.from("tagesbericht-anhang")
      .upload(a.pfad, datei, { contentType: a.typ || typ, upsert: false, cacheControl: "0" }));
    if (hoch && hoch.fehler) return hoch;
    phase("bestaetigen");
    return aufruf(GESENDET_NICHT, (s) => s.rpc("tagesbericht_anhang_bestaetigen", { p_id: a.id }));
  },
  /** Une URL signée COURTE pour ouvrir le fichier. → { url } | { fehler, code } */
  async oeffnen({ pfad } = {}) {
    if (demoAktiv()) return demo(() => demoPorte.oeffnen({ pfad }));
    const r = await aufruf(OFFEN_NICHT, (s) => s.storage.from("tagesbericht-anhang").createSignedUrl(pfad, ANHANG_URL_S));
    if (r && r.fehler) return r;
    const url = r && (r.signedUrl || r.signedURL);
    return url ? { url } : { fehler: OFFEN_NICHT, code: null };
  },
  /** Retirer SA pièce jointe = l'effacer (Art. 17, 20261128300000). → { id, archiviert, geloescht } | { fehler, code } */
  archivieren({ id } = {}) {
    if (demoAktiv()) return demo(() => demoPorte.archivieren({ id }), { schreibt: true });
    return aufruf(ENTFERNT_NICHT, (s) => s.rpc("tagesbericht_anhang_archivieren", { p_id: id }));
  },
});
