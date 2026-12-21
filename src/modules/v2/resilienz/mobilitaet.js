// ============================================================
//  V2 · L5 RÉSILIENCE (T-C) · mobilitaet.js — CONDUCTEUR OU VÉHICULE RETIRÉ : TOUS LES PASSAGERS (7.4, 12.1, R09).
//   La disponibilité du conducteur et celle du véhicule sont distinctes. Si le conducteur manque, on recalcule TOUS les
//   passagers, même si le véhicule reste libre ; la nouvelle composition doit être CONFIRMÉE (aucune confirmation n'est
//   déduite d'une proposition, R58).
//   Même lecture que la règle existante de la Fahrgemeinschaft (verhalten/fahrgemeinschaftZwilling.js:31 : conducteur
//   sorti → « Gruppe neu zusammensetzen », les autres membres « zu informieren »). Ce fichier ne l'importe pas : sa chaîne
//   (fahrgemeinschaft/logic.js) tire supabase transitivement, interdit dans un moteur pur ; la règle est reprise à
//   l'identique sur la forme V2 (groupes datés), sans nom, sans km inventés.
//  PUR : kern + modell.
// ============================================================
import { ueberlappt } from "../kern/index.js";
import { liste, unbrauchbar } from "./modell.js";

const txt = (v) => (v == null ? "" : String(v)).trim();

/**
 * @param gruppen [{ id, fahrzeugId, fahrerId, mitfahrerIds: [], segment, engagementIds: [] }]
 * @param o.ohne  ressources retirées (personne, véhicule, ou ressource commune via haengtAn)
 * @param o.ressourcen  pour suivre haengtAn et trouver un autre conducteur admissible (eigenschaften.fahrer === true)
 */
export function mitfahrerBetroffen(gruppen = [], { ohne = [], ressourcen = [], belegt = [] } = {}) {
  const weg = unbrauchbar(ressourcen, ohne);
  const out = [];
  for (const g of liste(gruppen)) {
    if (!g) continue;
    const fahrerWeg = weg.has(txt(g.fahrerId)), fzWeg = weg.has(txt(g.fahrzeugId));
    const mitWeg = liste(g.mitfahrerIds).filter((m) => weg.has(txt(m)));
    if (!fahrerWeg && !fzWeg && !mitWeg.length) continue;
    const bleiben = [g.fahrerId, ...liste(g.mitfahrerIds)].filter((p) => p && !weg.has(txt(p)));
    // un autre conducteur admissible PARMI ceux qui restent (même véhicule s'il reste libre)
    const neuerFahrer = fahrerWeg && !fzWeg ? bleiben.find((p) => { const r = liste(ressourcen).find((x) => x.id === p); return r && r.eigenschaften && r.eigenschaften.fahrer === true; }) || null : null;
    const fahrzeugFrei = !fzWeg && !liste(belegt).some((z) => z.ressourceId === g.fahrzeugId && z.gruppe !== g.id && ueberlappt(z.segment, g.segment));
    out.push({
      gruppe: g.id, engagements: liste(g.engagementIds),
      art: fzWeg ? "fahrzeug_weg" : fahrerWeg ? "fahrer_weg" : "mitfahrer_weg",
      betroffen: fahrerWeg || fzWeg ? bleiben : [],          // TOUS les passagers qui restent dépendent du trajet
      zuInformieren: bleiben,
      fahrzeugFrei, neuerFahrer,
      zustand: fahrerWeg || fzWeg ? (neuerFahrer && fahrzeugFrei ? "zu_bestaetigen" : "nicht_moeglich") : "zu_bestaetigen",
      text: fzWeg ? `Fahrzeug ${g.fahrzeugId} fällt aus: ${bleiben.length} ${bleiben.length === 1 ? "Person braucht" : "Personen brauchen"} eine neue Fahrt.`
        : fahrerWeg ? (neuerFahrer && fahrzeugFrei ? `Fahrer fällt aus, Fahrzeug bleibt frei: ${neuerFahrer} könnte fahren. Die neue Zusammensetzung muss bestätigt werden.` : `Fahrer fällt aus: ${bleiben.length} ${bleiben.length === 1 ? "Mitfahrer braucht" : "Mitfahrer brauchen"} eine neue Fahrt.`)
          : `Platz frei, Fahrer bleibt. Die geänderte Gruppe muss bestätigt werden.`,
    });
  }
  return out;
}
