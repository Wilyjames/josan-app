// ============================================================
//  C2-EINSTELLEN (23.12.2026) · « DAS ÄNDERT SICH » : chaque ligne remplie devient ancienne valeur → nouvelle, ou une phrase qui dit pourquoi non.
//  PUR. Aucune règle neuve : chaque champ passe par la garde de l'écran où il se saisit d'habitude (eintrittFehler, datevPnrSpeichern…).
//  La personne, la voiture, le chantier se trouvent par la « Kennung der App », JAMAIS par le nom écrit dans la liste.
//  CE QUI NE S'ÉCRIT PAS TOUT SEUL : un départ (la fiche Austritt s'ouvre), un contrat déjà posé et différent (il touche la paie : au Lohn, avec
//  sa date). Une cellule vide ne touche rien.
//  Une ligne rendue : { id, blatt, nr, wer, feld, alt, neu, stand: "aendern" | "gleich" | "fehler" | "hinweis", satz, ziel?, tat? }
// ============================================================
import { datumText, jaNein, tagLesen, zahlLesen } from "./lesen.js";
import { baustellenAdresseFelder } from "../../../lib/baustellen-adresse.js";
import { baustellenBundesland, bundeslandAbStandard, LAENDER } from "../../../lib/feiertageLand.js";
import { eintrittFehler } from "../eintritt.js";
import { VERTRAGSARTEN, vertragVon } from "../../../lib/vertrag.js";
import { wochenstundenEintraege } from "../../../lib/vertragsWochen.js";
import { datevPnrSpeichern } from "../../../lib/datevPersonalnr.js";
import { normCodes } from "../../../lib/funktionsliste.js";
import { AUSWAHL_GRUENDE, auswahlGruendeVon } from "../../unterkunft/entscheidung.js";
import { KOSTEN_WIRKUNG, WIRKUNG_META, kostenmodell } from "../../statistik/logic.js";
import { STANDARDWERTE } from "../../standardwerte/katalog.js";

const s = (v) => String(v ?? "").replace(/\s+/g, " ").trim(), klein = (v) => s(v).toLowerCase(), liste = (x) => (Array.isArray(x) ? x : []);
const LAND_NAMEN = { BW: "Baden-Württemberg", BY: "Bayern", BE: "Berlin", BB: "Brandenburg", HB: "Bremen", HH: "Hamburg", HE: "Hessen", MV: "Mecklenburg-Vorpommern", NI: "Niedersachsen", NW: "Nordrhein-Westfalen", RP: "Rheinland-Pfalz", SL: "Saarland", SN: "Sachsen", ST: "Sachsen-Anhalt", SH: "Schleswig-Holstein", TH: "Thüringen" };
const landVon = (v) => { const t = klein(v); return LAENDER.find((k) => k.toLowerCase() === t || klein(LAND_NAMEN[k]) === t) || null; };
export const UNBEKANNT = "Diese Kennung kennt die App nicht. Es wird nichts geschrieben.";

const finde = (l, k) => (k ? l.find((y) => y && String(y.id) === k) : null) || null;

const PRUEFER = {
  nachweise(z, { verwaltung, sd, heute }, dazu) {
    // « personne|type|pièce » ; pièce vide = aucune pièce le jour de la liste (s'il en est venu une depuis, la plus longue)
    const docs = liste(verwaltung.maDokumente).filter((d) => d && !d.deletedAt), typen = liste(verwaltung.dokumentTypen), [maId, typId, dokId] = z.kennung.split("|").map((x) => x.trim());
    const pers = finde(liste(sd.mitarbeiter), maId), art = finde(typen, typId);
    const d = dokId ? docs.find((x) => x.id === dokId && x.mitarbeiterId === maId) : pers && art ? docs.filter((x) => x.mitarbeiterId === maId && x.typId === typId).sort((a, b) => String(b.ablaufAm || "").localeCompare(String(a.ablaufAm || "")))[0] || { mitarbeiterId: maId, typId } : null;
    const feld = "Gültig bis", a = klein(z.werte.antwort);
    if (!d) return dazu({ feld, stand: "fehler", satz: UNBEKANNT });
    const ma = liste(sd.mitarbeiter).find((m) => m && m.id === d.mitarbeiterId), typ = typen.find((t) => t.id === d.typId), wer = [ma && ma.name, typ && (typ.name || typ.label)].filter(Boolean).join(", ") || z.wer;
    if (!ma) return dazu({ wer, feld, stand: "fehler", satz: "Diese Person steht nicht mehr in den Stammdaten." });
    if (a === "person ist nicht mehr bei uns") return dazu({ wer, feld: "Austritt", stand: "hinweis", satz: "Niemand wird von allein abgemeldet. Bitte den Austritt beim Mitarbeiter eintragen.", ziel: { art: "austritt", id: ma.id, name: ma.name } });
    if (a === "termin steht") return dazu({ wer, feld, stand: "hinweis", satz: "Der Termin steht. Das Datum kommt mit dem neuen Nachweis." });
    if (a && a !== "neuer nachweis liegt vor") return dazu({ wer, feld, stand: "hinweis", satz: `Antwort: „${s(z.werte.antwort)}“. Bitte in der Akte oder im Wochenplan entscheiden, die Liste ändert hier nichts.`, ziel: { art: "akte", id: ma.id, name: ma.name } });
    if (z.werte.neuBis == null) return dazu({ wer, feld, stand: "fehler", satz: "Es fehlt das neue Datum." });
    const t = tagLesen(z.werte.neuBis), alt = String(d.ablaufAm || "").slice(0, 10);
    if (!t) return dazu({ wer, feld, alt: datumText(alt), neu: s(z.werte.neuBis), stand: "fehler", satz: "Das ist kein Datum. Bitte TT.MM.JJJJ schreiben." });
    const x = { wer, feld, alt: datumText(alt), neu: datumText(t) };
    if (t === alt) return dazu({ ...x, stand: "gleich" });
    if (t < heute) return dazu({ ...x, stand: "fehler", satz: "Dieses Datum ist schon vorbei." });
    if (alt && t < alt) return dazu({ ...x, stand: "fehler", satz: "In der App steht schon ein späteres Datum." });
    dazu({ ...x, stand: "aendern", satz: "Der Nachweis gilt danach als noch nicht kontrolliert, bis jemand das Papier geprüft hat.", tat: { art: "nachweis", id: d.id || null, mitarbeiterId: d.mitarbeiterId, typId: d.typId, alt: alt || null, neu: t } });
  },

  baustellen(z, { sd, baustellen, heute }, dazu) {
    const w = z.werte, treffer = baustellen.find((b) => b.id === z.kennung), name = treffer && treffer.name;
    if (!name) return dazu({ feld: "Adresse", stand: "fehler", satz: UNBEKANNT });
    if (w.laeuft != null) { const j = jaNein(w.laeuft);
      if (j == null) dazu({ wer: name, feld: "Läuft weiter", neu: s(w.laeuft), stand: "fehler", satz: "Bitte ja oder nein schreiben." });
      else if (!j) dazu({ wer: name, feld: "Läuft weiter", neu: "nein", stand: "hinweis", satz: "Die Baustelle wird nicht von allein archiviert. Das geht bei den Adressen mit „Archivieren“.", ziel: { art: "adressen", name } }); }
    const f = baustellenAdresseFelder(sd, name), neu = { strasse: f.strasse || "", plz: f.plz || "", ort: f.ort || "", land: f.land || "" }; let anders = false, falsch = false;
    for (const k of ["strasse", "plz", "ort"]) if (w[k] != null) { const v = k === "plz" && typeof w[k] === "number" ? String(w[k]).padStart(5, "0") : s(w[k]); if (v !== neu[k]) { neu[k] = v; anders = true; } if (k === "plz" && !/^\d{5}$/.test(v)) falsch = true; }
    const zeile = (x) => [x.strasse, [x.plz, x.ort].filter(Boolean).join(" ")].filter(Boolean).join(", ") || "leer";
    if (falsch) dazu({ wer: name, feld: "Adresse", alt: zeile(f), neu: zeile(neu), stand: "fehler", satz: "Eine Postleitzahl hat fünf Ziffern." });
    else if (anders) dazu({ wer: name, feld: "Adresse", alt: zeile(f), neu: zeile(neu), stand: "aendern", tat: { art: "adresse", name, alt: { strasse: f.strasse || "", plz: f.plz || "", ort: f.ort || "", land: f.land || "" }, neu } });
    else if (["strasse", "plz", "ort"].some((k) => w[k] != null)) dazu({ wer: name, feld: "Adresse", alt: zeile(f), neu: zeile(neu), stand: "gleich" });
    if (w.bundesland != null) { const l = landVon(w.bundesland), alt = baustellenBundesland(sd, name), x = { wer: name, feld: "Bundesland", alt: LAND_NAMEN[alt] || "leer", neu: l ? LAND_NAMEN[l] : s(w.bundesland) };
      if (!l) dazu({ ...x, stand: "fehler", satz: "Dieses Bundesland gibt es nicht." }); else if (l === alt) dazu({ ...x, stand: "gleich" });
      else { const ab = bundeslandAbStandard(new Date(`${heute}T12:00:00`)); dazu({ ...x, stand: "aendern", satz: `Gilt ab ${datumText(ab)}.`, tat: { art: "bundesland", name, alt, neu: l, ab } }); } }
  },

  fahrzeuge(z, { fuhrpark, heute }, dazu) {
    const w = z.werte, fz = finde(liste(fuhrpark.fahrzeuge).filter((x) => x && !x.geloescht), z.kennung);
    if (!fz) return dazu({ feld: "Fahrzeug", stand: "fehler", satz: UNBEKANNT });
    const wer = [fz.kennzeichen, fz.name].filter(Boolean).join(", ");
    if (w.tuevBis != null) { const t = tagLesen(w.tuevBis), alt = String(fz.tuevBis || "").slice(0, 10), x = { wer, feld: "TÜV gültig bis", alt: datumText(alt), neu: t ? datumText(t) : s(w.tuevBis) };
      if (!t) dazu({ ...x, stand: "fehler", satz: "Das ist kein Datum. Bitte TT.MM.JJJJ schreiben." }); else if (t === alt) dazu({ ...x, stand: "gleich" });
      else if (t < heute) dazu({ ...x, stand: "fehler", satz: "Dieses Datum ist schon vorbei." });
      else dazu({ ...x, stand: "aendern", tat: { art: "tuev", id: fz.id, alt: alt || null, neu: t } }); }
    if (w.versNr != null || w.versBis != null) {
      const v = liste(fuhrpark.versicherungen).filter((x) => x && x.fahrzeugId === fz.id && !x.geloescht).sort((a, b) => String(b.bis || b.von || "").localeCompare(String(a.bis || a.von || "")))[0] || null;
      const altNr = s(v && v.versicherungsnummer), altBis = String((v && v.bis) || "").slice(0, 10), nr = w.versNr != null ? s(w.versNr) : altNr, bis = w.versBis != null ? tagLesen(w.versBis) : altBis;
      const wort = (n, b) => (n ? `${n}${b ? `, bis ${datumText(b)}` : ""}` : "leer"), x = { wer, feld: "Versicherung", alt: wort(altNr, altBis), neu: wort(nr, bis) };
      if (bis == null) dazu({ ...x, neu: s(w.versBis), stand: "fehler", satz: "Das Ende der Versicherung ist kein Datum. Bitte TT.MM.JJJJ schreiben." });
      else if (!nr) dazu({ ...x, stand: "fehler", satz: "Es fehlt die Versicherungsnummer." });
      else if (nr === altNr && bis === altBis) dazu({ ...x, stand: "gleich" });
      else if (w.versBis != null && bis < heute) dazu({ ...x, stand: "fehler", satz: "Dieses Datum ist schon vorbei." });
      else if (v && v.von && bis && bis < String(v.von).slice(0, 10)) dazu({ ...x, stand: "fehler", satz: "Das Ende liegt vor dem Beginn der Versicherung." });
      else dazu({ ...x, stand: "aendern", tat: { art: "versicherung", id: v ? v.id : null, fahrzeugId: fz.id, alt: { nr: altNr, bis: altBis || null }, neu: { nr, bis: bis || null } } }); }
  },

  mitarbeiter(z, { sd, verwaltung, heute, nummern }, dazu) {
    const w = z.werte, m = finde(liste(sd.mitarbeiter), z.kennung);
    if (!m) return dazu({ feld: "Mitarbeiter", stand: "fehler", satz: UNBEKANNT });
    const wer = m.name;
    if (w.nochDa != null) { const j = jaNein(w.nochDa);
      if (j == null) dazu({ wer, feld: "Noch bei uns", neu: s(w.nochDa), stand: "fehler", satz: "Bitte ja oder nein schreiben." });
      else if (!j) return dazu({ wer, feld: "Austritt", stand: "hinweis", satz: "Niemand wird von allein abgemeldet. Bitte den Austritt beim Mitarbeiter eintragen. Die übrigen Angaben dieser Zeile werden nicht übernommen.", ziel: { art: "austritt", id: m.id, name: m.name } }); }
    if (w.funktion != null) { const alt = liste((verwaltung.maFunktionen || {})[m.id]), c = normCodes([s(w.funktion)])[0], x = { wer, feld: "Funktion", alt: alt.join(", ") || "leer" };
      if (!c) dazu({ ...x, neu: s(w.funktion), stand: "fehler", satz: "Diese Funktion steht nicht im Katalog." });
      else if (alt.includes(c)) dazu({ ...x, neu: x.alt, stand: "gleich" });
      else dazu({ ...x, neu: [...alt, c].join(", "), stand: "aendern", satz: alt.length ? "Die Funktion kommt dazu, die anderen bleiben." : "", tat: { art: "funktion", id: m.id, alt, neu: [...alt, c] } }); }
    if (w.eintritt != null) { const t = tagLesen(w.eintritt), alt = String(m.eintritt || "").slice(0, 10), x = { wer, feld: "Eintritt", alt: datumText(alt), neu: t ? datumText(t) : s(w.eintritt) }, fe = t ? eintrittFehler(t, heute) : "Das ist kein Datum. Bitte TT.MM.JJJJ schreiben.";
      dazu(t && t === alt ? { ...x, stand: "gleich" } : fe ? { ...x, stand: "fehler", satz: fe } : { ...x, stand: "aendern", tat: { art: "fiche", id: m.id, feld: "eintritt", alt: m.eintritt || "", neu: t } }); }
    if (w.vertrag != null) { const v = VERTRAGSARTEN.find((a) => klein(a.label) === klein(w.vertrag) || a.id === s(w.vertrag)), alt = vertragVon(m), x = { wer, feld: "Vertragsart", alt: alt ? alt.label : "leer", neu: v ? v.label : s(w.vertrag) };
      if (!v) dazu({ ...x, stand: "fehler", satz: "Diese Vertragsart gibt es nicht." }); else if (alt && alt.id === v.id) dazu({ ...x, stand: "gleich" });
      else if (m.vertrag) dazu({ ...x, stand: "hinweis", satz: "Es steht schon ein anderer Vertrag. Ein Wechsel braucht sein Datum, bitte in der Lohnabrechnung eintragen." });
      else dazu({ ...x, stand: "aendern", tat: { art: "fiche", id: m.id, feld: "vertrag", alt: "", neu: v.id } }); }
    if (w.stunden != null) { const n = zahlLesen(w.stunden), e = wochenstundenEintraege(sd, m.id), alt = e.length ? e[e.length - 1].stunden : null, h = (q) => (q == null ? "leer" : `${q.toLocaleString("de-DE")} Std.`), x = { wer, feld: "Stunden je Woche", alt: h(alt), neu: n == null ? s(w.stunden) : h(n) }, ab = `${heute.slice(0, 7)}-01`;
      if (!(n > 0 && n <= 60)) dazu({ ...x, stand: "fehler", satz: "Bitte eine Zahl zwischen 1 und 60 schreiben." }); else if (n === alt) dazu({ ...x, stand: "gleich" });
      else dazu({ ...x, stand: "aendern", satz: `Gilt ab ${datumText(ab)}.`, tat: { art: "stunden", id: m.id, ab, alt: (e.find((q) => q.ab === ab) || {}).stunden ?? null, neu: n } }); }
    if (w.datev != null) { let r = datevPnrSpeichern(sd, m.id, s(w.datev)); if (r.ok && nummern.has(r.wert)) r = { ok: false, hinweis: `Diese Nummer steht schon in Zeile ${nummern.get(r.wert)} der Liste.` }; else if (r.ok) nummern.set(r.wert, z.nr); const alt = s(m.datevPersonalnr), x = { wer, feld: "DATEV-Nummer", alt: alt || "leer", neu: s(w.datev) };
      dazu(!r.ok ? { ...x, stand: "fehler", satz: r.hinweis } : r.wert === alt ? { ...x, stand: "gleich" } : { ...x, stand: "aendern", tat: { art: "fiche", id: m.id, feld: "datevPersonalnr", alt, neu: r.wert } }); }
  },

  preise(z, w, dazu0) {
    const roh = z.werte.wert, k = z.kennung, V = z.werte.istVorschlag;
    const dazu = (x) => dazu0({ wer: z.wer, feld: "Wert", ...x, satz: [V && x.stand === "aendern" ? "Das ist der Vorschlag, ihr habt nichts Eigenes eingetragen." : "", x.satz].filter(Boolean).join(" ") });
    const zeile = (x, alt, neu, zeigen, tat, falsch, satz = "") => dazu({ ...x, alt: zeigen(alt), neu: neu == null ? s(roh) : zeigen(neu), stand: falsch ? "fehler" : gleichWert(alt, neu) ? "gleich" : "aendern", satz: falsch || satz, ...(falsch || gleichWert(alt, neu) ? {} : { tat: { ...tat, alt: alt ?? null, neu } }) });
    const n = zahlLesen(roh), zahl = (e, st = 0) => (q) => (q == null || q === "" ? "leer" : `${Number(q).toLocaleString("de-DE", { minimumFractionDigits: st, maximumFractionDigits: 2 })} ${e}`), positiv = n > 0 ? "" : "Bitte eine Zahl größer als null schreiben.", ungelesen = () => dazu({ neu: s(roh), stand: "fehler", satz: "Der heutige Wert ist gerade nicht lesbar. Bitte später noch einmal versuchen." });

    const sw = STANDARDWERTE.find((d) => d.key === PROBE[k]);
    if (sw) { if (!w.standard) return ungelesen(); const e = w.standard[sw.key], falsch = positiv || (n > sw.max ? `Höchstens ${sw.max.toLocaleString("de-DE")} ${sw.einheit}.` : "");
      return zeile({}, e && e.eigen ? Number(e.wert) : null, n, zahl(sw.einheit, 2), { art: "standardwert", key: sw.key }, falsch, `In der App heißt das „${sw.name}“.`); }
    if (k.startsWith("uk.")) { const f = k.slice(3), g = f.startsWith("auswahlGruende.") ? f.slice(15) : null; if (!w.unterkunft) return ungelesen();
      if (g != null) { if (!AUSWAHL_GRUENDE.includes(g)) return dazu({ stand: "fehler", satz: UNBEKANNT }); const j = jaNein(/^an$/i.test(s(roh)) ? "ja" : /^aus$/i.test(s(roh)) ? "nein" : roh); return zeile({ feld: "Auswahlgrund" }, auswahlGruendeVon(w.unterkunft)[g], j, (q) => (q ? "an" : "aus"), { art: "unterkunft", grund: g }, j == null ? "Bitte an oder aus schreiben." : ""); }
      const e = UK[f]; if (!e) return dazu({ stand: "fehler", satz: UNBEKANNT }); return zeile({}, w.unterkunft[f] ?? null, n, zahl(e, e === "€" ? 2 : 0), { art: "unterkunft", feld: f }, positiv); }
    if (k === "kraftstoff.preis") return zeile({}, w.sd.preis == null || w.sd.preis === "" ? null : Number(w.sd.preis), n, zahl("€ je Liter", 2), { art: "preis" }, positiv || (n > 5 ? "Mehr als 5 € je Liter kann nicht stimmen." : ""));
    if (k.startsWith("material.preis:")) { if (!w.material) return ungelesen(); const name = klein(k.slice(15)), l = liste(w.material.inventar).filter((a) => a && !a.geloescht && klein(a.name) === name);
      if (l.length !== 1) return dazu({ stand: "fehler", satz: l.length ? "Diesen Artikel gibt es im Lager mehrmals. Bitte den Preis dort eintragen." : UNBEKANNT }); return zeile({ feld: "Preis im Lager" }, Number(l[0].preis) > 0 ? Number(l[0].preis) : null, n, zahl("€", 2), { art: "material", id: l[0].id }, positiv); }
    if (k.startsWith("kostenmodell:")) { const kat = k.slice(13), M = w.statistik && kostenmodell(w.statistik.einstellungen), neu = KOSTEN_WIRKUNG.find((x) => x === s(roh) || klein(WIRKUNG_META[x].label) === klein(roh)) || null; if (!M) return ungelesen();
      if (!(kat in M)) return dazu({ stand: "fehler", satz: UNBEKANNT }); return zeile({ feld: "Verteilung der Kosten" }, M[kat], neu, (q) => (WIRKUNG_META[q] || {}).label || "leer", { art: "kostenmodell", kategorie: kat, eigen: !!((w.statistik.einstellungen || {}).kostenmodell || {})[kat] }, neu ? "" : "Diese Art der Verteilung gibt es nicht."); }
    if (k.startsWith("soll.") || k.startsWith("frist.")) { if (!w.regler) return ungelesen(); const r = w.regler.nach(k); if (!r) return dazu({ stand: "fehler", satz: UNBEKANNT }); if (r.heute.nichtGelesen) return ungelesen(); if (!r.darf.ja) return dazu({ alt: r.heute.text, neu: s(roh), stand: "hinweis", satz: r.darf.warum });
      const e = (r.grenzen || {}).einheitText || "", v = n != null && e === "%" && n > 0 && n <= 1 ? n * 100 : n; return zeile({ wer: r.name, feld: k.startsWith("soll.") ? "Ziel" : "Frist" }, r.heute.wert == null ? null : Number(r.heute.wert), v, zahl(e), { art: "regler", id: k }, v != null && gleichWert(r.heute.wert, v) ? "" : w.regler.pruefen(r, v)); }
    dazu({ neu: s(roh), stand: "fehler", satz: UNBEKANNT });
  },
};
const PROBE = { "probe.bett": "nacht", "probe.wechsel": "fahrzeug" };   // les deux annonces de la page « Betriebseinstellungen » vivent dans les Standardwerte (W8)
const UK = { kandidatAbKm: "km", kandidatAbMinuten: "Minuten", tankAufmerksamkeitAbEuro: "€", tankHochAbEuro: "€", maxProNachtEuro: "€" };
const gleichWert = (a, b) => (a == null || b == null ? a == null && b == null : a === b || (typeof a !== "boolean" && Number(a) === Number(b)));

/** welt : { sd, verwaltung, fuhrpark, standard, unterkunft, material, statistik, regler: { nach, pruefen }, baustellen: [{ id, name }] ou null, heute } ; une source non lue = null → sa feuille se refuse. */
const QUELLE = { nachweise: ["verwaltung"], baustellen: ["baustellen"], fahrzeuge: ["fuhrpark"], mitarbeiter: ["verwaltung"], preise: [] };
export function listePruefen(blaetter, welt) {
  return blaetter.map((b) => {
    const fehlt = QUELLE[b.id].some((q) => !welt[q]), out = [];
    if (b.fehler || fehlt) return { ...b, fehler: b.fehler || "Die Daten der App sind gerade nicht lesbar. Bitte später noch einmal versuchen.", aenderungen: [] };
    const gesehen = new Map(), nummern = new Map();
    for (const z of b.zeilen) {
      if (!z.gefuellt) continue;
      const vor = z.kennung && gesehen.get(z.kennung); gesehen.set(z.kennung, z.nr);
      const dazu = (x) => out.push({ id: `${b.id}.${z.nr}.${x.feld}`, blatt: b.id, nr: z.nr, wer: z.wer, alt: "", neu: "", satz: "", bemerkung: s(z.werte.bemerkung), ...x });
      if (!z.kennung) dazu({ feld: "Kennung", stand: "fehler", satz: "Die Kennung dieser Zeile fehlt. Es wird nichts geschrieben." });
      else if (vor) dazu({ feld: "Kennung", stand: "fehler", satz: `Diese Zeile steht doppelt in der Liste (schon in Zeile ${vor}). Nur die erste zählt.` });
      else PRUEFER[b.id](z, { ...welt, nummern }, dazu);
    }
    return { ...b, aenderungen: out };
  });
}
