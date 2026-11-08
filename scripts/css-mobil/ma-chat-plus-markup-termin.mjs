// 07.11.2026 · B.ma2 t-4 · le balisage du Termin pour ma-chat-plus-markup.mjs (données ERFUNDEN).
export default async function ({ h, renderToStaticMarkup, tt, blase }) {
  const { TerminKarte, TerminErstellen } = await import("../../src/modules/chat/components/ChatTermin.jsx");
  const termin = { id: "ter-x", titel: "Sicherheitsunterweisung Donaudampfschifffahrtsgesellschaft Gleisbau Nord", beginn: new Date(2026, 10, 8, 7, 0).toISOString(),
    ort: "BS-021 Hafenblock, Tor 3 hinter der Waschanlage", vonName: "Anna", eigene: true, abgesagt: false, zusagen: 12, meine: true, namen: ["Ben", "Cem"] };
  return [
    blase(renderToStaticMarkup(h(TerminKarte, { termin, tt, onZusagen: () => {}, onAbsagen: () => {} }))),
    blase(renderToStaticMarkup(h(TerminKarte, { termin: { ...termin, abgesagt: true }, tt, onZusagen: () => {}, onAbsagen: () => {} }))),
    `<div class="chat-input big">${renderToStaticMarkup(h(TerminErstellen, { tt, onErstellen: async () => {}, onAbbrechen: () => {}, start: { titel: "Übergabe Werkzeugcontainer an das Team Mannheim-Nord", datum: "2026-11-09", uhrzeit: "06:30", ort: "Hof" } }))}</div>`,
  ];
}
