// ============================================================
//  V2 · LA PREMIÈRE TRANCHE DANS LE COMPARATEUR (concept 17.2 ⑤ l.1320 : « résultat sur Lage, dans le planning et dans le
//  comparateur, avec un identifiant commun » ; audit B K4). PUR : tout vient de tranche172.js `dossier172` (le MÊME calcul
//  que Lage, Wochenplan et Dossier) — aucun second calcul, aucun id nouveau.
//  Par Baustelle : la Kennung du verdict (id complet + court), le verdict, « einzeln » (le contrôle d'aujourd'hui) et
//  « zusammen » (V2) ; puis « ohne / mit Verstärkung Y » (sur la copie). Le coût du renfort reste « nicht gemessen ».
// ============================================================
import { dossier172, FRAGE } from "../tranche172.js";

export function trancheVergleich() {
  const d = dossier172();
  const y = dossier172({ mitY: true });
  return {
    frage: FRAGE, tag: d.tag,
    zeilen: d.vergleich.map((z) => {
      const v = d.verdikte[z.id] || null;
      return { baustelle: z.id, funktion: z.funktion, verdiktId: v ? v.id : null, kurz: v ? v.kurz : null, zustand: v ? v.zustand : null,
        einzeln: z.einzeln, zusammen: z.zusammen || "niemand frei" };
    }),
    mitVerstaerkung: y.vorherNachher.map((z) => ({ was: z.was, ohne: z.ohne, mit: z.mit == null ? "nicht gemessen" : z.mit })),
    kopie: true,
  };
}
