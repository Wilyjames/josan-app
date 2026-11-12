// ============================================================
//  LA FAHRZEUGAKTE — le parc, véhicule par véhicule (12.09.2026). Pur.
//
//  ORDRE DE LE PROPRIÉTAIRE (Wortlaut 195) : « pour le Fuhrpark etc. ». Concept §4.4 :
//  l'objet est le FAHRZEUG. Sa page commence par ses Stammdaten, puis raconte
//  la période : Zuordnungen (Soll : von/bis ; Ist : Übergabe et Abgabe
//  protokolliert, km), Ereignisse, Kfz-Kosten, Fahrzeug-Anfragen, Dokumente
//  du Fahrzeug-Postfach, Tankungen (lues chez Kraftstoff), Fahrten (lues chez
//  Fahrgemeinschaft), Termine à venir.
//
//  RIEN NE SE RECALCULE : les enregistrements sont ceux de
//  `fuhrpark/repository.js` ; l'échéance TÜV vient de `fuhrpark/logic.js#tuevInfo`.
// ============================================================
import { tuevInfo, ereignisTypLabel, kfzKostenArtLabel } from "../../fuhrpark/logic.js";
import { istGenehmigt } from "../../kraftstoff/logic.js";
import {
  neuesBuch, objekt, tabelle, postenTabelle, auffaelligkeit, tageZwischen,
  stichtagVon, fokusPasst, tagVon, tagLabel, imZeitraum, euro, clean, summe,
  korrekturenAus, anlage, anlagenSammeln, monatLabelDe, nachMonat, personName, monatVon, schwelle,
 tagen, dez } from "./_gemeinsam.js";

export const FP_DOMAENEN = ["fuhrpark"];

const dat = (x, ...felder) => { for (const f of felder) { const t = tagVon(x && x[f]); if (t) return t; } return ""; };
const ueberlappt = (von, bis, spanne) => (tagVon(von) || "0000") <= spanne.bis && (!bis || tagVon(bis) >= spanne.von);

/**
 *  @param welt      { fuhrpark: { fahrzeuge, zuordnungen, protokolle, ereignisse, kfzKosten, dokumente, fahrzeugAnfragen, einstellungen },
 *                     fuelreq, fahrten, verlauf }
 *  @param optionen  { spanne, schwellen, fokus, jetzt, aktionName }
 */
export function fahrzeugakte(welt, { spanne, schwellen = {}, fokus = "", jetzt = new Date(), aktionName = (c) => c } = {}) {
  const buch = neuesBuch({ abteilungId: "fuhrpark", spanne });
  const stichtag = stichtagVon(spanne, jetzt);
  const F = welt.fuhrpark || {};
  const fahrzeuge = (F.fahrzeuge || []).filter(Boolean);
  const zuordnungen = (F.zuordnungen || []).filter(Boolean);
  const protokolle = (F.protokolle || []).filter(Boolean);
  const ereignisse = (F.ereignisse || []).filter(Boolean);
  const kosten = (F.kfzKosten || []).filter(Boolean);
  const dokumente = (F.dokumente || []).filter(Boolean);
  const anfragen = (F.fahrzeugAnfragen || []).filter(Boolean);
  const tankungen = ((welt.fuelreq && welt.fuelreq.anfragen) || []).filter((a) => a && istGenehmigt(a.status));
  const belege = ((welt.fuelreq && welt.fuelreq.belege) || []).filter((b) => b && !b.geloescht);
  const txVon = new Map(((welt.fuelreq && welt.fuelreq.transaktionen) || []).map((t) => [t.anfrageId, t]));
  const fahrten = (welt.fahrten || []).filter(Boolean);
  const tuevTage = schwelle(schwellen.tuevTage, 30);
  // 16.10.2026 · BUGS-947 S111-7 — L'ADAC N'AVAIT PAS DE SEUIL. Son échéance
  // « fällig » se mesurait contre `tuevTage`, le seuil du TÜV : régler l'un
  // déplaçait l'autre, et le catalogue des seuils (regeln.js#SCHWELLEN) ne
  // porte pas `adacTage`. Le seuil du TÜV reste donc son REPLI nommé — un
  // seuil réglable neuf est une décision de la Geschäftsführung, pas d'un
  // livre — mais le livre lit `adacTage` dès que ce réglage existera.
  const adacTage = schwelle(schwellen.adacTage, tuevTage);
  const panneTage = schwelle(schwellen.panneTage, 3);

  const auff = [];
  const offen = [];
  const anlagen = [];
  const objekte = [];
  let kmGesamt = 0, kfzSumme = 0, ereignisSumme = 0, kraftstoffSumme = 0, ereignisseN = 0, protokolleN = 0, termineN = 0, aktiv = 0;

  for (const fz of fahrzeuge.slice().sort((a, b) => String(a.kennzeichen).localeCompare(String(b.kennzeichen)))) {
    const zu = zuordnungen.filter((z) => z.fahrzeugId === fz.id && ueberlappt(z.von, z.bis, spanne));
    if (!fokusPasst(fokus, fz.kennzeichen, fz.name, ...zu.map((z) => personName(z)))) continue;
    const pr = protokolle.filter((p) => p.fahrzeugId === fz.id && imZeitraum(dat(p, "ts", "datum", "createdAt"), spanne)).sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
    const er = ereignisse.filter((e) => e.fahrzeugId === fz.id && imZeitraum(dat(e, "datum", "ts", "createdAt"), spanne));
    const ko = kosten.filter((k) => k.fahrzeugId === fz.id && imZeitraum(dat(k, "datum", "ts", "createdAt"), spanne));
    const dok = dokumente.filter((d) => d.fahrzeugId === fz.id && imZeitraum(dat(d, "ts", "datum", "createdAt"), spanne));
    const an = anfragen.filter((a) => (a.fahrzeugId === fz.id || clean(a.kennzeichen) === clean(fz.kennzeichen)) && imZeitraum(dat(a, "createdAt", "ts"), spanne));
    const tk = tankungen.filter((a) => (a.fahrzeugId === fz.id || clean(a.kennzeichen) === clean(fz.kennzeichen)) && imZeitraum(dat(a, "ts", "createdAt"), spanne));
    const fa = fahrten.filter((f) => clean(f.kennzeichen) === clean(fz.kennzeichen) && imZeitraum(f.datum, spanne));
    const aktivitaet = zu.length + pr.length + er.length + ko.length + dok.length + an.length + tk.length + fa.length;
    if (!aktivitaet && fz.status === "stillgelegt") continue;
    aktiv += 1;
    // 16.10.2026 · BUGS-947 S112-3 — UN RELEVE REVOQUE FAUSSAIT LE KILOMETRAGE.
    // `kms` prenait TOUS les protocoles de `pr`, les `widerrufen` compris. Un
    // seul releve errone, revoque precisement PARCE QU'il etait faux, suffisait
    // a tirer `Math.max - Math.min` et donc le « Kosten je km » du vehicule.
    // Un protocole revoque n'est plus une mesure : il ne mesure plus rien.
    const prGueltig = pr.filter((p) => !p.widerrufen);
    const kms = prGueltig.map((p) => Number(p.km)).filter((k) => Number.isFinite(k));
    const km = kms.length >= 2 ? Math.max(0, Math.max(...kms) - Math.min(...kms)) : null;
    if (km != null) kmGesamt += km;
    const kfz = summe(ko, (k) => k.betrag), erK = summe(er, (e) => e.kosten);
    const tankBetrag = summe(tk, (a) => a.betragFreigegeben != null ? a.betragFreigegeben : a.betrag);
    kfzSumme += kfz; ereignisSumme += erK; kraftstoffSumme += tankBetrag; ereignisseN += er.length; protokolleN += pr.length;
    const tuev = tuevInfo(fz.tuevBis, new Date(stichtag + "T12:00:00"));
    const tuevTageBis = fz.tuevBis ? tageZwischen(stichtag, tagVon(fz.tuevBis)) : null;
    const adacTageBis = fz.adacBis ? tageZwischen(stichtag, tagVon(fz.adacBis)) : null;
    const bez = `${fz.kennzeichen || "—"}${fz.name ? " · " + fz.name : ""}`;

    const bloecke = [];
    if (spanne.art === "jahr") {
      const alleDatiert = [...pr.map((p) => ({ m: monatVon(dat(p, "ts")), art: "p", p })), ...er.map((e) => ({ m: monatVon(dat(e, "datum", "ts")), art: "e", e })),
        ...ko.map((k) => ({ m: monatVon(dat(k, "datum", "ts")), art: "k", k })), ...tk.map((a) => ({ m: monatVon(dat(a, "ts", "createdAt")), art: "t", a }))];
      const monate = nachMonat(alleDatiert, (x) => x.m + "-01").map(([mo, l]) => {
        // S112-3, meme garde dans le tableau annuel : le km du mois se mesure
        // sur les protocoles qui valent encore.
        const p = l.filter((x) => x.art === "p" && !x.p.widerrufen).map((x) => Number(x.p.km)).filter(Number.isFinite);
        return { monat: monatLabelDe(mo), km: p.length >= 2 ? Math.max(...p) - Math.min(...p) : null, protokolle: l.filter((x) => x.art === "p").length,
          ereignisse: l.filter((x) => x.art === "e").length, kosten: summe(l.filter((x) => x.art === "k"), (x) => x.k.betrag) + summe(l.filter((x) => x.art === "e"), (x) => x.e.kosten),
          kraftstoff: summe(l.filter((x) => x.art === "t"), (x) => x.a.betragFreigegeben != null ? x.a.betragFreigegeben : x.a.betrag) };
      });
      bloecke.push(tabelle(buch, { titel: "Monat für Monat", spalten: [["Monat", "monat"], ["km", "km", "zahl"], ["Protokolle", "protokolle", "zahl"], ["Ereignisse", "ereignisse", "zahl"], ["Kosten", "kosten", "euro"], ["Kraftstoff", "kraftstoff", "euro"]], objekte: monate }));
    } else {
      if (zu.length) bloecke.push(tabelle(buch, { titel: "Zuordnungen", spalten: [["Von", "von", "datum"], ["Bis", "bis", "datum"], ["Mitarbeiter", "_name"], ["Grund", "grund"], ["Erfasst von", "akteur"]], objekte: zu.map((z) => ({ ...z, _name: personName(z) || z.mitarbeiterId })) }));
      if (pr.length) bloecke.push(tabelle(buch, { titel: "Übergabe- und Rückgabeprotokolle", spalten: [["Datum", "ts", "datum"], ["Zeit", "ts", "zeit"], ["Art", "art"], ["Mitarbeiter", "maName"], ["km-Stand", "km", "zahl"], ["Tank", "tank"], ["Zustand", "zustand"], ["Mängel", "maengel"], ["Widerrufen", "widerrufen", "jaNein"], ["Grund", "widerrufGrund"]], objekte: pr }));
      if (er.length) bloecke.push(tabelle(buch, { titel: "Ereignisse (Panne · Unfall · Wartung · TÜV)", spalten: [["Datum", "datum", "datum"], ["Art", "_typ"], ["Beschreibung", "beschreibung"], ["Kosten", "kosten", "euro"], ["Datei", "fname"]], objekte: er.map((e) => ({ ...e, _typ: ereignisTypLabel(e.typ) || e.typ })) }));
      if (ko.length) bloecke.push(tabelle(buch, { titel: "Kfz-Kosten", spalten: [["Datum", "datum", "datum"], ["Art", "_art"], ["Betrag", "betrag", "euro"], ["Bemerkung", "notiz"]], objekte: ko.map((k) => ({ ...k, _art: kfzKostenArtLabel(k.art) || k.art })) }));
      if (tk.length) bloecke.push(tabelle(buch, { titel: "Tankungen (aus dem Tankbuch)", spalten: [["Datum", "_datum", "datum"], ["Mitarbeiter", "_name"], ["Freigegeben", "betragFreigegeben", "euro"], ["Beleg", "_beleg", "euro"], ["Liter", "_liter", "zahl"], ["km-Stand", "_km", "zahl"]],
        objekte: tk.map((a) => { const tx = txVon.get(a.id); const b = tx ? belege.find((x) => x.transaktionId === tx.id) : null; return { _datum: dat(a, "ts", "createdAt"), _name: personName(a), betragFreigegeben: a.betragFreigegeben, _beleg: b ? b.belegBetrag : null, _liter: b && b.liter != null ? b.liter : a.liter, _km: b ? b.kmStand : null }; }) }));
      if (fa.length) bloecke.push(tabelle(buch, { titel: "Fahrten der Fahrgemeinschaft", spalten: [["Datum", "datum", "datum"], ["Baustelle", "baustelle"], ["Fahrer", "fahrerName"], ["Mitfahrer", "_n", "zahl"], ["Status", "status"]], objekte: fa.map((f) => ({ ...f, _n: (f.mitfahrer || []).length })) }));
      if (an.length) bloecke.push(tabelle(buch, { titel: "Fahrzeug-Anfragen", spalten: [["Datum", "_datum", "datum"], ["Mitarbeiter", "maName"], ["Grund", "grund"], ["Status", "status"], ["Antwort", "antwort"]], objekte: an.map((a) => ({ ...a, _datum: dat(a, "createdAt", "ts") })) }));
      if (dok.length) bloecke.push(tabelle(buch, { titel: "Dokumente im Fahrzeugpostfach", spalten: [["Datum", "ts", "datum"], ["Art", "art"], ["Titel", "titel"], ["Hinterlegt von", "wer"]], objekte: dok }));
    }
    const termine = [];
    if (fz.tuevBis) termine.push(`TÜV bis ${tagLabel(tagVon(fz.tuevBis))}${tuevTageBis != null ? (tuevTageBis < 0 ? " — überfällig" : tuevTageBis <= tuevTage ? ` — fällig in ${tagen(tuevTageBis)}` : "") : ""}`);
    if (fz.adacBis) termine.push(`ADAC bis ${tagLabel(tagVon(fz.adacBis))}${adacTageBis != null && adacTageBis < 0 ? " — abgelaufen" : ""}`);
    bloecke.push(postenTabelle("Zusammenfassung " + bez, [
      ["Typ · Status", `${fz.typ || "—"} · ${fz.status || "—"}`],
      ["Zugeordnet am Ende", (() => { const z = zuordnungen.filter((x) => x.fahrzeugId === fz.id && tagVon(x.von) <= spanne.bis && (!x.bis || tagVon(x.bis) >= spanne.bis)); return z.length ? z.map((x) => personName(x) || x.mitarbeiterId).join(", ") : "niemand"; })()],
      ["Kilometer im Zeitraum (aus Protokollen)", km != null ? `${dez(km)} km` : pr.length ? "nur ein Protokoll" : "keine Protokolle"],
      ["Protokolle", pr.length], ["Ereignisse", er.length], ["Kosten Ereignisse", euro(erK)], ["Kfz-Kosten", euro(kfz)], ["Kraftstoff freigegeben", euro(tankBetrag)],
      ["Kosten je km", km ? euro((kfz + erK + tankBetrag) / km) : "—"],
      ["Termine", termine.join(" · ") || "—"],
    ]));
    objekte.push(objekt({ art: "fahrzeug", id: fz.id, titel: bez, untertitel: [fz.typ || "", `Status ${fz.status || "—"}`, fz.tuevBis ? `TÜV bis ${tagLabel(tagVon(fz.tuevBis))}` : "TÜV: kein Datum"].filter(Boolean).join(" · "), bloecke }));

    // Règles nommées
    if (fz.status !== "stillgelegt") {
      if (tuevTageBis != null && tuevTageBis < 0) { auff.push(auffaelligkeit({ regel: "TÜV überfällig", objekt: bez, tag: tagVon(fz.tuevBis), seit: tagVon(fz.tuevBis), text: `TÜV seit ${tagen(-tuevTageBis)} abgelaufen (${tuev.label || tagLabel(tagVon(fz.tuevBis))}).` })); termineN += 1; offen.push({ was: "TÜV überfällig", objekt: bez, seit: tagVon(fz.tuevBis), wer: "Fuhrpark" }); }
      else if (tuevTageBis != null && tuevTageBis <= tuevTage) { auff.push(auffaelligkeit({ regel: "TÜV fällig", objekt: bez, tag: stichtag, seit: stichtag, text: `TÜV fällig in ${tagen(tuevTageBis)} (Schwelle ${tuevTage}).` })); termineN += 1; offen.push({ was: "TÜV fällig", objekt: bez, seit: stichtag, wer: "Fuhrpark" }); }
      if (adacTageBis != null && adacTageBis < 0) { auff.push(auffaelligkeit({ regel: "ADAC abgelaufen", objekt: bez, tag: tagVon(fz.adacBis), seit: tagVon(fz.adacBis), text: `ADAC seit ${tagen(-adacTageBis)} abgelaufen.` })); termineN += 1; }
      else if (adacTageBis != null && adacTageBis <= adacTage) { auff.push(auffaelligkeit({ regel: "ADAC fällig", objekt: bez, tag: stichtag, seit: stichtag, text: `ADAC fällig in ${tagen(adacTageBis)} (Schwelle ${adacTage}).` })); termineN += 1; }
    }
    for (const z of zu) {
      const von = tagVon(z.von);
      if (!imZeitraum(von, spanne)) continue;
      // 16.10.2026 · BUGS-947 S111-8 — UN PROTOCOLE SANS `ts` NE COMPTAIT
      // PAS. Ce test lisait `dat(p, "ts")` seul, alors que le reste du
      // fichier lit partout `dat(p, "ts", "datum", "createdAt")` : un
      // protocole de remise n'ayant que `datum` rendait "" , échouait le
      // `>= von`, et le livre reprochait « Zuordnung ohne
      // Übergabeprotokoll » alors que le protocole était là.
      const pTag = (p) => dat(p, "ts", "datum", "createdAt");
      const hat = protokolle.some((p) => p.fahrzeugId === fz.id && /uebernahme|übernahme|uebergabe|übergabe/i.test(String(p.art)) && !p.widerrufen && pTag(p) >= von && (tageZwischen(von, pTag(p)) || 0) <= 3);
      if (!hat) auff.push(auffaelligkeit({ regel: "Zuordnung ohne Übergabeprotokoll", objekt: `${bez} · ${personName(z) || z.mitarbeiterId}`, tag: von, seit: von, text: "Fahrzeug zugeordnet, aber kein Übergabeprotokoll binnen drei Tagen." }));
    }
    for (const p of pr) if (p.widerrufen) auff.push(auffaelligkeit({ regel: "Protokoll widerrufen", objekt: `${bez} · ${p.maName || "—"}`, tag: dat(p, "ts"), seit: dat(p, "ts"), text: `${p.art || "Protokoll"} widerrufen${p.widerrufGrund ? ": " + clean(p.widerrufGrund) : ""}.` }));
    for (const e of er) {
      if (String(e.typ) === "panne" && !(Number(e.kosten) > 0)) {
        const t = tageZwischen(dat(e, "datum", "ts"), stichtag);
        if (t != null && t > panneTage) auff.push(auffaelligkeit({ regel: "Panne ohne Kostenschätzung", objekt: bez, tag: dat(e, "datum", "ts"), seit: dat(e, "datum", "ts"), text: `Panne seit ${tagen(t)} ohne Kostenschätzung (Schwelle ${panneTage}).` }));
        offen.push({ was: "Panne ohne Kostenschätzung", objekt: bez, seit: dat(e, "datum", "ts"), wer: "Fuhrpark" });
      }
      if (e.dateiId) anlagen.push(anlage({ name: e.fname || `${ereignisTypLabel(e.typ) || e.typ} ${tagLabel(dat(e, "datum"))}`, art: "Ereignis", datum: dat(e, "datum", "ts"), wer: e.wer || "", dateiId: e.dateiId, objekt: bez }));
    }
    for (const a of tk) {
      const t = dat(a, "ts", "createdAt");
      const zugeordnet = zuordnungen.some((z) => z.fahrzeugId === fz.id && tagVon(z.von) <= t && (!z.bis || tagVon(z.bis) >= t));
      if (!zugeordnet) auff.push(auffaelligkeit({ regel: "Tankung ohne Zuordnung", objekt: `${bez} · ${personName(a)}`, tag: t, seit: t, text: "Kraftstoff freigegeben für ein Fahrzeug, das an diesem Tag niemandem zugeordnet war." }));
    }
    for (const a of an) if (String(a.status) === "offen") offen.push({ was: "Fahrzeug-Anfrage offen", objekt: `${bez} · ${a.maName || "—"}`, seit: dat(a, "createdAt", "ts"), wer: "Fuhrpark" });
    if (fz.status === "werkstatt") offen.push({ was: "Fahrzeug in der Werkstatt", objekt: bez, seit: spanne.bis, wer: "Fuhrpark" });
    for (const d of dok) anlagen.push(anlage({ name: d.dateiName || d.titel || "Dokument", art: d.art || "Fahrzeugdokument", datum: d.ts, wer: d.wer || "", dateiId: d.dateiId, objekt: bez }));
  }

  buch.objekte = objekte;
  buch.leer = !objekte.length;
  buch.kennzahlen = [
    { label: "Fahrzeuge", wert: aktiv },
    { label: "Kilometer (aus Protokollen)", wert: `${dez(kmGesamt)} km` },
    { label: "Kfz-Kosten", wert: euro(kfzSumme) },
    { label: "Kosten Ereignisse", wert: euro(ereignisSumme) },
    { label: "Kraftstoff freigegeben", wert: euro(kraftstoffSumme) },
    { label: "Ereignisse", wert: ereignisseN },
    { label: "Protokolle", wert: protokolleN },
    { label: "Termine fällig", wert: termineN },
  ];
  // 16.10.2026 · BUGS-947 S112-2 — LE COMPTE D'OUVERTURE DÉBORDAIT DU LIVRE.
  // `zugeordnetAm` ne filtrait que sur la date : il comptait les Zuordnungen
  // de véhicules que ce livre ne MONTRE PAS — ceux écartés par le Fokus, et
  // celles dont le `fahrzeugId` ne désigne plus aucun véhicule du parc. Sous
  // un Fokus sur UNE plaque, « Fahrzeuge zugeordnet: 7 → 7 » s'affichait
  // au-dessus d'une seule page. Le compte porte sur ce qui est montré : les
  // objets de ce livre (`objekte`), c'est-à-dire les véhicules retenus.
  const gezeigteIds = new Set(objekte.map((o) => o.id));
  const zugeordnetAm = (tag) => zuordnungen.filter((z) => gezeigteIds.has(z.fahrzeugId) && tagVon(z.von) <= tag && (!z.bis || tagVon(z.bis) >= tag)).map((z) => z.fahrzeugId);
  const tuevUeberfaelligAm = (tag) => fahrzeuge.filter((f) => gezeigteIds.has(f.id) && f.status !== "stillgelegt" && f.tuevBis && tagVon(f.tuevBis) < tag).length;
  buch.eroeffnung = [
    { posten: "Fahrzeuge zugeordnet", anfang: new Set(zugeordnetAm(spanne.von)).size, ende: new Set(zugeordnetAm(spanne.bis)).size },
    { posten: "TÜV überfällig", anfang: tuevUeberfaelligAm(spanne.von), ende: tuevUeberfaelligAm(spanne.bis) },
  ];
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: FP_DOMAENEN, aktionName });
  buch.anlagen = anlagenSammeln(anlagen);
  return { buch, maskieren: [] };
}
