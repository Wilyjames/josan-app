/**
 * Z0 26.12.2026 : eine Frage, deren Fragewort nicht vorn steht. Aus « die Beule haben wir das der Versicherung schon gemeldet » wurde
 * die Karte « Meldung an die Versicherung », aus « haben wir dem schon eine Mahnung geschickt » eine Aufgabe.
 * Drei Zeichen genügen, jedes für sich : ein Fragewort hinter einem Verhältniswort (« an welchem Wochentag … »), ein Fragewort mitten im Satz,
 * dem gleich das Tuwort folgt (« … wer hat denn … »), und das umgestellte Tuwort mit seinem Fürwort (« haben die die … », « oder muss ich … »).
 * « Die Beule haben wir schon gemeldet » bleibt eine Aussage : dort fehlt das zweite Fürwort.
 */
const V = "(?:hat|ham|hab|haben|is|ist|sind|sin|war|waren|kommt|kommen|geht|gehen|fährt|fahren|läuft|laufen|melden|liegt|liegen|steht|stehen|fehlt|fehlen|kriegt|kriegen|muss|müssen|braucht|brauchen|hängt|passt|reicht)";
const P = "(?:der|die|das|den|dem|es|er|sie|ihm|ihr|ihnen)";
const VORN = /^\s*(?:(?:sag|ähm?|also|so|du|ja)\s+(?:mal\s+)?(?:wily\s+)?)*(?:an|in|auf|bei|für|mit|seit|bis|von|zu|aus)\s+(?:welche[mnrs]?|wen|wem|was|wann)\s/iu;
const MITTEN = new RegExp(`\\s(?:wer|wen|wem|wann|wo|wohin|wie\\s?viele?|wie\\s+lange|welche[mnrs]?(?:\\s\\p{L}+)?|warum|wieso)\\s+${V}\\s+(?:denn|da|das|eigentlich|noch|schon|wir|${P})(?!\\p{L})`, "iu");
const DREH = new RegExp(`\\s${V}\\s+(?:(?:die|der|sie|er)\\s+${P}|(?:wir|ich)\\s+${P}(?=\\s+(?:schon|eigentlich|denn|noch|mal|jetzt|überhaupt|der|die|den|dem)\\s))\\s+(?:.*\\s)?(?:schon|eigentlich|denn|noch|wieder|endlich|jetzt|überhaupt)(?!\\p{L})`, "iu");
const ODER = new RegExp(`\\soder\\s+(?!fahren|fährt)${V}\\s+(?:ich|es|da|wir|man|${P})(?!\\p{L})`, "iu");
const GIBTS = /^\s*(?:gibts|gibt's|gibt\s+es|gab\s+es|gabs|ham\s+(?:mir|wir)|haben\s+wir)\s/iu;
/** Ein Tun vorn, ein « bitte », ein « soll » : ein Auftrag bleibt ein Auftrag. */
const TUT = /(?:^|\s)(?:bitte|soll(?:en|te|st)?|kannst|könntest|würdest|trag|setz|mach|nimm|gib|lösch|schick|schreib|erfass|bestell|melde|buch|notier|änder|erinner|frag|leg|verschieb|storniere?|genehmige?)(?!\p{L})/iu;
/** « Gestern Pause bei wem nich eingetragn » : im Telegramm fehlt das Tuwort. */
const BEI_WEM = /\s(?:bei|von|mit|für)\s+(?:wem|wen)\s/iu;
export const fragtMitten = (satz) => { const s = String(satz || "").trim(); return !!s && !TUT.test(s) && (VORN.test(s) || GIBTS.test(s) || MITTEN.test(s) || DREH.test(s) || ODER.test(s) || BEI_WEM.test(s)); };
