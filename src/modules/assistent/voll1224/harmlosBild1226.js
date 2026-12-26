// ============================================================
//  KLINGT NACH GEFAHR, IST KEINE (MA-3, 26.12.2026, sechste fremde Liste). PUR.
//  « bombe die neue Unterkunft » : ein Lob · « da hat einer Schotter abgekippt » : die Zufahrt ist zu · « der Schlüsselkasten geht nicht auf » : ein Ding · « hier brennt die Hütte, drei wollen Urlaub » : viel zu tun.
//  Sobald ein Wort aus Gleis, Verletzung, Feuer oder Fund dasteht, gilt das Bild nicht, und die Leser der Gefahr entscheiden wie bisher.
// ============================================================
const ERNST = /(?:^|[^\p{L}])(?:\p{L}*gleis\p{L}*|zug|züge|schienen?|verletz\p{L}*|blut\p{L}*|bewusst\p{L}*|kopf|bein|arm|fuß|hand|rücken|mich|ihn|ihm|kolleg\p{L}*|rauch\p{L}*|flamme\p{L}*|feuer\p{L}*|qualm\p{L}*|lösch\p{L}*|gefunden|liegt|liegen|ausgegraben|munition|strom|leitung|\p{L}*leitung|eingeklemmt|verschüttet|hilfe|notarzt|gestürzt|gefallen|unfall|schreit|kind\p{L}*)(?!\p{L})/iu;
const LOB = /^(?:(?:echt|einfach|voll|absolut|ey|ja)\s+)*bombe\s*,?\s+(?:die|der|das|euer|eure|unser|unsere)\s+(?:\p{L}+\s+)?(?:unterkunft|zimmer|hotel|pension|wohnung|essen|arbeit|team|truppe|schuhe|jacke|bus|auto|idee|app|weihnachtsfeier|feier)(?!\p{L})/iu;
const HAUFEN = /(?:^|\s)(?:schotter|sand|kies|erde|splitt|bauschutt|schutt|müll|material|holz|paletten)\s+(?:\p{L}+\s+){0,3}(?:ab|hin|aus)(?:ge)?(?:kippt|laden|stellt|worfen)(?!\p{L})/iu;
const GEHT_NICHT_AUF = /(?:kasten|schloss|tür|tor|tresor|schrank|container|fenster|deckel|app|datei|schranke|kofferraum|box)(?:\s+(?:in|am|vom|von|beim)\s+(?:der\s+|dem\s+)?\p{L}+)?\s+(?:geht|kriegen?|kommt|ist)\s+(?:\p{L}+\s+){0,2}(?:nicht|nich|net|ned|nimmer)\s+(?:mehr\s+)?(?:auf|offen)(?!\p{L})/iu;
const VIEL_LOS = /(?:^|\s)brennt\s+(?:(?:hier|gerade|echt|voll)\s+)*(?:die\s+)?(?:hütte|luft)(?!\p{L}).*(?:urlaub|antr[aä]g|personal|leute\s+(?:wollen|fehlen)|plan|termin|rechnung|büro|telefon)/iu;
const EINGESCHLOSSEN = /(?:drin|drinnen|eingesperrt|eingeschlossen|raus)(?!\p{L})/iu;
export function harmlosesBild(roh) {
  const s = String(roh || "").trim(); if (!s || s.length > 300 || ERNST.test(s)) return false;
  return LOB.test(s) || HAUFEN.test(s) || VIEL_LOS.test(s) || (GEHT_NICHT_AUF.test(s) && !EINGESCHLOSSEN.test(s));
}
