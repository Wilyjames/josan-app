// C2-PS-INNEN-W3 · 22.12.2026 — FINANZEN : « Welches Geld fehlt noch, und wo verlieren wir? » (CONTRAT-INNEN-1222). PUR.
// Placement : le chemin du geld — d'abord les Baustellen qui perdent, puis de la prestation non facturée à l'argent reçu.
// Les montants sont ceux du Rechnungsausgang et de l'écran « Kosten & Erlöse » ; ce que l'écran ne sait pas calculer reste « unbekannt ».
// La paie n'est jamais nommée : un coût qui manque s'appelle « Kosten unvollständig ».
import { txt, liste, isoTag, deDatum, euro, tageBis, tageWort, kontext, objekt, bedingung, modellBauen, quelle } from "./_w3.js";
import { belegObjekte } from "./_belege.js";

/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "ohne_rechnung", name: "Rechnung fehlt", raum: { name: "Rechnungsbüro", moebel: "schreibtisch" } },
  { id: "offen", name: "Zahlung erwartet", raum: { name: "Posteingang", moebel: "postfach" } },
  { id: "ueberfaellig", name: "Zahlung überfällig", raum: { name: "Mahnbüro", moebel: "schalter" } },
  { id: "bezahlt", name: "Bezahlt", raum: { name: "Kasse", moebel: "tresor" } },
  { id: "abgeschlossen", name: "Ohne Zahlung abgeschlossen", raum: { name: "Archiv", moebel: "regal" } },
  { id: "defizit", name: "Baustelle im Minus", raum: { name: "Auswertung", moebel: "tafel" } },
]);
/** Le bâtiment suivant. */
export const AUSGANG = Object.freeze({ name: "Statistik und Rechnung", domaene: "profil/statistiker" });
/** La pièce des contenus d'aujourd'hui (Abläufe, gestes, signaux, objets d'avant) : la première règle qui convient, sinon la dernière. */
export const INHALT_ORT = Object.freeze([[/zahlungseingang/i, "offen"], [/[üu]berf[äa]llig|mahn/i, "ueberfaellig"], [/bezahlt/i, "bezahlt"], [/storn|gutschrift/i, "abgeschlossen"], [/erl[öo]s|statistik|zeitraum|defizit/i, "defizit"], [/./, "ohne_rechnung"]]);

const istStorno = (r) => /^storn/i.test(txt(r.status));
const istGutschrift = (r) => /gutschr|avoir|gut\.?\s|storno-?gut/i.test(txt(r.status)) || Number(r.netto) < 0 || Number(r.eingNetto) < 0 || Number(r.brutto) < 0;

export function rechnungObjekt(k, r) {
  const nr = txt(r.nr), rest = r.offen == null || txt(r.offen) === "" ? NaN : Number(r.offen), faellig = isoTag(r.faellig) || null;
  const zu = istStorno(r) || istGutschrift(r), unklar = !zu && !Number.isFinite(rest), bezahlt = !zu && rest <= 0.005;
  const spaet = !zu && !unklar && !bezahlt && faellig && k.tag && faellig < k.tag ? -tageBis(k.tag, faellig) : 0;
  const stufe = zu ? "abgeschlossen" : bezahlt ? "bezahlt" : spaet ? "ueberfaellig" : "offen";
  const zeitraum = txt(r.zeitraumText) || [deDatum(r.von), deDatum(r.bis)].filter(Boolean).join(" bis ");
  const auf = euro(r.offen), teil = Number(r.eingB) > 0 && !bezahlt;
  return objekt({
    id: `rechnung:${nr}`, art: "rechnung", name: [`Rechnung ${nr}`, txt(r.baustelle) || txt(r.kunde)].filter(Boolean).join(" – "), stufe,
    zustand: zu || bezahlt ? "ok" : unklar ? "ohne" : spaet ? "blockiert" : "offen",
    grund: istStorno(r) ? (txt(r.ersatzNr) ? `Storniert, ersetzt durch ${txt(r.ersatzNr)}` : "Storniert") : istGutschrift(r) ? "Gutschrift" : bezahlt ? "Zahlung vollständig eingegangen"
      : unklar ? "Offener Betrag im Rechnungsausgang nicht eingetragen" : spaet ? `${auf} offen, ${tageWort(spaet)} überfällig` : [`${auf} offen`, teil && "teilweise bezahlt", !faellig && "keine Fälligkeit eingetragen"],
    verantwortlich: zu || bezahlt ? null : txt(r.kunde) || "Kunde", frist: zu || bezahlt ? null : faellig,
    links: [txt(r.baustelle) && k.bau(r.baustelle)],
    bedingungen: zu ? [] : [bedingung("gestellt", "Rechnung gestellt", !!isoTag(r.datum)), bedingung("leistung", "Leistungszeitraum eingetragen", !!zeitraum),
      bedingung("faellig", "Fälligkeit eingetragen", !!faellig), bedingung("zahlung", "Zahlung vollständig", unklar ? null : bezahlt ? true : spaet ? "blockiert" : false)],
    fuenf: { geplant: [euro(r.brutto) && `${euro(r.brutto)} brutto`, zeitraum && `Leistung ${zeitraum}`], getan: deDatum(r.datum) ? `Gestellt am ${deDatum(r.datum)}` : null,
      beweise: euro(r.eingB) ? `Eingegangen: ${euro(r.eingB)}` : null },
    gesten: zu || bezahlt ? [] : [k.geste("oeffnen", "Rechnung im Rechnungsausgang öffnen", "finanzen")],
  });
}

/** Une Baustelle au résultat lu (l'écran « Kosten & Erlöse », le mois montré). Null si elle n'a ni défaut ni facture manquante. */
export function ergebnisObjekt(k, e, { stufe = null, alle = false } = {}) {
  const minus = e.urteil === "defizit" || e.urteil === "defizit_vermutet";
  const s = stufe || (minus ? "defizit" : e.erloesFehlt ? "ohne_rechnung" : null);
  if (!s && !alle) return null;
  const bid = k.bau(e.baustelle), monat = txt(e.monat);
  return objekt({
    id: `ergebnis:${bid ? bid.slice(10) : txt(e.baustelle)}`, art: "baustelle", name: txt(e.baustelle), stufe: s,
    zustand: e.urteil === "defizit" ? "blockiert" : minus || e.erloesFehlt || e.kostenFehlen ? "offen" : e.urteil === "kein_defizit" ? "ok" : "ohne",
    grund: minus ? [`${e.urteil === "defizit" ? "Defizit bestätigt" : "Defizit vermutet"}${euro(e.gewinn) ? `: ${euro(e.gewinn)}` : ""}`, e.erloesFehlt && "Rechnung fehlt noch", e.kostenFehlen && "Kosten unvollständig"]
      : e.erloesFehlt ? "Leistung erbracht, noch keine Rechnung" : e.kostenFehlen ? "Kosten unvollständig" : e.urteil === "kein_defizit" ? "Kein Defizit" : "Ergebnis unbekannt",
    verantwortlich: e.erloesFehlt ? "Statistik und Rechnung" : minus ? "Geschäftsführung" : null, links: [bid],
    bedingungen: [bedingung("erloes", "Rechnung vorhanden", e.erloesFehlt == null ? null : !e.erloesFehlt), bedingung("kosten", "Kosten vollständig", e.kostenFehlen == null ? null : !e.kostenFehlen),
      bedingung("ergebnis", "Ergebnis nicht im Minus", e.urteil === "kein_defizit" ? true : e.urteil === "defizit" ? "blockiert" : minus ? false : null)],
    fuenf: { geplant: euro(e.erloes) ? `Erlös ${euro(e.erloes)}` : null, getan: euro(e.kosten) ? `Kosten ${euro(e.kosten)}` : null, beweise: monat ? `Kosten & Erlöse, ${monat}` : "Kosten & Erlöse",
      fehlt: [e.erloesFehlt && "Rechnung", e.kostenFehlen && "vollständige Kosten", minus && "Entscheidung zum Defizit"].filter(Boolean) },
    gesten: [e.erloesFehlt && k.geste("rechnung", "Leistung abrechnen", "ln", { bereich: "ln" }), minus && k.geste("defizit", "Defizit ansehen und entscheiden", "defizit"), (minus || e.kostenFehlen) && k.geste("ergebnis", "Kosten der Baustelle öffnen", "rentab")],
  });
}

export function modell(ein = {}) {
  const k = kontext(ein);
  const R = k.lies("rechnreg", "objekt"), E = k.lies("ergebnisse");
  if (R && !Array.isArray(R.rows)) k.fehlt("Rechnungsausgang");
  const vu = new Set();
  const rechnungen = liste(R && R.rows).filter((r) => r && txt(r.nr) && !vu.has(txt(r.nr)) && vu.add(txt(r.nr)));
  // ce qui est réglé : seulement la semaine montrée (facture ou échéance) ; ce qui est dû : toujours
  const inWoche = (r) => { const d = isoTag(r.datum), f = isoTag(r.faellig), w = k.woche; return !!w && [d, f].some((x) => x && x >= w.von && x <= w.bis); };
  const nrWort = (v) => txt(v).toLowerCase().replace(/\s+/g, ""), nummern = new Set(rechnungen.map((r) => nrWort(r.nr))), B = quelle(k.q, "belege", "objekt");
  const dateien = new Map(liste(B && B.zeilen).filter((z) => z && z.kategorie === "rechnung" && txt(z.schluessel)).map((z) => [nrWort(z.schluessel), z.datei === true || z.freigegeben === true]));
  const objekte = [
    ...rechnungen.map((r) => ({ r, o: rechnungObjekt(k, r) })).filter(({ r, o }) => o.zustand !== "ok" || inWoche(r)).map(({ o }) => o),
    ...liste(E).filter((e) => txt(e.baustelle)).map((e) => ergebnisObjekt(k, e)),
    // la datei d'une Rechnung du registre est dite dans sa Rechnung ; une datei sans ligne au registre attend dans le Posteingang
    ...belegObjekte(k, { neu: "offen", pruefung: "offen", fertig: "offen" }, { nimm: (z) => !R || !nummern.has(nrWort(z.schluessel)), mit: (z) => (R ? { ...z, luecke: "Steht nicht im Rechnungsausgang" } : z) }),
  ].filter(Boolean).map((o) => (o.id.startsWith("rechnung:") && dateien.has(nrWort(o.id.slice(9))) ? { ...o, bedingungen: [...o.bedingungen, bedingung("datei", "Rechnungsdatei erhalten", dateien.get(nrWort(o.id.slice(9))))] } : o));
  return modellBauen(k, { frage: "Welches Geld fehlt noch, und wo verlieren wir?", stufen: STUFEN, ausgang: AUSGANG, orte: INHALT_ORT, objekte });
}
