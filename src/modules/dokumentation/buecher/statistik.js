// ============================================================
//  LE WIRTSCHAFTSBUCH — le chantier et son résultat (12.09.2026). Pur.
//
//  Concept §4.10 : Erlöse, Kosten par Kategorie, Zuordnungen (Vorschlag,
//  bestätigt, manuell, abgelehnt), Ergebnis, les Entscheidungen prises et
//  leur suivi. La rentabilité par chantier existe déjà dans le module ; la
//  chronique la LIT, elle ne la recalcule pas : `welt.rent` est le résultat
//  de `statistik/logic.js#rentabilitaetJeBaustelle`, assemblé par le lecteur
//  exactement comme l'écran Kosten & Erlöse (buildGeld, abgeleiteteKosten).
//  Le monde VT2609 sert d'oracle : Erlös 189 300 €, Kosten 130 830 €,
//  Gewinn 58 470 € pour l'année 2026.
// ============================================================
import { POSTEN, defizitAnalyse, seauExportZeilen, expandRecurring, kostenPositionLabel, rhythmusLabel, wirkungMeta, zuordnungStatusInfo, kostenQuelleLabel } from "../../statistik/logic.js"; import { ENTSCHEIDUNG_GESCHLOSSEN } from "../../statistik/wirtschaft.js"; import { KAT_LABEL } from "../../statistik/kostenKategorien.js";
import {
  neuesBuch, objekt, tabelle, postenTabelle, auffaelligkeit, tageZwischen,
  stichtagVon, fokusPasst, tagVon, tagLabel, imZeitraum, euro, clean, rund2, summe,
  korrekturenAus, schwelle,
 tagen } from "./_gemeinsam.js";

export const ST_DOMAENEN = ["statistik"];
const katWort = (k) => (k && k.kategorie === "frei" && clean(k.kategorieFrei)) || KAT_LABEL[k && k.kategorie] || (k && k.kategorie) || "";   const HEBEL_WORT = { erloes_fehlt: "Erlös fehlt", pauschal_hoch: "Pauschal-Umlage", marge_niedrig: "Marge niedrig" }, hebelWort = (h) => HEBEL_WORT[h] || ((POSTEN.find((p) => "posten_" + p.key === h) || {}).label) || String(h || "");   /* statistik W8 : « Lohn », plus « posten_lohn » */   const dat = (x, ...felder) => { for (const f of felder) { const t = tagVon(x && x[f]); if (t) return t; } return ""; };
const LK_FEHLT = "— Lohnkosten fehlen";   /* le mot de l'écran : "— " + LOHNKOSTEN_FEHLEN_WORT (statistik/lohnkosten.js) */   const prozent = (x) => (x == null || !Number.isFinite(Number(x)) ? "—" : `${String(Math.round(Number(x) * 10) / 10).replace(".", ",")} %`);   // statistik W1 (10.11.2026) : reçoit des POUR CENT — le moteur rend `marge: 40` pour 40 %, les règles `margeGruen: 12` pour 12 % ; il multipliait encore par 100 (« Marge 4000 % »)

/**
 *  @param welt  { rent: { zeilen, summe, pauschal }, kostenListe: [], eigeneKosten: [], entscheidungen: [], regeln: {}, rechnungen: [], verlauf }
 */
export function wirtschaftsbuch(welt, { spanne, schwellen = {}, fokus = "", jetzt = new Date(), aktionName = (c) => c } = {}) {
  const buch = neuesBuch({ abteilungId: "statistik", spanne });
  const stichtag = stichtagVon(spanne, jetzt);
  const problemTage = schwelle(schwellen.problemTage, 7);
  const rent = welt.rent || { zeilen: [], summe: {} };
  const zeilen = (rent.zeilen || []).filter((z) => z && fokusPasst(fokus, z.baustelle, z.kunde));
  const regeln = welt.regeln || {};
  const zielMarge = Number(regeln.zielMarge != null ? regeln.zielMarge : regeln.gruenAb != null ? regeln.gruenAb : regeln.margeGruen) || null;
  // 16.10.2026 · BUGS-947 JOSAN-V2-F13 — LE FOKUS NE TENAIT QUE SUR LES
  // LIGNES. Les decisions n'etaient filtrees par aucun fokus : un livre tire
  // sur UNE Baustelle portait les « Entscheidungen offen » de toute la maison,
  // dans sa Kennzahl comme dans ses listes `offen` / `auffaelligkeiten`.
  const entscheidungen = (welt.entscheidungen || []).filter(Boolean)
    .filter((e) => fokusPasst(fokus, e.baustelle));
  const kostenListe = expandRecurring((welt.kostenListe || []).filter(Boolean), { bis: spanne.bis }).filter((k) => k && imZeitraum(dat(k, "datum", "ts"), spanne) && fokusPasst(fokus, k.titel || k.bezeichnung, k.baustelle, k.kategorie));
  const eigene = expandRecurring((welt.eigeneKosten || []).filter(Boolean), { bis: spanne.bis }).filter((k) => k && imZeitraum(dat(k, "datum", "ts"), spanne) && fokusPasst(fokus, k.bezeichnung, k.kategorieFrei, k.baustelle, k.kategorie));   // statistik W2 (10.11.2026) : le magasin écrit `bezeichnung` (statistik/repository.js#eigeneKostenSpeichern), jamais `titel` ; un coût mensuel se déplie comme dans le moteur (`expandRecurring`)
  const rechnungen = (welt.rechnungen || []).filter((r) => r && imZeitraum(dat(r, "datum", "ts", "rechnungsdatum"), spanne) && fokusPasst(fokus, r.baustelle, r.nr, r.kunde));

  const objekte = [];
  const auff = [];
  const offen = [];
  const potenzial = (e) => rund2((Number(e.potenzialKosten) || 0) + (Number(e.potenzialErloes) || 0));   const imMinus = (z) => (typeof z.defizit === "boolean" ? z.defizit : (Number(z.gewinn) || 0) < 0);   /* statistik W4 : le verdict du moteur (S-116 : sans AUCUN Erlös, un chantier est incomplet, pas déficitaire) */   const lkFehlt = (z) => z.lohnkostenFehlen === true, gewinnWort = (z) => (lkFehlt(z) ? LK_FEHLT : euro(z.gewinn || 0));   /* G15 Teil-Ablage (statistik:teil_ablage_ehrlich_1122) : la marque n'existe que sous AN (statistik/lohnkosten.js#mitLohnkosten) — AUS, rien ne change */   const margeVon = (z) => (lkFehlt(z) ? null : z.marge != null ? Number(z.marge) : (Number(z.erloes) ? Number(z.gewinn) / Number(z.erloes) * 100 : null));

  for (const z of zeilen.slice().sort((a, b) => (Number(b.gewinn) || 0) - (Number(a.gewinn) || 0))) {
    const marge = margeVon(z);
    const bloecke = [];
    const posten = [["Kunde", z.kunde || "—"], ["Einsätze", z.anzahl != null ? z.anzahl : "—"], ["Einsatztage", z.tage != null ? z.tage : "—"], ["Erlös", euro(z.erloes || 0)]];
    for (const p of POSTEN) { const w = Number(z[p.feld || p.key]); if (Number.isFinite(w) && w !== 0) posten.push([`Kosten ${p.label}`, euro(w)]); }
    posten.push(["Kosten gesamt", euro(z.kosten || 0)], ["Gewinn", gewinnWort(z)], ["Marge", prozent(marge)]);
    if (zielMarge != null) posten.push(["Zielmarge", prozent(zielMarge)]);
    bloecke.push(postenTabelle(`Ergebnis ${z.baustelle}`, posten));
    const meineE = entscheidungen.filter((e) => clean(e.baustelle).toLowerCase() === clean(z.baustelle).toLowerCase() && (imZeitraum(dat(e, "ts", "datum", "getroffenAm"), spanne) || !ENTSCHEIDUNG_GESCHLOSSEN.includes(e.status)));
    if (meineE.length) bloecke.push(tabelle(buch, { titel: "Entscheidungen", spalten: [["Datum", "_datum", "datum"], ["Maßnahme", "_text"], ["Ziel", "_ziel"], ["Erreicht", "erreicht", "euro"], ["Status", "status"], ["Verantwortlich", "_von"]],
      objekte: meineE.map((e) => ({ ...e, _datum: dat(e, "ts", "datum", "getroffenAm"), _text: clean(e.text || e.massnahme || e.titel), _ziel: e.ziel != null ? euro(e.ziel) : potenzial(e) > 0 ? euro(potenzial(e)) : clean(e.zielText), _von: e.verantwortlich || e.akteur || e.von || "" })) }));   // statistik W3 (10.11.2026) : le magasin écrit `potenzialKosten`/`potenzialErloes` et `verantwortlich` (statistik/entscheidungen.js#vorschlagen)
    if (z.erloesFehlt === true) auff.push(auffaelligkeit({ regel: "Erlös fehlt", objekt: z.baustelle, tag: spanne.von, seit: spanne.von, text: `Kosten ${euro(z.kosten || 0)}, noch keine Rechnung zugeordnet — unvollständig, kein Defizit.` }));   if (lkFehlt(z)) auff.push(auffaelligkeit({ regel: "Lohnkosten fehlen", objekt: z.baustelle, tag: spanne.von, seit: spanne.von, text: `Erlös ${euro(z.erloes || 0)}, Kosten ohne Lohn ${euro(z.kosten || 0)} — kein Lohn hinterlegt, nicht in Gewinn und Marge der Summe.` }));   if (imMinus(z) || (zielMarge != null && marge != null && marge < zielMarge)) {
      let analyse;
      try { analyse = defizitAnalyse(z, zeilen); } catch { analyse = null; }
      if (analyse && Array.isArray(analyse.massnahmen) && analyse.massnahmen.length)
        bloecke.push(tabelle(buch, { titel: "Defizit-Analyse: Hebel", spalten: [["Hebel", "_hebel"], ["Maßnahme", "text"], ["Betrag", "betrag", "euro"]], objekte: analyse.massnahmen.map((m) => ({ ...m, _hebel: hebelWort(m.hebel) })) }));
      auff.push(auffaelligkeit({ regel: imMinus(z) ? "Baustelle im Minus" : "Marge unter Ziel", objekt: z.baustelle, tag: spanne.von, seit: spanne.von,
        text: `Erlös ${euro(z.erloes || 0)}, Kosten ${euro(z.kosten || 0)}, Gewinn ${euro(z.gewinn || 0)} (${prozent(marge)}).` }));
    }
    objekte.push(objekt({ art: "baustelle", id: z.baustelle, titel: z.baustelle, untertitel: `${z.kunde ? z.kunde + " · " : ""}Erlös ${euro(z.erloes || 0)} · Gewinn ${gewinnWort(z)} · Marge ${prozent(marge)}`, bloecke }));
  }
  const seaue = fokus ? [] : seauExportZeilen(rent).filter((x) => Number(x.kosten));   // statistik W7 : ce que la Summe porte SANS chantier se lit ici, sous son nom — sinon « Kosten » du livre ne se refait pas sur ses lignes
  if (seaue.length) objekte.push(objekt({ art: "ohne-baustelle", id: "ohne-baustelle", titel: "Kosten ohne Baustelle", untertitel: "in der Summe enthalten, keiner Baustelle zugerechnet", bloecke: [tabelle(buch, { titel: "", spalten: [["Posten", "baustelle"], ["Betrag", "kosten", "euro"]], objekte: seaue, summe: ["Summe", euro(summe(seaue, (x) => x.kosten))] })] }));
  if (kostenListe.length) objekte.push(objekt({ art: "kosten", id: "kosten", titel: "Kostenpositionen und ihre Zuordnung", bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "_datum", "datum"], ["Bezeichnung", "_titel"], ["Kategorie", "_kat"], ["Betrag", "betrag", "euro"], ["Baustelle / Wirkung", "_wirkung"], ["Status", "_status"], ["Quelle", "_quelle"]],
    objekte: kostenListe.map((k) => ({ ...k, _datum: dat(k, "datum", "ts"), _titel: k.titel || k.bezeichnung || "", _kat: katWort(k), _quelle: kostenQuelleLabel(k), _wirkung: k.zielBaustelle || (k.status ? (k.nichtUmlegen ? wirkungMeta("nicht_umlegen").label : k.status === "abgelehnt" || !k.wirkung || k.wirkung === "direkt" ? "pauschal verteilt" : wirkungMeta(k.wirkung).label) : k.baustelle || ""), _status: k.status ? zuordnungStatusInfo(k.status).label : "" })),   // statistik W5 (10.11.2026) : les mots de l'écran (« Vorschlag offen », « Pauschal … nach Einsatztagen »), plus les clés du magasin (« vorschlag », « pauschal_tage », « psa_bestellung ») ; un Vorschlag refusé est pauschal, il ne porte plus la Baustelle refusée
    summe: ["Summe", "", "", euro(summe(kostenListe, (k) => k.betrag)), "", "", ""] })] }));
  if (eigene.length) objekte.push(objekt({ art: "eigene", id: "eigene-kosten", titel: "Eigene Kosten des Statistikers", bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "datum", "datum"], ["Bezeichnung", "_titel"], ["Kategorie", "_kat"], ["Betrag", "betrag", "euro"], ["Baustelle", "_bs"], ["Rhythmus", "_rh"]], objekte: eigene.map((k) => ({ ...k, _titel: kostenPositionLabel(k), _kat: katWort(k), _bs: k.baustelle || "alle (Umlage)", _rh: rhythmusLabel(k.rhythmus) })) })] }));
  if (rechnungen.length) objekte.push(objekt({ art: "rechnungen", id: "rechnungen", titel: "Rechnungen", bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "_datum", "datum"], ["Nummer", "nr"], ["Kunde", "kunde"], ["Baustelle", "baustelle"], ["Betrag", "_betrag", "euro"], ["Leistungszeitraum", "_zr"], ["Status", "status"]],
    objekte: rechnungen.map((r) => ({ ...r, _betrag: r.betrag != null ? r.betrag : r.netto /* audit2 métier D4 (10.11.2026) : le Rechnungsausgang importé porte `netto` (lib/excel.js), pas `betrag` — la colonne sortait vide */, _datum: dat(r, "datum", "ts", "rechnungsdatum"), _zr: r.zrVon || r.von ? `${tagLabel(tagVon(r.zrVon || r.von))} – ${tagLabel(tagVon(r.zrBis || r.bis))}` : "" })) })] }));

  for (const k of kostenListe) if (/vorschlag/i.test(String(k.status || (k.entscheidung && k.entscheidung.status)))) offen.push({ was: "Zuordnung vorgeschlagen, nicht entschieden", objekt: `${k.titel || k.bezeichnung || "—"} · ${euro(k.betrag || 0)}`, seit: dat(k, "datum", "ts"), wer: "Statistiker" });
  for (const e of entscheidungen) {
    if (ENTSCHEIDUNG_GESCHLOSSEN.includes(e.status)) continue;   // statistik W3 : la règle du Cockpit (pilotUebersicht) — « Wirkung bestätigt », « Ohne Wirkung », « Abgelehnt » sont closes
    const seit = dat(e, "ts", "datum", "getroffenAm"); const t = tageZwischen(seit, stichtag);
    if (t != null && t > problemTage * 4) auff.push(auffaelligkeit({ regel: "Entscheidung ohne Wirkung", objekt: clean(e.baustelle), tag: seit, seit, text: `${clean(e.text || e.massnahme || e.titel).slice(0, 80)} — seit ${tagen(t)} ohne gemessene Wirkung.` }));
    offen.push({ was: "Entscheidung offen", objekt: clean(e.baustelle) || "—", seit, wer: e.verantwortlich || e.akteur || "Statistiker" });
  }

  // JOSAN-V2-F13, deuxieme moitie : `rent.summe` est le total DE LA MAISON.
  // Sous un fokus, les quatre chiffres de tete (Erlös, Kosten, Gewinn, Marge)
  // sortaient donc de ce total pendant que « Baustellen » et « Baustellen im
  // Minus » comptaient la seule Baustelle retenue — un en-tete qui se
  // contredisait lui-meme. Avec un fokus, les totaux se refont donc sur les
  // lignes RETENUES, par le repli deja ecrit juste dessous.
  const S = fokus ? {} : (rent.summe || {});
  const erloes = Number(S.erloes) || summe(zeilen, (z) => z.erloes);
  const kosten = Number(S.kosten) || summe(zeilen, (z) => z.kosten);
  const lkZ = zeilen.filter(lkFehlt), nurLk = fokus && lkZ.length && lkZ.length === zeilen.length; const gewinn = S.gewinn != null ? Number(S.gewinn) : lkZ.length ? summe(zeilen.filter((z) => !lkFehlt(z)), (z) => z.gewinn) : rund2(erloes - kosten), margeBasis = lkZ.length ? rund2(erloes - summe(lkZ, (z) => z.erloes)) : erloes;   // G15 Teil-Ablage : sous Fokus, la ligne sans Lohn sort aussi des totaux refaits (Gewinn sur les autres lignes, Marge sur leur Erlös — la règle de lohnkostenFehlenAusSumme) ; sans Fokus, S est déjà la Summe de la passe finale
  buch.objekte = objekte;
  buch.leer = !objekte.length;
  buch.kennzahlen = [
    { label: "Baustellen", wert: zeilen.length },
    { label: "Erlös", wert: euro(erloes) },
    { label: "Kosten", wert: euro(kosten) },
    { label: "Gewinn", wert: nurLk ? LK_FEHLT : euro(gewinn) },
    { label: "Marge", wert: S.lohnkostenFehlen ? prozent(S.marge) : nurLk || !margeBasis ? "—" : prozent(gewinn / margeBasis * 100) },
    { label: "Baustellen im Minus", wert: zeilen.filter(imMinus).length },
    { label: "Zuordnungen vorgeschlagen", wert: kostenListe.filter((k) => /vorschlag/i.test(String(k.status || (k.entscheidung && k.entscheidung.status)))).length },
    { label: "Entscheidungen offen", wert: entscheidungen.filter((e) => !ENTSCHEIDUNG_GESCHLOSSEN.includes(e.status)).length },
  ];
  buch.eroeffnung = [];
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: ST_DOMAENEN, aktionName });
  buch.anlagen = [];
  return { buch, maskieren: [], erloes, kosten, gewinn };
}
