// C2-PS-INNEN-W3 · 22.12.2026 — ADMINISTRATION : « Kann jeder arbeiten, der es soll? » (CONTRAT-INNEN-1222). PUR.
// Placement : l'état d'un accès — ce qui bloque quelqu'un, ce qui est en double, ce qui manque —, puis les signaux de l'administration.
// Source de l'hôte : konten = { verwaist: [{ id, name }], doppelt: [{ akteId, name, anzahl }], ohneZugang: [{ id, name }], anzahl } (la vérification de l'écran ; jamais l'adresse e-mail).
import { txt, liste, kontext, objekt, bedingung, modellBauen } from "./_w3.js";
import { modell as signale } from "./signale.js";

/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "signal", name: "Signale", raum: { name: "Leitstand", moebel: "pult" } },
  { id: "ohne_zugang", name: "Mitarbeiter ohne Zugang", raum: { name: "Empfang", moebel: "schalter" } },
  { id: "ohne_akte", name: "Konto ohne Personalakte", raum: { name: "Verknüpfung", moebel: "schreibtisch" } },
  { id: "doppelt", name: "Zwei Konten für eine Person", raum: { name: "Klärung", moebel: "besprechung" } },
]);
/** Le bâtiment suivant. */
export const AUSGANG = Object.freeze({ name: "Verwaltung", domaene: "verwaltung" });
/** La pièce des contenus d'aujourd'hui (Abläufe, gestes, signaux, objets d'avant) : la première règle qui convient, sinon la dernière. */
export const INHALT_ORT = Object.freeze([[/zugang|einlad|anmeld|konto|passwort/i, "ohne_zugang"], [/akte|stammdat|recht/i, "ohne_akte"], [/doppelt/i, "doppelt"], [/./, "signal"]]);
export function modell(ein = {}) {
  const k = kontext(ein), K = k.lies("konten", "objekt"), S = signale(ein), g = (id, name, bereich = "konten") => k.geste(id, name, "stamm", { bereich });
  const o = (id, name, stufe, zustand, grund, bed, fehlt, gesten, links = []) => objekt({ id, art: "person", name, stufe, zustand, grund, verantwortlich: "Administration", bedingungen: bed, links, fuenf: { getan: null, beweise: "Prüfung der Konten", fehlt }, gesten });
  const objekte = k.buero ? [
    ...liste(K && K.verwaist).filter((p) => p && txt(p.id)).map((p) => o(`konto:${txt(p.id)}`, txt(p.name) || "Konto ohne Namen", "ohne_akte", "blockiert", "Das Konto gehört zu keiner Personalakte: die Person sieht ihre Schichten nicht",
      [bedingung("konto", "Konto aktiv", true), bedingung("akte", "Mit Personalakte verknüpft", "blockiert")], "Verknüpfung mit der Personalakte", [g("verknuepfen", "Mit Akte verknüpfen")])),
    ...liste(K && K.doppelt).filter((p) => p && txt(p.akteId)).map((p) => o(`doppelt:${txt(p.akteId)}`, k.wer(p.akteId, p.name) || "Mitarbeiter", "doppelt", "offen", `${Number(p.anzahl) || 2} aktive Konten für dieselbe Person`,
      [bedingung("akte", "Mit Personalakte verknüpft", true), bedingung("eins", "Nur ein aktives Konto", false)], "Ein Konto deaktivieren", [g("deaktivieren", "Doppeltes Konto deaktivieren")], [`mitarbeiter:${txt(p.akteId)}`])),
    ...liste(K && K.ohneZugang).filter((p) => p && txt(p.id)).map((p) => o(`zugang:${txt(p.id)}`, k.wer(p.id, p.name) || "Mitarbeiter", "ohne_zugang", "offen", "Aktive Personalakte, aber kein Konto",
      [bedingung("akte", "Personalakte aktiv", true), bedingung("konto", "Konto vorhanden", false)], "Zugang", [g("einladen", "Mitarbeiter einladen", "einladen")], [`mitarbeiter:${txt(p.id)}`])),
  ] : [];
  for (const w of S.nichtGelesen) k.fehlt(w);
  return modellBauen(k, { frage: "Kann jeder arbeiten, der es soll?", stufen: STUFEN, leer: "administrator", ausgang: AUSGANG, orte: INHALT_ORT, objekte: [...objekte, ...S.objekte.filter((x) => x.stufe !== "auskunft").map((x) => ({ ...x, stufe: "signal" }))] });
}
