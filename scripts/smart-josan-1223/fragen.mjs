// C4-ABNAHME-2 · DIE LISTE DER FRAGEN AN JOSAN (Auftrag 2 des Chefs, 23.12.2026): dieselbe Frage, dieselbe Zahl, auf dem Schirm, in Josans Antwort und in der Stadt.
// wort: worum es geht · josan: Muster der Zahl in der Antwort · thema: ohne dieses Wort ist die Antwort am Thema vorbei · schirm: [Adresse, Muster] · stadt: Muster oder Funktion über den Häusern
// wahr: was woche.mjs wirklich hingelegt hat (bank.erwartet), unabhängig von App und Stadt ; fehlt es, zählt nur « gleich oder nicht ».
const tag = (n) => { const d = new Date(new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const raum = (h, r) => (X) => { const q = X.haus[h] && X.haus[h].r.find((x) => x[0] === r); return q ? q[1] : null; };
const satz = (h, re) => (X) => { const m = X.haus[h] && re.exec(X.haus[h].a); return m ? +m[1] : null; };
const heuteWort = new RegExp(tag(0).split("-").reverse().slice(0, 2).join("\\.") + "\\. \\| \\d+ \\| Personen abwesend");   // die Zahl von HEUTE auf eine Frage nach der nächsten Woche
export const FRAGEN = [
  // Planung
  { id: "plan-heute", frage: "Wer arbeitet heute?", wort: "heute eingeplant", thema: /eingeplant/, josan: /(\d+) Personen eingeplant/, wahr: (E) => E.schichtenJeTag[tag(0)] || 0 },
  { id: "plan-heute-zahl", frage: "Wie viele Personen arbeiten heute?", wort: "heute eingeplant", thema: /eingeplant|arbeiten/, josan: /(\d+) Personen (?:sind |arbeiten |eingeplant)/, wahr: (E) => E.schichtenJeTag[tag(0)] || 0 },
  { id: "plan-abwesend", frage: "Wer ist heute abwesend?", wort: "heute abwesend (hingelegt: 3 genehmigt, 1 beantragt)", thema: /abwesen/i, josan: /ABWESENDE \| (\d+)|(\d+) \| Personen (?:sind (?:diese Woche |heute |im ganzen Betrieb )?)?abwesend/i, stadt: raum("mitarbeiter", "Abwesend") },
  { id: "plan-abwesend-kommt", frage: "Wer ist in der nächsten Woche abwesend?", wort: "nächste Woche abwesend (hingelegt: 1 beantragt, 0 genehmigt)", thema: /nächste Woche|KW \d/i, nicht: heuteWort },
  { id: "plan-offen", frage: "Welche Posten sind diese Woche offen?", wort: "offene Posten", thema: /offen|ohne Person|besetzt/i, josan: /^(\d+) \| (?:Schicht|Posten)|(\d+) (?:\| )?(?:offene[rn]? )?Posten|Posten ohne Person: (\d+)/, schirm: ["plan", /(\d+) Posten offen/], wahr: (E) => E.offenerBedarf },
  { id: "plan-unvollst", frage: "Welche Schichten sind unvollständig?", wort: "unvollständige Schichten", thema: /unvollständig/i, josan: /(\d+) (?:\| )?Schichten|(keine) Schicht/, schirm: ["plan", /(\d+) Schichten unvollständig/] },
  { id: "plan-unbest", frage: "Wer hat seine Schicht noch nicht bestätigt?", wort: "nicht bestätigte Schichten", thema: /bestätigt/, josan: /(\d+) Schicht/, schirm: ["unbest", /(\d+) offen/], stadt: raum("einsatzleitung", "Bestätigung") },
  { id: "plan-std", frage: "Wie viele Stunden sind diese Woche geplant?", wort: "geplante Stunden der Woche", thema: /Std/, josan: /([\d.,]+) Std/, stadt: (X) => X.wo.stunden, wahr: (E) => E.wochen.jetzt.geplant },
  { id: "plan-gefahr", frage: "Wie viele Stunden sind diese Woche in Gefahr?", wort: "gefährdete Stunden", thema: /gef[aä]hr/i, josan: /([\d.,]+) Std/, stadt: (X) => X.gefahr },
  { id: "plan-ruhe", frage: "Wer hat in dieser Woche zu wenig Ruhezeit?", wort: "Ruhezeit", thema: /Ruhe/i },
  { id: "plan-naechte", frage: "Wie viele Nächte hat Arvid Brachfeld in diesem Monat?", wort: "Nächte einer Person", thema: /Nächte|Nacht/, nicht: /Handbuch/ },
  { id: "plan-aend", frage: "Was hat sich seit gestern im Plan geändert?", wort: "Änderungen seit gestern", thema: /geändert|Änderung/i },
  { id: "plan-bst", frage: "Wie viele Baustellen haben wir diese Woche?", wort: "Baustellen der Woche", thema: /Baustellen/, josan: /(\d+) (?:\| )?Baustellen/, stadt: (X) => X.baustellen, wahr: (E) => E.baustellen.length, nicht: /Handbuch/ },
  { id: "pers-zahl", frage: "Wie viele Mitarbeiter haben wir?", wort: "Mitarbeiter", thema: /Mitarbeiter/, josan: /(\d+) (?:\| )?(?:aktive )?Mitarbeiter/, wahr: (E) => E.mitarbeiter, nicht: /Handbuch/ },
  // Personen & Verwaltung
  { id: "pers-nachweis", frage: "Welche Nachweise sind abgelaufen?", wort: "abgelaufene Nachweise", thema: /abgelaufen/, josan: /(\d+) abgelaufen|(\d+) \| Unterlagen? (?:sind|ist) abgelaufen/, schirm: ["dokumente", (t) => (t.match(/\| abgelaufen · \d+ Tage?/g) || []).length], wahr: (E) => E.nachweise.abgelaufen },
  { id: "pers-antrag", frage: "Welche Anträge sind offen?", wort: "offene Anträge", thema: /Antr/, josan: /(\d+) (?:\| )?Anträge/, stadt: satz("antraege", /(\d+) Sachen? warte/) },
  { id: "pers-urlaub", frage: "Wer hat noch Resturlaub?", wort: "Resturlaub", thema: /Resturlaub|Urlaubstage/i },
  { id: "pers-planbar", frage: "Wer ist nicht planbar und warum?", wort: "nicht planbar", thema: /planbar|nicht gedeckt/i },
  // LN
  { id: "ln-fehlt", frage: "Welche LN fehlen für diese Woche?", wort: "fehlende LN", thema: /Leistungsnachweis|LN/, josan: (t) => { const z = /„Fehlend“ im LN-Management zählt Baustellen[^:]*: (\d+)/.exec(t), b = /betrifft das (\d+) Baustellen|Auf (\d+) Baustellen fehl/.exec(t), k = /(\d+) \| (?:fehlen|Leistungsnachweise? fehlen|Leistungsnachweis fehlt)/.exec(t); return z ? +z[1] : b ? +(b[1] || b[2]) : k ? +k[1] : null; } /* Josan zählt Tage und nennt den Zähler des Schirms (Baustellen) dazu */, schirm: ["ln", /Fehlend \| Baustellen, für die noch ein Leistungsnachweis fehlt\. \| (\d+)/] },
  { id: "ln-abgelehnt", frage: "Welche LN sind abgelehnt?", wort: "abgelehnte LN, mit Namen", thema: /LN abgelehnt|abgelehnt:|Leistungsnachweise? (?:ist|sind) abgelehnt/i, josan: /(\d+) (?:\| abgelehnt|Leistungsnachweise? (?:ist|sind) abgelehnt)/ },
  { id: "ln-scan", frage: "Welche Scans sind nicht zugeordnet?", wort: "Scans ohne Zuordnung", thema: /Scan/i },
  // Fuhrpark
  { id: "fz-frei", frage: "Welche Fahrzeuge sind heute frei?", wort: "freie Fahrzeuge (verfügbar, niemandem zugeordnet)", thema: /frei|niemand/i, josan: /(\d+) \| frei|(\d+) (?:\| )?(?:Fahrzeuge? (?:ist|sind) )?frei/, stadt: raum("fuhrpark", "Bereit zur Übergabe"), wahr: (E) => E.fahrzeuge.gesamt - E.fahrzeuge.werkstatt - E.fahrzeuge.zugeordnet },
  { id: "fz-tuev", frage: "Welcher TÜV läuft ab?", wort: "TÜV fällig oder abgelaufen", thema: /TÜV/, josan: (t) => { const m = /Bei (\d+) Fahrzeug\S* läuft der TÜV.*?bei (\d+) ist er schon/.exec(t), k = /(\d+) Fahrzeuge? h/.exec(t); return m ? +m[1] + +m[2] : k ? +k[1] : null; }, schirm: ["fzliste", /TÜV fällig: \| (\d+)/], wahr: (E) => E.fahrzeuge.tuevAbgelaufen + E.fahrzeuge.tuevIn7Tagen },
  { id: "fz-schein", frage: "Wessen Führerschein läuft ab?", wort: "Führerschein läuft ab", thema: /Führerschein/, josan: /(\d+) (?:\| laufen|Führerscheine? l(?:ä|au)uf(?:t|en))/, schirm: ["fzfuehrerschein", /(\d+) läuft bald ab/], widersinn: /abgelaufen seit (\d\d)\.(\d\d)\.(\d{4})/ },
  { id: "fz-protokoll", frage: "Welche Übergabe-Protokolle fehlen?", wort: "fehlende Protokolle", thema: /Protokoll/i },
  // Kraftstoff
  { id: "kr-anfrage", frage: "Welche Tankanfragen sind offen?", wort: "offene Tankanfragen", thema: /Kraftstoff|Tank/, josan: /(\d+) (?:\| )?(?:Kraftstoff-Anfragen|Tankanfragen)/, schirm: ["fuel", /Freigabe \((\d+) offen\)/], stadt: raum("kraftstoff", "Angefragt"), wahr: (E) => E.kraftstoff.anfragenOffen },
  { id: "kr-beleg", frage: "Welche Tankbelege fehlen?", wort: "fehlende Tankbelege", thema: /beleg/i, josan: /(\d+) (?:\| )?(?:Tankb|B)elege?/, schirm: ["fuel", /(\d+) Tankbelege FEHLEN/], stadt: raum("kraftstoff", "Tankbeleg fehlt"), wahr: (E) => E.kraftstoff.belegeFehlen },
  // Unterkunft, Fahrt, Material
  { id: "uk-frei", frage: "Wie viele Betten sind frei?", wort: "freie Betten", thema: /Bett/, josan: /(\d+) \| (?:Betten sind |Bett ist )?frei/, wahr: (E) => E.betten.plaetze - E.betten.belegt },
  { id: "uk-belegt", frage: "Wie viele Betten sind belegt?", wort: "belegte Betten", thema: /Bett/, josan: /(\d+) (?:\| Betten sind )?belegt/, stadt: satz("unterkunft", /(\d+) Personen sind heute untergebracht/), wahr: (E) => E.betten.belegt },
  { id: "uk-braucht", frage: "Wer braucht ein Bett?", wort: "Bett zu klären", thema: /Bett|Unterkunft/, josan: /(\d+) (?:\| )?Person|ist (keine) Entscheidung zu einem Bett/, stadt: satz("unterkunft", /Bei (\d+) Person/) },
  { id: "fg-ohne", frage: "Welche Schichten haben noch keine Fahrt?", wort: "Schichten ohne Fahrt", thema: /ohne Fahrt|keine Fahrt|Fahrgemeinschaft/i, josan: /(\d+) (?:\| )?(?:kommende )?Schichten/, stadt: satz("fahrgemeinschaft", /(\d+) Schichten haben noch keine Fahrt/) },
  { id: "mat-min", frage: "Welche Artikel liegen unter dem Mindestbestand?", wort: "Artikel unter Mindestbestand", thema: /Mindest/i, josan: /(\d+) (?:\| )?Artikel/, schirm: ["material", /(\d+) Artikel liegen unter dem Mindestbestand/], stadt: raum("material", "Nachbestellen") },
  { id: "mat-zurueck", frage: "Was ist überfällig zurück?", wort: "überfällige Rückgaben", thema: /Rückgabe/, josan: /(\d+) \| Rückgaben? (?:ist |sind )?überfällig/, stadt: raum("material", "Rückgabe prüfen") },
  // Qualität, Aufgaben, Projekte
  { id: "qm-offen", frage: "Welche Abweichungen sind offen?", wort: "offene Abweichungen", thema: /Abweichung/, josan: /(\d+|Eine|keine) (?:\| )?Abweichung/, schirm: ["abweichungen", /Offen \| (\d+)/], stadt: raum("qm", "Annahme"), wahr: () => 1 },
  { id: "qm-massnahme", frage: "Welche Maßnahmen sind überfällig?", wort: "überfällige Maßnahmen", thema: /Maßnahme/i },
  { id: "auf-offen", frage: "Wie viele Aufgaben sind offen?", wort: "offene Aufgaben", thema: /Aufgabe/, josan: /(\d+) \| offen/, schirm: ["todosall", /(\d+) offen · \d+ überfällig/] },
  { id: "auf-ueber", frage: "Welche Aufgaben sind überfällig?", wort: "überfällige Aufgaben", thema: /Aufgabe/, josan: /(\d+) (?:\| Aufgaben? (?:ist |sind )?)?überfällig/, schirm: ["todosall", /\d+ offen · (\d+) überfällig/] },
  { id: "auf-meins", frage: "Was ist heute meins?", wort: "was bei dir liegt", thema: /dir|deine|meine/i, josan: /(\d+) \| offen|(\d+) (?:\| )?(?:Punkte|Schritte|Aufgaben|Sachen?)/, schirm: ["mein_zwilling", /(\d+) eigene Schritte heute offen/] },
  { id: "ent-gf", frage: "Welche Entscheidungen warten auf die Geschäftsführung?", wort: "Entscheidungen für die Geschäftsführung", thema: /Entscheidung/, josan: /(\d+) (?:\| offene Punkte|Entscheidungen? warte)/, stadt: raum("chefin", "Chefbüro") },
  { id: "pj-zahl", frage: "Welche Projekte laufen gerade?", wort: "laufende Projekte", thema: /Projekt/, josan: /(\d+) (?:\| )?(?:aktive |laufende )?Projekte/, stadt: satz("projekte", /(\d+) Projekte laufen/), wahr: (E) => E.projekte },
  // Schritt C: eine einzige Kopf ; planspiel: die Antwort muss DIESEN Fall in der Stadt öffnen können
  { id: "z-brennt", frage: "Was brennt heute?", wort: "was heute brennt", thema: /Schicht|Baustelle|Aufgabe|Frist/, josan: /(\d+) \| Fälle sind blockiert/, planspiel: true },
  { id: "z-ersatz", frage: "Wer kann am ${heute} die 325 BÜP in Testdorf BÜ übernehmen?", wort: "Ersatz für einen Posten", thema: /Testdorf|BÜP|übernehmen/, planspiel: true },
  { id: "z-wenn", frage: "Was passiert, wenn Joris Fernbach heute ausfällt?", wort: "Ausfall einer Person", thema: /Ausfall|zu besetzen|reißt das/, josan: /([\d,]+) Std\./, planspiel: true },
  { id: "z-verhindert", frage: "Was hat Josan diese Woche verhindert?", wort: "geschlossener Kreis", thema: /verhindert|vermieden/i },
];
export const fuellen = (t) => t.replace("${heute}", tag(0).split("-").reverse().join("."));
