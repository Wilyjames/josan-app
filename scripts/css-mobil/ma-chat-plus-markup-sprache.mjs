// 07.11.2026 · B.ma2 t-3 · le balisage des Sprachnachrichten pour ma-chat-plus-markup.mjs (données ERFUNDEN).
export default async function ({ h, renderToStaticMarkup, tt, blase }) {
  const { SpracheAufnahmeAnsicht, SpracheBlase } = await import("../../src/modules/chat/components/ChatSprache.jsx");
  const zeile = (z, extra = {}) => `<div class="chat-input big"><div class="chat-send-row">${renderToStaticMarkup(h(SpracheAufnahmeAnsicht, { zustand: z, tt, balken: Array.from({ length: 30 }, (_, i) => (i % 7) / 7), ...extra }))}</div></div>`;
  return [
    blase(renderToStaticMarkup(h(SpracheBlase, { sprache: { id: "spr-abc123", dauerMs: 118000, welle: Array.from({ length: 64 }, (_, i) => (i * 37) % 100) }, tt }))),
    blase(renderToStaticMarkup(h(SpracheBlase, { sprache: { id: "spr-alt999", dauerMs: 9000, welle: [] }, tt, abgelaufen: true }))),   // 08.11 : 90 jours
    zeile({ phase: "bereit" }),
    zeile({ phase: "nimmt-auf", dauerMs: 83000 }),
    zeile({ phase: "fertig", dauerMs: 83000 }, { vorhoerUrl: "data:audio/webm;base64,GkXfow==", fehler: "Heute schon zu viele Sprachnachrichten — bitte morgen wieder." }),
  ];
}
