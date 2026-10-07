// ============================================================
//  07.10.2026 · SMART v2, LOT J PARTIE 2 (clause 385) — LA CHAÎNE DE
//  L'AUDIT-PROBE.
//
//  « Bereite die Audit-Probe für A-9001 vor » : la probe (lib/audit/probe.js),
//  ses trous NOMMÉS, le Nachweis-Paket (lib/dokument/nachweisPaket.js), et la
//  Meldung à préparer. Même mécanique que la fin de chantier : des tâches
//  posées chez qui en répond, chacune avec sa porte et son droit.
//
//  LA MELDUNG N'A PAS DE PORTE dans la maison : aucune fonction ne prépare ni
//  n'envoie une déclaration d'audit. L'étape existe, parce que le concept la
//  demande, et elle le DIT (`OHNE_TUER`) : la tâche est posée, le geste se
//  fera hors de l'app, et personne ne croit qu'un bouton l'a fait.
//
//  CE QUI SE LIT AVANT LE OUI (`auditProbeLage`, pur) : les manques que la
//  probe a trouvés (`probeMaengel`), tels quels ; une probe non tirée se dit
//  « nicht gelesen ».
// ============================================================
import { ketteDefinition, OHNE_TUER } from "./kette.js";
import { probeMaengel } from "../audit/probe.js";

export const KETTE_AUDIT_PROBE = "audit_probe";

export const BEDINGUNG_AUDIT = Object.freeze({
  probe_gezogen: "probe_gezogen",
  luecken_geschlossen: "luecken_geschlossen",
  paket_erstellt: "paket_erstellt",
  meldung_vorbereitet: "meldung_vorbereitet",
});

const aufgabe = (nr, code, traeger, zielTor, bedingung, extra = {}) => ({
  nr, code,
  label: "kette.schritt." + code,
  wirkung: "kette.wirkung." + code,
  tor: "todoRepository.todoSpeichern",
  zielTor,
  bereich: "koordination",
  umkehrbar: true,
  zugewiesen: true,
  traeger,
  vorbedingungen: [],
  bedingungCode: bedingung,
  ...extra,
});

export const AUDIT_PROBE_KETTE = ketteDefinition({
  code: KETTE_AUDIT_PROBE,
  label: "kette.audit_probe.titel",
  schritte: [
    aufgabe(1, "probe_ziehen", "qm", "lib/audit/probe.js#auditProbe",
      BEDINGUNG_AUDIT.probe_gezogen, { kern: true }),
    aufgabe(2, "luecken_schliessen", "verwaltung", "Datencenter",
      BEDINGUNG_AUDIT.luecken_geschlossen),
    aufgabe(3, "nachweis_paket_erstellen", "qm", "lib/dokument/nachweisPaket.js#nachweisPaketErstellen",
      BEDINGUNG_AUDIT.paket_erstellt),
    aufgabe(4, "meldung_vorbereiten", "qm", OHNE_TUER, BEDINGUNG_AUDIT.meldung_vorbereitet),
  ],
});

export const AUDIT_PROBE_AUFGABE = Object.freeze({
  probe_ziehen: "Audit-Probe ziehen",
  luecken_schliessen: "Lücken der Audit-Probe schließen",
  nachweis_paket_erstellen: "Nachweis-Paket für die Audit-Probe erstellen",
  meldung_vorbereiten: "Meldung zur Audit-Probe vorbereiten",
});

/**
 *  CE QUE LA CHAÎNE SAIT AVANT LE OUI — pur.
 *  @param probe la sortie d'`auditProbe`, ou `null` si elle n'a pas été tirée
 */
export function auditProbeLage({ probe = null } = {}) {
  if (!probe || typeof probe !== "object") return { gelesen: false, maengel: [] };
  const m = probeMaengel(probe);
  return { gelesen: true, maengel: Array.isArray(m) ? m : [] };
}
