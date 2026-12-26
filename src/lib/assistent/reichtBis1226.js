// WILY · « bis wann reicht … ? » : nur die Form der Frage (Z1, 26.12.2026). Die Antwort steht in wissen/fragen/leser/materialReicht1226.js. PUR.
/** Fragt der Satz nach dem Tag, bis zu dem es reicht ? */
export const fragtReichtBis = (s) => /(?:^|[^\p{L}])(?:reich(?:t|en)|langt|langen)(?!\p{L})/iu.test(s) && /(?:^|[^\p{L}])(?:bis\s+wann|wie\s+lange?|bis\s+zu\s+welchem\s+tag|wann\s.*(?:nicht|nimmer))(?!\p{L})|(?:reich(?:t|en)|langt|langen)\s+(?:noch\s+)?bis[\s?.!]*$/iu.test(s);
