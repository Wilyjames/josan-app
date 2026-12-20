// ============================================================
//  LE LOHNBUCH — l'homme et le mois (12.09.2026). Pur.
//
//  Concept §4.7 : Soll (Schichten et Stunden geplant), Ist (Stunden geleistet,
//  Zuschläge, Abwesenheiten, Abzüge), Freigabe, Klärungsfälle, Monatsabschluss,
//  exports. Le Büro reste une paie séparée (Wortlaut 143). Décision ③ : le
//  livre envoyé au Teamleiter est SANS montants (`mitBetraegen: false`) ; les
//  montants vont à la Geschäftsführung et à l'Administrator.
//
//  RIEN NE SE RECALCULE : `welt.monate[monat]` est le résultat de
//  `lohn/logic.js#berechneLohnMonat` (+ `mitAbzuegen`), calculé par le lecteur
//  exactement comme l'écran Lohn-Monat le fait ; ce livre le RELIT.
// ============================================================
import {
  neuesBuch, objekt, tabelle, postenTabelle, auffaelligkeit, tageZwischen,
  stichtagVon, fokusPasst, tagVon, tagLabel, imZeitraum, euro, fmtH, clean, rund2, summe,
  korrekturenAus, monateDer, monatLabelDe, schwelle,
} from "./_gemeinsam.js"; import { anzahlText } from "../../../lib/format.js";

export const LOHN_DOMAENEN = ["lohn", "abschluss", "buero"];

const roh = (v, mit) => (mit ? v : null); const tagen = (n) => `${n} ${Number(n) === 1 ? "Tag" : "Tagen"}`; const dez = (n) => String(n == null ? "" : typeof n === "number" && Number.isFinite(n) ? Math.round(n * 100) / 100 : n).replace(".", ",");   /* LOT K 6 (11.11.2026) · audit n°14/15 : mêmes règles que `tagen` / `dez` de buecher/_gemeinsam.js sur les branches de l'audit Dokumentation — posées ICI pour ne pas toucher _gemeinsam.js (collision de fusion) ; à remplacer par l'import une fois ces branches fusionnées */ const katH = (h) => `${String(rund2(h)).replace(".", ",")} h`;   // audit2 métier D3 (10.11.2026) : la colonne « euro » formate elle-même — un montant DÉJÀ formaté y sortait « — » ; `katStunden` est en HEURES (lohn/logic.js : « heures PAYÉES (h) »), pas en minutes
const FREIGEGEBEN = /freigegeben/i;

/**
 *  @param welt      { monate: { [YYYY-MM]: lohnRes }, freigaben: {schluessel → rec}, klaerung: [], abschluss: {monat → rec},
 *                     bueroAbschluss: {monat → rec}, buero: [], verlauf, mitarbeiter: [] }
 *  @param optionen  { spanne, schwellen, fokus, jetzt, aktionName, mitBetraegen }
 */
export function lohnbuch(welt, { spanne, schwellen = {}, fokus = "", jetzt = new Date(), aktionName = (c) => c, mitBetraegen = true } = {}) {
  const buch = neuesBuch({ abteilungId: "lohn", spanne });
  const stichtag = stichtagVon(spanne, jetzt);
  const monate = monateDer(spanne);
  const heuteMonat = stichtag.slice(0, 7);
  const problemTage = schwelle(schwellen.problemTage, 7);
  const freigaben = Object.values(welt.freigaben || {}).filter(Boolean);
  const klaerung = (welt.klaerung || []).filter(Boolean);
  const abschluss = welt.abschluss || {};
  const bueroAbschluss = welt.bueroAbschluss || {};
  const buero = (welt.buero || []).filter(Boolean);

  // ---- par homme, à travers les mois de la période ----
  const jeMa = new Map();
  for (const monat of monate) {
    const res = (welt.monate || {})[monat];
    if (!res || !Array.isArray(res.rows)) continue;
    for (const A of res.rows) {
      const name = clean(A.name);
      if (!name || !fokusPasst(fokus, name)) continue;
      if (!jeMa.has(name)) jeMa.set(name, []);
      jeMa.get(name).push({ monat, A });
    }
  }
  const gleichePerson = (maId, andereId, name, andererName) => (maId && andereId ? andereId === maId : clean(andererName).toLowerCase() === name.toLowerCase());   // m1/ba-04 (FAUTE M2 lohn.md:108) : deux identifiants → eux seuls décident ; le nom reste le repli d'une ligne sans identifiant
  const freigabeVon = (monat, name, maId) => freigaben.find((f) => f && clean(f.monat) === monat && gleichePerson(maId, f.mitarbeiterId, name, f.name)) || null;
  const klaerungVon = (monat, name) => klaerung.filter((k) => k && clean(k.monat) === monat && clean(k.name).toLowerCase() === name.toLowerCase());
  // 16.10.2026 · BUGS-947 S112-8 — `null === null` ATTRIBUAIT LES HEURES DE
  // BUREAU D'AUTRUI. Quand la ligne de paie ne porte pas d'identifiant, `maId`
  // vaut `null` ; `b.maId === maId` etait alors VRAI pour chaque ecriture de
  // bureau dont le `maId` est aussi `null`, et les heures d'inconnus
  // s'additionnaient sur cette personne. Le test d'identifiant exige donc que
  // les deux cotes existent ; le nom, lui, reste le second chemin.
  // (Demande des donnees inhabituelles : une ligne de paie sans identifiant.)
  const bueroVon = (monat, maId, name) => buero.filter((b) => b && String(b.datum || "").slice(0, 7) === monat
    && gleichePerson(maId, b.maId, name, b.maName));   // un homonyme (autre maId) ne prête plus ses heures de bureau

  const objekte = [];
  const auff = [];
  const offen = [];
  let stundenGesamt = 0, bruttoGesamt = 0, bueroGesamt = 0, freigegebenN = 0, zeilenN = 0, abzuegeGesamt = 0;

  for (const [name, liste] of [...jeMa.entries()].sort((a, b) => a[0].localeCompare(b[0], "de"))) {
    const bloecke = [];
    const monatsZeilen = [];
    for (const { monat, A } of liste) {
      const maId = A.mitarbeiterId || A.maId || null;
      const fr = freigabeVon(monat, name, maId);
      const kl = klaerungVon(monat, name);
      const bu = bueroVon(monat, maId, name);
      const bueroStd = rund2(summe(bu, (b) => b.stunden));
      const frei = !!(fr && FREIGEGEBEN.test(String(fr.status)));
      const brutto = Number(A.bruttoGerundet != null ? A.bruttoGerundet : A.brutto) || 0;
      const abzuege = rund2(summe(A.abzugPositionen || A.abzuege || [], (x) => x.betrag)); const abzNichtGelesen = (((welt.monate || {})[monat] || {}).abzuegeNichtGelesen) || null;   // M3 08.12 (audit Lohn n°12) : une lecture tombée ne s'écrit pas « 0,00 € »
      // ------------------------------------------------------------
      //  16.10.2026 · BUGS-947 S113-1 — UNE SEMAINE PORTAIT LES CHIFFRES DU
      //  MOIS. `A` est la ligne MENSUELLE du moteur de paie, et ses totaux
      //  partaient entiers dans les Kennzahlen quelle que soit la periode :
      //  sous un en-tete « KW 37 », la maison lisait les heures et le brutto de
      //  tout septembre. Seule la table des Einsaetze etait filtree, si bien
      //  que l'ecran se contredisait lui-meme — six jours en liste, un mois en
      //  chiffres.
      //  Pour une semaine ou un jour, les heures et le brutto se refont donc
      //  sur les Einsaetze RETENUS, par la meme lecture que la table.
      //  LES ABZUEGE, ELLES, NE SE DECOUPENT PAS : elles vivent sur le mois
      //  (`A.abzugPositionen`), et aucun Einsatz ne porte sa part. On ne les
      //  repartit donc pas au prorata — ce serait inventer un chiffre — et on
      //  ne les tait pas : elles restent le total du MOIS, et la Kennzahl le
      //  DIT (voir `buch.kennzahlen`, plus bas).
      // ------------------------------------------------------------
      const teilZeitraum = spanne.art === "woche" || spanne.art === "tag";
      const imZr = (A.rows || []).filter((e) => e && imZeitraum(e.date || e.datum || "", spanne));
      const betragVon = (e) => (e.L ? (e.L.brutto != null ? e.L.brutto
        : e.L.gesamt != null ? e.L.gesamt : e.L.betrag) : null);
      stundenGesamt += teilZeitraum ? summe(imZr, (e) => e.net) : (Number(A.netMin) || 0);
      bruttoGesamt += teilZeitraum ? summe(imZr, betragVon) : brutto;
      // S113-1 : les heures de bureau sont DATEES (`b.datum`), elles se
      // decoupent donc, contrairement aux Abzuege. La Kennzahl suit la periode.
      bueroGesamt += teilZeitraum
        ? rund2(summe(bu.filter((b) => imZeitraum(b.datum, spanne)), (b) => b.stunden))
        : bueroStd;
      zeilenN += 1; abzuegeGesamt += abzuege;
      if (frei) freigegebenN += 1;
      monatsZeilen.push({ monat: monatLabelDe(monat), tage: A.count != null ? A.count : (A.rows || []).length, stunden: fmtH(A.netMin || 0), zuschlaege: Object.keys(A.zuschlaege || {}).filter((k) => A.zuschlaege[k] && (A.zuschlaege[k].min || A.zuschlaege[k].eur)).join(", ") || "—",
        kategorien: A.katStunden ? katH(A.katStunden) : "—", buero: bueroStd ? `${dez(bueroStd)} h` : "—",
        brutto: roh(brutto, mitBetraegen), abzuege: roh(abzNichtGelesen ? null : abzuege, mitBetraegen),
        freigabe: frei ? `freigegeben${fr.freigegebenVon ? " von " + fr.freigegebenVon : ""}${fr.ts ? " am " + tagLabel(tagVon(fr.ts)) : ""}` : fr && fr.status ? String(fr.status) : "offen",
        klaerungen: kl.length ? kl.map((k) => k.status || "offen").join(", ") : "—" });
      if (spanne.art !== "jahr") {
        // Le détail du mois : chaque Einsatz compté par la paie.
        // 16.10.2026 · BUGS-947 S113-2 et S113-3 (un seul defaut, cite deux
        // fois) — UNE PRECEDENCE QUI LAISSAIT PASSER UNE LIGNE NULLE. Le test
        // se lisait `(e && imZeitraum(...)) || (spanne.art === "monat")` : dans
        // une periode MENSUELLE, la seconde branche rendait vrai pour une ligne
        // `null`, qui franchissait le filtre et faisait lever le `map` juste
        // dessous sur `e.date`. Le garde `e &&` vaut desormais pour les DEUX
        // branches. (Demande une entree inhabituelle : le moteur de paie ne
        // produit normalement pas de ligne nulle.)
        const einsaetze = (A.rows || []).filter((e) => e
          && (spanne.art === "monat" || imZeitraum(e.date || e.datum || "", spanne)));
        if (einsaetze.length) {
          bloecke.push(tabelle(buch, { titel: `Einsätze ${monatLabelDe(monat)}`, spalten: [["Datum", "_datum", "datum"], ["Baustelle", "baustelle"], ["Funktion", "funktion"], ["Uhrzeit", "uhrzeit"], ["Stunden", "_std"], ["Status", "_status"],
            ...(mitBetraegen ? [["Betrag", "_betrag", "euro"]] : [])],
            objekte: einsaetze.map((e) => ({ ...e, _datum: e.date instanceof Date ? e.date.toISOString() : (e.date || e.datum || ""), _std: fmtH(e.net || 0),
              _status: (e.wirk && e.wirk.label) || (e.durchgefuehrt ? "durchgeführt" : "geplant"), _betrag: e.L ? (e.L.brutto != null ? e.L.brutto : e.L.gesamt != null ? e.L.gesamt : e.L.betrag) : null })) }));
        }
        if (bu.length) bloecke.push(tabelle(buch, { titel: `Büro-Stunden ${monatLabelDe(monat)} (eigene Abrechnung)`, spalten: [["Datum", "datum", "datum"], ["Von", "von"], ["Bis", "bis"], ["Stunden", "stunden", "zahl"], ["Notiz", "notiz"], ["Erfasst von", "akteur"]], objekte: bu }));
        if (kl.length) bloecke.push(tabelle(buch, { titel: `Klärungsfälle ${monatLabelDe(monat)}`, spalten: [["Datum", "_datum", "datum"], ["Status", "status"], ["Frage", "frage"], ["Antwort", "antwort"], ["Entscheidung", "entscheidung"], ["Von", "_von"]],
          objekte: kl.map((k) => ({ ...k, _datum: k.frageTs || k.ts || k.createdAt || "", _von: k.antwortVon || k.von || "" })) }));
      }
      const posten = [
        ["Einsatztage", A.count != null ? A.count : (A.rows || []).length], ["Stunden (Einsätze)", fmtH(A.netMin || 0) + " h"],
        ["Ausfall bezahlt", A.ausfallMin ? fmtH(A.ausfallMin) + " h" : "—"], ["Kategorien (Urlaub, Krank, Feiertag, UP)", A.katStunden ? katH(A.katStunden) : "—"],
        ["Büro-Stunden (separate Abrechnung)", bueroStd ? dez(bueroStd) + " h" : "—"],
        ...(mitBetraegen ? [["Grundlohn", euro(A.grund || 0)], ["Zuschläge", euro(A.zuschlagSum || 0)], ["Kategorien (Betrag)", euro(A.katBetrag || 0)], ...(+A.mindest ? [["Aufstockung 8 h", euro(A.mindest)]] : []), ...(+A.azkAuszahlung ? [["AZK-Geld (Abbau + Aufbau Vormonat − einbehaltener Aufbau)", euro(A.azkAuszahlung)]] : []), ...(+A.ausgleich ? [["Ausgleich Vormonat", euro(A.ausgleich)]] : []), ["VMA", A.vmaTage ? `${anzahlText(A.vmaTage, "Tag", "Tage")} · ${euro(A.vma || 0)}` : "—"], ["Abzüge", abzNichtGelesen ? `Abzüge nicht gelesen (${abzNichtGelesen.join(", ")})${abzuege ? ` — gelesen: ${euro(abzuege)}` : ""}` : euro(abzuege)], ["Brutto", euro(brutto)]] : []),
        ["Freigabe", monatsZeilen[monatsZeilen.length - 1].freigabe],
        ["Klärungsfälle", kl.length ? `${kl.length} (${kl.filter((k) => !/frei|abgeschlossen|erledigt/i.test(String(k.status))).length} offen)` : "keine"],
      ];
      bloecke.push(postenTabelle(`${monatLabelDe(monat)} — ${name}`, posten));
      // Règles
      const monatVorbei = monat < heuteMonat;
      const obj = `${name} · ${monatLabelDe(monat)}`;
      if (monatVorbei && !frei) { auff.push(auffaelligkeit({ regel: "Lohn-Freigabe fehlt", objekt: obj, tag: `${monat}-01`, seit: `${monat}-01`, text: "Der Monat ist vorbei, der Lohn ist nicht freigegeben." })); offen.push({ was: "Lohn-Freigabe fehlt", objekt: obj, seit: `${monat}-01`, wer: "Lohnbuchhaltung" }); }
      for (const k of kl) {
        if (/frei|abgeschlossen|erledigt/i.test(String(k.status))) continue;
        const seit = tagVon(k.frageTs || k.ts || k.createdAt);
        const t = tageZwischen(seit, stichtag);
        if (t != null && t > problemTage) auff.push(auffaelligkeit({ regel: "Klärungsfall offen", objekt: obj, tag: seit, seit, text: `Seit ${tagen(t)} ohne Abschluss (Schwelle ${problemTage}): ${clean(k.frage).slice(0, 80)}` }));
        offen.push({ was: "Klärungsfall offen", objekt: obj, seit, wer: k.antwort ? "Lohnbuchhaltung" : "Einsatzleitung" });
      }
    }
    if (spanne.art === "jahr" || liste.length > 1)
      bloecke.unshift(tabelle(buch, { titel: "Monat für Monat", spalten: [["Monat", "monat"], ["Einsatztage", "tage", "zahl"], ["Stunden", "stunden"], ["Zuschläge", "zuschlaege"], ["Kategorien", "kategorien"], ["Büro", "buero"],
        ...(mitBetraegen ? [["Brutto", "brutto", "euro"], ["Abzüge", "abzuege", "euro"]] : []), ["Freigabe", "freigabe"], ["Klärungen", "klaerungen"]], objekte: monatsZeilen }));
    objekte.push(objekt({ art: "mitarbeiter", id: name, titel: name, untertitel: `${liste.length} Monat(e) · ${fmtH(liste.reduce((s, x) => s + (Number(x.A.netMin) || 0), 0))} h${mitBetraegen ? " · Brutto " + euro(liste.reduce((s, x) => s + (Number(x.A.bruttoGerundet != null ? x.A.bruttoGerundet : x.A.brutto) || 0), 0)) : ""}`, bloecke }));
  }

  // ---- les mois : clôture Lohn et Büro ----
  const monatsZeilen = monate.map((m) => {
    const a = abschluss[m], b = bueroAbschluss[m];
    const res = (welt.monate || {})[m];
    return { monat: monatLabelDe(m), status: (a && a.status) || "offen", durch: (a && (a.akteur || a.geschlossenVon)) || "", am: a && (a.ts || a.geschlossenAm) ? tagVon(a.ts || a.geschlossenAm) : "",
      bueroStatus: (b && b.status) || "offen", mitarbeiter: res && res.rows ? res.rows.length : 0,
      freigegeben: res && res.rows ? res.rows.filter((A) => { const f = freigabeVon(m, clean(A.name), A.mitarbeiterId || A.maId); return f && FREIGEGEBEN.test(String(f.status)); }).length : 0 };
  });
  objekte.push(objekt({ art: "monate", id: "monate", titel: "Monatsabschluss (Lohn und Büro)", bloecke: [tabelle(buch, { titel: "", spalten: [["Monat", "monat"], ["Lohn-Monat", "status"], ["Durch", "durch"], ["Am", "am", "datum"], ["Büro-Monat", "bueroStatus"], ["Mitarbeiter", "mitarbeiter", "zahl"], ["Freigegeben", "freigegeben", "zahl"]], objekte: monatsZeilen })] }));
  for (const m of monate) {
    if (m >= heuteMonat) continue;
    const a = abschluss[m];
    if (!a || a.status !== "geschlossen") { auff.push(auffaelligkeit({ regel: "Monatsabschluss offen", objekt: monatLabelDe(m), tag: `${m}-01`, seit: `${m}-01`, text: "Der Lohn-Monat ist vorbei und nicht abgeschlossen." })); offen.push({ was: "Monatsabschluss offen", objekt: monatLabelDe(m), seit: `${m}-01`, wer: "Lohnbuchhaltung" }); }
    const b = bueroAbschluss[m];
    if (!b || b.status !== "geschlossen") offen.push({ was: "Büro-Monat offen", objekt: monatLabelDe(m), seit: `${m}-01`, wer: "Lohnbuchhaltung" });
  }

  buch.objekte = objekte;
  buch.leer = jeMa.size === 0;
  buch.kennzahlen = [
    { label: "Mitarbeiter", wert: jeMa.size },
    { label: "Stunden (Einsätze)", wert: fmtH(stundenGesamt) + " h" },
    { label: "Büro-Stunden", wert: dez(rund2(bueroGesamt)) + " h" },
    // S113-1 : sous une semaine ou un jour, les Abzuege restent les valeurs du
    // MOIS — elles ne se decoupent pas — et la Kennzahl le dit au lieu de les
    // laisser passer pour celles de la periode.
    ...(mitBetraegen ? [{ label: "Brutto", wert: euro(bruttoGesamt) },
      { label: "Abzüge", wert: euro(abzuegeGesamt),
        ...(spanne.art === "woche" || spanne.art === "tag" ? { sub: "Monatswerte" } : {}) }] : []),
    { label: "Freigaben", wert: zeilenN ? `${freigegebenN} von ${zeilenN}` : "—" },
    { label: "Klärungsfälle offen", wert: klaerung.filter((k) => monate.includes(clean(k.monat)) && !/frei|abgeschlossen|erledigt/i.test(String(k.status))).length },
    { label: "Monate abgeschlossen", wert: `${monate.filter((m) => abschluss[m] && abschluss[m].status === "geschlossen").length} von ${monate.length}` },
  ];
  abzLueckenMelden({ buch, welt, monate, auff, mitBetraegen }); if (!mitBetraegen) buch.hinweise.push("Fassung ohne Beträge (Entscheidung ③ vom 12.09.2026): Stunden, Status und Fälle; die Beträge stehen in der Fassung für Geschäftsführung und Administrator.");
  const offenKlaerungAm = (tag) => klaerung.filter((k) => k && tagVon(k.frageTs || k.ts || k.createdAt) <= tag && !/frei|abgeschlossen|erledigt/i.test(String(k.status))).length;
  buch.eroeffnung = [
    { posten: "Klärungsfälle offen", anfang: offenKlaerungAm(spanne.von), ende: offenKlaerungAm(spanne.bis) },
    { posten: "Monate ohne Abschluss (bis dahin)", anfang: monate.filter((m) => m < spanne.von.slice(0, 7) && !(abschluss[m] && abschluss[m].status === "geschlossen")).length, ende: monate.filter((m) => m < heuteMonat && !(abschluss[m] && abschluss[m].status === "geschlossen")).length },
  ];
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: LOHN_DOMAENEN, aktionName });
  buch.anlagen = [];
  return { buch, maskieren: [] };
}

/** M3 08.12 (audit Lohn n°12) — un mois dont les retenues n'ont pas pu être lues (lohnMonateLesen : `abzuegeNichtGelesen`) le DIT :
 *  hinweis, Auffälligkeit, Kennzahl « unvollständig ». En fin de fichier : les lignes citées au-dessus ne bougent pas. */
function abzLueckenMelden({ buch, welt, monate, auff, mitBetraegen }) {
  const abzLuecken = monate.filter((m) => ((welt.monate || {})[m] || {}).abzuegeNichtGelesen);   // M3 08.12 (audit Lohn n°12)
  if (mitBetraegen && abzLuecken.length) {
    buch.hinweise.push(`Abzüge nicht gelesen (${abzLuecken.map(monatLabelDe).join(", ")}): Kraftstoff- oder Fuhrpark-Abzüge konnten beim Erstellen nicht gelesen werden — die Abzüge und die Auszahlung dieser Monate sind unvollständig.`);
    for (const m of abzLuecken) auff.push(auffaelligkeit({ regel: "Abzüge nicht gelesen", objekt: monatLabelDe(m), tag: `${m}-01`, seit: `${m}-01`, text: `Nicht gelesen: ${welt.monate[m].abzuegeNichtGelesen.join(", ")}.` }));
    const k = buch.kennzahlen.find((x) => x.label === "Abzüge"); if (k) k.sub = "unvollständig — nicht gelesen";
  }
}
