// ============================================================
//  V2 · PILOT · p3Messung.js (compte 2, C2-PILOT-P3, lot I21 ; concept 17.3 l. 1336, concept 17.4)
//  P3 BRANCHÉ SUR DES MESURES QUI EXISTENT DÉJÀ : les verdicts du dernier lauf de recette (recette/geprueft.gen.js,
//  généré par recette-bericht.mjs ; lu par `geprueft` de recette/katalog.js — lecture seule, zone du compte 1).
//   · doppelteWirkung (idempotence)  ← R16, R17, R18, R22, R25 (18.2 : une réservation, aucune double location,
//     « même identité de demande, pas de second effet », notifications dédupliquées, pas de double encaissement) ;
//   · vertraulichSichtbar (visibilité) ← R30, R31, R32 (18.3 : droits recontrôlés, motif privé, détail masqué) ;
//   · simulationSchreibt (espions)     ← R33, R34 (18.3 : V2 AUS → aucun geste nouveau ; espions r34 sur toutes les
//     portes d'écriture du navigateur et le réseau : aucune écriture, contre-épreuve incluse) ;
//   · geschuetztVerschoben             ← AUCUN cas de recette ne le mesure : reste « nicht gemessen » (rien n'est inventé) ;
//   · pilotErzeugtAkt (C2-SENS-ESSAI-N) ← 5e motif posé par B (pilote du compte 1, concept 17.4 l. 1342 : « le pilote ne crée
//     aucune affectation, réservation ou communication ») : AUCUN cas de recette ne mesure un acte créé PAR LE PILOTE
//     (R33/R34 mesurent V2 AUS et les écritures du navigateur, pas le pilote) → « nicht gemessen », jamais 0.
//  Compte : nombre de cas ROUGES du groupe (verdict ≠ « vert », ou UTC/Berlin incomplet). Un cas sans verdict rend le
//  groupe « nicht gemessen » (sauf s'il y a déjà un rouge : le rouge compte). Ce sont des mesures de RECETTE
//  (environnement de test), pas du Betrieb : la source le dit toujours.
//  Clé : concept:v2_pilot_p3_1219, livrée AUS. AUS → `p3Messung()` rend null : P3 reste « nicht gemessen → unklar »,
//  sortie identique à l'octet. PUR : aucune lecture réseau, aucune écriture, aucune horloge, aucune paie.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { geprueft as recetteGeprueft } from "../recette/katalog.js";

export const V2_PILOT_P3 = "concept:v2_pilot_p3_1219";
export const p3An = () => { try { return schalterAn(V2_PILOT_P3) === true; } catch { return false; } };

export const UMGEBUNG = "Recette (Testumgebung), im Betrieb nicht gemessen";

/** Les groupes de cas par motif de suspension : mêmes clés, même ordre que `AUSSETZ_GRUENDE` du module pilote du compte 1
 *  (banc de cohérence pilot-p3-1219 ⑥ ; ce fichier ne l'importe pas). */
export const P3_FAELLE = Object.freeze({
  geschuetztVerschoben: Object.freeze([]),
  doppelteWirkung: Object.freeze(["R16", "R17", "R18", "R22", "R25"]),
  vertraulichSichtbar: Object.freeze(["R30", "R31", "R32"]),
  simulationSchreibt: Object.freeze(["R33", "R34"]),
  pilotErzeugtAkt: Object.freeze([]),
});

const VOLL = /^(\d+)\/(\d+)$/;
const voll = (s) => { const m = typeof s === "string" ? VOLL.exec(s.trim()) : null; return !!m && Number(m[2]) > 0 && m[1] === m[2]; };
/** Un verdict de recette → "gruen" | "rot" | null (absent). */
export function fallStand(g) {
  if (!g || typeof g !== "object") return null;
  return g.ergebnis === "vert" && voll(g.utc) && voll(g.berlin) ? "gruen" : "rot";
}

/**
 * Les compteurs P3 tirés de la recette. lesen(id) → verdict GEPRUEFT ou null.
 * → { befunde: { <motif>: n } (absent = « nicht gemessen »), quellen: [{ key, faelle, rot:[id], fehlt:[id], stand, revs, daten, umgebung }] }
 */
export function p3AusRecette(lesen = recetteGeprueft) {
  const befunde = {}, quellen = [];
  for (const [key, faelle] of Object.entries(P3_FAELLE)) {
    const rot = [], fehlt = [], revs = new Set(), daten = new Set();
    for (const id of faelle) {
      let g = null;
      try { g = lesen(id); } catch { g = null; }
      const s = fallStand(g);
      if (!s) { fehlt.push(id); continue; }
      if (g.rev) revs.add(String(g.rev));
      if (g.datum) daten.add(String(g.datum).slice(0, 20).trim());
      if (s === "rot") rot.push(id);
    }
    let stand = "nicht gemessen";
    if (rot.length) { befunde[key] = rot.length; stand = "gemessen"; }
    else if (faelle.length && !fehlt.length) { befunde[key] = 0; stand = "gemessen"; }
    quellen.push(Object.freeze({ key, faelle, rot: Object.freeze(rot), fehlt: Object.freeze(fehlt), stand,
      revs: Object.freeze([...revs]), daten: Object.freeze([...daten]), umgebung: UMGEBUNG }));
  }
  return Object.freeze({ befunde: Object.freeze(befunde), quellen: Object.freeze(quellen) });
}

/** La porte : clé AUS → null (P3 inchangé : « nicht gemessen → unklar »). AN → les compteurs de recette. */
export function p3Messung({ an = p3An, lesen = recetteGeprueft } = {}) {
  if (!an()) return null;
  return p3AusRecette(lesen);
}

/** Une ligne de source lisible (allemand) pour l'écran. */
export function quelleText(q) {
  if (!q.faelle.length) return "keine Messung vorhanden (kein Recette-Fall misst das)";
  const f = q.faelle.join(", ");
  if (q.stand !== "gemessen") return `Recette ${f}: nicht gemessen (${q.fehlt.join(", ")} ohne Ergebnis)`;
  const wo = q.revs.length ? ` · Stand ${q.revs.join(", ")}${q.daten.length ? `, ${q.daten.join(", ")}` : ""}` : "";
  return `Recette ${f}: ${q.rot.length ? `${q.rot.length} rot (${q.rot.join(", ")})` : "alle grün"}${wo}`;
}
