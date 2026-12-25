// WILY · WAS SONST IN DER FALSCHEN KARTE LANDET (Z1, 25.12.2026 ; Prüfung von Z0, Durchgang 1 und 2) : Fuhrpark, Kraftstoff, Material. Vor den anderen Lesern, jede Regel eng. Fehlt eine Angabe, fragt Wily. PUR.
const fehlt = (kopf, frage, weiter) => ({ kopf, frage, weiter, fest: true });
const zahl = (s) => String(s || "").replace(/\.(?=\d{1,2}$)/u, ",");
export const FUHR_ZUERST = [
  // « wird verkauft, nimm den zum Jahresende raus » : das Löschen gilt sofort, der Tag ginge verloren
  (d) => { if (!d.auto || !/verkauf|ausgemustert|abgemeldet|stillgelegt|verschrott/u.test(d.t) || !/(?:^|\s)(?:raus|weg|lösch|entfern|abmeld)/u.test(d.t)) return null; const e = /jahresende|ende\s+(?:des\s+)?jahr/u.test(d.t) ? { de: `31.12.${d.heute.slice(0, 4)}`, iso: `${d.heute.slice(0, 4)}-12-31` } : d.tag; if (!e || e.iso <= d.heute) return null;
    return { kopf: "Fahrzeug löschen", frage: `Das Löschen gilt sofort, nicht erst am ${e.de}. Was soll ich tun?`, fest: true, chips: [{ text: `Am ${e.de} daran erinnern`, frage: `Erinnere mich am ${e.de}: ${d.auto} aus dem Fuhrpark nehmen` }, { text: "Jetzt löschen", frage: `Fahrzeug löschen ${d.auto}: Verkauft` }] }; },
  // Führerschein : alle Fahrer
  (d) => (!d.p && /alle[nr]?\s+(?:unsere[nr]?\s+)?fahrer/u.test(d.t) && /führerschein/u.test(d.t) && /zeig|kontroll|vorleg|vorzeig|mitbring/u.test(d.t) && /(?:^|\s)(?:erinner|schreib|sag|schick|fordere?|bitte)/u.test(d.t) ? `Schreib allen Fahrern: Bitte zeigt euren Führerschein noch einmal vor${/halbjahr/u.test(d.t) ? ", die Halbjahreskontrolle steht an" : ""}.` : null),
];
export const KRAFT_ZUERST = [
  // die Literzahl auf dem Beleg stimmt nicht : die App ändert sie nicht, der Weg geht über Ablehnen und neu Einreichen
  (d) => { if (!/liter/u.test(d.t) || !/beleg|bon(?!\p{L})|quittung|zettel|tankung/u.test(d.t) || !/stimm\p{L}*\s.*nicht|falsch|verkehrt|nicht\s+richtig/u.test(d.t) || /(?:^|\s)(?:lehn|ablehn)/u.test(d.t)) return null; const f = d.autos[0] && d.autos[0].f, p = d.p || (f ? d.halter(f) : ""), tag = d.tag ? ` vom ${d.tag.de}` : ""; if (!p) return fehlt("Tankbeleg", "Von wem ist der Beleg? Schreib den Namen.", "Die Literzahl ist falsch auf dem Beleg von ");
    return { kopf: "Tankbeleg", frage: `Die Liter auf einem eingereichten Beleg ändert die App nicht. ${p} reicht ihn richtig neu ein. Was soll ich tun?`, fest: true, chips: [{ text: "Beleg ablehnen", frage: `Lehn den Beleg von ${p}${tag} ab, Literzahl falsch` }, { text: "Neuen Beleg anfordern", frage: `Fordere den Tankbeleg von ${p}${tag} an` }] }; },
  // getankt, aber welches Fahrzeug
  (d) => { const l = /(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:l|liter)(?!\p{L})/u.exec(d.t); if (!l || d.auto || d.p || !/diesel|benzin|super|adblue|getankt|tank/u.test(d.t) || !/(?:^|\s)(?:trag|buch|erfass|notier|schreib|eintragen)/u.test(d.t) || /beleg|auf\s+(?:100|hundert)|verbrauch/u.test(d.t) || !d.alle.length) return null; const am = d.tag ? `, am ${d.tag.de}` : "";
    return { kopf: "Getankt", frage: `Welches Fahrzeug hat ${zahl(l[1])} Liter getankt?`, fest: true, chips: d.alle.slice(0, 12).map((f) => d.name(f)).map((n) => ({ text: n, frage: `Neuer Tankbeleg: ${zahl(l[1])} Liter, ${n}${d.euro ? `, ${zahl(d.euro)} Euro` : ""}${am}` })) }; },
  // bar gezahlt, das Geld zurück an die Person
  (d) => (d.p && d.euro && /(?:^|\s)bar(?!\p{L})|selbst\s+(?:be)?zahlt|ausgelegt|vorgestreckt|eigene\p{L}*\s+(?:tasche|geld)/u.test(d.t) && /wieder\s?(?:bekomm|krieg|hab)|zurück/u.test(d.t) && !/schuld|zurückgezahlt|lohn|abzieh/u.test(d.t) ? `${d.p} ${zahl(d.euro)} Euro erstatten` : null),
];
/** « Handlampe 12 » : die Nummer eines Geräts oder zwölf Stück ? Nur mit Artikel in der Einzahl direkt vor der Zahl. */
const nummer = (d) => { if (!d.a) return 0; const w = d.a.toLowerCase().replace(/\s*\(.*$/u, ""), i = d.t.indexOf(w); if (i < 0 || /(?:\d|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\s+$/u.test(d.t.slice(0, i))) return 0; const m = /^(?:\s+(?:nr\.?|nummer))?\s+(\d{1,4})(?=\s|,|$)(?!\s*(?:stück|stk|euro|mal))/u.exec(d.t.slice(i + w.length)); return m ? +m[1] : 0; };
export const FALSCH_AUS = [
  // die Ausgabe ging an die falsche Person
  (d) => { if (!/ausgabe/u.test(d.t) || !/(?:den|die|der)\s+falschen?|falsche\s+person|nicht\s+(?:der\s+|die\s+)?\p{L}+\s*,\s*(?:sondern\s+)?(?:der|die)\s/u.test(d.t) ) return null; const m = d.personen; if (m.length !== 2) return null; if (/sondern\s|nicht\s/u.test(d.t) && d.t.search(new RegExp(m[1].split(" ")[0].toLowerCase(), "u")) < d.t.search(new RegExp(m[0].split(" ")[0].toLowerCase(), "u"))) m.reverse(); return { kopf: "Ausgabe an die falsche Person", frage: `Zuerst die Ausgabe an ${m[0]} zurücknehmen, dann an ${m[1]} ausgeben. Womit fange ich an?`, fest: true, chips: [{ text: `Ausgabe an ${m[0]} zurücknehmen`, frage: `Storniere die Ausgabe an ${m[0]}` }, { text: `An ${m[1]} ausgeben`, frage: `Gib Material an ${m[1]} aus` }] }; },
];
export const MAT_ZUERST = [
  // ein neues Etikett
  (d) => (d.a && /aufkleber|etikett|qr-?\s?code|(?:^|\s)code(?!\p{L})/u.test(d.t) && /(?:^|\s)neue[nrs]?(?!\p{L})|nochmal|druck|ersetz/u.test(d.t) && /(?:^|\s)ab(?!\p{L})|abgefallen|weg|unlesbar|zerkratzt|kaputt|druck/u.test(d.t) && !/sperr|verlor|neue\p{L}*\s+qr|qr-?\s?code\s+erzeug/u.test(d.t) ? (nummer(d) ? { kopf: "QR-Etiketten drucken", frage: `Die App druckt die Etiketten für alle Stücke von ${d.a}. Der Code bleibt derselbe, du nimmst das mit der Nummer ${nummer(d)}.`, fest: true, chips: [{ text: "Etiketten drucken", frage: `QR-Etiketten drucken: ${d.a}` }] } : `QR-Etiketten drucken: ${d.a}`) : null),
  // aus dem Lager auf eine Baustelle : das ist eine Ausgabe, und die geht an eine Person
  (d) => (d.a && d.m && !d.p && d.orte.length === 1 && /(?:vom|von|aus\s+dem|im)\s+lager\s/u.test(`${d.t} `) && /(?:^|\s)(?:nach|zu[mr]?|auf)\s/u.test(d.t) && !/zurück|bestell|mahn|bedarf|verlor|liefer/u.test(d.t) ? fehlt("Material ausgeben", `Aus dem Lager bekommt es eine Person. Wer nimmt ${d.m} ${d.a} mit nach ${d.orte[0]}? Schreib den Namen.`, `Gib ${d.m} ${d.a} für ${d.orte[0]} aus an `) : null),
  // Nummer oder Stückzahl
  (d) => { const n = nummer(d); if (n < 2 || !d.p) return null; const zu = d.tag && d.tag.iso > d.heute; if (/verlor|weg(?!\p{L})|geklau|kaputt|defekt/u.test(d.t)) { const w = /kaputt|defekt/u.test(d.t) ? "defekt" : /geklau/u.test(d.t) ? "gestohlen" : "verloren"; return { kopf: "Schaden oder Verlust", frage: `Meinst du die ${d.a} Nummer ${n} oder ${n} Stück?`, fest: true, chips: [{ text: `Nummer ${n}, also 1 Stück`, frage: `1 ${d.a} von ${d.p} ist ${w}` }, { text: `${n} Stück`, frage: `${n} ${d.a} von ${d.p} ist ${w}` }] }; }
    return !zu && /(?:geht|gehen)\s+an|(?:^|\s)gib|bekommt|kriegt|scan|für\s/u.test(d.t) && !/zurück|korrig|statt|storn/u.test(d.t) ? { kopf: "Material ausgeben", frage: `Meinst du die ${d.a} Nummer ${n} oder ${n} Stück?`, fest: true, chips: [{ text: `Nummer ${n}, also 1 Stück`, frage: `Gib 1 ${d.a} an ${d.p} aus` }, { text: `${n} Stück`, frage: `Gib ${n} ${d.a} an ${d.p} aus` }] } : null; },
  // « gib das Gerät raus » : welches
  (d) => (!d.a && d.p && /(?:^|\s)gib\s.*(?:das|ein|dieses)\s+(?:gerät|ding|teil|werkzeug)\s/u.test(d.t) && /raus|(?:^|\s)an\s|mit(?!\p{L})/u.test(d.t) && !/zurück/u.test(d.t) && d.arten.length ? { kopf: "Material ausgeben", frage: `Was bekommt ${d.p}?`, fest: true, chips: d.arten.slice(0, 12).map((a) => ({ text: a, frage: `Gib 1 ${a} an ${d.p} aus` })) } : null),
  // der Artikel mit Ort : « für Modellingen brauch ich eine Ausgabe an Joris, zehn Gitter »
  (d) => (d.a && d.m && d.p && d.orte.length < 2 && /brauch\p{L}*\s+(?:ich\s+)?eine?\s+ausgabe|mach\s+(?:mir\s+)?eine?\s+ausgabe/u.test(d.t) ? `Gib ${d.m} ${d.a} an ${d.p} aus${d.orte[0] || d.ort ? ` für ${d.orte[0] || d.ort}` : ""}` : null),
  // der Laster steht da
  (d) => (d.a && d.m && !d.p && /(?:lkw|laster|lieferant|fahrer)\s+(?:hat\s+)?(?:bring|brach|gebracht)|(?:jetzt|gerade)\s+(?:hier|da)(?!\p{L})/u.test(d.t) && /stück|geliefert|bring|brach/u.test(d.t) && !/bestell|brauch|fehl|umlager|(?:^|\s)nach\s/u.test(d.t) ? `Die Lieferung ist da, ${d.m} ${d.a}` : null),
  // ein neuer Artikel in der Liste
  (d) => { const m = /führen\s+(?:wir\s+)?(?:ab\s+(?:heute|jetzt|sofort)\s+)?(?:auch\s+)?(\p{L}{4,})(?!\p{L})/u.exec(d.t); if (!m || d.a || !/materialliste|artikel|eintrag|katalog|bestand/u.test(d.t)) return null; const w = m[1].replace(/^\p{L}/u, (c) => c.toUpperCase()), n = /(\d{1,4})\s*(?:stück|stk)/u.exec(d.t); return `Leg einen neuen Artikel an: ${w}${n ? `, ${n[1]} Stück` : ""}`; },
  // gemietetes Gerät abholen lassen
  (d) => (d.miet && d.tag && d.tag.iso > d.heute && /abhol|abgeholt|abzuholen/u.test(d.t) ? `Verlängere die Miete vom Mietmaterial ${d.miet.name} bis ${d.tag.de}` : null),
];
