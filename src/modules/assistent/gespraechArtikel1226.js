// WILY · ARTIKEL ODER FÜRWORT? (S2, 26.12.2026) — aufgerufen von gespraech1226.js. PUR.
// « wer hat den höchsten krankenstand », « wem gehört das projekt » : hier steht ein Artikel vor seinem Hauptwort. Diktiert ist alles klein, und ein Eigenschaftswort ist es immer ;
// der kleine Buchstabe danach beweist also nichts. Vorher wurde daraus « Wer hat den Bus 5 höchsten krankenstand? », sobald davor von Bus 5 die Rede war.
// Fürwort ist « der, die, das, den, dem » nur am Ende, vor einem kleinen Wort der Liste oder vor dem Verb, das den Satz schließt.
const klein = (s) => String(s || "").toLowerCase();
const KLEINWORT = /^(?:\d.*|schon|noch|heute|morgen|übermorgen|gestern|vorgestern|gerade|jetzt|denn|eigentlich|immer|nie|mal|auch|nur|wieder|bald|dann|danach|davor|vorher|nachher|zuletzt|zurzeit|momentan|aktuell|überhaupt|genau|ungefähr|insgesamt|alles?|was|etwas|nichts?|viel|mehr|oft|lange|hier|da|dort|dabei|dafür|hin|her|rein|raus|weg|zurück|los|ab|an|auf|aus|bei|beim|bis|für|gegen|im|in|ins|mit|nach|ohne|seit|um|unter|über|vom|von|vor|wegen|zu|zum|zur|als|wie|und|oder|am|ein|eine[nmrs]?|kein\p{L}*|diese[nmrs]?|letzte[nmrs]?|nächste[nmrs]?|der|die|das|den|dem|sein\p{L}*|ihr\p{L}*|uns|mir|mich|dir|dich|sich|ihm|ihn|es|er|sie|wir|ich|montags?|dienstags?|mittwochs?|donnerstags?|freitags?|samstags?|sonntags?|frei|krank|fertig|fällig|voll|leer|kaputt|offen|gültig|teuer|billig|zuständig|verfügbar|pünktlich|sauber|sicher|aktiv|bereit|möglich|richtig|falsch|neu|alt|allein|zusammen)$/u;
const HAUPTWORT = /^(?:(?:be|ge)(?:richt|wicht|rät|räte|räten|biet|schäft|halt|bot|sicht)|(?:ver|unter)(?:lust|dienst|kunft|schrift|halt|bot|merk\p{L}*))$/u;
const TUWORT = /^(?:(?:ab|an|auf|aus|bei|ein|frei|her|hin|los|mit|nach|rein|raus|um|vor|weg|zu|zurück)?ge\p{L}{2,}(?:t|en)|(?:ab|an|auf|aus|ein|mit|nach|vor|zu)?(?:be|ver|er|ent|zer|unter|über)\p{L}{2,}(?:t|en)|\p{L}+iert|\p{L}+ieren|(?:ab|an|auf|aus|ein|frei|her|hin|mit|nach|rein|raus|um|vor|weg|zu|zurück)?(?:fahren|machen|nehmen|haben|sehen|holen|bringen|zahlen|ändern|prüfen|geben|kommen|gehen|setzen|schicken|tauschen|fragen|rufen|kriegen|kosten|kostet|fährt|macht|kommt|geht|zahlt|sperren|löschen|kaufen|leihen|nutzen|brauchen|braucht|arbeiten|arbeitet|schlafen|schläft|wohnen|wohnt|stehen|steht|liegen|liegt|laufen|läuft|heißen|heißt|parken|tanken|buchen|melden|planen))$/u;
/** « hat der urlaub », « hat die geburtstag » : ein Hauptwort, das ohne Artikel steht ; davor ist es ein Fürwort. */
const OHNE_ARTIKEL = /^(?:urlaub|resturlaub|geburtstag|dienst|feierabend|überstunden|stunden|schulden|platz|zeit|schicht|nachtschicht|frühschicht)$/u, HAT = /(?:^|\s)(?:hat|haben|braucht|bekommt|kriegt|nimmt|macht)$/iu;

/** k : der Satz ; m : der Fund mit m[1] Abstand, m[2] Wort. */
export function istArtikel(k, m) {
  if (!m || !/^(?:die|das|der|den|dem)$/u.test(m[2])) return false;
  const w = klein(k.slice(m.index + m[0].length)).split(/\s+/u).map((x) => x.replace(/[?.!,;:]+$/u, "")).filter(Boolean);
  if (!w.length || KLEINWORT.test(w[0])) return false;
  if (OHNE_ARTIKEL.test(w[0]) && HAT.test(k.slice(0, m.index))) return false;
  const tut = (x) => TUWORT.test(x) && !HAUPTWORT.test(x);
  return !(tut(w[0]) && w.slice(1).every((x) => KLEINWORT.test(x) || tut(x)));
}
