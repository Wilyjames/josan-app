// ============================================================
//  T44 · P1 P56 — LES DEUX BRANCHEMENTS DU GUETTEUR ZF-06.
//
//  Séparé de `zf06Spiegel.js`, qui reste PUR : ici seulement la lecture du
//  miroir et l'entrée du Verlauf. Rien de tout cela ne s'exécute clé éteinte,
//  parce que `zf06Nachpruefen` rend la main avant de les appeler.
// ============================================================
import { supabase } from "../../supabase.js";
import { logEreignis, ohneWarten, verlaufAkteur, akteurPerson } from "../../lib/verlauf.js";

/** Les `source_key` que le miroir porte pour une semaine. Lève si illisible —
 *  l'appelant traite un miroir illisible comme « pas de trou prouvé ». */
export async function istSpiegelZeilen(woche) {
  const { data, error } = await supabase.from("ist_zeiten").select("source_key").eq("woche_tag", woche);
  if (error) throw new Error(error.message || "ist_zeiten unlesbar");
  return (Array.isArray(data) ? data : []).map((r) => r && r.source_key).filter(Boolean);
}

/** Une entrée de Verlauf par trou : semaine, jour, case. Aucun nom, aucune heure. */
export async function zf06Journal(e) {
  const akteur = verlaufAkteur();
  return ohneWarten(logEreignis({
    aktion: (e && e.aktion) || "zf06_spiegel_luecke",
    akteur: akteurPerson(akteur) || null,
    rolle: (akteur && akteur.rolle) || null,
    domaene: (e && e.bereich) || "zeitbefund",
    ref: (e && e.ref_text) || null,
    details: { text: (e && e.text) || "", woche: (e && e.woche) || null },
  }));
}
