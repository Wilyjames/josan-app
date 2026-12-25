// MA-2 (24.12.2026) · vingt conversations de cinq phrases. Aujourd'hui : mercredi 16.12.2026, KW 51. Monde inventé (welt.js + « Tunnel Probe » le vendredi) :
//  Bahnhof Muster : Max lundi à jeudi, personne vendredi · Gleis Beispiel : Ben lundi à vendredi, Max aussi jeudi · Tunnel Probe : Anna vendredi · KW 52 : Anna lundi et mardi à Bahnhof Muster.
//  Une phrase = [dite, ce que la réponse doit dire, ce qu'elle ne doit pas dire] ; { zeigen } : la personne change d'endroit dans l'app, la conversation continue.
const MAX = { drole: null, konto: "k-max", person: { name: "Max Muster", maId: "m1" } };
const PLAN = { zeigen: { ort: "plan" } }, ZWILLING = (frage) => ({ zeigen: { ort: "zwilling", frage } });
export const GESPRAECHE = [
  ["Tag, Thema, andere Baustelle", {}, [
    ["Wer arbeitet am Donnerstag bei Bahnhof Muster?", /17\.12\.2026 auf Bahnhof Muster.*Max Muster/],
    ["und am Montag?", /21\.12\.2026 auf Bahnhof Muster.*Anna Musterfrau/, /Max Muster/],
    ["und wer fehlt?", /Montag, 21\.12\.2026.*Beispiel Ben/],
    ["Wer arbeitet am Donnerstag bei Bahnhof Muster?", /17\.12\.2026 auf Bahnhof Muster/],
    ["und bei der anderen Baustelle?", /17\.12\.2026 auf Gleis Beispiel.*Beispiel Ben.*Max Muster/]]],
  ["Berichtigen: der Tag", {}, [
    ["Wer arbeitet am Donnerstag bei Gleis Beispiel?", /17\.12\.2026 auf Gleis Beispiel/],
    ["nein, ich meinte Freitag", /18\.12\.2026 auf Gleis Beispiel.*Beispiel Ben/, /Max Muster/],
    ["nein, am Mittwoch", /16\.12\.2026 auf Gleis Beispiel/],
    ["nicht Mittwoch, sondern Donnerstag", /17\.12\.2026 auf Gleis Beispiel.*Max Muster/],
    ["zeig mir das", /Ich öffne dir die Seite dazu/]]],
  ["Berichtigen: Baustelle und Person", {}, [
    ["Wer arbeitet am Freitag bei Bahnhof Muster?", /18\.12\.2026 auf Bahnhof Muster/],
    ["nein, ich meinte Tunnel Probe", /18\.12\.2026 auf Tunnel Probe.*Anna Musterfrau/],
    ["Wo schläft Beispiel Ben?", /Beispiel Ben/, /Tunnel Probe/],
    ["ich meinte Max Muster", /Max Muster wohnt.*Haus Muster/],
    ["warum?", /Unterkünfte.*Geschaut habe ich nach: Max Muster/]]],
  ["Eine Person, mehrere Themen", {}, [
    ["Wo schläft Max Muster?", /Max Muster wohnt.*Haus Muster/],
    ["wie viele Tage Urlaub hat er noch?", /Max Muster hat noch 4 Tage Urlaub/],
    ["und wo arbeitet er morgen?", /Max Muster.*17\.12\.2026/],
    ["und am Freitag?", /Max Muster.*18\.12\.2026|18\.12\.2026.*Max Muster/],
    ["und Beispiel Ben?", /Beispiel Ben.*Gleis Beispiel/, /Max Muster/]]],
  ["Schicken: eine Person", {}, [
    ["Wer arbeitet am Donnerstag bei Bahnhof Muster?", /Max Muster/],
    ["schick ihm das", /wartet auf dein Ja.*An Max Muster Text Donnerstag, 17\.12\.2026 auf Bahnhof Muster/i],
    ["und am Montag?", /21\.12\.2026 auf Bahnhof Muster.*Anna Musterfrau/],
    ["schick ihr das", /wartet auf dein Ja.*An Anna Musterfrau Text Montag, 21\.12\.2026/i],
    ["warum?", /Wochenplan.*Montag, 21\.12\.2026/]]],
  ["Schicken: mehrere", {}, [
    ["Wer arbeitet am Donnerstag bei Gleis Beispiel?", /2 Personen/],
    ["schick ihm das", /mehrere Personen.*An wen/],
    ["schick das Beispiel Ben", /wartet auf dein Ja.*An Beispiel Ben Text Donnerstag/i],
    ["schick ihnen das", /wartet auf dein Ja.*An \(2\).*Beispiel Ben, Max Muster/i],
    ["und am Freitag?", /18\.12\.2026 auf Gleis Beispiel/]]],
  ["Zwei andere Baustellen: gefragt, nicht geraten", {}, [
    ["Wer arbeitet am Freitag bei Bahnhof Muster?", /Niemand ist eingeplant|Es gibt keine Schichten/],
    ["und bei der anderen Baustelle?", /noch 2 andere Baustellen.*Gleis Beispiel Tunnel Probe/],
    ["Tunnel Probe", /18\.12\.2026 auf Tunnel Probe.*Anna Musterfrau/],
    ["und wer fehlt?", /18\.12\.2026/],
    ["und morgen?", /17\.12\.2026/, /18\.12\.2026/]]],
  ["Ein neues Thema löscht das alte", {}, [
    ["Wer arbeitet am Donnerstag bei Gleis Beispiel?", /Gleis Beispiel/],
    ["Wer fehlt heute?", /16\.12\.2026.*Anna Musterfrau/, /Gleis Beispiel/],
    ["und am Montag?", /21\.12\.2026.*Beispiel Ben/, /Gleis Beispiel/],
    ["Wo schläft Max Muster?", /Max Muster wohnt/, /Gleis Beispiel/],
    ["und Beispiel Ben?", /Beispiel Ben/, /21\.12\.2026: /]]],
  ["Die Woche davor bestimmt den Tag", {}, [
    ["Wer arbeitet am 21.12. bei Bahnhof Muster?", /21\.12\.2026 auf Bahnhof Muster/],
    ["und am Dienstag?", /22\.12\.2026 auf Bahnhof Muster.*Anna Musterfrau/],
    ["und am Mittwoch?", /23\.12\.2026 auf Bahnhof Muster/],
    ["Wer arbeitet in KW 52?", /KW 52/],
    ["und am Montag?", /Montag, 21\.(?: Dezember|12\.2026)/]]],
  ["Vom Büro ins Wochenplan-Feld", {}, [
    ["Wer arbeitet am Donnerstag bei Bahnhof Muster?", /17\.12\.2026 auf Bahnhof Muster/], PLAN,
    ["und am Montag?", /21\.12\.2026 auf Bahnhof Muster.*Anna Musterfrau/],
    ["und wer fehlt?", /21\.12\.2026.*Beispiel Ben/],
    ["warum?", /Abwesenheiten.*21\.12\.2026/],
    ["und am Donnerstag?", /24\.12\.2026/]]],
  ["Aus dem Zwilling weiter im selben Faden", {}, [
    ["Wer arbeitet am Donnerstag bei Bahnhof Muster?", /17\.12\.2026 auf Bahnhof Muster/], ZWILLING("und bei der anderen Baustelle?"),
    ["", /17\.12\.2026 auf Gleis Beispiel/],
    ["und am Freitag?", /18\.12\.2026 auf Gleis Beispiel.*Beispiel Ben/], ZWILLING("schick ihm das"),
    ["", /An Beispiel Ben Text Freitag, 18\.12\.2026/],
    ["warum?", /Wochenplan.*Gleis Beispiel; Freitag, 18\.12\.2026/]]],
  ["Unterwegs: jemand ist krank", {}, [
    ["Beispiel Ben ist heute krank", /Beispiel Ben ist heute noch nicht als abwesend eingetragen/],
    ["und am Donnerstag?", /Beispiel Ben ist morgen noch nicht/],
    ["wer kann für ihn einspringen?", /Beispiel Ben/],
    ["und am Freitag?", /Für Beispiel Ben am Freitag, 18\.12\.2026/],
    ["schick ihm das", /Nachricht senden.*An Beispiel Ben Text Für Beispiel Ben am Freitag/]]],
  ["Am Telefon: meine Schichten", MAX, [
    ["Wann arbeite ich morgen?", /Morgen hast du 2 Schichten/],
    ["und am Freitag?", /18\.12\.2026 hast du keine Schicht/],
    ["nein, ich meinte Donnerstag", /2 Schichten/],
    ["warum?", /Mein Wochenplan/],
    ["wo schlafe ich?", /wohnst du in Haus Beispiel/]]],
  ["Am Telefon: Unterkunft, dann ein anderer Tag", MAX, [
    ["wo schlafe ich heute?", /Heute wohnst du in Haus Beispiel/],
    ["und am Freitag?", /18\.12\.2026 wohnst du in Haus Beispiel/],
    ["warum?", /Meine Unterkunft/],
    ["Wann arbeite ich morgen?", /2 Schichten/],
    ["und am Freitag?", /keine Schicht/, /Haus Beispiel/]]],
  ["Fehlt mir ein Name, frage ich", {}, [
    ["Wer arbeitet am Donnerstag bei Gleis Beispiel?", /2 Personen/],
    ["wie viele Tage Urlaub hat er noch?", /mehrere Personen.*Wen meinst du.*Max Muster.*Beispiel Ben/],
    ["Max", /Max Muster hat noch 4 Tage Urlaub/],
    ["Wer arbeitet am Freitag bei Gleis Beispiel?", /1 Person/],
    ["wo schläft er?", /Beispiel Ben/]]],
  ["Dort und an dem Tag", {}, [
    ["Wer arbeitet am Montag bei Bahnhof Muster?", /21\.12\.2026/],
    ["wer fehlt an dem Tag?", /21\.12\.2026.*Beispiel Ben/],
    ["Wer arbeitet am Freitag bei Tunnel Probe?", /Anna Musterfrau/],
    ["wer arbeitet dort am Donnerstag?", /17\.12\.2026 auf Tunnel Probe/],
    ["schick das Anna Musterfrau", /An Anna Musterfrau Text Donnerstag, 17\.12\.2026 auf Tunnel Probe/]]],
  ["Nicht verstanden: der Faden bleibt", {}, [
    ["Wer arbeitet am Donnerstag bei Gleis Beispiel?", /Gleis Beispiel/],
    ["blub blab", /kenne ich nicht|in der App nichts gefunden|nicht verstanden/],
    ["und am Freitag?", /18\.12\.2026 auf Gleis Beispiel/],
    ["Schick Max Muster eine Nachricht: Bitte ruf im Büro an.", /An Max Muster Text Bitte ruf im Büro an/],
    ["und am Donnerstag?", /17\.12\.2026 auf Gleis Beispiel/]]],
  ["Gesprochen, mit Füllwörtern", {}, [
    ["wer arbeitet am donnerstag bei gleis beispiel", /17\.12\.2026 auf Gleis Beispiel/],
    ["ok und wie sieht es am freitag aus", /18\.12\.2026 auf Gleis Beispiel/],
    ["und was ist mit bahnhof muster", /18\.12\.2026 auf Bahnhof Muster/],
    ["wieso denn", /Wochenplan.*Bahnhof Muster; Freitag, 18\.12\.2026/],
    ["zeig mir das mal", /Ich öffne dir die Seite dazu/]]],
  ["Ohne Recht: warum?", { drole: "fuhrpark", konto: "k-fuhrpark" }, [
    ["Wer verdient am meisten?", /gehört nicht zu deinem Bereich|Bereich|kein Recht/],
    ["warum?", /Profil/],
    ["zeig mir das", /keine eigene Seite/],
    ["Welche Fahrzeuge sind in der Werkstatt?", /Werkstatt|Fahrzeug/],
    ["warum?", /Fuhrpark|Fahrzeug/]]],
  ["Zwei Konten auf einem Gerät: jedes hat seinen Faden", {}, [
    ["Wer arbeitet am Donnerstag bei Gleis Beispiel?", /Gleis Beispiel/], { zeigen: { konto: "k-anderes" } },
    ["warum?", /Davor hast du mich noch nichts gefragt/, /Gleis Beispiel/],
    ["Wer arbeitet am Freitag bei Tunnel Probe?", /Tunnel Probe/], { zeigen: {} },
    ["und am Freitag?", /18\.12\.2026 auf Gleis Beispiel/, /Tunnel Probe/],
    ["schick ihm das", /An Beispiel Ben Text Freitag/]]],
];
