// WILY-1224 (ordre du Chef, 24.12.2026) : l'assistant s'appelle Wily. Les empreintes relevées avant ce jour restent celles d'avant : un rendu se compare
// avec l'ancien nom et l'ancien signe ; tout le reste doit être au même octet. Liste fermée des tournures changées.
const PAARE = [
  ['<path d="M5.8 7.6h2l1.5 6.1L11 7.6h2l1.7 6.1 1.5-6.1h2l-2.5 8.9h-2L12 10.6l-1.7 5.9h-2z" fill="currentColor"', '<path d="M14.6 6.5v7.2c0 2.3-1.4 3.8-3.6 3.8-1.9 0-3.1-1.1-3.4-2.9l1.9-.5c.2 1 .7 1.6 1.5 1.6.9 0 1.5-.7 1.5-2V6.5h2.1z" fill="currentColor"'],
  ['<span class="ja-marke" aria-hidden="true">W</span>', '<span class="ja-marke" aria-hidden="true">J</span>'],
  ['<span class="ja-marke ja-marke-gross" aria-hidden="true">W</span>', '<span class="ja-marke ja-marke-gross" aria-hidden="true">J</span>'],
  ["Schaltet bei Wily die KI", "Schaltet im Josan-Assistenten die KI"],
  ["<b>Menü: Wily</b>", "<b>Menü: Josan-Assistent</b>"],
  ["Sieht den Menüpunkt „Wily“", "Sieht den Menüpunkt „Josan-Assistent“"],
  ["<b>Wily</b></div><div class=\"jw inp\">", "<b>Josan-Assistent</b></div><div class=\"jw inp\">"],
  ["Wily", "Josan"],
];
export const nameVorher = (html) => (typeof html === "string" ? PAARE.reduce((s, [neu, alt]) => s.replaceAll(neu, alt), html) : html);
