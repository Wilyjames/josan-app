// ============================================================
//  V2 · AUSFÜHRUNG · nachweisAnzeige.js (compte 3, 20.12.2026, lot concept:v2_geste_nachweis_1220) — la preuve PROPRE AU GESTE
//  dans l'écran d'exécution (concept 14.7, l. 1057 « droits et preuve d'exécution propres au geste », l. 1062 « statut du constat
//  et validation de la pièce lisibles séparément », l. 1097 relance, l. 1100 constat et justificatif, l. 1101 justificatif carburant).
//  PUR : branche nachweis.js (moteur de compte 2, resté sans importeur) sur la ligne d'un dossier stocké (R6). Ce que la ligne
//  porte VRAIMENT : l'ordre (geste, Stufe, status, einspruch_bis, entschieden_am, ausgefuehrt_am, rueckgaengig_am). Tout le reste
//  (relances, pièce, Tankbeleg) n'est pas dans le dossier : « nicht gelesen », jamais 0, jamais « keine ». Une lecture réelle
//  (paramètre `lesungen`) passe par les fonctions de nachweis.js, inchangées.
//  Aucun nom, aucun montant, aucun motif d'absence, aucun id à l'écran. Clé AUS : aucune ligne (le tableau est vide).
// ============================================================
import { gesteKlasse, relanceStand, belegStand, tankTransferStand } from "../../ausfuehrung/nachweis.js";
import { zeitBerlin } from "./stand.js";

const KLASSE_TEXT = Object.freeze({
  zulaessig: "Darf allein laufen, Widerspruch möglich",
  nach_ja: "Erst nach Zustimmung",
  verboten_allein: "Nie allein: nur von Hand",
});
// La famille d'un geste, lue dans le nom du geste (registre de la Vernetzung) ; sans correspondance : aucune ligne de pièce.
const FAMILIEN = Object.freeze([
  ["relance", /erinner|relanc|mahn/i], ["beleg", /beleg|konstat|nachweis|\bln\b|leistung/i], ["tank", /tank|kraftstoff|treibstoff/i],
]);
const geste = (d) => (d && d.auftrag && typeof d.auftrag === "object" && d.auftrag.geste != null ? String(d.auftrag.geste) : "");
export const gesteFamilien = (d) => { const g = geste(d); return g ? FAMILIEN.filter(([, re]) => re.test(g)).map(([f]) => f) : []; };

/** « Droits » : la classe du geste pour l'autonomie et la Stufe de l'ordre. Geste ou ordre absent : « nicht gelesen ». */
export function gesteRechte(d) {
  const g = geste(d);
  if (!g) return "Rechte des Gestes: nicht gelesen";
  const k = gesteKlasse({ id: g });
  const s = d.auftrag.stufe;
  return `Rechte des Gestes: ${KLASSE_TEXT[k.klasse] || "nicht gelesen"}${Number.isInteger(s) ? ` · Stufe ${s}` : ""}`;
}

/** « Preuve d'exécution » : ce que l'ordre dit lui-même, daté TT.MM.JJJJ HH:MM (Berlin). */
export function gesteBeweis(d) {
  const a = d && d.auftrag && typeof d.auftrag === "object" ? d.auftrag : null;
  if (!a) return "Ausführungsnachweis: nicht gelesen";
  const t = [];
  const z = (iso) => zeitBerlin(iso, true);
  if (z(a.entschieden_am)) t.push(`entschieden ${z(a.entschieden_am)}`);
  if (z(a.einspruch_bis)) t.push(`Einspruch bis ${z(a.einspruch_bis)}`);
  if (z(a.ausgefuehrt_am)) t.push(`ausgeführt ${z(a.ausgefuehrt_am)}`);
  if (z(a.rueckgaengig_am)) t.push(`rückgängig ${z(a.rueckgaengig_am)}`);
  return t.length ? `Ausführungsnachweis: ${t.join(", ")}` : "Ausführungsnachweis: nicht gelesen";
}

/**
 * Les lignes de preuve d'un dossier. `lesungen` (facultatif) : { relance, beleg, tank } = lectures RÉELLES (formes de nachweis.js) ;
 * une famille sans lecture → « nicht gelesen ». Sans ordre sur le dossier : aucune ligne.
 */
export function nachweisZeilen(d, lesungen = null) {
  if (!d || typeof d !== "object" || !d.auftrag || typeof d.auftrag !== "object") return [];
  const l = lesungen && typeof lesungen === "object" ? lesungen : {};
  const z = [gesteRechte(d), gesteBeweis(d)];
  for (const f of gesteFamilien(d)) {
    if (f === "relance") z.push(l.relance ? `Erinnerung: ${relanceStand(l.relance).text}` : "Erinnerung: nicht gelesen");
    if (f === "beleg") z.push(l.beleg ? `Beleg: ${belegStand(l.beleg).text}` : "Beleg: Identität, Version, Prüfung und abgedeckte Schichten nicht gelesen");
    if (f === "tank") z.push(l.tank ? `Tankbeleg: ${tankTransferStand(l.tank).text}` : "Tankbeleg: Freigabe, Antwort und Abgleich nicht gelesen");
  }
  return z;
}
