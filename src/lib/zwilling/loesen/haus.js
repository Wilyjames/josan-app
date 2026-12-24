// ============================================================
//  DER ZWILLING LÖST · DAS HAUS (A1, 24.12.2026) — der Plan, die Prüfungen und die Plan-Türen der App, dieselben, die Wily bekommt.
//  Der Tiroir von Wily steht auf jeder Seite des Büros, auch geschlossen : er gibt hier bei jedem Bild weiter, was die App ihm gibt. Der Plan wird also immer frisch gelesen.
// ============================================================
let HAUS = null;
/** { welt, tueren } wie bei AssistentFrage ; `null` : nichts mehr da (abgemeldet). */
export const hausSetzen = (h) => { HAUS = h && h.welt && h.tueren ? { welt: h.welt, tueren: h.tueren } : null; };
export const hausJetzt = () => HAUS;
