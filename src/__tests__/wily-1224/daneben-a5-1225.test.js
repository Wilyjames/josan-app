// A5, 25.12.2026 : die Sätze « daneben » von Z0 (A-COTE-161 und A-COTE-282, Teil A5) und ihre Nachbarn. Aufträge bekamen die Antwort auf eine Frage, Fragen das falsche Thema. Erfundene Namen.
import { describe, expect, it } from "vitest";
import { wochenWort } from "../../lib/assistent/wochenWort1225.js"; import { nurFrage } from "../../lib/assistent/wissen/planbar1224.js"; import { emptyBlock } from "../../lib/woche.js"; import { GRUPPEN1225_GESTEN } from "../../modules/assistent/voll1224/gruppen1225.js";
import { kurzAuftrag, zusammenGesagt } from "../../modules/assistent/kurzAuftrag1225.js"; import { uhrzeitIm } from "../../modules/assistent/kurzHausZwei1225.js"; import { zweiBitten } from "../../modules/assistent/voll1224/zweiAuftraege1225.js";
import { eigeneFrage, geglaettet } from "../../lib/assistent/freieSaetze1225.js"; import { woerterDerWelt } from "../../lib/assistent/faktenraum.js"; import { A5E_HAUS_GESTEN } from "../../modules/assistent/voll1224/haus-a5e.js"; import { schreibAlsSag } from "../../modules/assistent/handelnEmpfaenger.js"; import { notfallZuerst, unfallGemeldet } from "../../modules/assistent/unterwegsUnfall.js"; import { bueroIch } from "../../modules/assistent/voll1224/bueroIch1225.js"; import { lohnOrdre } from "../../modules/assistent/lohnOrdre1224.js"; import { mitDaneben } from "../../lib/assistent/wissen/fragen/leser/daneben1225.js"; import { istAngabe } from "../../modules/assistent/fehltKnopf1225.js"; import { zeitIm } from "../../modules/assistent/voll1224/geldStundenA5.js";
const NAMEN = ["Sverre Morgental", "Joris Fernbach", "Bruno Probst-Probe", "Dario Beispiel", "Alba Testmann", "Arvid Brachfeld", "Cleo Musterfeld", "Linus Tannreich", "Lasse Attrappe", "Gesa Platzhalter", "Kira Vorlage"], MA = NAMEN.map((name, i) => ({ id: `m${i}`, name })), t7 = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const ORTE = ["Testdorf BÜ", "Musterstadt Gbf", "Probeheim Strecke", "Modellingen Hbf", "Übungstal Tunnel"], U = ["Haus Übungsblick", "Pension Probe", "Wohnung Modell"].map((name, i) => ({ id: `u${i}`, name }));
const WELT = { wissen: { r_unterkuenfte: U }, file: { unterkuenfte: U }, unterkuenfte: U, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ tag: "28.12-03.01.27", monday: "2026-12-28", blocks: ORTE.map((o) => ({ titles: t7(() => o), days: t7(() => ({ uhrzeit: "06:00-14:00" })), pers: [] })) }], unterkuenfte: U } }, JETZT = new Date("2026-12-25T09:00:00Z");
const z = (drole) => ({ welt: WELT, kontext: { drole, person: { name: "Vera Büro" } }, jetzt: JETZT }), W = { ...woerterDerWelt(WELT), haeuser: U.map((u) => u.name) };

describe("eine Mitteilung ist ein Auftrag", () => {
  it.each([
    ["unterkunft", "pension probe brauchen wir ab februar nimmer", "Kündige den Vertrag von Pension Probe zum 31.01.2027: Ab Februar nicht mehr gebraucht"],
    ["unterkunft", "die pension probe brauchen wir nicht mehr", "Kündige den Vertrag von Pension Probe: Nicht mehr gebraucht"],
    ["unterkunft", "haus übungsblick hat jetzt fünf betten", "Setz die Betten in der Unterkunft Haus Übungsblick auf 5"],
    ["unterkunft", "wohnung modell hat ab sofort nur noch zwei betten", "Setz die Betten in der Unterkunft Wohnung Modell auf 2"],
    ["unterkunft", "alba und bruno tauschen die betten", "Tausch die Betten von Alba Testmann und Bruno Probst-Probe"],
    ["unterkunft", "sag bitte dario er muss bis 9 uhr raus", "Schick Dario Beispiel eine Nachricht: Bitte räum dein Zimmer heute bis 9 Uhr"],
    ["unterkunft", "kosten von gestern auf baustelle testdorf schreiben, nicht modellingen", "Weise der Unterkunftsabteilung eine Aufgabe zu: Unterkunftskosten von gestern auf Testdorf umbuchen, nicht auf Modellingen"],
    ["fahrgemeinschaft", "ab montag treffen sich alle am lager", "Setz den Treffpunkt für alle ab Montag auf Lager"],
    ["fahrgemeinschaft", "das mit gesa und der fahrt ist geklärt", "Das Problem mit der Fahrt von Gesa Platzhalter ist geklärt"],
    ["fahrgemeinschaft", "erinner alle die die fahrt für morgen noch nicht bestätigt haben", "Erinnere alle, die ihre Fahrt morgen noch nicht bestätigt haben"],
    ["fahrgemeinschaft", "sag allen im auto von lasse dass es um 4 uhr 45 losgeht", "Informiere die Besatzung von Lasse Attrappe: Es geht um 4:45 Uhr los"],
    ["fahrgemeinschaft", "dr Arvid soll d Alba onderwegs no auflesa om dreiviertl sechse", "Arvid Brachfeld holt Alba Testmann um 05:45 Uhr unterwegs ab"],
    ["fahrgemeinschaft", "kira hat heute eine delle in den kombi gefahren", "Frag den Fuhrpark: Schaden am Kombi. Kira Vorlage hat heute eine delle in den kombi gefahren. Bitte eintragen und ansehen."],
    ["lohn", "cleo war gestern schon um 6 uhr 30 da, trag das bitte ein", "Korrigiere die Arbeitszeit von Cleo Musterfeld gestern: Beginn 06:30 Uhr"],
    ["lohn", "rechne die stunden von gesa im dezember ab", "Gib den Lohn von Gesa Platzhalter im Dezember frei"],
    ["lohn", "was wär wenn ich den dezember ohne die offenen punkte abschließe", "Simuliere den Abschluss im Dezember ohne offene Punkte"],
    ["projektmanager", "monatsbericht november abschicken", "Bereite den Monatsbericht November vor"],
    ["projektmanager", "für probeheim brauchen wir die betra als pflichtdokument", "Frag die Verwaltung: Bitte Betra für Probeheim Strecke als Pflichtdokument festlegen."],
  ])("%s : %s", (d, q, soll) => expect(kurzAuftrag(q, z(d))).toBe(soll));
  it("eine Frage bleibt eine Frage", () => { for (const [d, q] of [["unterkunft", "wer braucht ab februar kein bett mehr"], ["fahrgemeinschaft", "wann treffen sich alle am lager"], ["lohn", "wann war kira gestern da"], ["unterkunft", "haben alba und bruno die betten getauscht"], ["unterkunft", "hat haus übungsblick jetzt fünf betten"]]) expect(kurzAuftrag(q, z(d)), q).toBe(null); });
  it("zwei Bitten, die zusammengehören, bleiben zusammen", () => {
    expect(zusammenGesagt("Schließ den Mangel in Modellingen und setz für Montag eine Nachkontrolle an.", z("qm")).map((x) => x.satz)).toEqual(["Schließ die Abweichung in Modellingen Hbf", "Bereite den Kontrollbogen für Modellingen Hbf am Montag vor"]);
    expect(zweiBitten("ist morgen der kombi frei dann nimm den für musterstadt", z("fahrgemeinschaft")).map((x) => x.satz)).toEqual(["Ist morgen ein Kombi frei?", "Musterstadt Gbf fährt morgen den Kombi statt des bisherigen Autos"]);
    expect(zweiBitten("sagen bitte zu linus und arvid sie müssen raus bis zehn uhr, und zimmer auf frei machen danach", z("unterkunft")).map((x) => x.satz)).toEqual(["Schick Linus Tannreich und Arvid Brachfeld eine Nachricht: Bitte räumt euer Zimmer heute bis 10 Uhr", "Trag den Auszug von Linus Tannreich heute ein", "Trag den Auszug von Arvid Brachfeld heute ein"]);
    expect(zweiBitten("wer hat 'n sa schein und is sonnabend nich verplant", { ...z("projektmanager"), kennt: () => true })).toBe(null);
  });
  it("« Gib die Lohnabrechnung von … frei » gibt den Lohn frei und verschickt nichts", () => { expect(lohnOrdre("Gib die Lohnabrechnung von Gesa Platzhalter dezember frei", z("lohn"))).toBe(null); expect(lohnOrdre("gib gesa die lohnabrechnung november", z("lohn")).satz).toBe("Schick Gesa Platzhalter die Lohnabrechnung für November"); });
  it.each([   // A-COTE-176
    ["fahrgemeinschaft", "der Kleinwagen 8 für den Bruno am Donnerstag", "Frag den Fuhrpark: Bitte Bruno Probst-Probe den Kleinwagen 8 am 31.12.2026 zuteilen."],
    ["fahrgemeinschaft", "der Kleinwagen 8 für den Bruno am Donnerstag, der fährt allein", null],   // ZWILLING-SMART-4 25.12 : « der fährt allein » ist eine Fahrt ; die legt die Fahrgemeinschaft selbst an (josan-handeln-1223/fehlt-1225.test.js)
    ["fahrgemeinschaft", "tausch den bruno mit dem sverre, die wohnen doch nicht weit auseinander", "Tausche Bruno Probst-Probe und Sverre Morgental in der Fahrgemeinschaft"],
    ["fahrgemeinschaft", "erinner alle Fahrer am Sonntag abend an Montag früh", "Erinnere alle Fahrer an ihre Fahrt am Montag, senden am Sonntag"],
    ["unterkunft", "mach für dario ein zimmer in pension probe ab mittwoch, drei nächte", "Buche für Dario Beispiel ein Bett in Pension Probe vom 30.12.2026 bis 01.01.2027"],
    ["unterkunft", "schreib der verwaltung: bitte den vertrag schicken", "Frag die Verwaltung: Bitte den vertrag schicken"],
    ["unterkunft", "absagen drei betten in pension probe, freitag, kommt doch keiner", "Sag in Pension Probe am Freitag 3 Betten ab"],
    ["qm", "Unfall vom Dario abschließen und den Bericht gleich der Alba schicken", "Frag die Verwaltung: Bitte den Unfall von Dario Beispiel abschließen und den Bericht an Alba Testmann schicken."],
    ["qm", "lad die Leute zur Unterweisung ein, achter Januar, um viere nachmittags", "Schick allen eine Nachricht: Einladung zur Unterweisung am 08.01. um 16:00 Uhr"],
  ])("%s : %s", (d, q, soll) => expect(kurzAuftrag(q, z(d))).toBe(soll));
  it("zwei Bitten aus A-COTE-176", () => {
    const zwei = (d, q) => zweiBitten(q, z(d)).map((x) => x.satz);
    expect(zwei("qm", "mach nen Mangel für Modellingen, Warnleuchte kaputt, und gib dem Sverre Bescheid")).toEqual(["Erfass eine Abweichung zu Modellingen Hbf: Warnleuchte kaputt", "Schick Sverre Morgental eine Nachricht: Neue Abweichung in Modellingen Hbf: Warnleuchte kaputt"]);
    expect(zwei("fahrgemeinschaft", "hat der Kombi 3 noch Platz am Dienstag und wo fährt der überhaupt hin")).toEqual(["Hat der Kombi 3 am Dienstag noch Platz?", "Wohin fährt der Kombi 3 am Dienstag?"]);
    expect(zwei("fahrgemeinschaft", "mach zwei Autos draus für Musterstadt, eins um fünf und eins um sechs, und der Arvid fährt das erste")).toEqual(["Lege eine Fahrt nach Musterstadt Gbf an, Fahrer Arvid Brachfeld, Abfahrt 05:00 Uhr", "Lege eine Fahrt nach Musterstadt Gbf an, Abfahrt 06:00 Uhr"]);
    expect(zwei("unterkunft", "cleo wann zieht aus und wer kommt nach ihr in das bett")).toEqual(["Wann zieht Cleo Musterfeld aus?", "Wer kommt nach Cleo Musterfeld in das Bett?"]);
    expect(zwei("projektmanager", "Wann läuft der Vertrag für die Wohnung Modell aus und was zahlen wir da im Monat?")).toEqual(["Frag die Unterkunft: Wann endet der Vertrag für Wohnung Modell, und was zahlen wir dort im Monat?"]);
  });
  it("« ist der Unfall schon an die BG gemeldet » fragt nach Papieren ; ein neuer Unfall bleibt ein Notfall", () => { for (const q of ["der Unfall vom Dario, ist der schon an die BG gemeldet worden", "Unfall vom Dario abschließen"]) expect(unfallGemeldet(q), q).toBe(null); for (const q of ["Es gab einen Unfall", "Unfall in Testdorf, einer blutet, Bericht kommt"]) expect(unfallGemeldet(q), q).toBeTruthy(); });
  it("« Schreib allen: … » ist dasselbe wie « Sag allen: … »", () => {
    for (const [q, soll] of [["schreib an linus: ruf mich an", "Sag linus: Ruf mich an"], ["Schreib alba und bruno: ruft mich an", "Sag alba und bruno: Ruft mich an"], ["schreib allen in testdorf: morgen um 6", "Sag allen in testdorf: Morgen um 6"], ["teil allen mit: morgen um 6", "Sag allen: Morgen um 6"], ["bitte schreib meinem team: morgen um 6", "bitte Sag meinem team: Morgen um 6"]]) expect(schreibAlsSag(q, WELT), q).toBe(soll);
    for (const q of ["Schreib Linus eine Nachricht: ruf mich an", "schreib auf: lampe fehlt", "Schreib den Mangel in Testdorf auf: Lampe fehlt", "Teil Alba in Testdorf ein: Montag"]) expect(schreibAlsSag(q, WELT), q).toBe(q);
  });
  it("die Uhrzeit, wie sie gesagt wird", () => { for (const [s, u] of [["um 7 uhr 30", "07:30"], ["bis zehn uhr", "10:00"], ["erst um elfe los", "11:00"], ["um dreiviertl sechse", "05:45"], ["um halb acht", "07:30"], ["am montag", null]]) expect(uhrzeitIm(s), s).toBe(u); });
  it("« Beginn 7:30 Uhr » : das Ende der Schicht bleibt", () => expect(zeitIm("Korrigiere die Arbeitszeit von Cleo gestern: Beginn 7:30 Uhr")).toEqual({ beginn: "07:30" }));
});

describe("eine Frage geht zum richtigen Thema", () => {
  const frage = (q, d) => { const e = eigeneFrage(geglaettet(q, W), W, d) || ""; return (/^⇢(\S+)/u.exec(e) || [])[1] || null; };
  it.each([
    ["fahrgemeinschaft", "wann fährt das auto morgen nach modellingen los", "fg-f1"], ["fahrgemeinschaft", "fahret zwoi Autos nach Probeheim am Dienstag oder bloß ois", "fg-f23"], ["fahrgemeinschaft", "jetz isch dr Bus 5 en dr Werkstatt, wer war do am Mondag drin eiteilt", "fg-f1"], ["fahrgemeinschaft", "wer hot gestern gfahra nach Modellingen, da Tankbeleg fehlt", "fg-f1"],
    ["unterkunft", "arbeiten wir an erste januar oder frei", "plan-f44"], ["unterkunft", "rechnung von pension ist gekommen für november?", "unt-f9"], ["unterkunft", "bitte liste drucken wer wo schläft, ganze nächste woche", "unt-f12"], ["unterkunft", "kommt morgen jemand neu in pension probe", "unt-f8"], ["unterkunft", "hat mir jemand geschrieben", "kom-f2"], ["unterkunft", "adresse der baustelle musterstadt", "plan-f14"], ["unterkunft", "habe ich platz für sechs mann ab vierte januar egal wo", "unt-f2"], ["unterkunft", "wer fährt morgen von übungsblick zu baustelle, mit welche auto", "fg-f1"],
    ["lohn", "wer hat an heiligabend gearbeitet", "plan-f1"], ["lohn", "was muss ich gesa noch vom tanken abziehen", "fuel-f3"], ["lohn", "isch d abrechnung november für alle naus oder hängt no oine", "lohn-f16"], ["lohn", "minusstunden dezember", "lohn-f6"], ["lohn", "was kosten uns die mietgeräte im dezember", "wi-f17"],
    ["fahrgemeinschaft", "wann kommt der Bus 5 endlich aus der Werkstatt", "fz-f20"], ["fahrgemeinschaft", "Wer fährt heute die Nachtschicht nach Hause, und welcher Wagen steht dafür bereit?", "fg-f1"], ["projektmanager", "welche aufträge sind im roten", "pro-f21"], ["unterkunft", "gibt es leute mit doppelt bett, also einer steht in zwei häuser", "unt-f12"], ["unterkunft", /* ZWILLING-SMART-4 25.12 : « leg bitte zu haus … » führt Wily jetzt aus (fehlt-1225.test.js) ; hier bleibt die Frage danach */ "wie kann ich ein foto vom zimmer hochladen", "koo-f7"], ["qm", "hat der Dario das abgestellt oder schiebt der das wieder vor sich her", "qm-f1"],
    ["projektmanager", "stunden soll ist probeheim, wo steh ick", "pro-f3"], ["projektmanager", "haben wir in modellingen mehr stunden gemacht als geplant", "pro-f3"], ["projektmanager", "wer ist unser mann vor ort in testdorf", "plan-f15"], ["projektmanager", "wer hat 'n sa schein und is sonnabend nich verplant", "plan-f29"], ["projektmanager", "kriegen wir sechs leute für übungstal zusammen", "plan-f29"], ["qm", "is die Warnleuchte die da ausgefallen is eischentlich ersetzt worn in Probeheim", "qm-f3"],
  ])("%s : %s → %s", (d, q, id) => expect(frage(q, d)).toBe(id));
  it("« soll ist probeheim, wo steh ick » fragt nach dem Projekt, « wo muss ich hin » nach mir", () => { expect(bueroIch("stunden soll ist probeheim, wo steh ick", { drole: "projektmanager", ich: "Vera Büro" })).toBe(null); expect(bueroIch("wo muss ich morgen hin", { drole: "projektmanager", ich: "Vera Büro", bekannt: true })).toContain("Vera Büro"); });
  it("was es schon gab, bleibt : wer Minusstunden hat, die Adresse eines Hauses, zwei Tage als Wort", () => {
    expect(frage("Wer hat Minusstunden?", "lohn")).not.toBe("lohn-f6"); expect(frage("Welche Adresse hat Haus Übungsblick?", "unterkunft")).not.toBe("plan-f14"); expect(geglaettet("Urlaub am zweiten Januar, nee am vierten")).toMatch(/4\. Januar/u);
  });
  it("ein Befehl mit denselben Wörtern bleibt ein Befehl", () => { for (const q of ["Tausch das Auto der Fahrt nach Übungstal Tunnel morgen gegen den Kombi 4", "Ändere die Adresse der Baustelle Musterstadt auf Bahnhofstraße 21"]) expect(frage(q, "fahrgemeinschaft"), q).toBe(null); });
  it("« ab vierte januar » ist ein Tag, kein Monat", () => { expect(geglaettet("platz ab vierte januar")).toBe("platz ab 4. januar"); expect(geglaettet("arbeiten wir an erste januar")).toBe("arbeiten wir am 1. januar"); expect(geglaettet("im vierten quartal")).toBe("im vierten quartal"); });
});

describe("die neuen Karten", () => {
  const g = (id) => A5E_HAUS_GESTEN.find((x) => x.id === id), o = (satz, lesen) => ({ satz, jetzt: JETZT, welt: WELT, kontext: { drole: "unterkunft", person: { name: "Vera Büro" } }, lesen });
  const HAEUSER = [{ id: "u0", name: "Haus Übungsblick", belegungen: [{ id: "b1", maId: "m4", name: "Alba Testmann", von: "2026-12-16", bis: "", bett: "Bett 1" }, { id: "b2", maId: "m2", name: "Bruno Probst-Probe", von: "2026-12-16", bis: "2026-12-28", bett: "Bett 2" }] }, { id: "u2", name: "Wohnung Modell", belegungen: [{ id: "b3", maId: "m6", name: "Cleo Musterfeld", von: "2026-12-21", bis: "", bett: "Bett 1" }] }];
  it("zwei tauschen das Bett : jeder bekommt das des anderen ; zwei Häuser sind zwei Umzüge", async () => {
    const r = await g("uk_bett_tausch").lesen(o("Tausch die Betten von Alba Testmann und Bruno Probst-Probe", { unterkuenfte: async () => HAEUSER })); expect(r.schritt.porte).toBe("bettTausch1225"); expect([r.schritt.args.a, r.schritt.args.b].map((x) => [x.belegungId, x.bett]).sort()).toEqual([["b1", "Bett 1"], ["b2", "Bett 2"]]); expect(r.zeilen.slice(1).map((z) => z[1]).sort()).toEqual(["Bett 1, neu Bett 2", "Bett 2, neu Bett 1"]);
    const zwei = await g("uk_bett_tausch").lesen(o("Tausch die Betten von Alba Testmann und Cleo Musterfeld", { unterkuenfte: async () => HAEUSER })); expect(zwei.halt).toContain("zwei Häusern"); expect(zwei.schritte).toBeUndefined();
    expect((await g("uk_bett_tausch").lesen(o("Tausch die Betten von Alba Testmann und Bruno Probst-Probe", { unterkuenfte: async () => null }))).halt).toBeTruthy();
  });
  const FAHRT = { id: "f1", datum: "2026-12-26", status: "Bestätigt", baustelle: "Übungstal Tunnel", abfahrtZeit: "06:00", fahrer: { maId: "m0", name: "Sverre Morgental" }, mitfahrer: [{ maId: "m1", name: "Joris Fernbach" }], empfangen: { m0: "2026-12-25T08:00:00Z" } }, fg = (f) => ({ fahrtWelt: async () => ({ fgs: f, fuhr: { fahrzeuge: [], zuordnungen: [] } }) });
  it("zwei Mitfahrer tauschen das Auto ; ein Fahrer wechselt so nicht", async () => {
    const f2 = { id: "f2", datum: "2026-12-26", status: "Bestätigt", baustelle: "Übungstal Tunnel", abfahrtZeit: "06:30", fahrer: { maId: "m5", name: "Arvid Brachfeld" }, mitfahrer: [{ maId: "m4", name: "Alba Testmann" }] };
    const r = await g("fg_tausch").lesen(o("Tausche Joris Fernbach und Alba Testmann in der Fahrgemeinschaft", fg([FAHRT, f2]))); expect(r.schritte.slice(0, 2).map((s) => [s.args.id, s.args.mitfahrer.map((x) => x.name)])).toEqual([["f1", ["Alba Testmann"]], ["f2", ["Joris Fernbach"]]]); expect(r.offen.join(" ")).toContain("keinen Tag genannt");
    expect((await g("fg_tausch").lesen(o("Tausche Sverre Morgental und Alba Testmann in der Fahrgemeinschaft", fg([FAHRT, f2])))).halt).toContain("fährt selbst"); expect((await g("fg_tausch").lesen(o("Tausche Joris Fernbach und Cleo Musterfeld in der Fahrgemeinschaft", fg([FAHRT, f2])))).halt).toContain("in keinem Auto");
  });
  it("alle Fahrer erinnern : nur die Fahrer dieses Tages, und Wily sagt, dass es gleich rausgeht", async () => { const r = await g("fg_erinnern").lesen(o("Erinnere alle Fahrer an ihre Fahrt am 26.12.2026, senden am Sonntag", fg([FAHRT]))); expect(r.schritte.map((s) => s.args.anName)).toEqual(["Sverre Morgental"]); expect(r.offen.join(" ")).toContain("nicht erst am Sonntag"); });
  it("Betten absagen ohne Namen : die Einzüge dieses Tages ; passt die Zahl nicht, fragt Wily", async () => {
    const H = [{ id: "u1", name: "Pension Probe", belegungen: [{ id: "a", maId: "m1", name: "Joris Fernbach", von: "2027-01-04", bis: "" }, { id: "b", maId: "m2", name: "Bruno Probst-Probe", von: "2027-01-04", bis: "" }] }], l = (s) => g("uk_absagen").lesen(o(s, { unterkuenfte: async () => H }));
    expect((await l("Sag in Pension Probe am 04.01.2027 2 Betten ab")).schritte.map((s) => s.args.belegungId)).toEqual(["a", "b"]); expect((await l("Sag in Pension Probe am 04.01.2027 3 Betten ab")).halt).toContain("Es sind 2, nicht 3"); expect((await l("Sag in Pension Probe am 05.01.2027 1 Betten ab")).halt).toContain("niemand ein");
  });
  it("erinnert nur, wer die Fahrt noch nicht bestätigt hat", async () => {
    const r = await g("fg_erinnern").lesen(o("Erinnere alle, die ihre Fahrt morgen noch nicht bestätigt haben", fg([FAHRT]))); expect(r.schritte.map((s) => s.args.anName)).toEqual(["Joris Fernbach"]); expect(r.schritte[0].args.text).toContain("26.12.2026");
    expect((await g("fg_erinnern").lesen(o("Erinnere alle, die ihre Fahrt morgen noch nicht bestätigt haben", fg([{ ...FAHRT, empfangen: { m0: "x", m1: "x" } }])))).halt).toBe("Alle haben ihre Fahrt schon bestätigt."); expect((await g("fg_erinnern").lesen(o("Erinnere alle, die ihre Fahrt am 28.12.2026 noch nicht bestätigt haben", fg([FAHRT])))).halt).toContain("keine Fahrgemeinschaft");
  });
  it("unterwegs abholen : das Auto und die Person bekommen es, und Wily sagt, dass sie noch nicht im Auto steht", async () => {
    const r = await g("fg_abholen").lesen(o("Sverre Morgental holt Alba Testmann morgen um 5:45 Uhr unterwegs ab", fg([FAHRT]))); expect(r.schritte.map((s) => s.args.anName).sort()).toEqual(["Alba Testmann", "Joris Fernbach", "Sverre Morgental"]); expect(r.offen.join(" ")).toContain("noch nicht in diesem Auto"); expect(r.schritte[0].args.text).toContain("um 05:45 Uhr");
    expect((await g("fg_abholen").lesen(o("Arvid Brachfeld holt Alba Testmann um 5:45 Uhr unterwegs ab", fg([FAHRT])))).halt).toContain("Ohne Fahrt gibt es keinen Halt");
  });
  it("« Wie heißt die neue Adresse? » nimmt keinen Bettentausch als Adresse", () => {
    const x = { stand: "offen", befehl: { titel: "Adresse der Baustelle", blockiert: true, auftrag: { schritte: [] }, entwurf: { zeilen: [] }, pruefungen: [{ art: "halt", stand: "verweigert", text: "Wie heißt die neue Adresse? Zum Beispiel: Ändere die Adresse der Baustelle Hanau Nord auf Bahnhofstraße 21, 63450 Hanau" }] } };
    expect(istAngabe("falk und lasse tauschen die betten", x)).toBe(false); expect(istAngabe("Bahnhofstraße 21, 63450 Hanau", x)).toBe(true);
  });
});

describe("die Antwort sagt, was der Satz wollte", () => {
  const leser = (id, kopf, x) => mitDaneben({ [id]: { leser: () => ({ kopf, zeilen: [] }) } })[id].leser({ q: {}, heute: "2026-12-25", drole: "unterkunft", menu: [], ...x, f: { text: "", zeit: {}, ...x.f } });
  it("reicht es für sechs Leute?", () => { expect(leser("unt-f2", "Heute: 7 Betten sind frei, in 3 Häusern.", { f: { roh: "platz für sechs mann #fuerleute" } }).kopf).toBe("Ja, für 6 Personen reicht es. Heute: 7 Betten sind frei, in 3 Häusern."); expect(leser("unt-f2", "Heute: 2 Betten sind frei, in 1 Haus.", { f: { roh: "platz für zehn leute #fuerleute" } }).kopf).toContain("es fehlen 8 Betten"); });
  it("sind alle Abrechnungen fertig? : ja oder nein zuerst", () => expect(leser("lohn-f16", "November 2026: Bei 15 von 15 Personen ist der Lohn noch nicht freigegeben.", { f: { text: "#verschickt" } }).kopf).toMatch(/^Nein, noch nicht alle\./u));
  it("G25 : keine anderen Nachweise an ihrer Stelle", () => { const a = leser("pers-f1", "2 Nachweise sind schon abgelaufen.", { drole: "qm", f: { roh: "bei wem läuft die G25 ab" } }); expect(a.kopf).toBe("Untersuchungen nenne ich hier nicht."); expect(leser("pers-f1", "2 Nachweise sind schon abgelaufen.", { f: { roh: "welche nachweise laufen ab" } }).kopf).toBe("2 Nachweise sind schon abgelaufen."); });
  it("in zwei Häusern zur selben Zeit ; wer danach ins Bett kommt ; eine Position, die es im LV nicht gibt", () => {
    const b = (id, name, von, bis, bett = "Bett 1") => ({ id, maId: id[0], name, von, bis, bett }), q = (l1, l2) => ({ unterkunft: { liste: [{ id: "1", name: "Pension Probe", belegungen: l1 }, { id: "2", name: "Wohnung Modell", belegungen: l2 }] } }), dop = (x) => leser("unt-f12", "alt", { q: x, f: { text: "#zweihaeuser" } }).kopf;
    expect(dop(q([b("a1", "Alba Testmann", "2026-12-20", "")], [b("a2", "Alba Testmann", "2026-12-22", "2026-12-30")]))).toMatch(/^Ja, 1 Person/u); expect(dop(q([b("a1", "Alba Testmann", "2026-12-20", "2026-12-28")], [b("a2", "Alba Testmann", "2026-12-28", "")]))).toMatch(/^Nein/u);
    expect(leser("unt-f8", "alt", { q: q([b("a1", "Alba Testmann", "2026-12-20", "2026-12-28"), b("c1", "Cleo Musterfeld", "2026-12-29", "")], []), f: { text: "#nachfolge", person: { name: "Alba Testmann" } } }).kopf).toBe("Nach Alba Testmann kommt Cleo Musterfeld in das Bett, ab 29.12.2026.");
    expect(leser("pro-f20", "Projekt: Keine Position ist ausgeschöpft.", { f: { roh: "Was steht im LV von Auftrag A-9001 bei Bahnübergangsposten?" } }).kopf).toMatch(/^Im LV steht keine Position „Bahnübergangsposten“\./u);
  });
  it("Unterkunft je Projekt : nur der Anteil seiner Baustellen", () => {
    const u = { id: "u1", name: "Pension Probe", plaetze: 2, kostenMonat: 300, von: "2026-12-01", belegungen: [] }, zu = [{ id: "z1", unterkunftId: "u1", baustelle: "Modellingen Hbf", von: "2026-12-01", bis: "2026-12-31", geplant: 2, tatsaechlich: 2, status: "Aktiv" }], P = [{ id: "p1", titel: "Projekt Übung Drei", pnr: "P-9003", baustellen: ["Modellingen Hbf"] }, { id: "p2", titel: "Projekt Übung Eins", pnr: "P-9001", baustellen: ["Testdorf BÜ"] }], q = { unterkunft: { liste: [u], vertraege: [], zuordnungen: zu }, projekteListe: { projekte: P } };
    const drei = leser("unt-f10", "alle", { q, f: { roh: "was kostet das projekt übung drei an zimmer bis heute #jeprojekt" } }); expect(drei.kopf).toMatch(/^Projekt Übung Drei, Dezember 2026: \d/u); expect(leser("unt-f10", "alle", { q, f: { roh: "was kostet das projekt übung eins an zimmer #jeprojekt" } }).kopf).toContain("keine Unterkunft");
    expect(leser("unt-f10", "alle", { q: { ...q, projekteListe: null }, f: { roh: "was kostet das projekt übung drei an zimmer #jeprojekt" } }).kopf).toContain("siehst du mit deinem Profil nicht"); expect(leser("unt-f10", "alle", { q, f: { roh: "was kosten die unterkünfte" } }).kopf).toBe("alle");
  });
});

describe("eine Nachricht an alle von einem Tag, an die Teamleitung", () => {
  const G = GRUPPEN1225_GESTEN.find((g) => g.id === "gr_tag"), JA = ["Sag allen, die morgen arbeiten: Treffpunkt ist das Lager", "sag den leuten von morgen: treffpunkt ist das lager", "informiere alle von morgen: treffpunkt ist das lager", "schreib allen am montag: helm nicht vergessen", "sag allen die am 28.12. eingeplant sind: helm mitbringen"];
  it.each(JA)("%s", (q) => { expect(G.re.test(q) && G.passt(q)).toBe(true); });
  it.each(["sag allen in testdorf am montag: helm mit", "sag allen: morgen ist frei", "sag alba: morgen um sechs", "sag allen fahrern: belege abgeben", "wer arbeitet morgen?"])("nicht: %s", (q) => { expect(G.passt(q)).toBe(false); });
  it("nennt nur, wer an dem Tag im Plan steht", async () => {
    const p = (i) => ({ perDay: t7((d) => ({ gemeldet: d === i ? NAMEN[i] : "", maId: d === i ? `m${i}` : "", funktion: "100 SI", abgerechnet: "", abMaId: "" })) }), welt = { ...WELT, data: { ...WELT.data, weeks: [{ tag: "28.12-03.01.27", monday: "2026-12-28", blocks: [{ ...emptyBlock(), titles: t7(() => "Testdorf BÜ"), days: emptyBlock().days.map((d, i) => ({ ...d, uhrzeit: i < 5 ? "06:00-14:00" : "", kunde: "K", anr: "A-1" })), pers: [p(0), p(1), p(2)] }] }] } }, o = { ...z("einsatzleiter"), welt };
    const r = await G.lesen({ ...o, satz: "sag allen die am montag arbeiten: treffpunkt ist das lager" }); expect(r.schritte.map((x) => [x.args.anName, x.args.text])).toEqual([[NAMEN[0], "Treffpunkt ist das lager"]]);
    expect((await G.lesen({ ...o, satz: "sag allen die am 02.01. arbeiten: helm mit" })).halt).toMatch(/niemand im Wochenplan/); expect((await G.lesen({ ...o, satz: "sag allen von morgen: helm mit" })).halt).toMatch(/nicht geladen/);
  });
  it.each([["sag allen teamleitern: listen bis freitag", "Frag die Teamleitung: Listen bis freitag"], ["schreib den teamleitern: listen bis freitag", "Frag die Teamleitung: Listen bis freitag"]])("%s", (q, soll) => { expect(kurzAuftrag(q, z("einsatzleiter"))).toBe(soll); });
  it("der Text einer Nachricht ist keine Frage an Wily", () => { for (const q of ["sag alba: morgen ist frei", "schreib allen: morgen ist frei"]) expect(nurFrage(q, "einsatzleiter")).toBe(false); });
});

describe("A-COTE-187 : die Sätze der zweiten neuen Prüfung", () => {
  const welt = { ...WELT, data: { ...WELT.data, stammdaten: { ...WELT.data.stammdaten, mitarbeiter: [...MA, { id: "e1", name: "Enno Sandmark" }, { id: "e2", name: "Elif Übungsberg" }] }, weeks: WELT.data.weeks.map((w) => ({ ...w, blocks: [...w.blocks, { titles: t7(() => "Beispielhausen Bf"), days: t7(() => ({ uhrzeit: "07:00-15:00" })), pers: [] }] })) } }, zz = (d) => ({ ...z(d), welt });
  it.each([
    ["fahrgemeinschaft", "Sverre isch krank, Enno soll fahra ond d Mitfahrer müsset des wissa", ["Setz Enno Sandmark als Fahrer statt Sverre Morgental ein", "Frag die Einsatzleitung: Sverre Morgental ist krank gesagt worden. Bitte prüfen und die Krankmeldung eintragen."]],
    ["fahrgemeinschaft", "ist der sverre krank gemeldet, und wer fährt dann seine leute", ["Ist Sverre Morgental krank gemeldet?", "Wer kann statt Sverre Morgental fahren?"]],
    ["fahrgemeinschaft", "Lösch die Fahrt nach Beispielhausen am Dienstag und setz die Elif stattdessen beim Dario rein.", ["Lösch die Fahrt nach Beispielhausen Bf am Dienstag", "Setz Elif Übungsberg am Dienstag bei Dario Beispiel mit ins Auto"]],
    ["fahrgemeinschaft", "am Mittwoch fahren wir schon um fünf los, änder das und gib der Cleo Bescheid", ["Setz die Abfahrt der Fahrt von Cleo Musterfeld am Mittwoch auf 05:00 Uhr", "Schick Cleo Musterfeld eine Nachricht: Neue Abfahrt am Mittwoch: 5:00 Uhr"]],
    ["fahrgemeinschaft", "Der Arvid fällt morgen aus, Bruno übernimmt das Fahren", ["Setz Bruno Probst-Probe als Fahrer statt Arvid Brachfeld ein morgen"]],
    ["fahrgemeinschaft", "Wechsel den Fahrer: Joris statt Bruno am Samstag", ["Setz Joris Fernbach als Fahrer statt Bruno Probst-Probe ein am Samstag"]],
    ["unterkunft", "telefonnummer vom vermieter der pension probe und die adresse bitte", ["Wie ist die Adresse von Pension Probe?", "Wer ist der Vermieter von Pension Probe, mit Telefonnummer?"]],
    ["projektmanager", "Stunden und Kosten von Testdorf diese Woche", ["Wie viele Stunden wurden in Testdorf BÜ in dieser Woche gearbeitet?", "Was hat Testdorf BÜ in dieser Woche gekostet?"]],
    ["unterkunft", "adresse von übungsblick und telefon von vermieter, schnell, fahrer wartet", ["Wie ist die Adresse von Haus Übungsblick?", "Wer ist der Vermieter von Haus Übungsblick, mit Telefonnummer?"]],
    ["projektmanager", "stunden woche musterstadt und was hat uns das gekostet", ["Wie viele Stunden wurden in Musterstadt Gbf in dieser Woche gearbeitet?", "Was hat Musterstadt Gbf in dieser Woche gekostet?"]],
    ["qm", "sach ma wer war Aufsicht beim Unfall und stand der überhaupt im Plan", ["Frag die Verwaltung: Wer war beim letzten Unfall die Aufsicht, und stand die Person an dem Tag im Plan?"]],
    ["qm", "der Elif fehlt die Schulung, meld sie an und setz mir ne Aufgabe dass ich das nachprüfe", ["Frag die Verwaltung: Bitte Elif Übungsberg zur fehlenden Schulung anmelden.", "Erinnere mich morgen um 8 Uhr: Prüfen, ob Elif Übungsberg zur Schulung angemeldet ist"]],
  ])("%s: %s", (d, q, soll) => { expect((zusammenGesagt(q, zz(d)) || []).map((x) => x.satz)).toEqual(soll); });
  it.each([
    ["fahrgemeinschaft", "alle vom Bus 5 auf den Kombi 4 am Montag", "Nimm am Montag den Kombi 4 statt Bus 5"],
    ["fahrgemeinschaft", "pack alle aus dem Kombi 4 am Montag in den Bus 5", "Nimm am Montag den Bus 5 statt Kombi 4"],
    ["projektmanager", "Gib den Plan für nächste Woche frei, er ist fertig", "Frag die Einsatzleitung: Bitte den Wochenplan für nächste Woche freigeben und an alle senden. Er ist fertig."],
    ["projektmanager", "Cleo soll ab 5.1. keine Nachtschichten mehr machen, nur noch Tagschicht", "Frag die Einsatzleitung: Bitte Cleo Musterfeld ab dem 05.01.2027 nur noch auf Tagschichten planen, nicht mehr nachts."],
    ["fahrgemeinschaft", "dem Linus sein Fahrer ist ausgefallen, find einen anderen für morgen", "Such jemanden, der Linus Tannreich morgen mitnimmt"],
    ["unterkunft", "bin ich mit montag durcheinander, lösch reservierung für cleo, sie schläft zuhause", "Storniere das Zimmer von Cleo Musterfeld ab Montag"],
    ["unterkunft", "verlänger mir wohnung modell bis ende februar", "Verlängere den Vertrag von Wohnung Modell bis 28.02.2027"],
    ["unterkunft", "schäden bezahlt der bruno, tür war er, 120 euro, bitte notieren bei ihm", "Frag die Verwaltung: Bitte bei Bruno Probst-Probe vermerken: Schäden bezahlt der bruno, tür war er, 120 euro."],
    ["projektmanager", "bruno kann nich mehr nachts, setz den ab montag uff tag", "Frag die Einsatzleitung: Bitte Bruno Probst-Probe ab dem 28.12.2026 nur noch auf Tagschichten planen, nicht mehr nachts."],
    ["projektmanager", "veröffentlich ma den plan für kw 53, steht allet", "Frag die Einsatzleitung: Bitte den Wochenplan für KW 53 freigeben und an alle senden. Er ist fertig."],
    ["qm", "nee das war kein Unfall, das war bloß beinahe, änder das beim Dario", "Frag die Verwaltung: Bitte die Unfallmeldung von Dario Beispiel auf Beinahe-Unfall ändern. Es war kein Unfall."],
    ["qm", "schreib auf dass die Cleo ohne Weste am Gleis stand, heute früh, Beispielhausen", "Erfass eine Abweichung zu Beispielhausen Bf: Cleo ohne Weste am Gleis stand, heute früh"],
  ])("%s: %s", (d, q, soll) => { expect(kurzAuftrag(q, zz(d))).toBe(soll); });
  it.each([
    ["fahrgemeinschaft", "Sitzt am Montag irgendwo jemand doppelt drin?", "fg-f21"], ["fahrgemeinschaft", "aus Haus Übungsblick, wieviel Leute müssen da am Montag abgeholt werden", "fg-f1"], ["projektmanager", "Wie hoch ist die Marge bei Projekt Übung Drei bisher?", "wi-f1"],
    ["projektmanager", "ha ick für montag jenuch leute oder nich", "plan-f6"], ["projektmanager", "wer hat gestern an meinem plan rumgefummelt", "dok-f20"], ["unterkunft", "hat dario gesagt wann er ankommt", "unt-f8"],
    ["qm", "der Erste-Hilfe-Kasten im Kastenwagen 2, ist der eigentlich noch haltbar", "koo-f7"],
  ])("%s fragt: %s", (d, q, id) => { expect((/^⇢(\S+)/u.exec(eigeneFrage(geglaettet(q, W), W, d) || "") || [])[1]).toBe(id); });
  it("ein Fahrer, der ausfällt, und ein Unfall, der keiner war, rufen nicht 112", () => { for (const q of ["em Linus sei Fahrer isch ausgfalla, find oin andera für morga", "sach ma wer war Aufsicht beim Unfall", "nee das war kein Unfall, das war bloß beinahe, änder das beim Enno"]) { expect(notfallZuerst(q, { drole: "qm" })).toBeNull(); expect(unfallGemeldet(q)).toBeNull(); } });
  it("die Woche, wie man sie in Berlin sagt", () => { expect(wochenWort("wochenplan kw dreiundfuffzig")).toBe("wochenplan KW 53"); expect(wochenWort("kw zweeundfuffzig")).toBe("KW 52"); expect(wochenWort("kw einundfünfzig")).toBe("KW 51"); });
  it("ein echter Unfall bleibt einer", () => { for (const q of ["Der Fahrer ist gestürzt und blutet", "Es gab einen Unfall", "kein Unfall gemeldet, aber Bruno liegt da und blutet", "Es war beinahe ein Unfall am Gleis", "Bruno ist vom Gerüst gefallen"]) expect(!!(notfallZuerst(q, { drole: "qm" }) || unfallGemeldet(q))).toBe(true); });
});
