// ============================================================
//  Notifications événementielles du planning — logique pure
//  (trous A1 + A3 de docs/LACUNES-CONFIRMEES.md). Construit les payloads
//  de la cloche à partir d'événements du Baustellenkasten :
//    A1 — un Schicht bascule storniert / Ausfall → « Baustelle storniert »
//         au SEUL Mitarbeiter planifié (an:'ma:<id>'), jamais en diffusion.
//    A3 — l'Einsatzleiter planifie du matériel → « Material geplant » au
//         SEUL profil Materialwirtschaft (an:'dispo:material').
//  Aucune I/O : renvoie des payloads que notificationsRepository.sende émet.
//  Testable sans React.
// ============================================================
import { statusWirkung } from "../../lib/lohn.js";
import { clean } from "../../lib/format.js";

// A1 — statuts « la Baustelle n'a plus lieu » (Wortlaut §3 : storniert +
// les trois variantes Ausfallschicht). Le Mitarbeiter planifié est prévenu.
export const STORNO_STATUS = [
  "Storniert", "Ausfallschicht", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt",
];
export const istStornoStatus = (st) => STORNO_STATUS.includes(clean(st));

/** Libellé lisible du statut d'annulation (réutilise statusWirkung). */
export function stornoLabel(status) {
  const w = statusWirkung(status);
  return w.label || clean(status) || "Storniert";
}

/** A1 — payload « Baustelle storniert » pour UN Mitarbeiter (ciblé). */
export function baustelleStorniertNotif(maId, baustelle, status) {
  return {
    an: "ma:" + maId,
    typ: "baustelle_storniert",
    prioritaet: "wichtig",
    titel: "Baustelle storniert",
    text: `${baustelle || "—"} — ${stornoLabel(status)}. Dieser Einsatz findet nicht statt.`,
    ziel: { tab: "plan" },
  };
}

/** A1 — payloads pour tous les Mitarbeiter planifiés (non « abgelehnt ») d'un
 *  Schicht qui vient de basculer storniert/Ausfall. `einsaetze` = weekEinsaetze
 *  filtrés sur ce block+jour ; `maId(name)` résout l'id ; `statusMap`
 *  (wochenStatus) sert à exclure ceux qui ont déjà refusé — rien à annuler
 *  pour eux. Un payload par Mitarbeiter (dédupliqué par id). */
export function stornoNotifikationen(einsaetze, status, maId, statusMap) {
  if (!istStornoStatus(status)) return [];
  const list = einsaetze || [];
  const baustelle = (list[0] && list[0].baustelle) || "—";
  const seen = new Set();
  const out = [];
  for (const e of list) {
    const bs = statusMap && typeof statusMap.get === "function" ? statusMap.get(e.id) : null;
    if (bs && bs.st === "abgelehnt") continue; // déjà refusé → pas concerné
    const id = maId ? maId(e.name) : e.maId;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(baustelleStorniertNotif(id, baustelle, status));
  }
  return out;
}

/** A3 — payload « Material geplant » pour le SEUL profil Materialwirtschaft.
 *  ziel ouvre la vue matériel (view:'material'), déclencheur de son travail. */
export function materialGeplantNotif(baustelle, ziel = {}) {
  return {
    an: "dispo:material",
    typ: "material_geplant",
    prioritaet: "wichtig",
    titel: "Material geplant",
    text: `${baustelle || "—"}: Material wurde vom Einsatzleiter geplant — bitte Status & Bestand pflegen.`,
    ziel: { view: "material", ...ziel },
  };
}
