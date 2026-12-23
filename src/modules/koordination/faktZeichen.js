// A6-LEITUNG · 23.12.2026 — ein Fakt des Servers trägt den NAMEN seines Zeichens (« blitz », « kette », « info »), ein Fakt der App
// das Zeichen selbst. Der Name stand als Wort vor dem Titel (« blitz Frist heute: … »). Eine Regel für beide Schirme.
const ZEICHEN = { blitz: "⚡", kette: "⛓", info: "ℹ" };
export const faktZeichen = (ic) => ZEICHEN[ic] || (/^[a-z][a-z0-9_-]*$/i.test(String(ic || "")) ? "•" : ic || "");
