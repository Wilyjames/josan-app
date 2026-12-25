// ============================================================
//  DER TEAMLEITER, KURZ GESAGT (MA-3, 25.12.2026). PUR. « sperrung is da », « alle da », « max hat verschlafen », « heute 20 schwellen gewechselt ».
//  Gemessen an einer eigenen Liste in Alltagsdeutsch : « team ist komplett » zeigte offene Posten, « gleis is frei » den Urlaub, « wer hat bagger schein » eine Miete, « wieviel stunden hab ich » die Stunden aller.
//  Was am Gleis los ist, geht als Aufgabe an die Stelle, die es wissen muss ; die Karte zeigt es vor dem « Ja ». Seine eigenen Fragen tragen seinen Namen. teamleiter1225.js ruft das zuerst.
// ============================================================
import { berlinTag, anzeigeTag } from "../../../lib/dates.js";
const GEBAUT = new Map(), R = (t) => { let r = GEBAUT.get(t); if (!r) { r = new RegExp(t, "iu"); if (GEBAUT.size < 400) GEBAUT.set(t, r); } return r; }, gross = (s) => (s ? `${s[0].toUpperCase()}${s.slice(1)}` : ""), chip = (text, frage = text) => ({ text, frage });
const TAG = "(?:heute|morgen|übermorgen|gestern|(?:am\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))";
const WANN = `(?:${TAG}|(?:nächste|diese|letzte)\\s+woche|(?:diesen|letzten|nächsten)\\s+monat)`;

/** s : ohne Punkt am Ende ; wen : der volle Name, wenn der Satz einen nennt. → null · Satz · { kopf, mehr, frage, chips } */
export function teamBau(s, { jetzt = new Date(), wen = null, ich = null, bekannt = false } = {}) {
  const t = s.replace(/\?$/u, "").replace(/(^|\s)is(?=\s)/giu, "$1ist").trim(), hat = (x) => R(x).test(t), an = (wer, was) => `Weise ${wer} eine Aufgabe zu: ${gross(was)}, bis ${anzeigeTag(berlinTag(jetzt))}`; let m; if (!t || t.length > 200 || /:\s/u.test(t)) return null;
  const frage = /\?\s*$/u.test(s), tag = ((m = R(`(?:^|\\s)(${TAG})(?![\\p{L}])`).exec(t)) ? m[1].toLowerCase().replace(/^(?=(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))/u, "am ").replace(/\p{L}+tag$|mittwoch$/u, gross) : "");
  //  die Leute
  if (hat("^wie\\s*viele?\\s+(?:mann|leute|personen|männer)\\s+(?:hab\\w*|sind|ham|kommen|bekomm\\w*)\\b") && !hat("\\b(?:betrieb|firma|insgesamt|krank)\\b")) return `Wer ist ${tag || "heute"} in meinem Team?`;
  if (hat("^(?:wir\\s+sind\\s+|sind\\s+|die\\s+|das\\s+|mein\\s+)?(?:team|mannschaft|truppe|leute|kolonne|alle|alles)\\s+(?:ist\\s+|sind\\s+|is\\s+)?(?:heute\\s+|jetzt\\s+)?(?:komplett|vollzählig|vollständig|da|vor\\s+ort|angekommen)$") && !frage) return { kopf: "Verstanden, dein Team ist da.", frage: "Soll ich es der Einsatzleitung melden?", chips: [chip("Ja, melden", an("der Einsatzleitung", "Mein Team ist vollständig da")), chip("Wer ist eingeteilt?", "Wer ist heute in meinem Team?")] };
  if (hat("^(?:bei\\s+(?:mir|uns)\\s+)?(?:fehlt|fehlen)\\s+(?:heute\\s+)?(?:noch\\s+)?(?:einer|jemand|zwei|drei|\\d+)(?:\\s+(?:heute|mann|leute|hier))*$") && !frage) return { kopf: "Verstanden, dir fehlt jemand.", frage: "Was brauchst du?", chips: [chip("Ersatz anfragen", "Ich brauche noch einen Mann heute"), chip("Wer ist eingeteilt?", "Wer ist heute in meinem Team?")] };
  if (wen && hat("\\b(?:hat\\s+)?(?:verschlafen|verpennt)\\b")) return an("der Einsatzleitung", `${wen} hat verschlafen und kommt später`);
  if (!wen && (m = R("^(?:der\\s+|die\\s+)?(\\p{L}{2,}(?:\\s+\\p{L}{2,})?)\\s+(?:hat\\s+)?(?:verschlafen|verpennt)$").exec(t)) && !/^(?:ich|hab\w*|er|sie|wir|bin)(?![\p{L}])/iu.test(m[1])) return an("der Einsatzleitung", `${gross(m[1])} hat verschlafen und kommt später`);
  if (wen && hat("^(?:ich\\s+|wir\\s+)?brauch\\w*\\s+(?:einen\\s+|noch\\s+)*ersatz\\s+(?:für|von)\\b")) return `Wer kann für ${wen} einspringen?`;
  if ((m = R("^(?:bitte\\s+)?(?:schickt?|gebt?|gib)\\s+(?:mir|uns)\\s+(?:bitte\\s+)?(?:noch\\s+)?(\\d{1,2}|ein\\w*|zwei|drei|vier)\\s+(?:leute|mann|männer|helfer|mehr)\\b").exec(t))) return `Ich brauche noch ${m[1]} ${/^ein/iu.test(m[1]) ? "Mann" : "Leute"} ${tag || "heute"}`;
  if (hat("^wer\\s+(?:hat|darf)\\b.*\\b(?:bagger|radlader|kran|stapler|zweiwege\\w*|motorsäge|sipo|sakra|führer)\\s*(?:schein|fahren|bedienen|ausbildung|nachweis)?$") && hat("schein|darf|nachweis|ausbildung")) return { kopf: "Nachweise und Scheine sehen Verwaltung und Geschäftsführung, nicht dieses Profil.", frage: "Soll ich dort fragen?", chips: [chip("Ja, fragen", `Frag die Verwaltung: ${gross(t)}?`)] };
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
  if (hat("^(?:wir\\s+(?:haben|ham)|alle)\\b.*(?:\\b|\\B(?=[äöüÄÖÜ]))(?:stunden?\\s+länger|länger\\s+gemacht|überstunden|von\\s+\\d{1,2}(?::\\d{2})?\\s*(?:uhr\\s*)?bis\\s+\\d{1,2})\\b") || hat("^stunden\\s+(?:von\\s+\\p{L}+|für\\s+alle|fürs\\s+team)\\s+(?:eintragen|melden)$")) return { kopf: "Seine Stunden trägt jeder in seiner App unter „Stunden“ ein. Für andere trage ich nichts ein.", frage: "Soll ich es der Einsatzleitung schreiben?", chips: [chip("Ja, schreiben", an("der Einsatzleitung", `${t}, bitte die Stunden prüfen`))] };
  //  er selbst
  const EIGEN = { kopf: "Deine eigenen Stunden und Schichten stehen in deiner Mitarbeiter-App. Zu diesem Konto finde ich keine Personalakte.", frage: "Soll ich die Verwaltung fragen?", chips: [chip("Ja, fragen", `Frag die Verwaltung: ${gross(t)}?`)] }, selbst = (x) => (bekannt ? x : EIGEN);
  {
    const w = (m = R(`(?:^|\\s)(${WANN})(?![\\p{L}])`).exec(t)) ? m[1].toLowerCase().replace(/\p{L}*(?:tag|woche|monat)$/u, (x) => gross(x)) : "";
    if (hat("^wie\\s*viele?\\s+(?:stunden|std)\\s+(?:hab\\w*|hatte)\\s+ich\\b") || hat("^meine\\s+stunden$")) return selbst(`Wie viele Stunden hat ${ich} ${w || "diesen Monat"}?`);
    if (hat("^(?:was|wo)\\s+(?:hab\\w*|arbeite|bin|muss|soll|schaff\\w*)\\s+ich\\b") && w && !hat("\\b(?:gemacht|gearbeitet|offen|vergessen|noch|tun|erledigen)\\b")) return selbst(`Welche Schichten hat ${ich} ${w}?`);
    if (hat("^wann\\s+(?:krieg\\w*|bekomm\\w*|kommt|gibts?|gibt\\s+es)\\b.*\\b(?:geld|lohn|gehalt)$")) return { kopf: "Deine Lohnabrechnung steht in deiner Mitarbeiter-App, im Profil.", frage: "Soll ich die Verwaltung fragen?", chips: [chip("Ja, fragen", "Frag die Verwaltung: Wann kommt mein Lohn?")] };
    if (hat("^ich\\s+komme?\\s+(?:(?:heute|morgen)\\s+)?(?:(?:\\d+|eine\\w*|zwei|halbe|ne)\\s+(?:halbe\\s+)?(?:minuten|min|stunden?)\\s+)?(?:zu\\s+spät|später)$")) return an("der Einsatzleitung", t);
  }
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
  if ((m = R("^(?:bitte\\s+)?(?:allen|alle|meinem\\s+team|dem\\s+team|(?:der\\s+)?gruppe)\\s+schreiben[\\s,:]+(.{3,})$").exec(t))) return `Schick meinem Team eine Nachricht: ${gross(m[1])}`;
  if ((m = R("^(?:(?:ich|wir)\\s+)?brauch\\w*\\s+(?:noch\\s+)?(?:einen\\s+)?(150er|100er|200er|sakra|sipo|bediener)(?:\\s+für)?(?:\\s+" + TAG + ")?$").exec(t))) return an(E, `Wir brauchen ${tag || "heute"} noch einen ${({ "150er": "Sakra", "100er": "Sipo", "200er": "Helfer" })[m[1].toLowerCase()] || gross(m[1].toLowerCase())}`);
  if (wen) {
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
  if (hat("\\b(?:schwellen?|schienen?|weichen?|kabel|leitung\\w*|rohr|fundament|masten?|schweißnaht|gleis|oberleitung|signalkabel)\\b") && hat("\\b(?:gerissen|gebrochen|defekt|kaputt|durchtrennt|getroffen|beschädigt|locker|verbogen|abgerissen|durchgeschnitten)\\b")) return an(Q, t);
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
