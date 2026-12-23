// C2-PS-INNEN-W3 · 22.12.2026 — STATISTIK UND RECHNUNG : « Stimmen die Zahlen jeder Baustelle? » (CONTRAT-INNEN-1222). PUR.
// Placement : le chemin d'un chiffre — un coût sans Baustelle, une prestation sans facture, un résultat négatif, un Befund ouvert, puis complet.
// Sources de l'hôte : kostenOffen [{ id, bezeichnung, betrag, datum, vorschlag }], ergebnisse, befunde [{ id, titel, baustelle, wer, frist, status, ursache, nachweis }].
import { txt, liste, isoTag, deDatum, euro, fristWort, kontext, objekt, bedingung, modellBauen } from "./_w3.js";
import { ergebnisObjekt } from "./finanzen.js";

/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "zuordnen", name: "Kosten ohne Baustelle", raum: { name: "Sortierraum", moebel: "postfach" } },
  { id: "ohne_rechnung", name: "Rechnung fehlt", raum: { name: "Rechnungsbüro", moebel: "schreibtisch" } },
  { id: "defizit", name: "Im Minus", raum: { name: "Auswertung", moebel: "tafel" } },
  { id: "befund", name: "Befund offen", raum: { name: "Klärung", moebel: "besprechung" } },
  { id: "vollstaendig", name: "Vollständig", raum: { name: "Archiv", moebel: "regal" } },
]);
/** Le bâtiment suivant. */
export const AUSGANG = Object.freeze({ name: "Geschäftsführung", domaene: "profil/chefin" });
/** La pièce des contenus d'aujourd'hui (Abläufe, gestes, signaux, objets d'avant) : la première règle qui convient, sinon la dernière. */
export const INHALT_ORT = Object.freeze([[/zuordn|kosten|beleg/i, "zuordnen"], [/rechnung|erl[öo]s|abrechn|\bln\b|leistungsnachweis|zahlung/i, "ohne_rechnung"], [/defizit|rentab|marge/i, "defizit"], [/befund|entscheid|pr[üu]f|signal|unvollst/i, "befund"], [/./, "vollstaendig"]]);

/** La paie n'a pas de place ici, même si une source la laissait passer (« Vorschuss » d'un Kraftstoff est un vrai coût : l'extrait a déjà tranché). */
const PAIE = /lohn|gehalt|abzug|sozialvers/i;
const zielVon = (p) => p.ziel || (txt(p.vorschlag) ? "baustelle" : "fehlt");
const kosten = (k, p) => objekt({
  id: `kosten:${txt(p.id)}`, art: "beleg", name: txt(p.bezeichnung) || "Kosten", stufe: "zuordnen", zustand: "offen", grund: [euro(p.betrag) || "Betrag fehlt", zielVon(p) === "fehlt" ? "Baustelle fehlt" : `Vorschlag: ${txt(p.vorschlag) || (p.ziel === "keine" ? "nicht umlegen" : "auf alle Baustellen verteilen")}`],
  verantwortlich: "Statistik und Rechnung", links: [txt(p.vorschlag) && k.bau(p.vorschlag)], bedingungen: [bedingung("betrag", "Betrag bekannt", !!euro(p.betrag)), bedingung("ziel", "Vorschlag vorhanden", zielVon(p) !== "fehlt"), bedingung("entschieden", "Zuordnung entschieden", false)],
  fuenf: { getan: deDatum(p.datum) ? `Entstanden am ${deDatum(p.datum)}` : null, beweise: euro(p.betrag), fehlt: "Entscheidung über die Zuordnung" },
  gesten: [zielVon(p) !== "fehlt" && k.geste("uebernehmen", "Vorschlag übernehmen", "statzuord", { bereich: "kosten" }), k.geste("zuordnen", "Manuell zuordnen", "statzuord", { bereich: "kosten" })],
});
function befund(k, b) {
  const f = isoTag(b.frist) || null, spaet = f && k.tag && f < k.tag;
  return objekt({
    id: `befund:${txt(b.id)}`, art: "pruefung", name: ["Befund", txt(b.titel) || txt(b.baustelle)].filter(Boolean).join(" – "), stufe: "befund", zustand: spaet ? "blockiert" : "offen",
    grund: [b.status === "in_arbeit" ? "In Arbeit" : "Noch nicht begonnen", f ? `Frist ${fristWort(k.tag, f) || deDatum(f)}` : "keine Frist gesetzt"], verantwortlich: txt(b.wer) || null, frist: f, links: [txt(b.baustelle) && k.bau(b.baustelle)],
    bedingungen: [bedingung("wer", "Verantwortliche Person benannt", !!txt(b.wer)), bedingung("frist", "Frist gesetzt", spaet ? "blockiert" : !!f), bedingung("ursache", "Ursache benannt", b.ursache == null ? null : !!b.ursache), bedingung("nachweis", "Nachweis vorhanden", b.nachweis == null ? null : !!b.nachweis)],
    fuenf: { geplant: f ? `Erledigen bis ${deDatum(f)}` : null, getan: b.status === "in_arbeit" ? "In Arbeit genommen" : null, beweise: b.nachweis ? "Nachweis hinterlegt" : null }, gesten: [k.geste("befund", "Befund bearbeiten", "rentab", { bereich: "kosten" })],
  });
}
export function modell(ein = {}) {
  const k = kontext(ein), K = k.lies("kostenOffen"), E = k.lies("ergebnisse"), B = k.lies("befunde");
  const objekte = [
    ...liste(K).filter((p) => txt(p.id) && !PAIE.test(txt(p.bezeichnung))).map((p) => kosten(k, p)),
    ...liste(E).filter((e) => txt(e.baustelle)).map((e) => {
      const o = ergebnisObjekt(k, e);
      // une Baustelle aux coûts incomplets n'est pas « complète » : elle attend aussi une main
      return o || (e.urteil === "kein_defizit" || e.kostenFehlen ? ergebnisObjekt(k, e, { stufe: e.kostenFehlen ? "ohne_rechnung" : "vollstaendig" }) : null);
    }),
    ...liste(B).filter((b) => txt(b.id) && (b.status === "offen" || b.status === "in_arbeit")).map((b) => befund(k, b)),
  ].filter(Boolean);
  return modellBauen(k, { frage: "Stimmen die Zahlen jeder Baustelle?", stufen: STUFEN, leer: "statistiker", ausgang: AUSGANG, orte: INHALT_ORT, objekte });
}
