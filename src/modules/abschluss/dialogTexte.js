// ============================================================
//  30.10.2026 · K3-KOLL-LOHN (Paket W2-b / Bereich 17, Leitstand-3) —
//  DIE ABSCHLUSS-DIALOGE SAGEN, WAS DER CODE TUT.
//
//  17-M1 : Der Schließ-Dialog sagte « nur die Geschäftsführung kann den Monat
//          wieder öffnen ». Die Tür (`MonatsAbschluss.jsx`, Knopf « Monat wieder
//          öffnen ») steht aber jedem offen, den `darfSchreiben("abschluss")`
//          nennt — im Standard master, chefin UND lohn. Der Text nennt jetzt die
//          wirkliche Liste (`schreibRollen`), dieselbe, die der Refus des Depots
//          schon nennt (`repository.js` `rolleFehler`).
//  17-M2 : Der Öffnen-Dialog versprach « der Mitarbeiter wird benachrichtigt ».
//          `abschlussRepository.oeffnen` meldet nur `dispo:lohn` (m8, 07.11 :
//          die chefin nicht mehr ; der master sieht sie mit). Der Text nennt sie.
//  17-M3 : « Trotzdem schließen » schrieb `notiz: null` — ein Monat mit offenen
//          Punkten wurde ohne Grund festgeschrieben, obwohl die Anzeige einen
//          Grund vorsieht. Bei `erzwungen` verlangt die Frage jetzt einen
//          Pflichtgrund, und er geht als `notiz` in den Abschluss.
//
//  Reine Funktionen : der Schirm ruft sie, der Banc spielt sie ohne DOM.
// ============================================================
import { tt } from "../../i18n.js";

/** 17-M1 — wer den Monat wieder öffnen kann, aus der wirklichen Rechte-Liste. */
export function wiederOeffnenText(rollenNamen) {
  const namen = (Array.isArray(rollenNamen) ? rollenNamen : []).filter(Boolean);
  if (!namen.length) return tt("Dieser Schritt ist endgültig — wieder öffnen kann nur, wer das Recht zum Monatsabschluss hat.");
  return `${tt("Dieser Schritt ist endgültig — wieder öffnen können nur")}: ${namen.join(", ")}.`;
}

/** 17-M3 — beim erzwungenen Schließen ein Pflichtgrund in derselben Frage. */
export function grundBeiErzwungen(erzwungen) {
  return erzwungen
    ? { eingabe: { label: tt("Warum trotz offener Punkte schließen? (Pflicht)"), pflicht: true, mehrzeilig: true } }
    : {};
}

/** 17-M3 — die Antwort der Frage : `false` = nicht schließen ; sonst die Notiz
 *  (`null` ohne `erzwungen`). Ein leerer Grund schließt NICHT. */
export function schliessenNotiz(antwort, erzwungen) {
  if (!erzwungen) return antwort ? null : false;
  if (!antwort || typeof antwort !== "object" || !antwort.ok) return false;
  const grund = String(antwort.text == null ? "" : antwort.text).trim();
  return grund ? grund : false;
}

// ============================================================
//  11.11.2026 · mod-abschluss F5 — LE MOTIF APPARTIENT À SON MOIS.
//
//  Le panneau n'est pas remonté quand on passe ‹ mois › : le formulaire
//  « Monat wieder öffnen » ouvert sur septembre, motif déjà tapé, restait
//  ouvert AVEC CE MOTIF sur août (clos lui aussi) — un tap sur « Öffnen »
//  rouvrait août avec la raison de septembre. Un état saisi porte désormais
//  le mois pour lequel il a été saisi ; sur un autre mois il vaut `leer`.
// ============================================================
export function feldFuerMonat(satz, monat, leer) {
  return satz && satz.monat === monat ? satz.wert : leer;
}

/** Revue 11.11 — UN GESTE À LA FOIS. `busy` ne tombe qu'APRÈS la question
 *  (`frage`) : un double tap sur « Monat schließen » posait deux questions, et
 *  la seconde confirmée finissait sur « Monat ist bereits geschlossen ». Tant
 *  qu'un geste de ce panneau court (`ref.current`), le suivant est ignoré. */
export async function nurEinmal(ref, fn) {
  if (!ref || ref.current) return undefined;
  ref.current = true;
  try { return await fn(); } finally { ref.current = false; }
}

/** rev-abschluss TRANCHÉ 3 (délégation du 10.11) — LE JOURNAL INJOIGNABLE SE DIT.
 *  Le dépôt ne laisse plus un journal en panne défaire la clôture (F4 de
 *  l'audit) ; il rend alors `verlaufFehler`. L'écran le dit, sans rien
 *  retenir : le verrou et sa trace dans le mois tiennent. `null` = rien à dire. */
export function verlaufWarnung(r) {
  return r && r.verlaufFehler
    ? tt("Verlauf nicht erreichbar — der Vorgang gilt und steht im Monat, aber nicht im Verlauf. Bitte der Administration melden.")
    : null;
}

/** F4 (partie écran) — après un refus du dépôt, on DIT le motif et on RELIT
 *  l'état : le mois peut avoir été fermé ou rouvert ailleurs entre-temps. */
export function nachRefus(e, { toast, laden, text } = {}) {
  if (toast) toast(text ? text(e) : String((e && e.message) || e), "err");
  if (laden) laden();
}
