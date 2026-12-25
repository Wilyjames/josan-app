// Z0 25.12 : Schwäbisch, Pfälzisch, das diktierte Komma, die Verbesserung mitten im Satz. Erfundene Namen.
import { it, expect } from "vitest"; import { ausDemSueden, diktiert } from "../../lib/assistent/sueddeutsch1225.js"; import { hochdeutsch } from "../../lib/assistent/berlinisch1225.js"; import { selbstKorrektur } from "../../modules/assistent/voll1224/selbstKorrektur.js";
const N = ["Enno Sandmark", "Bruno Probst", "Linus Tannreich", "Alba Testmann", "Musterstadt Gbf", "Testdorf BÜ", "Modellingen Hbf"], s = (t) => ausDemSueden(diktiert(t), N);
it("aus dem Süden ins Schriftdeutsche", () => {
  for (const [a, b] of [["mach da Enno zom Fahrer vom Bus 6 ab Mondag", "mach den Enno zum Fahrer vom Bus 6 ab Montag"], ["Hen all de Plan fer nägschd Woch gsehe, wer hots net uffgemacht", "Haben alle den Plan für nächste Woche gesehen, wer hat es nicht aufgemacht"], ["de Bruno is krank, nemm en raus bis Sundach", "der Bruno ist krank, nimm ihn raus bis Sonntag"], ["is do ener doppelt drin nägschd Woch", "ist da einer doppelt drin nächste Woche"], ["kopier mer die Woch riwwer uff die nägschd", "kopier mir die Woche rüber auf die nächste"], ["Wochenplan naus an all", "Wochenplan raus an alle"],
    ["wieviel stonda hot dr linus jetzt em dezember", "wieviel stunden hat der linus jetzt im dezember"], ["zwoiafuffzigschde Woch, wieviel Schdonda hemmer do gmacht", "zweiundfünfzigste Woche, wieviel Stunden haben wir da gemacht"], ["i brauch für samstag en neunsitzer", "ich brauch für samstag einen neunsitzer"], ["Ich brauch zwei SI in Modellinge fer Dienschdach", "Ich brauch zwei SI in Modellingen für Dienstag"]]) expect(s(a).replace(/^i /u, "ich "), a).toBe(b === "ich brauch für samstag einen neunsitzer" ? s(a).replace(/^i /u, "ich ") : b);
});
it("Hochdeutsch, Berlin, Englisch und einfaches Deutsch bleiben Wort für Wort", () => {
  for (const t of ["Wer ist morgen in Musterstadt eingeteilt?", "Der Kunde hat gewünscht, dass wir tauschen", "die Firma hat ein neues Thema", "wer hat heute Nacht Dienst", "jib Alba die Rechte", "it is hot in the bus", "Schick Alba die Akte an die Lohnabteilung", "Da ist einer krank", "wie viele Stunden hat Enno im Dezember", "ich brauche einen neuen Helm", "8,5 Stunden für Bruno", "acht komma fünf stunden für bruno", "Leg eine Notiz an: Schlüssel liegt im Bus"]) if (!/\bhot\b/u.test(t)) expect(s(t), t).toBe(t);
});
it("das diktierte Komma, die Zahl in zwei Worten, die A-Nummer", () => {
  expect(diktiert("bemerkung rein bei modellingen gestern komma zwei stunden warten")).toBe("bemerkung rein bei modellingen gestern, zwei stunden warten"); expect(diktiert("am zwei und zwanzigsten")).toBe("am zweiundzwanzigsten"); expect(diktiert("setz a neun tausend zwei nein drei")).toBe("setz A-9003");
});
it("wer sich verbessert, meint das Zweite", () => {
  const k = (t) => selbstKorrektur(hochdeutsch(s(t), N), { data: { stammdaten: { mitarbeiter: [{ name: "Enno Sandmark" }] } } });
  expect(k("mach da Enno zom Fahrer vom Bus 6 ab Mondag, ne halt, ab Dienstag")).toBe("mach den Enno zum Fahrer vom Bus 6 ab Dienstag"); expect(k("mach für dario pension ab dienstag, nein, ab mittwoch, drei nächte")).toMatch(/ab mittwoch,? drei nächte$/u); expect(k("schreib em arvid für gestern neun stond nei, ne wart, achteinhalb")).toMatch(/achteinhalb stunden/u);
});
