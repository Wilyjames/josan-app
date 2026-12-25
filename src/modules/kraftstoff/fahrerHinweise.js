// ============================================================
//  R3.4 · F1 (Écran-tester, 28.10.2026) — DARF ER ÜBERHAUPT FAHREN ?
//
//  Une demande de carburant se libérait sans que personne ne regarde si le
//  Mitarbeiter peut conduire : Andrei, 1,26 € libérés avec Beleg sur le
//  MA-VT 2602, sans permis enregistré ni période sur ce véhicule.
//
//  DÉCISION DE LA COORDINATION : PAS DE BLOCAGE — on peut être passager, le
//  permis peut simplement ne pas être saisi. Un AVERTISSEMENT visible sur la
//  carte du Leitstand AVANT la libération, et une courte note obligatoire
//  pour libérer quand même (LeitstandAnfragen.jsx).
//
//  Ce qui ne se sait pas ne s'invente pas : un parc non lu (`null`) ne dit
//  ni « kein Führerschein » ni « nicht zugeordnet ». Une demande sans aucun
//  véhicule (ni de flotte ni privé) ne parle pas du permis.
//  Le jour jugé est celui de la SCHICHT (`anfrageZeitpunkt`, K2).
// ============================================================
import { fuehrerscheinStatus, mitarbeiterFuerFahrzeugAm } from "../fuhrpark/logic.js";
import { anfrageZeitpunkt } from "./logic.js";
import { clean } from "../../lib/format.js";

/** Les avertissements d'une demande, dans l'ordre où la carte les dit.
 *  @returns {{ code: string, text: string }[]} */
export function fahrerHinweise(a, { fuehrerscheine = null, zuordnungen = null, fahrzeuge = [] } = {}, now = new Date()) {
  if (!a || !a.maId) return [];
  const out = [];
  const faehrt = !!(a.fahrzeugId || clean(a.privatFahrzeug));
  if (faehrt && fuehrerscheine && typeof fuehrerscheine === "object") {
    const st = fuehrerscheinStatus(fuehrerscheine[a.maId], now);
    if (st.status === "fehlt") out.push({ code: "kein_fuehrerschein", text: "Kein Führerschein erfasst" });
    else if (st.status === "abgelaufen") out.push({ code: "fuehrerschein_abgelaufen", text: "Führerschein abgelaufen" });
  }
  if (a.fahrzeugId && Array.isArray(zuordnungen)) {
    const tag = anfrageZeitpunkt(a);
    const z = tag ? mitarbeiterFuerFahrzeugAm(zuordnungen, a.fahrzeugId, tag) : null;
    if (!z || z.mitarbeiterId !== a.maId) {
      const f = (fahrzeuge || []).find((x) => x && x.id === a.fahrzeugId);
      const k = clean(f && (f.kennzeichen || f.name)) ;
      out.push({ code: "fahrzeug_nicht_zugeordnet", text: k ? `Fahrzeug ${k} ist ihm an diesem Tag nicht zugeordnet` : "Das angefragte Fahrzeug steht nicht mehr im Fuhrpark" });
    }
  }
  return out;
}

/** La note obligatoire de qui libère malgré les avertissements, telle qu'elle
 *  entre dans la Bearbeitungs-Notiz (donc au Verlauf, avec son nom). */
export function hinweisNotiz(notiz, hinweise, grund) {
  if (!hinweise || !hinweise.length) return notiz;
  return `${clean(notiz)} · Trotz Hinweis (${hinweise.map((h) => h.text).join("; ")}): ${clean(grund)}`;
}
