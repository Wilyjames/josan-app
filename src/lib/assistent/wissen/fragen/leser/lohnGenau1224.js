// WILY · DER LOHN, GENAU NACHGESEHEN (A5, 25.12.2026) : lohn-f23 bis lohn-f27, die Fragen des Examens, für die es noch keinen Leser gab. « #wort » sagt, was gefragt ist (gesprochenLohnKurz1224.js).
// Beträge nur mit dem Recht des Lohn-Monats (darfLohnGeld), und immer die Zahl des Schirms : hier wird nichts neu berechnet. Wofür es kein Feld gibt, das sagt die Antwort. PUR.
import { lohnKurzFrage } from "../../../gesprochenLohnKurz1224.js";
import { abwesenheitsListe } from "../../../../../modules/abwesenheit/logic.js";
import { urlaubUnbezahlt } from "../../../../../modules/abwesenheit/regeln.js";
import { urlaubstageListe } from "../../../../../modules/verwaltung/logic.js";
import { darfLohnGeld } from "./lohnGeld.js"; import { darfKrankZahl } from "./mehrLohn.js"; import { befunde } from "./lohn.js";
import { mindestlohnAm } from "../../../../mindestlohn1226.js"; import { gleicherName } from "../../../../format.js";
import { satz, zahlWort, zahl, zeitraum, tagWort, datum, monatWort, plusTage, txt, liste, lebt, einmal, euro, istOrt, istPerson, inZeit, beruehrt, rueckfrage, nichtGelesen, schichtenIn, tagVon, zeitpunkt, spanne } from "../werkzeug.js";

const MONAT = { view: "lohnmonat" }, LOHNZ = { view: "lohn" }, SATZ = { view: "loehne" }, AUTO = { view: "lohnauto" }, ABW = { view: "abwesenheiten" };
/** Ohne « #wort » (das Modell davor ruft « ⇢lohn-f24 <Satz> ») sagt es der Satz selbst. */
const ausSatz = (x) => (/#([a-z]+)/.exec(lohnKurzFrage(txt(x.f.roh || x.f.text).replace(/^⇢\S+\s*/, ""), { personen: [x.f.person].filter(Boolean), baustellen: [x.f.baustelle].filter(Boolean) }, "lohn")) || [])[1] || "";
const was = (x) => (/#([a-z]+)/.exec(txt(x.f.text)) || [])[1] || ausSatz(x), glatt = (s) => txt(s).toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");
const std = (min) => `${zahl(min / 60, Number.isInteger(Math.round(min) / 60) ? 0 : 2).replace(/(,\d)0$/, "$1")} Std.`, WER = "Für wen? Nenn bitte den Namen dazu.";
/** Die Zahl nach « unter », « über », « mehr als » ; sonst die erste Zahl mit Einheit. */
const GRENZE = /\b(unter|weniger als|kleiner als|uber|mehr als|hoher als|ab|mindestens)\s+(\d{1,4}(?:[.,]\d{1,2})?|hundert|funfzig|zwanzig)\b/;
const grenzeIm = (x) => { const m = GRENZE.exec(glatt(x.f.roh || x.f.text)); return m ? { unten: /unter|weniger|kleiner/.test(m[1]), n: { hundert: 100, funfzig: 50, zwanzig: 20 }[m[2]] || Number(m[2].replace(",", ".")) } : null; };
const minuten = (s) => { const m = /^(\d{1,2}):(\d{2})/.exec(txt(s)); return m ? +m[1] * 60 + +m[2] : null; }, brutto = (v, b) => { const a = minuten(v), e = minuten(b); return a == null || e == null ? null : (((e - a) % 1440) + 1440) % 1440; };
/** Die Minuten einer Schicht : die eingetragene Ist-Zeit ohne Pause, sonst null. */
const istMin = (zb) => { const i = zb.ist; if (!i || i.abgleich === "abgelehnt") return null; const d = brutto(i.von, i.bis); if (d == null) return null; const planD = brutto(zb.plan.von, zb.plan.bis), pause = i.pause ?? (planD != null && zb.plan.netto > 0 ? Math.max(0, planD - zb.plan.netto) : 0); return Math.max(0, d - pause); };
const leute = (x) => aktivNamen(x), aktivNamen = (x) => (x.leute || []).filter((m) => m.aktiv !== false && !m.archiviert && !m.ausgetreten);

const SAETZE = {
  prozent(x) {
    const R = x.q.lohnGeld.regeln; if (!Array.isArray(R)) return nichtGelesen("Zuschlagssätze", "Die Regeln des Lohns sind gerade nicht gelesen.", LOHNZ);
    const t = glatt(x.f.roh || x.f.text), art = [["nacht", /nacht/i, "Nacht"], ["sonntag", /sonn/i, "Sonntag"], ["feiertag|weihnacht|silvester|neujahr", /feier|weihnacht|silvester|neujahr|mai/i, "Feiertag"], ["uberstunde|uez", /überstunden|ÜZ/i, "Überstunden"]].find(([k]) => new RegExp(k).test(t));
    const zeile = (r) => ({ text: `${r.name}: ${r.jetzt == null ? "zurzeit kein Satz" : `${zahl(r.jetzt, Number.isInteger(+r.jetzt) ? 0 : 2)} ${r.einheit}`}${r.referenz ? `, ab ${zahl(r.referenz)} Stunden am Tag` : ""}`, ziel: LOHNZ }), l = R.filter((r) => r.art !== "vma"), da = art ? l.filter((r) => art[1].test(r.name)) : l, grenze = "Die Zuschläge gelten nach diesen Regeln für alle. Einen eigenen Zuschlag für eine einzelne Person führt die App nicht.";
    if (!da.length) return satz(`Für ${art[2]} ist keine Regel eingetragen, deshalb gibt es dafür keinen Zuschlag.`, l.filter((r) => r.jetzt != null).map(zeile), { ziel: LOHNZ, grenze });
    if (da.length === 1) return satz(`${zeile(da[0]).text}.`, [], { ziel: LOHNZ, grenze });
    return satz(`${art ? art[2] : "Zuschläge"}: ${zahlWort(da.length, "Regel ist", "Regeln sind")} eingetragen.`, da.map(zeile), { ziel: LOHNZ, grenze });
  },
  erhoehung(x) {
    const S = x.q.lohnGeld.saetze; if (!Array.isArray(S)) return nichtGelesen("Stundensätze", "Die Stundensätze sind gerade nicht gelesen.", SATZ);
    const wort = (s) => `ab ${datum(s.ab)}: ${euro(s.satz)}${s.davor != null ? `, davor ${euro(s.davor)}` : ""} je Stunde`;
    if (x.f.person) { const m = S.filter((s) => istPerson(x, s.name, s.maId))[0], s = m && m.std; if (!s) return satz(`Für ${x.f.person} ist kein Stundensatz eingetragen.`, [], { ziel: SATZ }); if (!datum(s.ab)) return satz(`${x.f.person} bekommt ${euro(s.satz)} je Stunde. Eine Änderung mit Datum ist nicht eingetragen.`, [], { ziel: SATZ });
      return satz(s.davor != null ? `${x.f.person} bekommt seit ${datum(s.ab)} ${+s.satz >= +s.davor ? "mehr" : "weniger"}: ${euro(s.satz)} statt ${euro(s.davor)} je Stunde.` : `${x.f.person}: Der Stundensatz von ${euro(s.satz)} gilt seit ${datum(s.ab)}. Einen früheren Satz gibt es nicht.`, [], { ziel: SATZ, grenze: "Ohne Zuschläge und ohne Sätze je Funktion." }); }
    const l = S.filter((s) => s.std && datum(s.std.ab) && s.std.davor != null).sort((a, b) => b.std.ab.localeCompare(a.std.ab)); return satz(l.length ? `Bei ${zahlWort(l.length, "Person", "Personen")} hat sich der Stundensatz geändert.` : "Es ist keine Änderung eines Stundensatzes mit Datum eingetragen.", l.map((s) => ({ text: `${s.name}, ${wort(s.std)}`, ziel: SATZ })), { ziel: SATZ, max: 20 });
  },
  ohnesatz(x) {
    const S = x.q.lohnGeld.saetze; if (!Array.isArray(S)) return nichtGelesen("Stundensätze", "Die Stundensätze sind gerade nicht gelesen. Das heißt nicht, dass keiner eingetragen ist.", SATZ);
    const da = new Set(leute(x).map((m) => txt(m.id))), A = S.filter((s) => da.has(txt(s.maId))), ohne = A.filter((s) => !s.std && !s.fn.length).map((s) => s.name).sort((a, b) => a.localeCompare(b)), nurFn = A.filter((s) => !s.std && s.fn.length).length;
    return satz(ohne.length ? `Bei ${ohne.length} von ${zahlWort(A.length, "Person", "Personen")} ist gar kein Stundensatz eingetragen.` : `Alle ${A.length} Personen haben einen Stundensatz.`, ohne.map((n) => ({ text: n, ziel: SATZ })), { ziel: SATZ, max: 40, ...(nurFn ? { grenze: `${zahlWort(nurFn, "Person hat", "Personen haben")} nur einen Satz je Funktion, keinen Grundlohn.` } : {}) });
  },
  satzgrenze(x) {   // « unter Mindestlohn » : 13,90 € in 2026, 14,60 € ab 01.01.2027 (Mindestlohnkommission 2025)
    const S = x.q.lohnGeld.saetze, mindest = /mindestlohn/i.test(txt(x.f.text)) ? mindestlohnAm(x.heute) : 0, g = mindest ? { n: mindest, unten: true } : grenzeIm(x); if (!Array.isArray(S)) return nichtGelesen("Stundensätze", "Die Stundensätze sind gerade nicht gelesen.", SATZ); if (!g) return rueckfrage("Welche Grenze? Zum Beispiel: Wer hat einen Stundensatz unter 16 Euro?");
    const da = new Set(leute(x).map((m) => txt(m.id))), A = S.filter((s) => da.has(txt(s.maId))), passt = (v) => (g.unten ? v < g.n : v > g.n), l = A.flatMap((s) => [...(s.std && passt(s.std.satz) ? [{ n: s.name, v: s.std.satz, f: "" }] : []), ...(s.std && passt(s.std.satz) ? [] : s.fn.filter((f) => passt(f.satz)).map((f) => ({ n: s.name, v: f.satz, f: f.f })))]).sort((a, b) => (g.unten ? a.v - b.v : b.v - a.v)), wer = einmal(l.map((e) => e.n)), ohne = A.filter((s) => !s.std && !s.fn.length).length, wort = mindest ? `unter dem gesetzlichen Mindestlohn von ${euro(g.n)}` : `${g.unten ? "unter" : "über"} ${euro(g.n)}`;
    return satz(wer.length ? `${zahlWort(wer.length, "Person hat", "Personen haben")} einen Stundensatz ${wort}.` : `Niemand hat einen Stundensatz ${wort}.`, l.map((e) => ({ text: `${e.n}${e.f ? ` (${e.f})` : ""}: ${euro(e.v)}`, ziel: SATZ })), { ziel: SATZ, max: 30, ...(ohne || mindest === 13.9 ? { grenze: [mindest === 13.9 ? `Ab 01.01.2027 gelten 14,60 €, darunter ${((n) => (n === 1 ? "liegt dann 1 Person" : `liegen dann ${n || "keine"} Personen`))(A.filter((s) => [s.std, ...s.fn].some((f) => f && f.satz < 14.6)).length)}.` : "", ohne ? `Bei ${zahlWort(ohne, "Person", "Personen")} ist kein Stundensatz eingetragen, sie zählen hier nicht mit.` : ""].filter(Boolean).join(" ") } : {}) });
  },
  vmatage(x) {
    const M = x.q.lohnGeld.jetzt, wort = monatWort(x.q.lohnGeld.mk), z = zeitraum(x.f, "monat"), laeuft = x.q.lohnGeld.mk >= x.heute.slice(0, 7) ? " bisher" : ""; if (!M) return nichtGelesen(`Verpflegung im ${wort}`, "", MONAT);
    const hier = x.f.baustelle ? new Set(schichtenIn(x, { ...z, von: `${x.q.lohnGeld.mk}-01`, bis: `${x.q.lohnGeld.mk}-31` }).filter((e) => istOrt(x, e.baustelle)).map((e) => txt(e.name))) : null, l = M.zeilen.filter((e) => istPerson(x, e.name, e.maId) && (!hier || [...hier].some((n) => gleicherName(n, e.name)))).sort((a, b) => b.vmaTage - a.vmaTage || a.name.localeCompare(b.name));
    if (!l.length) return satz(`${wort}: ${x.f.person || "Hier"} ${x.f.person ? "hat keine" : "gibt es keine"} Abrechnung bei den Baustellen.`, [], { ziel: MONAT }); if (x.f.person) return satz(`${l[0].name}, ${wort}:${laeuft} ${zahlWort(l[0].vmaTage, "Tag", "Tage")} mit Verpflegungspauschale, ${euro(l[0].vma)}.`, [], { ziel: MONAT });
    const mit = l.filter((e) => e.vmaTage > 0); return satz(`${x.f.baustelle ? `${x.f.baustelle}, ` : ""}${wort}:${laeuft} ${mit.length ? `${zahlWort(mit.length, "Person hat", "Personen haben")} Tage mit Verpflegungspauschale` : (laeuft ? "hat niemand einen Tag mit Verpflegungspauschale" : "niemand hat einen Tag mit Verpflegungspauschale")}.`, l.map((e) => ({ text: `${e.name}: ${zahlWort(e.vmaTage, "Tag", "Tage")}${e.vma ? `, ${euro(e.vma)}` : ""}`, ziel: MONAT })), { ziel: MONAT, max: 40, ...(x.f.baustelle ? { grenze: "Gezählt sind alle Tage des Monats dieser Personen, auch auf anderen Baustellen." } : {}) });
  },
  stundenliste(x) {
    const M = x.q.lohnGeld.jetzt, wort = monatWort(x.q.lohnGeld.mk), laeuft = x.q.lohnGeld.mk >= x.heute.slice(0, 7) ? " bisher" : ""; if (!M) return nichtGelesen(`Stunden im ${wort}`, "", MONAT); const l = M.zeilen.filter((e) => istPerson(x, e.name, e.maId)).sort((a, b) => a.name.localeCompare(b.name));
    if (!l.length) return satz(`${wort}: Es gibt keine abgerechneten Stunden.`, [], { ziel: MONAT }); const summe = l.reduce((n, e) => n + e.netMin, 0);
    return satz(`Stunden ${wort}:${laeuft} ${std(summe)} für ${zahlWort(l.length, "Person", "Personen")}.`, l.map((e) => ({ text: `${e.name}: ${std(e.netMin)}, ${zahlWort(e.count, "Schicht", "Schichten")}`, ziel: MONAT })), { ziel: MONAT, max: 80, grenze: "Das sind die Stunden ohne Pause, die der Lohn zählt. Ohne das Büro." });
  },
};

const ZEIT = {
  ueberstd(x) {
    const g = grenzeIm(x) || { n: 48, unten: false }, z = zeitraum(x.f, "woche"), je = new Map();
    for (const zb of befunde(x, z, () => true)) { if (zb.praesenz && zb.praesenz.status === "abwesend") continue; const i = istMin(zb), m = i ?? (+zb.plan.netto || 0), mo = plusTage(zb.tag, -((new Date(`${zb.tag}T12:00:00`).getDay() + 6) % 7)), k = `${txt(zb.person.name)}|${mo}`, e = je.get(k) || { n: txt(zb.person.name), mo, min: 0, plan: 0, tage: 0 }; e.min += m; e.tage += 1; if (i == null) e.plan += 1; je.set(k, e); }
    if (!je.size) return satz(`${z.wort}: Im geladenen Plan steht keine Schicht.`, [], { ziel: AUTO }); const mehr = z.art !== "woche", l = [...je.values()].filter((e) => (g.unten ? e.min < g.n * 60 : e.min > g.n * 60)).sort((a, b) => b.min - a.min), wer = einmal(l.map((e) => e.n)), hoch = [...je.values()].sort((a, b) => b.min - a.min)[0], ohne = [...je.values()].reduce((n, e) => n + e.plan, 0), wort = `${g.unten ? "weniger" : "mehr"} als ${zahl(g.n)} Stunden`;
    return satz(`${z.wort}: ${wer.length ? zahlWort(wer.length, "Person hat", "Personen haben") : "Niemand hat"}${mehr ? " in einer Woche" : ""} ${wort} gearbeitet.`, l.length ? l.map((e) => ({ text: `${e.n}: ${std(e.min)} an ${zahlWort(e.tage, "Tag", "Tagen")}${mehr ? `, Woche ab ${datum(e.mo)}` : ""}`, ziel: AUTO })) : [{ text: `Am meisten: ${hoch.n} mit ${std(hoch.min)}`, ziel: AUTO }], { ziel: AUTO, max: 30, grenze: `Ohne Pause gezählt.${ohne ? ` Bei ${zahlWort(ohne, "Schicht", "Schichten")} fehlt die Ist-Zeit, dort zählt der Plan.` : ""}` });
  },
  vergleich(x) {
    if (!x.f.person) return rueckfrage(WER, leute(x).map((m) => m.name)); const z = zeitraum(x.f, "woche"), l = befunde(x, z, (zb) => zb.tag <= x.heute).sort((a, b) => a.tag.localeCompare(b.tag)); if (!l.length) return satz(`${z.wort}: Für ${x.f.person} steht bis heute keine Schicht im geladenen Plan.`, [], { ziel: AUTO });
    const Z = l.map((zb) => ({ zb, i: istMin(zb), p: +zb.plan.netto || 0, weg: !!(zb.praesenz && zb.praesenz.status === "abwesend") })), mit = Z.filter((e) => e.i != null), ohne = Z.filter((e) => e.i == null && !e.weg).length, weg = Z.filter((e) => e.weg).length, d = mit.reduce((n, e) => n + e.i - e.p, 0), plan = Z.reduce((n, e) => n + e.p, 0), ist = mit.reduce((n, e) => n + e.i, 0);
    const kopf = !mit.length ? `Für ${x.f.person} ist noch keine Ist-Zeit eingetragen, deshalb kann ich nicht vergleichen. Geplant sind ${std(plan)}.` : Math.abs(d) < 1 && !ohne ? `Bei ${x.f.person} passen die Stunden${/\bfehl(?:en|t)\b/i.test(x.f.text) ? ", es fehlt nichts" : ""}: geplant und gearbeitet ${std(ist)}.` : `${x.f.person}: geplant ${std(plan)}, eingetragen ${std(ist)}${Math.abs(d) >= 1 ? `, das sind bei den eingetragenen Tagen ${std(Math.abs(d))} ${d > 0 ? "mehr" : "weniger"} als geplant` : ""}.`;
    return satz(`${z.wort}: ${kopf}`, Z.map((e) => ({ text: `${tagWort(e.zb.tag)}, ${txt(e.zb.plan.baustelle) || "ohne Baustelle"}: geplant ${txt(e.zb.plan.von)}–${txt(e.zb.plan.bis)}, ${e.weg ? "abwesend" : e.i == null ? "Ist-Zeit fehlt" : `gearbeitet ${e.zb.ist.von}–${e.zb.ist.bis}${e.i === e.p ? "" : ` (${std(Math.abs(e.i - e.p))} ${e.i > e.p ? "mehr" : "weniger"})`}`}`, ziel: AUTO })), { ziel: AUTO, max: 35, grenze: `Ohne Pause gerechnet.${ohne ? ` An ${zahlWort(ohne, "Tag", "Tagen")} fehlt die Ist-Zeit. Dort kann der Unterschied herkommen.` : ""}${weg ? ` An ${zahlWort(weg, "Tag", "Tagen")} war ${x.f.person} abwesend.` : ""}` });
  },
  geaendert(x) {
    if (!x.f.person) return rueckfrage(WER, leute(x).map((m) => m.name)); const z = zeitraum(x.f, "monat"), l = befunde(x, z, () => true), wer = (q) => txt(q && q.wer) || "ohne Namen";
    const E = l.flatMap((zb) => [...(zb.ist && zb.ist.quelle ? [{ ts: txt(zb.ist.quelle.wann), text: `${tagWort(zb.tag)}: Ist-Zeit ${txt(zb.ist.von) || "?"}–${txt(zb.ist.bis) || "?"}, eingetragen von ${wer(zb.ist.quelle)}` }] : []), ...liste(zb.korrekturen).map((k) => ({ ts: txt(k.ts || (k.quelle && k.quelle.wann)), text: `${tagWort(zb.tag)}: ${txt(k.text || k.kategorie || "Korrektur")}, von ${wer(k.quelle || k)}` }))]).sort((a, b) => b.ts.localeCompare(a.ts));
    return satz(E.length ? `${z.wort}: An den Stunden von ${x.f.person} gab es ${zahlWort(E.length, "Eintrag", "Einträge")}.` : `${z.wort}: An den Stunden von ${x.f.person} hat niemand etwas eingetragen oder geändert.`, E.map((e) => ({ text: `${e.text}${zeitpunkt(e.ts) ? `, am ${zeitpunkt(e.ts)}` : ""}`, ziel: AUTO })), { ziel: AUTO, max: 25, grenze: "Je Tag steht hier der letzte Stand. Den ganzen Verlauf zeigt die Zeiterfassung." });
  },
};

/** Die zusammenhängende Abwesenheit der Person, die heute läuft oder zuletzt war. */
function amStueck(x) {
  const A = abwesenheitsListe({ antraege: x.q.antraege.filter(lebt), mitarbeiter: x.leute, heute: x.jetzt }), krankOffen = darfKrankZahl(x.drole), l = [...(krankOffen ? A.krank : A.krank.map((a) => ({ ...a, art: "Abwesend" }))), ...A.abwesend].filter((a) => istPerson(x, a.name) && a.von <= x.heute).sort((a, b) => b.von.localeCompare(a.von)); if (!l.length) return null;
  let { von, bis } = l[0]; for (const a of l.slice(1)) if (a.bis >= plusTage(von, -1)) { if (a.von < von) von = a.von; if (a.bis > bis) bis = a.bis; } return { von, bis, grund: l.some((a) => a.art === "Krank") };
}
const tageZwischen = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5) + 1;
const FREI = {
  fortzahlung(x) {
    if (!x.f.person) return rueckfrage(WER, leute(x).map((m) => m.name)); const e = amStueck(x); if (!e) return satz(`Von ${x.f.person} ist keine Abwesenheit eingetragen, um die es hier gehen könnte.`, [], { ziel: ABW, grenze: "Urlaub zählt nicht mit." });
    const heuteBis = e.bis < x.heute ? e.bis : x.heute, n = tageZwischen(e.von, heuteBis), voll = plusTage(e.von, 41), vorbei = e.bis < x.heute;
    return satz(`${x.f.person} ${vorbei ? "war" : "ist"} ${vorbei ? `vom ${spanne(e.von, e.bis)}` : `seit ${datum(e.von)}`} abwesend, ${vorbei ? "das waren" : "heute sind das"} ${zahlWort(n, "Kalendertag", "Kalendertage")} am Stück. ${n > 42 ? `Die sechs Wochen waren am ${datum(voll)} voll, danach ist in der Regel die Krankenkasse dran.` : `Das liegt in den ersten sechs Wochen, die zahlt in der Regel der Betrieb.`}`, vorbei || n > 42 ? [] : [{ text: `Die sechs Wochen wären am ${datum(voll)} voll, eingetragen ist die Abwesenheit bis ${datum(e.bis)}`, ziel: ABW }], { ziel: ABW, grenze: `Gezählt ist nur diese eine Zeit am Stück.${e.grund ? "" : " Den Grund sehe ich nicht. Die sechs Wochen gelten nur bei Krankheit."} Frühere Zeiten mit derselben Ursache kann ich nicht zuordnen.` });
  },
  urlaubstage(x) {
    const z = zeitraum(x.f, "monat"), ziel = { view: "urlaubverw" }, je = new Map(); for (const a of x.q.antraege) { if (!lebt(a) || a.typ !== "urlaub" || txt(a.status) !== "genehmigt" || urlaubUnbezahlt(a) || !istPerson(x, a.name, a.maId) || !beruehrt(a.von, a.bis, z)) continue; const ma = x.leute.find((m) => txt(m.id) === txt(a.maId)) || null, t = liste(urlaubstageListe(a.von < z.von ? z.von : a.von, (a.bis || a.von) > z.bis ? z.bis : a.bis || a.von, ma)); const e = je.get(a.name) || new Set(); t.forEach((d) => e.add(txt(d.iso || d))); je.set(a.name, e); }
    if (x.f.person) { const t = [...(je.get([...je.keys()].find((n) => gleicherName(n, x.f.person))) || [])].sort(); return satz(`${x.f.person}, ${z.wort}: ${t.length ? zahlWort(t.length, "bezahlter Urlaubstag", "bezahlte Urlaubstage") : "kein bezahlter Urlaubstag"}.`, t.map((d) => ({ text: tagWort(d), ziel })), { ziel, max: 31, grenze: "Gezählt sind genehmigte Urlaubstage an Arbeitstagen, ohne unbezahlten Urlaub." }); }
    const l = [...je].map(([n, t]) => ({ n, t: t.size })).filter((e) => e.t).sort((a, b) => b.t - a.t || a.n.localeCompare(b.n)); return satz(`${z.wort}: ${l.length ? `${zahlWort(l.length, "Person hat", "Personen haben")} zusammen ${zahlWort(l.reduce((n, e) => n + e.t, 0), "bezahlten Urlaubstag", "bezahlte Urlaubstage")}` : "Niemand hat bezahlten Urlaub"}.`, l.map((e) => ({ text: `${e.n}: ${zahlWort(e.t, "Tag", "Tage")}`, ziel })), { ziel, max: 30 });
  },
};
const nimm = (T, sonst) => (x) => (T[was(x)] || T[sonst])(x);

export const LOHN_GENAU = {
  "lohn-f23": { titel: "Sätze und Listen des Lohns", quelle: "Lohn (Stundensätze, Zuschläge, Lohn-Monat)", ansicht: "lohnmonat", darf: darfLohnGeld, braucht: ["lohnGeld"], leser: nimm(SAETZE, "stundenliste") },
  "lohn-f24": { titel: "Arbeitszeit genau", quelle: "Zeiterfassung (Ist-Zeiten gegen den Plan)", ansicht: "lohnmonat", braucht: ["plan", "stammdaten", "lohnPruefung", "antraege"], leser: nimm(ZEIT, "vergleich") },
  "lohn-f25": { titel: "Abwesenheit für den Lohn", quelle: "Abwesenheiten (genehmigt)", ansicht: "lohnmonat", darf: darfLohnGeld, braucht: ["antraege", "stammdaten"], leser: nimm(FREI, "urlaubstage") },
  "lohn-f26": {
    titel: "Vorschüsse im Rückblick", quelle: "Anträge (Vorschuss)", ansicht: "lohn", darf: darfLohnGeld, braucht: ["sonstige"],
    leser(x) {
      const g = x.f.zeit.genannt && !/\bjahr\b/.test(glatt(x.f.text)) ? zeitraum(x.f) : { von: `${x.heute.slice(0, 4)}-01-01`, bis: `${x.heute.slice(0, 4)}-12-31`, wort: x.heute.slice(0, 4) }, am = (a) => tagVon(a.entschiedenAm || a.createdAt || a.erstellt), l = x.q.sonstige.filter((a) => a && a.typ === "vorschuss" && lebt(a) && ["genehmigt", "abgezogen"].includes(a.status) && istPerson(x, a.name, a.mitarbeiterId) && inZeit(am(a), g)).sort((a, b) => (+b.betrag || 0) - (+a.betrag || 0) || am(b).localeCompare(am(a))), zeile = (a) => ({ text: `${txt(a.name)}: ${euro(+a.betrag || 0)}, genehmigt am ${datum(am(a))}`, ziel: LOHNZ });
      const warten = x.q.sonstige.filter((a) => a && a.typ === "vorschuss" && lebt(a) && ["beantragt", "pruefung", "rueckfrage", "kollege"].includes(a.status) && istPerson(x, a.name, a.mitarbeiterId)), rest = warten.length ? ` ${zahlWort(warten.length, "Antrag wartet", "Anträge warten")} noch auf Entscheidung (${warten.slice(0, 3).map((a) => `${txt(a.name)}, ${euro(+a.betrag || 0)}`).join("; ")}).` : "";
      if (!l.length) return satz(`${g.wort}: Es ist kein Vorschuss genehmigt worden${x.f.person ? ` für ${x.f.person}` : ""}.${rest}`, [], { ziel: LOHNZ }); const summe = l.reduce((n, a) => n + (+a.betrag || 0), 0);
      return was(x) === "hoechster" ? satz(`${g.wort}: Der höchste Vorschuss waren ${euro(+l[0].betrag || 0)} für ${txt(l[0].name)}, genehmigt am ${datum(am(l[0]))}.`, l.slice(1).map(zeile), { ziel: LOHNZ, max: 8, grenze: `${zahlWort(l.length, "Vorschuss", "Vorschüsse")}, zusammen ${euro(summe)}.${rest}` }) : satz(`${g.wort}: ${zahlWort(l.length, "Vorschuss", "Vorschüsse")}${x.f.person ? ` für ${x.f.person}` : ""}, zusammen ${euro(summe)}.`, [...l].sort((a, b) => am(b).localeCompare(am(a))).map(zeile), { ziel: LOHNZ, max: 30, ...(rest ? { grenze: rest.trim() } : {}) });
    },
  },
  "lohn-f27": {
    titel: "Abrechnungen eines Jahres", quelle: "Lohn-Monat (jeder Monat des Jahres)", ansicht: "lohnmonat", darf: darfLohnGeld, braucht: ["lohnJahr"],
    leser(x) {
      const J = x.q.lohnJahr; if (!x.f.person) return rueckfrage(WER, leute(x).map((m) => m.name)); const l = liste(J.monate).map((m) => ({ mk: m.mk, z: m.zeilen.find((e) => istPerson(x, e.name, e.maId)) })).filter((e) => e.z), summe = l.reduce((n, e) => n + e.z.auszahlung, 0), ohne = l.filter((e) => e.z.ohneSatz).length;
      if (!l.length) return satz(`${x.f.person} hat ${J.jahr} keine Abrechnung bei den Baustellen.`, [], { ziel: MONAT, grenze: "Büro-Gehälter stehen im Lohn-Büro." });
      return satz(`${x.f.person}, ${J.jahr}: ${zahlWort(l.length, "Abrechnung", "Abrechnungen")}, ${summe ? `zusammen ${ohne ? "mindestens " : ""}${euro(summe)}` : "der Betrag lässt sich nicht sagen, der Stundensatz fehlt"}.`, l.map((e) => ({ text: `${monatWort(e.mk)}: ${e.z.ohneSatz ? `Stundensatz fehlt bei ${zahlWort(e.z.ohneSatz, "Schicht", "Schichten")}, ` : ""}${e.z.ohneSatz && !e.z.auszahlung ? "" : `${euro(e.z.auszahlung)}, `}${std(e.z.netMin)}, ${e.z.frei ? "freigegeben" : "noch nicht freigegeben"}`, ziel: MONAT })), { ziel: MONAT, max: 12, grenze: `Vor Steuern und Sozialabgaben. Gezählt sind die Monate, die im geladenen Plan stehen.${J.laeuft ? " Der laufende Monat ändert sich noch." : ""}` });
    },
  },
};
