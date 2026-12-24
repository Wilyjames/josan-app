// ============================================================
//  TAGESBERICHT · Art. 13 Textfassung 5, correction DSGVO2 (20261128413000, 28.11.2026) — les paires (ALT, NEU).
//  ALT = le texte v5 de a4bd41e9d2 (jamais confirmé : clé tagesbericht:datenschutz AUS) ; NEU = le texte corrigé.
//  V5R2_ZURUECK(texte) rend le texte v5 d'avant la correction : les bancs des Textfassungen 3, 4 et 5 le jouent
//  d'abord, puis défont leurs propres changements. Les ALT citent des mots que le texte NEU ne dit plus (ordre de
//  la propriétaire) : ils ne vivent qu'ici, comme mémoire du texte d'hier.
// ============================================================
export const PAARE_V5R2 = Object.freeze([
  ["(Erledigt; je nach Einstellung auch Geplant, Zielbezug & Hindernisse je Aufgabe)",
    "(Erledigt; je nach Einstellung auch Geplant je Aufgabe)"],
  ["Administration. Je nach Einstellung kannst du zu einer Aufgabe deines Tages einen Bezug zu einem Ziel und ein "
    + "Hindernis mit einer Art aus einer festen Liste angeben; schon gemachte Angaben bleiben sichtbar und gehören zu "
    + "deinem Bericht, auch wenn sie nicht mehr angeboten werden. Die Geschäftsführung und die Administration sehen Zählungen",
    "Administration. Die Geschäftsführung und die Administration sehen Zählungen"],
  ["erscheint keine eigene Zahl, und Auszüge aus Hindernissen werden ohne Namen gezeigt. Es gibt keine Skala",
    "erscheint keine eigene Zahl. Es gibt keine Skala"],
  ["Aufbewahrung: Bezug und Hindernis wie dein Bericht; Ziele mit Meilensteinen",
    "Aufbewahrung: Ziele mit Meilensteinen"],
  ["(Rückblick, Hindernisse und Unterstützung, Entwicklungsziele, Vereinbarungen)",
    "(Rückblick, Unterstützung, Entwicklungsziele, Vereinbarungen)"],
  ["es bleibt nur ein Vermerk ohne Inhalt — wer wann einen Anhang welcher Größe gelöscht hat, nie der Dateiname.",
    "es bleibt nur ein Vermerk ohne Inhalt und ohne Person — wann, wie viele Bytes und welche Art von Löschung, nie wer und nie der Dateiname."],
  // 24.12.2026 (Chef : « le nouveau nom c'est Wily », et le texte est déjà accepté) : le seul nom change, la Textfassung reste 5, aucune carte ne revient.
  ["KI: Josan, der Assistent der App", "KI: Wily, der Assistent der App"], ["einzutragen]. Josan schlägt nur vor", "einzutragen]. Wily schlägt nur vor"], ["Tag erledigten Josan-Aufträge", "Tag erledigten Wily-Aufträge"],
]);
/** Le sha256 de HINWEIS_TEXT de a4bd41e9d2 (Textfassung 5 d'avant la correction). */
export const SHA_TEXTFASSUNG_5_VOR_KORREKTUR = "cc5ccff5c1cd9f5e93b7a40469d3e39cc9e61fae90f55d8597667fbd323a53c9";
/** Le texte corrigé → le texte v5 d'avant la correction (chaque NEU doit être là une fois). */
export const V5R2_ZURUECK = (t) => PAARE_V5R2.reduce((x, [alt, neu]) => (x.split(neu).length === 2 ? x.replace(neu, alt) : x), t);
