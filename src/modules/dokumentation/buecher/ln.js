// ============================================================
//  LE LN-BUCH — le chantier et ses Leistungsnachweise (12.09.2026). Pur.
//
//  Concept §4.9 : Soll = les Schichten mit Nachweispflicht ; Ist = angefordert
//  (an wen, Mahnungen), eingereicht (von wem, par quelle voie), akzeptiert ou
//  abgelehnt, zugeordnet (Rechnung). Offen am Ende, LN-Quote et RE-Quote.
//
//  RIEN NE SE RECALCULE : le volet LN d'un chantier est
//  `dateien/logic.js#postfachLn` (le même que le Baustellen-Postfach).
// ============================================================
import { postfachLn } from "../../dateien/logic.js";
import { isoDay } from "../../../lib/dates.js";
import {
  neuesBuch, objekt, tabelle, postenTabelle, auffaelligkeit, tageZwischen,
  stichtagVon, fokusPasst, tagVon, tagLabel, imZeitraum, euro, clean, jaNein,
  korrekturenAus, anlage, anlagenSammeln, monatLabelDe, nachMonat, schwelle,
 tagen } from "./_gemeinsam.js"; import { anzahlText } from "../../../lib/format.js"; import { lnAnfrageErfuellt, lnAnfrageMaErfuelltAn } from "../../ln/anfrageErfuellt.js";

export const LN_DOMAENEN = ["ln", "lnanfrage", "lnklaerung", "sakra", "rechnung"];

const dat = (x, ...felder) => { for (const f of felder) { const t = tagVon(x && x[f]); if (t) return t; } return ""; };

/**
 *  @param welt  { weeks, lnState, anfragen, klaerung, rechnungZuordnung, rechnreg, verlauf }
 */
export function lnbuch(welt, { spanne, schwellen = {}, fokus = "", jetzt = new Date(), aktionName = (c) => c } = {}) {
  const buch = neuesBuch({ abteilungId: "ln", spanne });
  const stichtag = stichtagVon(spanne, jetzt); const lnFehltAm = (t) => !t.ln && t.datum <= stichtag;   // A6 23.12 : la règle de la clôture (l. « ende ») vaut aussi pour les lignes et la tuile — un jour à venir ne manque pas
  const lnState = welt.lnState || {};
  const anfragen = (welt.anfragen || []).filter(Boolean);
  const klaerung = (welt.klaerung || []).filter(Boolean);
  const zuordnung = welt.rechnungZuordnung || {};
  const lnTage = schwelle(schwellen.lnTage, 7); const anfOffen = (a) => /offen|angefordert/i.test(String(a.status)) && !(lnAnfrageMaErfuelltAn() && lnAnfrageErfuellt(a, lnState));   // NUIT 1121 (M8.lnw), sous ln:anfrage_ma_erfuellt_1121 (AUS : le statut du magasin seul, comme avant) : « offen » au magasin mais Nachweis arrivé APRÈS la demande = elle a sa réponse (le dépôt du Mitarbeiter ne referme pas le magasin)
  const problemTage = schwelle(schwellen.problemTage, 7);

  // ---- par chantier : les jours de la période, LN et RE ----
  const jeBs = new Map();
  // 16.10.2026 · BUGS-947 JOSAN-V2-F11 — L'OUVERTURE VALAIT TOUJOURS ZERO.
  // `jeBs` ne porte QUE les jours DE la période (le filtre `imZeitraum` juste
  // dessous) : un compte des jours « <= von » moins les jours « == von » ne
  // pouvait donc JAMAIS atteindre un jour d'avant. Le livre annonçait « 0
  // Leistungsnachweise fehlend » à l'ouverture de n'importe quelle période,
  // même avec deux cents nachweis manquants derrière elle.
  // On compte donc les jours d'AVANT au passage, là où on les voit encore —
  // et seulement jusqu'au jour de production, comme le fait la clôture
  // (`ende` plafonne à `stichtag`) : une Schicht qui n'a pas eu lieu ne porte
  // pas un nachweis manquant.
  let vorher = 0;
  for (const week of welt.weeks || []) {
    if (!week || !Array.isArray(week.blocks)) continue;
    week.blocks.forEach((b, bi) => {
      if (!b) return;
      const titel = ((b.titles || []).find(Boolean)) || `Baustelle ${bi + 1}`;
      if (!fokusPasst(fokus, titel, (b.days || []).map((d) => d && d.anr).join(" "))) return;
      let volet;
      try { volet = postfachLn(week, bi, lnState); } catch { return; }
      for (const t of volet.tage || []) {
        const iso = t.dd ? isoDay(t.dd) : "";
        // JOSAN-V2-F11 : le fokus est déjà tranché pour ce bloc (plus haut),
        // donc ce compte porte exactement le même périmètre que le livre.
        if (iso && iso < spanne.von && iso <= stichtag && !t.storniert && !t.ln) vorher++;
        if (!imZeitraum(iso, spanne)) continue;
        const key = `${week.tag}|${bi}|${t.d}`;
        const rec = lnState[key] || null;
        const re = zuordnung[key] || null;
        if (!jeBs.has(titel)) jeBs.set(titel, { titel, tage: [], anr: new Set(), keys: new Set() });
        const B = jeBs.get(titel);
        B.keys.add(key);
        if (t.anr) B.anr.add(t.anr);
        B.tage.push({ key, datum: iso, anr: t.anr, uhrzeit: t.uhrzeit, status: t.status, storniert: !!t.storniert, ln: !!t.ln, re: !!t.re,
          lnStatus: t.lnStatus || "", lnHerkunft: t.lnHerkunft || "", lnName: t.lnName || "", lnDatei: t.lnDatei, rec,
          rechnung: re ? `${re.nr || "—"}${re.betrag != null ? " · " + euro(re.betrag) : ""}${re.zrVon ? " · " + tagLabel(tagVon(re.zrVon)) + "–" + tagLabel(tagVon(re.zrBis)) : ""}` : "" });
      }
    });
  }

  const objekte = [];
  const auff = [];
  const offen = [];
  const anlagen = [];
  let tageN = 0, lnDa = 0, lnFehlt = 0, reDa = 0, storniertN = 0, anfOffenB = 0, klOffenB = 0;   // mod-dokumentation 8 (11.11.2026) : les « offen » des Baustellen MONTRÉES

  for (const B of [...jeBs.values()].sort((a, b) => a.titel.localeCompare(b.titel))) {
    const tage = B.tage.sort((a, b) => a.datum.localeCompare(b.datum));
    const aktiv = tage.filter((t) => !t.storniert);
    tageN += aktiv.length; storniertN += tage.length - aktiv.length;
    lnDa += aktiv.filter((t) => t.ln).length; lnFehlt += aktiv.filter(lnFehltAm).length; reDa += aktiv.filter((t) => t.re).length;
    const bloecke = [];
    if (spanne.art === "jahr") {
      const monate = nachMonat(tage, (t) => t.datum).map(([mo, l]) => { const a = l.filter((t) => !t.storniert); return { monat: monatLabelDe(mo), tage: a.length, ln: a.filter((t) => t.ln).length, fehlt: a.filter(lnFehltAm).length, re: a.filter((t) => t.re).length, storniert: l.length - a.length }; });
      bloecke.push(tabelle(buch, { titel: "Monat für Monat", spalten: [["Monat", "monat"], ["Einsatztage", "tage", "zahl"], ["LN vorhanden", "ln", "zahl"], ["LN fehlt", "fehlt", "zahl"], ["RE", "re", "zahl"], ["Storniert", "storniert", "zahl"]], objekte: monate }));
    } else {
      bloecke.push(tabelle(buch, { titel: "Tag für Tag", spalten: [["Datum", "datum", "datum"], ["ANR", "anr"], ["Uhrzeit", "uhrzeit"], ["Tag", "_tag"], ["Leistungsnachweis", "_ln"], ["Herkunft", "lnHerkunft"], ["Datei", "lnName"], ["Rechnung erwartet", "_re"], ["Rechnung", "rechnung"]],
        objekte: tage.map((t) => ({ ...t, _tag: t.storniert ? "storniert" : (t.status || "geplant"), _ln: t.storniert ? "entfällt" : t.ln ? `vorhanden${t.lnStatus ? " (" + t.lnStatus + ")" : ""}` : lnFehltAm(t) ? "fehlt" : "noch nicht fällig", _re: t.storniert ? "entfällt" : jaNein(t.re) })) }));
    }
    const meineAnfragen = anfragen.filter((a) => a && (clean(a.titel).toLowerCase() === B.titel.toLowerCase() || (a.anr && B.anr.has(a.anr)) || (a.key && B.keys.has(a.key))) && imZeitraum(dat(a, "createdAt", "ts"), spanne));
    if (meineAnfragen.length) bloecke.push(tabelle(buch, { titel: "Angeforderte Leistungsnachweise", spalten: [["Datum", "_datum", "datum"], ["ANR", "anr"], ["Status", "status"], ["Mahnungen", "_mahn", "zahl"], ["Empfänger", "_empf"], ["Angefordert von", "wer"], ["Erledigt am", "erledigtAm", "datum"]],
      objekte: meineAnfragen.map((a) => ({ ...a, ...(/offen|angefordert/i.test(String(a.status)) && !anfOffen(a) ? { status: "eingereicht" } : {}), _datum: dat(a, "createdAt", "ts"), _mahn: Array.isArray(a.mahnungen) ? a.mahnungen.length : Number(a.mahnungen) || 0, _empf: Array.isArray(a.empfaenger) ? a.empfaenger.map((e) => (e && typeof e === "object" ? e.name : e)).join(", ") : clean(a.empfaenger) })) }));
    const meineKl = klaerung.filter((k) => k && k.key && B.keys.has(k.key) && imZeitraum(dat(k, "ts", "createdAt", "frageTs"), spanne));
    if (meineKl.length) bloecke.push(tabelle(buch, { titel: "Klärungsfälle", spalten: [["Datum", "_datum", "datum"], ["Status", "status"], ["Frage", "frage"], ["Antwort", "antwort"], ["Von", "antwortVon"], ["Entscheidung", "entscheidung"]], objekte: meineKl.map((k) => ({ ...k, _datum: dat(k, "ts", "createdAt", "frageTs") })) }));
    bloecke.push(postenTabelle(`Zusammenfassung ${B.titel}`, [
      ["Einsatztage", aktiv.length], ["Storniert", tage.length - aktiv.length], ["Leistungsnachweise vorhanden", aktiv.filter((t) => t.ln).length], ["Leistungsnachweise fehlend", aktiv.filter((t) => !t.ln).length],
      ["LN-Quote", aktiv.length ? Math.round(100 * aktiv.filter((t) => t.ln).length / aktiv.length) + " %" : "—"], ["Rechnungen erwartet", aktiv.filter((t) => t.re).length],
      ["Rechnungen zugeordnet", tage.filter((t) => t.rechnung).length], ["Anforderungen", meineAnfragen.length], ["Klärungsfälle", meineKl.length],
    ]));
    objekte.push(objekt({ art: "baustelle", id: B.titel, titel: B.titel, untertitel: [B.anr.size ? "ANR " + [...B.anr].join(", ") : "", anzahlText(aktiv.length, "Einsatztag", "Einsatztage")].filter(Boolean).join(" · "), bloecke }));
    for (const t of aktiv) {
      if (t.ln) { if (t.lnDatei) anlagen.push(anlage({ name: t.lnName || `LN ${B.titel} ${tagLabel(t.datum)}`, art: "Leistungsnachweis", datum: t.datum, wer: t.lnHerkunft, dateiId: t.lnDatei, objekt: B.titel })); continue; }
      if (t.datum > stichtag) continue;
      const alter = tageZwischen(t.datum, stichtag);
      if (alter != null && alter > lnTage) auff.push(auffaelligkeit({ regel: "Leistungsnachweis fehlt", objekt: `${B.titel} · ${tagLabel(t.datum)}`, tag: t.datum, seit: t.datum, text: `${anzahlText(alter, "Tag", "Tage")} nach dem Einsatz kein Nachweis (Schwelle ${lnTage}).` }));
      if (t.re) auff.push(auffaelligkeit({ regel: "Abgerechnet ohne Nachweis", objekt: `${B.titel} · ${tagLabel(t.datum)}`, tag: t.datum, seit: t.datum, text: "Rechnung erwartet oder gestellt, aber kein Leistungsnachweis." }));
      offen.push({ was: "Leistungsnachweis fehlt", objekt: `${B.titel} · ${tagLabel(t.datum)}`, seit: t.datum, wer: "LN-Management" });
    }
    for (const a of meineAnfragen) if (anfOffen(a)) { anfOffenB++; const seit = dat(a, "createdAt", "ts"); offen.push({ was: "Anforderung ohne Antwort", objekt: `${B.titel}${a.anr ? " · " + a.anr : ""}`, seit, wer: "LN-Management" }); if ((Array.isArray(a.mahnungen) ? a.mahnungen.length : Number(a.mahnungen) || 0) >= 2) auff.push(auffaelligkeit({ regel: "Anforderung mehrfach gemahnt", objekt: B.titel, tag: seit, seit, text: "Zwei oder mehr Mahnungen ohne Antwort." })); }
    for (const k of meineKl) if (!/abgeschlossen|erledigt/i.test(String(k.status))) { klOffenB++; const seit = dat(k, "ts", "createdAt", "frageTs"); const t = tageZwischen(seit, stichtag); if (t != null && t > problemTage) auff.push(auffaelligkeit({ regel: "Klärungsfall offen", objekt: B.titel, tag: seit, seit, text: `Seit ${tagen(t)} offen (Schwelle ${problemTage}).` })); offen.push({ was: "Klärungsfall offen", objekt: B.titel, seit, wer: k.antwort ? "LN-Management" : "Einsatzleitung" }); }
  }

  buch.objekte = objekte;
  buch.leer = !objekte.length;
  buch.kennzahlen = [
    { label: "Baustellen", wert: jeBs.size },
    { label: "Einsatztage", wert: tageN, sub: storniertN ? `${storniertN} storniert` : "" },
    { label: "Leistungsnachweise vorhanden", wert: lnDa },
    { label: "Leistungsnachweise fehlend", wert: lnFehlt },
    { label: "LN-Quote", wert: tageN ? Math.round(100 * lnDa / tageN) + " %" : "—" },
    { label: "Rechnungen erwartet", wert: reDa },
    { label: "Anforderungen offen", wert: clean(fokus) ? anfOffenB : anfragen.filter(anfOffen).length },
    { label: "Klärungsfälle offen", wert: clean(fokus) ? klOffenB : klaerung.filter((k) => !/abgeschlossen|erledigt/i.test(String(k.status))).length },
  ];
  const fehlendAm = (tag) => [...jeBs.values()].flatMap((B) => B.tage).filter((t) => !t.storniert && !t.ln && t.datum <= tag).length;
  // JOSAN-V2-F11 : `anfang` est le compte des jours d'AVANT la période, tenu
  // au passage dans la boucle ci-dessus. L'ancienne expression soustrayait
  // deux comptes du MÊME ensemble (et son test `tagVon(spanne.von) <
  // spanne.von ? spanne.von : spanne.von` rendait spanne.von des deux côtés) :
  // le résultat était 0 par construction, jamais par mesure.
  // JOSAN-V2-F11 : les DEUX bornes de ce poste sont cumulatives — son libellé
  // dit « bis dahin ». `fehlendAm` ne lit que `jeBs`, donc la clôture ignorait
  // elle aussi tout ce qui manquait avant la période : avec l'ouverture
  // réparée seule, le livre aurait dit « 2 à l'ouverture, 2 à la clôture »
  // alors que deux nachweis de plus manquent entre les deux. Les jours d'avant
  // (`vorher`, déjà plafonnés au jour de production) s'ajoutent donc des deux
  // côtés, et l'écart entre les deux bornes redevient ce que la période a
  // vraiment ajouté.
  buch.eroeffnung = [{ posten: "Leistungsnachweise fehlend (bis dahin)", anfang: vorher, ende: vorher + fehlendAm(spanne.bis <= stichtag ? spanne.bis : stichtag) }];
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: LN_DOMAENEN, aktionName });
  buch.anlagen = anlagenSammeln(anlagen);
  return { buch, maskieren: [] };
}
