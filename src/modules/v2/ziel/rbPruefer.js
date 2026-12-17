// ============================================================
//  V2 · ZIEL · rbPruefer.js (T-B, vague 2, 16.12.2026) — LE JUGE DU PERSONNEL DE R-B BRANCHÉ À LA PLACE DE L'INTERFACE LOCALE.
//  R-B (`src/modules/v2/personal/motor.js`, `personalPruefen`) juge chaque candidat poste par poste : fonction et Schein
//  sur TOUT le segment, dossier `gesperrt`, absence/Schulung (existence seule), Verfügbarkeit « nein » / non déclarée,
//  repos de 11 Std. contre le plan réel, Baustellen admises. On l'appelle UNE fois par lot d'engagements (grenzeKnoten 1 :
//  seul le jugement nous sert, pas sa recherche) et on lit `detail.teams[].posten[].kandidaten[]` : { zulaessig, sicher }.
//  · zulaessig && sicher        → { ok: true }
//  · zulaessig && !sicher       → { ok: true, unsicher: true }  (Schein offen, Verfügbarkeit offen, registre non lu)
//  · !zulaessig                 → { ok: false, grund: <texte R-B> }
//  La recherche commune (L4) reste ici : R-B ne connaît ni véhicules, ni lits, ni prix, ni mandat.
//  PUR : importe seulement ../personal/motor.js (pur, kern seul).
// ============================================================
import { personalPruefen } from "../personal/motor.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const istRb = (r) => !!r && r.typ === "person" && !Array.isArray(r.eigenschaften && r.eigenschaften.funktionen);

/**
 * @param o.engagements  engagements à juger (format ziel / kern Bedarf)
 * @param o.ressourcen   toutes les ressources (seules les personnes au format R-B sont jugées)
 * @param o.zuteilungen  plan réel (Zuteilung[]) : hors de ces engagements, la personne est occupée (chevauchement, repos)
 * @param o.quellen, o.regeln  comme personalPruefen
 * @returns pruefer { person(r, e, slot) } + `stand` (nombre de jugements, sources)
 */
export function rbPruefer({ engagements = [], ressourcen = [], zuteilungen = [], quellen = {}, regeln = {} } = {}) {
  const personen = ressourcen.filter(istRb);
  const urteil = new Map();          // engagementId|funktion → Map(rid → {ok, unsicher, grund})
  let aufrufe = 0;
  if (engagements.length && personen.length) {
    aufrufe = 1;
    const r = personalPruefen({
      bedarfe: engagements.map((e) => ({ engagementId: e.engagementId, baustelle: e.baustelle, segment: e.segment, posten: (e.posten || []).filter((p) => p.anzahl > 0), geschuetzt: false })),
      ressourcen: personen, zuteilungen, quellen, regeln, grenzeKnoten: 1,
    });
    for (const v of r.verdikte || []) {
      for (const t of (v.detail && v.detail.teams) || []) {
        for (const p of t.posten || []) {
          const k = `${v.engagementId}|${p.funktion}`;
          if (urteil.has(k)) continue;
          const m = new Map();
          for (const c of p.kandidaten || []) m.set(c.ressourceId, c.zulaessig ? { ok: true, unsicher: !c.sicher } : { ok: false, grund: txt(c.text) || "R-B: nicht zulässig" });
          urteil.set(k, m);
        }
      }
    }
  }
  return {
    person(r, e, slot) {
      // renfort fictif (funktionen en liste, hors format R-B) : R-B ne le connaît pas et ne le juge pas ; il reste
      // « à confirmer » (jamais sûr), son admission se fait par fonction, Baustelle admise et disponibilité (suche.passt).
      if (!istRb(r)) return { ok: true, unsicher: true };
      const m = urteil.get(`${e.engagementId}|${slot.funktion}`);
      if (!m) return { ok: false, grund: "R-B hat diesen Posten nicht beurteilt" };
      return m.get(r.id) || { ok: false, grund: "R-B kennt diese Person nicht" };
    },
    stand: { aufrufe, posten: urteil.size, personen: personen.length },
  };
}
