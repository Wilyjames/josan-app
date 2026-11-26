// ============================================================
//  TAGESBERICHT · C4 — MOINS DE CLOCHES (26.11.2026, clé tagesbericht:vorrat_ruhe ; concept v7 §4 « C », T2 §2.4).
//  (a) Quand un fait est dans la réserve d'un TITULAIRE ACTIF aujourd'hui (le serveur le dit :
//      tagesbericht_vorrat_ruhe(), 20261126110000 — des codes de règle, aucune personne), la cloche AU GESTIONNAIRE du
//      même fait se tait (elle sort du soll : la sentinelle la retire). Les cloches aux Mitarbeiter ne changent JAMAIS.
//      Familles (liste fermée, jumelle de tagesbericht_vorrat_ruhe_familien()) :
//        · beleg_fehlt                     ↔ `ks-beleg-mahnung:<beleg>:14:kf` → dispo:kraftstoff (KraftstoffWaechter)
//        · material_rueckgabe_ueberfaellig ↔ `material-rg-faellig:…:dispo`    → dispo:material   (MaterialWaechter)
//        · fahrzeug_tuev_laeuft_ab         ↔ `fz-tuev:…:dispo:chefin`         → la Leitung       (FuhrparkWaechter)
//  (b) La TodoEcke (« Meine Aufgaben ») ne propose plus les 5 familles de Vorschläge qui doublent la file :
//      auto:ln (ln_fehlt), auto:beleg (beleg_fehlt), auto:dok (nachweis_laeuft_ab / ma_nicht_planbar),
//      auto:anfrage (kraftstoff_offen), auto:unbest (schicht_unbestaetigt). Rechnung et Kosten restent.
//  Clé AUS : `useVorratRuhe` rend RUHE_LEER (le même tableau gelé, aucune requête), les filtres rendent LEUR ENTRÉE
//  telle quelle (même objet) → sentinelles et TodoEcke d'hier, au bit près.
//  Limite : une famille dont le SERVEUR mène les cloches (waechterUhr, serverFuehrt) n'est pas touchée ici.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tagesberichtVorratRuheAn } from "./schalter.js";

export const RUHE_FAMILIEN = Object.freeze(["beleg_fehlt", "material_rueckgabe_ueberfaellig", "fahrzeug_tuev_laeuft_ab"]);
export const RUHE_LEER = Object.freeze([]);
/** Les préfixes des Vorschläge qui doublent la file (T2 §1.3 B, §2.3-4). */
export const VORSCHLAG_DOPPEL = Object.freeze(["auto:ln:", "auto:beleg:", "auto:dok:", "auto:anfrage:", "auto:unbest"]);

/** La famille (code de règle) d'une cloche AU GESTIONNAIRE, ou null (cloche à une personne, ou hors liste). */
export function ruheFamilie(id, an) {
  const i = String(id || ""), a = String(an || "");
  if (a === "dispo:kraftstoff" && /^ks-beleg-mahnung:.+:kf$/.test(i)) return "beleg_fehlt";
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
/** (a) Le soll (ids), moins les mêmes : la sentinelle retire ce qui s'est tu. `an` se lit dans l'id (« …:dispo:chefin »)
 *  ou par la table des familles (kf → dispo:kraftstoff, :dispo → dispo:material). ruhe vide → la MÊME liste. */
export function ruheSoll(soll, ruhe = RUHE_LEER) {
  if (!Array.isArray(ruhe) || !ruhe.length || !Array.isArray(soll)) return soll;
  return soll.filter((id) => {
    const i = String(id || "");
    const an = i.endsWith(":kf") ? "dispo:kraftstoff" : i.endsWith(":dispo") ? "dispo:material" : i.endsWith(":dispo:chefin") ? "dispo:chefin" : "";
    return !still(ruhe, i, an);
  });
}
/** (a) Les destinataires d'une cloche TÜV, moins la Leitung quand la famille est au repos. ruhe vide → la MÊME liste. */
export function ruheEmpfaenger(empfaenger, ruhe = RUHE_LEER) {
  if (!Array.isArray(ruhe) || !ruhe.includes("fahrzeug_tuev_laeuft_ab") || !Array.isArray(empfaenger)) return empfaenger;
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
/** (a) Les familles au repos maintenant. Clé AUS, pas encore lu ou refus : RUHE_LEER (aucune cloche ne se tait). */
export function useVorratRuhe() {
  const an = tagesberichtVorratRuheAn();
  const q = useQuery({ queryKey: ["tagesbericht", "vorrat_ruhe"], queryFn: ruheLesen, enabled: an, retry: false, staleTime: 5 * 60000, refetchInterval: an ? 15 * 60000 : false });
  return an && q.isSuccess && Array.isArray(q.data) && q.data.length ? q.data : RUHE_LEER;
}

/** FuhrparkWaechter : la liste des véhicules est une dépendance de son effet (ligne épinglée par ba05-tagestakt) ;
 *  quand le repos change, une COPIE de la liste relance l'effet. Repos vide (clé AUS) → le MÊME objet `fp`. */
export function useMitRuhe(fp, ruhe = RUHE_LEER) {
  return useMemo(() => (ruhe === RUHE_LEER || !fp || !Array.isArray(fp.fahrzeuge) ? fp : { ...fp, fahrzeuge: fp.fahrzeuge.slice() }), [fp, ruhe]);
}
