// MA-3 (24.12.2026) — Wie auf der Baustelle gesprochen : Dialekt, halbe Sätze, eine Korrektur mitten im Satz. Jeder Satz geht den Weg der App (unterwegs.js, dann die Karte).
import { it, expect, vi, beforeAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { PROD } from "../josan-handeln-1223/browser/prod-karte.js";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
import { gesprochenGerade, kurzdeutsch, laengerMinuten, alsMeldung } from "../../modules/assistent/voll1224/ma7.js";
const { lauf, laden, welt } = await import("../ma-stimme-1224/_lauf.js"); let w;
beforeAll(async () => { Object.assign(K, PROD, { "josan:zwilling_eins_1223": "an" }); schalterLeserSetzen(() => K); await laden(); w = welt(); w.ma.stamm = [{ id: "m1", name: "Max Muster" }, { id: "x2", name: "Eva Probe" }, { id: "x3", name: "Udo Test" }]; });
const SAETZE = [
  ["bin wieder gesund, komm morgen", "ma_nachricht"], ["bin ab montag wieder fit", "ma_nachricht"], ["Ich bin doch nicht krank, nimm die Krankmeldung zurück", "ma_antrag_weg"], ["urlaub vom 4. ne 5. bis 8. januar bitte", "ma_urlaub"],
  ["brauch frei am 7. januar, hab amt", "ma_urlaub"], ["ich hätt gern den 11. und 12. januar frei", "ma_urlaub"], ["kann ich nächste woche freitag frei haben", "ma_urlaub"], ["hab heut von 6 bis 14 uhr gschafft", "ma_ist"],
  ["war gestern nur bis 13 uhr da", "ma_ist"], ["heute 7 bis 15, ne, 16 uhr gearbeitet", "ma_ist"], ["hab ne stunde länger gemacht heute", "ma_ist"], ["heute zwei überstunden gemacht", "ma_ist"],
  ["mir fehlen 2 stunden vom freitag", "ma_zeit_falsch"], ["Pause vergessen einzutragen gestern", "ma_nachricht"], ["bin da", "ma_vorort"], ["steh vorm tor, keiner macht auf", "ma_problem"],
  ["bin 10 min zu spät, stau", "ma_spaeter"], ["kann heut net komme, kind krank", "ma_absage"], ["morgen geht nich bei mir, hab arzttermin", "ma_absage"], ["wer kann mich morgen mitnehmen", "ma_nachricht"],
  ["brauch ne mitfahrt für morgen", "ma_nachricht"], ["fahr morgen alleine", "ma_fahrt_nein"], ["kann morgen fahren, hab platz für zwei", "ma_nachricht"], ["bus springt net an", "ma_panne"],
  ["reifen platt am kombi", "ma_panne"], ["auto hat ne delle hinten links", "ma_panne"], ["am auto leuchtet die motorlampe", "ma_panne"], ["schlüssel vom bus verloren", "ma_panne"],
  ["helm is hin", "ma_anliegen"], ["meine schuhe sind durch, 43 bitte", "ma_anliegen"], ["brauch neue handschuhe größe 9, ne 10", "ma_anliegen"], ["sicherheitsweste zerrissen", "ma_anliegen"],
  ["signalhorn geht nicht mehr", "ma_anliegen"], ["hab die warnlampe nicht mehr", "ma_material_verlust"], ["gib den schraubenschlüssel zurück ans lager", "ma_material_zurueck"], ["material is nich angekommen", "ma_material"],
  ["es fehlen 5 absperrgitter", "ma_material"], ["hab getankt 62,40", "ma_beleg"], ["tankquittung über 45 euro", "ma_beleg"], ["beleg weg", "ma_beleg_verloren"],
  ["brauch geld zum tanken", "ma_tankgeld"], ["brauch vorschuss 150", "ma_vorschuss"], ["vorschuss 200 ne 250 euro", "ma_vorschuss"], ["lohn is falsch", "ma_anliegen"],
  ["brauch ne arbeitsbescheinigung fürs amt", "ma_anliegen"], ["neue handynummer 0151 0000000", "ma_daten"], ["bin umgezogen", "ma_daten"], ["hab ne neue iban", "ma_anliegen"],
  ["meine frau is notfallkontakt 0151 0000000", "ma_daten"], ["zimmer is kalt", "ma_unterkunft"], ["dusche geht nich", "ma_unterkunft"], ["brauch ein bett für montag bis mittwoch", "ma_nachricht"],
  ["kollege fehlt", "ma_kollege_fehlt"], ["udo is net da", "ma_kollege_fehlt"], ["wir sind nur zu zweit statt zu dritt", "ma_nachricht"], ["zaun is umgefallen", "ma_problem"],
  ["strom weg auf baustelle", "ma_problem"], ["kunde meckert wegen lärm", "ma_problem"], ["hab mir in den daumen geschnitten", "112"], ["udo is gestürzt", "112"],
  ["sag eva sie soll den schlüssel mitbringen", "ma_kollege"], ["schreib udo ich bin gleich da", "ma_kollege"], ["sag dem chef bescheid dass ich später komm", "ma_nachricht"], ["ruf mich an", "ma_nachricht"],
  ["büro soll mich anrufen", "ma_nachricht"], ["tausch mit eva am donnerstag, hab termin", "ma_tausch"], ["eva übernimmt meine schicht morgen", "ma_tausch"], ["ok für montag", "ma_ja"],
  ["passt, bin dabei", "ma_ja"], ["nee montag kann ich nich", "ma_verf_nein"], ["bin fertig für heute", "ma_feierabend"], ["schicht zu ende", "ma_feierabend"],
  ["foto vom ln schicken", "ma_selbst"], ["bericht schreiben: gleis 3 fertig, regen ab 10", "ma_buch"], ["handy still nachts", "ma_ruhe"], ["stell mir nen wecker auf 5", "ma_selbst"],
  ["morgen ich komme nicht bin krank", "ma_krank"], ["morgen komme ich nicht, bin krank", "ma_krank"], ["ich komme nicht bin krank", "ma_krank"],
   ["ich bin krank bis freitag, attest kommt", "ma_krank"], ["bin seit gestern krank", "ma_krank"], ["krank", "ma_krank"],
  ["arzt sagt noch bis 3. januar krank", "ma_krank"], ["verlängerung krankschreibung bis 8. januar", "ma_schein"], ["attest hab ich verloren", "ma_nachricht"], ["kann den schein erst montag bringen", "ma_nachricht"],
  ["ich möcht am 31. dezember frei", "ma_urlaub"], ["urlaub 4 bis 8 januar", "ma_urlaub"], ["urlaub vom 4. januar bis zum 8.", "ma_urlaub"], ["urlaubsantrag zurück", "ma_antrag_weg"],
  ["muss heute um 14 uhr weg", "ma_nachricht"], ["geh heute früher, 13 uhr", "ma_nachricht"], ["komm erst um 9", "ma_nachricht"], ["komme halbe stunde später wegen kita", "ma_spaeter"],
  ["bin unterwegs, 20 minuten noch", "ma_spaeter"], ["hab verschlafen", "ma_spaeter"], ["parkplatz ist zu", "ma_problem"], ["kein parkplatz", "ma_problem"],
  ["keiner da auf der baustelle", "ma_nachricht"], ["sakra fehlt", "ma_kollege_fehlt"], ["wir brauchen noch einen sipo", "ma_leute"], ["mach ich morgen nachtschicht nicht", "ma_nachricht"],
  ["nachtschicht mag ich nicht", "ma_nachricht"], ["kann nur frühschicht diese woche", "ma_nachricht"], ["am 2. januar hab ich zeit", "ma_verf_ja"], ["nächste woche hab ich keine zeit", "ma_nachricht"],
  ["samstag geht bei mir", "ma_verf_ja"], ["hab gestern von 22 bis 6 uhr gearbeitet", "ma_ist"], ["gestern 22 bis 6", "ma_ist"], ["heute halb sieben bis drei", "ma_ist"],
  ["stunden heute 8", "ma_ist"], ["8 stunden heute hanau", "ma_ist"], ["schreib meine stunden auf heute 7 bis 15 uhr 30", "ma_ist"], ["stunden für heute wie plan", "ma_ist"],
  ["hab die stunden falsch eingetragen", "ma_zeit_falsch"], ["zeit von gestern löschen", "ma_nachricht"], ["kombi 3 hat öl verloren", "ma_panne"], ["bus muss zum tüv", "ma_panne"],
  ["scheibe vom auto kaputt", "ma_panne"], ["hatte einen kleinen unfall mit dem auto keiner verletzt", "ma_panne"], ["auto ist wieder ganz", "ma_nachricht"], ["bus steht am bahnhof musterstadt, schlüssel im handschuhfach", "ma_nachricht"],
  ["getankt 50 liter", "ma_beleg"], ["60 euro getankt ohne antrag", "ma_tank_notfall"], ["tankkarte geht nicht", "ma_nachricht"], ["brauche tankgeld bis 80 euro", "ma_tankgeld"],
  ["vorschuss bitte", "ma_vorschuss"], ["brauch kohle, 300", "ma_vorschuss"], ["jacke größe L brauch ich", "ma_anliegen"], ["regenhose", "ma_anliegen"],
  ["funkgerät akku leer", "ma_anliegen"], ["kein funk hier", "ma_problem"], ["warnsignal war zu spät", "ma_problem"], ["lade meinen führerschein hoch", "ma_selbst"],
  ["hab neuen führerschein", "ma_selbst"], ["meine adresse ist jetzt musterweg 3, 12345 musterstadt", "ma_daten"], ["neue email max@beispiel.de", "ma_anliegen"], ["heiße jetzt anders, hab geheiratet", "ma_anliegen"],
  ["hab ein kind bekommen", "ma_anliegen"], ["sag allen wir treffen uns um 6", "ma_team_schreiben"], ["sag der kolonne ich bring kaffee mit", "ma_team_schreiben"], ["schreib eva und udo dass ich komme", "ma_kollege"],
  ["antworte eva ja", "ma_kollege"], ["eva hat mich beleidigt", "ma_nachricht"], ["will mit dem teamleiter reden", "ma_nachricht"], ["will kündigen", "ma_anliegen"],
  ["nix mehr nachts klingeln", "ma_ruhe"], ["mach die glocke leer", "ma_gelesen"], ["unterschreiben", "ma_selbst"], ["die toilette fehlt", "ma_problem"],
  ["wasser ist alle", "ma_problem"], ["heute net komme, zahn gezogen", "ma_absage"], ["kann am samstag nicht wegen hochzeit", "ma_absage"], ["hab mich vertan, montag passt doch nicht", "ma_nachricht"],
  ["hab arzttermin am 5. januar um 10", "ma_nachricht"], ["muss zum amt am montag", "ma_nachricht"], ["opa gestorben, brauch 2 tage frei", "ma_anliegen"], ["will unbezahlten urlaub im februar", "ma_anliegen"],
  ["urlaub 1 woche ab 11. januar", "ma_urlaub"], ["schreib mir für gestern 9 stunden auf", "ma_ist"], ["gestern von 7 uhr 30 bis 16 uhr hanau", "ma_ist"], ["nachtzuschlag fehlt", "ma_anliegen"],
  ["bin seit 5 uhr hier", "ma_nachricht"], ["wir fangen später an, zug hat verspätung", "ma_spaeter"], ["niemand holt mich ab", "ma_fahrt_problem"], ["bus voll, kein platz für mich", "ma_fahrt_problem"],
  ["kann wer meine schicht am 29. nehmen", "ma_nachricht"], ["such tausch für den 29. dezember", "ma_nachricht"], ["brauch neue arbeitskleidung in XL", "ma_anliegen"], ["meine lampe leuchtet nicht mehr", "ma_anliegen"],
  ["knieschoner bitte", "ma_anliegen"], ["hab neues handy", "ma_daten"], ["app geht nicht", "ma_nachricht"], ["push kommt nicht an", "ma_nachricht"],
  ["kann mich nicht einloggen", "ma_nachricht"], ["passwort vergessen", "ma_selbst"], ["mein name ist falsch geschrieben", "ma_nachricht"], ["mein geburtstag ist falsch", "ma_nachricht"],
  ["steuerklasse geändert", "ma_anliegen"], ["brauch lohnabrechnung vom november", "ma_anliegen"], ["hab zu wenig geld bekommen", "ma_nachricht"], ["lohn nicht da", "ma_anliegen"],
  ["die miete für die unterkunft wurde doppelt abgezogen", "ma_nachricht"], ["nachbar in der wohnung ist laut", "ma_unterkunft"], ["schlüssel für die wohnung fehlt", "ma_unterkunft"], ["kein warmes wasser", "ma_unterkunft"],
  ["kein internet in der wohnung", "ma_unterkunft"], ["material reicht nicht", "ma_problem"], ["brauch 20 neue schilder", "ma_anliegen"], ["absperrband alle", "ma_problem"],
  ["gitter kaputt 3 stück", "ma_problem"], ["werkzeug geklaut", "ma_problem"], ["hund auf dem gleis", "ma_problem"], ["polizei ist da", "ma_nachricht"],
  ["zu glatt draußen", "ma_problem"], ["sag dem büro danke", "ma_nachricht"], ["sag büro ich ruf später an", "ma_nachricht"], ["frag das büro ob ich am freitag frei hab", "ma_frage"],
  ["frag eva wann sie losfährt", "ma_kollege"], ["schreib eva happy birthday", "ma_kollege"],
];
it("jeder Satz findet seine Karte", () => { expect(SAETZE.map(([s]) => [s, lauf(s, w).ziel]).filter((x, i) => x[1] !== (SAETZE[i][1] === "112" ? "unterwegs" : `g:${SAETZE[i][1]}`)   /* 112 zuerst, dann der Knopf « Unfall melden » (notfall1225.js) */)).toEqual([]); }, 60000);
it("die letzte Zahl gilt, der letzte Tag gilt", () => { expect(gesprochenGerade("vorschuss 200 ne 250 euro")).toBe("vorschuss 250 euro"); expect(gesprochenGerade("heute 7 bis 15, ne, 16 uhr")).toBe("heute 7 bis 16 uhr"); expect(gesprochenGerade("frei am montag, nein dienstag")).toBe("frei am dienstag"); expect(gesprochenGerade("brauch ne neue karte")).toBe("ich brauche eine neue karte"); });
it("das Diktat nach dem Doppelpunkt bleibt, wie es ist", () => expect(gesprochenGerade("Schreib Eva: is heut net da")).toBe("Schreib Eva: is heut net da"));
it("eine Stunde länger, zwei Überstunden", () => { expect(laengerMinuten("eine stunde länger")).toBe(60); expect(laengerMinuten("zwei überstunden gemacht")).toBe(120); expect(laengerMinuten("20 minuten länger")).toBe(20); expect(laengerMinuten("8 stunden gearbeitet")).toBeNull(); });
it("ein verletzter Kollege ist nie mein eigener Unfall ; eine Warnung, die fehlt, ist keine Verspätung", () => { expect(kurzdeutsch("udo ist gestürzt")).toMatch(/^Problem auf der Baustelle/u); expect(kurzdeutsch("ich bin gestürzt")).toBeNull(); expect(kurzdeutsch("warnsignal war zu spät")).toMatch(/^Problem auf der Baustelle/u); });
it("das Netz : eine Aussage geht an die Disposition, eine Frage, ein Gruß nie", () => { expect(alsMeldung("die sache mit dem ding ist komisch")).toMatch(/^Schreib der Disposition: /u); for (const s of ["wo ist der bus", "danke dir", "hallo wily", "ok", "ich brauch nix", "wann ist feierabend", "zeig mir den plan", "ich will wissen wann ich frei habe"]) expect(alsMeldung(s), s).toBeNull(); });
it("die Kontonummer kommt nie in einen Antrag", () => expect(kurzdeutsch("ich habe eine neue iban DE00 1234")).not.toMatch(/1234/u));
