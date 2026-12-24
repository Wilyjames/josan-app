// C2-PS-INNEN-W3 · 22.12.2026 — PROJEKTLEITUNG : « Bleibt jedes Projekt im Vertrag? » (CONTRAT-INNEN-1222). PUR.
// Placement : du projet dans son cadre à celui qui le dépasse, puis le Nachtrag qui répare le cadre.
// Sources de l'hôte : projekte [{ id, titel, kunde, baustellen, von, bis, budget: { gesamt, verbraucht, quote, stufe, stunden } }], nachtraege [{ id, projektId, projekt, betreff, betrag, status, ts }].
import { betragFuer } from "../../../../host/wirtschaftGeld1222.js";
import { txt, liste, istObj, isoTag, deDatum, euro, tageBis, tageWort, kontext, objekt, bedingung, modellBauen } from "./_w3.js";

/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "unklar", name: "Nicht messbar", raum: { name: "Vertragsaufnahme", moebel: "schalter" } },
  { id: "vertrag", name: "Im Vertrag", raum: { name: "Projektbüro", moebel: "schreibtisch" } },
  { id: "warnung", name: "Fast aufgebraucht", raum: { name: "Kostenraum", moebel: "tafel" } },
  { id: "ueber", name: "Über dem Vertrag", raum: { name: "Klärung", moebel: "besprechung" } },
  { id: "nachtrag", name: "Nachtrag läuft", raum: { name: "Nachtragsbüro", moebel: "postfach" } },
]);
/** Le bâtiment suivant. */
export const AUSGANG = Object.freeze({ name: "Finanzen", domaene: "finanzen" });
/** La pièce des contenus d'aujourd'hui (Abläufe, gestes, signaux, objets d'avant) : la première règle qui convient, sinon la dernière. */
export const INHALT_ORT = Object.freeze([[/nachtrag|mehrleist|rechnung/i, "nachtrag"], [/[üu]berschr|eskal|entscheid/i, "ueber"], [/alarm|warn|leistungsverz|\blv\b|budget|kosten/i, "warnung"], [/aufsetz|anleg|neu|ausschreib|angebot|katalog|einricht/i, "unklar"], [/./, "vertrag"]]);
const N_WORT = Object.freeze({ erfasst: "Erfasst, noch nicht geprüft", pruefung: "In Prüfung, noch nicht eingereicht", eingereicht: "Eingereicht, Entscheidung fehlt", genehmigt: "Genehmigt, noch nicht abgerechnet", abgelehnt: "Abgelehnt" });

export function nachtragObjekt(k, n) {
  const st = txt(n.status), seit = tageBis(n.ts, k.tag), g = (id, name, o) => k.geste(id, name, "projekte", o), n1 = { bereich: "nachtrag" }, n2 = { bereich: "nachtrag_entscheiden" }, ohne = !(Number(n.betrag) > 0);
  return { hand: { typ: "nachtrag", id: txt(n.id), status: st }, ...objekt({
    id: `nachtrag:${txt(n.id)}`, art: "rechnung", name: ["Nachtrag", txt(n.betreff) || txt(n.projekt)].filter(Boolean).join(" – "), stufe: "nachtrag", zustand: st === "abgelehnt" ? "blockiert" : "offen",
    grund: [N_WORT[st] || null, ohne ? "Betrag fehlt" : euro(betragFuer(n.betrag, k.profil)), seit > 0 && `seit ${seit === 1 ? "1 Tag" : `${seit} Tagen`}`], verantwortlich: st === "eingereicht" ? "Geschäftsführung" : st === "genehmigt" ? "Statistik und Rechnung" : "Projektleitung",
    links: [txt(n.projektId) && `projekt:${txt(n.projektId)}`], bedingungen: [bedingung("betrag", "Betrag eingetragen", !ohne), bedingung("geprueft", "Geprüft und eingereicht", ["eingereicht", "genehmigt", "abgelehnt"].includes(st)),
      bedingung("genehmigt", "Genehmigt", st === "genehmigt" ? true : st === "abgelehnt" ? "blockiert" : false), bedingung("abgerechnet", "Abgerechnet", false)],
    fuenf: { geplant: txt(n.projekt) || null, getan: deDatum(n.ts) ? `Erfasst am ${deDatum(n.ts)}` : null, beweise: n.dateien > 0 ? `${n.dateien === 1 ? "1 Datei" : `${n.dateien} Dateien`} angehängt` : null },
    gesten: st === "erfasst" ? [g("pruefen", "Nachtrag prüfen", n1)] : st === "pruefung" ? [g("einreichen", "Nachtrag einreichen", n1)] : st === "eingereicht" ? [!ohne && g("genehmigen", "Nachtrag genehmigen", n2), g("ablehnen", "Nachtrag ablehnen", n2)]
      : st === "genehmigt" ? [g("abrechnen", "Nachtrag abrechnen", n1)] : st === "abgelehnt" ? [g("ueberarbeiten", "Nachtrag überarbeiten", n1)] : [],
  }) };
}
function projekt(k, p, eigene) {
  const b = istObj(p.budget) ? p.budget : {}, q = typeof b.quote === "number" ? Math.round(b.quote * 100) : null, ende = isoTag(p.bis) || null, n = tageBis(k.tag, ende), vorbei = n != null && n < 0;
  const hIst = typeof b.stunden === "number" ? b.stunden : null, hSoll = typeof b.stundenSoll === "number" && b.stundenSoll > 0 ? b.stundenSoll : null, hUeber = hIst != null && hSoll != null && hIst > hSoll, h = (x) => `${(Math.round(x * 10) / 10).toLocaleString("de-DE", { useGrouping: "always" })} Std.`;   // les heures Ist / Soll de l'écran Projekte
  const stufe = b.stufe === "ueber" || hUeber ? "ueber" : b.stufe === "warnung" ? "warnung" : b.stufe === "ok" ? "vertrag" : "unklar", laeuft = eigene.some((x) => ["erfasst", "pruefung", "eingereicht"].includes(txt(x.status)));
  const fehltPreis = b.stufe === "ohne_preis", e = (x) => euro(betragFuer(x, k.profil));   // montants : la règle de l'app (betraegeFuer)
  return objekt({
    id: `projekt:${txt(p.id)}`, art: "projekt", name: txt(p.titel) || "Projekt", stufe, zustand: stufe === "ueber" ? (laeuft ? "offen" : "blockiert") : stufe === "unklar" ? "ohne" : stufe === "warnung" || vorbei ? "offen" : "ok",
    grund: [hUeber && `${h(hIst)} gearbeitet, ${h(hIst - hSoll)} mehr als im Vertrag`, q != null ? (b.abgerechnet ? `${q} % des Vertrags abgerufen` : hUeber ? `${q} % des Vertragswerts abgerechnet` : `${q} % des Vertrags verbraucht`) : fehltPreis ? "Für die geleisteten Stunden fehlt ein Preis" : b.gesamt === 0 ? "Kein Vertragswert eingetragen" : "Verbrauch nicht gelesen", stufe === "ueber" && (laeuft ? "Nachtrag läuft" : "kein Nachtrag gestellt"), vorbei && `Projektende ${tageWort(n)} überschritten`],
    verantwortlich: stufe === "vertrag" && !vorbei ? null : "Projektleitung", frist: ende, stunden: typeof b.stunden === "number" ? b.stunden : null, links: [...liste(p.baustellen).map((x) => k.bau(x)), ...eigene.map((x) => `nachtrag:${txt(x.id)}`)],
    bedingungen: [bedingung("wert", "Vertragswert eingetragen", b.gesamt == null ? null : b.gesamt > 0), bedingung("preis", "Preise vorhanden", b.stufe == null ? null : !fehltPreis), ...(hSoll != null ? [bedingung("stunden", hIst == null ? "Stunden im Vertrag" : `Stunden: ${h(hIst)} von ${h(hSoll)}`, hIst == null ? null : hUeber ? "blockiert" : true)] : []), bedingung("rahmen", "Im Vertrag", q == null && !hUeber ? null : stufe === "ueber" ? "blockiert" : true), bedingung("ende", "Im vereinbarten Zeitraum", ende ? !vorbei : null)],
    fuenf: { geplant: [e(b.gesamt) && b.gesamt > 0 && `Vertrag ${e(b.gesamt)}`, ende && `bis ${deDatum(ende)}`], getan: e(b.verbraucht) && !fehltPreis ? `Verbraucht ${e(b.verbraucht)}` : null, beweise: typeof b.stunden === "number" ? "Stunden aus dem Wochenplan" : null,
      fehlt: stufe === "ueber" && !laeuft ? "Nachtrag" : fehltPreis ? "Preise" : b.gesamt === 0 ? "Vertragswert" : null },
    gesten: [stufe === "ueber" && !laeuft && k.geste("nachtrag", "Nachtrag erfassen", "projekte", { bereich: "nachtrag" }), (fehltPreis || b.gesamt === 0) && k.geste("preise", fehltPreis ? "Preise eintragen" : "Vertragswert eintragen", "projekte", { bereich: "projekte" }), (stufe !== "vertrag" || vorbei) && k.geste("projekt", "Projekt öffnen", "projekte")],
  });
}
export function modell(ein = {}) {
  const k = kontext(ein), P = k.lies("projekte"), N = k.lies("nachtraege"), offen = liste(N).filter((n) => txt(n.id) && N_WORT[txt(n.status)]);
  const objekte = [...liste(P).filter((p) => txt(p.id)).map((p) => projekt(k, p, offen.filter((n) => txt(n.projektId) === txt(p.id)))), ...offen.map((n) => nachtragObjekt(k, n))];
  return modellBauen(k, { frage: "Bleibt jedes Projekt im Vertrag?", stufen: STUFEN, leer: "projektmanager", ausgang: AUSGANG, orte: INHALT_ORT, objekte });
}
