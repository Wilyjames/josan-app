// 25.12.2026 (Chef, 17:06 : « La conversation n'est pas fluide. ») — josan:gespraech_fluss_1225. Ein Griff zum Mikrofon, dann geht es hin und her :
//  · Wily antwortet und hört danach von selbst wieder zu, bis niemand mehr spricht (FOLGE_MS Stille : er hört auf, ohne Meldung) ;
//  · wer spricht, während Wily liest, unterbricht ihn sofort ; was dabei schon gesagt wurde (VORLAUF_S), geht mit in die neue Frage ;
//  · das Mikrofon bleibt dafür zwischen Frage und Antwort offen, höchstens WARTET_MS ohne Antwort. Nichts wird gespeichert oder gesendet.
// Kein React, kein Schirm : stimmeGeraet.js (hören) und stimme.js (lesen) rufen hier an.
import { schalterAn } from "../schalterKarte.js";
export const FLUSS_SCHALTER = "josan:gespraech_fluss_1225";
export const flussAn = () => { try { return schalterAn(FLUSS_SCHALTER) === true; } catch { return false; } };
export const WARTET_MS = 12000, RUNDE_MS = 90000, FOLGE_MS = 7000, ENDE_S = 0.75, FEST_TEXT_MS = 450, VORLAUF_S = 1.2, LERNEN_S = 0.7, LAUT_S = 0.3;

/** Spricht jemand über Wily hinweg ? Das Mikrofon hört auch Wily selbst (Lautsprecher) : in der ersten Zeit seines Tons wird gelernt, wie laut er hier ankommt, danach zählt nur, was deutlich darüber liegt.
 *  `tont` : Wilys Ton läuft. → true, sobald LAUT_S gesprochen wurde. */
export function dazwischen() {
  let echo = 0.006, laut = 0, seit = 0, n = 0;
  const f = (d, takt, tont = true) => {
    let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i]; const p = Math.sqrt(s / Math.max(1, d.length)), dauer = d.length / takt; if (tont) seit += dauer;
    if (tont && seit <= LERNEN_S) { echo = Math.max(echo, p); laut = 0; return false; }
    if (p > Math.max(0.02, echo * 2.2)) laut += dauer; else { laut = Math.max(0, laut - dauer / 2); echo = Math.max(echo * 0.995, Math.min(p, echo * 1.5)); }
    n = laut > 0 ? n + 1 : 0; return laut >= LAUT_S;
  };
  f.stuecke = () => n + 1; return f;   // seit wann gesprochen wird, und ein Stück davor : was Wily vorher sagte, gehört nicht in die Frage
}

let G = null;   // { strom, um, uhr, auto, lese, horch, vorlauf }
const w0 = () => (typeof window === "undefined" ? null : window);
const lebt = (s) => { try { return !!s && s.getTracks().some((t) => t.readyState !== "ended"); } catch { return false; } };
const stromZu = (g) => { try { if (g.strom) g.strom.getTracks().forEach((t) => t.stop()); } catch { /* schon zu */ } g.strom = null; };
const horchZu = (g) => { const h = g.horch; g.horch = null; if (h) h(); };
const uhrAus = (g) => { if (g.uhr != null) clearTimeout(g.uhr); g.uhr = null; };

/** Die Unterhaltung ist zu Ende : Mikrofon zu. */
export function schluss() { const g = G; G = null; if (!g) return; uhrAus(g); horchZu(g); stromZu(g); }
export const laeuft = () => !!G && Date.now() - G.um < RUNDE_MS;

/** Das Hören beginnt. → { strom, vorlauf, folge } ; Wily schweigt ab jetzt. `null` : Schalter aus. */
export function beginnen() {
  if (!flussAn()) return null;
  const g = G; if (!g) return { strom: null, vorlauf: [], folge: false };
  uhrAus(g); horchZu(g); if (g.lese) { const l = g.lese; g.lese = null; try { l.halt(); } catch { /* er las nicht */ } }
  const aus = { strom: lebt(g.strom) ? g.strom : null, vorlauf: g.vorlauf || [], folge: g.auto === true }; g.strom = null; G = null; return aus;
}
/** Der Satz ist gehört : das Mikrofon bleibt offen, bis Wily geantwortet hat. → true, wenn es übernommen ist. */
export function behalten(strom) {
  if (!flussAn() || !lebt(strom)) return false; if (G && G.strom === strom) return true;
  schluss(); const g = G = { strom, um: Date.now(), uhr: null, auto: false, lese: null, horch: null, vorlauf: [] };
  g.uhr = setTimeout(() => { g.uhr = null; stromZu(g); }, WARTET_MS); return true;   // eine lange Antwort : das Mikrofon geht zu, die Unterhaltung nicht
}

async function horchen(g, w, auf) {
  const AC = w && (w.AudioContext || w.webkitAudioContext); if (!AC || !lebt(g.strom)) return;
  let ctx = null, k = null, q = null, weg = false; const ring = []; let lang = 0; const hoert = dazwischen();
  const zu = () => { weg = true; try { if (k) { k.onaudioprocess = null; if (k.port) k.port.onmessage = null; k.disconnect(); } if (q) q.disconnect(); } catch { /* schon getrennt */ } try { if (ctx && ctx.state !== "closed") ctx.close(); } catch { /* schon zu */ } };
  g.horch = zu;
  try {
    ctx = new AC(); if (ctx.state === "suspended") await ctx.resume(); if (weg) return; q = ctx.createMediaStreamSource(g.strom);
    const nimm = (d) => { if (weg) return; const x = Float32Array.from(d); ring.push(x); lang += x.length; while (lang - ring[0].length > VORLAUF_S * ctx.sampleRate) lang -= ring.shift().length; if (hoert(x, ctx.sampleRate, !!(g.lese && g.lese.tont))) { g.vorlauf = ring.slice(-hoert.stuecke()); auf(); } };
    if (ctx.audioWorklet && typeof w.AudioWorkletNode === "function") { try { await ctx.audioWorklet.addModule("/stimme/mikro-1.js"); if (weg) return; k = new w.AudioWorkletNode(ctx, "josan-mikro", { channelCount: 1, channelCountMode: "explicit" }); k.port.onmessage = (ev) => nimm(ev.data); } catch { k = null; } }
    if (weg) return; if (!k) { k = ctx.createScriptProcessor(4096, 1, 1); k.onaudioprocess = (ev) => nimm(ev.inputBuffer.getChannelData(0)); }
    q.connect(k); k.connect(ctx.destination);
  } catch { zu(); }
}

/** Wily liest. `halt()` : still sein ; `weiter()` : der Schirm hört wieder zu. → frei(vonSelbst) am Ende, frei.tont() beim ersten Ton. */
export function liest(halt, weiter, w = w0()) {
  const g = flussAn() && laeuft() ? G : null, frei = () => {}; frei.tont = () => {}; if (!g) return frei;
  uhrAus(g); horchZu(g); const l = g.lese = { halt, tont: false };
  horchen(g, w, () => { if (G !== g || g.lese !== l) return; g.lese = null; horchZu(g); g.auto = true; g.um = Date.now(); try { halt(); } catch { /* schon still */ } weiter(); });
  const ich = (vonSelbst) => { if (G !== g || g.lese !== l) return; g.lese = null; horchZu(g); g.vorlauf = []; g.um = Date.now(); g.auto = vonSelbst === true; g.uhr = setTimeout(() => { g.uhr = null; stromZu(g); }, 3000); };
  ich.tont = () => { l.tont = true; }; return ich;
}
/** Keine Stimme da : die Antwort steht auf dem Schirm, und Wily hört gleich wieder zu. */
export function weiterOhneTon(weiter) { const g = G; if (!flussAn() || !laeuft()) return; uhrAus(g); g.uhr = setTimeout(() => { g.uhr = null; if (G !== g) return; g.auto = true; weiter(); }, 1500); }
/** Die Person hat das Lesen angehalten (oder den Schirm verlassen) : die Unterhaltung endet. Liest er nicht, zählt es nicht (jede neue Frage ruft es auch). */
export function gestoppt() { if (G && G.lese) schluss(); }
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("pagehide", schluss);
if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", () => { if (document.hidden) schluss(); });
