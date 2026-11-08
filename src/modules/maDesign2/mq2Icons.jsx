// ============================================================
//  MA-DESIGN-2 · die Strich-Icons der Maquette (maquettes/ma-mitarbeiter-app.html,
//  const IC / ic() / tic()) — Pfade 1:1 übernommen, als JSX.
// ============================================================
/* eslint-disable react-refresh/only-export-components */
const P = {
  "heute": "<path d=\"M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z\"/>",
  "plan": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2.5\"/><path d=\"M8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2\"/>",
  "stunden": "<circle cx=\"12\" cy=\"12\" r=\"9.5\"/><path d=\"M12 6.5V12l3.5 2\"/>",
  "team": "<path d=\"M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z\"/><path d=\"M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01\"/>",
  "tank": "<path d=\"M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2a2 2 0 0 1 2 2v5.5a1.5 1.5 0 0 0 3 0V8l-3-3M7 7h5\"/>",
  "material": "<path d=\"M21 8 12 3 3 8v8l9 5 9-5z\"/><path d=\"M3 8l9 5 9-5M12 13v8\"/>",
  "bell": "<path d=\"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5\"/><path d=\"M10.3 20.5a1.9 1.9 0 0 0 3.4 0\"/>",
  "pin": "<path d=\"M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z\"/><circle cx=\"12\" cy=\"9.7\" r=\"2.5\"/>",
  "check": "<path d=\"M20 6 9 17l-5-5\"/>",
  "pen": "<path d=\"M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z\"/>",
  "list": "<path d=\"M10 6h10M10 12h10M10 18h10M3.5 6l1.3 1.3L7.5 4.6M3.5 12l1.3 1.3 2.7-2.7M3.5 18l1.3 1.3 2.7-2.7\"/>",
  "learn": "<path d=\"M2 9.5 12 4.5l10 5-10 5z\"/><path d=\"M6 11.5v5c3.2 2.2 8.8 2.2 12 0v-5M22 9.5v5\"/>",
  "doc": "<path d=\"M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2.5V8h5.5M8.5 13h7M8.5 17h5\"/>",
  "phone": "<path d=\"M21.5 16.6v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6A19.6 19.6 0 0 1 1.8 4 2 2 0 0 1 3.8 2h2.9a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L7.7 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.9 1.9z\"/>",
  "warn": "<path d=\"M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z\"/><path d=\"M12 9.5v4M12 17h.01\"/>",
  "chev": "<path d=\"m9 18 6-6-6-6\"/>",
  "spark": "<path d=\"M12 3.5l1.8 4.9 4.9 1.8-4.9 1.8L12 16.9l-1.8-4.9-4.9-1.8 4.9-1.8z\"/><path d=\"M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z\"/>",
  "flag": "<path d=\"M4.5 21.5V4M4.5 4h12.5l-2.2 4.2L17 12.5H4.5\"/>",
  "users": "<path d=\"M16 20.5v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1.5\"/><circle cx=\"9\" cy=\"7.5\" r=\"3.8\"/><path d=\"M22 20.5v-1.5a4 4 0 0 0-3-3.9M16 3.6a3.9 3.9 0 0 1 0 7.6\"/>",
  "site": "<path d=\"M3 21h18M5 21V8.5l7-4.5 7 4.5V21\"/><path d=\"M9.5 21v-5h5v5M9 11h.01M15 11h.01\"/>",
  "x": "<path d=\"M18 6 6 18M6 6l12 12\"/>",
  "route": "<path d=\"M3.5 11 21 3l-8 17.5-2-7.5z\"/>",
  "receipt": "<path d=\"M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z\"/><path d=\"M8.5 8.5h7M8.5 12h7M8.5 15.5h4\"/>",
  "inbox": "<path d=\"M22 12.5h-6l-2 3h-4l-2-3H2\"/><path d=\"M5.5 5h13l3.5 7.5v5.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.5z\"/>",
  "info": "<circle cx=\"12\" cy=\"12\" r=\"9.5\"/><path d=\"M12 11v5.5M12 7.5h.01\"/>",
  "upload": "<path d=\"M12 15.5V3.5M7 8l5-5 5 5M4 15v3.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V15\"/>",
  "car": "<path d=\"M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5\"/><path d=\"M3.5 12h17\"/>",
  "copy": "<rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2.5\"/><path d=\"M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2\"/>",
  "clip": "<path d=\"m20.5 11.5-8.4 8.4a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8\"/>",
  "send": "<path d=\"M21 3 10.5 13.5\"/><path d=\"M21 3l-6.5 18-4-7.5L3 9.5z\"/>",
  "cam": "<path d=\"M4 7.5h3l1.5-2.5h7L17 7.5h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5z\"/><circle cx=\"12\" cy=\"13\" r=\"3.5\"/>",
  "search": "<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/>",
  "back": "<path d=\"M15 18 9 12l6-6\"/>",
  "mega": "<path d=\"M3 10v4a1 1 0 0 0 1 1h3l5 4V5L7 9H4a1 1 0 0 0-1 1z\"/><path d=\"M16 9a3.5 3.5 0 0 1 0 6M18.5 6.5a7 7 0 0 1 0 11\"/>",
  "shield": "<path d=\"M12 21.5s8-3.5 8-10V5l-8-3-8 3v6.5c0 6.5 8 10 8 10z\"/><path d=\"m8.5 12 2.5 2.5 4.5-5\"/>",
  "plus": "<path d=\"M12 5v14M5 12h14\"/>",
  "image": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"3\"/><circle cx=\"8.5\" cy=\"8.5\" r=\"1.8\"/><path d=\"m21 15-5-5L5 21\"/>",
  "euro": "<path d=\"M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9\"/>",
  "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4\"/>",
  "med": "<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2.5\"/><path d=\"M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7M12 10.5v6M9 13.5h6\"/>",
  "swap": "<path d=\"M7 4 3.5 7.5 7 11M3.5 7.5H17M17 20l3.5-3.5L17 13M20.5 16.5H7\"/>",
  "talk": "<path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z\"/>",
  "archive": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"4.5\" rx=\"1\"/><path d=\"M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4\"/>",
  "tool": "<path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2 2 0 0 0 3 3l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z\"/>",
};
const COL = { red: ["var(--st-gefahr)", "var(--st-gefahr-fl)"], gold: ["var(--mx-gold-tief)", "var(--akzent-weich)"], blue: ["var(--st-info)", "var(--mx-info-fl)"], amber: ["var(--st-warn)", "var(--st-warn-fl)"], green: ["var(--st-ok)", "var(--st-ok-fl)"] };

/** ic(n, c) der Maquette : <svg class="i" viewBox="0 0 24 24">…</svg> */
export function Ic({ n, c = "i" }) {
  return <svg className={c} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: P[n] || "" }} />;
}
/** tic(n, c) der Maquette : farbiges Kachel-Icon */
export function Tic({ n, c = "gold" }) {
  const [f, s] = COL[c] || COL.gold;
  return <span className="tic" style={{ "--c": f, "--c-s": s }}><Ic n={n} /></span>;
}
export const ICON_NAMEN = Object.freeze(Object.keys(P));
