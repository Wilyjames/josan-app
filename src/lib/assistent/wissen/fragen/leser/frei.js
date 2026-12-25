// ============================================================
//  JOSAN · DIE FREIE FRAGE (S1, 24.12.2026, « Fragen ohne Grenze » ; Schlüssel josan:zwilling_eins_1223). PUR.
//  Der Katalog kennt feste Fragen. Hier liest Josan den Satz selbst : GEGENSTAND (Schicht, Baustelle an einem Tag, Leistungsnachweis, Abweichung, Projekt, Fahrt, Unterkunft, Person),
//  FILTER (« ohne Treffpunkt », « nachts », « abgelehnt »), ZEITRAUM, MASS (Anzahl, Stunden, Schnitt, Prozent), GRUPPE (« welcher Kunde », « je Funktion ») und REIHENFOLGE (« am meisten », « zuletzt »).
//  Die Zeilen kommen aus denselben Lesern und Regeln wie die Bildschirme ; das RECHT ist die Ansicht des Gegenstands. Ein Wort, das hier niemand kennt : keine Antwort (freiFinden rend null), nie eine geratene.
// ============================================================
import { teile } from "../erkennen.js";
import { tage as lnTage } from "./ln.js";
import { projektName, lebend, sollIst, sollSatz } from "./projekte.js";
import { gehoertZuProjekt } from "../../../../../modules/projekte/logic.js";
import { nkSichtbarFuer, NK_STATUS_WORT, NK_SCHWERE_WORT } from "../../../../audit/nichtkonformitaeten.js";
import { abwesenheitsListe } from "../../../../../modules/abwesenheit/logic.js";
import { weekEinsaetze, sakraOf } from "../../../../woche.js";
import { istStorniert } from "../../../../istStorniert.js";
import { statusWirkung } from "../../../../lohn.js";
import { tagGeplant } from "../../../../tagMarken.js";
import { funktionsLabel, funktionsCode } from "../../../../funktionen.js";
import { istBuero } from "../../../../einsatzbereich.js";
import { namensSchluessel, gleicherName } from "../../../../format.js";
import { isoDay, dayDate } from "../../../../dates.js";
import { istNachtEinsatz } from "./planung.js";
import { funktionIm } from "./einsatz.js";
import { satz, zahlWort, zeitraum, wochenIn, schichtenIn, inZeit, beruehrt, istOrt, istPerson, datum, tagWort, monatWort, uhr, zahl, stunden, txt, liste, lebt, einmal, aktive, plusTage, spanne, nichtGelesen, tagVon, offenePostenMit, spitze } from "../werkzeug.js";

const PLAN = { view: "plan" }, WT = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const wochentag = (iso) => WT[(new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7];
const klein = (s) => txt(s).toLowerCase();
const ORT = (x) => (x.f.baustelle ? ` auf ${x.f.baustelle}` : ""), KUNDE = (x) => (x.f.kunde ? ` für ${x.f.kunde}` : "");
const istKunde = (x, k) => !x.f.kunde || klein(k) === klein(x.f.kunde), istNr = (x, a) => !x.f.auftrag || klein(a) === klein(x.f.auftrag);
const NEG = /\b(kein|keine|keinen|keiner|keinem|ohne|fehlt|fehlen|nicht|leer|nie)\b/;

/** Der Zeitraum : gesagt, sonst das Jahr (« dieses Jahr », « 2026 »), sonst `sonst` ; null = alles, was geladen ist. */
function zeit(x, n, sonst) {
  if (x.f.zeit.genannt) return zeitraum(x.f);
  const j = +x.heute.slice(0, 4), y = /\b(20\d\d)\b/.exec(n) || (/\b(dieses|dies|laufende[ns]?) jahr\b|\bim jahr\b|\bbisher\b/.test(n) ? [0, j] : /\b(letztes|vergangenes|voriges) jahr\b/.test(n) ? [0, j - 1] : null);
  if (y) return { art: "spanne", von: `${y[1]}-01-01`, bis: `${y[1]}-12-31`, wort: `Im Jahr ${y[1]}` };
  return sonst ? zeitraum(x.f, sonst) : null;
}
const ersterTag = (x) => x.weeks.map((w) => w && w.monday && isoDay(dayDate(w.monday, 0))).filter(Boolean).sort()[0] || "";
const geladenWort = (x, z) => { const a = ersterTag(x); return a && (!z || z.von < a) ? `Gesehen ist der geladene Plan, ab ${datum(a)}.` : ""; };

// ------------------------------------------------------------ die Zeilen je Gegenstand
const DIM = {
  kunde: { re: /\b(kunden?|auftraggebern?|kundschaft)\b/, von: (r) => r.kunde, ein: "Kunde", viele: "Kunden", wo: "bei" },
  baustelle: { re: /\b(baustellen?|orte?|einsatzorte?)\b/, von: (r) => r.baustelle, ein: "Baustelle", viele: "Baustellen", wo: "auf" },
  person: { re: /\b(mitarbeitern?|person|personen|leute|kollegen?|wer|mann)\b/, von: (r) => r.person, ein: "Person", viele: "Personen", wo: "bei" },
  funktion: { re: /\b(funktion|funktionen|taetigkeit(en)?)\b/, von: (r) => r.funktion && funktionsLabel(r.funktion), ein: "Funktion", viele: "Funktionen", wo: "als" },
  wochentag: { re: /\b(wochentage?|welcher tag|welchem tag|welche tage|tage)\b/, von: (r) => r.tag && wochentag(r.tag), ein: "Wochentag", viele: "Wochentage", wo: "am" },
  projekt: { re: /\bprojekte?n?\b/, von: (r) => r.name, ein: "Projekt", viele: "Projekte", wo: "im" },
  monat: { re: /\b(monate?n?)\b/, von: (r) => r.tag && monatWort(r.tag), ein: "Monat", viele: "Monate", wo: "im" },
};
const MASS_WORT = /^(wie|viele?|anzahl|zahl|summe|gesamt|insgesamt|zusammen|durchschnitt(lich(e|en|er)?)?|schnitt|mittel|pro|je|prozent|anteil|quote|meisten|wenigsten|meiste|haeufigsten|haufigsten|starksten?|starkste|schwachsten?|grossten?|groesste|hochsten?|hoechste|langsten?|langste|kurzesten?|oft|selten|zuletzt|letzte[ns]?|nachste[ns]?|stunden|std|schlimmsten?|schlimmste|teuersten?|teuerste)$/;
const STOPP = new Set(("der die das den dem des ein eine einen einem einer eines und oder aber auch noch schon mal denn eigentlich bitte gerade zurzeit jetzt momentan aktuell bis seit ab von vom zu zum zur in im an am auf bei beim mit fuer fur aus nach vor ueber uber unter um ob es er sie wir ihr ich uns mir mich unser unsere unseren unserem unserer mein meine meinen meinem "
  + "wer wen wem was wo wann welche welcher welches welchen welchem wieviel gibt gibts gab gab haben hat habe hatte hatten hattest ist sind war waren wird werden wurde wurden worden sein kann koennen konnen muss muessen mussen soll sollen darf brauchen braucht brauche machen macht gemacht geht gehen laeuft lauft laufen laufenden steht stehen kommt kommen liegt liegen "
  + "zeig zeige zeigen sag sage nenn nenne liste alle alles allen jeder jede jedes jemand niemand sich da dort hier so viel mehr als nur etwa ungefaehr eigentlich davon dabei dafuer welch dass kein keine keinen keiner keinem ohne nicht fehlt fehlen nie leer vorhanden eingetragen einziger einzige bitte denn dieses diese dieser diesen diesem jahr jahre jahren laufende letztes vergangenes voriges heute morgen gestern").split(" "));

const F = (re, ok, wort) => ({ re, ok, wort });
/** Ein Feld : « ohne Treffpunkt » oder « mit Treffpunkt ». */
const feld = (re, hat, wort, was = "") => ({ re, hat, wort, was });

function schichtZeilen(x, z, { alle = false } = {}) {
  const Z = z || { von: "0000-01-01", bis: "9999-12-31" };
  return schichtenIn(x, Z, { alle }).filter((e) => istOrt(x, e.baustelle) && istKunde(x, e.kunde) && istNr(x, e.anr) && istPerson(x, e.name, e.maId))
    .map((e) => ({ tag: e.iso, person: txt(e.name), maId: txt(e.maId), baustelle: txt(e.baustelle), kunde: txt(e.kunde), funktion: txt(e.funktion), min: e.net || 0, e, zaehlt: true, storniert: istStorniert(e.status), ausfall: /^Ausfall/.test(statusWirkung(e.status).label), offen: !!e.unbestaetigt, nacht: istNachtEinsatz(e) }))
    .sort((a, b) => a.tag.localeCompare(b.tag) || txt(a.e.von).localeCompare(txt(b.e.von)));
}
function tagZeilen(x, z) {
  const Z = z || { von: "0000-01-01", bis: "9999-12-31" }, aus = [];
  for (const w of wochenIn(x, Z)) {
    const eins = weekEinsaetze(w), posten = offenePostenMit(w);
    liste(w.blocks).forEach((b, bi) => { for (let d = 0; d < 7; d++) {
      const D = (b.days || [])[d] || {}, T = b.titles || [], ort = txt(T[d]) || txt(T.find(Boolean)), iso = isoDay(dayDate(w.monday, d)); if (!tagGeplant(D) || istStorniert(D.status) || !inZeit(iso, Z) || !istOrt(x, ort) || !istKunde(x, D.kunde) || !istNr(x, D.anr)) continue;
      const da = eins.filter((e) => e.block === bi && e.tag === d && txt(e.name)), s = sakraOf(w, bi, d, x.sd, eins), o = posten.filter((p) => p.iso === iso && (p.block === undefined || p.block === bi) && klein(p.baustelle) === klein(ort)).reduce((k, p) => k + p.offen.reduce((m, y) => m + y.anzahl, 0), 0);
      if (x.f.person && !da.some((e) => istPerson(x, e.name, e.maId))) continue;
      aus.push({ tag: iso, baustelle: ort, kunde: txt(D.kunde), anr: txt(D.anr), tp: txt(D.tp), ap: txt(D.ap), uhrzeit: txt(D.uhrzeit), betra: txt(D.z && D.z.betra), sakra: s ? s.name : "", auto: da.some((e) => e.auto), leute: da.length, offen: o, min: da.reduce((k, e) => k + (e.net || 0), 0), material: liste(D.z && D.z.material).length });
    } });
  }
  return aus.sort((a, b) => a.tag.localeCompare(b.tag) || a.baustelle.localeCompare(b.baustelle));
}

/** Z0 25.12 : « der Zettel von Bruno » = die Leistungsnachweise der Baustellen, auf denen Bruno an dem Tag stand, oder die er selbst abgibt. Vorher zählten alle Baustellen des Tages als seine. */
export function seineTage(x, z) {
  if (!x.f.person) return () => true; const da = new Set(schichtZeilen({ ...x, f: { ...x.f, baustelle: null, kunde: null, auftrag: null } }, z).filter((r) => !r.storniert).map((r) => `${r.tag}|${r.baustelle}`));
  return (e) => (txt(e.sakra) && istPerson(x, e.sakra)) || da.has(`${e.iso}|${txt(e.title)}`);
}
const LN_WORT = { angefordert: "fehlt noch", eingereicht: "eingereicht, noch nicht geprüft", akzeptiert: "angenommen", abgelehnt: "abgelehnt", abgeleitet: "liegt zur Unterschrift bereit", unterschrieben: "unterschrieben, noch nicht geprüft" };
/** « älter als zwei Wochen » → Tage. */
const ZAHLWORT = { ein: 1, eine: 1, einem: 1, einer: 1, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6 };
const aelter = (n) => { const m = /\b(?:alter als|langer als|seit(?: mehr als| uber)?|mehr als|uber) (\d+|ein|eine|einem|einer|zwei|drei|vier|funf|sechs) (tag|woche|monat)/.exec(n); return m ? (ZAHLWORT[m[1]] || +m[1]) * { tag: 1, woche: 7, monat: 30 }[m[2]] : null; };

export const GEGENSTAND = {
  "frei-f1": {
    titel: "Schichten im Plan", quelle: "Wochenplan", ansicht: "plan", braucht: ["plan"], gern: ["stammdaten"], ziel: PLAN, ein: "Schicht", viele: "Schichten", sonst: "woche",
    worte: /^(schicht|schichten|einsatz|einsatze|dienste?|nachte?|nachtschicht(en)?|nachts|tagschicht(en)?|wochenende|wochenenden|arbeitet|arbeiten|gearbeitet|geleistet|geplant|eingeplant|eingeteilt|hatte|frei|zeit|unterwegs|einsaetze|drin|bestatigt|unbestatigt|zugesagt|abgesagt|storniert|stornierte|ausgefallen|ausfalle?|sonntags?|samstags?|getan|erledigt|geschafft|passiert|los|uhr|auslastung|ausgelastet|gebraucht|spat|frueh|fruh|zustandig)$/,
    dims: ["kunde", "baustelle", "person", "funktion", "wochentag", "monat"],
    filter: [F(/\b(nachts|nacht|nachte|nachtschicht(en)?)\b/, (r) => r.nacht, "nachts"), F(/\b(storniert\w*|stornierung\w*)\b/, (r) => r.storniert, "storniert"), F(/\b(ausgefallen\w*|ausfall|ausfalle)\b/, (r) => r.ausfall || r.storniert, "ausgefallen"), F(/\b(wochenenden?)\b/, (r) => ["Samstag", "Sonntag"].includes(wochentag(r.tag)), "am Wochenende"),
      { re: /\b(bestatigt|zugesagt)\b/, hat: (r) => !r.offen, wort: "Zusage" }],
    zeilen: (x, z, n) => { const weg = /stornier|ausgefallen|ausfall/.test(n), l = schichtZeilen(x, z, { alle: weg }); const c = funktionIm(x.f.text); return c && !/\bfunktion/.test(n) ? l.filter((r) => [r.e.funktion, r.e.zweitfunktion].some((f) => txt(f) && funktionsCode(f) === c)) : l; },
    zeile: (r) => `${tagWort(r.tag)}: ${r.person}, ${r.baustelle || "ohne Baustelle"}${uhr(r.e) ? `, ${uhr(r.e)}` : ""}`,
    vorher: (x, z, n, l) => zuletztFrei(x, n) || ohneSchicht(x, z, n, l) || auslastung(x, z, n, l),
  },
  "frei-f2": {   // ein Kasten an einem Tag : was der Baustelle fehlt
    titel: "Baustellen im Plan", quelle: "Wochenplan (Angaben am Tag der Baustelle)", ansicht: "plan", braucht: ["plan", "stammdaten"], ziel: PLAN, ein: "Tag", viele: "Tage", sonst: "woche", abHeute: true, gruppe: "baustelle",
    worte: /^(schicht|schichten|einsatz|einsatze|treffpunkte?|uhrzeit(en)?|ansprechpartner|bauleitung|bauleiter|nummer|a|anr|auftragsnummer|betra|sipla|auto|autos|fahrzeuge?|fahrer|sakras?|aufsicht|besetzt|unbesetzt|offen|offene|offenen|posten|geplant|angaben?|material|platze?|kunden?)$/,
    dims: ["baustelle", "kunde", "wochentag"],
    filter: [feld(/\btreffpunkte?\b/, (r) => !!r.tp, "Treffpunkt", "tp"), feld(/\b(uhrzeit\w*)\b/, (r) => !!r.uhrzeit, "Uhrzeit", "uhrzeit"), feld(/\b(ansprechpartner|bauleit\w+)\b/, (r) => !!r.ap, "Ansprechpartner", "ap"), feld(/\b(a nummer|auftragsnummer|anr)\b/, (r) => !!r.anr, "A-Nummer", "anr"), feld(/\bbetra\b/, (r) => !!r.betra, "Betra", "betra"),
      feld(/\b(sakras?|aufsicht)\b/, (r) => !!r.sakra, "Sakra", "sakra"), feld(/\b(autos?|fahrzeuge?|fahrer)\b/, (r) => r.auto, "Auto"), feld(/\bmaterial\b/, (r) => r.material > 0, "Material"), F(/\b(offene?n?|unbesetzt|posten)\b/, (r) => r.offen > 0, "mit offenen Posten"), feld(/\bbesetzt\b/, (r) => !r.offen, "volle Besetzung")],
    zeilen: (x, z) => tagZeilen(x, z), zeile: (r) => `${tagWort(r.tag)}: ${r.baustelle}${r.uhrzeit ? `, ${r.uhrzeit}` : ""}${r.offen ? `, ${zahlWort(r.offen, "Posten", "Posten")} ohne Person` : ""}`,
  },
  "frei-f3": {
    titel: "Leistungsnachweise", quelle: "Wochenplan und LN-Management", ansicht: "ln", braucht: ["plan", "lnMagazin"], ziel: { view: "ln" }, ein: "Leistungsnachweis", viele: "Leistungsnachweise", sonst: null,
    worte: /^(ln|lns|leistungsnachweis\w*|abgelehnt\w*|ablehnen|lehnt|unterschrieben|unterschreibt|unterschrift(en)?|unterschreiben|gepruft|geprufte|angenommen|akzeptiert|fertig|komplett|vollstandig|eingereicht|hochgeladen|offen|offene|offenen|alter|langer|tage?|wochen?|abgegeben|schickt|geschickt|schicken|abrechnen|abrechenbar|zwei|drei|vier|sakra|zustandig|bereit)$/,
    dims: ["kunde", "baustelle", "person", "monat"], zusatz: (x) => { const t = aelter(teile(x.f.text).join(" ")); return t ? `, älter als ${zahlWort(t, "Tag", "Tage")} und noch nicht angenommen` : ""; },
    filter: [F(/\b(abgelehnt\w*|ablehnen|lehnt)\b/, (r) => r.st === "abgelehnt", "abgelehnt"), { re: /\b(unterschr\w+)\b/, ok: (r, neg) => (neg ? ["abgeleitet"].includes(r.st) || (r.st === "abgelehnt" && r.grund === "unterschrift_fehlt") : ["unterschrieben", "akzeptiert"].includes(r.st)), wort: "unterschrieben" },
      { re: /\b(gepruft\w*|angenommen|akzeptiert|fertig|komplett|vollstandig|abrechnen|abrechenbar)\b/, hat: (r) => r.st === "akzeptiert", adj: "angenommen" }, F(/\b(offene?n?|fehlt|fehlen)\b/, (r) => r.fehlt, "offen")],
    zeilen: (x, z, n) => { const t = aelter(n), vor = t ? plusTage(x.heute, -t) : null; return lnTage(x, z ? wochenIn(x, z) : x.weeks).filter((e) => (!z || inZeit(e.iso, z)) && e.iso <= x.heute && (!vor || (e.iso < vor && e.lnStatus !== "akzeptiert"))).filter(seineTage(x, z)).map((e) => ({ tag: e.iso, baustelle: txt(e.title), kunde: txt(e.kunde), person: txt(e.sakra), st: e.lnStatus, grund: e.grundId, fehlt: !!e.needsLn, min: 0 })); },
    zeile: (r) => `${r.baustelle}, ${tagWort(r.tag)}: ${LN_WORT[r.st] || r.st}${r.person ? `, zuständig: ${r.person}` : ""}`,
  },
  "frei-f4": {
    titel: "Abweichungen", quelle: "Register der Abweichungen", ansicht: ["abweichungen", "qmcockpit"], braucht: [], ziel: { view: "abweichungen" }, ein: "Abweichung", viele: "Abweichungen", sonst: null, zeitFeld: true,   // ein Profil, das nur seine eigenen Meldungen sieht, bekommt nie « keine » für alle
    nurEigene: (x) => !nkSichtbarFuer([{ id: "sicht" }], { drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }).length,
    worte: /^(abweichung(en)?|fehler|mangel|maengel|probleme?|massnahmen?|ursachen?|reklamation(en)?|beschwerden?|offen|offene|offenen|geschlossen|abgeschlossen|erledigt|bearbeitet|schwere|schwer|schwerste[n]?|passiert|passieren|passierte|vorfalle?|haufig|vor|lange|dauert|dauer|tage?|bewertet|behoben|gelost|gemeldet|erfasst|neue?|prufung|wartet|warten|auftreten|treten|kommen)$/,
    dims: ["baustelle", "person", "monat", "wochentag"],
    filter: [F(/\b(geschlossen|abgeschlossen|erledigt|behoben|gelost)\b/, (r) => !r.offen, "abgeschlossen"), F(/\b(offene?n?)\b/, (r) => r.offen, "offen"), F(/\b(reklamation\w*|beschwerden?)\b/, (r) => r.herkunft === "reklamation", "aus Reklamationen"), feld(/\bursachen?\b/, (r) => !!r.ursache, "Ursache"), F(/\b(prufung|wartet|warten)\b/, (r) => r.offen && r.gemeldet, "mit gemeldeter Maßnahme, die Prüfung fehlt")],
    zeilen: (x, z) => { const a = x.welt.abweichungen; if (!Array.isArray(a)) return null;
      return nkSichtbarFuer(a, { drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }).filter((n) => !n.geloescht && !n.deletedAt).map((n) => ({ tag: tagVon(n.erfasstAm), baustelle: txt(n.ziel && n.ziel.bezeichnung), person: txt(typeof n.erfasstVon === "object" ? (n.erfasstVon || {}).name : n.erfasstVon), titel: txt(n.titel) || "Ohne Titel", offen: !n.abschluss, schwere: txt(n.schwere || (n.bewertung || {}).schwere), herkunft: txt(n.herkunft && typeof n.herkunft === "object" ? n.herkunft.art : n.herkunft), ursache: txt(n.ursache && (n.ursache.ergebnis || liste(n.ursache.warum).slice(-1)[0])), gemeldet: liste(n.massnahmen).some((m) => m && m.gemeldetAm && !m.zurueckgezogenAm) && !n.wirksamkeit, dauer: n.abschluss ? Math.round((Date.parse(n.abschluss.am) - Date.parse(n.erfasstAm)) / 864e5) : null, min: 0 }))
        .filter((r) => (!z || inZeit(r.tag, z)) && istOrt(x, r.baustelle)).sort((p, q) => ["hoch", "mittel", "gering", ""].indexOf(p.schwere) - ["hoch", "mittel", "gering", ""].indexOf(q.schwere) || q.tag.localeCompare(p.tag)); },
    zeile: (r) => `${r.titel}: ${[r.baustelle, r.offen ? "offen" : "abgeschlossen", r.schwere ? `Schwere ${klein(NK_SCHWERE_WORT[r.schwere] || r.schwere)}` : "noch nicht bewertet", datum(r.tag) ? `erfasst am ${datum(r.tag)}` : "", r.ursache ? `Ursache: ${r.ursache}` : ""].filter(Boolean).join(", ")}`,
    vorher: (x, z, n, l) => { const d = l.filter((r) => Number.isFinite(r.dauer)); if (/\b(wie lange|dauer|dauert)\b/.test(n)) return d.length ? satz(`Im Schnitt ${zahlWort(Math.round(d.reduce((s, r) => s + r.dauer, 0) / d.length), "Tag", "Tage")} von der Erfassung bis zum Abschluss, gerechnet aus ${zahlWort(d.length, "Abweichung", "Abweichungen")}.`, d.map((r) => ({ text: `${r.titel}: ${zahlWort(r.dauer, "Tag", "Tage")}`, ziel: { view: "abweichungen" } })), { ziel: { view: "abweichungen" } }) : satz("Es ist noch keine Abweichung abgeschlossen. Eine Dauer gibt es deshalb nicht.", [], { ziel: { view: "abweichungen" } });
      if (/\bschlimmste[nr]?\b|\bschwerste[nr]?\b/.test(n)) { const o = l.filter((r) => r.offen); return satz(o.length ? `Am schwersten ist „${o[0].titel}“${o[0].baustelle ? ` auf ${o[0].baustelle}` : ""}${o[0].schwere ? `, Schwere ${klein(NK_SCHWERE_WORT[o[0].schwere] || o[0].schwere)}` : ", noch nicht bewertet"}.` : "Es ist keine Abweichung offen.", o.slice(1).map((r) => ({ text: GEGENSTAND["frei-f4"].zeile(r), ziel: { view: "abweichungen" } })), { ziel: { view: "abweichungen" } }); }
      if (/\bursachen?\b/.test(n) && !NEG.test(n)) { const m = new Map(); for (const r of l) if (r.ursache) m.set(r.ursache, (m.get(r.ursache) || 0) + 1); const g = [...m].sort((a, b) => b[1] - a[1]), o = l.filter((r) => !r.ursache).length; return satz(g.length ? `Am häufigsten: ${spitze(g, (e) => e[1], (e) => e[0]).wort} (${spitze(g, (e) => e[1], (e) => e[0]).n > 1 ? "je " : ""}${g[0][1]}-mal).` : `Bei keiner Abweichung ist eine Ursache eingetragen.`, g.map(([k, v]) => ({ text: `${k}: ${v}-mal`, ziel: { view: "abweichungen" } })), { ziel: { view: "abweichungen" }, ...(o ? { grenze: `Bei ${zahlWort(o, "Abweichung fehlt", "Abweichungen fehlt")} die Ursache.` } : {}) }); }
      return null; },
  },
  "frei-f5": {
    titel: "Projekte", quelle: "Projekte und Wochenplan", ansicht: "projekte", braucht: ["projekteListe", "plan"], nenntSelbst: true, ziel: { view: "projekte" }, ein: "Projekt", viele: "Projekte", sonst: null, zeitFeld: true,
    worte: /^(projekte?|auftrag|auftrage|laufend|lauft|laufen|fertig|beendet|abgeschlossen|vorbei|zu|spat|starten|startet|beginnen|beginnt|endet|enden|plan|geplant|stand|status|risiko|fortschritt|baufortschritt|leitet|leiter|schichten|budget|soll|team|offen|gewonnen|neu|neue|bearbeiten|bearbeitet|meilensteine?|unterlagen|kosten|kostet|geschafft)$/,
    dims: ["projekt", "kunde"], kern: "projekt", menge: (k, std) => k.reduce((s, r) => s + (std ? r.min : r.n), 0), je: "Schicht",
    filter: [F(/\b(fertig|beendet|abgeschlossen|vorbei)\b/, (r, n, x, z) => (z ? inZeit(r.bis, z) && r.bis < x.heute : r.bis && r.bis < x.heute), "abgeschlossen"), F(/\b(enden|endet)\b/, (r, n, x, z) => (z ? inZeit(r.bis, z) : r.bis >= x.heute), "mit Ende in dieser Zeit"), F(/\b(starten|startet|beginnen|beginnt)\b/, (r, n, x, z) => (z ? inZeit(r.von, z) : r.von > x.heute), "mit Beginn in dieser Zeit"), F(/\b(laufend|laufen(?!.*\baus\b)|lauft(?!.*\baus\b)|gerade|aktuell)\b/, (r, n, x) => (!r.von || r.von <= x.heute) && (!r.bis || r.bis >= x.heute), "mitten in der Laufzeit"), feld(/\b(plan|geplant|schichten)\b/, (r) => r.n > 0, "Schichten im Plan")],
    zeilen: (x) => lebend(x.q.projekteListe.projekte).filter((p) => istKunde(x, p.kunde)).map((p) => { const S = schichtZeilen({ ...x, f: { ...x.f, baustelle: null, person: null, kunde: null, auftrag: null } }, null).filter((r) => gehoertZuProjekt(p, r.e)), h = sollIst(x, p); return { p, name: projektName(p), kunde: txt(p.kunde), von: txt(p.zeitraum && p.zeitraum.von).slice(0, 10), bis: txt(p.zeitraum && p.zeitraum.bis).slice(0, 10), S, n: S.length, min: S.reduce((s, r) => s + r.min, 0), h, baustelle: "", tag: "" }; }),
    zeile: (r) => `${r.name}${r.kunde ? `, Kunde: ${r.kunde}` : ""}${r.von || r.bis ? `, ${spanne(r.von || r.bis, r.bis || r.von)}` : ""}, ${r.n ? zahlWort(r.n, "Schicht", "Schichten") : "keine Schicht im Plan"}`,
    vorher: (x, z, n, l) => projektKarte(x, z, n, l),
  },
  "frei-f6": {
    titel: "Fahrten", quelle: "Fahrgemeinschaften", ansicht: "fahrgemeinschaft", braucht: ["fahrtListe"], ziel: { view: "fahrgemeinschaft" }, ein: "Fahrt", viele: "Fahrten", sonst: "woche",
    worte: /^(fahrt|fahrten|fahrgemeinschaft(en)?|fahrt|fahrer|mitfahrer|fahrzeuge?|auto|autos|wagen|fahrt|fahren|faehrt|bestatigt|privat|privaten?|voll|besetzt|abgesagt|problem|probleme|treffpunkt|uhrzeit|abfahrt|platze?|kilometer|km|gespart|eigenen?)$/,
    dims: ["person", "baustelle", "wochentag"],
    filter: [{ re: /\bbestatigt\b/, hat: (r) => r.status === "Bestätigt", wort: "Bestätigung" }, F(/\b(probleme?|abgesagt)\b/, (r) => r.status === "Problem" || r.abgesagt > 0, "mit einem Problem"), F(/\b(privat\w*|eigenen?)\b/, (r) => r.privat, "mit privatem Auto"), F(/\b(voll|besetzt)\b/, (r) => r.plaetze > 0 && r.mit >= r.plaetze, "ohne freien Platz"), feld(/\btreffpunkt\b/, (r) => !!r.tp, "Treffpunkt"), feld(/\b(uhrzeit|abfahrt)\b/, (r) => !!r.ab, "Abfahrtszeit")],
    zeilen: (x, z) => [...liste(x.q.fahrtListe.gemeinschaften).filter((g) => g && !["Verworfen", "Abgelehnt"].includes(g.status)).map((g) => ({ tag: txt(g.datum), baustelle: txt(g.baustelle), person: txt((g.fahrer || {}).name), status: txt(g.status), mit: liste(g.mitfahrer).length, namen: liste(g.mitfahrer).map((m) => txt(m.name)), plaetze: Number(g.plaetze) || 0, privat: g.fahrzeugId === "privat" || g.fahrzeugArt === "privat", tp: txt(g.treffpunkt), ab: txt(g.abfahrtZeit), abgesagt: Object.keys(g.absagen || {}).length, min: 0 })),
      ...liste(x.q.fahrtListe.hand).filter(lebt).map((h) => ({ tag: txt(h.datum), baustelle: txt(h.baustelle || h.zielOrt), person: txt(h.fahrerName), status: "Bestätigt", mit: liste(h.mitfahrer).length, namen: liste(h.mitfahrer).map((m) => txt(m.name)), plaetze: 0, privat: false, tp: txt(h.abfahrtOrt), ab: txt(h.abfahrtZeit), abgesagt: 0, min: 0 }))].filter((r) => (!z || inZeit(r.tag, z)) && istOrt(x, r.baustelle) && (!x.f.person || [r.person, ...r.namen].some((k) => gleicherName(k, x.f.person)))).sort((a, b) => a.tag.localeCompare(b.tag)),
    zeile: (r) => `${tagWort(r.tag)}: ${r.person || "Fahrer offen"} nach ${r.baustelle || "ohne Ziel"}${r.ab ? `, Abfahrt ${r.ab}` : ""}, ${r.status}${r.namen.length ? `, dabei: ${r.namen.join(", ")}` : ", allein"}`,
  },
  "frei-f7": {
    titel: "Personen", quelle: "Stammdaten", ansicht: ["stamm", "plan"], braucht: ["stammdaten"], gern: ["verwaltung"], ziel: { view: "stamm" }, ein: "Person", viele: "Personen", sonst: null, zeitFeld: true,
    worte: /^(mitarbeiter\w*|personen|person|leute|kollegen|sakras?|sipos?|sicherungsposten|sicherungsaufsicht(en)?|sas|bup|helfer|funktion|funktionen|qualifikation|konnen|ausgebildet|teilzeit|vollzeit|minijob|festangestellt)$/,
    dims: ["funktion"],
    filter: [F(/\bteilzeit\b/, (r) => /teilzeit/i.test(r.vertrag), "in Teilzeit"), F(/\b(vollzeit|festangestellt)\b/, (r) => /vollzeit|fest/i.test(r.vertrag), "in Vollzeit"), F(/\bminijob\b/, (r) => /minijob|geringf/i.test(r.vertrag), "im Minijob")],
    zeilen: (x) => { const zu = x.q.verwaltung && x.q.verwaltung.maFunktionen, c = funktionIm(x.f.text); return aktive(x).filter((m) => !istBuero(m)).map((m) => ({ person: txt(m.name), codes: einmal([...liste(m.funktionen), ...liste(zu && zu[m.id])].map((f) => funktionsCode(typeof f === "object" ? f.code || f.funktion : f)).filter(Boolean)), vertrag: txt(m.vertrag), min: 0, tag: "" })).filter((r) => !c || r.codes.includes(c)).map((r) => ({ ...r, funktion: c || r.codes[0] || "", nurCode: c })).sort((a, b) => a.person.localeCompare(b.person)); },
    zeile: (r) => `${r.person}${r.codes.length ? `: ${r.codes.map((c) => funktionsLabel(c)).join(", ")}` : ""}`,
    zusatz: (x) => { const c = funktionIm(x.f.text); return c ? ` mit der Funktion ${funktionsLabel(c)}` : ""; },
  },
};

// ------------------------------------------------------------ besondere Sätze eines Gegenstands
/** « Welche Mitarbeiter haben diese Woche keine Schicht? » */
function ohneSchicht(x, z, n, l) {
  if (!/\b(mitarbeiter\w*|leute|personen|kollegen|wer)\b/.test(n) || !/\b(keine|keinen|ohne|nicht|nie)\b.*\b(schicht\w*|einsatz\w*|eingeplant|eingeteilt|gearbeitet)\b/.test(n) || !aktive(x).length) return null;
  const l2 = aktive(x).filter((m) => !istBuero(m) && !l.some((r) => (r.maId && txt(m.id) ? r.maId === txt(m.id) : gleicherName(r.person, m.name)))).map((m) => txt(m.name)).sort((a, b) => a.localeCompare(b));
  return satz(`${z.wort}${ORT(x)}: ${l2.length ? zahlWort(l2.length, "Person hat", "Personen haben") : "Niemand ist"} ${l2.length ? "keine Schicht" : "ohne Schicht"} im Plan.`, l2.map((t) => ({ text: t, ziel: PLAN })), { ziel: PLAN, max: 30, grenze: `Urlaub und Krankheit sind hier nicht abgezogen.${geladenWort(x, z) ? ` ${geladenWort(x, z)}` : ""}` });
}
/** « Wann hatte X zuletzt frei? » : der letzte Tag vor heute ohne Schicht, soweit der Plan geladen ist. */
function zuletztFrei(x, n) {
  if (!x.f.person || !/\bfrei\b/.test(n) || !/\b(zuletzt|letztes mal|letzte mal)\b/.test(n)) return null; const ab = ersterTag(x), l = schichtZeilen({ ...x, f: { ...x.f, baustelle: null, kunde: null, auftrag: null } }, null).map((r) => r.tag); let d = plusTage(x.heute, -1), k = 0; while (ab && d >= ab && l.includes(d)) { d = plusTage(d, -1); k++; }
  if (!ab || d < ab) return satz(`${x.f.person}: Im geladenen Plan ist bis gestern kein freier Tag.`, [], { ziel: PLAN, grenze: geladenWort(x, null) });
  const von = [...l].reverse().find((t) => t < d); return satz(`${x.f.person} hatte zuletzt am ${tagWort(d)} frei.`, [{ text: k ? `Danach ${zahlWort(k, "Tag", "Tage")} hintereinander mit Schicht` : "Das war gestern", ziel: PLAN }, ...(von ? [{ text: `Letzte Schicht davor: ${tagWort(von)}`, ziel: PLAN }] : [])], { ziel: PLAN, grenze: `Frei heißt: keine Schicht im Plan. ${geladenWort(x, null)}`.trim() });
}
/** « Wie ist die Auslastung? » : wer eingeplant ist, von allen, die an dem Tag arbeiten könnten. */
function auslastung(x, z, n, l) {
  if (!/\bauslastung\b|\bausgelastet\b/.test(n)) return null; const P = aktive(x).filter((m) => !istBuero(m)); if (!P.length) return nichtGelesen("Auslastung", "Die Stammdaten sind gerade nicht gelesen.", PLAN);
  const t = []; for (let d = z.von; d <= z.bis && t.length < 62; d = plusTage(d, 1)) { const n1 = einmal(l.filter((r) => r.tag === d).map((r) => r.maId || klein(r.person))).length; if (!["Samstag", "Sonntag"].includes(wochentag(d)) || n1) t.push([d, n1]); }
  const s = t.reduce((k, [, v]) => k + v, 0), p = t.length ? (s / (t.length * P.length)) * 100 : 0;
  return satz(`${z.wort}: Im Schnitt sind ${zahl(p, 0)} Prozent der Leute eingeplant, ${zahl(s / (t.length || 1), 1)} von ${P.length} am Tag.`, t.map(([d, v]) => ({ text: `${tagWort(d)}: ${v} von ${P.length}`, ziel: PLAN })), { ziel: PLAN, max: 31, grenze: "Urlaub und Krankheit sind nicht abgezogen. Samstag und Sonntag zählen nur mit, wenn gearbeitet wird." });
}
/** Ein Projekt beim Namen : alles, was die App dazu weiß, in einem Satz und seinen Zeilen. */
function projektKarte(x, z, n, l) {
  const s = ` ${teile(x.f.text).join(" ")} `, r = l.filter((k) => { const t = teile(k.p.titel).join(" "); return t.length >= 4 && s.includes(` ${t} `); }).sort((a, b) => txt(b.p.titel).length - txt(a.p.titel).length)[0]; if (!r) return null;
  const komm = r.S.filter((e) => e.tag >= x.heute && (!z || inZeit(e.tag, z))), P = einmal(komm.map((e) => e.person)), orte = einmal([...liste(r.p.baustellen), ...r.S.map((e) => e.baustelle)]), ziel = { view: "projekte" };
  const stand = r.bis && r.bis < x.heute ? `das Ende war am ${datum(r.bis)}` : r.von && r.von > x.heute ? `beginnt am ${datum(r.von)}` : r.bis ? `läuft bis ${datum(r.bis)}` : "ohne eingetragenes Ende";
  return satz(`${r.name}: ${stand}, ${komm.length ? `${z ? `${z.wort} ` : "noch "}${zahlWort(komm.length, "Schicht", "Schichten")} im Plan` : `${z ? `${z.wort} ` : ""}keine kommende Schicht im Plan`}.`,
    [{ text: sollSatz(r.p, r.h), ziel }, r.kunde ? { text: `Kunde: ${r.kunde}`, ziel } : null, orte.length ? { text: `Baustellen: ${orte.join(", ")}`, ziel } : null, P.length ? { text: `Eingeplant: ${P.slice(0, 12).join(", ")}${P.length > 12 ? ` und ${P.length - 12} weitere` : ""}`, ziel: PLAN } : null, ...komm.slice(0, 6).map((e) => ({ text: GEGENSTAND["frei-f1"].zeile(e), ziel: PLAN }))].filter(Boolean),
    { ziel, max: 14, ...(/\bleit(et|er)\b/.test(n) ? { grenze: "Einen Verantwortlichen je Projekt führt die App nicht." } : /\brisiko\b/.test(n) ? { grenze: "Ein eigenes Feld für Risiken führt die App nicht. Ich sage dir Zeit, Stunden und Besetzung." } : /\bmeilenstein|\bfortschritt|\bbaufortschritt/.test(n) ? { grenze: "Meilensteine und Baufortschritt führt die App nicht als Zahl." } : /\bkoste[tn]?\b/.test(n) ? { grenze: "Kosten rechnet die App je Baustelle und Monat, nicht im Projekt. Frag mich nach den Kosten der Baustelle." } : {}) });
}

// ------------------------------------------------------------ lesen : Filter, Gruppe, Maß, Reihenfolge
function lesen(x, S) {
  const n = ` ${teile(x.f.text).join(" ")} `, neg = NEG.test(n), zuletzt = /\b(zuletzt|letztes mal|letzte mal)\b/.test(n), naechst = /\b(wann|nachste[nrs]?|als nachstes|wieder)\b/.test(n) && !zuletzt && !x.f.zeit.genannt && /\bwann\b/.test(n);
  const rang = /\b(meisten|meiste|haufigsten|starksten?|starkste|grossten?|hochsten?|langsten?|langste|teuersten?|oft)\b/.test(n) ? 1 : /\b(wenigsten|seltensten|schwachsten?|kleinsten?|kurzesten?)\b/.test(n) ? -1 : 0;
  const statistik = rang !== 0 || /\b(wie viele|wieviele|anzahl|durchschnitt\w*|schnitt|prozent|anteil|quote)\b/.test(n);
  let z = zuletzt || naechst ? null : zeit(x, n, S.sonst && statistik && S.sonst === "woche" ? "monat" : S.sonst); if (z && S.abHeute && z.von < x.heute && z.bis >= x.heute) z = { ...z, von: x.heute, wort: `${z.wort}, ab heute` };
  if (z && /\b(gearbeitet|geleistet|geschafft|gemacht|erledigt)\b/.test(n) && z.bis >= x.heute && z.von < x.heute) z = { ...z, bis: plusTage(x.heute, -1), wort: `${z.wort} bis gestern` };
  if (S.braucht.includes("plan") && z && !S.zeitFeld && !wochenIn(x, z).length) return satz(`${z.wort}: Dafür ist kein Wochenplan geladen.`, [], { ziel: S.ziel, grenze: geladenWort(x, z) });
  const alle = S.zeilen(x, z, n); if (!alle) return nichtGelesen(S.titel, "", S.ziel);
  const vorweg = S.vorher && S.vorher(x, z, n, alle); if (vorweg) return vorweg;
  const an = S.filter.filter((f) => f.re.test(n)), wahr = (r) => an.every((f) => (f.hat ? f.hat(r) !== neg : f.ok(r, neg, x, z))), l = alle.filter(wahr);
  const fw = an.map((f) => (f.adj ? `${neg ? "nicht " : ""}${f.adj}` : f.hat ? `${neg ? "ohne" : "mit"} ${f.wort}` : f.wort)).join(", "), mit = `${fw ? ` ${fw}` : ""}${S.zusatz ? S.zusatz(x) : ""}`, eigen = !!(S.nurEigene && S.nurEigene(x)), wo = `${eigen ? "Von dir gemeldet, " : ""}${z ? z.wort : ""}${ORT(x)}${KUNDE(x)}${x.f.person && S !== GEGENSTAND["frei-f7"] ? `, ${x.f.person}` : ""}`.trim().replace(/,$/, ""), kopf = (t) => { const s = wo ? `${wo}: ${t}` : t; return s.charAt(0).toUpperCase() + s.slice(1); }, opt = { ziel: S.ziel, max: 20, ...(S.braucht.includes("plan") && geladenWort(x, z) && !S.zeitFeld ? { grenze: geladenWort(x, z) } : {}), ...(eigen ? { grenze: "Du siehst nur, was du selbst gemeldet hast. Die Zahl für alle sagt dir das Qualitätsmanagement." } : {}) };
  const zeilen = (k) => k.map((r) => ({ text: S.zeile(r), ziel: S.ziel })), std = /\b(stunden|std)\b/.test(n), menge = (k) => (S.menge ? S.menge(k, std) : std ? k.reduce((s, r) => s + r.min, 0) : k.length), sag = (v, g) => (std ? stunden(v) : g && S.je ? zahlWort(v, "Schicht", "Schichten") : zahlWort(v, S.ein, S.viele));
  const W = an.find((f) => f.was); if (W && !neg && !statistik) {   // « Wo ist der Treffpunkt morgen in …? » : der Eintrag selbst, nicht wie viele einen haben
    const o = alle.filter((r) => !r[W.was]), T = einmal(l.map((r) => `${r.baustelle}: ${r[W.was]}`)); return satz(kopf(T.length === 1 ? `${W.wort}${x.f.baustelle ? "" : ` auf ${l[0].baustelle}`}: ${l[0][W.was]}.` : l.length ? `${W.wort} an ${zahlWort(l.length, "Einsatztag", "Einsatztagen")} eingetragen${o.length ? `, an ${o.length} nicht` : ""}.` : alle.length ? `Es ist kein Eintrag für ${W.wort} da.` : "Es ist nichts geplant."), T.length === 1 && !o.length ? [] : [...l.map((r) => ({ text: `${r.baustelle}, ${tagWort(r.tag)}: ${r[W.was]}`, ziel: S.ziel })), ...o.map((r) => ({ text: `${r.baustelle}, ${tagWort(r.tag)}: nicht eingetragen`, ziel: S.ziel }))], opt); }
  if (zuletzt || naechst) { const k = zuletzt ? l.filter((r) => r.tag && r.tag <= x.heute) : l.filter((r) => r.tag >= x.heute), r = zuletzt ? k[k.length - 1] : k[0]; return r ? satz(`${zuletzt ? "Zuletzt" : "Als Nächstes"} ${S.zeile(r)}.`, zeilen(zuletzt ? k.slice(-6, -1).reverse() : k.slice(1, 6)), { ...opt, grenze: geladenWort(x, null) }) : satz(kopf(`${zuletzt ? "Bis heute" : "Ab heute"} steht im geladenen Plan ${S.ein === "Schicht" ? "keine Schicht" : `nichts zu ${S.viele}`}${mit}.`), [], { ...opt, grenze: geladenWort(x, null) }); }
  if (/\b(prozent|anteil|quote)\b/.test(n) && an.length) return satz(kopf(alle.length ? `${zahl((l.length / alle.length) * 100, 0)} Prozent${mit}, ${l.length} von ${zahlWort(alle.length, S.ein, S.viele)}.` : `Es gibt keine ${S.viele}.`), [], opt);
  const jeP = /\b(pro|je) (mitarbeiter|person|kopf|mann|kollege)\b/.test(n) && S.dims.includes("person"), schnitt = /\b(durchschnitt\w*|schnitt|mittel)\b/.test(n);
  if (jeP || (schnitt && /\b(stunden|schichten)\b/.test(n))) { const P = einmal(l.map((r) => r.person)).length; if (!P) return satz(kopf(`Es gibt keine ${S.viele}${mit}.`), [], opt); const je = [...gruppen(l, DIM.person, menge)]; return satz(kopf(`Im Schnitt ${std ? stunden(menge(l) / P) : `${zahl(l.length / P, 1)} ${S.viele}`} je Person${mit}, ${zahlWort(P, "Person", "Personen")}.`), je.map(([k, v]) => ({ text: `${k}: ${sag(v)}`, ziel: S.ziel })), opt); }
  const gr = gruppeIm(n, S, rang);
  if (gr && rang) {
    const g = gruppen(l, DIM[gr], menge); if (!g.length) return satz(kopf(`Es gibt keine ${S.viele}${mit}.`), [], opt); if (rang < 0) g.reverse();
    const vorn = g.filter((e) => e[1] === g[0][1]).map((e) => e[0]);
    return satz(kopf(`${rang < 0 ? "Am wenigsten" : "Am meisten"}${mit}: ${vorn.slice(0, 3).join(", ")}${vorn.length > 3 ? ` und ${vorn.length - 3} weitere` : ""}, ${vorn.length > 1 ? "je " : ""}${sag(g[0][1], 1)}.`), g.map(([k, v]) => ({ text: `${k}: ${sag(v, 1)}`, ziel: S.ziel })), { ...opt, max: 15 });
  }
  if (/\b(wie viele|wieviele|anzahl|wie viel)\b/.test(n)) {
    const nach = /\b(?:wie viele|wieviele|anzahl|wie viel) (?:\w+ )?(\w+)/.exec(n), d = S.dims.find((k) => nach && DIM[k].re.test(` ${(/\b(?:wie viele|wieviele|anzahl) ((?:\w+ ?){1,2})/.exec(n) || ["", ""])[1]} `) && k !== "wochentag");
    if (d && !std) { const g = gruppen(l, DIM[d], menge); return satz(kopf(`${g.length ? zahlWort(g.length, DIM[d].ein, DIM[d].viele) : `Keine ${DIM[d].ein}`}${mit}.`), g.map(([k, v]) => ({ text: `${k}: ${sag(v)}`, ziel: S.ziel })), opt); }
    const g = S.dims[0] && l.length > 6 ? gruppen(l, DIM[S.dims.includes("baustelle") ? "baustelle" : S.dims[0]], menge) : null;
    return satz(kopf(`${std ? stunden(menge(l)) : l.length ? sag(l.length) : `Keine ${S.viele}`}${mit}.`), g && g.length > 1 ? g.map(([k, v]) => ({ text: `${k}: ${sag(v)}`, ziel: S.ziel })) : zeilen(l), opt);
  }
  if (gr && gr !== S.kern) {
    const g = gruppen(l, DIM[gr], menge); return satz(kopf(g.length ? `${zahlWort(g.length, DIM[gr].ein, DIM[gr].viele)}${mit}${g.length <= 4 ? `: ${g.map((e) => e[0]).join(", ")}` : ""}.` : an.length ? `Keine ${DIM[gr].ein}${mit}.` : `Es gibt keine ${S.viele}.`),
      g.map(([k]) => { const t = l.filter((r) => DIM[gr].von(r) === k || (gr === "person" && namensSchluessel(txt(r.person)) === namensSchluessel(k))), T = einmal(t.map((r) => r.tag)).filter(Boolean); const E = gr === "person" && T.length === 1 ? einmal(t.map((r) => [r.baustelle, r.e && uhr(r.e)].filter(Boolean).join(", "))).filter(Boolean) : []; if (E.length) return { text: `${k}: ${E.join(" und ")}`, ziel: S.ziel }; return { text: `${k}${T.length ? `: ${T.length > 3 ? `${zahlWort(T.length, "Tag", "Tage")}, ${datum(T[0])} bis ${datum(T[T.length - 1])}` : T.map((d) => tagWort(d)).join(" und ")}` : ""}`, ziel: S.ziel }; }), opt);
  }
  return satz(kopf(l.length ? `${sag(std ? menge(l) : l.length)}${mit}.` : `Keine ${S.viele}${mit}.`), zeilen(l), opt);
}
const gruppen = (l, D, menge) => { const m = new Map(), wer = new Map(); for (const r of l) { let k = txt(D.von(r)); if (!k) continue; if (D === DIM.person) { const id = txt(r.maId) || namensSchluessel(k); k = wer.get(id) || wer.get(namensSchluessel(k)) || k; wer.set(id, k); wer.set(namensSchluessel(k), k); } if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return [...m].map(([k, v]) => [k, menge(v)]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
/** Wonach gefragt ist : das Wort nach « welche », « bei welchem », « je » ; « wer » = die Person ; « wo » = die Baustelle. */
function gruppeIm(n, S, rang) {
  const m = /\b(?:welche[rsnm]?|je|pro|nach) ((?:\w+ ?){1,2})/.exec(n), wort = m ? ` ${m[1]} ` : /\b(wer|wessen|wem|wen)\b/.test(n) ? " wer " : /\bwo\b/.test(n) ? " baustelle " : "";
  return S.dims.find((k) => DIM[k].re.test(wort)) || (rang ? S.gruppe || null : null);
}

/** « Wie viele Sipos brauche ich am Freitag? » : jeder Posten im Plan, besetzt oder offen, je Funktion. */
const BEDARF = {
  titel: "Bedarf je Funktion", quelle: "Wochenplan (Posten und Funktionen)", ansicht: "plan", braucht: ["plan"],
  leser(x) {
    const z = zeitraum(x.f, "woche"); if (!wochenIn(x, z).length) return satz(`${z.wort}: Dafür ist kein Wochenplan geladen.`, [], { ziel: PLAN, grenze: geladenWort(x, z) });
    const code = funktionIm(x.f.text), nurOffen = /\bfehlt\b/.test(x.f.text), alle = new Map(), auf = new Map(), plus = (m, k, n) => m.set(k, (m.get(k) || 0) + n), wo = [];
    for (const r of schichtZeilen(x, z)) plus(alle, funktionsCode(r.funktion) || r.funktion || "ohne", 1);
    for (const p of wochenIn(x, z).flatMap((w) => offenePostenMit(w)).filter((p) => inZeit(p.iso, z) && istOrt(x, p.baustelle))) for (const o of p.offen) if (!code || o.code === code) { plus(auf, p.ohneFunktion ? "ohne" : o.code, o.anzahl); wo.push({ text: p.ohneFunktion ? `${tagWort(p.iso)}: ${p.baustelle}${txt(p.uhrzeit) ? `, ${txt(p.uhrzeit)}` : ""}, niemand eingeteilt, Funktion fehlt` : `${tagWort(p.iso)}: ${p.baustelle}${txt(p.uhrzeit) ? `, ${txt(p.uhrzeit)}` : ""}, ${o.anzahl} ${funktionsLabel(o.code)} offen`, ziel: PLAN }); }
    const K = einmal([...alle.keys(), ...auf.keys()]).filter((c) => !code || c === code), summe = (m) => K.reduce((s, c) => s + (m.get(c) || 0), 0), b = summe(alle), o = summe(auf), kopf = `${z.wort}${ORT(x)}${code ? `, ${funktionsLabel(code)}` : ""}`;
    if (nurOffen) return satz(`${kopf}: ${o ? `${zahlWort(o, "Posten ist", "Posten sind")} offen: ${K.filter((c) => auf.get(c)).map((c) => `${auf.get(c)} ${c === "ohne" ? "ohne Funktion" : funktionsLabel(c)}`).join(", ")}` : "Es fehlt keine Funktion, jeder Posten ist besetzt"}.`, wo, { ziel: PLAN, max: 20 });
    return satz(b + o ? `${kopf}: ${zahlWort(b + o, "Posten ist", "Posten sind")} geplant, ${b} besetzt, ${o} offen.` : `${kopf}: Es ist kein Posten geplant.`, [...K.map((c) => ({ text: `${c === "ohne" ? "Ohne Funktion" : funktionsLabel(c)}: ${(alle.get(c) || 0) + (auf.get(c) || 0)}, davon ${auf.get(c) || 0} offen`, ziel: PLAN })), ...wo], { ziel: PLAN, max: 20, grenze: "Gezählt sind die Posten im Plan, je Tag einmal. Was der Kunde zusätzlich will, sehe ich hier nicht." });
  },
};
/** Einzug, Auszug, Schäden, Ende des Vertrags : was beim Vertrag der Unterkunft und bei der Belegung eingetragen ist. */
const HAEUSER = {
  titel: "Übergaben und Ende in den Unterkünften", quelle: "Unterkünfte (Belegungen, Verträge, Protokolle)", ansicht: "unterkunft", nenntSelbst: true, braucht: ["unterkunft"],
  leser(x) {
    const UK = { view: "unterkunft" }, art = (/^(auszug|schaden|uebergabe|ende)/.exec(txt(x.f.text)) || [])[1], ort = klein((/〔([^〕]*)〕/.exec(x.f.text) || [])[1]), H = liste(x.q.unterkunft.liste).filter((u) => lebt(u) && !u.archiviert && txt(u.status) !== "Beendet" && (!ort || [u.name, u.baustelle, u.adresse].some((s) => klein(s).includes(ort))));
    if (!H.length) return satz(ort ? "Dafür ist keine laufende Unterkunft eingetragen." : "Es ist keine laufende Unterkunft eingetragen.", [], { ziel: UK });
    if (art === "auszug" || art === "uebergabe") {
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: "9999-12-31", wort: "Ab heute" }, B = H.flatMap((u) => liste(u.belegungen).filter((b) => lebt(b) && txt(b.name)).flatMap((b) => [["zieht aus", b.bis], ...(art === "uebergabe" ? [["zieht ein", b.von]] : [])].filter(([, d]) => txt(d) && inZeit(txt(d).slice(0, 10), z)).map(([w, d]) => ({ d: txt(d).slice(0, 10), t: `${txt(b.name)} ${w}, ${txt(u.name)}` })))).sort((p, q) => p.d.localeCompare(q.d));
      return satz(B.length ? (art === "uebergabe" ? `Als Nächstes: ${tagWort(B[0].d)}, ${B[0].t}.` : `${z.wort}: ${zahlWort(B.length, "Person zieht", "Personen ziehen")} aus.`) : `${z.wort}: Es ist kein ${art === "auszug" ? "Auszug" : "Einzug oder Auszug"} eingetragen.`, (art === "uebergabe" ? B.slice(1) : B).map((b) => ({ text: `${tagWort(b.d)}: ${b.t}`, ziel: UK })), { ziel: UK, max: 20 });
    }
    if (!Array.isArray(x.q.unterkunft.vertraege)) return nichtGelesen("Verträge der Unterkünfte", "Das ist keine Null.", UK); const V = x.q.unterkunft.vertraege.filter((v) => lebt(v) && H.some((u) => u.id === v.unterkunftId)), name = (v) => txt((H.find((u) => u.id === v.unterkunftId) || {}).name) || "Unterkunft";
    if (art === "schaden") { const P = V.flatMap((v) => liste(v.protokolle).map((p) => ({ v, p }))), l = P.filter((e) => txt(e.p.maengel)); return satz(l.length ? `${zahlWort(l.length, "Protokoll nennt", "Protokolle nennen")} Mängel.` : P.length ? `In ${zahlWort(P.length, "Protokoll", "Protokollen")} steht kein Mangel.` : "Es ist noch kein Protokoll zu Einzug oder Auszug eingetragen.", l.map(({ v, p }) => ({ text: `${name(v)}, ${datum(p.datum)}: ${txt(p.maengel)}`, ziel: UK })), { ziel: UK, max: 20, grenze: "Schäden kenne ich nur aus den Protokollen zu Einzug und Auszug." }); }
    const l = V.filter((v) => txt(v.bis) && txt(v.bis).slice(0, 10) >= x.heute).map((v) => { const u = H.find((k) => k.id === v.unterkunftId), bis = txt(v.bis).slice(0, 10); return { bis, u, laenger: liste(u.belegungen).filter((b) => lebt(b) && txt(b.name) && (!txt(b.bis) || txt(b.bis).slice(0, 10) > bis)).length }; }).sort((p, q) => p.bis.localeCompare(q.bis)), m = l.filter((e) => e.laenger);
    return satz(m.length ? `${zahlWort(m.length, "Vertrag endet", "Verträge enden")}, bevor alle Bewohner ausziehen.` : l.length ? "Kein Vertrag endet, bevor die Bewohner ausziehen." : "Bei keinem laufenden Vertrag ist ein Ende eingetragen.", l.map((e) => ({ text: `${txt(e.u.name)}: Vertrag bis ${datum(e.bis)}${e.laenger ? `, ${zahlWort(e.laenger, "Person bleibt", "Personen bleiben")} länger` : ""}`, ziel: UK })), { ziel: UK, max: 20 });
  },
};

export const FREI = { "frei-f8": BEDARF, "frei-f9": HAEUSER, ...Object.fromEntries(Object.entries(GEGENSTAND).map(([id, S]) => [id, { titel: S.titel, quelle: S.quelle, ansicht: S.ansicht, braucht: S.braucht, gern: S.gern || [], ...(S.nenntSelbst ? { nenntSelbst: true } : {}), leser: (x) => lesen(x, S) }])) };

// ------------------------------------------------------------ verstehen : welcher Gegenstand, und ist jedes Wort bekannt?
const WAHL = [
  ["frei-f3", /\b(ln|lns|leistungsnachweis\w*)\b/], ["frei-f4", /\b(abweichung(en)?|reklamation(en)?|beschwerden?|vorfalle?|ursachen?|massnahmen?|fehler passier\w*|passieren .*fehler)\b/], ["frei-f5", /\bprojekt\w*\b/], ["frei-f6", /\b(fahrt|fahrten|fahrgemeinschaft\w*)\b/],
  ["frei-f2", /\b(treffpunkte?|uhrzeit(en)?|ansprechpartner|betra|a nummer|auftragsnummer|unbesetzt)\b|\b(welche[rn]?|wo|gibt es) .*\b(kein\w*|ohne|fehlt)\b.*\b(sakra|aufsicht|auto|fahrer|material)\b|\b(schicht\w*|baustellen?) .*\b(offen|offene)\b/],
  ["frei-f7", /\bwie viele (mitarbeiter|leute|personen|kollegen|sakras?|sipos?|sicherungsposten|helfer) (sind|haben wir|gibt es|konnen|arbeiten in)\b(?!.*\b(schicht\w*|eingeplant|unterwegs|draussen|im einsatz|gearbeitet)\b)/],
  ["frei-f1", /\b(schicht(en)?|einsatz|einsatze|nachtschicht(en)?|nachte|arbeitet|arbeiten|gearbeitet|geplant|eingeplant|stunden|auslastung|wochentag|frei|gemacht|geschafft|los|passiert)\b/],
];
const ZEIT_WORT = /^(montags?|dienstags?|mittwochs?|donnerstags?|freitags?|samstags?|sonnabends?|sonntags?|wochenende[n]?|woche|wochen|monats?|monat|kw|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember|\d+|nachste[nrs]?|letzte[nrs]?|kommende[nrs]?|vergangene[nrs]?|diese[nrms]?|ubermorgen|vorgestern|jahren|zwischen|weihnachten|silvester|neujahr|heiligabend|tag|tage|tagen)$/;
/** → "frei-f1" … oder null : kein Gegenstand, oder ein Wort, das niemand hier kennt. `namen` : die Wörter der erkannten Namen. */
export function freiFinden(text, namen = []) {
  const w = teile(text), n = ` ${w.join(" ")} `; if (w.length < 2 || w.length > 22) return null;
  const treffer = WAHL.find(([, re]) => re.test(n)); if (!treffer) return null;
  const S = GEGENSTAND[treffer[0]], weg = new Set(namen), dim = (k) => S.dims.some((d) => DIM[d].re.test(` ${k} `));
  const fremd = w.filter((k) => !weg.has(k) && !STOPP.has(k) && !MASS_WORT.test(k) && !ZEIT_WORT.test(k) && !S.worte.test(k) && !dim(k));
  return treffer[0] === "frei-f5" ? (fremd.length <= 4 ? "frei-f5" : null) : fremd.length ? null : treffer[0];
}
