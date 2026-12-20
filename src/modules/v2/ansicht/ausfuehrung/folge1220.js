// ============================================================
//  LOT concept:v2_dossier_folge_1220 (20.12.2026, compte 3) — concept 14.1, ligne « Suite » du dossier de décision (l. 1006) :
//  « Incidents résiduels, reprise, correction, leçon proposée et lien vers la mesure économique. »
//  PUR, lecture seule, AUCUNE écriture. Tout vient du dossier stocké (R6) et de l'ordre lu par jointure ; ce que le stockage ne
//  porte pas est dit « nicht gelesen » (les incidents résiduels et la leçon ne sont pas stockés : il faudrait une migration,
//  non écrite ici) ; la mesure économique vient des observations G3 déjà lues par l'écran, « nicht gemessen » sinon.
//  Clé AUS : dossierFolgeAn() = false, l'hôte n'appelle rien. Un module neuf : stand.js et entscheidung.js ne changent pas.
//  Fiche : docs/schalter/concept-v2-dossier-folge-1220.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { ausfuehrungsZustand, zeitBerlin } from "./stand.js";

export const FOLGE_SCHALTER = "concept:v2_dossier_folge_1220";
export const dossierFolgeAn = (karte = schalterAn) => { try { return karte(FOLGE_SCHALTER) === true; } catch { return false; } };

/** Les cinq morceaux de la Suite d'un dossier décidé, dans l'ordre du concept ; [] pour un dossier non décidé ou verworfen. */
export function folgeTeile(d, { messungen = null, messungNichtGelesen = false } = {}) {
  if (!d || typeof d !== "object") return [];
  const z = ausfuehrungsZustand(d);
  if (z.zustand === "offen" || z.zustand === "verworfen") return [];
  const a = d.auftrag && typeof d.auftrag === "object" ? d.auftrag : null;
  const rest = z.zustand === "abgelehnt" && a && a.status === "fehler" ? "Auftrag nicht ausgeführt (Fehler beim Ausführen)"
    : z.zustand === "wartet" ? "Auftrag noch nicht ausgeführt" : "nicht gelesen";
  const wieder = z.zustand === "abgelehnt" ? "Neu entscheiden (ein neues Dossier, derselbe Auftrag wird nicht zweimal versucht)"
    : z.zustand === "wartet" ? "Der Auftrag wartet noch"
    : z.zustand === "erfolgreich" || z.zustand === "ohne_wirkung" ? "nicht nötig" : "nicht gelesen";
  let korrektur = "nicht gelesen";
  if (z.zustand === "rueckgaengig") { const t = a ? zeitBerlin(a.rueckgaengig_am, true) : ""; korrektur = t ? `Rückgängig gemacht am ${t}` : "Rückgängig gemacht (Zeitpunkt nicht gelesen)"; }
  else if (z.zustand === "erfolgreich" || z.zustand === "abgelehnt" || z.zustand === "wartet" || z.zustand === "ohne_wirkung") korrektur = "keine";
  const wirtschaft = messungNichtGelesen || messungen === undefined || messungen === null ? "nicht gelesen"
    : !Array.isArray(messungen) || !messungen.length ? "nicht gemessen"
    : `${messungen.length} ${messungen.length === 1 ? "Messung" : "Messungen"} erfasst`;
  return [["Restvorfälle", rest], ["Wiederaufnahme", wieder], ["Korrektur", korrektur], ["Lektion", "nicht gelesen"], ["Wirtschaft", wirtschaft]];
}

/** Die Zeile für die Karte : « Suite — Restvorfälle: … · Wiederaufnahme: … » ; "" wenn es nichts zu sagen gibt. */
export function folgeZeile(d, optionen = {}) {
  const t = folgeTeile(d, optionen);
  return t.length ? `Suite — ${t.map(([k, v]) => `${k}: ${v}`).join(" · ")}` : "";
}
