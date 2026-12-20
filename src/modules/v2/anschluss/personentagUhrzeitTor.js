// ============================================================
//  V2 · ANSCHLUSS · personentagUhrzeitTor.js (C3, 20.12.2026) — la porte de la clé fix:v2_personentag_uhrzeit_1220 (AUS).
//  Concept 19.2g (l. 1514) : la disponibilité horaire de la journée-personne se vérifie. AUS (clé absente, carte illisible,
//  toute autre valeur que « an ») : `personentagStundePruefer()` rend `personentagStunde` ELLE-MÊME (« Uhrzeit nicht geprüft »),
//  l'app est identique à l'octet. AN : `personentagUhrzeit` (l0/personentagUhrzeit.js ; la clé est lue ICI, un banc veut l0 sans lib/) vérifie l'heure sur le plan lu.
//  Aucun hôte : moteur seul ; `an` injectable (banc). Rien n'est écrit.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { personentagStunde } from "../l0/regeln.js";
import { personentagUhrzeit } from "../l0/personentagUhrzeit.js";

export const V2_PERSONENTAG_UHRZEIT = "fix:v2_personentag_uhrzeit_1220";
export const personentagUhrzeitAn = () => { try { return schalterAn("fix:v2_personentag_uhrzeit_1220") === true; } catch { return false; } };

/** AUS : personentagStunde elle-même. AN : (r, daten) → l'heure vérifiée, ou « nicht gelesen » sans données. */
export function personentagStundePruefer({ an = personentagUhrzeitAn } = {}) {
  if (!an()) return personentagStunde;
  return (r, daten) => personentagUhrzeit(r, daten);
}
