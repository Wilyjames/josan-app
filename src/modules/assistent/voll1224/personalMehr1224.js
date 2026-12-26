// ============================================================
//  JOSAN · LA VERWALTUNG, LA SUITE (A6, 25.12.2026) : clé `josan:zwilling_eins_1223` (handelnBuero.js, par personal.js).
//  Nachweis : prüfen, löschen. Schutzausrüstung : Artikel anlegen, Bestand und Mindestbestand setzen, Bestellung geliefert. Kosten : eintragen. Dokumenttyp : anlegen, Pflicht.
//  Papierkorb : legen und zurückholen, für alle fünf. Einsatz-Freigabe, Funktionen, Uhrzeit eines Check-ins.
//  La porte est celle de l'écran (verwaltung/repository.js, funktionenRepository.js, antraege/repository.js), après le « Ja » ; chaque aller a son retour (PERSONAL_WIDERRUF).
//  Avant d'écrire, la pièce est relue : changée ou partie, rien ne s'écrit. Un papier de santé ne se touche qu'à l'écran. Un mois clos reste clos (la porte le dit).
// ============================================================
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { selbstLesen } from "../../../lib/assistent/selbstLesen1224.js";
import { personenImSatz } from "../handelnEmpfaenger.js"; import { txt, klein, nein, rufNeu, RUECKNAHME, maVon, stand, orteImSatz } from "../handelnBueroHilfe.js"; import { euro, betragIm } from "./geldHilfe.js";
import { kurz, spanne, grundTrennen, personenLesen, zeitraumLesen, ohneNamen } from "./personalHilfe.js"; import { typGenannt, verwaltungLesen, darf, nichtMein, fehler, nachlesen, wer, rechte, PANNE } from "./personalPapier.js"; import { antraegeLesen, UNGELESEN } from "./personalAbwesenheit.js";

export const MEHR_TUER = Object.freeze({ ANLEGEN: "verwaltungAnlegen", LOESCHEN: "verwaltungLoeschen", HOLEN: "verwaltungZurueckholen", ZAHL: "psaArtikelZahlSetzen", GELIEFERT: "psaBestellungGeliefert", PRUEFEN: "nachweisPruefen", PFLICHT: "dokumentPflichtSetzen", FREIGABE: "einsatzFreigeben", FUNKTION: "funktionenAendern", CHECKIN: "checkinZeitSetzen", VERFALL: "urlaubVerfallAufheben" });
/** Celle-ci n'a pas de retour dans l'app : la carte le dit avant le « Ja ». */
export const AENDERUNG_TUER = "urlaubAenderungEntscheiden";
const lebt = (x) => x && !x.deletedAt, flach = (s) => ` ${klein(s).replace(/ß/gu, "ss").replace(/[^\p{L}\d]+/gu, " ").trim()} `, tag10 = (v) => txt(v).slice(0, 10);
const lager = async () => (await import("../../verwaltung/repository.js")).verwaltungRepository, brauchtGrund = (bsp) => `Es fehlt der Grund. Zum Beispiel: ${bsp}`;

// ---- les cinq sortes de pièces ---------------------------------------------------
/** Une sorte : où elle vit, où elle dort, comment on la nomme, par quelles portes elle part et revient. */
const SORTE = Object.freeze({
  nachweis: { titel: "Nachweis", den: "den Nachweis", liste: (v) => (v.maDokumente || []).filter(lebt), korb: (v) => (v.maDokumente || []).filter((d) => d && d.deletedAt), weg: "dokumentLoeschen", her: "dokumentWiederherstellen", folge: "Die Person bekommt eine Nachricht." },
  artikel: { titel: "Artikel", den: "den Artikel", liste: (v) => (v.psaArtikel || []).filter(lebt), korb: (v) => v.psaArtikelPapierkorb || [], weg: "psaArtikelLoeschen", her: "psaArtikelWiederherstellen", folge: "Der Bestand geht mit und kommt beim Zurückholen wieder." },
  bestellung: { titel: "Bestellung", den: "die Bestellung", liste: (v) => (v.psaBestellungen || []).filter(lebt), korb: (v) => v.psaBestellungenPapierkorb || [], weg: "psaBestellungLoeschen", her: "psaBestellungWiederherstellen", folge: "War sie geliefert, gehen Bestand und Kosten mit zurück." },
  kosten: { titel: "Kosten", den: "die Kosten", liste: (v) => (v.kostenPositionen || []).filter(lebt), korb: (v) => v.kostenPapierkorb || [], weg: "kostenLoeschen", her: "kostenWiederherstellen", folge: "Die Kosten zählen dann nicht mehr in der Statistik." },
  typ: { titel: "Dokumenttyp", den: "den Dokumenttyp", liste: (v) => (v.dokumentTypen || []).filter(lebt), korb: (v) => v.dokumentTypenPapierkorb || [], weg: "dokumentTypLoeschen", her: "dokumentTypWiederherstellen", folge: "Er sperrt dann niemanden mehr im Plan." },
});
const PSA_WORT = /\b(?:psa|schutzausrüstung|artikel)/iu, sorteIm = (s) => (/\bdokument-?(?:typ|art)/iu.test(s) ? "typ" : /\bbestellung/iu.test(s) ? "bestellung" : /\b(?:kosten\p{L}*|ausgabe)(?![\p{L}])/iu.test(s) ? "kosten" : PSA_WORT.test(s) ? "artikel" : "nachweis");
const artikelName = (a) => [txt(a.name), txt(a.groesse) && `Größe ${txt(a.groesse)}`].filter(Boolean).join(" ");
const nameVon = (sorte, x, v, leute) => {
  if (sorte === "nachweis") { const t = (v.dokumentTypen || []).find((y) => y.id === x.typId), m = leute.find((y) => txt(y.id) === txt(x.mitarbeiterId)); return `${t ? txt(t.name) : "Nachweis"}${m ? ` von ${txt(m.name)}` : ""}${x.ablaufAm ? `, gültig bis ${anzeigeTag(tag10(x.ablaufAm))}` : ""}`; }
  if (sorte === "artikel") return artikelName(x); if (sorte === "typ") return txt(x.name);
  if (sorte === "bestellung") return `${x.menge} × ${txt(x.artikelName) || "ohne Namen"}${x.datum ? ` vom ${anzeigeTag(tag10(x.datum))}` : ""}`;
  return `${txt(x.bezeichnung) || "ohne Bezeichnung"}, ${euro(x.betrag)}${x.datum ? `, ${anzeigeTag(tag10(x.datum))}` : ""}`;
};
/** Les mots d'un nom qui se retrouvent dans la phrase : « Handschuhe » et « Handschuh » sont le même. */
const stamm = (w) => w.replace(/(?:en|er|e|n|s)$/u, ""), worte = (s) => flach(s).trim().split(" ").filter((w) => w.length >= 3 || /\d/u.test(w));
function beste(l, satz, text) {
  const s = new Set(worte(satz).map(stamm)), mit = l.map((x) => { const w = [...new Set(worte(text(x)).map(stamm))]; return { x, n: w.filter((y) => s.has(y)).length }; }).filter((y) => y.n); const max = Math.max(0, ...mit.map((y) => y.n)); return mit.filter((y) => y.n === max).map((y) => y.x);
}
/** Les pièces que la phrase vise, parmi `l`. Une seule : on y va ; plusieurs : la carte les nomme et demande. */
async function treffer(o, sorte, kopf, l, v) {
  const leute = maVon(o.welt); let p = { personen: [] }, r = l;
  if (sorte === "nachweis") {
    p = personenLesen(kopf, o.welt); if (p.halt) return p; const { istMedizinisch } = await import("../../verwaltung/logic.js"), typen = v.dokumentTypen || [], T = typGenannt(ohneNamen(kopf, p.personen), typen);
    if (T.some((t) => istMedizinisch(t.kategorie))) return { halt: "Gesundheits-Nachweise bearbeitest du selbst unter „Dokumente“. Wily fasst sie nicht an." };
    if (p.personen.length !== 1 || !T.length) return { halt: `Wily braucht ${[p.personen.length !== 1 && "eine Person", !T.length && "den Nachweis"].filter(Boolean).join(" und ")}. Zum Beispiel: Lösch den Nachweis Erste Hilfe von Max Muster: falsche Datei` };
    r = l.filter((d) => txt(d.mitarbeiterId) === p.personen[0].maId && T.some((t) => t.id === d.typId));
  } else {
    const b = sorte === "kosten" ? betragIm(kopf) : null, z = zeitraumLesen(kopf, o.jetzt); if (Number.isNaN(b)) return { halt: "Bitte nur einen Betrag nennen." };
    if (b != null) r = r.filter((x) => +x.betrag === b); if (z && ["kosten", "bestellung"].includes(sorte)) r = r.filter((x) => tag10(x.datum) >= z.von && tag10(x.datum) <= z.bis);
    const text = (x) => (sorte === "kosten" ? [x.bezeichnung, x.kategorieFrei, x.baustelle].map(txt).join(" ") : sorte === "bestellung" ? [x.artikelName, x.lieferant, x.notiz].map(txt).join(" ") : [x.name, x.groesse].map(txt).join(" "));
    const w = beste(r, ohneWort(kopf), text); r = w.length ? w : (b != null || z) && !nenntWas(kopf) ? r : [];
  }
  const S = SORTE[sorte], n = (x) => nameVon(sorte, x, v, leute); if (!r.length) return { halt: `${sorte === "kosten" ? "Diese Kosten" : `${S.den[0].toUpperCase()}${S.den.slice(1)}`} findet Wily ${l.length ? "so nicht. Schreib den Namen bitte so wie in der App" : "nicht. Hier ist nichts eingetragen"}.` };
  if (r.length > 1) return { halt: `Das sind mehrere: ${kurz(r.map(n))}. Welche meinst du? Nenn ${sorte === "artikel" ? "die Größe" : sorte === "kosten" ? "den Betrag oder den Tag" : sorte === "nachweis" ? "den genauen Nachweis" : "den genauen Namen"}.`, zeilen: [["Gefunden", String(r.length)]] };
  return { x: r[0], name: n(r[0]), personen: p.personen };
}
const FUELL = /(^|[^\p{L}])(?:bitte|über|lösch\p{L}*|entfern\p{L}*|streich\p{L}*|hol\p{L}*|stell\p{L}*|leg\p{L}*|setz\p{L}*|änder\p{L}*|buch\p{L}*|markier\p{L}*|trag\p{L}*|die|der|das|den|dem|des|vom|von|für|auf|aus|als|ist|sind|wieder|her|zurück|papierkorb|eintrag\p{L}*|kosten(?:position\p{L}*)?|bestellung\p{L}*|artikel\p{L}*|psa|schutzausrüstung|dokument-?(?:typ|art)\p{L}*|bestand|mindestbestand|geliefert|euro|größe|ein|am|im|in|weg)(?![\p{L}])/giu;
const ohneWort = (s) => txt(s).replace(FUELL, "$1 "), nenntWas = (s) => /\p{L}{3}/u.test(ohneWort(s).replace(/\b(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|heute|gestern)\b/giu, ""));
const lesenV = async (o) => { if (!darf(o)) return nichtMein("Das bearbeiten"); const v = await verwaltungLesen(o); return v && Array.isArray(v.dokumentTypen) ? { v } : { halt: PANNE }; };

// ---- 1. in den Papierkorb, und zurück ----------------------------------------------
/** S5 25.12 : aus dem Papierkorb geholt wird, was dort liegt : die Karte nennt es, statt ein Beispiel zum Löschen zu zeigen. */
function imKorb(sorte, da, v, o, t) { const leute = maVon(o.welt), S = SORTE[sorte], l = (da || []).map((x) => nameVon(sorte, x, v, leute)); return l.length ? { halt: `Im Papierkorb liegt: ${kurz(l)}. Welches soll zurückkommen? Zum Beispiel: Hol ${S.den} ${l[0].split(",")[0]} aus dem Papierkorb`, zeilen: [["Im Papierkorb", String(l.length)]] } : /Gesundheits/u.test(t.halt) ? t : { halt: `${S.titel}: Im Papierkorb liegt nichts.` }; }
const korbLesen = (richtung) => async (o) => {
  const { kopf, grund } = grundTrennen(o.satz), sorte = sorteIm(kopf), S = SORTE[sorte], q = await lesenV(o); if (q.halt) return q; const weg = richtung === "weg", da = weg ? S.liste(q.v) : S.korb(q.v), t = await treffer(o, sorte, kopf, da, q.v); if (t.halt) return weg ? t : imKorb(sorte, da, q.v, o, t);
  const zeilen = [[S.titel, t.name], ...(grund ? [["Grund", grund]] : [])]; if (!grund) return { zeilen, halt: brauchtGrund(weg ? `Lösch ${S.den} ${kurzName(sorte, t)}: doppelt eingetragen` : `Hol ${S.den} ${kurzName(sorte, t)} aus dem Papierkorb: war ein Versehen`) };
  if (weg && sorte === "typ") { const n = SORTE.nachweis.liste(q.v).filter((d) => d.typId === t.x.id).length; if (n) return { zeilen, halt: `Dazu gibt es noch ${n === 1 ? "ein Dokument" : `${n} Dokumente`}. Zuerst müssen sie weg, dann der Dokumenttyp.` }; }
  return { zeilen, offen: weg ? ["Der Eintrag kommt in den Papierkorb. Du kannst ihn zurückholen.", S.folge] : [], schritt: { porte: weg ? MEHR_TUER.LOESCHEN : MEHR_TUER.HOLEN, args: { sorte, id: t.x.id, grund, profil: o.kontext.drole, name: t.name }, text: weg ? `${t.name}: in den Papierkorb legen` : `${t.name}: aus dem Papierkorb zurückholen` } };
};
const kurzName = (sorte, t) => (sorte === "kosten" ? txt(t.x.bezeichnung) || euro(t.x.betrag) : sorte === "bestellung" ? txt(t.x.artikelName) : sorte === "nachweis" ? t.name.split(",")[0] : t.name);
async function weglegen({ sorte, id, grund, profil, name }) {
  const S = SORTE[sorte], v = await stand("state:verwaltung"), R = await lager(); if (!v) return nein("nicht_gelesen", PANNE); if (!S.liste(v).some((x) => x.id === id)) return nein("weg", "Dieser Eintrag ist nicht mehr da. Es wird nichts geändert.");
  try { const a = await wer(profil); if (sorte === "typ") await R.dokumentTypLoeschen(id, a, grund); else if (sorte === "nachweis") await R.dokumentLoeschen(id, { grund, akteur: a }); else if (sorte === "artikel") await R.psaArtikelLoeschen(id, { grund, akteur: a }); else if (sorte === "bestellung") await R.psaBestellungLoeschen(id, { grund, akteur: a }); else await R.kostenLoeschen(id, { grund, akteur: a }); await nachlesen(); return { ok: true, id, hinweis: name || null }; } catch (e) { return fehler(e); }
}
async function holen({ sorte, id, grund, profil, name }) {
  const S = SORTE[sorte], v = await stand("state:verwaltung"), R = await lager(); if (!v) return nein("nicht_gelesen", PANNE); if (!S.korb(v).some((x) => x && x.id === id)) return nein("weg", "Dieser Eintrag liegt nicht mehr im Papierkorb.");
  const a = { id, grund, akteur: await wer(profil), drole: profil }; try { if (sorte === "typ") await R.dokumentTypWiederherstellen(a); else if (sorte === "nachweis") await R.dokumentWiederherstellen(a); else if (sorte === "artikel") await R.psaArtikelWiederherstellen(a); else if (sorte === "bestellung") await R.psaBestellungWiederherstellen(a); else await R.kostenWiederherstellen(a); await nachlesen(); return { ok: true, id, hinweis: name || null }; } catch (e) { return fehler(e); }
}

// ---- 2. anlegen : Artikel, Kosten, Dokumenttyp ------------------------------------------
const nach = (s) => { const m = /^(.*?):\s+(\S.*)$/u.exec(txt(s)); return m ? { kopf: m[1], text: /\d\.\d{1,2}\.?$/u.test(txt(m[2])) ? txt(m[2]).replace(/\.?$/u, ".") : txt(m[2]).replace(/[\s.!]+$/u, "") } : { kopf: txt(s), text: "" }; }, zahlNach = (s, re) => { const m = new RegExp(`(?:${re})\\s*(?:von|:|auf)?\\s*(\\d{1,6})(?!\\d)`, "iu").exec(s); return m ? Number(m[1]) : null; }, gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
/** « Leg den Artikel Regenhose neu an » : der Name steht mitten im Satz, ohne Doppelpunkt. */
const ohneRahmen = (s) => txt((/(?:psa-?\s?)?artikel\s+(.+)$/iu.exec(txt(s).replace(/[\s.!]+$/u, "")) || [])[1]).replace(/(?:^|\s)(?:(?:bei|in|unter|zu)\s+(?:der\s+)?(?:psa|schutzausrüstung|schutzkleidung)|(?:für\s+)?(?:die\s+)?schutzausrüstung|psa|neu|bitte|namens)(?=\s|$)/giu, " ").replace(/\s+an$/iu, "").replace(/^\s*an$/iu, "").trim();
async function artikelNeuLesen(o) {
  const q = await lesenV(o); if (q.halt) return q; const text = nach(o.satz).text.replace(/\s+(?:für|in|bei|zur?)\s+(?:die\s+|der\s+)?(?:schutzausrüstung|schutzkleidung|psa)(?=\s*(?:,|$))/iu, "").replace(/\s+für\s+(?:die\s+)?(?:schutzausrüstung|psa)(?!\p{L})/iu, "") || ohneRahmen(o.satz), bestand = zahlNach(text, "(?:^|[\\s,])(?:bestand|stück)") ?? 0, mindest = zahlNach(text, "mindestbestand|mindestens"), gr = (/\bgr(?:öße|\.)?\s*([\p{L}\d-]+)/iu.exec(text) || [])[1] || null;
  const name = gross(txt(text.split(",")[0].replace(/\bgr(?:öße|\.)?\s*[\p{L}\d-]+/iu, " ").replace(/(?:mindest)?bestand.*$/iu, " "))), zeilen = [["Artikel", name || "fehlt"], ...(gr ? [["Größe", gr]] : []), ["Bestand", String(bestand)], ...(mindest != null ? [["Mindestbestand", String(mindest)]] : [])];
  if (!name) return { zeilen, halt: "Welcher Artikel? Zum Beispiel: Leg einen Artikel für Schutzausrüstung an: Helm, Größe M, Bestand 10, Mindestbestand 4" };
  if (SORTE.artikel.liste(q.v).some((a) => klein(a.name) === klein(name) && klein(a.groesse) === klein(gr))) return { zeilen, halt: "Diesen Artikel gibt es schon. Du kannst seinen Bestand ändern." };
  return { zeilen, schritt: { porte: MEHR_TUER.ANLEGEN, args: { sorte: "artikel", ruf: rufNeu(), daten: { name, groesse: gr, einheit: "Stück", bestand, mindest }, profil: o.kontext.drole }, text: `Den Artikel ${artikelName({ name, groesse: gr })} anlegen` } };
}
const KATEGORIE = [["steuern", /\b(?:steuer\p{L}*|versicherung\p{L}*)/iu], ["psa_kleidung", /\b(?:schutzausrüstung|psa|arbeitskleidung|kleidung)/iu], ["verpflegung", /\b(?:verpflegung|essen|catering|getränke)/iu], ["ausbildung", /\b(?:ausbildung|schulung|lehrgang|kurs)/iu], ["leasing", /\bleasing/iu], ["unterkunft", /(?:^|[^\p{L}])(?:unterkunft|hotel|pension|übernachtung)/iu]];
async function kostenNeuLesen(o) {
  const q = await lesenV(o); if (q.halt) return q; const [{ kostenFehler, kostenLabel, verpflegungFehler }] = await Promise.all([import("../../verwaltung/logic.js")]), ganz = nach(o.satz).text || nach(o.satz).kopf, betrag = betragIm(ganz), ort = orteImSatz(o.satz, o.welt)[0] || null, heute = berlinTag(o.jetzt);
  if (Number.isNaN(betrag)) return { halt: "Bitte nur einen Betrag nennen. Mehrere Kosten trägt Wily einzeln ein." }; const ohneOrt = ort ? ganz.replace(new RegExp(`(?:(?:für|in|auf)\\s+)?${ort.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}`, "iu"), " ") : ganz, ohneGeld = ohneOrt.replace(/\d[\d.,]*\s*(?:€|euro\b)/giu, " "), z = zeitraumLesen(ohneGeld, o.jetzt), datum = z && z.von === z.bis ? z.von : heute;
  const was = gross(txt(ohneGeld.replace(/^(?:bitte\s+)?(?:trag\p{L}*|erfass\p{L}*|buch\p{L}*)\s+/iu, "").replace(/\b(?:am|vom)\s+\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/giu, " ").replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/gu, " ").replace(/\b(?:heute|gestern|vorgestern|kosten|ein|von|für)\b(?=\s|$|,)/giu, " ").replace(/\s*,\s*/gu, " ").replace(/\s+/gu, " "))), kat = (KATEGORIE.find(([, re]) => re.test(was)) || ["frei"])[0];
  const daten = { kategorie: kat, kategorieFrei: kat === "frei" ? was : "", bezeichnung: was, betrag, datum, baustelle: ort || "", fahrzeugId: "", mitarbeiterId: "", verteilungsregel: ort ? "direkt" : "pro_kopf_tag" }, zeilen = [["Wofür", was || "fehlt"], ["Betrag", betrag == null ? "fehlt" : euro(betrag)], ["Tag", anzeigeTag(datum)], ["Baustelle", ort || "keine, wird auf alle verteilt"], ...(kat !== "frei" ? [["Art", kostenLabel(daten)]] : [])];
  if (!was || betrag == null) return { zeilen, halt: "Wily braucht den Betrag und wofür. Zum Beispiel: Trag Kosten ein: Miete Büro 250 €, am 12.12." }; if (datum > heute) return { zeilen, halt: "Dieser Tag kommt erst noch. Trag die Kosten ein, wenn sie da sind." };
  const f = kostenFehler(daten) || (kat === "verpflegung" ? verpflegungFehler({ betrag, datum }) : null); if (f) return { zeilen, halt: `${f}.` };
  if (SORTE.kosten.liste(q.v).some((k) => +k.betrag === betrag && tag10(k.datum) === datum && klein(k.bezeichnung) === klein(was) && klein(k.baustelle) === klein(ort))) return { zeilen, halt: "Diese Kosten stehen schon so da." };
  return { zeilen, offen: ["Der Eintrag ist ohne Beleg. Den Beleg lädst du unter „Kosten“ dazu hoch."], schritt: { porte: MEHR_TUER.ANLEGEN, args: { sorte: "kosten", ruf: rufNeu(), daten, profil: o.kontext.drole }, text: `${was}, ${euro(betrag)}, als Kosten eintragen` } };
}
async function typNeuLesen(o) {
  const q = await lesenV(o); if (q.halt) return q; const { dokumentTypFehler, istMedizinisch } = await import("../../verwaltung/logic.js"), { kopf, text } = nach(o.satz), roh = text || (/\bdokument-?(?:typ|art)\s+(.+?)(?:\s+an)?$/iu.exec(kopf) || [])[1] || "", pflicht = /\bpflicht\b/iu.test(roh), name = gross(txt(roh.replace(/,?\s*(?:als|ist|mit)?\s*\bpflicht\b.*$/iu, "").replace(/^["„“»«]+|["“”»«]+$/gu, "")));
  const zeilen = [["Dokumenttyp", name || "fehlt"], ["Pflicht für alle", pflicht ? "ja" : "nein"]]; if (!name) return { zeilen, halt: "Wie soll er heißen? Zum Beispiel: Leg einen Dokumenttyp an: Kranschein" };
  const kategorie = /\b(?:g\s?\d{2}|untersuchung|arzt|medizin)/iu.test(name) ? "medizinisch" : /\b(?:prüfung|zeugnis)/iu.test(name) ? "pruefung" : /schein\b/iu.test(name) ? "schein" : "sonstiges", daten = { name, kategorie, pflicht }, f = dokumentTypFehler(daten, SORTE.typ.liste(q.v)); if (f) return { zeilen, halt: `${f}.` }; if (istMedizinisch(kategorie)) return { zeilen, halt: "Gesundheits-Nachweise legst du selbst unter „Dokumente“ an." };
  return { zeilen, offen: pflicht ? ["Als Pflicht sperrt er jede Person im Plan, der dieses Papier fehlt."] : [], schritt: { porte: MEHR_TUER.ANLEGEN, args: { sorte: "typ", ruf: rufNeu(), daten, profil: o.kontext.drole }, text: `Den Dokumenttyp ${name} anlegen` } };
}
async function anlegen({ sorte, ruf, daten, profil }) {
  if (!darfSchreiben("verwaltung", profil, schreibRechteAktuell())) return nein("recht", "Das gehört nicht zu deinem Bereich."); const R = await lager(), d = { ...daten, clientRequestId: ruf };
  try { const x = sorte === "artikel" ? await R.psaArtikelSpeichern(d) : sorte === "kosten" ? await R.kostenSpeichern(d) : await R.dokumentTypSpeichern({ ...d, akteur: await wer(profil) }); await nachlesen(); return { ok: true, id: x && x.id }; } catch (e) { return fehler(e); }
}

// ---- 3. Bestand, Lieferung, Prüfung, Pflicht ----------------------------------------------
async function zahlLesen(o) {
  const q = await lesenV(o); if (q.halt) return q; const min = /\bmindest/iu.test(o.satz), m = /\b(?:auf|=)\s*(\d{1,6})\b(?!.*\bauf\s*\d)/iu.exec(o.satz), kopf = m ? o.satz.slice(0, m.index) : o.satz, t = await treffer(o, "artikel", kopf, SORTE.artikel.liste(q.v), q.v); if (t.halt) return t; const feld = min ? "mindest" : "bestand", alt = t.x[feld] == null ? null : +t.x[feld], wort = min ? "Mindestbestand" : "Bestand";
  const zeilen = [["Artikel", t.name], [`${wort} bisher`, alt == null ? "keiner" : String(alt)], [`${wort} neu`, m ? m[1] : "fehlt"]]; if (!m) return { zeilen, halt: `Auf welche Zahl? Zum Beispiel: Setz den ${wort} von ${t.name} auf 12` }; const neu = Number(m[1]); if (neu === alt) return { zeilen, halt: "Das steht schon so da." };
  return { zeilen, schritt: { porte: MEHR_TUER.ZAHL, args: { id: t.x.id, feld, alt, neu, profil: o.kontext.drole }, text: `${t.name}: ${wort} auf ${neu} setzen` } };
}
async function zahlSetzen({ id, feld, alt, neu }) {
  const v = await stand("state:verwaltung"), a = v && SORTE.artikel.liste(v).find((x) => x.id === id); if (!v) return nein("nicht_gelesen", PANNE); if (!a) return nein("weg", "Diesen Artikel gibt es nicht mehr."); if ((a[feld] == null ? null : +a[feld]) !== alt) return nein("geaendert", "Diese Zahl wurde inzwischen geändert. Es wird nichts überschrieben.");
  try { await (await lager()).psaArtikelSpeichern({ ...a, [feld]: neu }); await nachlesen(); return { ok: true }; } catch (e) { return fehler(e); }
}
async function geliefertLesen(o) {
  const q = await lesenV(o); if (q.halt) return q; const zurueck = /\b(?:nicht|storn|zurück)/iu.test(o.satz), { kopf, grund } = grundTrennen(o.satz), t = await treffer(o, "bestellung", kopf, SORTE.bestellung.liste(q.v).filter((b) => (b.status === "geliefert") === zurueck), q.v); if (t.halt) return t; const a = SORTE.artikel.liste(q.v).find((x) => x.id === t.x.artikelId), zeilen = [["Bestellung", t.name], ...(+t.x.betrag ? [["Betrag", euro(t.x.betrag)]] : []), ...(a ? [["Bestand", zurueck ? `${+a.bestand || 0} → ${Math.max(0, (+a.bestand || 0) - (+t.x.menge || 0))}` : `${+a.bestand || 0} → ${(+a.bestand || 0) + (+t.x.menge || 0)}`]] : []), ...(grund ? [["Grund", grund]] : [])];
  if (zurueck && !grund) return { zeilen, halt: brauchtGrund(`Storniere die Lieferung der Bestellung ${txt(t.x.artikelName)}: noch nicht angekommen`) };
  return { zeilen, offen: [zurueck ? "Die Bestellung ist dann wieder bestellt. Die Kosten gehen aus der Statistik." : `${a ? "Der Bestand steigt, und die" : "Die"} Kosten stehen dann in der Statistik.`], schritt: { porte: MEHR_TUER.GELIEFERT, args: { id: t.x.id, da: !zurueck, grund, profil: o.kontext.drole }, text: zurueck ? "Die Lieferung stornieren" : "Die Bestellung als geliefert eintragen" } };
}
async function geliefertSetzen({ id, da, grund, profil }) {
  const v = await stand("state:verwaltung"), b = v && SORTE.bestellung.liste(v).find((x) => x.id === id), R = await lager(); if (!v) return nein("nicht_gelesen", PANNE); if (!b) return nein("weg", "Diese Bestellung gibt es nicht mehr."); if ((b.status === "geliefert") === da) return nein("geaendert", da ? "Diese Bestellung ist schon geliefert." : "Diese Bestellung ist nicht mehr als geliefert eingetragen.");
  try { if (da) await R.psaBestellungLiefern(id); else await R.psaLieferungStornieren({ id, grund, akteur: await wer(profil), drole: profil }); await nachlesen(); return { ok: true }; } catch (e) { return fehler(e); }
}
const URTEIL = { geprueft: "geprüft", ungueltig: "ungültig", unklar: "unklar" };
async function pruefenLesen(o) {
  const q = await lesenV(o); if (q.halt) return q; const { kopf, grund } = grundTrennen(o.satz), status = /\bungültig\b/iu.test(kopf) ? "ungueltig" : /\bunklar\b/iu.test(kopf) ? "unklar" : "geprueft", t = await treffer(o, "nachweis", kopf, SORTE.nachweis.liste(q.v), q.v); if (t.halt) return t; const alt = txt(t.x.pruefung && t.x.pruefung.status), zeilen = [["Nachweis", t.name], ["Bisher", URTEIL[alt] || "nicht geprüft"], ["Neu", URTEIL[status]], ...(grund ? [["Grund", grund]] : [])];
  if (alt === status) return { zeilen, halt: "Das steht schon so da." }; if (status !== "geprueft" && !grund) return { zeilen, halt: brauchtGrund(`Markier den Nachweis ${t.name.split(",")[0]} als ${URTEIL[status]}: nicht lesbar`) }; const heute = berlinTag(o.jetzt);
  return { zeilen, offen: [...(status === "geprueft" && !t.x.dateiId ? ["Hier liegt keine Datei bei."] : []), ...(status === "geprueft" && t.x.ablaufAm && tag10(t.x.ablaufAm) < heute ? ["Der Nachweis ist abgelaufen. Er bleibt auch geprüft abgelaufen."] : []), status === "geprueft" ? "Du entscheidest: Mit „Ja“ sagst du, dass du das Papier gesehen hast und es stimmt." : "Die Person bekommt eine Nachricht."], schritt: { porte: MEHR_TUER.PRUEFEN, args: { id: t.x.id, status, alt, grund, profil: o.kontext.drole, name: t.personen[0].name }, text: `${t.name.split(",")[0]}: als ${URTEIL[status]} eintragen` } };
}
async function pruefenSetzen({ id, status, alt = "", grund = "", profil, name }) {
  const v = await stand("state:verwaltung"), d = v && SORTE.nachweis.liste(v).find((x) => x.id === id); if (!v) return nein("nicht_gelesen", PANNE); if (!d) return nein("weg", "Dieses Dokument gibt es nicht mehr."); if (txt(d.pruefung && d.pruefung.status) !== alt) return nein("geaendert", "Dieses Dokument wurde inzwischen geprüft. Es wird nichts überschrieben.");
  try { await (await lager()).dokumentPruefen({ id, status, akteur: await wer(profil), notiz: grund, maName: name || null }); await nachlesen(); return { ok: true }; } catch (e) { return fehler(e); }
}
async function pflichtLesen(o) {
  const q = await lesenV(o); if (q.halt) return q; const { istMedizinisch } = await import("../../verwaltung/logic.js"), an = !/\b(?:nicht\s+mehr|kein\p{L}*|keine\s+pflicht|freiwillig|ohne)\b/iu.test(o.satz), T = typGenannt(o.satz.replace(/\bpflicht\p{L}*/giu, " "), SORTE.typ.liste(q.v)); if (T.length !== 1) return { halt: `Welcher Dokumenttyp? ${kurz((T.length ? T : SORTE.typ.liste(q.v).filter((t) => !istMedizinisch(t.kategorie))).map((t) => txt(t.name)), 6)}.` }; const t = T[0];
  if (istMedizinisch(t.kategorie)) return { halt: "Gesundheits-Nachweise bearbeitest du selbst unter „Dokumente“. Wily fasst sie nicht an." }; const zeilen = [["Dokumenttyp", txt(t.name)], ["Pflicht für alle", `${t.pflicht ? "ja" : "nein"} → ${an ? "ja" : "nein"}`]]; if (!!t.pflicht === an) return { zeilen, halt: "Das steht schon so da." };
  const hat = new Set(SORTE.nachweis.liste(q.v).filter((d) => d.typId === t.id && (!d.ablaufAm || tag10(d.ablaufAm) >= berlinTag(o.jetzt))).map((d) => txt(d.mitarbeiterId))), ohne = maVon(o.welt).filter((m) => lebt(m) && m.aktiv !== false && !hat.has(txt(m.id))).length;
  return { zeilen, offen: [an ? `Ohne dieses Papier lässt sich eine Person nicht mehr planen. Gerade fehlt es bei ${ohne} ${ohne === 1 ? "Person" : "Personen"}.` : "Der Plan sperrt dann niemanden mehr wegen dieses Papiers."], schritt: { porte: MEHR_TUER.PFLICHT, args: { id: t.id, pflicht: an, profil: o.kontext.drole }, text: `${txt(t.name)}: ${an ? "zur Pflicht machen" : "nicht mehr als Pflicht führen"}` } };
}
async function pflichtSetzen({ id, pflicht, profil }) { try { await (await lager()).dokumentTypPflichtUmschalten(id, await wer(profil), pflicht); await nachlesen(); return { ok: true }; } catch (e) { return fehler(e); } }

// ---- 4. un congé accordé rencontre une Schicht : l'Einsatzleitung tranche -------------------------
async function freigabeLesen(o) {
  const { darfEinsatzFreigabe } = await import("../../verwaltung/repository.js"); if (!darfEinsatzFreigabe(o.kontext.drole, rechte(o))) return { halt: "Das entscheidet die Einsatzleitung. Dein Profil macht das nicht." }; const { kopf, grund } = grundTrennen(o.satz), ab = /^(?:bitte\s+)?lehn/iu.test(kopf), p = personenLesen(kopf.replace(/\bfür\s+(?:den|seinen|ihren|deren)?\s*urlaub/iu, " "), o.welt); if (p.halt) return p; const v = await verwaltungLesen(o); if (!v) return { halt: PANNE };
  const l = Object.values(v.urlaubFreigaben || {}).filter((f) => f && f.status === "offen" && !f.stornoAm && (!p.personen.length || p.personen.some((x) => (txt(f.maId) && x.maId ? txt(f.maId) === x.maId : klein(f.maName) === klein(x.name))))), was = (f) => `${txt(f.maName) || "ohne Namen"}, ${spanne({ von: tag10(f.von), bis: tag10(f.bis || f.von) })}`;
  if (!l.length) return { halt: p.personen.length ? "Für diese Person wartet keine Freigabe." : "Es wartet keine Freigabe." }; if (l.length > 1) return { halt: `Das sind mehrere: ${kurz(l.map(was))}. Nenn die Person.` }; const f = l[0], S = f.schichten || [], zeilen = [["Urlaub", was(f)], ["Schichten in dieser Zeit", S.length ? kurz(S.map((s) => `${txt(s.baustelle) || "ohne Baustelle"} ${anzeigeTag(tag10(s.datum))}`)) : "keine"], ...(grund ? [["Grund", grund]] : [])];
  if (ab && !grund) return { zeilen, halt: brauchtGrund(`Lehne die Freigabe von ${txt(f.maName)} ab: Baustelle ist sonst nicht besetzt`) };
  return { zeilen, offen: [ab ? "Die Schichten bleiben stehen: Die Person arbeitet trotz Urlaub." : "Die Person geht aus diesen Schichten heraus. Sie müssen neu besetzt werden.", "Die Person und die Verwaltung bekommen eine Nachricht."], schritt: { porte: MEHR_TUER.FREIGABE, args: { id: f.antragId, status: ab ? "abgelehnt" : "freigegeben", grund, profil: o.kontext.drole }, text: `${txt(f.maName)}: ${ab ? "die Freigabe ablehnen" : "für den Urlaub freigeben"}` } };
}
const freigabeNeu = async () => { await nachlesen(); try { const { queryClient } = await import("../../../data/queryClient.js"); queryClient.invalidateQueries({ queryKey: ["vertretung"] }); } catch { /* l'écran se relit seul */ } };
async function freigabeSetzen({ id, status, grund, profil }) { try { await (await lager()).einsatzFreigabeEntscheiden({ antragId: id, status, grund: grund || null, akteur: await wer(profil), drole: profil, schreibRechte: schreibRechteAktuell() }); await freigabeNeu(); return { ok: true }; } catch (e) { return fehler(e); } }

// ---- 5. les fonctions d'une personne --------------------------------------------------------------
async function funktionLesen(o) {
  if (!darf(o)) return nichtMein("Funktionen ändern"); const { kopf, grund } = grundTrennen(o.satz), p = personenLesen(kopf, o.welt); if (p.halt) return p; const { normCodes } = await import("../../../lib/funktionsliste.js"), m = /\bfunktion(?:en)?\s+(.+)$/iu.exec(ohneNamen(kopf, p.personen)), roh = m ? m[1].replace(/\s+(?:dazu|hinzu|ein|weg|ab|zurück)\s*$/iu, "").replace(/\b(?:für|bei|von|dauerhaft|der|in|den|stammdaten)\b/giu, " ").split(/\s*(?:,|;|\bund\b)\s*/iu).map(txt).filter(Boolean) : [], codes = normCodes(roh), weg = /^(?:bitte\s+)?(?:nimm|streich|entfern|entzieh|lösch)/iu.test(kopf);
  if (p.personen.length !== 1 || !codes.length || roh.some((r) => !normCodes([r]).length)) return { halt: roh.length && p.personen.length === 1 ? "Diese Funktion steht nicht im Katalog. Schreib sie bitte so wie in der App, zum Beispiel SI oder SA." : "Wily braucht eine Person und die Funktion. Zum Beispiel: Trag bei Max Muster die Funktion SA ein" };
  const x = p.personen[0], { funktionenRepository } = await import("../../verwaltung/funktionenRepository.js"), g = await selbstLesen(() => (o.lesen.funktionen ? o.lesen.funktionen(x.maId) : funktionenRepository.fiche(x.maId))), F = g.wert; if (!F) return { halt: "Die Funktionen dieser Person sind nicht gelesen. Es wird nichts geändert." }; const alt = F.funktionen || [], anders = codes.filter((c) => alt.includes(c) === weg), neu = weg ? alt.filter((c) => !anders.includes(c)) : normCodes([...alt, ...anders]);
  const zeilen = [["Person", x.name], ["Bisher", alt.length ? alt.join(", ") : "noch keine"], ["Neu", neu.length ? neu.join(", ") : "keine"], ...(grund ? [["Grund", grund]] : [])]; if (!anders.length) return { zeilen, halt: "Das steht schon so da." }; if (weg && !grund) return { zeilen, halt: brauchtGrund(`Nimm ${x.name} die Funktion ${roh[0]} weg: Schein ist abgelaufen`) };
  return { zeilen, offen: [weg ? "In dieser Funktion lässt sich die Person dann nicht mehr planen." : "Die Funktion allein ersetzt keinen Nachweis.", "Die Person bekommt eine Nachricht."], schritt: { porte: MEHR_TUER.FUNKTION, args: { maId: x.maId, codes: anders, weg, grund, alt, profil: o.kontext.drole }, text: `${x.name}: ${anders.join(", ")} ${weg ? "wegnehmen" : "eintragen"}` } };
}
async function funktionSetzen({ maId, codes, weg, grund = "", alt = null, profil }) {
  const { funktionenRepository: R } = await import("../../verwaltung/funktionenRepository.js"), F = await R.fiche(maId).catch(() => null); if (!F) return nein("nicht_gelesen", "Die Funktionen dieser Person sind nicht gelesen. Es wird nichts geändert."); const da = F.funktionen || []; if (alt && JSON.stringify(da) !== JSON.stringify(alt)) return nein("geaendert", "Die Funktionen wurden inzwischen geändert. Es wird nichts überschrieben.");
  try { const von = await wer(profil), r = weg ? await R.funktionenZuruecknehmen({ maId, codes, von, grund: grund || RUECKNAHME }) : await R.funktionenBestaetigen({ maId, codes: [...da, ...codes], von, grund, basis: da }); return { ok: true, hinweis: (r && r.zuordnungFehler) || null }; } catch (e) { return fehler(e); }
}

// ---- 6. l'heure d'une arrivée ----------------------------------------------------------------------------
const uhr = (iso) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
async function checkinLesen(o) {
  if (!darfSchreiben("durchfuehrung", o.kontext.drole, rechte(o))) return { halt: "Einen Check-in korrigiert die Einsatzleitung. Dein Profil macht das nicht." }; const { kopf, grund } = grundTrennen(o.satz.replace(/(\d{1,2}):(\d{2})/gu, "$1.$2 Uhr")), p = personenLesen(kopf, o.welt); if (p.halt) return p; const m = /\bauf\s+(\d{1,2})(?:[.:](\d{2}))?(?:\s*uhr)?/iu.exec(kopf), ohneZeit = m ? kopf.replace(m[0], " ") : kopf, z = zeitraumLesen(ohneNamen(ohneZeit, p.personen), o.jetzt), tag = z && z.von === z.bis ? z.von : berlinTag(o.jetzt), x = p.personen[0];
  const zeilen = [["Person", x && p.personen.length === 1 ? x.name : "fehlt"], ["Tag", anzeigeTag(tag)]], bsp = `Korrigier den Check-in von ${x ? x.name : "Max Muster"} am ${anzeigeTag(tag)} auf 6:00: Handy war aus`; if (!x || p.personen.length !== 1 || !m || +m[1] > 23 || +(m[2] || 0) > 59) return { zeilen, halt: `Wily braucht eine Person, den Tag und die Uhrzeit. Zum Beispiel: ${bsp}` };
  const { sonstigeAntraegeRepository } = await import("../../antraege/repository.js"), { berlinWandMs, puenktlichkeit } = await import("../../antraege/logic.js"), g = await selbstLesen(async () => { const s = o.lesen.sonstigeAntraege ? await o.lesen.sonstigeAntraege() : await sonstigeAntraegeRepository.uebersicht(); return s && Array.isArray(s.checkins) && !s.leseFehler ? s.checkins : null; }, { gut: Array.isArray }); if (!Array.isArray(g.wert)) return { zeilen, halt: "Die Check-ins sind nicht gelesen: Der Server hat zweimal nicht geantwortet. Es wird nichts geändert." };
  const l = g.wert.filter((c) => c && txt(c.mitarbeiterId) === x.maId && c.am && berlinTag(new Date(c.am)) === tag); if (!l.length) return { zeilen, halt: "An diesem Tag gibt es keinen Check-in von dieser Person." }; if (l.length > 1) return { zeilen, halt: `An diesem Tag gibt es ${l.length} Check-ins: ${l.map((c) => `${uhr(c.am)} ${txt(c.baustelle)}`.trim()).join(", ")}. Korrigiere den richtigen bitte im Schirm „Anträge“.` };
  const c = l[0], neu = new Date(berlinWandMs(tag, +m[1], +(m[2] || 0))).toISOString(); zeilen.push(["Baustelle", txt(c.baustelle) || "ohne Angabe"], ["Uhrzeit", `${uhr(c.am)} → ${uhr(neu)}`], ...(grund ? [["Grund", grund]] : [])); if (uhr(c.am) === uhr(neu)) return { zeilen, halt: "Das steht schon so da." }; if (!grund) return { zeilen, halt: brauchtGrund(bsp) }; const P = c.startIso ? puenktlichkeit(neu, c.startIso) : null;
  return { zeilen, offen: [P && P.minuten > 0 ? "Danach gilt die Ankunft als zu spät. Das zählt bei der Pünktlichkeit." : "Die Pünktlichkeit wird neu gerechnet.", "Die Person bekommt eine Nachricht."], schritt: { porte: MEHR_TUER.CHECKIN, args: { id: c.id, alt: c.am, neu, grund, profil: o.kontext.drole }, text: `Den Check-in von ${x.name} auf ${uhr(neu)} Uhr korrigieren` } };
}
async function checkinSetzen({ id, alt, neu, grund, profil }) {
  const { sonstigeAntraegeRepository: R } = await import("../../antraege/repository.js"), s = await R.uebersicht().catch(() => null), c = s && !s.leseFehler && (s.checkins || []).find((x) => x && x.id === id); if (!s || s.leseFehler) return nein("nicht_gelesen", "Die Check-ins sind nicht gelesen. Es wird nichts geändert."); if (!c) return nein("weg", "Diesen Check-in gibt es nicht mehr."); if (c.am !== alt) return nein("geaendert", "Der Check-in wurde inzwischen geändert. Es wird nichts überschrieben.");
  try { await R.checkinKorrigieren({ checkinId: id, amNeu: neu, grund, akteur: profil, rolle: profil, schreibRechte: schreibRechteAktuell() }); } catch (e) { return fehler(e); } try { const [{ queryClient }, { UEBERSICHT }] = await Promise.all([import("../../../data/queryClient.js"), import("../../antraege/aktionen.js")]); queryClient.invalidateQueries({ queryKey: UEBERSICHT }); } catch { /* l'écran se relit seul */ } return { ok: true };
}

// ---- 7. un congé accordé que la personne veut raccourcir ou annuler --------------------------------------------
async function aenderungLesen(o) {
  const [{ aenderungAn, aenderungFehler }, { darfAbwesenheitEntscheiden }] = await Promise.all([import("../../abwesenheit/aenderung.js"), import("../../abwesenheit/ohneSchirm1224.js")]); if (!darfAbwesenheitEntscheiden(o.kontext.drole, "urlaub")) return { halt: "Über Urlaub entscheidet eine andere Abteilung. Dein Profil macht das nicht." }; if (!aenderungAn()) return { halt: "Urlaub nachträglich ändern ist in der App ausgeschaltet." };
  const { kopf, grund } = grundTrennen(o.satz), ab = /^(?:bitte\s+)?lehn/iu.test(kopf), p = personenLesen(kopf.replace(/\burlaub\p{L}*/giu, " "), o.welt); if (p.halt) return p; const roh = await antraegeLesen(o); if (!Array.isArray(roh)) return UNGELESEN;
  const l = roh.filter((a) => lebt(a) && a.typ === "urlaub" && a.status === "genehmigt" && a.aenderung && a.aenderung.status === "offen").filter((a) => !p.personen.length || p.personen.some((x) => (txt(a.maId) && x.maId ? txt(a.maId) === x.maId : klein(a.name) === klein(x.name)))), was = (a) => `${txt(a.name)}, ${spanne({ von: tag10(a.von), bis: tag10(a.bis || a.von) })}`; if (!l.length) return { halt: "Hier wartet keine Änderung an einem Urlaub." }; if (l.length > 1) return { halt: `Das sind mehrere: ${kurz(l.map(was))}. Nenn die Person.` };
  const a = l[0], ae = a.aenderung, zeilen = [["Urlaub", was(a)], ["Gewünscht", ae.art === "storno" ? "ganz stornieren" : spanne({ von: tag10(ae.von), bis: tag10(ae.bis) })], ...(txt(ae.grund) ? [["Warum", txt(ae.grund)]] : []), ...(ab && grund ? [["Grund", grund]] : [])]; if (ab && !grund) return { zeilen, halt: brauchtGrund(`Lehne die Urlaubsänderung von ${txt(a.name)} ab: der Ersatz ist schon eingeplant`) };
  const f = ab ? null : aenderungFehler(a, ae, berlinTag(o.jetzt)); if (f) return { zeilen, halt: `${f}.`.replace(/\.\.$/u, ".") };
  return { zeilen, offen: [ab ? "Der Urlaub bleibt, wie er ist." : "Die Tage kommen auf das Urlaubskonto zurück.", `Du entscheidest: Mit „Ja“ ${ab ? "lehnst du die Änderung ab" : "nimmst du die Änderung an"}. Das lässt sich nicht zurücknehmen.`], schritt: { porte: AENDERUNG_TUER, args: { id: a.id, wunsch: JSON.stringify([ae.art, ae.von || null, ae.bis || null, ae.am || null]), annehmen: !ab, grund: ab ? grund : "", profil: o.kontext.drole }, text: `${txt(a.name)}: die Änderung ${ab ? "ablehnen" : "annehmen"}` } };
}
async function aenderungSetzen({ id, wunsch, annehmen, grund, profil }) {
  const [{ abwesenheitAenderungTor, ABWESENHEIT_KEY }, { darfAbwesenheitEntscheiden, abwesenheitDaten }, { urlaubAenderungWirkung }, { aenderungEntschiedenMelden }] = await Promise.all([import("../../abwesenheit/repository.js"), import("../../abwesenheit/ohneSchirm1224.js"), import("../../abwesenheit/wirkung.js"), import("../../abwesenheit/aenderungGlocke.js")]); if (!darfAbwesenheitEntscheiden(profil, "urlaub")) return nein("recht", "Das entscheidet eine andere Abteilung.");
  const l = await stand(ABWESENHEIT_KEY), a = Array.isArray(l) ? l.find((x) => x && x.id === id) : null, ae = a && a.aenderung; if (!Array.isArray(l)) return nein("nicht_gelesen", UNGELESEN.halt); if (!ae || ae.status !== "offen" || JSON.stringify([ae.art, ae.von || null, ae.bis || null, ae.am || null]) !== wunsch) return nein("geaendert", "Diese Änderung ist nicht mehr offen oder wurde neu gestellt. Es wird nichts geändert.");
  try {
    const data = await abwesenheitDaten(a.von, a.bis || a.von), akteur = await wer(profil), r = await abwesenheitAenderungTor.aenderungEntscheiden({ id, annehmen, grund, akteur, wirkung: (alt, neu) => urlaubAenderungWirkung(alt, neu, { data, akteur }) }); if (!r.ok) return nein("abgelehnt", txt(r.fehler) || "Die Entscheidung ist nicht gespeichert. Es wird nichts geändert.");
    if (!annehmen) aenderungEntschiedenMelden(a, { grund, stammdaten: data.stammdaten }); await freigabeNeu(); return { ok: true, hinweis: r.wirkung && r.wirkung.ok === false ? txt(r.wirkung.satz) || "Die Änderung ist angenommen, das Urlaubskonto ist nicht geändert." : null };
  } catch (e) { return fehler(e); }
}

// ---- 7. der Verfall des Resturlaubs : die Marke des Jahres nehmen, wie der Knopf unter « Urlaub » ----------------------
async function verfallLesen(o) {
  const q = await lesenV(o); if (q.halt) return q; const { kopf, grund } = grundTrennen(o.satz), heute = berlinTag(o.jetzt), jahr = Number((/\b(20\d\d)\b/u.exec(kopf) || [])[1] || heute.slice(0, 4)), am = (q.v.uebertragVerfallGebucht || {})[jahr], zeilen = [["Jahr", String(jahr)], ["Verfall gebucht", am ? anzeigeTag(berlinTag(new Date(am))) : "nein"], ...(grund ? [["Grund", grund]] : [])];
  if (personenImSatz(kopf, maVon(o.welt)).personen.length) return { zeilen, halt: "Den Verfall hebt die App nur für alle zusammen auf, nicht für eine Person. Einzelne Tage änderst du im Urlaubskonto der Person." };
  if (!am) return { zeilen, halt: "Für dieses Jahr ist kein Verfall gebucht. Es gibt nichts aufzuheben." }; if (!grund) return { zeilen, halt: brauchtGrund(`Heb den Urlaubsverfall ${jahr} auf: falsch gebucht`) };
  return { zeilen, offen: ["Das gilt für alle Urlaubskonten zusammen, nicht für eine Person.", "Ist der Verfall fällig, bucht die App ihn beim nächsten Öffnen wieder. Einzelne Tage änderst du im Urlaubskonto der Person."], schritt: { porte: MEHR_TUER.VERFALL, args: { jahr, am, grund, profil: o.kontext.drole }, text: `Den Urlaubsverfall ${jahr} aufheben` } };
}
async function verfallSetzen({ jahr, am, grund, profil }) {
  const v = await stand("state:verwaltung"); if (!v) return nein("nicht_gelesen", PANNE); if ((v.uebertragVerfallGebucht || {})[jahr] !== am) return nein("geaendert", "Der Verfall ist inzwischen aufgehoben oder neu gebucht. Es wird nichts geändert.");
  try { await (await lager()).uebertragVerfallAufheben({ jahr, grund, akteur: await wer(profil), drole: profil }); await nachlesen(); return { ok: true }; } catch (e) { return fehler(e); }
}
async function verfallWieder({ jahr, profil }) {
  try { const { verfallBetroffene } = await import("../../verwaltung/uebertragVerfall.js"), [v, sd] = await Promise.all([stand("state:verwaltung"), stand("app:stammdaten")]); if (!v || !sd) return nein("nicht_gelesen", PANNE); await (await lager()).uebertragVerfallBuchen({ jahr, betroffene: verfallBetroffene(sd.mitarbeiter || [], v.urlaubKonto || {}, new Date()), akteur: await wer(profil) }); await nachlesen(); return { ok: true }; } catch (e) { return fehler(e); }
}

export const mehrPersonalTueren = () => ({
  [MEHR_TUER.VERFALL]: verfallSetzen, urlaubVerfallWieder: verfallWieder,
  [AENDERUNG_TUER]: aenderungSetzen,
  [MEHR_TUER.ANLEGEN]: anlegen, verwaltungAnlegenZurueck: ({ sorte, profil, ergebnis }) => weglegen({ sorte, id: ergebnis && ergebnis.id, grund: RUECKNAHME, profil }),
  [MEHR_TUER.LOESCHEN]: weglegen, verwaltungLoeschenZurueck: ({ sorte, id, profil }) => holen({ sorte, id, grund: RUECKNAHME, profil }),
  [MEHR_TUER.HOLEN]: holen, verwaltungZurueckholenZurueck: ({ sorte, id, profil }) => weglegen({ sorte, id, grund: RUECKNAHME, profil }),
  [MEHR_TUER.ZAHL]: zahlSetzen, psaArtikelZahlZurueck: ({ id, feld, alt, neu }) => zahlSetzen({ id, feld, alt: neu, neu: alt }),
  [MEHR_TUER.GELIEFERT]: geliefertSetzen, psaBestellungGeliefertZurueck: ({ id, da, profil }) => geliefertSetzen({ id, da: !da, grund: RUECKNAHME, profil }),
  /** Un contrôle ne redevient jamais « jamais contrôlé » : sans avis d'avant, le papier attend un nouveau contrôle (« unklar »), comme dans le Zwilling. */
  [MEHR_TUER.PRUEFEN]: pruefenSetzen, nachweisPruefenZurueck: ({ id, status, alt, profil, name }) => pruefenSetzen({ id, status: alt || "unklar", alt: status, grund: "Die Verwaltung prüft das Dokument noch einmal. Du musst nichts tun.", profil, name }),
  [MEHR_TUER.PFLICHT]: pflichtSetzen, dokumentPflichtZurueck: ({ id, pflicht, profil }) => pflichtSetzen({ id, pflicht: !pflicht, profil }),
  [MEHR_TUER.FREIGABE]: freigabeSetzen, einsatzFreigebenZurueck: async ({ id, profil }) => { try { await (await lager()).einsatzFreigabeZurueckziehen({ antragId: id, grund: RUECKNAHME, akteur: await wer(profil), drole: profil, schreibRechte: schreibRechteAktuell() }); await freigabeNeu(); return { ok: true }; } catch (e) { return fehler(e); } },
  [MEHR_TUER.FUNKTION]: funktionSetzen, funktionenZurueck: ({ maId, codes, weg, profil }) => funktionSetzen({ maId, codes, weg: !weg, grund: RUECKNAHME, profil }),
  [MEHR_TUER.CHECKIN]: checkinSetzen, checkinZeitZurueck: ({ id, alt, neu, profil }) => checkinSetzen({ id, alt: neu, neu: alt, grund: RUECKNAHME, profil }),
});

// ---- les phrases ------------------------------------------------------------------------------------------------
const B = "^(?:bitte\\s+)?", BUERO = new Set(["verwaltung", "chefin", "master"]), buero = (s, welt, k) => !!k && BUERO.has(k.drole);
const PAPIER = "(?:nachweis\\p{L}*|\\p{L}*schein|ausweis|\\p{L}*erlaubnis|zeugnis|erste[\\s-]hilfe|dokument)", FREMD = /\b(?:fahrzeug|baustelle|unterkunft|projekt|aufgabe|schicht|angebot|rechnung|leistungsnachweis|krankenschein|krankschreibung|tankbeleg|schulung|spesen|stundensatz|kostenbuch|kostenstelle|zuordn\p{L}*|kunde|wörterbuch|favorit\p{L}*|dauerauftrag)(?![\p{L}])/iu, ok = (s, welt, k) => buero(s, welt, k) && !FREMD.test(nach(s).kopf);
const g = (id, titel, re, lesen, schirme, passt = ok) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: null, schirme, re: new RegExp(re, "iu"), passt, lesen });
const DINGE = `(?:${PAPIER}|dokument-?(?:typ|art)|kosten\\p{L}*|bestellung|psa-?artikel|artikel)(?![\\p{L}])`;
/** Le Material et le Fuhrpark ont leurs propres articles, leurs Kosten et leur Papierkorb (korb1224.js) : ici, seulement ce qui est à la Verwaltung. */
const eigen = (s, welt, k) => ok(s, welt, k) && !/\b(?:kfz|steuer|versicherung|material\p{L}*|inventar|fahrt\p{L}*)/iu.test(nach(s).kopf) && (k.drole === "verwaltung" || !/\bartikel/iu.test(s) || /\b(?:psa|schutzausrüstung)/iu.test(s));
const PFLICHT_PAPIER = new RegExp(`(?:^|[^\\p{L}])(?:nachweis\\p{L}*|\\p{L}*schein|\\p{L}*ausweis|\\p{L}*erlaubnis|\\p{L}*zeugnis|dokument\\p{L}*)(?![\\p{L}])`, "iu");
export const MEHR_GESTEN = Object.freeze([
  g("urlaub_aenderung", "Urlaubsänderung entscheiden", `${B}(?:genehmig|nimm|bestätig|akzeptier|lehn)\\S*\\s.*(?:\\burlaubsänderung|(?:\\b|\\B(?=[äöüÄÖÜ]))änderung\\b.*\\burlaub)`, aenderungLesen, ["abwesenheiten"], (s, welt, k) => !!k && !!k.drole),
  g("urlaub_verfall", "Urlaubsverfall aufheben", `${B}(?:heb|nimm|storn)\\S*\\s.*(?:\\burlaubsverfall\\b|\\bverfall\\b.*(?:urlaub|übertrag))`, verfallLesen, ["urlaubverw"], (s, welt, k) => buero(s, welt, k)),
  g("verwaltung_zurueckholen", "Aus dem Papierkorb holen", `${B}(?:(?:hol|nimm)\\S*\\s.*${DINGE}.*\\b(?:zurück|papierkorb)\\b|stell\\S*\\s.*${DINGE}.*\\bwieder\\s*her\\b)`, korbLesen("her"), ["dokumente", "psakleidung", "kosten"], (s, welt, k) => eigen(s, welt, k) && (!/\bartikel/iu.test(s) || /\b(?:psa|schutzausrüstung)/iu.test(s))),
  g("verwaltung_loeschen", "In den Papierkorb legen", `${B}(?:lösch|entfern|streich)\\S*\\s.*${DINGE}`, korbLesen("weg"), ["dokumente", "psakleidung", "kosten"], (s, welt, k) => eigen(s, welt, k) && !/^\S+\s+die\s+(?:eingetragenen|einmaligen)\s+kosten\s/iu.test(s) && !/\bfunktion/iu.test(s)),
  g("psa_artikel_neu", "Artikel anlegen", `${B}(?:leg|erfass|erstell)\\S*\\s.*\\b(?:psa-?artikel|artikel)\\b.*(?:schutzausrüstung|psa|\\ban\\b|:)`, artikelNeuLesen, ["psakleidung"]),
  g("dokumenttyp_neu", "Dokumenttyp anlegen", `${B}(?:leg|erstell|erfass)\\S*\\s.*\\bdokument-?(?:typ|art)\\b`, typNeuLesen, ["dokumente"]),
  g("kosten_neu", "Kosten eintragen", `${B}(?:trag|erfass|buch)\\S*\\s+(?:die\\s+)?(?:neue\\s+)?kosten(?:\\b.*\\d|\\s+ein$)`, kostenNeuLesen, ["kosten"], (s, welt, k) => buero(s, welt, k) && !/\b(?:zuordn|spesen|stundensatz)/iu.test(s)),
  g("psa_bestand", "Bestand setzen", `${B}(?:setz|änder|korrigier|stell)\\S*\\s.*\\b(?:mindest)?bestand\\b`, zahlLesen, ["psakleidung"]),
  g("psa_geliefert", "Bestellung geliefert", `${B}(?:(?:trag|buch|markier|setz)\\S*\\s.*\\bbestellung\\b.*\\bgeliefert\\b|(?:storn|nimm)\\S*\\s.*\\blieferung\\b.*\\bbestellung\\b)`, geliefertLesen, ["psakleidung"]),
  g("nachweis_pruefen", "Nachweis prüfen", `${B}(?:markier|setz|trag|bestätig)\\S*\\s.*${PAPIER}(?![\\p{L}]).*\\b(?:geprüft|ungültig|unklar)\\b`, pruefenLesen, ["dokumente"]),
  g("dokument_pflicht", "Dokument zur Pflicht machen", `${B}(?:mach|setz|stell)\\S*\\s.*\\bpflicht\\b`, pflichtLesen, ["dokumente"], (s, welt, k) => ok(s, welt, k) && PFLICHT_PAPIER.test(s) && !/\b(?:schulung|unterweisung)/iu.test(s)),
  g("einsatz_freigeben", "Für den Urlaub freigeben", `${B}(?:gib\\S*\\s.*(?:\\burlaub\\b.*\\bfrei\\b|\\bfrei\\b.*\\burlaub\\b)|(?:erteil|lehn)\\S*\\s.*\\b(?:einsatz-?)?freigabe\\b)`, freigabeLesen, ["abwesenheiten"], (s, welt, k) => !!k && !!k.drole && !/\b(?:qm|qa|qualität\S*|dossier|befund|rechnung|angebot|ln|leistungsnachweis|bestellung|baustelle|plan|lohn|zahlung)\b/iu.test(grundTrennen(s).kopf)),
  g("funktion_aendern", "Funktion ändern", `${B}(?:trag|gib|nimm|streich|entfern|entzieh|bestätig)\\S*\\s.*\\bfunktion(?:en)?\\s+\\S+`, funktionLesen, ["stamm", "dokumente"], (s, welt, k) => buero(s, welt, k) && !orteImSatz(s, welt).length && !/\b(?:heute|morgen|schicht|plan|baustelle|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|mitarbeiter)\b/iu.test(grundTrennen(s).kopf)),
  g("checkin_korrigieren", "Check-in korrigieren", `${B}(?:korrigier|änder|setz|berichtig)\\S*\\s.*\\bcheck-?in\\b`, checkinLesen, ["antr"], (s, welt, k) => !!k && !!k.drole),
]);
/** Ces deux-là passent avant les phrases du plan : « Gib … für den Urlaub frei » n'est pas un jour libre, une Funktion n'est pas un poste. */
const VOR = new Set(["einsatz_freigeben", "funktion_aendern"]);
export const MEHR_VOR = Object.freeze(MEHR_GESTEN.filter((x) => VOR.has(x.id)));
