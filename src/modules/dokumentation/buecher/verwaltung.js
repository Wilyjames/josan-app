// ============================================================
//  LE PERSONALBUCH — l'homme et son dossier (12.09.2026). Pur.
//
//  Concept §4.8 : Dokumente & Scheine (neu, geprüft, ablaufend, abgelaufen),
//  Prüfungsscheine par Funktion (clause 190), Anträge (gestellt, entschieden),
//  Abwesenheiten (Urlaub, Krank, AU), Schulungen, PSA, Kosten, Zugriffe auf
//  medizinische Unterlagen. Les titres de séjour et les données médicales ne
//  sortent jamais dans une pièce envoyée : ce livre nomme le TYPE du document
//  et sa date, jamais son contenu.
//
//  RIEN NE SE RECALCULE : les absences viennent de `abwesenheit/logic.js`
//  (`abwesenheitsListe`, `krankOhneAU`), les documents de `state:verwaltung`.
// ============================================================
import { abwesenheitsListe, krankOhneAU, tageMitKonto, NICHT_VOM_KONTO } from "../../abwesenheit/logic.js"; import { urlaubstage, urlaubstageListe } from "../../verwaltung/logic.js"; import { maFuerListe } from "../../verwaltung/urlaubTage1224.js";   // audit2 métier D2 : les jours ouvrés d'un Krank (lu–ve, la règle de la colonne « Tage »)
import { typenMaskiert } from "../../verwaltung/medizinSicht.js";
import { MEDIZIN_MASKE_TEXT } from "../../verwaltung/medizinmaske.js";
import {
  neuesBuch, objekt, tabelle, postenTabelle, auffaelligkeit, tageZwischen,
  stichtagVon, fokusPasst, tagVon, tagLabel, imZeitraum, euro, clean, summe,
  korrekturenAus, anlage, anlagenSammeln, personName, schwelle,
} from "./_gemeinsam.js";

export const VW_DOMAENEN = ["verwaltung", "antraege", "dateien", "stammdaten", "abwesenheit"];

const tagen = (n) => `${n} ${Number(n) === 1 ? "Tag" : "Tagen"}`;   /* LOT K 6 (11.11.2026) · audit n°14/15 : mêmes règles que `tagen` / `dez` de buecher/_gemeinsam.js sur les branches de l'audit Dokumentation — posées ICI pour ne pas toucher _gemeinsam.js (collision de fusion) ; à remplacer par l'import une fois ces branches fusionnées */ const dat = (x, ...felder) => { for (const f of felder) { const t = tagVon(x && x[f]); if (t) return t; } return ""; }; const stufeWort = (st) => clean(st && (st.stufe || st.label)) || (st && st.tage != null ? `ab ${st.tage} Tagen` : "");   // audit2 métier D2 : une étape d'AU_MAHN_STUFEN porte `tage`, pas de nom — « (Mahnstufe ) » sortait vide
const ueberlappt = (von, bis, spanne) => (tagVon(von) || "0000") <= spanne.bis && (tagVon(bis) || tagVon(von) || "9999") >= spanne.von; const tageImBuch = (a, spanne, feiertage = null, ma = null) => { const v = tagVon(a.von), b = tagVon(a.bis) || v; if (!v) return 0; const von = v < spanne.von ? spanne.von : v, bis = b > spanne.bis ? spanne.bis : b; if (bis < von) return 0; const frei = new Set(typeof feiertage === "function" ? (feiertage(von, bis) || []).map((f) => tagVon(f)) : []); return urlaubstageListe(von, bis, ma).filter((t) => !frei.has(t)).length; };   // audit2 restes R2 : les jours d'une absence DANS la période du livre — lu–ve, moins les jours fériés si `feiertage(von, bis)` est donné (Urlaub : la règle de la colonne « Tage »)

/**
 *  @param welt      { verwaltung: { maDokumente, schulungen, kostenPositionen, psaBestellungen, medizinischZugriffe, dokumenttypen },
 *                     antraege, sonstige, verf, mitarbeiter, qualis, verlauf }
 */
//  r33 · Inhaber-Entscheid — `mitGesundheit: false` (Leser ohne
//  personal.gesundheit_lesen, z. B. der Teamleiter über die Mitarbeiter-
//  Chronik) : dieselbe Maske wie medizinSicht (typenMaskiert) für die Namen
//  medizinischer Dokumente, keine Anlage davon, kein Krank/AU, kein Zugriff
//  auf medizinische Unterlagen.
export function personalbuch(welt, { spanne, schwellen = {}, fokus = "", jetzt = new Date(), aktionName = (c) => c, mitGesundheit = true } = {}) {
  const buch = neuesBuch({ abteilungId: "verwaltung", spanne });
  const stichtag = stichtagVon(spanne, jetzt);
  const V = welt.verwaltung || {};
  const dokumente = (V.maDokumente || []).filter((d) => d && !d.deletedAt);
  const schulungen = (V.schulungen || []).filter(Boolean);
  const kosten = (V.kostenPositionen || []).filter(Boolean);
  const psa = (V.psaBestellungen || []).filter(Boolean);
  const zugriffe = (V.medizinischZugriffe || []).filter(Boolean);
  const typen = (V.dokumentTypen || []).filter(Boolean);
  const maskiert = new Set();
  if (!mitGesundheit) typenMaskiert(typen).forEach((t, i) => { if (t && t.maskiert) { maskiert.add(clean(typen[i].name)); if (typen[i].id) maskiert.add(clean(typen[i].id)); } });
  const typSicht = (name, typId = "") => (maskiert.has(clean(name)) || (typId && maskiert.has(clean(typId))) ? MEDIZIN_MASKE_TEXT : name);
  const pflichtTypen = typen.filter((t) => t && t.pflicht && !/^Prüfungsschein/.test(String(t.name))).map((t) => clean(t.name));
  const antraege = (welt.antraege || []).filter(Boolean);
  const sonstige = (welt.sonstige || []).filter(Boolean);
  const mitarbeiter = (welt.mitarbeiter || []).filter(Boolean);
  const dokTage = schwelle(schwellen.dokumentTage, 30);
  const anfrageTage = schwelle(schwellen.anfrageTage, 5);
  const heute = new Date(stichtag + "T12:00:00");
  const abw = abwesenheitsListe({ antraege, verf: welt.verf || {}, mitarbeiter, heute, feiertage: typeof welt.feiertage === "function" ? welt.feiertage : null, urlaubKonto: V.urlaubKonto || null });   // audit2 métier A1 : les mêmes jours que l'écran et le compte
  const ohneAU = krankOhneAU(antraege, heute);
  // S114-8 : les deux compteurs que le livre remplit en montrant ses items.
  let auFehltN = 0, antragOffenN = 0;

  // ---- les hommes du livre ----
  const namen = new Set();
  const idVon = (o) => (o && (o.maId || o.mitarbeiterId)) || ""; const nameVon = (o) => personName(o) || (idVon(o) ? clean((mitarbeiter.find((m) => m.id === idVon(o)) || {}).name) : "");   // audit2 métier D1 (10.11.2026) : le magasin écrit `mitarbeiterId` (dokumentSpeichern, schulungSpeichern) — le livre ne lisait que `maId` / `maName`, donc aucune pièce ni Schulung réelle n'entrait
  // 16.10.2026 · BUGS-947 S115-3 — L'APPARTENANCE AU LIVRE LISAIT UN SEUL
  // DES DEUX CHAMPS D'ÉCHÉANCE. Partout ailleurs dans ce fichier l'échéance
  // d'une pièce se lit `d.ablauf || d.gueltigBis` (l.73 pour le statut, l.147
  // pour `abgelaufenAm`) : une pièce qui n'a QUE `gueltigBis` et qui expire
  // bientôt ne faisait donc pas entrer son porteur dans le livre du jour ou
  // de la semaine — alors que le poste d'ouverture, lui, la comptait comme
  // échue. Le livre se contredisait d'une ligne à l'autre.
  const ablaufVon = (d) => tagVon((d && d.ablauf) || (d && d.gueltigBis) || (d && d.ablaufAm)); const typName = (d) => (d && (d.typ || d.name)) || clean((typen.find((t) => t && d && t.id === d.typId) || {}).name) || "";   // audit2 métier D1 : `ablaufAm` et `typId` sont les champs que la Verwaltung écrit
  for (const d of dokumente) {
    const a = ablaufVon(d);
    const bald = a && tageZwischen(stichtag, a) != null && tageZwischen(stichtag, a) <= dokTage;
    if (imZeitraum(dat(d, "ts", "createdAt", "datum"), spanne) || bald) namen.add(nameVon(d));
  }
  for (const s of schulungen) if (imZeitraum(dat(s, "datum", "ts"), spanne)) namen.add(nameVon(s));
  for (const a of antraege) if (ueberlappt(a.von, a.bis, spanne) || imZeitraum(dat(a, "createdAt", "ts"), spanne)) namen.add(clean(a.name));
  for (const a of sonstige) if (imZeitraum(dat(a, "createdAt", "ts"), spanne)) namen.add(clean(a.name));
  if (spanne.art === "monat" || spanne.art === "jahr") for (const m of mitarbeiter) if (m && m.name && !m.ausgeschieden && !m.inaktiv && m.aktiv !== false && !(tagVon(m.austritt) && tagVon(m.austritt) < spanne.von)) namen.add(clean(m.name));
  namen.delete("");

  const objekte = [];
  const auff = [];
  const offen = [];
  const anlagen = [];
  let abgelaufenN = 0, faelligN = 0, pflichtFehltN = 0, urlaubTage = 0, krankTage = 0, freiTage = 0;   // paie G5 : les jours « nicht vom Konto » à part

  for (const name of [...namen].filter((n) => fokusPasst(fokus, n)).sort((a, b) => a.localeCompare(b, "de"))) {
    const ma = mitarbeiter.find((m) => clean(m.name).toLowerCase() === name.toLowerCase()) || null;
    const meineDok = dokumente.filter((d) => nameVon(d).toLowerCase() === name.toLowerCase());
    const bloecke = [];
    const dokZeilen = meineDok.map((d) => {
      const ablauf = ablaufVon(d);
      const rest = ablauf ? tageZwischen(stichtag, ablauf) : null;
      const lage = !ablauf ? "ohne Ablauf" : rest < 0 ? `abgelaufen seit ${tagen(-rest)}` : rest <= dokTage ? `läuft ab in ${tagen(rest)}` : "gültig";
      return { ...d, _typ: typSicht(typName(d), d.typId), _typRoh: typName(d), _medizin: typSicht(typName(d), d.typId) !== typName(d), _ablauf: ablauf, _lage: lage, _geprueft: d.prueferName || (d.pruefung && (d.pruefung.von || d.pruefung.wer)) || "", _status: d.status || (d.pruefung && d.pruefung.status) || "", _erfasst: dat(d, "ts", "createdAt") };
    });
    if (dokZeilen.length) bloecke.push(tabelle(buch, { titel: "Dokumente und Scheine", spalten: [["Art", "_typ"], ["Gültig bis", "_ablauf", "datum"], ["Lage", "_lage"], ["Status", "_status"], ["Geprüft von", "_geprueft"], ["Erfasst am", "_erfasst", "datum"]], objekte: dokZeilen }));
    for (const d of dokZeilen) {
      const rest = d._ablauf ? tageZwischen(stichtag, d._ablauf) : null;
      if (rest != null && rest < 0) { abgelaufenN += 1; auff.push(auffaelligkeit({ regel: "Dokument abgelaufen", objekt: `${name} · ${d._typ}`, tag: d._ablauf, seit: d._ablauf, text: `Seit ${tagen(-rest)} abgelaufen.` })); offen.push({ was: "Dokument abgelaufen", objekt: `${name} · ${d._typ}`, seit: d._ablauf, wer: "Verwaltung" }); }
      else if (rest != null && rest <= dokTage) { faelligN += 1; auff.push(auffaelligkeit({ regel: "Dokument läuft ab", objekt: `${name} · ${d._typ}`, tag: d._ablauf, seit: stichtag, text: `Läuft in ${tagen(rest)} ab (Schwelle ${dokTage}).` })); }
      if ((d.fileId || d.dateiId) && !d._medizin) anlagen.push(anlage({ name: `${d._typ} ${name}`, art: d._typ, datum: d.ts || d._erfasst, wer: d._geprueft, dateiId: d.fileId || d.dateiId, objekt: name }));
    }
    const vorhandeneTypen = new Set(dokZeilen.filter((d) => !(d._ablauf && tageZwischen(stichtag, d._ablauf) < 0)).map((d) => clean(d._typRoh)));   // audit2 métier D1 : sur le nom VRAI du type — sous le masque médical, un Pflicht-Typ présent se lisait « fehlt »
    const fehlend = pflichtTypen.filter((t) => !vorhandeneTypen.has(t)).map((t) => typSicht(t));
    if (fehlend.length && ma) { pflichtFehltN += fehlend.length; for (const t of fehlend) { auff.push(auffaelligkeit({ regel: "Pflichtdokument fehlt", objekt: `${name} · ${t}`, tag: stichtag, seit: stichtag, text: "Pflichtdokument nicht hinterlegt oder abgelaufen." })); } }
    const meineSchulungen = schulungen.filter((s) => nameVon(s).toLowerCase() === name.toLowerCase() && imZeitraum(dat(s, "datum", "ts"), spanne));
    if (meineSchulungen.length) bloecke.push(tabelle(buch, { titel: "Schulungen", spalten: [["Datum", "datum", "datum"], ["Thema", "thema"], ["Ort", "ort"], ["Gültig bis", "_gueltig", "datum"], ["Kosten", "kosten", "euro"], ["Bezahlt", "_bezahlt", "jaNein"]], objekte: meineSchulungen.map((s) => ({ ...s, _gueltig: s.gueltigBis || s.ablaufAm || "", _bezahlt: s.bezahlt === true || s.bezahlt === "bezahlt" })) }));   // audit2 métier D1 : `bezahlt` est « offen » / « bezahlt » au magasin — « offen » se lisait « ja »
    const meineAbw = [...(abw.urlaub || []), ...(abw.krank || []), ...(abw.nichtVerfuegbar || [])].filter((a) => clean(a.name).toLowerCase() === name.toLowerCase() && ueberlappt(a.von, a.bis, spanne))
      .map((a) => (mitGesundheit || a.art !== "Krank" ? a : { ...a, art: "Abwesend" }));
    if (meineAbw.length) {
      const zeilen = meineAbw.map((a) => { const au = ohneAU.find((x) => x.id === (a.antragId || a.id)); return { ...a, tage: a.tage != null ? a.tage : (a.art === "Krank" || a.art === "Abwesend" ? urlaubstage(a.von, a.bis || a.von) : a.tage), _au: a.art === "Krank" ? (au ? `AU fehlt (${au.stufe ? "Mahnstufe " + stufeWort(au.stufe) : au.tage + " Tage"})` : "AU vorhanden") : "" }; });   // audit2 métier D2 : la ligne de `abwesenheitsListe` porte `antragId` (pas `id`) — tout Krank se lisait « AU vorhanden » ; un Krank n'avait pas de jours
      bloecke.push(tabelle(buch, { titel: "Abwesenheiten", spalten: [["Art", "art"], ["Von", "von", "datum"], ["Bis", "bis", "datum"], zeilen.some((a) => a.nichtVomKonto) ? ["Tage", "_tage"] : ["Tage", "tage", "zahl"], ["Status", "status"], ...(mitGesundheit ? [["AU", "_au"]] : [])], objekte: zeilen.map((a) => ({ ...a, _tage: tageMitKonto(a) })) }));   // audit2 restes R3 : « 3 · nicht vom Konto » pour l'absence qui ne débite pas le compte (la colonne reste un nombre tant qu'aucune ligne n'en a besoin)
      for (const a of zeilen) { if (a.art === "Urlaub") { if (a.nichtVomKonto) freiTage += tageImBuch(a, spanne, welt.feiertage); else urlaubTage += tageImBuch(a, spanne, welt.feiertage, maFuerListe(a, mitarbeiter, V.urlaubKonto)); } if (a.art === "Krank") krankTage += tageImBuch(a, spanne); }   // audit2 restes R2 : les Kennzahlen comptaient la demande ENTIÈRE, même ses jours hors de la période du livre
    }
    for (const x of (mitGesundheit ? ohneAU : []).filter((x) => clean(x.name).toLowerCase() === name.toLowerCase() && ueberlappt(x.von, x.bis, spanne))) {
      if (x.abgeschlossen) continue;
      auFehltN += 1;  // S114-8 : le compte suit ce que le livre montre
      auff.push(auffaelligkeit({ regel: "AU fehlt", objekt: `${name} · ab ${tagLabel(x.von)}`, tag: x.von, seit: x.von, text: `Krank seit ${tagen(x.tage)} ohne Arbeitsunfähigkeitsbescheinigung${x.stufe ? " (Mahnstufe " + stufeWort(x.stufe) + ")" : ""}.` }));
      offen.push({ was: "AU fehlt", objekt: `${name} · ab ${tagLabel(x.von)}`, seit: x.von, wer: name });
    }
    const meineAntraege = sonstige.filter((a) => clean(a.name).toLowerCase() === name.toLowerCase() && imZeitraum(dat(a, "createdAt", "ts"), spanne));
    if (meineAntraege.length) bloecke.push(tabelle(buch, { titel: "Anträge", spalten: [["Datum", "_datum", "datum"], ["Art", "typ"], ["Betrag", "betrag", "euro"], ["Status", "status"], ["Entschieden von", "_von"], ["Grund", "grund"]], objekte: meineAntraege.map((a) => ({ ...a, _datum: dat(a, "createdAt", "ts"), _von: a.entschiedenVon || a.akteur || "" })) }));
    for (const a of meineAntraege) {
      if (!/beantragt|offen|eingereicht/i.test(String(a.status))) continue;
      const seit = dat(a, "createdAt", "ts"); const t = tageZwischen(seit, stichtag);
      antragOffenN += 1;  // S114-8 : idem
      if (t != null && t > anfrageTage) auff.push(auffaelligkeit({ regel: "Antrag ohne Entscheidung", objekt: `${name} · ${a.typ || "Antrag"}`, tag: seit, seit, text: `Seit ${tagen(t)} ohne Entscheidung (Schwelle ${anfrageTage}).` }));
      offen.push({ was: "Antrag ohne Entscheidung", objekt: `${name} · ${a.typ || "Antrag"}`, seit, wer: "Verwaltung" });
    }
    const meineZugriffe = zugriffe.filter((z) => (z.maId && ma && z.maId === ma.id) || clean(z.maName).toLowerCase() === name.toLowerCase()).filter((z) => imZeitraum(dat(z, "ts"), spanne));
    bloecke.push(postenTabelle(`Zusammenfassung ${name}`, [
      ["Dokumente", dokZeilen.length], ["Abgelaufen", dokZeilen.filter((d) => /abgelaufen/.test(d._lage)).length], ["Läuft ab", dokZeilen.filter((d) => /läuft ab/.test(d._lage)).length],
      ["Pflichtdokumente fehlend", ma ? (fehlend.length ? fehlend.join(", ") : "keine") : "—"], ["Schulungen im Zeitraum", meineSchulungen.length],
      ["Abwesenheiten im Zeitraum", meineAbw.length ? meineAbw.map((a) => `${a.art} ${tagLabel(a.von)}–${tagLabel(a.bis)}`).join("; ") : "keine"],
      ...(mitGesundheit ? [["Zugriffe auf medizinische Unterlagen", meineZugriffe.length]] : []),
    ]));
    objekte.push(objekt({ art: "mitarbeiter", id: name, titel: name, untertitel: ma ? [ma.funktion || ma.hauptfunktion || "", ma.vertragsart || ""].filter(Boolean).join(" · ") : "", bloecke }));
  }

  const kostenImZ = kosten.filter((k) => imZeitraum(dat(k, "datum", "ts"), spanne) && fokusPasst(fokus, k.titel, k.bezeichnung, k.baustelle, k.kategorie));
  if (kostenImZ.length) objekte.push(objekt({ art: "kosten", id: "kosten", titel: "Kostenpositionen der Verwaltung", bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "datum", "datum"], ["Bezeichnung", "_titel"], ["Kategorie", "kategorie"], ["Betrag", "betrag", "euro"], ["Baustelle", "baustelle"], ["Erfasst von", "_wer"]], objekte: kostenImZ.map((k) => ({ ...k, _titel: k.titel || k.bezeichnung || "", _wer: k.wer || k.erstelltRolle || "" })),   // audit2 métier D1 : `bezeichnung` / `erstelltRolle` (kostenSpeichern)
    summe: ["Summe", "", "", euro(summe(kostenImZ, (k) => k.betrag)), "", ""] })] }));
  const psaImZ = psa.filter((p) => imZeitraum(dat(p, "datum", "ts"), spanne) && fokusPasst(fokus, p.artikel, p.artikelName, personName(p)));
  if (psaImZ.length) objekte.push(objekt({ art: "psa", id: "psa", titel: "PSA-Bestellungen", bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "datum", "datum"], ["Artikel", "_artikel"], ["Menge", "menge", "zahl"], ["Mitarbeiter", "maName"], ["Lieferant", "lieferant"], ["Betrag", "betrag", "euro"], ["Status", "status"]], objekte: psaImZ.map((p) => ({ ...p, _artikel: p.artikel || p.artikelName || "" })) })] }));   // audit2 métier D1 : `artikelName` (psaBestellungSpeichern)

  buch.objekte = objekte;
  buch.leer = !objekte.length;
  buch.kennzahlen = [
    { label: "Mitarbeiter im Buch", wert: objekte.filter((o) => o.art === "mitarbeiter").length },   // P048-2 : la Kennzahl dit ce que la feuille montre (le Fokus filtre la boucle des personnes)
    { label: "Dokumente abgelaufen", wert: abgelaufenN },
    { label: "Dokumente fällig", wert: faelligN, sub: `binnen ${tagen(dokTage)}` },
    { label: "Pflichtdokumente fehlend", wert: pflichtFehltN },
    { label: "Urlaubstage", wert: urlaubTage, ...(freiTage ? { sub: `+ ${freiTage} ${NICHT_VOM_KONTO}` } : {}) },   // paie G5 : la Kennzahl ne compte que ce que le compte débite (hier : « Unbezahlt frei », « Fortbildung », « Sonstiges » en plus)
    ...(mitGesundheit ? [{ label: "Kranktage", wert: krankTage }] : []),
    // 16.10.2026 · BUGS-947 S114-8 — DEUX KENNZAHLEN COMPTAIENT TOUTE LA
    // MAISON ET TOUS LES TEMPS. « AU fehlend » balayait `ohneAU` entier et
    // « Antraege offen » tout `sonstige` : ni fokus, ni periode. Les
    // Auffaelligkeiten et la liste `offen`, elles, ne portent que la personne
    // retenue et la periode documentee. Un livre tire sur un homme annoncait
    // donc en tete les AU manquantes de tous les autres. Les deux chiffres se
    // tiennent desormais DANS les boucles qui poussent les items.
    ...(mitGesundheit ? [{ label: "AU fehlend", wert: auFehltN }] : []),
    { label: "Anträge offen", wert: antragOffenN },
  ];
  buch.hinweise.push("Aufenthaltstitel und medizinische Unterlagen erscheinen nur als Art und Datum — nie mit Inhalt.");
  if (!mitGesundheit) buch.hinweise.push("Fassung ohne Gesundheitsangaben: Krankheit, AU und medizinische Unterlagen sind für dieses Profil ausgeblendet.");
  const abgelaufenAm = (tag) => dokumente.filter((d) => fokusPasst(fokus, nameVon(d))).filter((d) => { const a = ablaufVon(d); return a && a < tag; }).length;   // P048-2 : Eröffnung/Schluss suit le Fokus
  // S115-1 : ouvert AU JOUR dit, et non « encore ouvert aujourd'hui ».
  const OFFEN_STATUS = /beantragt|offen|eingereicht/i;
  const antragOffenAm = (tag) => sonstige.filter((a) => fokusPasst(fokus, a.name)).filter((a) => {   // P048-2 : idem
    const auf = dat(a, "createdAt", "ts");
    if (!auf || auf > tag) return false;
    const zu = dat(a, "entschiedenAm", "bearbeitetAm");
    if (zu) return zu > tag;
    return OFFEN_STATUS.test(String(a.status));
  }).length;
  buch.eroeffnung = [
    { posten: "Dokumente abgelaufen", anfang: abgelaufenAm(spanne.von), ende: abgelaufenAm(spanne.bis <= stichtag ? spanne.bis : stichtag) },
    // 16.10.2026 · BUGS-947 S115-1 — « OUVERT AU DÉBUT » SE MESURAIT AVEC LE
    // STATUT D'AUJOURD'HUI. Deux fautes dans la même ligne :
    //  ① une demande déposée AVANT la période et décidée PENDANT disparaissait
    //     du compte d'ouverture — elle était bien ouverte au matin du premier
    //     jour, et le livre annonçait qu'elle ne l'était pas, donc l'écart
    //     « anfang → ende » ne racontait plus le mouvement de la période ;
    //  ② une demande SANS DATE comptait comme ouverte au début : `"" < von`
    //     est vrai. Un objet qu'on ne sait pas situer n'était pas ouvert ce
    //     jour-là, on ne sait simplement pas.
    // « Ouvert au jour T » se mesure donc à T : déposée (et DATÉE) au plus
    // tard T, et pas encore décidée à T — la date de décision décide, le
    // statut n'étant que son reflet d'aujourd'hui.
    { posten: "Anträge ohne Entscheidung", anfang: antragOffenAm(spanne.von), ende: antragOffenAm(spanne.bis) },
  ];
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: VW_DOMAENEN, aktionName });
  buch.anlagen = anlagenSammeln(anlagen);
  return { buch, maskieren: [] };
}
