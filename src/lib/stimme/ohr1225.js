// ============================================================
//  DAS NEUE OHR (FONCTIONS-2, 25.12.2026 ; Chef, 17:02 : « Il ne comprend presque rien. ») — josan:stimme_ohr_1225. NVIDIA FastConformer, von uns unter /stimme/ geliefert, auf dem Gerät behalten.
//  · NICHTS GEHT HINAUS : weder Ton noch Text ; der Arbeiter lehnt jede Anfrage ans Netz ab.
//  · Er kennt die Sätze und Namen dieses Hauses (ohrHaus1225.js) und wägt sie mit dem Klang (ohrSuche1225.js). Ein Satz von drei Sekunden : rund 0,3 s auf einem Rechner.
//  · NICHTS BEIM START : laden() kommt leise im Hintergrund (bereitTeile1225.js), 149 MB, einmal. Gebaut von scripts/stimme/ohr-packen.mjs.
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { LISTE } from "./ohr-liste1225.js";
import { fehler, lagerBauen } from "./lager.js";
export const OHR_SCHALTER = "josan:stimme_ohr_1225", LAGER = "josan-stimme-ohr", RUHE_MS = 300000, TAKT = 16000;
export const ohrNeuAn = () => { try { return schalterAn(OHR_SCHALTER) === true; } catch { return false; } };
const START_MS = 90000, SATZ_MS = 30000;
const WORTE = { fehlt: "Das Hören ist noch nicht geladen.", beschaedigt: "Ein Teil des Hörens kam nicht richtig an.", speicher: "Dieses Gerät hat zu wenig Speicher für das neue Hören.", browser: "Dieser Browser kann das neue Hören auf dem Gerät nicht." };

/** `welt` : nur für Bänke. */
export function ohrBauen(welt = globalThis, L = LISTE) {
  let motor = null, ruhe = null, kette = Promise.resolve(), offen = 0, haus = null;
  function grund() {
    if (typeof welt.WebAssembly !== "object" || typeof welt.Worker !== "function" || typeof welt.BigInt64Array !== "function" || !welt.caches || !welt.crypto?.subtle) return "browser";
    const n = welt.navigator, ua = String(n?.userAgent || "");
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && Number(n?.maxTouchPoints) > 1)) return "speicher";   // Safari schließt eine Seite, die zu viel Speicher nimmt : dort bleibt das kleine Ohr
    return n?.deviceMemory && n.deviceMemory < 8 ? "speicher" : null;   // gemessen : in der Spitze rund 0,8 GB mehr
  }
  const { stand, laden, lies, leeren } = lagerBauen({ welt, name: LAGER, L, grund, worte: WORTE });
  const beenden = () => { welt.clearTimeout(ruhe); const m = motor; motor = null; m?.zu(fehler("abgebrochen", "Abgebrochen")); };
  const ausruhen = () => { welt.clearTimeout(ruhe); if (!offen) ruhe = welt.setTimeout(beenden, RUHE_MS); };
  function motorHolen() {
    welt.clearTimeout(ruhe); if (motor) return motor.p;
    const m = { arbeiter: null, warten: new Map(), nr: 0, tot: null, haus, zu(e) { this.tot = e; this.arbeiter?.terminate(); for (const w of this.warten.values()) w.nein(e); this.warten.clear(); } }; motor = m;
    const kaputt = (e) => { if (motor === m) motor = null; m.zu(e); };
    m.frage = (x, ms, code, weg) => new Promise((ok, nein) => {
      if (m.tot) { nein(m.tot); return; }
      const nr = ++m.nr, zeit = welt.setTimeout(() => kaputt(fehler(code, "Das Hören antwortet nicht.")), ms), aus = (f) => (y) => { welt.clearTimeout(zeit); m.warten.delete(nr); f(y); };
      m.warten.set(nr, { ok: aus(ok), nein: aus(nein), code }); m.arbeiter.postMessage({ ...x, nr }, weg || []);
    });
    m.p = (async () => {
      const programm = await (await lies(L.motor)).blob(), blobs = []; for (const t of L.teile) blobs.push(await (await lies(t)).blob()); if (m.tot) throw m.tot;
      const u = welt.URL.createObjectURL(new welt.Blob([programm], { type: "text/javascript" })); m.arbeiter = new welt.Worker(u, { type: "module" });
      m.arbeiter.onerror = (e) => { e.preventDefault?.(); kaputt(fehler("start", e.message || "Das Hören startet nicht.")); };
      m.arbeiter.onmessage = ({ data: x }) => { const w = m.warten.get(x?.nr); if (!w) return; if (x.fehler) w.nein(fehler(w.code, x.fehler)); else w.ok(x); };
      m.haus = haus; try { await m.frage({ art: "laden", alles: new welt.Blob(blobs), dateien: L.dateien, haus: haus && { saetze: haus.saetze, klassen: haus.klassen } }, START_MS, "start"); } finally { welt.URL.revokeObjectURL(u); }
      return m;
    })();
    m.p.catch((e) => { if (motor === m) kaputt(e); }); return m.p;
  }
  /** Weckt das Ohr, mit den Sätzen und Namen dieses Hauses. */
  const bereit = (h = null) => { if (h) haus = h; return motorHolen().then(async (m) => { if (h && m.haus !== h) { m.haus = h; await m.frage({ art: "haus", haus: { saetze: h.saetze, klassen: h.klassen } }, SATZ_MS, "haus"); } ausruhen(); return true; }); };
  /** Hört `ton` (Float32Array, 16 kHz, mono) → { text, haus, anteil, ende, wege, stille }. Eine Bitte nach der anderen. */
  function hoere(ton) {
    offen++; const kurz = ton.slice(), p = kette.then(async () => { const m = await motorHolen(); return m.frage({ art: "hoere", ton: kurz }, SATZ_MS + kurz.length / 16, "hoeren", [kurz.buffer]); }).finally(() => { offen--; ausruhen(); });
    kette = p.then(() => {}, () => {}); return p;
  }
  async function loeschen() { beenden(); return leeren(); }
  return { stand, laden, bereit, hoere, loeschen, beenden };
}
const O = ohrBauen();
export const { stand, laden, bereit, hoere, loeschen, beenden } = O;
