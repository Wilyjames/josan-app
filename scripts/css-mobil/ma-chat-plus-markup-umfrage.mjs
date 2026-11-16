// 07.11.2026 · B.ma2 t-2 · le balisage des Umfragen pour ma-chat-plus-markup.mjs (données ERFUNDEN).
export default async function ({ h, renderToStaticMarkup, tt, blase }) {
  const { UmfrageKarte, UmfrageErstellen } = await import("../../src/modules/chat/components/ChatUmfrage.jsx");
  const um = { id: "umf-x", frage: "Wann fahren wir morgen zur Baustelle Donaudampfschifffahrtsgesellschaft los?", optionen: ["6 Uhr am Hof", "Sechs Uhr dreißig direkt an der Ausfahrt Mannheim-Nord", "7 Uhr"],
    mehrfach: false, vonName: "Anna", eigene: true, geschlossen: false, stimmen: [1, 3, 0], meine: [1], waehler: 4, namen: [["Ben"], ["Anna", "Cem", "Dora"], []] };
  return [
    blase(renderToStaticMarkup(h(UmfrageKarte, { um, tt, onWaehlen: () => {}, onSchliessen: () => {} }))),
    `<div class="chat-input big">${renderToStaticMarkup(h(UmfrageErstellen, { tt, onErstellen: async () => {}, onAbbrechen: () => {}, start: { frage: "Was bringen wir mit?", optionen: ["Helm", "Warnweste Klasse 3 mit Reflexstreifen", "Handschuhe"], mehrfach: true } }))}</div>`,
  ];
}
