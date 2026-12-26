// S2 26.12.2026 — ein Fürwort nach einer Antwort (« hat die schon zugesagt », « wann holen wir den ab », « kann ich die tauschen ») : Wily setzt den richtigen Namen ein, oder er fragt, wen oder was man meint. Alles erfunden.
// Eine Zeile : Profil | erste Frage | zweite Frage | was daraus wird ; « ? » davor : Wily fragt nach, und das ist die Frage mit der ersten Wahl. Leeres Feld : wie darüber.
import { describe, expect, it, beforeAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { lies, laden, fragenFirmaSetzen, KARTE, weltJetzt, jetzt } from "./_lies1225.js"; import { firma } from "./_firmaFragen1225.js";
import { gespraech } from "../../modules/assistent/gespraech1226.js"; import { frageStellen, woerterDerWelt } from "../../lib/assistent/faktenraum.js"; import { formulieren } from "../../lib/assistent/formulierung.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js"; import { bueroBefehl } from "../../modules/assistent/handelnBuero.js"; import { katalogOrdre } from "../../lib/assistent/katalogOrdre1224.js";
import { empfaengerBefehl, satzDeutsch } from "../../modules/assistent/handelnEmpfaenger.js"; import { auftragAusSatz } from "../../lib/assistent/auftragAusSatz.js"; import { nurFrage } from "../../lib/assistent/wissen/planbar1224.js";
const ZEILEN = `
fuhrpark|Welche Fahrzeuge sind in der Werkstatt?|wer hat den zuletzt gehabt|Wer hat den Bus 5 zuletzt gehabt?
||ist der morgen wieder da|Ist der Bus 5 morgen wieder da?
||was hat der denn|Was ist mit Bus 5?
||wann holen wir den ab|Wann kommt Bus 5 aus der Werkstatt?
||wer soll den holen|Wer soll den Bus 5 holen?
||kann den jemand anders nehmen|Ist Bus 5 frei?
||was kostet uns der|Was kostet uns der Bus 5?
||wie lange steht der da schon|Seit wann ist Bus 5 in der Werkstatt?
||gib den ab montag dem enno|gib den Bus 5 ab montag dem enno
||hat der noch tüv|Hat der Bus 5 noch tüv?
einsatzleiter|Wer arbeitet heute in Übungstal?|kann der auch dienstag|? Wen meinst du? => Ist Joris Fernbach am Dienstag frei?
||ruf den mal an|? Wen willst du anrufen? => Wie ist die Telefonnummer von Joris Fernbach?
||hat die schon zugesagt|? Wen meinst du? => Hat Joris Fernbach schon zugesagt?
||mit wem fährt der|? Wen meinst du? => Mit wem fährt Joris Fernbach am 16.12.2026?
||nimm den da raus|? Wen meinst du? => nimm Joris Fernbach am 16.12.2026 aus dem Plan
||darf die überhaupt nachts|? Wen meinst du? => Darf Joris Fernbach überhaupt nachts?
||wo wohnt der gerade|? Wen meinst du? => Wo wohnt Joris Fernbach gerade?
||hat der noch ruhezeit|? Wen meinst du? => Hat Joris Fernbach noch ruhezeit?
||schreib der dass es um fünf losgeht|? Wen meinst du? => schreib Joris Fernbach dass es um fünf losgeht
||wer kann für den einspringen|? Für wen suche ich Ersatz? => Wer kann für Joris Fernbach am 16.12.2026 einspringen?
verwaltung|Welche Nachweise laufen demnächst ab?|weiß die das schon|? Wen meinst du? => Weiß Linus Tannreich das schon?
||erinner den bitte dran|? Wen meinst du? => Schick Linus Tannreich eine Nachricht: Bitte lass deinen Nachweis verlängern, er ist abgelaufen oder läuft bald ab.
||bis wann ist der noch planbar|? Wen meinst du? => Bis wann ist Linus Tannreich noch planbar?
||hat der einen termin|? Wen meinst du? => Hat Linus Tannreich einen termin?
||was fehlt der sonst noch|? Wen meinst du? => Welche Nachweise fehlen bei Linus Tannreich?
||welche nummer hat die|? Wen meinst du? => Wie ist die Telefonnummer von Linus Tannreich?
||wann war der das letzte mal beim arzt|? Wen meinst du? => Wann war Linus Tannreich das letzte mal beim arzt?
||meld den zur schulung an|? Wen meinst du? => meld Linus Tannreich zur schulung an
||ist die nächste woche eingeplant|? Wen meinst du? => Ist Linus Tannreich nächste woche eingeplant?
||hat der auch einen führerschein|? Wen meinst du? => Hat Linus Tannreich auch einen führerschein?
material|Wo ist der Wagenheber?|wer hat den ausgeliehen|Wer hat den Wagenheber?
||wann kommt der zurück|Wann kommt der Wagenheber zurück?
||haben wir den nochmal|Wie viele Wagenheber haben wir?
||ist der noch heil|Ist der Wagenheber defekt?
||bring den nach testdorf|bring den Wagenheber nach testdorf
||was hat der gekostet|⇢mat-f12 Was kostet der Wagenheber?
||seit wann ist der da|Seit wann ist der Wagenheber draußen?
||buch den auf mich|Gib mir den Wagenheber
||muss der geprüft werden|⇢mat-f8 Ist der Wagenheber defekt?
||wer braucht den als nächstes|Wo wird der Wagenheber gebraucht?
chefin|Welche Rechnung ist am längsten offen?|ist die angemahnt|⇢wi-f30 Ist die Rechnung R-1 angemahnt?
||schick die nochmal|? Rechnungen verschickt Wily nicht.
||wie hoch ist die|⇢wi-f30 Wie hoch ist die Rechnung R-1?
||zu welcher baustelle gehört die|⇢wi-f30 Zu welcher baustelle gehört die Rechnung R-1?
||wann war die fällig|⇢wi-f30 Wann war die Rechnung R-1 fällig?
||fehlt da bei der noch was|⇢wi-f30 Fehlt da bei der Rechnung R-1 noch was?
||zeig mir die|Was ist mit der Rechnung R-1?
||hat der kunde die überhaupt bekommen|⇢wi-f30 Hat der kunde die Rechnung R-1 überhaupt bekommen?
||wer hat die geschrieben|⇢wi-f30 Wer hat die Rechnung R-1 geschrieben?
mitarbeiter|Wo arbeite ich morgen?|wo ist das genau|⇢ma-f20 Wie ist die Adresse der Baustelle am 17.12.2026?
||wie komm ich da hin|⇢ma-f20 Wie ist die Adresse der Baustelle am 17.12.2026?
||wer ist da noch|⇢ma-f17 Mit wem arbeite ich am 17.12.2026?
||wie lange dauert das von hier|? Wie lange du nach Musterstadt Gbf fährst, führt die App nicht. => ⇢ma-f20 Wie ist die Adresse der Baustelle am 17.12.2026?
||was ist das für eine baustelle|? Musterstadt Gbf, für Kunde Eins. Donnerstag, 17.12.2026, 06:00–14:00.
||war ich da schon mal|? Ja, du warst schon in Musterstadt Gbf, zuletzt am Dienstag, 15.12.2026.
||wer leitet das da|⇢ma-f20 Wer ist der Ansprechpartner am 17.12.2026?
||ist das nachts|? Nein, das ist am Tag: Donnerstag, 17.12.2026, 06:00–14:00, Musterstadt Gbf.
||bin ich da die ganze woche|? Ja, in der Woche ab 14.12.2026 bist du jeden Arbeitstag in Musterstadt Gbf.
einsatzleiter|Wo arbeitet Cleo heute?|kann die auch am freitag|Ist Cleo Musterfeld am Freitag frei?
||ruf sie mal an|Wie ist die Telefonnummer von Cleo Musterfeld?
||hat die schon zugesagt|Hat Cleo Musterfeld schon zugesagt?
||wo wohnt die|Wo wohnt Cleo Musterfeld?
||darf die nachts arbeiten|Darf Cleo Musterfeld nachts arbeiten?
||nimm sie da raus|nimm Cleo Musterfeld am 16.12.2026 aus dem Plan
||wer kann für sie einspringen|Wer kann für Cleo Musterfeld am 16.12.2026 einspringen?
||wie viele stunden hat die diese woche|Wie viele stunden hat Cleo Musterfeld diese woche?
||wer ist da noch|Wer ist in Beispielhausen Bf am 16.12.2026 noch?
||was ist da der treffpunkt|Was ist in Beispielhausen Bf am 16.12.2026 der treffpunkt?
||wann fängt die an|Wann beginnt die Arbeit auf Beispielhausen Bf am 16.12.2026?
||setz die morgen nach modellingen|setz Cleo Musterfeld morgen nach modellingen
||ist die morgen auch da|Ist Cleo Musterfeld morgen auch in Beispielhausen Bf?
||frag sie ob sie samstag kann|frag Cleo Musterfeld ob sie samstag kann
||hat sie urlaub|Hat Cleo Musterfeld urlaub?
||wie komme ich da hin|Wie komme ich in Beispielhausen Bf am 16.12.2026 hin?
|Wer arbeitet heute in Beispielhausen?|hat die schon zugesagt|? Wen meinst du? => Hat Cleo Musterfeld schon zugesagt?
||kann der auch dienstag|? Wen meinst du? => Ist Cleo Musterfeld am Dienstag frei?
||ruf den mal an|? Wen willst du anrufen? => Wie ist die Telefonnummer von Cleo Musterfeld?
||wer leitet das da|Wer leitet das in Beispielhausen Bf am 16.12.2026?
||wann geht es da los|Wann geht es in Beispielhausen Bf am 16.12.2026 los?
||fehlt da noch jemand|Fehlt in Beispielhausen Bf am 16.12.2026 noch jemand?
||haben die schon zugesagt|Wer hat am 16.12.2026 noch nicht zugesagt?
||wie viele sind da morgen|Wie viele sind in Beispielhausen Bf morgen?
fuhrpark|Wer fährt den Kombi 3?|wann muss der zum tüv|Wann muss der Kombi 3 zum tüv?
||was hat der verbraucht|Was hat der Kombi 3 verbraucht?
||ist der frei|Ist der Kombi 3 frei?
||bring den in die werkstatt|bring Kombi 3 in die werkstatt
||seit wann hat der den|Seit wann hat Linus Tannreich den Kombi 3?
||wann wurde der zuletzt getankt|Wann wurde der Kombi 3 zuletzt getankt?
||wie viel kilometer hat der|Wie viel kilometer hat der Kombi 3?
||wer hatte den davor|Wer hatte den Kombi 3 davor?
||gib ihn joris|Gib Joris Fernbach den Kombi 3
||ist mit dem was kaputt|Ist mit dem Kombi 3 was kaputt?
verwaltung|Welche Nachweise fehlen bei Linus?|ruf ihn an|Wie ist die Telefonnummer von Linus Tannreich?
||bis wann ist der noch planbar|Bis wann ist Linus Tannreich noch planbar?
||hat der einen führerschein|Hat Linus Tannreich einen führerschein?
||schreib ihm dass er den neuen bringen soll|schreib Linus Tannreich dass er den neuen bringen soll
||wann hat der geburtstag|Wann hat Linus Tannreich geburtstag?
||ist der heute im einsatz|Ist Linus Tannreich heute im einsatz?
||wo wohnt der|Wo wohnt Linus Tannreich?
material|Wie viele Absperrbänder haben wir?|wo sind die|Wo sind die Artikel Absperrband?
||wer hat die|Wer hat Absperrband?
||bestell davon 10|bestell 10 Absperrband
||bring die nach testdorf|bring Absperrband nach testdorf
||reichen die|Reicht der Bestand von Absperrband für diese Woche?
||was kosten die|Was kosten Absperrband?
||wann kommen die zurück|Wann kommen Absperrband zurück?
unterkunft|Wer wohnt in der Pension Probe?|bis wann läuft die|Bis wann läuft der Vertrag von Pension Probe?
||was kostet die|Was kostet Pension Probe?
||ist da noch was frei|Ist in Pension Probe noch was frei?
||wo ist die genau|Wie ist die Adresse von Pension Probe?
||verlänger die um einen monat|verlänger den Vertrag von Pension Probe um einen monat
||hat die parkplätze|hat die parkplätze in Pension Probe?
||ruf die mal an|? Dazu ist nichts da: Pension Probe, Heute: Niemand wohnt dort.
chefin|Wie läuft Projekt Übung Eins?|wer leitet das|Wer leitet Projekt Übung Eins?
||wann ist das fertig|Wie lange läuft Projekt Übung Eins noch?
||was bringt uns das|Was bringt uns Projekt Übung Eins?
||wie viele stunden hat das noch|Wie viele Stunden hat Projekt Übung Eins?
||wer arbeitet da|Wer arbeitet auf Projekt Übung Eins?
||ist das im minus|Ist Projekt Übung Eins im minus?
||für wen ist das|Für wen ist Projekt Übung Eins?
lnb|Welche Leistungsnachweise fehlen?|von wem ist der|? Arvid Brachfeld, Enno Sandmark und Joris Fernbach.
||fordere den an|? Wen meinst du? => Schick Arvid Brachfeld eine Nachricht: Bitte reich die fehlenden Leistungsnachweise nach.
||seit wann fehlt der|? Was davon meinst du? => Seit wann fehlt der Leistungsnachweis von Modellingen Hbf vom 14.12.2026?
||wer hat da gearbeitet|Wer hat in KW 51 gearbeitet?
||warum fehlt der|? Was davon meinst du? => Warum fehlt der Leistungsnachweis von Modellingen Hbf vom 14.12.2026?
lohn|Wie viele Stunden hat Alba diesen Monat?|und was kostet die uns|Was verdient Alba Testmann diesen Monat?
||hat die noch urlaub|Hat Alba Testmann noch urlaub?
||wie viele hat sie letzten monat|Wie viele hat Alba Testmann letzten monat?
||hat sie einen vorschuss offen|Hat Alba Testmann einen vorschuss offen?
||ist die minijobberin|Welchen Vertrag hat Alba Testmann?
||stimmt das bei ihr|Stimmt das bei Alba Testmann?
chefin|Welche Rechnungen sind überfällig?|wie hoch ist die|⇢wi-f30 Wie hoch ist die Rechnung R-1?
||mahn die an|Mahn die Rechnung R-1 an
||wann war die fällig|⇢wi-f30 Wann war die Rechnung R-1 fällig?
||von wem ist die|⇢wi-f30 Von wem ist die Rechnung R-1?
||wer hat die geschrieben|⇢wi-f30 Wer hat die Rechnung R-1 geschrieben?
||ist die schon bezahlt|⇢wi-f30 Ist die Rechnung R-1 schon bezahlt?
teamleiter|Wer ist heute dabei?|hat der einen schein|? Wen meinst du? Tippe an, oder sag mir den Namen. => Hat Alba Testmann einen schein?
||ruf den mal an|? Wen willst du anrufen? => Wie ist die Telefonnummer von Alba Testmann?
||ist die morgen auch da|? Wen meinst du? Tippe an, oder sag mir den Namen. => Ist Alba Testmann morgen auch da?
mitarbeiter|Mit wem arbeite ich heute?|ist der morgen auch dabei|⇢ma-f17 Mit wem arbeite ich morgen?
|Wo arbeite ich heute?|wann fängt das an|Wann fange ich heute an?
||wie komm ich da hin|⇢ma-f20 Wie ist die Adresse der Baustelle heute?
||wer ist da der chef|⇢ma-f20 Wer ist der Ansprechpartner heute?
||bin ich morgen auch da|Wo arbeite ich morgen?
||wer ist noch da|⇢ma-f17 Mit wem arbeite ich heute?
einsatzleiter|Wer arbeitet heute in Testdorf?|ist die krank|Ist Linus Tannreich krank?
||hat er heute schon eingestempelt|Hat Linus Tannreich heute schon eingestempelt?
||kann den jemand ersetzen|Kann Linus Tannreich jemand ersetzen?
||schick ihm eine nachricht|schick Linus Tannreich eine nachricht
||wie lange geht das da|Wie lange geht das in Testdorf BÜ am 16.12.2026?
||wo ist das|Wie ist die Adresse der Baustelle Testdorf BÜ?
||wer ist dann morgen da|Wer ist dann morgen in Testdorf BÜ?
|Ist Joris morgen frei?|dann setz ihn in testdorf ein|Plane Joris Fernbach am 17.12.2026 in Testdorf BÜ ein
||und wo ist er übermorgen|Wo ist Joris Fernbach übermorgen?
fuhrpark|Welche Autos sind frei?|hat der tüv|Hat der Kleinwagen 7 tüv?
||wer hatte die zuletzt|Wer hatte Kleinwagen 7 zuletzt?
|Wer hat den Kastenwagen 1?|seit wann hat er den|Seit wann fährt Enno Sandmark den Kastenwagen 1?
||schreib ihm er soll tanken|? Wen meinst du? => schreib Enno Sandmark er soll tanken
||braucht der neue reifen|Braucht der Kastenwagen 1 neue reifen?
||nimm ihm den weg|? Wen meinst du? => Nimm Enno Sandmark den Kastenwagen 1 weg
unterkunft|Wo schläft Enno?|was kostet das|Was kostet Haus Übungsblick?
||bis wann ist er da|Wann zieht Enno Sandmark aus?
|Welche Unterkunft hat noch Platz?|wie viele passen da rein|? Welches Haus meinst du? => Wie viele passen in Haus Übungsblick rein?
||wo ist die|? Welches Haus meinst du? => Wie ist die Adresse von Haus Übungsblick?
||buch joris da ein|? In welchem Haus? => Buche Joris Fernbach in Haus Übungsblick
verwaltung|Welche Anträge sind offen?|genehmige den|? Was davon meinst du? => Genehmige den Tausch von Enno Sandmark
||seit wann liegt der da|Seit wann liegt der Tausch von Enno Sandmark da?
||wer hat den gestellt|Wer hat den Tausch von Enno Sandmark gestellt?
lohn|Wer hat Überstunden?|wie viele hat der|? Dazu gibt es nichts: November 2026 (Dezember 2026 ist noch nicht dabei): Niemand hat bezahlte Überstunden.
|Was verdient Enno?|gib ihm ab januar 20 euro|gib Enno Sandmark ab januar 20 euro
||ist der vollzeit|Welchen Vertrag hat Enno Sandmark?
chefin|Welche Baustelle macht am meisten Umsatz?|was kostet die uns|? Was davon meinst du? => Was kostet Musterstadt Gbf uns?
||wer ist da der kunde|? Welche Baustelle meinst du? => Wer ist in Musterstadt Gbf der kunde?
||wie lange läuft die noch|? Was davon meinst du? => Wie lange läuft Musterstadt Gbf noch?
|Welche Aufgaben sind überfällig?|wer hat die|? Was davon meinst du? => Wer hat die Aufgabe „Fahrzeug abmelden“?
||seit wann ist die offen|? Was davon meinst du? => Seit wann ist die Aufgabe „Fahrzeug abmelden“ offen?
kraftstoff|Welche Tankanfragen sind offen?|gib die frei|Gib die Tankanfrage von Enno Sandmark frei
||wie hoch ist die|Wie hoch ist die Tankanfrage von Enno Sandmark?
||warum ist die noch offen|Warum ist die Tankanfrage von Enno Sandmark noch offen?
qm|Welche Abweichungen sind offen?|schließ die|? Was davon meinst du? => schließ die Abweichung „Absperrung fehlt“ in Testdorf BÜ
projektmanager|Wann endet Projekt Übung Zwei?|verlänger das bis märz|verlänger Projekt Übung Zwei bis märz
||wer ist der kunde|Wer ist der Kunde von Projekt Übung Zwei?
||haben wir da noch stunden|Haben wir auf Projekt Übung Zwei noch stunden?
lnb|Welche Nachweise muss ich prüfen?|nimm den an|? Was davon meinst du? => Nimm den Leistungsnachweis von Musterstadt Gbf vom 09.12.2026 an
||stimmt der|? Was davon meinst du? => Stimmt der Leistungsnachweis von Musterstadt Gbf vom 09.12.2026?
mitarbeiter|Wann ist meine nächste Schicht?|wo ist die|⇢ma-f20 Wie ist die Adresse der Baustelle am 17.12.2026?
||wer ist da dabei|⇢ma-f17 Mit wem arbeite ich am 17.12.2026?
||kann ich die tauschen|Ich möchte meine Schicht am 17.12.2026 tauschen
||wie lange geht die|Wann fange ich am 17.12.2026 an?
`;
beforeAll(async () => { const K = { ...KARTE, "josan:wissen_voll_1213": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K); fragenFirmaSetzen(); await laden(); { const w = weltJetzt(), q = w.fragen.material, m = q.wert, b = m.bewegungen[0]; const N = { ...q, wert: { ...m, inventar: [...m.inventar, { ...m.inventar[0], id: "wh", name: "Wagenheber", bestand: 4 }, { ...m.inventar[0], id: "hl", name: "Handlampe", bestand: 9 }], bewegungen: [...m.bewegungen, { ...b, id: "b9", artikelId: "wh", menge: 1 }] } }; const alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => (k === "material" ? N : alt[k]), has: (_, k) => k in alt }); w.wissen.r_material = N.wert; }});
let D = "", E = ""; const L = ZEILEN.trim().split("\n").map((z) => { const [d, q1, q2, soll] = z.split("|"); D = d || D; E = q1 || E; return [D, E, q2, soll]; }), VOR = {};
/** Die zweite Frage hinter der ersten, wie im Gespräch : der Satz, der daraus wird, oder die Rückfrage mit ihrer ersten Wahl. */
function danach(d, q1, q2) {
  const F = firma().ma, TU = Object.fromEntries(["sende", "logEreignis", "gehZu", "empfaengerFuer", "unterkunftEntscheiden"].map((n) => [n, () => true]));
  const ma = d === "mitarbeiter", w = ma ? { ...F, jetzt } : weltJetzt(), kontext = ma ? { drole: null, person: (F.ma && { name: F.ma.name, maId: F.ma.maId }) } : { drole: d, person: { name: "Muster Büro" } }, wo = woerterDerWelt(w), W = { welt: w, kontext, jetzt };
    const ordre = (s) => !!((!ma && katalogOrdre(s)) || bueroBefehl(s, W) || (!ma && !nurFrage(s) && empfaengerBefehl(auftragAusSatz(satzDeutsch(s, w), { erkannt: false, tueren: TU, woerter: wo, jetzt: jetzt.toISOString() }), satzDeutsch(s, w), W))), kennt = (s) => { const y = frageStellen(s, kontext, w); if (y.erkannt && !y.praezisierung) return (y.frageStand && y.frageStand.id) || true; const u = unterwegs(s, { ...W, faden: [], ordre }); return !!(u && (u.satz || u.f)); }, karte = (s) => { const b = bueroBefehl(s, W); return (b && b.buero && !b.buero.fremd && b.buero.id) || null; };
  const x = VOR[d + q1] ||= (() => { let s = q1, f = null, e = {}; for (let i = 0; i < 3; i++) { const u = unterwegs(s, { ...W, faden: [], ordre }, i > 0); if (!u) break; if (u.satz) { s = u.satz; continue; } f = u.f; break; } if (!f) { e = frageStellen(s, kontext, w); f = formulieren(e, "de"); } return { id: "a1", text: q1, satz: s, e, f }; })();
  const g = gespraech(q2, { faden: [x], ...W, woerter: wo, ordre, folgt: () => false, karte, kennt, antworte: () => null });
  return !g ? "—" : g.satz || (g.f ? `? ${g.f.saetze[0].text}${(g.f.vorschlaege || []).length ? ` => ${g.f.vorschlaege[0].frage}` : ""}` : "?");
}
describe("Ein Fürwort meint das zuletzt Genannte", () => {
  for (const d of [...new Set(L.map((z) => z[0]))]) it(`${d} : jeder Satz bekommt sein Ding`, () => { expect(L.filter((z) => z[0] === d).map(([, q1, q2, soll]) => [q1, q2, danach(d, q1, q2), soll]).filter(([, , ist, soll]) => ist !== soll)).toEqual([]); }, 90000);
});
describe("Die Antwort nennt das eine Ding", () => {
  it("eine Rechnung, ein Artikel", () => {
    const voll = (s, d) => { const a = lies(s, d); return `${a.ziel} ${a.voll || a.text || ""}`; };
    expect(voll("Zu welcher Baustelle gehört die Rechnung R-1?", "chefin")).toMatch(/wi-f30 Die Rechnung R-1 gehört zu Musterstadt Gbf\./u);
    expect(voll("Wann war die Rechnung R-1 fällig?", "chefin")).toMatch(/war am 06\.12\.2026 fällig/u);
    expect(voll("Wer hat die Rechnung R-1 geschrieben?", "chefin")).toMatch(/führt die App nicht/u);
    expect(voll("Ist der Wagenheber defekt?", "material")).toMatch(/mat-f8 Wagenheber: Nichts ist als defekt gebucht/u);
    expect(voll("Seit wann ist der Wagenheber draußen?", "material")).toMatch(/mat-f14 Wagenheber ist seit 14\.12\.2026 draußen/u);
  }, 90000);
});
