// ============================================================
//  K3 · 01.10.2026 : EXÉCUTER UN PLAN, UN OUI PAR ÉTAPE.
//  (Concept Datencenter v3 §10 ; mission K3, livrable ⑤ ; décision 55.)
//
//  CE QUE FAIT L'EXÉCUTION, DANS L'ORDRE, POUR CHAQUE ÉTAPE :
//   ① elle refuse une porte hors de la liste fermée (`ERLAUBTE_TORE`) ;
//   ② elle s'arrête sur la première étape que l'humain n'a pas confirmée
//      (`bestaetigt` porte les identifiants d'étape, un par un) : aucune
//      chaîne ne part sur un seul oui ;
//   ③ elle RELIT la précondition à l'instant d'agir (un Zeiger déjà confirmé
//      ou clos par un autre ne se reconfirme pas) ;
//   ④ elle passe par LA porte de la maison, qui garde ses droits, son motif et
//      sa trace ; un refus s'arrête et se nomme ;
//   ⑤ la dernière étape recalcule : la résolution se mesure, elle ne se
//      déclare pas.
//  Chaque étape faite qui se défait dit sa porte de retour.
//
//  QUI LA LANCE : le panneau qui montre un plan (ligne d'hôte à poser), après
//  le oui de l'humain sur chaque étape. QUI REÇOIT : les portes elles-mêmes
//  (registre, cloche au porteur), et l'appelant, qui lit `ergebnis`.
// ============================================================
import { registerRepository } from "./registerRepository.js";
import { datencenterRepository } from "./repository.js";
import { ERLAUBTE_TORE, TOR } from "../../lib/dokument/aktionsplan.js";
import { zeigerId } from "../../lib/dokument/register.js";

export const PLAN_STAND = Object.freeze({
  FERTIG: "fertig", WARTET: "wartet_auf_bestaetigung", VORBEDINGUNG: "vorbedingung_entfallen",
  REFUS: "refus", TOR_NICHT_ERLAUBT: "tor_nicht_erlaubt", GRUND_FEHLT: "grund_fehlt",
});

/**
 *    planAusfuehren(plan, { bestaetigt, von, drole, neuBerechnen, grund })
 *  `bestaetigt` : la liste des identifiants d'étape confirmés. `neuBerechnen`
 *  : la fonction de recalcul (fournie par l'appelant : la couverture ou la
 *  veille, selon le plan) ; sans elle, l'étape de recalcul le DIT.
 *  `grund` : `{ [schrittId]: "motif" }` pour les étapes qui en exigent un.
 *  Rend `{ stand, erledigt: [...], beiSchritt, ergebnis }`.
 */
export async function planAusfuehren(plan, { bestaetigt = [], von = null, drole = "", neuBerechnen = null, grund = {} } = {}) {
  const ja = new Set(Array.isArray(bestaetigt) ? bestaetigt : []);
  const erledigt = [];
  for (const s of (plan && Array.isArray(plan.schritte) ? plan.schritte : [])) {
    if (!ERLAUBTE_TORE.includes(s.tor)) return { stand: PLAN_STAND.TOR_NICHT_ERLAUBT, erledigt, beiSchritt: s.id };
    if (!ja.has(s.id)) return { stand: PLAN_STAND.WARTET, erledigt, beiSchritt: s.id };
    if (s.tor === TOR.VORSCHLAG_BESTAETIGEN) {
      const z = (await registerRepository.zeiger()).find((x) => x.id === s.args.id) || null;
      if (!z || z.geschlossenAm || z.bestaetigt) return { stand: PLAN_STAND.VORBEDINGUNG, erledigt, beiSchritt: s.id };
      const r = await registerRepository.vorschlagBestaetigen(s.args.id, { von });
      if (r.refus) return { stand: PLAN_STAND.REFUS, erledigt, beiSchritt: s.id, refus: r.refus };
      erledigt.push({ schritt: s.id, tor: s.tor, rueckweg: s.rueckweg ? { tor: s.rueckweg, id: s.args.id } : null });
    } else if (s.tor === TOR.ZEIGER_SCHLIESSEN) {
      const motiv = String((grund && grund[s.id]) || s.args.grund || "").trim();
      if (!motiv) return { stand: PLAN_STAND.GRUND_FEHLT, erledigt, beiSchritt: s.id };
      const zs = await registerRepository.zeiger(s.args.wurzel);
      const z = zs.find((x) => !x.geschlossenAm && x.ziel.art === s.args.ziel.art && x.ziel.id === s.args.ziel.id) || null;
      if (!z) return { stand: PLAN_STAND.VORBEDINGUNG, erledigt, beiSchritt: s.id };
      const r = await registerRepository.zeigerSchliessen(z.id, { von, grund: motiv });
      if (r.refus) return { stand: PLAN_STAND.REFUS, erledigt, beiSchritt: s.id, refus: r.refus };
      erledigt.push({ schritt: s.id, tor: s.tor, rueckweg: { tor: s.rueckweg, id: z.id } });
    } else if (s.tor === TOR.ZEIGER_SETZEN) {
      const r = await registerRepository.zeigerSetzen({ ...s.args, herkunft: "hand" }, { von });
      if (r.refus) return { stand: PLAN_STAND.REFUS, erledigt, beiSchritt: s.id, refus: r.refus };
      erledigt.push({ schritt: s.id, tor: s.tor, rueckweg: { tor: s.rueckweg, id: r.id || zeigerId(s.args.wurzel, s.args.ziel, s.args.rolle) } });
    } else if (s.tor === TOR.UNTERLAGE_ANFORDERN) {
      // La précondition RELUE : la pièce est-elle encore lisible au centre ?
      const quellen = await datencenterRepository.quellen();
      const md = String(s.args.wurzel || "").replace(/^md:/, "");
      const d = quellen && quellen.verwaltung && Array.isArray(quellen.verwaltung.maDokumente)
        ? quellen.verwaltung.maDokumente.find((x) => x && x.id === md && !x.deletedAt) : null;
      if (!d) return { stand: PLAN_STAND.VORBEDINGUNG, erledigt, beiSchritt: s.id };
      const r = await datencenterRepository.unterlageAnfordern(
        { id: "md:" + d.id, name: d.fname || "Dokument", gueltigBis: d.ablaufAm || null, herkunft: { view: "stamm", id: d.mitarbeiterId } },
        { akteur: von || "", drole });
      if (!r) return { stand: PLAN_STAND.REFUS, erledigt, beiSchritt: s.id, refus: { code: "unterlage_nicht_angefordert" } };
      erledigt.push({ schritt: s.id, tor: s.tor, rueckweg: null });
    } else if (s.tor === TOR.NEU_BERECHNEN) {
      const ergebnis = typeof neuBerechnen === "function" ? await neuBerechnen() : null;
      erledigt.push({ schritt: s.id, tor: s.tor, rueckweg: null, ergebnis, gemessen: typeof neuBerechnen === "function" });
    }
  }
  return { stand: PLAN_STAND.FERTIG, erledigt, beiSchritt: null,
    ergebnis: erledigt.length ? erledigt[erledigt.length - 1].ergebnis || null : null };
}
