// ============================================================
//  V2 · ZWILLING · steuerungEcht.jsx (compte 3, lot K-STEUERUNG-ECHT, 19.12.2026) — le voisin de V2Zwilling.jsx :
//  la « Zwilling-Steuerung » (concept 10.6 l.812-814 : quatre choix ; même objectif vu de quatre côtés) sur les DONNÉES
//  RÉELLES seulement, sous la clé neuve concept:v2_steuerung_echt_1219 (AUS par défaut) ET concept:v2_echte_daten_1217.
//   · l'accueil à quatre choix s'affiche même si l'écran d'exercice (concept:v2_ecran_steuerung_1218) reste éteint ;
//   · « Gleiches Ziel, vier Blickwinkel » sur le plan réel (anschluss/zielEcht.js), avec la « Beste vergleichbare Woche »
//     lue dans l'historique réel de la chaîne des heures (RPC zwilling_kette_woche_lesen, lecture seule, agrégats) ;
//   · rien de l'exercice (monde du ch. 09) n'est montré ; rien n'est écrit.
//  AUS (ou données réelles AUS) : aucune lecture, aucun rendu en plus — l'écran d'hier, à l'octet.
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../../lib/useTabellenRunde.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { appSupabase } from "../../kern/appTor.js";

export const V2_STEUERUNG_ECHT_SCHALTER = "concept:v2_steuerung_echt_1219";
export const steuerungEchtAn = () => { try { return schalterAn(V2_STEUERUNG_ECHT_SCHALTER) === true && v2EchteDatenAn(); } catch { return false; } };

/** Les lignes lues, ou null (« nicht gelesen ») : réponse en erreur, sans tableau, client absent. Aucune ligne n'est inventée. */
export function ketteAusAntwort(antwort) {
  if (!antwort || antwort.fehler || !Array.isArray(antwort.zeilen)) return null;
  return antwort.zeilen.filter((z) => z && z.montag != null && z.glied != null)
    .map((z) => ({ montag: String(z.montag).slice(0, 10), glied: Number(z.glied), stunden: z.stunden == null ? null : Number(z.stunden) }));
}

/** Lecture seule par le client de l'app (porte commune A61 : aucun import de src/supabase.js). */
export async function ketteLesen(client = appSupabase()) {
  try {
    if (!client) return null;
    const { data, error } = await client.rpc("zwilling_kette_woche_lesen", {});
    return error ? null : ketteAusAntwort(data);
  } catch { return null; }
}

/**
 * La chaîne lue pour la Steuerung réelle : undefined quand la clé est AUS (rien n'est lu, l'appelant garde la colonne
 * d'hier), null tant que rien n'est lu ou si la lecture échoue (« nicht gelesen »), sinon les lignes.
 */
export function useKetteEcht({ an = steuerungEchtAn, lesen = ketteLesen } = {}) {
  const ein = an();
  const [kette, setKette] = useState(null), runde = useTabellenRunde(/^zwilling_kette_woche$/);   // 26.12 (echtzeit:tabellen_1226)
  useEffect(() => {
    if (!ein) return undefined;
    let aktiv = true;
    Promise.resolve(lesen()).then((k) => { if (aktiv) setKette(Array.isArray(k) ? k : null); }, () => { if (aktiv) setKette(null); });
    return () => { aktiv = false; };
  }, [ein, lesen, runde]);
  return ein ? kette : undefined;
}
