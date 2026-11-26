// ============================================================
//  TAGESBERICHT · C4 — MOINS DE CLOCHES (26.11.2026, clé tagesbericht:vorrat_ruhe ; concept v7 §4 « C », T2 §2.4).
//  (a) Quand la fonction d'un fait a un TITULAIRE affecté un jour ouvré (le serveur le dit : tagesbericht_vorrat_ruhe(),
//      20261126110000 — des codes de règle, aucune personne, aucune présence : k97p R1), la cloche AU GESTIONNAIRE du
//      même fait se tait (elle sort du soll : la sentinelle la retire). Les cloches aux Mitarbeiter ne changent JAMAIS.
//      Familles (liste fermée, jumelle de tagesbericht_vorrat_ruhe_familien()) :
//        · material_rueckgabe_ueberfaellig ↔ `material-rg-faellig:…:dispo`    → dispo:material   (MaterialWaechter)
//        · fahrzeug_tuev_laeuft_ab         ↔ `fz-tuev:…:dispo:chefin`         → la Leitung       (FuhrparkWaechter),
//          SEULEMENT au palier de 30 jours (k97p R3 : celui que la règle de la file couvre) ; à 60 jours, à 7 jours et
//          une fois expiré, la Leitung est toujours prévenue.
//      k97p R2 : beleg_fehlt (Tankbeleg 14 j → dispo:kraftstoff) ne se tait PAS : son fait est un compte d'ensemble.
//  (b) La TodoEcke (« Meine Aufgaben ») ne propose plus les 5 familles de Vorschläge qui doublent la file :
//      auto:ln (ln_fehlt), auto:beleg (beleg_fehlt), auto:dok (nachweis_laeuft_ab / ma_nicht_planbar),
//      auto:anfrage (kraftstoff_offen), auto:unbest (schicht_unbestaetigt). Rechnung et Kosten restent.
//  Clé AUS : `useVorratRuhe` rend RUHE_LEER (le même tableau gelé, aucune requête), les filtres rendent LEUR ENTRÉE
//  telle quelle (même objet) → sentinelles et TodoEcke d'hier, au bit près.
//  Limite : une famille dont le SERVEUR mène les cloches (waechterUhr, serverFuehrt) n'est pas touchée ici.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tagesberichtVorratRuheAn } from "./schalter.js";

export const RUHE_FAMILIEN = Object.freeze(["material_rueckgabe_ueberfaellig", "fahrzeug_tuev_laeuft_ab"]);
/** k97p R3 : le seul palier TÜV où la Leitung se tait (la règle fahrzeug_tuev_laeuft_ab couvre ≤ 30 jours). */
export const RUHE_TUEV_STUFE = 30;
export const RUHE_LEER = Object.freeze([]);
/** Les préfixes des Vorschläge qui doublent la file (T2 §1.3 B, §2.3-4). */
export const VORSCHLAG_DOPPEL = Object.freeze(["auto:ln:", "auto:beleg:", "auto:dok:", "auto:anfrage:", "auto:unbest"]);

/** La famille (code de règle) d'une cloche AU GESTIONNAIRE, ou null (cloche à une personne, ou hors liste). */
export function ruheFamilie(id, an) {
  const i = String(id || ""), a = String(an || "");
  if (a === "dispo:material" && i.startsWith("material-rg-faellig:") && i.endsWith(":dispo")) return "material_rueckgabe_ueberfaellig";
  if (a === "dispo:chefin" && i.startsWith("fz-tuev:")) return "fahrzeug_tuev_laeuft_ab";
  return null;
}
const still = (ruhe, id, an) => { const f = ruheFamilie(id, an); return !!f && ruhe.includes(f); };

/** (a) Les cloches, moins celles au gestionnaire d'une famille au repos. ruhe vide → la MÊME liste. */
export function ruheMeldungen(meldungen, ruhe = RUHE_LEER) {
  if (!Array.isArray(ruhe) || !ruhe.length || !Array.isArray(meldungen)) return meldungen;
  return meldungen.filter((m) => !(m && still(ruhe, m.id, m.an)));
}
/** (a) Les destinataires d'une cloche TÜV, moins la Leitung quand la famille est au repos ET que la cloche est au palier
 *  de 30 jours (jamais à 60 ni à 7, jamais expiré : k97p R3). ruhe vide, autre palier → la MÊME liste. */
export function ruheEmpfaenger(empfaenger, ruhe = RUHE_LEER, { stufe = null, abgelaufen = false } = {}) {
  if (!Array.isArray(ruhe) || !ruhe.includes("fahrzeug_tuev_laeuft_ab") || !Array.isArray(empfaenger)) return empfaenger;
  if (abgelaufen || stufe !== RUHE_TUEV_STUFE) return empfaenger;
  return empfaenger.filter((an) => an !== "dispo:chefin");
}
/** (b) Les Vorschläge de la TodoEcke, moins les 5 familles qui doublent la file — clé C4 seulement. AUS → la MÊME liste. */
export function vorratRuheVorschlaege(drafts) {
  if (!tagesberichtVorratRuheAn() || !Array.isArray(drafts)) return drafts;
  return drafts.filter((d) => !VORSCHLAG_DOPPEL.some((p) => String((d && d.vorschlagKey) || "").startsWith(p)));
}

let bancClient = null;
/** Banc seulement : un client Supabase simulé. */
export function _bancRuheClientSetzen(c) { bancClient = c || null; }
async function ruheLesen() {
  const supabase = bancClient || (await import("../../supabase.js")).supabase;
  const { data, error } = await supabase.rpc("tagesbericht_vorrat_ruhe");
  if (error) throw new Error(error.message || "Ruhe nicht lesbar");
  return Array.isArray(data) ? Object.freeze(data.filter((x) => RUHE_FAMILIEN.includes(x))) : RUHE_LEER;
}
const gleich = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
/** (a) Les familles au repos maintenant. Clé AUS, pas encore lu ou refus : RUHE_LEER (aucune cloche ne se tait).
 *  Sans react-query (les sentinelles se montent aussi hors d'un QueryClientProvider : banc k4 glocken-waechter-nur-hinfaellig) :
 *  useState + useEffect seulement ; lecture au montage, puis à chaque retour de l'écran au premier plan (`visibilitychange`
 *  → visible, et `focus`) ; aucune minuterie répétée (règle schnell, cas 13) ; les écouteurs partent au démontage ;
 *  même contenu → MÊME tableau. */
export function useVorratRuhe() {
  const an = tagesberichtVorratRuheAn();
  const [stand, setStand] = useState(RUHE_LEER);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    const setzen = (r) => { if (lebt) setStand((alt) => (r.length ? (gleich(alt, r) ? alt : r) : RUHE_LEER)); };
    const holen = () => ruheLesen().then(setzen, () => setzen(RUHE_LEER));
    holen();
    const doc = typeof document !== "undefined" && document && typeof document.addEventListener === "function" ? document : null;
    const win = typeof window !== "undefined" && window && typeof window.addEventListener === "function" ? window : null;
    const sichtbar = () => { if (!doc || doc.visibilityState === undefined || doc.visibilityState === "visible") holen(); };
    if (doc) doc.addEventListener("visibilitychange", sichtbar);
    if (win) win.addEventListener("focus", sichtbar);
    return () => {
      lebt = false;
      if (doc) doc.removeEventListener("visibilitychange", sichtbar);
      if (win) win.removeEventListener("focus", sichtbar);
    };
  }, [an]);
  return an ? stand : RUHE_LEER;
}

/** FuhrparkWaechter : la liste des véhicules est une dépendance de son effet (ligne épinglée par ba05-tagestakt) ;
 *  quand le repos change, une COPIE de la liste relance l'effet. Repos vide (clé AUS) → le MÊME objet `fp`. */
export function useMitRuhe(fp, ruhe = RUHE_LEER) {
  return useMemo(() => (ruhe === RUHE_LEER || !fp || !Array.isArray(fp.fahrzeuge) ? fp : { ...fp, fahrzeuge: fp.fahrzeuge.slice() }), [fp, ruhe]);
}
