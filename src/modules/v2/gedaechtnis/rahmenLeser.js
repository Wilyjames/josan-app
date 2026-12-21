// ============================================================
//  V2 · GEDÄCHTNIS · rahmenLeser.js (compte 2, C2-APPELANTS-A, 19.12.2026) — A5 : L'APPELANT DE `mitRahmen`.
//  CORRECTIONS-AUDIT A5 : le cadre de réponse (concept 15.3, rahmenZeilen.js, 7f773f1b30) est calculé mais jamais
//  affiché : rien n'appelle `mitRahmen`. L'appelant naturel est le lecteur du domaine V2 de Josan
//  (anschluss/assistent.js `V2_DOMAENE.leser`, zone V2-RACCORD, interdite ici) : sa ligne est demandée au compte 1
//  (docs/plan-1217/compte2/besoins/appelants-a/). Ici : AJOUT SEULEMENT, l'enveloppe que cette ligne appellera.
//  Clé concept:v2_audit_14_15_1219 (celle du correctif, lue sur la carte des clés) ; AUS (absente, illisible, ≠ "an")
//  → la réponse du lecteur est rendue telle quelle (même objet) : app identique à l'octet.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { AUDIT_14_15_SCHALTER } from "../dossier/variantenVerlauf.js";
import { mitRahmen } from "./rahmenZeilen.js";

/** La carte réduite à la seule clé du correctif ; carte illisible → null (= AUS). */
export function rahmenKarte() {
  try { return { [AUDIT_14_15_SCHALTER]: schalterAn(AUDIT_14_15_SCHALTER) === true ? "an" : "aus" }; } catch { return null; }
}

/** leser(p, welt) → Antwort ; rend un lecteur au même contrat qui ajoute le cadre (six lignes) sous la clé AN. */
export function mitRahmenLeser(leser, karte = rahmenKarte) {
  return (p, welt) => {
    const antwort = leser(p, welt);
    try { return mitRahmen(antwort, karte()); } catch { return antwort; }
  };
}
