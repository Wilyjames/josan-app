// ============================================================
//  HOTFIX ausgabe-art (Inhaber 13.11.2026) — DIE ZWEI ARTEN EINER AUSGABE.
//  « Quand on clique sur Ausgeben, le système doit proposer les 2 types
//  possibles d'Ausgabe » : EN MAIN PROPRE, ou DÉPOSÉ à un endroit AVEC PHOTO.
//
//  ① « persoenlich » : Übergabe in die Hand — uebergabeArt « direkt », wie heute.
//  ② « abgelegt »    : an einem Ort abgelegt — uebergabeArt « depot » (der
//     bestehende Weg : der Empfänger bestätigt später, Ausgabe in Prüfung),
//     dazu der ORT (Freitext, z. B. Container, Baustelle, Fahrzeug) und ein
//     FOTO (Pflicht, derselbe Speicherweg wie im Aktionsblatt :
//     prepFile + saveFile, lib/files.js).
//  Menge, Lagerprüfung und Rechte bleiben die der Tür `bewegungBuchen`.
//  Kein SQL, keine Migration : zwei Felder mehr in der JSON-Zeile der Bewegung.
//
//  Interrupteur AUS (défaut) : `read_from["material:ausgabe_ablage_foto"] = "an"`,
//  fiche docs/schalter/material-ausgabe-ablage-foto.md. AUS : « Ausgeben »
//  bucht sofort, wie heute.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean } from "../../lib/format.js";

export const AUSGABE_ABLAGE_FOTO_SCHALTER = "material:ausgabe_ablage_foto";
export const UEBERGABE = Object.freeze({ PERSOENLICH: "persoenlich", ABGELEGT: "abgelegt" });
export const UEBERGABEN = Object.freeze([UEBERGABE.PERSOENLICH, UEBERGABE.ABGELEGT]);
export const ORT_MAX = 80;

export function ausgabeAblageFotoAn() {
  try { return schalterAn(AUSGABE_ABLAGE_FOTO_SCHALTER); } catch { return false; }
}

/** Die Felder, die eine Ausgabe dieser Art an `bewegungBuchen` mitgibt. */
export function uebergabeFelder(art, { ort = "", fotoId = null, fotoName = null } = {}) {
  if (art === UEBERGABE.ABGELEGT)
    return { uebergabe: UEBERGABE.ABGELEGT, uebergabeArt: "depot", ablageOrt: clean(ort).slice(0, ORT_MAX),
      fotoId: fotoId || null, fotoName: clean(fotoName) || null };
  return { uebergabe: UEBERGABE.PERSOENLICH, uebergabeArt: "direkt" };
}

/** Was einer Ablage noch fehlt (null = vollständig). Der Empfänger muss ein
 *  bekannter Mitarbeiter sein : nur er kann den Empfang später bestätigen. */
export function ablageFehler({ ort = "", foto = null, empfaengerId = null } = {}) {
  if (!clean(ort)) return "Ablageort fehlt (z. B. Container, Baustelle, Fahrzeug)";
  if (!foto) return "Foto des Ablageorts ist Pflicht";
  if (!clean(empfaengerId)) return "Empfänger für die spätere Übergabe wählen";
  return null;
}

/** Die Prüfung der Tür `bewegungBuchen` : { ueb, ort, fehler }. Ohne `uebergabe` : nichts geprüft (die Zeile von heute). */
export function uebergabePruefen({ typ = null, uebergabe = null, ablageOrt = null, fotoId = null } = {}) {
  const ueb = clean(uebergabe) || null, ort = clean(ablageOrt).slice(0, ORT_MAX);
  let fehler = null;
  if (ueb && !UEBERGABEN.includes(ueb)) fehler = "Unbekannte Übergabe";
  else if (ueb && typ !== "ausgabe") fehler = "Nur eine Ausgabe hat eine Übergabeart";
  else if (ueb === UEBERGABE.ABGELEGT && !ort) fehler = "Ablageort fehlt (z. B. Container, Baustelle, Fahrzeug)";
  else if (ueb === UEBERGABE.ABGELEGT && !clean(fotoId)) fehler = "Foto des Ablageorts ist Pflicht";
  return { ueb, ort, fehler };
}

/** Das Wort des Verlaufs ; null bei Bewegungen ohne dieses Feld (alte Zeilen). */
export function uebergabeWort(b) {
  if (!b) return null;
  if (b.uebergabe === UEBERGABE.ABGELEGT) return "📍 Abgelegt: " + (clean(b.ablageOrt) || "—");
  if (b.uebergabe === UEBERGABE.PERSOENLICH) return "🤝 Persönlich übergeben";
  return null;
}
