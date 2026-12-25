// ============================================================
//  KURZ GESAGT AUF DER BAUSTELLE (MA-3, 25.12.2026). PUR. « stehn vor verschlossenem tor », « ruf chef an », « wie lang muss ich morgen », « passt ».
//  Aus eigenen Listen in Alltagsdeutsch ; jede Regel ist eine Art zu reden, nicht ein Satz. Heraus kommt der Satz, den Karte oder Antwort schon kennt, oder eine Rückfrage mit Knöpfen.
//  maMeint1225.js ruft das zuerst. Ein Zug im Gleis geht vor allem anderen.
// ============================================================
const TAG = "(?:heute|morgen|übermorgen|(?:am\\s+)?(?:nächsten\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|(?:am\\s+)?wochenende|nächste\\s+woche)";
const GEBAUT = new Map(), R = (t) => { let r = GEBAUT.get(t); if (!r) { r = new RegExp(t, "iu"); if (GEBAUT.size < 400) GEBAUT.set(t, r); } return r; }, gross = (s) => `${s.slice(0, 1).toUpperCase()}${s.slice(1)}`;
const wann = (t) => { const m = R(`(?:^|\\s)(${TAG})(?![\\p{L}])`).exec(t); return !m ? "" : /^(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|wochenende)$/iu.test(m[1]) ? `am ${gross(m[1].toLowerCase())}` : m[1].toLowerCase().replace(/\p{L}+tag$/u, gross).replace("wochenende", "Wochenende"); };
const chip = (text, frage = text) => ({ text, frage });

const frageWortAm = (t) => /^(?:darf|wer|wie|was|wo|wann|warum|wieso|ist|gibt)(?![\p{L}])/iu.test(t);
/** Ein Zug fährt, wo gesperrt sein soll : erst alle raus, dann reden. Gilt für jeden, auch im Büro (unterwegs.js). */
export function zugGefahr(roh, { melden = true } = {}) {
  const t = String(roh || "").trim().replace(/[\s.!]+$/u, ""), hat = (x) => R(x).test(t); if (!t || t.length > 200 || /\?$/u.test(t)) return null;
  const faehrt = "(?:kommt|fährt|fahrt|faehrt|kam|gefahren|gekommen|durch\\w*)", sperre = "(?:trotz|obwohl|gesperrt\\w*|sperrung|unser\\w*\\s+gleis|baugleis)";
  const zug = hat(`\\bzug\\b.*\\b${faehrt}`) || hat(`\\b${faehrt}.*\\bzug\\b`); if (!zug || hat("\\b(?:mit\\s+dem\\s+zug|mit\\s+zug|verpasst|später|wann|wie|ob|verspätung|falls|wenn|bahnhof|heim|hause|keiner?|nicht\\s+mehr)\\b")) return null;
  if (!hat(`\\b${sperre}\\b`) && !hat("^(?:achtung\\s+)?(?:da\\s+|es\\s+)?(?:kommt|fährt)\\s+(?:gerade\\s+|jetzt\\s+|da\\s+)?(?:ein|n|der|nen)\\s+zug(?:\\s+(?:im|auf\\s+dem)\\s+gleis)?$")) return null;
  return { kopf: "Alle sofort raus aus dem Gleis! Sag es gleich der Sicherungsaufsicht vor Ort. Ist jemand in Gefahr oder verletzt: 112 anrufen.", frage: melden ? "Wenn alle sicher stehen:" : "Ist jemand verletzt?", chips: [...(melden ? [chip("Problem melden", `Problem auf der Baustelle: ${gross(t)}`)] : []), chip("Jemand ist verletzt", "Jemand ist verletzt")] };
}

/** Dank, « passt », « vergiss es », Notruf und Verbandskasten : gleich für Mitarbeiter und Teamleiter. */
export function plausch(t) {
  const hat = (x) => R(x).test(t);
  if (hat("^(?:(?:ja|jo|joa|na|super|gut|okay|ok|alles|dann|danke|ist|is)[\\s,]+)*(?:passt|alles\\s+klar|alles\\s+gut|geht\\s+klar|in\\s+ordnung|verstanden|klar|top|perfekt|läuft|passt\\s+schon)(?:[\\s,]+(?:danke|chef|so|schon))?$")) return { kopf: "Alles klar. Wenn noch etwas ist, schreib mir einfach.", frage: null, chips: [] };
  if (hat("^(?:vielen\\s+)?(?:danke|dank)(?:\\s+(?:dir|schön|sehr|euch|wily))+$") || hat("^(?:super|klasse|prima|cool|spitze|geil|stark|gut\\s+gemacht)(?:\\s+danke)?$")) return { kopf: "Gern.", frage: null, chips: [] };
  if (hat("^(?:sorry[\\s,]+)?(?:falsch\\s+getippt|vergiss\\s+(?:es|das)|(?:nein[\\s,]+)?lass(?:\\s+(?:es|mal|gut\\s+sein))*|egal|schon\\s+gut|hat\\s+sich\\s+erledigt|erledigt)$")) return { kopf: "Gut, ich mache nichts.", frage: null, chips: [] };
  if (hat("^(?:die\\s+)?(?:notrufnummer|notruf|notfallnummer)$") || hat("^(?:nächstes|wo\\s+ist\\s+(?:das\\s+|ein\\s+)?(?:nächste\\s+)?)\\s*krankenhaus$") || hat("\\b(?:erste\\s*[- ]?\\s*hilfe\\s*[- ]?\\s*kasten|verbandskasten|verbandkasten|verbandszeug|pflaster)\\b") && !hat("\\b(?:auto|bus|wagen|kein\\w*|leer|fehlt)\\b")) return { kopf: "Notruf: 112.", mehr: ["Wo Verbandskasten und Krankenhaus sind, steht nicht in der App. Frag die Sicherungsaufsicht vor Ort."], frage: "Ist jemand verletzt?", chips: [chip("Ja, verletzt", "Jemand ist verletzt")] };
  return null;
}
/** t : ohne Satzzeichen am Ende ; voll : der ganze Satz, mit « Aufsicht: … ». → null · { satz } · { kopf, frage, chips } */
export function bauSatz(t, voll = t) {
  t = t.replace(/(^|\s)is(?=\s)/giu, "$1ist");
  const hat = (x) => R(x).test(t), satz = (x) => ({ satz: x }), tag = wann(t); let m;
  if ((m = R("^(?:schreib|sag|gib|melde?)\\w*\\s+(?:bitte\\s+)?(?:der|die|meiner)\\s+(?:sicherungs)?aufsicht(?:\\s+bescheid)?\\s*[:,]?\\s*(?:dass\\s+)?(.{3,})$").exec(voll)) && !hat("\\b(?:verletzt|unfall|112|blut\\w*)\\b")) return { kopf: "Der Aufsicht selbst kann ich nicht schreiben. Sag es ihr bitte vor Ort.", frage: "Soll ich es zusätzlich der Einsatzleitung schreiben?", chips: [chip("Ja, der Einsatzleitung", `Schreib der Disposition: ${gross(m[1])}`)] };
  if (/:\s/u.test(voll)) return null;
  { const z = zugGefahr(t); if (z) return z; }
  if (hat("^wie\\s*lang\\w*\\s+(?:muss|soll|darf|geht|gehts|geht's|arbeite|arbeiten|schaff\\w*|mach\\w*|haben|dauert)\\b") && !hat("\\b(?:pause|urlaub|krank\\w*|fahrt|fahren|fahre|weg|geld|schulung|warten|ausweis|schein|gilt|gültig|vertrag|sperrung|sperrpause|baustelle|projekt|miete|unterkunft|hotel|karte|antrag)\\b")) return satz(`Wie lange muss ich ${tag || "heute"} arbeiten?`);
  if (hat("^ab\\s+wann\\s+hab\\w*\\s+ich\\s+(?:" + TAG + "\\s+)?(?:frei|schluss|feierabend)$") || hat("^wann\\s+(?:hab\\w*|bin|komm\\w*)\\s+ich\\s+(?:" + TAG + "\\s+)?(?:frei|raus|schluss|fertig|heim|nach\\s+hause|zu\\s+hause)$")) return tag ? satz(`Wie lange muss ich ${tag} arbeiten?`) : { kopf: "Meinst du heute oder die nächsten Tage?", frage: "Tippe an, was du meinst.", chips: [chip("Feierabend heute", "Wie lange muss ich heute arbeiten?"), chip("Freies Wochenende", "Muss ich am Wochenende arbeiten?")] };
  if (hat("^(?:wir\\s+|ich\\s+)?(?:(?:sind|bin)\\s+)?(?:jetzt\\s+|soweit\\s+)?fertig\\s+hier$")) return satz("Feierabend melden");
  if (hat("^wer\\s+(?:ist|is|isn|sind|is\\s+denn|ist\\s+denn|ist\\s+noch)\\s+(?:" + TAG + "\\s+)?(?:alles\\s+|noch\\s+|mit\\s+)*(?:dabei|da|mit|eingeteilt)(?:\\s+" + TAG + ")?$") || hat("^wer\\s+isn\\b.*\\b(?:dabei|da|mit)\\b") || hat("^wer\\s+(?:ist|is|macht)\\s+(?:" + TAG + "\\s+)?(?:der\\s+|die\\s+)?(?:sipo|sakra|sicherungsposten|sicherungsaufsicht|aufsicht|helfer|bediener)(?:\\s+" + TAG + ")?$")) return satz(`Mit wem arbeite ich ${tag || "heute"}?`);
  if (hat("^(?:welches|was\\s+für\\s+ein)\\s+(?:auto|fahrzeug|bus|wagen)\\b") && tag && !hat("\\b(?:kaputt|gehört|steht|habe?|fahre?)\\b")) return satz(`Mit welchem Auto fahre ich ${tag}?`);
  if (hat("^(?:kann|könnte|holt|nimmt)\\s+(?:mich\\s+)?(?:einer|jemand|wer|mich)\\b.*\\b(?:abholen|abholt|mitnehmen|mit|ab)$")) return { kopf: "Du suchst eine Mitfahrt.", frage: "Was möchtest du?", chips: [chip("Wer holt mich ab?", `Wer holt mich ${tag ? `${tag} ` : ""}ab?`), chip("Im Büro fragen", `Schreib der Disposition: Kann mich ${tag ? `${tag} ` : ""}jemand abholen?`)] };
  if (hat("^(?:sag|gib)\\s+(?:mal\\s+|bitte\\s+)*bescheid[\\s,]+(?:dass\\s+)?ich\\s+(?:bin\\s+)?(?:schon\\s+|jetzt\\s+)?(?:da|hier|angekommen|vor\\s+ort)(?:\\s+bin)?$") || hat("^(?:ich\\s+)?(?:bin|sind|wir\\s+sind)\\s+(?:jetzt\\s+|schon\\s+|endlich\\s+)*(?:am\\s+gleis|an\\s+der\\s+baustelle|auf\\s+(?:der\\s+)?baustelle|vor\\s+ort|angekommen)(?:\\s+angekommen)?$")) return satz("Ich bin vor Ort");
  if (hat("\\b(?:verschlossen\\w*|zu|abgeschlossen\\w*|geschlossen\\w*|zugesperrt)\\b") && hat("\\b(?:tor|tür|container|eingang|zufahrt)\\b") && !hat("\\?|\\b(?:mach|schließ\\w*|wann|wer|zimmer|hotel|wohnung)\\b") || hat("^(?:wir\\s+|ich\\s+)?(?:steh\\w*|komm\\w*)\\b.*\\b(?:nicht\\s+rein|vor\\s+verschlossenem\\s+tor)$")) return satz(`Problem auf der Baustelle: ${gross(t)}`);
  if (hat("^(?:meine?\\s+)?(?:warnweste|warnjacke|warnhose|weste|helm|sicherheitsschuhe|handschuhe|gehörschutz|schutzbrille|regenjacke|regenhose)\\s+(?:fehlt|fehlen)(?:\\s+(?:mir|noch))?$")) return satz(`Mein Anliegen: ${gross(t)}`);
  if (hat("\\b(?:selbst|selber|privat)?\\s*(?:bezahlt|ausgelegt|vorgestreckt)\\b") && hat("\\b(?:geld\\s+zurück|zurück\\w*|erstatt\\w*|wieder\\w*)\\b") && !hat("\\btank\\w*")) return satz(`Mein Anliegen: ${gross(t)}`);
  if (hat("^(?:ich\\s+)?hab\\w*\\s+(?:hier\\s+)?(?:noch\\s+)?(?:einen?|den|nen|ne|die|eine)\\s+(?:beleg|quittung|bon|rechnung|kassenzettel)$")) return { kopf: "Was für ein Beleg ist es?", frage: "Tippe an, was du meinst.", chips: [chip("Tankbeleg", "Lade meinen Tankbeleg hoch"), chip("Etwas anderes", "Mein Anliegen: Ich habe einen Beleg, den ich einreichen möchte")] };
  if (hat("^(?:ich\\s+)?(?:kann|könnte|würde|will|möchte|mag)\\s+(?:auch\\s+|gern\\w*\\s+)*(?:am\\s+)?wochenende\\s+(?:auch\\s+|gern\\w*\\s+)*(?:arbeiten|schaffen|kommen|ran)$")) return { kopf: "Gut. An welchem Tag kannst du?", frage: "Tippe den Tag an.", chips: [chip("Samstag", "Am Samstag kann ich arbeiten"), chip("Sonntag", "Am Sonntag kann ich arbeiten")] };
  if (hat("\\bw(?:lan|ifi|-lan)\\b") && !hat("\\b(?:kaputt|geht\\s+nicht|kein\\w*|langsam|funktioniert)\\b")) return { kopf: "Das WLAN-Passwort steht nicht in der App. Frag bitte in der Unterkunft.", frage: "Soll ich im Büro fragen?", chips: [chip("Ja, fragen", "Schreib der Disposition: Wie ist das WLAN-Passwort in der Unterkunft?")] };
  { const p = plausch(t); if (p) return p; }
  if (hat("^(?:ich\\s+)?(?:weiß|weis)\\s+(?:nicht|gar\\s+nicht)[\\s,]+wo\\s+ich\\s+(?:" + TAG + "\\s+)?(?:hin|hi)?\\s*(?:muss|soll)(?:\\s+hin)?$")) return satz(`Wo arbeite ich ${tag || "heute"}?`);
  if ((m = R("^(?:ich\\s+|i\\s+)?(?:bin|war)\\s+(?:heute\\s+)?(?:schon\\s+)?um\\s+(\\d{1,2}|fünf|sechs|sieben|acht|neun)e?(?:[:.](\\d{2}))?(?:\\s*uhr)?\\s+(?:da|hier|do|vor\\s+ort)(?:\\s+(?:gewesen|gwen|gwesen|gwä))?$").exec(t)) && hat("\\b(?:war|gewesen|gwen|gwesen)\\b")) return satz(`Melde meine Ist-Zeiten für heute: ab ${{ fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 }[m[1].toLowerCase()] || m[1]}${m[2] ? `:${m[2]}` : ""} Uhr`);
  if ((m = R("^(?:ich\\s+hab\\w*\\s+)?(?:(heute|gestern)\\s+)?bis\\s+(halb\\s+)?(\\d{1,2}|eins|zwei|drei|vier|fünf|sechs|sieben|acht)e?(?:\\s*uhr)?\\s+(?:gearbeitet|geschafft|gemacht)$").exec(t))) { const n = { eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8 }[m[3].toLowerCase()] || Number(m[3]), h = m[2] ? n - 1 : n, tags = h > 0 && h < 9 && !/\d/u.test(m[3]) ? h + 12 : h; return satz(`Melde meine Ist-Zeiten für ${(m[1] || "heute").toLowerCase()} bis ${tags}:${m[2] ? "30" : "00"}`); }
  if (hat("^(?:wir|ich)\\s+hab\\w*\\s+(?:hier\\s+|noch\\s+|gar\\s+)*kein\\s+material(?:\\s+(?:da|hier|bekommen|mehr))?$")) return satz("Kein Material da");
  //  « bin um 9 da », « bin gleich da » : er ist noch NICHT da.
  if ((m = R("^(?:ich\\s+)?(?:bin|wir\\s+sind|sind)\\s+(?:erst\\s+)?(um\\s+\\d{1,2}(?:[:.]\\d{2})?(?:\\s*uhr)?|gegen\\s+\\d{1,2}(?:\\s*uhr)?|in\\s+(?:\\d+|einer|ner|ein|fünf|zehn|zwanzig|halben|einer\\s+halben)\\s*(?:minuten|min|stunden?|std|h)?|gleich|bald)\\s+(?:erst\\s+)?da$").exec(t))) return satz(`Schreib der Disposition: Ich bin ${m[1]} da`);
  if ((m = R("^noch\\s+(\\d+)\\s*(?:km|kilometer|minuten|min)$").exec(t))) return satz(`Schreib der Disposition: Ich bin unterwegs, ${t.toLowerCase()}`);
  if (hat("^(?:ich\\s+)?(?:bin|komm\\w*)\\s+(?:ab\\s+)?" + TAG + "\\s+wieder(?:\\s+(?:da|arbeiten|zur\\s+arbeit))?$")) return satz(`Schreib der Disposition: ${gross(t.replace(/^(?=bin|komm)/iu, "Ich ").replace(/^ich komm\b/iu, "Ich komme"))}`);
  if (hat("^(?:hallo|hi|hey|moin(?:\\s+moin)?|servus|tach|tag|morgen|grüß\\s+gott|grüß\\s+dich|na)(?:\\s+wily)?$") && !/^morgen$/iu.test(t)) return { kopf: "Hallo! Was kann ich für dich tun?", frage: null, chips: [chip("Wo arbeite ich heute?"), chip("Wo arbeite ich morgen?")] };
  if (hat("^(?:(?:hallo|hey|moin|tach|servus)\\s+)?(?:was|wat)\\s+(?:liegt|steht)\\s+(?:heute\\s+)?an(?:\\s+heute)?$")) return satz("Was ist für mich offen?");
  if (hat("^(?:hey\\s+|hallo\\s+)?(?:wily\\s+)?(?:was\\s+kannst\\s+du(?:\\s+(?:alles|so|eigentlich))*|(?:kannst\\s+du|kannste)\\s+(?:mir|wir)\\s+(?:mal\\s+)?helfen|(?:ich\\s+)?(?:brauch\\w*)\\s+(?:mal\\s+|deine\\s+)*hilfe)$")) return { kopf: "Ich helfe dir: deine Schichten, Stunden, Urlaub, Krankmeldung, Tankbeleg, oder eine Nachricht ans Büro. Schreib einfach, was du brauchst. Ist jemand verletzt: 112 anrufen.", frage: "Zum Beispiel:", chips: [chip("Wo arbeite ich morgen?"), chip("Ich brauche Urlaub"), chip("Jemand ist verletzt")] };
  if (hat("^(?:ich\\s+)?(?:will|möchte|brauch\\w*)\\s+(?:jetzt\\s+)?(?:doch\\s+kein\\w*|kein\\w*)\\s+(?:urlaub|frei)(?:\\s+mehr)?$")) return satz("Storniere meinen Urlaub");
  if (hat("^(?:wo|wohin|wie|an\\s+wen)\\b.*\\b(?:krankschein|krankenschein|krankmeldung|attest|au)\\b(?:.*\\b(?:hin|abgeben|schicken|senden))?$") && !hat("\\bbis\\s+wann\\b") || hat("^(?:krankmeldung|krankschein|krankenschein|attest)\\s+(?:abgeben|schicken|senden|hochladen)$")) return satz("Hier ist mein Krankenschein");
  if (hat("^(?:schein|dokument|papiere?|foto)\\s+(?:schicken|senden|abgeben|hochladen)$")) return { kopf: "Was möchtest du schicken?", frage: "Tippe an, was du meinst.", chips: [chip("Krankenschein", "Hier ist mein Krankenschein"), chip("Tankbeleg", "Lade meinen Tankbeleg hoch"), chip("Etwas anderes", "Mein Anliegen: Ich möchte ein Dokument schicken")] };
  if (hat("^(?:wer|wo)\\b.*\\bschlüssel$") && !hat("\\bverloren\\b")) return { kopf: "Wo der Schlüssel ist, steht nicht in der App.", frage: "Soll ich im Büro fragen?", chips: [chip("Ja, fragen", "Schreib der Disposition: Wer hat den Schlüssel?")] };
  if (hat("^(?:welcher|wo\\s+ist\\s+der)\\s+eingang$")) return satz("Wo ist der Treffpunkt?");
  if (hat("^(?:wie\\s*viele?\\s+|krieg\\w*\\s+ich\\s+|bekomm\\w*\\s+ich\\s+|wann\\s+(?:kommen|kommt)\\s+)?(?:die\\s+|meine\\s+)?(?:spesen|auslöse|fahrgeld|kilometergeld|fahrtkosten|verpflegungsgeld)(?:\\s+(?:krieg\\w*|bekomm\\w*)\\s+ich)?$")) { const w = gross(/spesen|auslöse|fahrgeld|kilometergeld|fahrtkosten|verpflegungsgeld/iu.exec(t)[0].toLowerCase()); return { kopf: `Ob und wie viel ${w} du bekommst, steht in deiner Lohnabrechnung, im Profil.`, frage: "Soll ich die Verwaltung fragen?", chips: [chip("Ja, fragen", `Mein Anliegen: Ich habe eine Frage zu: ${w}`)] }; }
  if (hat("^(?:da|mir|es)\\s+fehlt\\s+(?:mir\\s+|noch\\s+)*(?:geld|lohn)$") || hat("^(?:ich\\s+)?hab\\w*\\s+(?:zu\\s+wenig|weniger)\\s+(?:geld\\s+|lohn\\s+)?(?:bekommen|gekriegt)$")) return satz(`Mein Anliegen: ${gross(t)}, bitte meinen Lohn prüfen`);
  if (hat("^(?:kündigung|ich\\s+(?:kündige|höre?\\s+(?:hier\\s+)?auf)|(?:ich\\s+)?(?:will|möchte|werde)\\s+(?:hier\\s+)?(?:kündigen|aufhören))$")) return satz("Mein Anliegen: Ich möchte kündigen");
  if (hat("^(?:meine\\s+)?überstunden\\s+(?:abfeiern|auszahlen|ausbezahlen|ausgezahlt|frei\\s*nehmen)$") || hat("^(?:ich\\s+)?(?:will|möchte|kann\\s+ich)\\s+(?:meine\\s+)?überstunden\\s+(?:abfeiern|auszahlen|ausbezahlt|ausgezahlt)\\b")) return satz(`Mein Anliegen: ${/aus/iu.test(t) ? "Ich möchte Überstunden ausgezahlt bekommen" : "Ich möchte Überstunden abfeiern"}`);
  if (hat("^(?:schon\\s+wieder|immer)\\s+(?:nur\\s+)?(?:nacht\\w*|spät\\w*|früh\\w*|wochenende)$") || hat("^(?:die\\s+)?schicht\\s+(?:ist\\s+)?(?:zu\\s+lang|zu\\s+viel)$")) return satz(`Schreib der Disposition: ${gross(t)}`);
  const buero = (x = t) => satz(`Schreib der Disposition: ${gross(x)}`), anliegen = (x = t) => satz(`Mein Anliegen: ${gross(x)}`), haus = (x = t) => satz(`In der Unterkunft gibt es ein Problem: ${gross(x)}`), problem = () => satz(`Problem auf der Baustelle: ${gross(t)}`);
  //  krank : zurücknehmen, verlängern, und was keine Krankmeldung ist
  if (hat("\\b(?:doch\\s+nicht|nicht\\s+mehr|gar\\s+nicht)\\s+krank\\b") || hat("\\b(?:verschrieben|vertippt|aus\\s+versehen|irrtum|falsch)\\b.*\\bkrank\\w*") || hat("\\bkrank\\w*\\b.*\\b(?:zurück\\w*|war\\s+ein\\s+(?:fehler|irrtum)|aus\\s+versehen|stornier\\w*)\\b")) return satz("Storniere meine Krankmeldung");
  if ((m = R("^(?:(?:ich\\s+)?bin\\s+|ich\\s+)?(?:noch\\s+)?(?:für\\s+)?(\\d{1,2}|eine?|zwei|drei|vier|fünf|sechs)\\s+(tage?|wochen?)\\s+(?:lang\\s+)?krank(?:geschrieben|gemeldet)?$").exec(t))) { const n = { ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6 }[m[1].toLowerCase()] || Number(m[1]); return satz(`Doktor sagt noch ${/^w/iu.test(m[2]) ? n * 7 : n} Tage`); }
  if (hat("\\b(?:arzt|doktor)\\b.*\\bkeine?\\s+(?:nacht\\w*|schwer\\w*|heben)\\b")) return anliegen();
  if (hat("\\b(?:schwanger|elternzeit|mutterschutz|kriege?n?\\s+(?:ein\\s+)?(?:kind|baby)|bekomme?n?\\s+(?:ein\\s+)?(?:kind|baby)|teilzeit|weniger\\s+arbeiten)\\b") && !hat("\\bkrank\\w*\\b")) return anliegen();
  //  der Plan
  if (hat("^(?:hab\\w*|arbeite|hätte)\\s+ich\\s+" + TAG + "\\s+(?:überhaupt\\s+)?(?:was|etwas|arbeit|dienst|schicht)$") || hat("^(?:fällt|ist|is|findet)\\s+(?:die\\s+schicht\\s+|die\\s+arbeit\\s+|es\\s+)?" + TAG + "\\s+(?:die\\s+schicht\\s+|die\\s+arbeit\\s+)?(?:aus|abgesagt|statt)$") || hat("^(?:fällt|ist|findet)\\s+(?:die\\s+)?(?:schicht|arbeit)\\s+" + TAG + "\\s+(?:aus|abgesagt|statt)$")) return satz(`Arbeite ich ${tag}?`);
  if (hat("^(?:warum|wieso|weshalb)\\b.*\\b(?:nicht\\s+im\\s+plan|nicht\\s+eingeteilt|keine\\s+schicht\\w*)\\b") || hat("^(?:ich\\s+)?(?:bin|steh\\w*)\\s+(?:gar\\s+)?nicht\\s+(?:eingeteilt|im\\s+plan)$")) return { kopf: "Warum du nicht eingeteilt bist, steht nicht in der App.", frage: "Was möchtest du?", chips: [chip("Meine nächste Schicht", "Wann ist meine nächste Schicht?"), chip("Im Büro fragen", `Schreib der Disposition: ${gross(t)}`)] };
  if (hat("^(?:warum|wieso)\\s+bin\\s+ich\\b.*\\ballein\\b")) return satz(`Mit wem arbeite ich ${tag || "heute"}?`);
  if (hat("^was\\s+hat\\s+sich\\s+(?:im\\s+plan\\s+)?geändert$") || hat("^(?:der\\s+|mein\\s+)?plan\\s+hat\\s+sich\\s+geändert$")) return satz("Was ist neu in meinem Plan?");
  //  die Baustelle
  if (hat("\\b(?:stromkabel|kabel|leitung)\\b.*\\b(?:offen|blank|lose)\\b") || hat("\\bfast\\s+(?:getroffen|erwischt|erschlagen)\\b") || hat("^(?:das\\s+)?signal\\s+(?:geht\\s+nicht|ist\\s+aus|kaputt)")) return problem();
  if (hat("\\b(?:abgeben|zurückgeben|zurückbringen)\\b") && hat("\\b(?:lampe\\w*|funkgerät\\w*|material|werkzeug|weste|helm|horn|signalhorn|bohrmaschine|flex)\\b")) return satz(`Ich möchte Material zurückgeben: ${gross((/lampe\w*|funkgerät\w*|material|werkzeug|weste|helm|horn|signalhorn|bohrmaschine|flex/iu.exec(t) || ["Material"])[0])}`);
  if (hat("\\bgefunden$") && !hat("\\bnicht\\s+gefunden\\b") && !frageWortAm(t)) return buero(/^ich\b/iu.test(t) ? t : `Ich ${t}`);
  //  Fahrt, Auto, Papiere
  if (hat("^wann\\s+(?:fahren\\s+wir|geht\\s+es|gehts|fahre\\s+ich|können\\s+wir)\\s+(?:" + TAG + "\\s+)?(?:wieder\\s+)?(?:heim|zurück|nach\\s+hause)$")) return { kopf: "Wann ihr zurückfahrt, steht nicht in der App.", frage: "Soll ich im Büro fragen?", chips: [chip("Ja, fragen", `Schreib der Disposition: ${gross(t)}?`)] };
  if (hat("\\b(?:geblitzt|blitzer|strafzettel|knöllchen|bußgeld)\\b")) return anliegen();
  if (hat("^(?:die\\s+)?(?:motorlampe|motorleuchte|warnleuchte|kontrollleuchte)\\s+(?:ist\\s+|geht\\s+)?an$")) return satz(`Am Auto leuchtet die Warnlampe: ${gross(t)}`);
  if (hat("^(?:den\\s+|mein\\w*\\s+|hab\\s+)*(?:tankbon|tankbeleg|tankquittung|tankzettel)\\s+(?:verloren|weg)$")) return buero();
  if (hat("\\bführerschein\\b") && hat("\\b(?:weg|verloren|entzogen|abgegeben|kein\\w*|geklaut)\\b") && !frageWortAm(t)) return anliegen();
  if (hat("^führerschein\\s*(?:kontrolle|gültig|ablauf)$")) return satz("Läuft mein Nachweis Führerschein ab?");
  if (hat("\\bnavi\\b.*\\b(?:findet|kennt)\\b.*\\bnicht\\b")) return satz("Wie ist die Adresse der Baustelle?");
  if (hat("^(?:ich\\s+)?bin\\s+(?:am|im|auf\\s+dem)\\s+falschen\\s+\\p{L}+$")) return buero(/^ich\b/iu.test(t) ? t : `Ich ${t}`);
  if (hat("^(?:push|benachrichtigung\\w*|meldung\\w*|glocke)\\s+(?:kommt|kommen|geht|gehen|funktionier\\w*)\\s+nicht$")) return anliegen("Die Benachrichtigungen kommen bei mir nicht an");
  //  Unterkunft
  if (hat("\\b(?:mitbewohner|zimmernachbar|zimmerkollege|bettwäsche|handtücher|einzelzimmer|matratze|bett)\\b") && !hat("\\bbrauch\\w*\\b") && !frageWortAm(t)) return haus();
  if (hat("\\bzimmer\\s+(?:tauschen|wechseln)\\b")) return haus();
  if (hat("\\b(?:hotel|pension|vermieter)\\b.*\\b(?:keine\\s+reservierung|nichts\\s+(?:gebucht|reserviert)|weiß\\s+von\\s+nichts)\\b")) return buero();
  if (hat("^(?:ab\\s+|bis\\s+)?wann\\b.*\\b(?:check\\s?-?in|check\\s?-?out|einziehen|ausziehen|raus\\s+aus\\s+(?:dem|der)\\s+(?:zimmer|wohnung|hotel))\\b")) return satz("Wie lange habe ich die Unterkunft?");
  //  unterwegs, Verspätung
  if ((m = R("^(?:ich\\s+)?brauch\\w*\\s+(?:noch\\s+)?(\\d{1,3}|zehn|zwanzig|dreißig|eine?|eine\\s+halbe)\\s*(minuten|min|stunden?)$").exec(t))) return satz(`Ich komme ${m[1]} ${/^st/iu.test(m[2]) ? m[2] : "Minuten"} später`);
  if (hat("^(?:mein\\s+|der\\s+|die\\s+|unser\\s+)?(?:zug|bahn|s-bahn|bus|flug)\\s+(?:fällt\\s+aus|ist\\s+ausgefallen|kommt\\s+nicht|steht)$")) return buero(`Ich komme später, ${t.replace(/^(?=bahn|s-bahn)/iu, "die ").replace(/^(?=zug|bus)/iu, "der ")}`);
  if (hat("^(?:ich\\s+)?fahr\\w*\\s+(?:jetzt|gleich|gerade)\\s*(?:los|ab)?$")) return satz("Ich bin losgefahren");
  if (hat("^(?:hömma|hör\\s+mal|ey|du|sag\\s+mal|sorry|wily)[\\s,]+ich\\s+komme?\\s+(?:was\\s+|etwas\\s+|bisschen\\s+)?später$") || hat("^(?:ich\\s+)?komme?\\s+zu\\s+spät$")) return satz("Ich komme später");
  if (hat("\\b(?:fahrkarte|bahnticket|zugticket|deutschlandticket|das\\s+ticket)\\b")) return anliegen();
  //  Kontakt
  if ((m = R("^ruf\\w*\\s+(?:den\\s+|die\\s+|mal\\s+)*(\\p{L}{3,}(?:\\s+\\p{L}{3,})?)\\s+an$").exec(t)) && !R("^(?:mich|uns|chef|büro|bitte|dispo\\w*|einsatzleit\\w*|verwaltung|teamleiter|krankenwagen|notarzt|polizei|112|jemand|disponent\\w*)$").test(m[1])) return { kopf: "Anrufen musst du selbst.", frage: `Soll ich ${gross(m[1])} schreiben?`, chips: [chip("Ja, schreiben", `Schreib ${gross(m[1])}: Ruf mich bitte an`)] };
  if (hat("^schreib\\w*\\s+(?:in[s\\s]\\s*|an\\s+(?:das\\s+)?|im\\s+)(?:das\\s+)?team\\b") && (m = R("\\bteam[\\s,:]+(?:dass\\s+)?(.{4,})$").exec(t))) return satz(`Schreib dem Team: ${gross(m[1])}`);
  if (hat("^wer\\s+hat\\s+(?:mich|uns)\\s+(?:da\\s+)?eingeteilt$") || hat("^wer\\s+ist\\s+(?:mein|unser)\\s+(?:disponent|disponentin|einsatzleiter\\w*)$")) return satz("Wen kann ich anrufen?");
  if (hat("^wo\\s+ist\\s+(?:das|dit|es)\\s+(?:hier|denn|genau)(?:\\s+(?:hier|denn|genau))*$") || hat("^wo\\s+genau\\s+ist\\s+(?:das|es)$")) return satz("Wie ist die Adresse der Baustelle?");
  //  Plan und Stunden
  if (hat("^hast\\s+du\\s+(?:mal\\s+)?mein\\w*\\s+(?:plan|schicht\\w*)$")) return satz("Welche Schichten habe ich diese Woche?");
  if (hat("^hast\\s+du\\s+(?:mal\\s+)?mein\\w*\\s+stunden$")) return satz("Wie viele Stunden habe ich diesen Monat?");
  if (hat("^muss\\s+ich\\b.*\\bfrüher\\s+(?:da\\s+sein|kommen|anfangen|los)$")) return satz(`Wann fange ich ${tag || "heute"} an?`);
  if (hat("^hab\\w*\\s+ich\\s+(?:genug|zu\\s+wenig)\\s+(?:ruhe\\w*|pause\\s+zwischen\\b.*)$")) return { kopf: "Ob deine Ruhezeit reicht, steht nicht in deiner App.", frage: "Soll ich die Einsatzleitung fragen?", chips: [chip("Ja, fragen", "Schreib der Disposition: Habe ich genug Ruhezeit zwischen meinen Schichten?")] };
  if (hat("^hab\\w*\\s+ich\\s+(?:zu\\s+viel|zu\\s+lange)\\s+(?:gearbeitet|geschafft)$")) return satz("Wie viele Überstunden habe ich?");
  if ((m = R("^(gestern|vorgestern|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch)\\s+fehlt(?:\\s+(?:noch|mir|bei\\s+mir))?$").exec(t))) return satz(`${gross(m[1])} fehlt in meinen Stunden`);
  if (hat("^(?:ich\\s+)?hab\\w*\\s+(?:eine\\s+|die\\s+)?falsche\\s+(?:zeit|stunden|uhrzeit)\\s+eingetragen$") || hat("^kann\\s+ich\\s+(?:die\\s+|meine\\s+)?(?:stunden|zeiten)\\s+(?:noch\\s+)?(?:ändern|korrigieren)$")) return satz("Zeit falsch eingetragen");
  if (hat("^(?:komme|darf|kann)\\s+ich\\s+(?:heute\\s+)?(?:noch\\s+|früher\\s+)?(?:nach\\s+hause|heim)$")) return satz("Wie lange muss ich heute arbeiten?");
  if ((m = R("^(?:sag|gib|melde?|schreib)\\w*\\s+(?:dem|der|am|den)\\s+(?:chef|büro|dispo\\w*|einsatzleit\\w*|teamleiter)\\s+(?:bescheid\\s+)?(?:dass\\s+)?(ich\\s+(?:bin|komme?)\\s+(?:gleich|bald|in|um|erst|später|noch)\\b.*)$").exec(t))) return buero(m[1]);
  //  « urlaub vom 4. bis 8. januar » : der Monat gilt für beide Tage
  if ((m = R("\\b(\\d{1,2})\\.?\\s*(?:bis|-)\\s*(?:zum\\s+)?(\\d{1,2})\\.?\\s+(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)\\b").exec(t)) && hat("\\burlaub\\b|\\bfrei\\b") && !frageWortAm(t)) { const n = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember".split("|").indexOf(m[3].toLowerCase()) + 1; return satz(`Ich möchte Urlaub vom ${m[1]}.${n}. bis ${m[2]}.${n}.`); }
  if (hat("^(?:ich\\s+)?(?:bin|kann)\\s+von\\s+\\p{L}+\\s+bis\\s+\\p{L}+\\s+nicht(?:\\s+(?:da|arbeiten|kommen))?$")) return buero(/^ich\b/iu.test(t) ? t : `Ich ${t}`);
  if (hat("^" + TAG + "\\s+(?:kann\\s+ich\\s+|komme?\\s+ich\\s+)?(?:erst\\s+ab|nur\\s+bis|nur\\s+ab|erst\\s+um)\\s+\\d{1,2}\\b")) return buero(hat("\\bich\\b") ? t : `Ich kann ${t}`);
  if ((m = R("^(kann\\s+ich\\b.*\\b(?:früher|später|eher)\\s+anfangen)\\s+zu\\s+arbeiten$").exec(t))) return satz(`${gross(m[1])}?`);
  if (hat("^(?:am\\s+|an\\s+)?(?:brückentag|silvester|neujahr|heiligabend|weihnachten|ostern|pfingsten|karneval|fasching)\\s+frei(?:\\s+(?:haben|bitte))?$")) return anliegen(`Ich möchte ${/^(?:am|an)\s/iu.test(t) ? "" : /^brücken/iu.test(t) ? "am " : "an "}${t.replace(/\s+(?:haben|bitte)$/iu, "")} haben`);
  //  Kommen, Gehen, Pause
  if (hat("^(?:ich\\s+)?(?:einstempeln|check\\s*-?\\s*in|einchecken|stempel\\s+(?:mich\\s+)?ein|melde?\\s+mich\\s+(?:jetzt\\s+)?an)$")) return satz("Ich bin vor Ort");
  if (hat("^(?:ich\\s+)?(?:ausstempeln|check\\s*-?\\s*out|auschecken|stempel\\s+(?:mich\\s+)?aus|melde?\\s+mich\\s+(?:jetzt\\s+)?ab)$")) return satz("Feierabend melden");
  if (hat("\\bvergessen\\b") && hat("\\b(?:abzumelden|auszuchecken|auszustempeln|anzumelden|einzustempeln|einzuchecken|mich\\s+einzutragen)\\b")) return tag && !/morgen/u.test(tag) ? satz(`Melde meine Ist-Zeiten ${tag}`) : { kopf: "Verstanden. Dann trag deine Zeit nach.", frage: "Für welchen Tag?", chips: [chip("Für heute", "Melde meine Ist-Zeiten für heute"), chip("Für gestern", "Melde meine Ist-Zeiten für gestern")] };
  if (hat("^(?:die\\s+)?pause\\s+(?:ist\\s+)?(?:fertig|vorbei|zu\\s+ende|rum)$")) return { kopf: "Verstanden. Die Pause musst du mir nicht melden.", frage: null, chips: [] };
  //  Freigabe des Gleises : das sagt nie die App
  if (hat("^(?:ist\\s+)?(?:das\\s+)?gleis\\s+(?:schon\\s+|jetzt\\s+)?frei$") || hat("^(?:dürfen|können|darf|kann)\\s+(?:wir|ich)\\s+(?:schon\\s+|jetzt\\s+)*(?:ins\\s+gleis|anfangen|aufs\\s+gleis|loslegen|an\\s+die\\s+schienen)$") || hat("^(?:ist|steht)\\s+(?:die\\s+)?(?:sperrung|sperrpause)\\s+(?:schon\\s+|jetzt\\s+)?(?:da|drin|frei)?$")) return { kopf: "Das sagt dir nur die Sicherungsaufsicht vor Ort. Geh erst ins Gleis, wenn sie es freigibt.", frage: null, chips: [] };
  if (hat("^wann\\b.*\\b(?:sperrpause|sperrung)\\b")) return { kopf: "Die Zeiten der Sperrung stehen nicht in deiner App.", frage: "Soll ich im Büro fragen?", chips: [chip("Ja, fragen", `Schreib der Disposition: ${gross(t)}?`)] };
  if (hat("^was\\s+ist\\s+(?:heute\\s+)?meine\\s+(?:aufgabe|funktion|arbeit)(?:\\s+heute)?$")) return satz("Welche Funktion habe ich heute?");
  if (hat("^wer\\s+(?:passt\\s+auf\\s+(?:mich|uns)\\s+auf|sichert\\s+(?:mich|uns))$") || hat("^wer\\s+ist\\s+(?:mein|unser|der)\\s+(?:sakra|sipo|sicherungsaufsicht)(?:\\s+heute)?$")) return satz("Mit wem arbeite ich heute?");
  if (hat("^wie\\s+komme?\\s+ich\\s+(?:da|dort|dahin|dorthin|zur\\s+baustelle|zum\\s+treffpunkt)(?:\\s+hin)?$")) return satz("Wie ist die Adresse der Baustelle?");
  if (hat("^(?:wo|wann)\\b.*\\blager\\b(?:\\s+(?:offen|auf|geöffnet))?$")) return { kopf: "Adresse und Zeiten vom Lager stehen nicht in deiner App.", frage: "Soll ich im Büro fragen?", chips: [chip("Ja, fragen", `Schreib der Disposition: ${gross(t)}?`)] };
  if (hat("\\bkreuz\\b.*\\bweh\\b") || hat("\\bkreuzschmerzen\\b|\\brückenschmerzen\\b")) return satz(`Ich bin ${tag || "heute"} krank`);
  //  Geld und Papiere, ein Wort
  if ((m = R("^(?:(?:wann|wo|wie\\s+viel|was)\\s+(?:kommt|ist|gibt\\s+es)\\s+(?:mein\\w*\\s+|das\\s+)?|(?:krieg\\w*|bekomm\\w*)\\s+ich\\s+(?:auch\\s+)?|brauch\\w*\\s+|mein\\w*\\s+)?(urlaubsgeld|weihnachtsgeld|bonus|prämie|kindergeld|brutto\\s+netto|sozialversicherungsnummer|sv-?nummer|arbeitszeugnis|zeugnis|lohnsteuerbescheinigung|verdienstbescheinigung)$").exec(t))) return anliegen(`Ich habe eine Frage: ${gross(m[1])}`);
  return null;
}
