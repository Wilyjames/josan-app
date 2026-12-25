// C2-PS-INNEN-W3 · 22.12.2026 — FINANZEN : « Welches Geld fehlt noch, und wo verlieren wir? » (CONTRAT-INNEN-1222). PUR.
// Placement : le chemin du geld — d'abord les Baustellen qui perdent, puis de la prestation non facturée à l'argent reçu.
// Les montants sont ceux du Rechnungsausgang et de l'écran « Kosten & Erlöse » ; ce que l'écran ne sait pas calculer reste « unbekannt ».
// La paie n'est jamais nommée : un coût qui manque s'appelle « Kosten noch nicht alle erfasst » : la phrase dit la suite (le résultat peut encore baisser), jamais la nature du coût.
import { betragFuer } from "../../../../host/wirtschaftGeld1222.js";
import { txt, liste, isoTag, deDatum, euro, tageBis, tageWort, kontext, objekt, bedingung, modellBauen, quelle } from "./_w3.js";
import { belegObjekte } from "./_belege.js";
import { zahlungenAusRegister } from "../../../../../v2/ansicht/rechnungen/rechnungenEcht.js";

/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "vertrag", name: "Vertrag und Verbrauch", raum: { name: "Vertragsraum", moebel: "besprechung" } },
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
export const INHALT_ORT = Object.freeze([[/nachtrag|projekt|leistungsverz/i, "vertrag"], [/zahlungseingang/i, "offen"], [/[üu]berf[äa]llig|mahn/i, "ueberfaellig"], [/bezahlt/i, "bezahlt"], [/storn|gutschrift/i, "abgeschlossen"], [/erl[öo]s|statistik|zeitraum|defizit/i, "defizit"], [/./, "ohne_rechnung"]]);

const KOSTEN_FEHLEN = "Noch nicht alle Kosten erfasst, das Ergebnis kann noch schlechter werden";
const istStorno = (r) => /^storn/i.test(txt(r.status));
const istGutschrift = (r) => /gutschr|avoir|gut\.?\s|storno-?gut/i.test(txt(r.status)) || Number(r.netto) < 0 || Number(r.eingNetto) < 0 || Number(r.brutto) < 0;

/** Was am Zahlungseingang einer Rechnung nicht stimmt, aus dem Rechnungsausgang (die Regel steht in v2/ansicht/rechnungen/rechnungenEcht.js, bis heute ohne Bildschirm ; JUMEAU-3, 25.12.2026).
 *  Eine Nummer kann auf zwei Blättern der Liste stehen : gesagt wird, was dasteht, nicht, dass der Kunde zweimal gezahlt hat. → Map Nummer → Satz */
const nrGross = (v) => txt(v).replace(/\s+/g, " ").toUpperCase();
export function zahlungHinweise(R) {
  const zeilen = liste(R && R.rows).filter((r) => r && txt(r.nr)), aus = new Map(), Z = zahlungenAusRegister({ rows: zeilen.filter((r) => !istGutschrift(r)) }); if (!Z.gelesen) return aus;
  for (const h of Z.hinweise) { const da = zeilen.filter((r) => nrGross(r.nr) === h.rechnungId), r = da.find((x) => Number(x.eingB) > 0) || da[0], blatt = [...new Set(da.map((x) => txt(x.blatt)).filter(Boolean))], satz = h.code === "ZAHLUNG_DOPPELT_EINGEGANGEN" ? `Steht ${da.length === 2 ? "zweimal" : `${da.length}-mal`} als bezahlt im Rechnungsausgang${blatt.length > 1 ? ` (Blatt ${blatt.join(" und ")})` : ""}`
    : h.code === "STORNIERT_UND_BEZAHLT" ? `Storniert, aber ${euro(r.eingB)} eingegangen` : Number(r.brutto) > 0 ? `${euro(r.eingB)} eingegangen, berechnet waren ${euro(r.brutto)}` : ""; if (satz && !(aus.get(h.rechnungId) || []).includes(satz)) aus.set(h.rechnungId, [...(aus.get(h.rechnungId) || []), satz]); }
  return aus;
}

export function rechnungObjekt(k, r, unstimmig = null) {
  const nr = txt(r.nr), rest = r.offen == null || txt(r.offen) === "" ? NaN : Number(r.offen), faellig = isoTag(r.faellig) || null;
  const zu = istStorno(r) || istGutschrift(r), unklar = !zu && !Number.isFinite(rest), bezahlt = !zu && rest <= 0.005;
  const spaet = !zu && !unklar && !bezahlt && faellig && k.tag && faellig < k.tag ? -tageBis(k.tag, faellig) : 0;
  const stufe = zu ? "abgeschlossen" : bezahlt ? "bezahlt" : spaet ? "ueberfaellig" : "offen";
  const zeitraum = txt(r.zeitraumText) || [deDatum(r.von), deDatum(r.bis)].filter(Boolean).join(" bis ");
  const auf = euro(r.offen), teil = Number(r.eingB) > 0 && !bezahlt;
  return objekt({
    id: `rechnung:${nr}`, art: "rechnung", name: [`Rechnung ${nr}`, txt(r.baustelle) || txt(r.kunde)].filter(Boolean).join(" – "), stufe,
    zustand: unstimmig ? "offen" : zu || bezahlt ? "ok" : unklar ? "ohne" : spaet ? "blockiert" : "offen",
    grund: unstimmig ? [...unstimmig, "Zahlung prüfen"] : istStorno(r) ? (txt(r.ersatzNr) ? `Storniert, ersetzt durch ${txt(r.ersatzNr)}` : "Storniert") : istGutschrift(r) ? "Gutschrift" : bezahlt ? "Zahlung vollständig eingegangen"
      : unklar ? "Offener Betrag im Rechnungsausgang nicht eingetragen" : spaet ? `${auf} offen, ${tageWort(spaet)} überfällig` : [`${auf} offen`, teil && "teilweise bezahlt", !faellig && "keine Fälligkeit eingetragen"],
    verantwortlich: unstimmig ? "Verwaltung" : zu || bezahlt ? null : txt(r.kunde) || "Kunde", frist: zu || bezahlt ? null : faellig,
    links: [txt(r.baustelle) && k.bau(r.baustelle)],
    bedingungen: zu ? [] : [bedingung("gestellt", "Rechnung gestellt", !!isoTag(r.datum)), bedingung("leistung", "Leistungszeitraum eingetragen", !!zeitraum),
      bedingung("faellig", "Fälligkeit eingetragen", !!faellig), bedingung("zahlung", "Zahlung vollständig", unklar ? null : bezahlt ? true : spaet ? "blockiert" : false)],
    fuenf: { geplant: [euro(r.brutto) && `${euro(r.brutto)} brutto`, zeitraum && `Leistung ${zeitraum}`], getan: deDatum(r.datum) ? `Gestellt am ${deDatum(r.datum)}` : null,
      beweise: euro(r.eingB) ? `Eingegangen: ${euro(r.eingB)}` : null },
    gesten: (zu || bezahlt) && !unstimmig ? [] : [k.geste("oeffnen", "Rechnung im Rechnungsausgang öffnen", "finanzen")],
  });
}

/** Une Baustelle au résultat lu (l'écran « Rentabilität », sa période : l'année en cours ; un projet, lui, compte toutes ses années : la période est écrite à côté de chaque montant). Null si elle n'a ni défaut ni facture manquante. */
export function ergebnisObjekt(k, e, { stufe = null, alle = false } = {}) {
  // l'écran « Rentabilität » : « ohne erfassten Erlös — kein Defizit, sondern eine fehlende Rechnung »
  const minus = !e.erloesFehlt && (e.urteil === "defizit" || e.urteil === "defizit_vermutet");
  const s = stufe || (minus ? "defizit" : e.erloesFehlt ? "ohne_rechnung" : null);
  if (!s && !alle) return null;
  const bid = k.bau(e.baustelle), zeitraum = txt(e.zeitraum), jahr = zeitraum.replace(/^Jahr /, "");
  // un coût en attente AVEC une proposition est déjà compté (statistik/logic.js#effektiveZuordnung) ; seul celui dont la Baustelle manque ne l'est nulle part
  const ohneOrt = liste(quelle(k.q, "kostenOffen")).filter((x) => x.ziel === "fehlt").length;
  const nochOffen = !e.kostenFehlen && ohneOrt > 0 ? [ohneOrt === 1 ? "1 Kostenposten hat noch keine Baustelle" : `${ohneOrt} Kostenposten haben noch keine Baustelle`] : [];
  return objekt({
    id: `ergebnis:${bid ? bid.slice(10) : txt(e.baustelle)}`, art: "baustelle", name: txt(e.baustelle), stufe: s,
    zustand: minus && e.urteil === "defizit" ? "blockiert" : minus || e.erloesFehlt || e.kostenFehlen ? "offen" : e.urteil === "kein_defizit" ? "ok" : "ohne",
    grund: minus ? [`${e.urteil === "defizit" ? "Defizit bestätigt" : "Defizit vermutet"}${euro(e.gewinn) ? `: ${euro(e.gewinn)}${jahr ? ` (${jahr})` : ""}` : ""}`, e.erloesFehlt && "Rechnung fehlt noch", e.kostenFehlen && KOSTEN_FEHLEN, ...nochOffen]
      : e.erloesFehlt ? ["Leistung erbracht, noch keine Rechnung", euro(e.kosten) && `Kosten bisher ${euro(e.kosten)}`, e.kostenFehlen && KOSTEN_FEHLEN] : e.kostenFehlen ? KOSTEN_FEHLEN : e.urteil === "kein_defizit" ? "Kein Defizit" : "Ergebnis unbekannt",
    verantwortlich: e.erloesFehlt ? "Statistik und Rechnung" : minus ? "Geschäftsführung" : null, links: [bid],
    bedingungen: [bedingung("erloes", "Rechnung vorhanden", e.erloesFehlt == null ? null : !e.erloesFehlt), bedingung("kosten", "Kosten vollständig", e.kostenFehlen == null ? null : e.kostenFehlen ? false : ohneOrt ? null : true),
      bedingung("ergebnis", "Ergebnis nicht im Minus", e.erloesFehlt ? null : e.urteil === "kein_defizit" ? true : e.urteil === "defizit" ? "blockiert" : minus ? false : null)],
    fuenf: { geplant: euro(e.erloes) ? `Erlös ${euro(e.erloes)}` : null, getan: euro(e.kosten) ? `Kosten ${euro(e.kosten)}` : null, beweise: zeitraum ? `Rentabilität je Baustelle, ${zeitraum}` : "Rentabilität je Baustelle",
      fehlt: [e.erloesFehlt && "Rechnung", e.kostenFehlen && "vollständige Kosten", minus && "Entscheidung zum Defizit"].filter(Boolean) },
    gesten: [e.erloesFehlt && k.geste("rechnung", "Leistung abrechnen", "ln", { bereich: "ln" }), minus && k.geste("defizit", "Defizit ansehen und entscheiden", "defizit"), (minus || e.kostenFehlen) && k.geste("ergebnis", "Kosten der Baustelle öffnen", "rentab")],
  });
}

/** Les montants du jumeau économique : la règle de l'app (betraegeFuer). Les autres profils lisent l'état, les heures et les parts. */
const prozent = (q) => (typeof q === "number" ? `${Math.round(q * 100)} %` : null);

/** M.7 — un projet : contrat contre consommé, temps contre consommé, coûts contre recettes, et ce qu'une décision change. */
export function wirtschaftObjekt(k, p) {
  const v = p.vertrag || {}, e = (x) => euro(betragFuer(x, k.profil)), minus = (p.urteil === "defizit" || p.urteil === "defizit_vermutet") && !(p.erloesFehlt && !(p.erloes > 0)), ueber = v.stufe === "ueber", nt = p.nachtragOffen;
  const n = nt ? nt.anzahl : 0, vor = v.prognoseUeber === true /* la prévision d'heures de l'écran Projekte (projektPremium.js#stundenStand) */, ohneWert = v.gesamt === 0;
  const zustand = (minus && p.urteil === "defizit") || (ueber && !n) ? "blockiert" : minus || ueber || vor || p.erloesFehlt || p.kostenFehlen || ohneWert || p.geteilt ? "offen" : p.urteil === "kein_defizit" && v.quote != null ? "ok" : "ohne";
  return objekt({
    id: `projekt:${txt(p.id)}`, art: "projekt", name: txt(p.titel) || "Projekt", stufe: minus ? "defizit" : "vertrag", zustand,
    grund: [minus && [p.urteil === "defizit" ? "Defizit bestätigt" : "Defizit vermutet", e(p.gewinn) && `${e(p.gewinn)}${p.jahr ? ` (${p.jahr})` : ""}`].filter(Boolean).join(": "), v.quote != null ? `${prozent(v.quote)} des Vertrags ${v.abgerechnet ? "abgerufen" : "verbraucht"}` : ohneWert ? "Kein Vertragswert eingetragen" : v.stufe === "ohne_preis" ? "Für die geleisteten Stunden fehlt ein Preis" : "Verbrauch nicht gelesen",
      vor && `voraussichtlich ${stundenText(v.prognose)} statt ${stundenText(v.stundenSoll)}`, ueber && (n ? "Nachtrag läuft" : "kein Nachtrag gestellt"), p.geteilt && "Baustelle gehört zu mehreren Projekten, Kosten nicht zuzuordnen", p.erloesFehlt && "Rechnung fehlt noch", p.kostenFehlen && KOSTEN_FEHLEN],
    verantwortlich: zustand === "ok" ? null : minus ? "Geschäftsführung" : "Projektleitung", frist: isoTag(p.bis) || null, stunden: typeof v.stundenIst === "number" ? v.stundenIst : null, links: liste(p.baustellen).map((b) => k.bau(b)),
    bedingungen: [bedingung("vertrag", "Vertragswert eingetragen", v.gesamt == null ? null : v.gesamt > 0), bedingung("rahmen", "Verbrauch im Vertrag", v.quote == null ? null : ueber ? (n ? false : "blockiert") : true), bedingung("tempo", "Voraussichtliche Stunden im Rahmen", v.prognose == null ? null : !(v.prognose > v.stundenSoll)),
      bedingung("stunden", "Stunden im geplanten Rahmen", v.stundenSoll > 0 && v.stundenIst != null ? v.stundenIst <= v.stundenSoll : null), bedingung("rechnung", "Rechnung vorhanden", p.gebucht ? !p.erloesFehlt : null), bedingung("kosten", "Kosten vollständig", p.gebucht ? !p.kostenFehlen && !p.geteilt : null),
      bedingung("ergebnis", "Ergebnis nicht im Minus", p.urteil === "kein_defizit" ? true : !minus ? null : p.urteil === "defizit" ? "blockiert" : false)],
    fuenf: { geplant: [e(v.lv) && `Leistungsverzeichnis ${e(v.lv)}`, v.gesamt > 0 && e(v.gesamt) && `Vertrag ${e(v.gesamt)}`, v.stundenSoll > 0 && `${stundenText(v.stundenSoll)} geplant`],
      getan: [e(v.verbraucht) && `Verbraucht ${e(v.verbraucht)}`, typeof v.stundenIst === "number" && `${stundenText(v.stundenIst)} geleistet`, e(p.kosten) && `Kosten ${e(p.kosten)}${p.jahr ? ` (${p.jahr})` : ""}`, e(p.erloes) && `Erlös ${e(p.erloes)}${p.jahr ? ` (${p.jahr})` : ""}`],
      beweise: p.gebucht ? ["Wochenplan, Rechnungen und Kosten", p.jahr].filter(Boolean).join(" ") : typeof v.stundenIst === "number" ? "Wochenplan" : null,
      fehlt: [ueber && !n && "Nachtrag", n > 0 && (e(nt.betrag) ? `Genehmigung ${n === 1 ? "des Nachtrags" : "der Nachträge"}: der Vertrag wächst dann um ${e(nt.betrag)}` : `Genehmigung ${n === 1 ? "des Nachtrags" : "der Nachträge"}`), ohneWert && "Vertragswert", p.erloesFehlt && "Rechnung", p.kostenFehlen && "vollständige Kosten"].filter(Boolean) },
    gesten: [minus && k.geste("defizit", "Defizit ansehen und entscheiden", "defizit"), ueber && !n && k.geste("nachtrag", "Nachtrag erfassen", "projekte", { bereich: "nachtrag" }), n > 0 && k.geste("entscheiden", "Nachtrag entscheiden", "projekte", { bereich: "nachtrag_entscheiden" }),
      p.erloesFehlt && k.geste("rechnung", "Leistung abrechnen", "ln", { bereich: "ln" }), zustand !== "ok" && k.geste("projekt", "Projekt öffnen", "projekte")],
  });
}
const stundenText = (n) => `${String(Math.round(n * 10) / 10).replace(".", ",")} Std.`;

/** Un projet dont la prestation n'est pas facturée attend AUSSI dans la pièce « Rechnung fehlt », sauf si sa Baustelle y est déjà. */
function rechnungFehlt(k, p) {
  const orte = liste(p.baustellen).map((b) => k.bau(b)).filter(Boolean);
  return objekt({ id: `rechnungfehlt:${txt(p.id)}`, art: "rechnung", name: `Rechnung fehlt – ${txt(p.titel) || "Projekt"}`, stufe: "ohne_rechnung", zustand: "offen", grund: ["Leistung erbracht, noch keine Rechnung", p.jahr], verantwortlich: "Statistik und Rechnung", links: [`projekt:${txt(p.id)}`, ...orte],
    bedingungen: [bedingung("erloes", "Rechnung vorhanden", false)], fuenf: { getan: p.vertrag && typeof p.vertrag.stundenIst === "number" ? `${stundenText(p.vertrag.stundenIst)} geleistet` : null, beweise: "Wochenplan und Rechnungen", fehlt: "Rechnung" },
    gesten: [k.geste("rechnung", "Leistung abrechnen", "ln", { bereich: "ln" }), k.geste("projekt", "Projekt öffnen", "projekte")] });
}

export function modell(ein = {}) {
  const k = kontext(ein), W = k.lies("wirtschaft");
  const R = k.lies("rechnreg", "objekt"), E = k.lies("ergebnisse");
  if (R && !Array.isArray(R.rows)) k.fehlt("Rechnungsausgang");
  const vu = new Set(), unstimmig = zahlungHinweise(R);
  const rechnungen = liste(R && R.rows).filter((r) => r && txt(r.nr) && !vu.has(txt(r.nr)) && vu.add(txt(r.nr)));
  // ce qui est réglé : seulement la semaine montrée (facture ou échéance) ; ce qui est dû : toujours
  const inWoche = (r) => { const d = isoTag(r.datum), f = isoTag(r.faellig), w = k.woche; return !!w && [d, f].some((x) => x && x >= w.von && x <= w.bis); };
  const nrWort = (v) => txt(v).toLowerCase().replace(/\s+/g, ""), nummern = new Set(rechnungen.map((r) => nrWort(r.nr))), B = quelle(k.q, "belege", "objekt");
  const dateien = new Map(liste(B && B.zeilen).filter((z) => z && z.kategorie === "rechnung" && txt(z.schluessel)).map((z) => [nrWort(z.schluessel), z.datei === true || z.freigegeben === true]));
  const ergebnisObjekte = liste(E).filter((e) => txt(e.baustelle)).map((e) => ergebnisObjekt(k, e)).filter(Boolean), schonDa = new Set(liste(E).filter((e) => e.erloesFehlt).map((e) => k.bau(e.baustelle)).filter(Boolean));
  const objekte = [
    ...rechnungen.map((r) => ({ r, o: rechnungObjekt(k, r, unstimmig.get(nrGross(r.nr))) })).filter(({ r, o }) => o.zustand !== "ok" || inWoche(r)).map(({ o }) => o),
    ...liste(W).filter((p) => txt(p.id)).map((p) => wirtschaftObjekt(k, p)),
    ...liste(W).filter((p) => txt(p.id) && p.erloesFehlt && !liste(p.baustellen).some((b) => schonDa.has(k.bau(b)))).map((p) => rechnungFehlt(k, p)),
    ...ergebnisObjekte,
    // la datei d'une Rechnung du registre est dite dans sa Rechnung ; une datei sans ligne au registre attend dans le Posteingang
    ...belegObjekte(k, { neu: "offen", pruefung: "offen", fertig: "offen" }, { nimm: (z) => !R || !nummern.has(nrWort(z.schluessel)), mit: (z) => (R ? { ...z, luecke: "Steht nicht im Rechnungsausgang" } : z) }),
  ].filter(Boolean).map((o) => (o.id.startsWith("rechnung:") && dateien.has(nrWort(o.id.slice(9))) ? { ...o, bedingungen: [...o.bedingungen, bedingung("datei", "Rechnungsdatei erhalten", dateien.get(nrWort(o.id.slice(9))))] } : o));
  return modellBauen(k, { frage: "Welches Geld fehlt noch, und wo verlieren wir?", stufen: STUFEN, leer: "finanzen", ausgang: AUSGANG, orte: INHALT_ORT, objekte });
}
