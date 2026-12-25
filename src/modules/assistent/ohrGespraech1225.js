// ============================================================
//  25.12.2026 — ZUHÖREN MIT DEM NEUEN OHR (josan:stimme_ohr_1225 ; Chef, 17:06 : « Ce qui est écrit sur l'écran, c'est 1000 fois différent de ce que je dis. »)
//  Derselbe Vertrag wie `diktierenGeraet` : onText(text, endgueltig, mehr), onEnde(grund), onZustand(zustand, mehr), Rückgabe { stop, verwerfen }.
//  Während jemand spricht, hört das Ohr den ganzen Satz immer wieder neu : ist er zu Ende, ist er auch schon verstanden, und es muss nichts nachgehört werden.
//  Auf dem Schirm steht nur, was ein Satz ist. Ist er unsicher, kommen zwei Lesarten zum Antippen ; ist nichts zu verstehen, sagt er es. Nie geht Unsinn als Frage weg.
// ============================================================
import * as OHR from "../../lib/stimme/ohr1225.js";
import * as FLUSS from "../../lib/stimme/gespraech1225.js";
import { ohrHaus } from "../../lib/stimme/ohrHaus1225.js";
import { befehl, mitKomma } from "../../lib/stimme/hausSprache.js";
import { dikatErlaubt, vorlesenVorbereiten } from "./stimme.js";
import * as GERAET from "../../lib/stimme/geraet.js";
import { klangVon, klangWeit } from "../../lib/stimme/ohrSuche1225.js";
import { auf16k, hausBereit, hausHoeren, mikroGrund, offenesEnde, ordreRichten, textAufbereiten } from "./stimmeGeraet.js";

export const TAKT = 16000, SCHWEIGEN_MS = 9000, SCHRITT_S = 0.35, VORLAUF_S = 0.5, SCHNITT_S = 14, HART_S = 26, RUHIG_S = 0.45, KLEIN_MS = 3000;
/** Wie lange Stille einen Satz beendet : ein ganzer Satz des Hauses kurz, ein offenes Ende lang (jemand denkt nach). */
export const endeNach = (r) => (offenesEnde(r.text) && !(r.haus && r.ende) ? 2.4 : r.haus && r.ende ? 0.65 : 1.1);

/** Was mit dem Gehörten geschieht : { art: "gut" | "frage" | "schlecht", text, gleich }. Rein. */
export function urteil(r, liste) {
  const sag = (t) => mitKomma(ordreRichten(textAufbereiten(befehl(liste ? liste.zurueck(t) : t)))), w = r.wege || [], text = sag(r.text || ""); if (!text) return { art: "leer", text: "" };
  const zweiter = w.map((x) => ({ ...x, text: sag(x.text) })).find((x) => x.text && x.text !== text), abstand = zweiter ? w[0].punkte - zweiter.punkte : 99, fremd = w[0] ? w[0].neu || 0 : 0;
  if (r.haus) {
    const gleich = liste && liste.gleich(r.text); if (gleich) return { art: "gut", text, gleich };
    if (fremd > 11 && zweiter) return { art: "frage", text, gleich: { meinst: [text, zweiter.text], schlecht: true } };
    return zweiter && abstand < (fremd > 6 ? 3 : 1.2) ? { art: "frage", text, gleich: { meinst: [text, zweiter.text] } } : { art: "gut", text, gleich: null };
  }
  if (r.unklar) { const nah = (r.nah || []).map((x) => sag(x.text)).filter((x, i, l) => x && l.indexOf(x) === i); return nah.length > 1 ? { art: "frage", text: nah[0], gleich: { meinst: nah.slice(0, 2), schlecht: true } } : { art: "schlecht", text }; }
  return { art: "gut", text, gleich: null };
}

/** Beide Ohren zusammen : das neue zweifelt (`u`), das kleine hat `alt` gehört ({ text, vertraut, gleich }). Sind sie sich einig, ist es entschieden ; sonst stehen beide Lesarten auf den Knöpfen. Rein. */
export function vergleichen(u, r, alt, liste) {
  if (!alt || !alt.text || !alt.vertraut || (alt.gleich && alt.gleich.gehoert)) return u; const k = (t) => String(t).toLowerCase().replace(/[^a-zäöüß0-9 ]/g, "").replace(/\s+/g, " ").trim(), sag = (t) => mitKomma(ordreRichten(textAufbereiten(befehl(liste ? liste.zurueck(t) : t)))), a = k(alt.text);
  const wege = [...(r.wege || []), ...(r.nah || [])].map((x) => k(sag(x.text))), klang = (t) => t.split(" ").map(klangVon).join(""), gehoert = klang(k(sag(r.text || ""))), weit = klangWeit(gehoert, klang(a)) / Math.max(1, a.length);
  if (a === k(u.text)) return { ...u, art: "gut", gleich: null }; if (wege.includes(a) || (!r.haus && weit <= 0.3 && !alt.gleich)) return { art: "gut", text: alt.text, gleich: null };
  if (alt.gleich) return u; return u.art === "frage" ? { ...u, gleich: { ...u.gleich, meinst: [u.gleich.meinst[0], alt.text] } } : { art: "frage", text: alt.text, gleich: { meinst: [alt.text, sag(r.text)], schlecht: true, gehoert: true } };
}
/** Das kleine Ohr hört denselben Ton : frei, dann mit den Sätzen des Hauses (hausHoeren). Liegt es nicht auf dem Gerät oder dauert es zu lange : null. */
export async function kleinesOhr(ton, namen, w, geraet = GERAET, frist = KLEIN_MS) {
  const lauf = (async () => { const st = await geraet.stand(); if (!st || !st.kann || !st.da) return null; const liste = await hausBereit(geraet, namen), woerter = []; if (!liste) return null;
    const h = geraet.hoerer({ onText: (_t, m) => { woerter.push(...((m && m.woerter) || [])); } }); try { for (let i = 0; i < ton.length; i += TAKT) h.ton(ton.subarray(i, i + TAKT), TAKT); await h.fertig(); } finally { h.zu(); } return hausHoeren({ geraet, liste, ton, woerter }); })().catch(() => null);
  let uhr = null; const r = await Promise.race([lauf, new Promise((ok) => { uhr = w.setTimeout(() => ok(null), frist); })]); w.clearTimeout(uhr); return r;
}

export function diktierenOhr({ speicher = null, onText, onEnde, onZustand, w = window, namen = null, ohr = OHR, klein = kleinesOhr } = {}) {
  if (dikatErlaubt(speicher) !== true) { if (onEnde) onEnde("nicht_erlaubt"); return { stop: () => {}, verwerfen: () => {} }; }
  const runde = FLUSS.beginnen(), leiseMs = runde && runde.folge ? FLUSS.FOLGE_MS : SCHWEIGEN_MS; if (runde && !(w.navigator && w.navigator.deviceMemory < 6)) w.setTimeout(() => vorlesenVorbereiten("de", w), 300);
  let fertig = false, gestoppt = false, strom = null, ctx = null, knoten = null, quelle = null, takt = 0, haus = null, uhr = null, rechnet = false, amEnde = false;
  let ton = [], laenge = 0, gehoertBis = 0, spricht = 0, boden = 0.02, ruhigSeit = 0, sprach = false, letzt = null, gezeigt = ""; const fest = [];   // `fest` : was in einer Pause schon abgeschlossen ist
  const zustand = (z, mehr) => { if (onZustand && !fertig) { try { onZustand(z, mehr || {}); } catch { /* der Schirm ist weg */ } } };
  const zu = (behalten) => {
    if (uhr != null) w.clearTimeout(uhr); uhr = null;
    try { if (knoten) { knoten.onaudioprocess = null; if (knoten.port) knoten.port.onmessage = null; knoten.disconnect(); } if (quelle) quelle.disconnect(); } catch { /* schon getrennt */ }
    const s = strom; strom = null; try { if (s && !(behalten && runde && FLUSS.behalten(s))) s.getTracks().forEach((t) => t.stop()); } catch { /* schon zu */ }
    try { if (ctx && ctx.state !== "closed") ctx.close(); } catch { /* schon zu */ }
  };
  const ende = (g) => { if (fertig) return; fertig = true; zu(false); if (onEnde) onEnde(g === "fehler:no-speech" && runde && runde.folge ? "ende" : g); };
  const liefern = async (r) => {
    if (fertig || amEnde) return; amEnde = true; if (uhr != null) { w.clearTimeout(uhr); uhr = null; } const liste = haus && haus.liste, laeuft = [...fest]; let u = urteil(r, liste);
    if (!laeuft.length && (u.art === "frage" || u.art === "schlecht" || (u.art === "gut" && !r.haus && u.text.split(" ").length <= 9))) { zustand("denkt"); u = vergleichen(u, r, await klein(alles(), typeof namen === "function" ? namen() : namen, w).catch(() => null), liste); if (fertig) return; }   // im Zweifel, oder wenn hier niemand so spricht, fragt es das kleine Ohr, bevor es die Person fragt
    if (u.art === "leer" && !laeuft.length) return ende("fehler:no-speech");
    if (u.art === "schlecht" && !laeuft.length) { if (onText) onText("", false); return ende("fehler:unklar"); }
    const text = [...laeuft, u.text].filter(Boolean).join(" "); fertig = true; zu(true);
    if (onText) { if (u.gleich && !laeuft.length) onText(text, true, { gleich: u.gleich }); else onText(text, true); } if (onEnde) onEnde("ende");
  };
  const alles = () => { const a = new Float32Array(laenge); let q = 0; for (const x of ton) { a.set(x, q); q += x.length; } return a; };
  const zeigen = (r) => { if (!r.text || !(r.haus || r.anteil >= 0.6)) return; const t = [...fest, urteil(r, haus && haus.liste).text].join(" "); if (t !== gezeigt && onText) { gezeigt = t; onText(t, false); } };

  async function hoeren(schluss = false) {
    if (rechnet || fertig || amEnde) return; rechnet = true; const bis = laenge, stilleDavor = ruhigSeit; let r = null;
    try { r = await ohr.hoere(alles()); } catch (e) { rechnet = false; if (!fertig) { zustand("fehler", { grund: (e && e.code) || "start" }); ende("fehler:geraet"); } return; }
    rechnet = false; if (fertig || amEnde) return; gehoertBis = bis; letzt = { ...r, um: bis, ruhig: stilleDavor };
    if (schluss || (gestoppt && bis === laenge)) return liefern(r); if (gestoppt) return hoeren(true);
    if (r.text) { if (uhr != null) { w.clearTimeout(uhr); uhr = null; } zeigen(r); } else if (r.stille > 1.5 && ruhigSeit > 1.5) { sprach = false; kuerzen(VORLAUF_S); }   // nur ein Geräusch : weiter warten
    pruefen();
  }
  function kuerzen(s) { const n = Math.floor(s * TAKT); while (ton.length > 1 && laenge - ton[0].length >= n) laenge -= ton.shift().length; gehoertBis = 0; letzt = null; }
  function pruefen() {
    if (fertig || amEnde || gestoppt || !letzt || !letzt.text) return; const neu = (laenge - letzt.um) / TAKT, still = ruhigSeit >= neu ? letzt.stille + neu : letzt.stille;   // was seither kam, war Stille
    if (still >= endeNach(letzt) && (ruhigSeit >= Math.max(neu, RUHIG_S) || letzt.stille >= endeNach(letzt) + 0.8)) return liefern(letzt);   // spricht jemand weiter, wartet er ; Lärm hält ihn nicht auf
    if ((laenge > SCHNITT_S * TAKT && letzt.stille >= 0.5) || laenge > HART_S * TAKT) { const u = urteil(letzt, haus && haus.liste); if (u.text) fest.push(u.text); const rest = Math.min(neu + letzt.stille, 4); kuerzen(rest); }
  }
  const nimm = (d) => {
    if (fertig || gestoppt || amEnde) return; const k = auf16k(d, takt); ton.push(k); laenge += k.length; const dauer = k.length / TAKT;
    let s = 0; for (let i = 0; i < k.length; i++) s += k[i] * k[i]; const p = Math.sqrt(s / Math.max(1, k.length));
    boden = p < boden ? boden * 0.7 + p * 0.3 : boden * 0.995 + p * 0.005; if (p > Math.max(0.006, boden * 2)) { spricht += dauer; ruhigSeit = 0; if (spricht >= 0.15) sprach = true; } else { ruhigSeit += dauer; if (ruhigSeit > 0.4) spricht = 0; }
    if (!sprach) { while (ton.length > 1 && laenge - ton[0].length > VORLAUF_S * TAKT) laenge -= ton.shift().length; return; }
    pruefen(); if (!fertig && !rechnet && laenge - gehoertBis > SCHRITT_S * TAKT && !(letzt && letzt.text && ruhigSeit > 0.9 && gehoertBis > laenge - ruhigSeit * TAKT + 0.6 * TAKT)) hoeren();
  };

  (async () => {
    try { strom = (runde && runde.strom) || await w.navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { return ende(mikroGrund(e)); }
    if (fertig || gestoppt) return ende("ende");
    try {
      const AC = w.AudioContext || w.webkitAudioContext; ctx = new AC(); if (ctx.state === "suspended") await ctx.resume(); takt = ctx.sampleRate; quelle = ctx.createMediaStreamSource(strom);
      if (ctx.audioWorklet && typeof w.AudioWorkletNode === "function") { try { await ctx.audioWorklet.addModule("/stimme/mikro-1.js"); if (fertig) return; knoten = new w.AudioWorkletNode(ctx, "josan-mikro", { channelCount: 1, channelCountMode: "explicit" }); knoten.port.onmessage = (ev) => nimm(ev.data); } catch { knoten = null; } }
      if (!knoten) { knoten = ctx.createScriptProcessor(4096, 1, 1); knoten.onaudioprocess = (ev) => nimm(ev.inputBuffer.getChannelData(0)); }
      if (runde) for (const d of runde.vorlauf.splice(0)) nimm(d);
      quelle.connect(knoten); knoten.connect(ctx.destination);
    } catch { return ende("fehler:audio-capture"); }
    zustand("hoert"); uhr = w.setTimeout(() => { uhr = null; ende("fehler:no-speech"); }, leiseMs);
    try { haus = ohrHaus(typeof namen === "function" ? namen() : namen); await ohr.bereit(haus); } catch { if (!fertig) { zustand("fehler", { grund: "start" }); ende("fehler:geraet"); } }
  })();
  return {
    stop: () => { if (fertig || gestoppt || amEnde) return; gestoppt = true; if (!laenge || !sprach) return ende("ende"); zustand("denkt"); if (!rechnet) hoeren(true); },
    verwerfen: () => { if (fertig) return; if (onText) onText = null; ende("ende"); },
  };
}
