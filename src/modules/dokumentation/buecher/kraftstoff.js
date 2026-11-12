// ============================================================
//  LE TANKBUCH — la chaîne d'un Vorgang Kraftstoff (12.09.2026). Pur.
//
//  ORDRE DE LE PROPRIÉTAIRE (Wortlaut 195) : « pour le Kraftstoff c'est la
//  documentation des carburants qui ont été traités ». Concept §4.2 : l'objet
//  est le VORGANG, groupé par Mitarbeiter, lisible par véhicule et par
//  chantier ; il se raconte sur UNE ligne, de bout en bout : Anfrage ·
//  Entscheidung · Auszahlung · Beleg · Prüfung · Differenz · Folge.
//
//  RIEN NE SE RECALCULE : les enregistrements sont ceux de
//  `kraftstoff/repository.js` (anfragen, transaktionen, belege, lohnabzuege,
//  belegverluste, rueckzahlungen), recollés par `anfrageId` et
//  `transaktionId` ; la différence est `belegDifferenz` de kraftstoff/logic.js.
// ============================================================
import { belegDifferenz, istGenehmigt, belegBasis } from "../../kraftstoff/logic.js";
import {
  neuesBuch, objekt, tabelle, postenTabelle, auffaelligkeit, tageZwischen,
  stichtagVon, fokusPasst, tagVon, tagLabel, imZeitraum, euro, clean, rund2, summe,
  korrekturenAus, anlage, anlagenSammeln, monatLabelDe, nachMonat, personName, schwelle,
 tagen, dez } from "./_gemeinsam.js";

export const KS_DOMAENEN = ["kraftstoff"];

const datumVonX = (x, ...felder) => { for (const f of felder) { const t = tagVon(x && x[f]); if (t) return t; } return ""; };

/** Le mot de l'Entscheidung, d'après le statut de l'Anfrage. */
function entscheidungText(a) {
  const st = clean(a.status);
  const wer = a.bearbeiter ? ` (${a.bearbeiter})` : "";
  if (st === "eingereicht") return "offen";
  if (st === "abgelehnt") return `abgelehnt${wer}${a.bearbeitungNotiz || a.ablehnungGrund ? " — " + clean(a.bearbeitungNotiz || a.ablehnungGrund) : ""}`;
  if (st === "storniert") return `storniert${a.stornoGrund ? " — " + clean(a.stornoGrund) : ""}`;
  if (istGenehmigt(st)) return `angenommen${wer}${a.bearbeitungNotiz ? " — " + clean(a.bearbeitungNotiz) : ""}`;
  return st || "—";
}

/** Recolle chaque Anfrage avec ses étapes. */
export function vorgaengeAus(fuelreq = {}, { tbZuordnung = {}, fahrzeuge = [] } = {}) {
  const S = fuelreq || {};
  // 16.10.2026 · BUGS-947 S112-5 — UNE SECONDE TRANSACTION DISPARAISSAIT
  // SANS UN MOT. Cette Map s'écrivait `new Map(transaktionen.map(t =>
  // [t.anfrageId, t]))` : à clef égale, la DERNIÈRE écrase les précédentes.
  // Le modèle du module a l'air de 1:1 (une Anfrage, un versement), et c'est
  // pourquoi personne ne l'avait vu ; mais rien dans le dépôt ne l'INTERDIT,
  // et un second versement sur la même Anfrage sortait alors du livre : son
  // montant manquait au total « Ausgezahlt », et son Beleg n'était jamais
  // réclamé.
  //
  // ON NE CHANGE PAS LE MODÈLE ICI. Faire du Vorgang un 1:n ferait éclater
  // tous les montants, toutes les colonnes et tous les bancs de ce livre, et
  // ce n'est pas à un livre de décider que le module est 1:n. On garde donc
  // EXACTEMENT le choix d'avant — la dernière transaction est celle du
  // Vorgang — et le livre NOMME ce qu'il laisse de côté (K0) : les autres
  // voyagent dans `txWeitere`, et une Auffälligkeit les réclame.
  const txAlle = new Map();
  for (const t of S.transaktionen || []) {
    if (!t) continue;
    if (!txAlle.has(t.anfrageId)) txAlle.set(t.anfrageId, []);
    txAlle.get(t.anfrageId).push(t);
  }
  const txVon = new Map([...txAlle].map(([k, l]) => [k, l[l.length - 1]]));
  const belegeVonTx = new Map();
  for (const b of S.belege || []) {
    if (!b || !b.transaktionId) continue;
    if (!belegeVonTx.has(b.transaktionId)) belegeVonTx.set(b.transaktionId, []);
    belegeVonTx.get(b.transaktionId).push(b);
  }
  const verlustVonTx = new Map((S.belegverluste || []).map((v) => [v.transaktionId, v]));
  const kfzVon = new Map((fahrzeuge || []).map((f) => [f.id, f]));
  const out = [];
  for (const a of S.anfragen || []) {
    if (!a) continue;
    const tx = txVon.get(a.id) || null;
    const belege = tx ? (belegeVonTx.get(tx.id) || []).filter((b) => !b.geloescht) : [];
    const beleg = belege[0] || null;
    const verlust = tx ? verlustVonTx.get(tx.id) || null : null;
    // 16.10.2026 · BUGS-947 S112-6 — `null === null` RATTACHAIT LE MEME
    // LOHNABZUG A TOUT LE MONDE. Les tests s'ecrivaient
    // `l.belegId === (beleg && beleg.id)` : quand il n'y a PAS de Beleg, le
    // cote droit vaut `null`, et un enregistrement stocke avec `belegId: null`
    // satisfaisait l'egalite. Le meme Lohnabzug — ou la meme Rueckzahlung —
    // se retrouvait alors accroche a CHAQUE Vorgang sans Beleg, et de meme
    // pour `transaktionId: null` sur chaque Vorgang sans transaction. Le livre
    // montrait une retenue sur salaire la ou il n'y en avait aucune.
    // Chaque branche exige donc que les DEUX cotes existent ; `anfrageId`, lui,
    // compare deux valeurs toujours presentes.
    const lohnabzug = (S.lohnabzuege || []).find((l) => l && (
      (beleg && l.belegId === beleg.id)
      || (tx && l.transaktionId === tx.id)
      || l.anfrageId === a.id)) || null;
    const rueck = (S.rueckzahlungen || []).find((r) => r && (
      (tx && r.transaktionId === tx.id)
      || r.anfrageId === a.id
      || (beleg && r.belegId === beleg.id))) || null;
    const kfz = kfzVon.get(a.fahrzeugId) || null;
    const anfrageDatum = datumVonX(a, "ts", "createdAt");
    const entscheidungDatum = datumVonX(a, "entschiedenAm", "bearbeitetAm", "angenommenAm", "abgelehntAm") || (tx ? datumVonX(tx, "gesendetAm", "ts", "createdAt") : "");
    const gesendetAm = tx ? datumVonX(tx, "gesendetAm", "ts", "createdAt") : "";
    const belegDatum = beleg ? datumVonX(beleg, "ts", "createdAt", "eingereichtAm") : "";
    const geprueftAm = beleg ? datumVonX(beleg, "geprueftAm") : "";
    const zu = beleg ? (tbZuordnung || {})[beleg.id] : null;
    const betragGesendet = tx ? rund2(tx.betrag) : null;
    const belegBetrag = beleg && beleg.belegBetrag != null ? rund2(beleg.belegBetrag) : null;
    const differenz = beleg && belegBetrag != null && betragGesendet != null ? rund2(belegDifferenz(belegBetrag, beleg.betragAusgezahlt != null ? belegBasis(beleg) : betragGesendet)) : null;
    // S112-5 : les versements que ce Vorgang ne porte PAS, nommés.
    const txWeitere = (txAlle.get(a.id) || []).filter((t) => !tx || t !== tx);
    out.push({
      id: a.id, anfrage: a, tx, txWeitere, beleg, belege, verlust, lohnabzug, rueck,
      anfrageDatum, entscheidungDatum, gesendetAm, belegDatum, geprueftAm,
      maName: personName(a) || clean(a.maId), maId: a.maId || null,
      kennzeichen: clean(a.kennzeichen || (a.fahrzeug && a.fahrzeug.kennzeichen) || (kfz && kfz.kennzeichen)),
      baustelle: clean((a.schichtInfo && a.schichtInfo.baustelle) || (zu && zu.baustelle) || a.zielAdresse || (a.besonderheit ? "Besondere Fahrt" : "")),
      betragBeantragt: a.betrag != null ? rund2(a.betrag) : a.betragVorschlag != null ? rund2(a.betragVorschlag) : null,
      betragFreigegeben: a.betragFreigegeben != null ? rund2(a.betragFreigegeben) : null,
      betragGesendet, belegBetrag, differenz,
      liter: beleg && beleg.liter != null ? Number(beleg.liter) : a.liter != null ? Number(a.liter) : null,
      kmStand: beleg && beleg.kmStand != null ? Number(beleg.kmStand) : null,
      tankstelle: clean(beleg && beleg.tankstelle),
      status: clean(a.status),
      tageBisBeleg: gesendetAm && belegDatum ? tageZwischen(gesendetAm, belegDatum) : null,
      daten: [anfrageDatum, entscheidungDatum, gesendetAm, belegDatum, geprueftAm,
        lohnabzug ? datumVonX(lohnabzug, "vorgeschlagenAm", "createdAt", "ts") : "", rueck ? datumVonX(rueck, "ts", "createdAt") : "",
        verlust ? datumVonX(verlust, "ts", "createdAt") : ""].filter(Boolean),
    });
  }
  return out;
}

const pruefungText = (v) => !v.beleg ? (v.verlust ? `Belegverlust: ${clean(v.verlust.grund) || "—"}` : v.tx ? "Beleg fehlt" : "")
  : v.beleg.status === "geprueft" ? `geprüft${v.beleg.geprueftVon ? " von " + v.beleg.geprueftVon : ""}${v.geprueftAm ? " am " + tagLabel(v.geprueftAm) : ""}`
    : "eingereicht, Prüfung offen";
const folgeText = (v) => {
  const t = [];
  if (v.lohnabzug) t.push(`Lohnabzug ${v.lohnabzug.monat || ""}: ${euro(v.lohnabzug.betrag)} (${v.lohnabzug.status || "—"})`);
  if (v.rueck) t.push(`Rückzahlung ${euro(v.rueck.betrag)} (${v.rueck.status || "—"})`);
  if (v.beleg && v.beleg.ocrNichtGelesen && v.beleg.ocrNichtGelesen.length) t.push("OCR nicht gelesen");
  return t.join(" · ");
};

/**
 *  @param welt      { fuelreq, tbZuordnung, fahrzeuge, verlauf }
 *  @param optionen  { spanne, schwellen, fokus, jetzt, aktionName }
 */
export function tankbuch(welt, { spanne, schwellen = {}, fokus = "", jetzt = new Date(), aktionName = (c) => c } = {}) {
  const buch = neuesBuch({ abteilungId: "kraftstoff", spanne });
  const stichtag = stichtagVon(spanne, jetzt);
  const S = welt.fuelreq || {};
  const alle = vorgaengeAus(S, { tbZuordnung: welt.tbZuordnung || {}, fahrzeuge: welt.fahrzeuge || [] });
  const imZ = alle.filter((v) => v.daten.some((d) => imZeitraum(d, spanne)));
  const vorgaenge = imZ.filter((v) => fokusPasst(fokus, v.maName, v.kennzeichen, v.baustelle));
  const tankTage = schwelle(schwellen.tankbelegTage, 14);
  const anfrageTage = schwelle(schwellen.anfrageTage, 5);
  const diffEuro = schwelle(schwellen.differenzEuro, 20);

  const spalten = [["Anfrage am", "anfrageDatum", "datum"], ["Fahrzeug", "kennzeichen"], ["Baustelle / Fahrt", "baustelle"],
    ["Beantragt", "betragBeantragt", "euro"], ["Entscheidung", "_entscheidung"], ["Freigegeben", "betragFreigegeben", "euro"],
    ["Ausgezahlt am", "gesendetAm", "datum"], ["Ausgezahlt", "betragGesendet", "euro"], ["Beleg am", "belegDatum", "datum"],
    ["Tankstelle", "tankstelle"], ["Beleg", "belegBetrag", "euro"], ["Liter", "liter", "zahl"], ["km-Stand", "kmStand", "zahl"],
    ["Differenz", "differenz", "euro"], ["Prüfung", "_pruefung"], ["Folge", "_folge"], ["Tage bis Beleg", "tageBisBeleg", "zahl"]];
  const zeile = (v) => ({ ...v, _entscheidung: entscheidungText(v.anfrage), _pruefung: pruefungText(v), _folge: folgeText(v) });

  // ---- par Mitarbeiter ----
  const jeMa = new Map();
  for (const v of vorgaenge) { const k = v.maName || "—"; if (!jeMa.has(k)) jeMa.set(k, []); jeMa.get(k).push(v); }
  const objekte = [];
  for (const [name, l] of [...jeMa.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const sortiert = l.slice().sort((a, b) => a.anfrageDatum.localeCompare(b.anfrageDatum));
    const bloecke = [];
    if (spanne.art === "jahr") {
      const monate = nachMonat(sortiert, (v) => v.anfrageDatum || v.daten[0]).map(([mo, x]) => ({
        monat: monatLabelDe(mo), n: x.length, beantragt: summe(x, (v) => v.betragBeantragt), freigegeben: summe(x, (v) => v.betragFreigegeben),
        ausgezahlt: summe(x, (v) => v.betragGesendet), belege: summe(x, (v) => v.belegBetrag), differenz: summe(x, (v) => v.differenz),
        offen: x.filter((v) => v.tx && !v.beleg && !v.verlust).length }));
      bloecke.push(tabelle(buch, { titel: "Monat für Monat", spalten: [["Monat", "monat"], ["Vorgänge", "n", "zahl"], ["Beantragt", "beantragt", "euro"], ["Freigegeben", "freigegeben", "euro"],
        ["Ausgezahlt", "ausgezahlt", "euro"], ["Belege", "belege", "euro"], ["Differenz", "differenz", "euro"], ["Belege offen", "offen", "zahl"]], objekte: monate }));
    } else {
      bloecke.push(tabelle(buch, { titel: "", spalten, objekte: sortiert.map(zeile),
        summe: ["Summe", "", "", euro(summe(sortiert, (v) => v.betragBeantragt)), "", euro(summe(sortiert, (v) => v.betragFreigegeben)), "",
          euro(summe(sortiert, (v) => v.betragGesendet)), "", "", euro(summe(sortiert, (v) => v.belegBetrag)),
          dez(rund2(summe(sortiert, (v) => v.liter))), "", euro(summe(sortiert, (v) => v.differenz)), "", "", ""] }));
    }
    const saldo = (S.bewegungen || []).filter((b) => b && ((l[0] && l[0].maId != null && b.maId === l[0].maId) || personName(b) === name));   // mod-dokumentation 6 (11.11.2026) : `null === null` n'est pas « le même homme » (forme S112-6)
    bloecke.push(postenTabelle("Zusammenfassung " + name, [
      ["Vorgänge im Zeitraum", l.length], ["Beantragt", euro(summe(l, (v) => v.betragBeantragt))], ["Freigegeben", euro(summe(l, (v) => v.betragFreigegeben))],
      ["Ausgezahlt", euro(summe(l, (v) => v.betragGesendet))], ["Belege", euro(summe(l, (v) => v.belegBetrag))], ["Differenz", euro(summe(l, (v) => v.differenz))],
      ["Belege offen", l.filter((v) => v.tx && !v.beleg && !v.verlust).length], ["Abgelehnt", l.filter((v) => v.status === "abgelehnt").length],
      ["Lohnabzüge", l.filter((v) => v.lohnabzug).length], ["Kontostand (Bewegungen gesamt)", saldo.length ? euro(summe(saldo, (b) => b.betrag)) : "—"],
    ]));
    objekte.push(objekt({ art: "mitarbeiter", id: name, titel: name, untertitel: `${l.length} Vorgang/Vorgänge · beantragt ${euro(summe(l, (v) => v.betragBeantragt))} · freigegeben ${euro(summe(l, (v) => v.betragFreigegeben))} · Belege ${euro(summe(l, (v) => v.belegBetrag))}`, bloecke }));
  }

  // ---- lisible aussi par véhicule et par chantier ----
  const gruppe = (feld, titel, art) => {
    const je = new Map();
    for (const v of vorgaenge) { const k = v[feld] || "—"; if (!je.has(k)) je.set(k, []); je.get(k).push(v); }
    if (!je.size) return null;
    const zeilen = [...je.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, l]) => ({ k, n: l.length,
      freigegeben: summe(l, (v) => v.betragFreigegeben), belege: summe(l, (v) => v.belegBetrag), liter: rund2(summe(l, (v) => v.liter)), differenz: summe(l, (v) => v.differenz),
      mitarbeiter: [...new Set(l.map((v) => v.maName))].join(", ") }));
    return objekt({ art, id: art, titel, bloecke: [tabelle(buch, { titel: "", spalten: [[titel === "Nach Fahrzeug" ? "Fahrzeug" : "Baustelle / Fahrt", "k"], ["Vorgänge", "n", "zahl"],
      ["Freigegeben", "freigegeben", "euro"], ["Belege", "belege", "euro"], ["Liter", "liter", "zahl"], ["Differenz", "differenz", "euro"], ["Mitarbeiter", "mitarbeiter"]], objekte: zeilen })] });
  };
  const nachFz = gruppe("kennzeichen", "Nach Fahrzeug", "fahrzeuge");
  const nachBs = gruppe("baustelle", "Nach Baustelle", "baustellen");
  if (nachFz) objekte.push(nachFz);
  if (nachBs) objekte.push(nachBs);

  // ---- les Tankbelege directs (sans Anfrage) et la corbeille ----
  const direkt = (S.belege || []).filter((b) => b && !b.transaktionId && !b.geloescht && imZeitraum(datumVonX(b, "ts", "createdAt", "von"), spanne) && fokusPasst(fokus, b.note, b.tankstelle));
  if (direkt.length)
    objekte.push(objekt({ art: "direkt", id: "direkt", titel: "Direkte Tankbelege (ohne Anfrage)", bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "_datum", "datum"], ["Tankstelle", "tankstelle"], ["Betrag", "belegBetrag", "euro"], ["Zeitraum", "_zeitraum"], ["Bemerkung", "note"], ["Erfasst von", "akteur"]],
      objekte: direkt.map((b) => ({ ...b, _datum: datumVonX(b, "ts", "createdAt", "von"), _zeitraum: b.von || b.bis ? `${tagLabel(tagVon(b.von)) || "—"} – ${tagLabel(tagVon(b.bis)) || "—"}` : "" })) })] }));
  const papierkorb = (S.belege || []).filter((b) => b && b.geloescht && imZeitraum(datumVonX(b, "geloeschtAm", "ts", "createdAt"), spanne));
  if (papierkorb.length)
    objekte.push(objekt({ art: "papierkorb", id: "papierkorb", titel: "Papierkorb der Tankbelege", untertitel: "Zurückgezogene Belege zählen in keiner Summe.",
      bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "_datum", "datum"], ["Betrag", "belegBetrag", "euro"], ["Grund", "geloeschtGrund"], ["Von", "geloeschtVon"]], objekte: papierkorb.map((b) => ({ ...b, _datum: datumVonX(b, "geloeschtAm", "ts", "createdAt") })) })] }));

  buch.objekte = objekte;
  buch.leer = vorgaenge.length === 0 && !direkt.length;

  // ---- Auf einen Blick ----
  const offeneBelege = vorgaenge.filter((v) => v.tx && !v.beleg && !v.verlust);
  buch.kennzahlen = [
    { label: "Vorgänge", wert: vorgaenge.length },
    { label: "Beantragt", wert: euro(summe(vorgaenge, (v) => v.betragBeantragt)) },
    { label: "Freigegeben", wert: euro(summe(vorgaenge, (v) => v.betragFreigegeben)) },
    { label: "Ausgezahlt", wert: euro(summe(vorgaenge, (v) => v.betragGesendet)) },
    { label: "Belege", wert: euro(summe(vorgaenge, (v) => v.belegBetrag)), sub: `${vorgaenge.filter((v) => v.beleg).length} Beleg(e)` },
    { label: "Differenz", wert: euro(summe(vorgaenge, (v) => v.differenz)) },
    { label: "Belege offen", wert: offeneBelege.length },
    { label: "Abgelehnt", wert: vorgaenge.filter((v) => v.status === "abgelehnt").length },
    { label: "Lohnabzüge", wert: vorgaenge.filter((v) => v.lohnabzug).length, sub: euro(summe(vorgaenge.filter((v) => v.lohnabzug), (v) => v.lohnabzug.betrag)) },
  ];

  // ---- Eröffnung / Schluss : ce qui était déjà ouvert avant, ce qui l'est à la fin ----
  const imFokus = alle.filter((v) => fokusPasst(fokus, v.maName, v.kennzeichen, v.baustelle)), fId = { a: new Set(imFokus.map((v) => v.id)), t: new Set(imFokus.map((v) => v.tx && v.tx.id).filter(Boolean)), b: new Set(imFokus.flatMap((v) => (v.belege || []).map((x) => x.id))) }, zumFokus = (r) => !clean(fokus) || fId.a.has(r.anfrageId) || fId.t.has(r.transaktionId) || fId.b.has(r.belegId) || (!r.anfrageId && !r.transaktionId && !r.belegId && fokusPasst(fokus, r.maName));   /* rev-dokumentation 13 : un Lohnabzug ne porte que maId/maName — il se rattache par la personne */ const offenAm = (tag) => imFokus.filter((v) => v.tx && v.gesendetAm && v.gesendetAm <= tag && !(v.beleg && v.belegDatum && v.belegDatum <= tag) && !v.verlust);
  const rueckOffen = (S.rueckzahlungen || []).filter((r) => r && zumFokus(r) && r.status !== "erledigt" && r.status !== "bezahlt");   // mod-dokumentation 5 (11.11.2026) : l'ouverture porte le MÊME Fokus que le livre (Vorgänge, Rückzahlungen, Lohnabzüge)
  buch.eroeffnung = [
    { posten: "Auszahlungen ohne Beleg", anfang: offenAm(tagVon(spanne.von)).filter((v) => v.gesendetAm < spanne.von).length, ende: offenAm(spanne.bis).length },
    { posten: "Rückzahlungen offen", anfang: rueckOffen.filter((r) => datumVonX(r, "ts", "createdAt") < spanne.von).length, ende: rueckOffen.filter((r) => datumVonX(r, "ts", "createdAt") <= spanne.bis).length },
    { posten: "Lohnabzüge vorgeschlagen", anfang: (S.lohnabzuege || []).filter((l) => l && zumFokus(l) && l.status === "vorgeschlagen" && datumVonX(l, "vorgeschlagenAm", "createdAt") < spanne.von).length,
      ende: (S.lohnabzuege || []).filter((l) => l && zumFokus(l) && l.status === "vorgeschlagen" && datumVonX(l, "vorgeschlagenAm", "createdAt") <= spanne.bis).length },
  ];

  // ---- Auffälligkeiten (règles nommées, seuils de la Geschäftsführung) ----
  const auff = [];
  const offen = [];
  for (const v of vorgaenge) {
    const obj = `${v.maName} · ${tagLabel(v.anfrageDatum) || "—"}${v.kennzeichen ? " · " + v.kennzeichen : ""}`;
    if (v.tx && !v.beleg && !v.verlust) {
      const t = tageZwischen(v.gesendetAm, stichtag);
      if (t != null && t > tankTage) auff.push(auffaelligkeit({ regel: "Tankbeleg fehlt", objekt: obj, tag: v.gesendetAm, seit: v.gesendetAm, text: `${euro(v.betragGesendet)} ausgezahlt, kein Beleg nach ${tagen(t)} (Schwelle ${tankTage}).` }));
      offen.push({ was: "Tankbeleg fehlt", objekt: obj, seit: v.gesendetAm, wer: v.maName });
    }
    if (v.differenz != null && Math.abs(v.differenz) > diffEuro)
      auff.push(auffaelligkeit({ regel: "Beleg-Differenz über Schwelle", objekt: obj, tag: v.belegDatum, seit: v.belegDatum, text: `Beleg ${euro(v.belegBetrag)} gegen ${euro(v.betragGesendet)} ausgezahlt: Differenz ${euro(v.differenz)} (Schwelle ${euro(diffEuro)}).` }));
    if (v.beleg && Array.isArray(v.beleg.ocrNichtGelesen) && v.beleg.ocrNichtGelesen.length)
      auff.push(auffaelligkeit({ regel: "OCR nicht gelesen", objekt: obj, tag: v.belegDatum, seit: v.belegDatum, text: `${v.beleg.ocrNichtGelesen.length} Ticket(s) ohne lesbaren Betrag: der Betrag stammt aus der Eingabe des Mitarbeiters.` }));
    if (v.status === "eingereicht") {
      const t = tageZwischen(v.anfrageDatum, stichtag);
      if (t != null && t > anfrageTage) auff.push(auffaelligkeit({ regel: "Anfrage ohne Entscheidung", objekt: obj, tag: v.anfrageDatum, seit: v.anfrageDatum, text: `Seit ${tagen(t)} ohne Entscheidung (Schwelle ${anfrageTage}).` }));
      offen.push({ was: "Anfrage ohne Entscheidung", objekt: obj, seit: v.anfrageDatum, wer: "Kraftstoff" });
    }
    // S112-5 : plusieurs versements sur une même Anfrage — le livre n'en
    // porte qu'un, et il le DIT au lieu de perdre les autres en silence.
    if (v.txWeitere && v.txWeitere.length) {
      auff.push(auffaelligkeit({ regel: "Mehrere Auszahlungen zu einer Anfrage", objekt: obj,
        tag: v.gesendetAm, seit: v.gesendetAm,
        text: `${v.txWeitere.length + 1} Auszahlungen zu dieser Anfrage; das Buch zeigt die letzte (${euro(v.betragGesendet)}). Weitere: ${v.txWeitere.map((t) => euro(t.betrag)).join(", ")}.` }));
    }
    if (v.lohnabzug && v.lohnabzug.status === "vorgeschlagen") {
      auff.push(auffaelligkeit({ regel: "Lohnabzug ohne Antwort", objekt: obj, tag: datumVonX(v.lohnabzug, "vorgeschlagenAm", "createdAt"), seit: datumVonX(v.lohnabzug, "vorgeschlagenAm", "createdAt"), text: `Lohnabzug ${euro(v.lohnabzug.betrag)} vorgeschlagen, von der Lohnbuchhaltung noch nicht bestätigt.` }));
      offen.push({ was: "Lohnabzug vorgeschlagen", objekt: obj, seit: datumVonX(v.lohnabzug, "vorgeschlagenAm", "createdAt"), wer: "Lohnbuchhaltung" });
    }
    if (v.rueck && v.rueck.status !== "erledigt" && v.rueck.status !== "bezahlt")
      offen.push({ was: `Rückzahlung offen (${euro(v.rueck.betrag)})`, objekt: obj, seit: datumVonX(v.rueck, "ts", "createdAt"), wer: v.maName });
    if (v.beleg && v.beleg.status !== "geprueft")
      offen.push({ was: "Beleg eingereicht, Prüfung offen", objekt: obj, seit: v.belegDatum, wer: "Kraftstoff" });
  }
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: KS_DOMAENEN, aktionName });
  buch.anlagen = anlagenSammeln(vorgaenge.flatMap((v) => (v.belege || []).flatMap((b) =>
    (Array.isArray(b.dateien) && b.dateien.length ? b.dateien : [b.dateiId]).filter(Boolean)
      .map((id) => anlage({ name: `Tankbeleg ${v.maName} ${tagLabel(v.belegDatum)}`, art: "Tankbeleg", datum: v.belegDatum, wer: v.maName, dateiId: id, objekt: v.maName })))));
  return { buch, maskieren: [], vorgaenge };
}
