// ============================================================
//  DER TEAMLEITER, KURZ GESAGT (MA-3, 25.12.2026). PUR. « sperrung is da », « alle da », « max hat verschlafen », « heute 20 schwellen gewechselt ».
//  Gemessen an einer eigenen Liste in Alltagsdeutsch : « team ist komplett » zeigte offene Posten, « gleis is frei » den Urlaub, « wer hat bagger schein » eine Miete, « wieviel stunden hab ich » die Stunden aller.
//  Was am Gleis los ist, geht als Aufgabe an die Stelle, die es wissen muss ; die Karte zeigt es vor dem « Ja ». Seine eigenen Fragen tragen seinen Namen. teamleiter1225.js ruft das zuerst.
// ============================================================
import { berlinTag, anzeigeTag } from "../../../lib/dates.js"; import { plausch } from "./maBau1225.js";
const GEBAUT = new Map(), R = (t) => { let r = GEBAUT.get(t); if (!r) { r = new RegExp(t, "iu"); if (GEBAUT.size < 400) GEBAUT.set(t, r); } return r; }, gross = (s) => (s ? `${s[0].toUpperCase()}${s.slice(1)}` : ""), chip = (text, frage = text) => ({ text, frage });
const TAG = "(?:heute|morgen|übermorgen|gestern|(?:am\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))";
const WANN = `(?:${TAG}|(?:nächste|diese|letzte)\\s+woche|(?:diesen|letzten|nächsten)\\s+monat)`;

/** Die Karte « Anwesenheit eintragen » nimmt eine Person ; fürs ganze Team geht die Meldung an die Einsatzleitung (in der App gemessen, 25.12). */
const teamDa = (an) => ({ kopf: "Verstanden, dein Team ist da. Die Anwesenheit trage ich nur für einzelne Personen ein.", frage: "Soll ich der Einsatzleitung melden, dass alle da sind?", chips: [chip("Ja, melden", an("der Einsatzleitung", "Mein Team ist vollständig da")), chip("Wer ist eingeteilt?", "Wer ist heute in meinem Team?")] });
/** s : ohne Punkt am Ende ; wen : der volle Name, wenn der Satz einen nennt. → null · Satz · { kopf, mehr, frage, chips } */
export function teamBau(s, { jetzt = new Date(), wen = null, ich = null, bekannt = false } = {}) {
  const t = s.replace(/\?$/u, "").replace(/(^|\s)is(?=\s)/giu, "$1ist").trim(), hat = (x) => R(x).test(t), an = (wer, was) => `Weise ${wer} eine Aufgabe zu: ${gross(was)}, bis ${anzeigeTag(berlinTag(jetzt))}`; let m; if (!t || t.length > 200 || /:\s/u.test(t)) return null;
  const frage = /\?\s*$/u.test(s), tag = ((m = R(`(?:^|\\s)(${TAG})(?![\\p{L}])`).exec(t)) ? m[1].toLowerCase().replace(/^(?=(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))/u, "am ").replace(/\p{L}+tag$|mittwoch$/u, gross) : "");
  { const p = plausch(t); if (p) return p; }
  //  « Wo ist Schlüssel … nein, wo steht Kombi 3 » : der verbesserte Satz gilt
  if ((m = R("^.{3,60}?(?:…|\\.{2,}|,|\\s-)\\s*(?:äh\\s+|ach\\s+)?nein[\\s,]+((?:wo|wer|wann|wie|was|welche\\w*)\\s.{4,})$").exec(t))) return gross(m[1]);
  if (hat("^(?:alle|team|mannschaft)\\b.*\\b(?:da|anwesend|komplett)\\b") && hat("\\banwesen\\w*\\b") && !frage) return teamDa(an);
  if ((m = R("^wer\\s+ist\\s+(?:" + TAG + "\\s+)?(?:der\\s+|die\\s+)?(sa|sakra|150er|si|sipo|100er)\\s+(?:auf|in|bei)\\s+(.{3,40}?)(?:\\s+" + TAG + ")?$").exec(t))) return `Wer ist ${tag || "heute"} ${/^s?i|100|sipo/iu.test(m[1]) && !/^sa/iu.test(m[1]) ? "Sipo" : "Sakra"} in ${m[2]}?`;
  if (hat("^wer\\b.*\\b(?:ablösen|ablöst|ablösung)\\b")) return `Welche Schichten beginnen ${tag && tag !== "heute" ? tag : "heute"} Abend?`;
  if (hat("\\b(?:schuhe|sicherheitsschuhe|jacke|hose|helm|weste|handschuhe)\\b.*\\bfür\\s+\\p{L}+") && hat("^(?:neue?r?s?|brauch\\w*|bestell\\w*)\\b|\\bgröße\\b") && !frage) return an("der Materialwirtschaft", t);
  if ((m = R("^(?:gibt\\s+es|hat)\\b.*\\b(?:anweisung\\w*|vorgabe\\w*|hinweis\\w*)\\b.*\\bkunden?\\b").exec(t)) || hat("^(?:gibt\\s+es|hat)\\b.*\\bkunden?\\b.*\\b(?:anweisung\\w*|vorgabe\\w*)\\b")) return { kopf: "Anweisungen des Kunden finde ich hier nicht.", frage: "Soll ich die Einsatzleitung fragen?", chips: [chip("Ja, fragen", an("der Einsatzleitung", `${t}?`))] };
  if ((m = R("^(?:(gestern|heute)\\s+)?ich\\s+(?:war|hab\\w*)\\s+(?:gestern\\s+|heute\\s+)?(\\S+)\\s+stunden\\b.*\\b(?:app|plan|zettel|steht|sagt)\\b").exec(t))) return { kopf: `Verstanden: ${tag || "gestern"} waren es ${m[2]} Stunden.`, frage: "Soll ich die Einsatzleitung um Prüfung bitten?", chips: [chip("Ja, bitten", an("der Einsatzleitung", `Bitte meine Stunden von ${tag || "gestern"} prüfen: es waren ${m[2]}`))] };
  if (hat("^(?:mein\\s+)?team\\s+(?:für\\s+|am\\s+)?" + TAG + "$") || hat("^wer\\s+(?:ist|kommt)\\s+(?:" + TAG + "\\s+)?(?:zu\\s+mir|bei\\s+mir)(?:\\s+" + TAG + ")?$")) return `Wer ist ${tag || "heute"} in meinem Team?`;
  if (hat("^(?:das\\s+)?bautagebuch(?:\\s+(?:schreiben|ausfüllen|machen|eintragen))?$")) return "Öffne das Bautagebuch";
  if (hat("^(?:material|werkzeug)\\s+(?:für\\s+)?(?:" + TAG + "\\s+)?bestellen(?:\\s+für\\s+" + TAG + ")?$")) return { kopf: "Welches Material, und wie viel?", mehr: ["Schreib zum Beispiel: Wir brauchen 20 Lampen bis morgen."] };
  //  die Leute
  if (hat("^(?:wir\\s+sind\\s+|sind\\s+)?(?:alle\\s+)?(?:auf\\s+(?:ihren\\s+|dem\\s+)?posten|vollzählig|komplett)$") && !frage) return teamDa(an);
  if (hat("^(?:es\\s+fehlen\\s+)?(?:noch\\s+)?(?:einer|zwei|drei|vier|\\d{1,2})\\s+(?:mann\\s+|leute\\s+)?(?:fehlt|fehlen)(?:\\s+(?:noch|heute|hier|mir|uns))*$") && !frage) return { kopf: "Verstanden, dir fehlt jemand.", frage: "Was brauchst du?", chips: [chip("Ersatz anfragen", "Ich brauche noch einen Mann heute"), chip("Wer ist eingeteilt?", "Wer ist heute in meinem Team?")] };
  if (!wen && hat("^(?:ich\\s+|wir\\s+)?brauch\\w*\\s+(?:einen\\s+|noch\\s+)*ersatz(?:\\s+für\\s+(?:den|die)\\s+(?:ausgefallen\\w*|krank\\w*|fehlend\\w*))?$")) return `Ich brauche noch einen Mann ${tag || "heute"}`;
  if (hat("^erinner\\w*\\s+(?:bitte\\s+)?(?:die\\s+leute|meine\\s+leute|alle|das\\s+team|mein\\s+team)\\s+(?:an\\s+)?(?:morgen|die\\s+schicht(?:\\s+morgen)?)$")) return { kopf: "Woran soll ich sie erinnern?", frage: "Tippe an, was du meinst.", chips: [chip("An die Zusage", "Erinnere alle, die noch nicht bestätigt haben"), chip("An die Schicht morgen", "Sag allen, dass morgen Schicht ist")] };
  if (wen && (m = R("^(?:kann|darf)\\b.*?(?:\\s(" + TAG + "))?\\s+(früher\\s+(?:gehen|heim|weg|schluss\\s+machen)|später\\s+(?:kommen|anfangen)|frei\\s+haben|zu\\s+hause\\s+bleiben)$").exec(t))) return an("der Einsatzleitung", `Kann ${wen} ${tag ? `${tag} ` : ""}${m[2]}?`);
  if (hat("\\bfast\\b.*(?:\\b|\\B(?=[äöüÄÖÜ]))(?:reingefahren|erfasst|erwischt|getroffen|überfahren|umgefahren)\\b") && !frage) return { kopf: "Ist jemand verletzt: sofort 112 anrufen.", frage: "Wenn alle sicher stehen:", chips: [chip("Einsatzleitung melden", an("der Einsatzleitung", t)), chip("Jemand ist verletzt", "Jemand ist verletzt")] };
  if (hat("\\b(?:läuft|steht|geht|rennt|ist)\\s+(?:gerade\\s+|einfach\\s+|jemand\\s+|einer\\s+)*(?:im|ins|auf\\s+dem)\\s+gleis\\b") && hat("^(?:ein\\w*|jemand|arbeiter|leute|kinder|der|die|da|fremde\\w*)\\b") && !hat("\\b(?:bagger|kran|maschine|material|zug)\\b") && !frage) return { kopf: "Sag es sofort der Sicherungsaufsicht vor Ort.", frage: "Soll ich es der Einsatzleitung schreiben?", chips: [chip("Ja, schreiben", an("der Einsatzleitung", t)), chip("Jemand ist verletzt", "Jemand ist verletzt")] };
  if (hat("^(?:nachtschicht|frühschicht|spätschicht)\\s+wer$") || hat("^wer\\s+(?:hat|macht)\\s+(?:die\\s+)?nachtschicht$")) return `Wer hat ${tag || "heute"} ${gross(/\p{L}*schicht/iu.exec(t)[0].toLowerCase())}?`;
  if (hat("^wie\\s*viele?\\s+(?:mann|leute|personen|männer)\\s+(?:hab\\w*|sind|ham|kommen|bekomm\\w*)\\b") && !hat("\\b(?:betrieb|firma|insgesamt|krank)\\b")) return `Wer ist ${tag || "heute"} in meinem Team?`;
  if (hat("^wir\\s+sind\\s+(?:alle\\s+)?(?:komplett|vollzählig|vollständig|da)$")) return teamDa(an);
  if (hat("^(?:wir\\s+sind\\s+|die\\s+|das\\s+|mein\\s+)?(?:team|mannschaft|truppe|leute|kolonne|alle|alles)\\s+(?:ist\\s+|sind\\s+|is\\s+)?(?:heute\\s+|jetzt\\s+)?(?:komplett|vollzählig|vollständig|da|vor\\s+ort|angekommen)$") && !frage) return teamDa(an);
  if (hat("^(?:bei\\s+(?:mir|uns)\\s+)?(?:fehlt|fehlen)\\s+(?:heute\\s+)?(?:noch\\s+)?(?:einer|jemand|zwei|drei|\\d+)(?:\\s+(?:heute|mann|leute|hier))*$") && !frage) return { kopf: "Verstanden, dir fehlt jemand.", frage: "Was brauchst du?", chips: [chip("Ersatz anfragen", "Ich brauche noch einen Mann heute"), chip("Wer ist eingeteilt?", "Wer ist heute in meinem Team?")] };
  if (wen && hat("\\b(?:hat\\s+)?(?:verschlafen|verpennt)\\b")) return an("der Einsatzleitung", `${wen} hat verschlafen und kommt später`);
  if (!wen && (m = R("^(?:der\\s+|die\\s+)?(\\p{L}{2,}(?:\\s+(?!hat\\b)\\p{L}{2,})?)\\s+(?:hat\\s+)?(?:verschlafen|verpennt)$").exec(t)) && !/^(?:ich|hab\w*|er|sie|wir|bin)(?![\p{L}])/iu.test(m[1])) return an("der Einsatzleitung", `${gross(m[1])} hat verschlafen und kommt später`);
  if (!wen && (m = R("^(?:der\\s+|die\\s+)?(\\p{L}{3,})\\s+kommt\\s+(.{0,25}?)\\s*(?:später|zu\\s+spät)$").exec(t)) && !/^(?:ich|wir|ihr|sie|alles|material|sperrung|sperrpause|zug|bus|lieferung|kunde|bagger|kran|lkw|wer|was)$/iu.test(m[1])) return an("der Einsatzleitung", `${gross(m[1])} kommt ${m[2] ? `${m[2]} ` : ""}später`);
  if (wen && hat("^(?:ich\\s+|wir\\s+)?brauch\\w*\\s+(?:einen\\s+|noch\\s+)*ersatz\\s+(?:für|von)\\b")) return `Wer kann für ${wen} einspringen?`;
  if ((m = R("^(?:bitte\\s+)?(?:schickt?|gebt?|gib)\\s+(?:mir|uns)\\s+(?:bitte\\s+)?(?:noch\\s+)?(\\d{1,2}|ein\\w*|zwei|drei|vier)\\s+(?:leute|mann|männer|helfer|mehr)\\b").exec(t))) return `Ich brauche noch ${m[1]} ${/^ein/iu.test(m[1]) ? "Mann" : "Leute"} ${tag || "heute"}`;
  if (hat("^wer\\s+(?:hat|darf)\\b.*\\b(?:bagger|radlader|kran|stapler|zweiwege\\w*|motorsäge|sipo|sakra|führer)\\s*(?:schein|fahren|bedienen|ausbildung|nachweis)?$") && hat("schein|darf|nachweis|ausbildung")) return { kopf: "Nachweise und Scheine sehen Verwaltung und Geschäftsführung, nicht dieses Profil.", frage: "Soll ich dort fragen?", chips: [chip("Ja, fragen", `Frag die Verwaltung: ${gross(t)}?`)] };
  if ((m = R("^(heute|morgen|am\\s+\\p{L}+tag)?\\s*brauch\\w*\\s+(?:ich|wir)\\s+(?:noch\\s+)?(einen?|zwei|drei|vier|\\d{1,2})(?:\\s+(?:mann|leute|mehr|dazu))?$").exec(t))) return `Ich brauche noch ${/^ein/iu.test(m[2]) ? "einen Mann" : `${m[2]} Leute`} ${m[1] ? m[1].toLowerCase() : "heute"}`;
  if (wen && hat("\\b(?:ist\\s+)?nicht\\s+(?:gekommen|erschienen|aufgetaucht)$")) return `${wen} ist nicht da`;
  if (wen && hat("\\bsoll\\b.*\\b(?:frei\\s+haben|nicht\\s+kommen|zu\\s+hause\\s+bleiben)$")) return an("der Einsatzleitung", t);
  if (hat("^wer\\s+kann\\s+(?:den\\s+|einen\\s+)?(?:bagger|radlader|kran|stapler)(?:\\s+fahren|\\s+bedienen)?$")) return { kopf: "Nachweise und Scheine sehen Verwaltung und Geschäftsführung, nicht dieses Profil.", frage: "Soll ich dort fragen?", chips: [chip("Ja, fragen", `Frag die Verwaltung: ${gross(t)}?`)] };
  if (hat("^wo\\s+ist\\s+(?:die|unsere)\\s+baustelle$")) return "Adresse der Baustelle";
  if (hat("^(?:wann|wie\\s+spät|um\\s+wie\\s*viel\\s+uhr)\\s+treffen\\s+wir\\s+uns\\b")) return `Wo ist der Treffpunkt ${tag || "heute"}?`;
  if (hat("^(?:der\\s+)?(?:ln|leistungsnachweis)\\s+(?:ist\\s+)?unterschrieben$") || hat("^(?:der\\s+)?kunde\\s+hat\\s+unterschrieben$")) return an("der Einsatzleitung", t);
  if (hat("^(?:die\\s+)?stunden\\s+stimmen\\s+nicht$") || hat("^übergabe\\b.*\\b(?:schicht|nachtschicht|frühschicht|spätschicht)$")) return an("der Einsatzleitung", t);
  if (hat("^kein\\s+material(?:\\s+da)?$")) return "Material fehlt";
  if (hat("^wir\\s+sind\\s+(?:hier\\s+)?durch$")) return "Fertig für heute";
  if (hat("^was\\s+(?:hat|haben)\\s+(?:die\\s+)?(?:frühschicht|nachtschicht|spätschicht|die\\s+anderen)\\s+(?:gemacht|geschafft)$")) return { kopf: "Was die andere Schicht geschafft hat, steht im Bautagebuch.", frage: "Was möchtest du?", chips: [chip("Bautagebuch öffnen", "Öffne das Bautagebuch")] };
  //  die Sperrung und die Schicht
  if (hat("\\b(?:sperrung|sperrpause|gleis)\\b") && !frage && !hat("^(?:wann|wie|wo|wer|was|ist|welche\\w*)\\b") && hat("\\b(?:da|begonnen|angefangen|beginnt|steht|frei|vorbei|beendet|zu\\s+ende|aufgehoben|verschoben|später|verspätet|gesperrt|verlängert|abgesagt)$")) return an("der Einsatzleitung", t);
  if (hat("^(?:wir\\s+)(?:fangen|legen)\\s+(?:jetzt\\s+)?(?:an|los)$") || hat("^(?:wir\\s+)?sind\\s+(?:jetzt\\s+)?(?:angefangen|gestartet)$")) return an("der Einsatzleitung", "Wir fangen jetzt an");
  if (hat("^(?:wir\\s+)?sind\\s+(?:für\\s+heute\\s+)?fertig(?:\\s+(?:für\\s+heute|hier))?$")) return an("der Einsatzleitung", "Wir sind für heute fertig");
  if (hat("^(?:wann|wie\\s+lang\\w*|von\\s+wann)\\b.*\\b(?:sperrung|sperrpause|gesperrt)\\b")) return "Wann sind Sperrungen?";
  //  Material, Maschinen, Kunde
  if ((m = R("^(?:das\\s+|die\\s+|der\\s+|unser\\w*\\s+)?(bagger|radlader|zweiwegebagger|stopfmaschine|aggregat|stromerzeuger|generator|kompressor|flex|säge|trennschleifer|stopfer|kran|walze|maschine)\\s+(?:ist\\s+|is\\s+)?(?:kaputt|defekt|steht|ausgefallen|springt\\s+nicht\\s+an|geht\\s+nicht(?:\\s+an)?|läuft\\s+nicht|hin)$").exec(t))) return an("der Materialwirtschaft", t);
  if ((m = R("^(?:das\\s+|die\\s+|der\\s+)?(material|schwellen|schienen|schrauben|schotter|kabel|lampen|baken|warnbaken|lieferung|werkzeug)\\s+(?:ist|sind|is)\\s+(?:da|angekommen|gekommen|geliefert)$").exec(t)) && !frage) return an("der Materialwirtschaft", `${m[1]} ist angekommen`.replace(/^(schwellen|schienen|schrauben|lampen|baken|warnbaken)\s+ist/iu, "$1 sind"));
  if ((m = R("^(?:das\\s+|die\\s+|der\\s+)?(material|schwellen|schienen|schrauben|schotter|kabel|lampen|baken|warnbaken|lieferung|werkzeug)\\s+(?:ist|sind|is|fehl\\w*)\\s*(?:noch\\s+)?(?:immer\\s+)?(?:noch\\s*)?(?:nicht\\s+(?:da|angekommen|gekommen|geliefert))?$").exec(t)) && !/^material$/iu.test(m[1]) && hat("nicht")) return an("der Materialwirtschaft", t);
  if (hat("^wann\\s+(?:kommt|kommen)\\s+(?:das|die|der|unser\\w*)?\\s*(?:material|lieferung|schwellen|schienen|schotter|lampen|werkzeug)\\b")) return { kopf: "Wann es geliefert wird, steht nicht in der App.", frage: "Soll ich die Materialwirtschaft fragen?", chips: [chip("Ja, fragen", an("der Materialwirtschaft", `${t}?`))] };
  if (hat("^(?:der\\s+|unser\\s+)?(?:kunde|auftraggeber|bauleiter|bahn)\\s+(?:meckert|beschwert\\s+sich|ist\\s+(?:sauer|unzufrieden|nicht\\s+zufrieden)|reklamiert|war\\s+da|will|möchte|sagt)\\b") && !frage) return an("der Einsatzleitung", t);
  if (hat("^(?:mängel|mangel|einen\\s+mangel)\\s+melden$") || hat("^(?:da|hier|es)\\s+(?:ist|gibt(?:\\s+es)?)\\s+(?:da\\s+)?(?:ein|einen|n)\\s+mangel$")) return { kopf: "Was für ein Mangel ist es, und wo?", mehr: ["Schreib zum Beispiel: Sag dem Qualitätsmanagement, Schwelle 12 ist gerissen."] };
  //  Bautagebuch : was geschafft ist
  if (hat("^(?:wir\\s+(?:haben|ham)\\s+)?(?:heute\\s+|gestern\\s+)?\\d+\\s*(?:schwellen|meter|m|schienen|weichen|schrauben|joche?|tonnen|masten)\\b.*\\b(?:gewechselt|geschafft|gemacht|verlegt|gestopft|eingebaut|ausgebaut|verschweißt)$")) return { kopf: "Das gehört ins Bautagebuch deiner Schicht. Dort trage ich es noch nicht selbst ein.", frage: "Was möchtest du?", chips: [chip("Bautagebuch öffnen", "Öffne das Bautagebuch"), chip("Einsatzleitung schreiben", an("der Einsatzleitung", t))] };
  //  Stunden der Leute
  if (hat("^wer\\b.*\\bstunden\\b.*\\b(?:nicht|fehlen|vergessen)\\b") || hat("^(?:wessen|bei\\s+wem)\\b.*\\bstunden\\b.*\\bfehlen\\b")) return "Öffne die Stunden";
  if (hat("^(?:wir\\s+(?:haben|ham)|alle)\\b.*(?:\\b|\\B(?=[äöüÄÖÜ]))(?:stunden?\\s+länger|länger\\s+gemacht|überstunden|von\\s+\\d{1,2}(?::\\d{2})?\\s*(?:uhr\\s*)?bis\\s+\\d{1,2})\\b") || hat("^(?:gestern|heute)\\s+(?:waren\\s+)?alle\\s+bis\\s+(?:halb\\s+)?\\d{1,2}(?:[:.]\\d{2})?(?:\\s*uhr)?$") || hat("^stunden\\s+(?:von\\s+(?:mein\\w*\\s+|den\\s+)?\\p{L}+|für\\s+alle|fürs\\s+team)\\s+(?:eintragen|melden)$")) return { kopf: "Seine Stunden trägt jeder in seiner App unter „Stunden“ ein. Für andere trage ich nichts ein.", frage: "Soll ich es der Einsatzleitung schreiben?", chips: [chip("Ja, schreiben", an("der Einsatzleitung", `${t}, bitte die Stunden prüfen`))] };
  //  er selbst
  const EIGEN = { kopf: "Deine eigenen Stunden und Schichten stehen in deiner Mitarbeiter-App. Zu diesem Konto finde ich keine Personalakte.", frage: "Soll ich die Verwaltung fragen?", chips: [chip("Ja, fragen", `Frag die Verwaltung: ${gross(t)}?`)] }, selbst = (x) => (bekannt ? x : EIGEN);
  {
    const w = (m = R(`(?:^|\\s)(${WANN})(?![\\p{L}])`).exec(t)) ? m[1].toLowerCase().replace(/\p{L}*(?:tag|woche|monat)$/u, (x) => gross(x)) : "";
    if (hat("^wie\\s*viele?\\s+(?:stunden|std)\\s+(?:hab\\w*|hatte)\\s+ich\\b") || hat("^meine\\s+stunden$")) return selbst(`Wie viele Stunden hat ${ich} ${w || "diesen Monat"}?`);
    if (hat("^(?:was|wo)\\s+(?:hab\\w*|arbeite|bin|muss|soll|schaff\\w*)\\s+ich\\b") && w && !hat("\\b(?:gemacht|gearbeitet|offen|vergessen|noch|tun|erledigen)\\b")) return selbst(`Welche Schichten hat ${ich} ${w}?`);
    if (hat("^wann\\s+(?:krieg\\w*|bekomm\\w*|kommt|gibts?|gibt\\s+es)\\b.*\\b(?:geld|lohn|gehalt)$")) return { kopf: "Deine Lohnabrechnung steht in deiner Mitarbeiter-App, im Profil.", frage: "Soll ich die Verwaltung fragen?", chips: [chip("Ja, fragen", "Frag die Verwaltung: Wann kommt mein Lohn?")] };
    if (hat("^ich\\s+komme?\\s+(?:(?:heute|morgen)\\s+)?(?:(?:\\d+|eine\\w*|zwei|halbe|ne)\\s+(?:halbe\\s+)?(?:minuten|min|stunden?)\\s+)?(?:zu\\s+spät|später)$")) return an("der Einsatzleitung", t);
  }
  if (hat("^wo\\s+(?:ist|kann\\s+(?:ich|man)|können\\s+wir)\\s+(?:der\\s+|ein\\s+)?(?:parkplatz|parken)$")) return { kopf: "Wo ihr parken könnt, steht nicht im Plan.", frage: "Soll ich die Einsatzleitung fragen?", chips: [chip("Ja, fragen", an("der Einsatzleitung", "Wo können wir parken?"))] };
  if (hat("^was\\s+(?:sollen|müssen|machen)\\s+wir\\b") && tag) return `Welche Schichten sind ${tag}?`;
  if (hat("^(?:telefonnummer|nummer|telefon)\\s+(?:vom\\s+|von\\s+dem\\s+)?(?:kunden?|bauleiter|auftraggeber)$") || hat("^wer\\s+ist\\s+(?:der\\s+|hier\\s+)*bauleiter$")) return "Wer ist der Ansprechpartner auf der Baustelle?";
  if (hat("^wo\\s+(?:sind|san)\\s+wir\\b") && hat("\\b(?:nächste|diese)\\s+woche\\b")) return `Welche Schichten sind ${/nächste/iu.test(t) ? "nächste" : "diese"} Woche?`;
  if (!frage && !hat("^(?:wer|wie|wo|wann|was|warum|welche\\w*|ist|is|sind|hat|kann|gibt|zeig\\w*|öffne|such\\w*|liste)(?![\\p{L}])")) { const l = lage(t, hat, an, { wen, tag }); if (l) return l; }
  if (hat("^wer\\s+kann\\s+(?:noch\\s+)?(?:kommen|einspringen|aushelfen)$")) return `Ich brauche noch einen Mann ${tag || "heute"}`;
  if (hat("^(?:ich\\s+)?hab\\w*\\s+(?:" + TAG + "\\s+)?getankt$")) return { kopf: "Den Beleg reichst du in deiner Mitarbeiter-App ein, im Bereich Tank, mit Foto." };
  return null;
}

const FAHRZEUG = "(?:auto|bus|wagen|transporter|sprinter|kombi|bulli|kleinwagen|kastenwagen|pkw)", GERAETE = "(?:bagger|radlader|stromerzeuger|generator|aggregat|kompressor|lampen?|warnlampen?|baken?|warnbaken?|leitern?|kabel|flex|werkzeug|schrauben|schwellen|schotter|funkgeräte?|akkus?|batterien?|absperrband|container|planen?|schaufeln?)";
/** Er stellt fest, was am Gleis los ist : jede Lage hat ihre Stelle. Eine Frage kommt hier nie an. */
function lage(t, hat, an, { wen, tag }) {
  const E = "der Einsatzleitung", M = "der Materialwirtschaft", Q = "dem Qualitätsmanagement", F = "dem Fuhrpark"; let m;
  if (hat("\\b(?:verletzt|unfall|blut\\w*|bewusstlos|112|stromschlag)\\b")) return null;
  if (hat("^(?:wir\\s+)?(?:machen\\s+|haben\\s+)?(?:jetzt\\s+)?pause$") || hat("^pause\\s+(?:ist\\s+)?(?:vorbei|zu\\s+ende|fertig)$")) return { kopf: "Verstanden. Die Pause musst du mir nicht melden." };
  if (hat("^(?:(?:ich|wir)\\s+)?(?:steh\\w*\\s+)?(?:im\\s+)?stau\\b")) return "Wir stehen im Stau";
  if ((m = R("^(?:bitte\\s+)?(?:allen|alle|meinem\\s+team|dem\\s+team|(?:der\\s+)?gruppe)\\s+schreiben[\\s,:]+(.{3,})$").exec(t))) return `Sag allen, dass ${m[1]}`;
  if ((m = R("^(?:(?:ich|wir)\\s+)?brauch\\w*\\s+(?:noch\\s+)?(?:einen\\s+)?(150er|100er|200er|sakra|sipo|bediener)(?:\\s+für)?(?:\\s+" + TAG + ")?$").exec(t))) return an(E, `Wir brauchen ${tag || "heute"} noch einen ${({ "150er": "Sakra (150 SA)", "100er": "Sipo (100 SI)", "200er": "Helfer (200)" })[m[1].toLowerCase()] || gross(m[1].toLowerCase())}`);
  if (hat("\\b(?:sakra|sipo|sicherungsposten|sicherungsaufsicht)\\b.*\\b(?:eingeschlafen|schläft|betrunken|weg|abgehauen)\\b") || hat("^ohne\\s+(?:sakra|sipo|bagger|material|strom)\\b.*\\bnicht\\b")) return an(E, t);
  if (hat("^wir\\s+(?:brauchen\\s+(?:noch\\s+)?(?:\\S+\\s+(?:stunden?|minuten)\\s+)?länger\\b|hören\\b.*\\bauf\\b|machen\\b.*\\bschluss\\s+wegen\\b|brechen\\b.*\\bab\\b)")) return an(E, t);
  if (hat("^(?:das\\s+|unser\\s+)?(?:hotel|pension|unterkunft)\\s+(?:hat|haben)\\s+kein\\w*\\b") || hat("^(?:ein\\s+|das\\s+)?(?:zimmer|bett)\\s+fehlt\\b")) return an(E, wen ? `Zimmer fehlt für ${wen}` : t);
  if (hat("^(?:der\\s+|unser\\s+)?" + FAHRZEUG + "\\s+(?:ist\\s+)?(?:zu\\s+klein|zu\\s+voll|voll)\\b") || hat("^(?:die\\s+)?tankkarte\\b.*\\b(?:geht\\s+nicht|gesperrt|weg|kaputt|abgelaufen|verloren)$")) return an(F, t);
  if (hat("^(?:ich\\s+|wir\\s+)?brauch\\w*\\s+(?:noch\\s+)?\\S+\\s+" + GERAETE + "\\s+(?:bis|für)\\s+(?:zum\\s+)?" + TAG + "$") || hat("^(?:das\\s+)?material\\s+(?:geht\\s+|kommt\\s+|muss\\s+)?zurück(?:\\s+ins\\s+lager)?$")) return an(M, t);
  if (hat("^(?:der\\s+|die\\s+|unser\\s+)?(?:bagger|kran|lkw|stopfmaschine|radlader|schweißer|lieferung|bauleiter|kunde)\\s+(?:kommt\\s+erst\\b.*|kommt\\b.*\\bspäter|ist\\s+nicht\\s+erreichbar|geht\\s+nicht\\s+(?:ran|ans\\s+telefon))$")) return an(E, t);
  if (wen && (hat("\\b(?:geht|fährt|muss|will)\\s+(?:jetzt\\s+)?(?:heim|nach\\s+hause)\\b") || hat("\\b(?:hat\\s+die\\s+falsche\\w*|hat\\s+den\\s+falschen|hat\\s+sich\\s+(?:verfahren|verlaufen)|hat\\s+keine\\s+pause|(?:will|möchte|braucht)\\s+mehr\\s+stunden)\\b"))) return an(E, t);
  if (wen && hat("^stunden\\s+(?:von|für)\\b.*\\b\\d{1,2}(?:[:.]\\d{2})?\\s*(?:uhr\\s*)?(?:bis|-)\\s*\\d{1,2}\\b")) return an(E, `${t}, bitte die Stunden prüfen`);
  if (hat("^(?:die\\s+|unsere\\s+)?(?:sperrung|sperrpause)\\s+(?:ist\\s+|wird\\s+|wurde\\s+)?(?:verkürzt|kürzer|länger|verspätet\\s+sich\\b.*|verzögert\\s+sich\\b.*|verschiebt\\s+sich\\b.*|(?:kommt|beginnt|fängt)\\b.*\\b(?:später|früher)\\b.*|fällt\\s+aus\\b.*)$") || hat("^(?:die\\s+)?(?:baustelle|schicht|arbeit)\\s+fällt\\s+(?:heute\\s+)?aus(?:\\s+heute)?$")) return an(E, t);
  if (hat("^(?:einer|jemand|zwei|der\\s+\\p{L}+|ein\\s+\\p{L}+)\\s+(?:hat|haben|ist|sind)\\s+(?:was\\s+|etwas\\s+|wohl\\s+)*(?:getrunken|betrunken|besoffen|bekifft)$") || hat("^(?:streit|schlägerei|ärger|prügelei|stress)\\b(?:.*\\b(?:baustelle|team|leute\\w*|kunden?|hier))?$")) return an(E, t);
  if ((m = R("^(?:der|die|ein|mein)\\s+neue[rn]?\\s+hat\\s+(?:noch\\s+)?kein\\w*\\s+(.{3,40}?)(?:\\s+(?:dabei|mit|bekommen))?$").exec(t))) return an(/schuhe|helm|weste|jacke|hose|handschuh|psa|funkgerät|lampe/iu.test(m[1]) ? M : E, t);
  if ((m = R("^(?:es|hier|uns|mir)\\s+fehl(?:t|en)\\s+(?:noch\\s+)?(?:\\p{L}+\\s+|\\d+\\s+)?(?:absperrgitter|gitter|zäune?|schilder|funkgeräte?|hörner|signalhorn|lampen?|baken?|warnbaken?|westen?|akkus?|batterien?|kabel|schwellen|schrauben|werkzeug|absperrband)$").exec(t))) return an(M, t);
  if (hat("^(?:das\\s+|ein\\s+|unser\\s+)?(?:horn|signalhorn|funkgerät|funke|lampe|handlampe|akku|bohrmaschine|leiter)\\s+(?:ist\\s+)?(?:kaputt|defekt|hin|leer|weg)[\\s,]+(?:wir\\s+)?brauch\\w*\\s+(?:einen\\s+)?(?:ersatz|neue\\w*)$")) return an(M, t);
  if (hat("^(?:das\\s+)?signal\\w*\\s+(?:geht\\s+nicht|ist\\s+aus|ist\\s+kaputt|kaputt)$")) return an(Q, t);
  if (hat("^(?:wir\\s+)?brauch\\w*\\s+(?:noch\\s+)?(?:eine?\\s+)?(?:zweite|weitere|andere|schicht|kolonne)\\b") || hat("^(?:wir\\s+)?schaffen\\b.*\\bnicht\\b") || hat("^(?:die\\s+|das\\s+)?arbeit\\s+ist\\s+(?:mehr|viel|zu\\s+viel)\\b") || hat("^(?:die\\s+)?schicht\\s+(?:verlängern|kürzen)\\b") || hat("^wir\\s+(?:arbeiten\\s+(?:heute\\s+)?(?:durch|länger)|fangen\\s+(?:heute\\s+|morgen\\s+)?früher\\s+an|machen\\s+(?:heute\\s+)?(?:länger|früher\\s+schluss))$") || hat("^(?:baustelle\\s+abnehmen|(?:die\\s+)?abnahme\\b.*|regiebericht|regiearbeit\\w*|(?:extra|zusätzliche)\\s+arbeit\\b.*)$")) return an(E, t);
  if ((m = R("^(?:der\\s+)?(?:neuer\\s+)?treffpunkt\\s+(?:ist\\s+)?(?:jetzt\\s+|heute\\s+|morgen\\s+)*(?:geändert|verlegt|(.{3,60}))$").exec(t)) && !hat("^(?:der\\s+)?treffpunkt\\s+" + TAG + "$")) return m[1] && !hat("geändert|verlegt") ? { kopf: "Verstanden, der Treffpunkt ist neu.", frage: "Wem soll ich es schreiben?", chips: [chip("Meinem Team", `Sag allen, dass der Treffpunkt jetzt ${m[1]} ist`), chip("Einsatzleitung", an(E, `Der Treffpunkt ist jetzt ${m[1]}`))] } : an(E, "Der Treffpunkt ist geändert");
  if (hat("^(?:foto|fotos|bild|bilder)\\b.*\\b(?:hochladen|schicken|senden|heute|baustelle|bautagebuch)$")) return { kopf: "Fotos der Baustelle gehören ins Bautagebuch deiner Schicht.", frage: "Was möchtest du?", chips: [chip("Bautagebuch öffnen", "Öffne das Bautagebuch")] };
  if (hat("^(?:den\\s+)?schlüssel\\s+(?:vom|für\\s+den|von\\s+dem)\\s+" + FAHRZEUG + "$")) return an(F, `Wo ist der ${gross(t.replace(/^den\s+/iu, ""))}?`);
  if (hat("\\b(?:hotel|pension|unterkunft|wohnung|zimmer)\\b.*\\b(?:dreckig|schmutzig|kaputt|kalt|laut|zu|abgeschlossen|keine\\s+reservierung)$")) return an(E, t);
  if (wen) {
    if (hat("\\bdoch\\s+nicht\\s+krank\\b") || hat("\\bnicht\\s+mehr\\s+krank\\b")) return `Beende die Krankmeldung von ${wen}`;
    if (hat("\\b(?:kommt\\s+doch|ist\\s+doch\\s+da|wieder\\s+da)$")) return an(E, `${wen} ${hat("wieder") ? "ist wieder da" : "kommt doch"}`);
    if (hat("\\b(?:kind|frau|mann|mutter|vater|tochter|sohn|baby)\\b.*\\b(?:krank|gestorben|im\\s+krankenhaus)\\b") || hat("\\bhat\\s+kein\\w*\\s+(?:auto|mitfahrgelegenheit|fahrer|führerschein|zimmer|bett)\\b")) return an(E, t);
    if (hat("\\b(?:braucht|will|möchte|fragt)\\b.*\\b(?:vorschuss|geld|lohn|gehalt|lohnzettel|bescheinigung)\\b")) return an("der Verwaltung", t);
    if (hat("\\b(?:besoffen|betrunken|bekifft|ohne\\s+helm|ohne\\s+weste|ohne\\s+psa|kein\\w*\\s+(?:helm|weste|schuhe|psa|ausweis)|vergessen|macht\\s+(?:nichts|nix|was\\s+(?:er|sie)\\s+will)|geht\\s+früher|muss\\s+(?:um|früher|weg|heim|nach\\s+hause)|geht\\s+nicht\\s+(?:ans\\s+telefon|ran)|will\\s+tauschen|tauschen)\\b")) return an(E, t);
    if (hat("^(?:ich\\s+)?erreich\\w*\\s+.*\\bnicht$")) return an(E, `Ich erreiche ${wen} nicht`);
    if (hat("\\b(?:war|ist)\\s+(?:gestern|vorgestern|am\\s+\\p{L}+)\\s+nicht\\s+(?:da|gekommen)$")) return an(E, `${t}, bitte die Stunden prüfen`);
    if (hat("\\bstunden\\b.*\\b(?:stimmen\\s+nicht|falsch|fehlen)\\b") || hat("\\bhat\\s+(?:nur\\s+|heute\\s+|gestern\\s+)*(?:\\d+\\s*(?:stunden|std|h)|(?:von\\s+\\S+\\s+)?bis\\s+\\d+(?:\\s*uhr)?)\\s+(?:gearbeitet|gemacht)$")) return an(E, `${t}, bitte die Stunden prüfen`);
  }
  if (hat("^(?:ich|wir)\\s+(?:will|wollen|möchte\\w*)\\s+(?:meine\\s+schicht\\s+)?tauschen$")) return an(E, "Ich möchte meine Schicht tauschen");
  if (hat("^(?:ich\\s+)?(?:hab\\w*|wir\\s+haben)\\s+(?:nur\\s+\\d+|zu\\s+wenig|zu\\s+viele?)\\s+(?:leute|mann)\\b") || hat("^wir\\s+sind\\s+(?:nur\\s+\\d+|\\w+\\s+zu\\s+(?:wenig|viel)|zu\\s+(?:wenig|viele?))\\b")) return an(E, t);
  if (hat("^(?:das\\s+|der\\s+|unser\\s+)?" + FAHRZEUG + "\\s+(?:ist\\s+|hat\\s+)?(?:einen\\s+)?platt\\w*$")) return "Reifen kaputt am Auto";
  if (hat("\\b(?:beule|kratzer|schramme|delle)\\b") && hat("\\b(?:im|am|an|in)\\s+(?:dem\\s+|der\\s+)?" + FAHRZEUG + "\\b")) return an(F, t);
  if (hat("\\b(?:sprit|diesel|benzin)\\s+(?:ist\\s+)?(?:alle|leer)$") || hat("^kein\\w*\\s+(?:sprit|diesel|benzin)\\b")) return "Wir brauchen Sprit";
  if (hat("(?:^|\\s)(?:öl|diesel|benzin)\\b.*\\b(?:läuft|tritt|ausgelaufen)\\b") || hat("(?:^|\\s)(?:ölleck|ölspur)\\b")) return an(Q, t);
  if (hat("\\b(?:schwellen?|schienen?|weichen?|kabel|leitung\\w*|rohr|fundament|masten?|schweißnaht|gleis|oberleitung|signalkabel)\\b") && hat("\\b(?:gerissen|gebrochen|defekt|kaputt|durchtrennt|getroffen|erwischt|beschädigt|locker|verbogen|abgerissen|durchgeschnitten)\\b")) return an(Q, t);
  if (hat("\\b(?:diebstahl|geklaut|gestohlen|eingebrochen|einbruch|polizei|vandalismus)\\b")) return an(E, t);
  if (hat("\\b(?:lieferung|material|schwellen|schienen|schrauben|lampen|baken)\\s+(?:ist\\s+|sind\\s+)?falsch$") || hat("^falsche?s?\\s+\\p{L}+\\s+(?:geliefert|gekommen|bekommen)$")) return an(M, t);
  if (hat("^(?:(?:ich|wir)\\s+)?brauch\\w*\\s+(?:noch\\s+|bitte\\s+|" + TAG + "\\s+)*(?:\\d+\\s+|ein\\w*\\s+|nen\\s+|mehr\\s+|neue\\s+)*" + GERAETE + "(?:\\s+(?:für\\s+)?" + TAG + ")?$")) return an(M, t);
  if (hat("\\b(?:tor|container|tür|zufahrt|baustelle|eingang)\\s+(?:ist\\s+)?(?:zu|abgeschlossen|verschlossen|gesperrt|blockiert|zugeparkt)$") || hat("^(?:niemand|keiner)\\s+hat\\s+(?:den\\s+|einen\\s+)?schlüssel") || hat("^(?:hier\\s+(?:ist\\s+)?)?kein\\w*\\s+(?:strom|wasser|klo|toilette|licht|empfang|netz|container|bauwagen)\\b")) return an(E, t);
  if (hat("\\b(?:sturm|gewitter|glatteis|eis|schnee|hochwasser|regnet|wetter|hitze|nebel)\\b") && !hat("\\bvorhersage\\b") || hat("\\b(?:arbeit\\w*|baustelle)\\s+(?:ist\\s+)?(?:eingestellt|unterbrochen|abgebrochen|nicht\\s+möglich)$") || hat("^wir\\s+(?:können|müssen)\\s+(?:nicht\\s+(?:weiter\\w*|arbeiten|anfangen)|abbrechen|aufhören|warten)$")) return /^(?:das\s+)?wetter$/iu.test(t) || hat("^wetter\\s+(?:heute|morgen|am|in|für)\\b") ? null : an(E, t);
  if (hat("^" + FAHRZEUG + "\\s+(?:ist\\s+)?nicht\\s+da$")) return an(F, t);
  if (hat("\\bgleis\\b.*\\b(?:belegt|nicht\\s+frei|nicht\\s+gesperrt|besetzt)$")) return an(E, t);
  if (hat("^(?:der\\s+|die\\s+|das\\s+|unser\\w*\\s+)?(?:schweißer|subunternehmer|sub|kran|lkw|bagger|baggerfahrer|kranfahrer|fahrer|bauleiter|sakra|sipo|lieferant|spedition|stopfmaschine|elektriker)\\s+(?:fehlt|kommt\\s+nicht|(?:ist\\s+)?(?:noch\\s+)?(?:nicht\\s+(?:da|gekommen|erschienen)))$")) return an(E, t);
  if (hat("\\b(?:nachbar\\w*|anwohner\\w*|leute)\\b.*\\b(?:beschwer\\w*|meckern?|lärm)\\b")) return an(E, t);
  return null;
}

/** Der Administrator, kurz gesagt (Z0, 25.12) : Rechte einer Person, Zugänge, Versionen, wer ausgegeben hat. */
export function masterBau(roh, { namen = [] } = {}) {
  const t = String(roh || "").trim().replace(/[\s.!?]+$/u, "").replace(/\bwat\b/giu, "was").replace(/\bn(?:i|ü)ch\b/giu, "nicht").replace(/\bdarf'n\b/giu, "darf"), hat = (x) => R(x).test(t); if (!t || t.length > 200) return null;
  const wer = namen.find((n) => n && n.split(/\s+/u).some((w) => w.length > 2 && namen.filter((x) => String(x).split(/\s+/u).includes(w)).length === 1 && new RegExp(`(?:^|\\s)${w.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}(?![\\p{L}])`, "iu").test(t)));
  if (wer && hat("^was\\s+(?:darf|kann)\\b.*(?:\\b|\\B(?=[äöüÄÖÜ]))(?:sehen|sehn|machen|ändern|öffnen|lesen)$")) return `Welche Rechte hat ${wer}?`;
  if (hat("^(?:wer|ob\\s+wer)\\b.*\\bnicht\\s+(?:rin|rein|einloggen|anmelden|hinein)\\b") || hat("^wer\\b.*\\b(?:ausgesperrt|abgeschaltet)\\b")) return "Welche Zugänge sind gesperrt?";
  if (hat("\\b(?:alte\\w*|veraltete\\w*|neue\\w*|aktuelle\\w*|welche)\\s+(?:app-?)?version\\b") && hat("\\b(?:wer|jemand|handy|telefon|gerät\\w*|app)\\b")) return { kopf: "Welche Version auf welchem Telefon läuft, steht nicht in der App." };
  if (hat("\\bexport(?:iert|e|en)?\\b") && hat("^(?:wer|zeig\\w*|wie\\s+oft|wann)\\b") && hat("\\b(?:wer|wie\\s+oft)\\b")) return { kopf: "Wer etwas ausgegeben hat, steht im Verlauf, mit Name und Uhrzeit. Zählen kann ich es hier nicht.", frage: "Was möchtest du?", chips: [chip("Verlauf öffnen", "Öffne den Verlauf")] };
  return null;
}
