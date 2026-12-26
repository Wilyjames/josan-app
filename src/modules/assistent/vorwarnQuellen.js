// ============================================================
//  M13 · 05.12.2026 — F3 de l'audit LN/TODO/ASSISTENT : « josan.vorwarnen » ALLUMÉ, MUET.
//
//  CONSTAT (carte de prod exacte afd5b1e51c, md5 ef46ff04285f) : la clé vaut « ein » depuis le
//  05.12 07:49Z, et la Lage comme la bande n'ont jamais porté une seule phrase. Les deux appels de
//  la coque (App.jsx, `vorwarnZeilen` dans la Lage et `bandMitVorwarnen` dans la bande) ne passaient
//  que `{ drole, week, jetzt }` : la sorte ArbZG est la seule qui lit `week`, et elle se tait derrière
//  planung:arbzg_streng = aus (ordre de la propriétaire : elle RESTE muette). Les trois autres
//  sortes attendaient des sources que personne ne leur donnait.
//
//  CE QUE L'HÔTE PEUT DONNER, SANS RIEN INVENTER :
//   · `kennzahlenQuellen` — le registre des écarts (NK), la même lecture que l'écran Abweichungen
//     (`useAbweichungenWelt`, clé react-query NK_QK), mis en forme par le producteur qui existe
//     déjà (`kennzahlenQuellen`, modules/audit/parcours.js) : ses mesures (`massnahmen`) en retard
//     font la phrase « Rückgaben, Pflichten und Kontrollen in Verzug » pour qm / chefin / verwaltung.
//   · `anomalie` — `null` : aucun écran de la maison ne mesure une série hors de la question posée
//     à l'assistant (fachfragen.js) ; on ne fabrique pas de série ici.
//   · `wachen` — `null` : les veilles sont rangées, mais aucun hôte ne lit leurs `beobachtungen` ;
//     `wachenPruefen` les rendrait toutes « nicht gelesen », donc aucune phrase.
//
//  LA LECTURE : le cache react-query déjà partagé avec l'écran Abweichungen. Pas encore lu → on
//  demande UNE lecture (`prefetchQuery`, la même `REGISTER.liste()`, aucune écriture), et la phrase
//  apparaît au tour suivant (la Lage se redessine chaque minute). Lecture en échec → `null`
//  (« non lu », jamais un zéro inventé : S094-4), et pas de nouvel essai avant 5 minutes.
//  Clé AUS, ou profil que la sorte ne vise pas : rien n'est lu, rien n'est demandé.
// ============================================================
import { queryClient } from "../../data/queryClient.js";
import { NK_QK } from "../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../lib/audit/nkGelesen1226.js";
import { kennzahlenQuellen as nkKennzahlenQuellen } from "../audit/parcours.js";
import { VORWARN_ART, zielFuer } from "./vorwarnen.js";
import { JOSAN_SCHALTER, josanSchalterAn } from "./josanSchalter.js";

export const VORWARN_NEU_LESEN_MS = 5 * 60 * 1000;

/** Les sources que la coque passe à `vorwarnZeilen` / `bandMitVorwarnen` pour ce profil. */
export function vorwarnQuellen({ drole = null, jetzt = Date.now() } = {}) {
  const quellen = { kennzahlenQuellen: null, anomalie: null, wachen: null };
  try {
    if (!josanSchalterAn(JOSAN_SCHALTER.VORWARNEN)) return quellen;
    if (!zielFuer(VORWARN_ART.RUECKSTAND, drole)) return quellen;
    const st = queryClient.getQueryState(NK_QK);
    if (st && st.status === "success" && Array.isArray(st.data)) {
      quellen.kennzahlenQuellen = nkKennzahlenQuellen({ nks: st.data });
      return quellen;
    }
    const laeuft = st && st.fetchStatus === "fetching";
    const kuerzlichFehler = st && st.status === "error" && jetzt - (st.errorUpdatedAt || 0) < VORWARN_NEU_LESEN_MS;
    if (!laeuft && !kuerzlichFehler) void queryClient.prefetchQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() }).catch(() => {});
  } catch { /* une source illisible reste « non lue » */ }
  return quellen;
}
