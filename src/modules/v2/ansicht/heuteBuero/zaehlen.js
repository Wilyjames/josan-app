// ============================================================
//  V2 · HEUTE BÜRO · zaehlen.js (K-HEUTE-BUERO, décision D9) — LES COMPTES DU JOUR que Josan dit d'abord, côté bureau.
//  Sources : les lecteurs RÉELS existants de la V2 « echte Daten » (aucune requête de plus, aucune migration) :
//   · Schichten heute offen : la Lage réelle filtrée par les droits (anschluss/lageTor.js `v2LageFuerLeser`), les Schichten
//     dont le segment commence aujourd'hui (Berlin) et dont le PLAN laisse au moins un poste ouvert (lage/planPosten1219.js) ;
//   · Anträge warten : l'état relayé (anschluss/appStand.js, champ `antraege`), noch nicht entschieden (lib/antraegeWarten1225.js, dieselbe Regel wie Lage, Cockpit, Diagnose).
//  Rien d'inventé : une source absente, non lue, sans droit, ou une semaine lue qui ne contient pas aujourd'hui → null,
//  dit « nicht gelesen » (jamais 0). Aucun montant, aucun motif, aucun id, aucune ville : seulement deux nombres.
//  PUR : aucune horloge (le jour est passé), aucune I/O.
// ============================================================
import { tagVon, istIsoTag } from "../../kern/zeit.js";
import { planPosten } from "../lage/planPosten1219.js";
import { offenePosten } from "../../../../lib/planung/wochenVorschlag.js"; import { wocheMitTag } from "../../../../lib/smart/startTag.js"; import { wartendeAntraegeVon } from "../../../../lib/antraegeWarten1225.js";

/** Les profils du bureau qui voient la phrase : Geschäftsführung, Administrator, Disposition (Einsatzleitung). */
export const HEUTE_BUERO_PROFILE = Object.freeze(["chefin", "master", "einsatzleiter"]);
export const fuerProfil = (drole) => HEUTE_BUERO_PROFILE.includes(String(drole == null ? "" : drole));

/** Le nombre de Schichten d'aujourd'hui avec un poste ouvert au plan ; null si non lu. `lage` = forme de v2LageFuerLeser. */
export function offeneSchichtenHeute(lage, heute) {
  if (!lage || lage.verweigert || !Array.isArray(lage.verdikte) || !istIsoTag(heute)) return null;
  if ((lage.quellen || {}).Wochenplan !== "gelesen") return null;
  const k = lage.kopf || {};
  if (!istIsoTag(k.von) || !istIsoTag(k.bis) || heute < k.von || heute > k.bis) return null;   // la semaine lue n'est pas celle d'aujourd'hui
  const heutige = lage.verdikte.filter((v) => v && v.segment && Number.isFinite(v.segment.von) && tagVon(v.segment.von) === heute);
  const je = heutige.map(planPosten);
  if (je.some((x) => x == null)) return null;   // un plan illisible : on ne compte pas
  return je.filter((x) => x.offen > 0).length;
}

/** A1 24.12 : la règle du Planungsassistent (`offenePosten`), pas une deuxième. Une Schicht est ouverte quand il lui manque une personne au plan, aussi sans Funktion écrite ;
 *  une Schicht finie n'attend plus personne. Avant : une personne inscrite mais douteuse comptait comme « offen », et une Schicht vide sans Funktion ne comptait pas. */
export function offeneSchichtenPlan(weeks, heute, jetztMin = null) {
  const w = istIsoTag(heute) ? wocheMitTag(weeks, heute) : null; if (!w) return null;
  const min = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || "")); return m ? +m[1] * 60 + +m[2] : null; };
  const vorbei = (p) => { const v = min(p.von), b = min(p.bis); return jetztMin != null && v != null && b != null && b > v && b <= jetztMin; };
  return new Set(offenePosten(w, { ohneFunktion: true }).filter((p) => p.datum === heute && !vorbei(p)).map((p) => p.bi)).size;
}

/** Le nombre d'Anträge de la ligne « Anträge entscheiden » de la même page ; pas là : undefined, on compte ici. */
export const antraegeDerSeite = (zeilen) => { const z = (Array.isArray(zeilen) ? zeilen : []).find((x) => x && x.id === "antr"); return z && Number.isInteger(z.zahl) ? z.zahl : undefined; };

/** Le nombre d'Anträge qui attendent une décision ; null sans droit ou sans source lue. */
export function wartendeAntraege(stand, leser) {
  if (!(leser && leser.darf && leser.darf.antraege === true)) return null;
  if (!stand || !Array.isArray(stand.antraege)) return null;
  return wartendeAntraegeVon(stand.antraege).length;
}

/** Les deux morceaux de la phrase : [{ zahl, text }] ; zahl null → « nicht gelesen », ou « wird geladen » tant que la première lecture court (23.12.). */
export function heuteBueroTeile({ schichten = null, antraege = null, laedt = false } = {}) {
  const n = (x) => (Number.isInteger(x) && x >= 0 ? x : null);
  const s = n(schichten), a = n(antraege);
  return [
    s == null ? { key: "schichten", zahl: null, text: laedt ? "Offene Schichten heute werden geladen …" : "Offene Schichten heute nicht gelesen" } : { key: "schichten", zahl: s, text: s === 1 ? "Schicht heute offen" : "Schichten heute offen" },
    a == null ? { key: "antraege", zahl: null, text: laedt ? "Wartende Anträge werden geladen …" : "Wartende Anträge nicht gelesen" } : { key: "antraege", zahl: a, text: a === 1 ? "Antrag wartet" : "Anträge warten" },
  ];
}
