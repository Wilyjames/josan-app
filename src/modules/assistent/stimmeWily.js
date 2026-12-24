// ============================================================
//  24.12.2026 — DIE EIGENE STIMME VON WILY (Befehl des Chefs, 16:21 : « Il
//  doiz avoir la voix d un homme »). Schalter `josan:wily_stimme_1224`.
//
//  Nicht jedes Gerät hat eine Männerstimme, und keine klingt überall gleich.
//  Hier spricht EINE Stimme, überall dieselbe : Piper « Thorsten » (Daten
//  CC0), auf dem Gerät gerechnet. Kein Text und kein Ton geht hinaus.
//
//  DREI TEILE, jeder für sich :
//   · espeak-ng (GPL-3.0-or-later) macht aus Text Laute. Ein eigenes
//     Programm, unverändert, in einem eigenen Worker ; wir sprechen mit ihm
//     nur über Nachrichten (public/stimme/espeak-ng-1.0.2/QUELLE.txt).
//   · der Sprech-Worker (ONNX Runtime Web, MIT) macht aus Lauten Ton.
//   · diese Datei schneidet den Text in Sätze, lässt Satz für Satz rechnen und
//     spielt ab : der ERSTE Satz ist zu hören, während der Rest noch rechnet
//     (gemessen : erstes Wort 0,5 bis 0,9 s nach dem Griff, am Rechner).
//
//  DIE STIMME (60 MiB) liegt in Teilen von 4 MiB mit Fingerabdruck, geladen und
//  behalten von lib/stimme/geraet.js (SRV2) in einem eigenen Lager : EINMAL,
//  beim ersten « Vorlesen ». Bis sie da ist, spricht die Stimme des Geräts.
// ============================================================
import { geraetBauen } from "../../lib/stimme/geraet.js";
import { WILY_LISTE } from "../../lib/stimme/wily-liste.js";
import { stueckeVon, satzLaute, lautNummern } from "../../lib/stimme/laute.js";

export const ESPEAK_WORKER = "/stimme/espeak-ng-1.0.2/espeak-worker.js";
export const SPRECH_WORKER = WILY_LISTE.basis + "sprech-worker.js";
export const RUHE_MS = 180000;   // danach gehen die Worker zu : die Stimme hält sonst ihren Speicher
const PAUSE_S = 0.18;            // zwischen zwei Sätzen
const fenster = () => (typeof window === "undefined" ? null : window);

/** Eine Stimme je Fenster. `teile` : nur für Bänke (Lager, Worker). */
export function wilyBauen(w = fenster(), teile = {}) {
  const lager = teile.lager || (w ? geraetBauen(w, WILY_LISTE) : null);
  const arbeiter = teile.arbeiter || ((pfad) => new w.Worker(pfad, { type: "module" }));
  let stand = null;        // null = nicht gefragt ; { kann, da }
  let fragt = null, laedt = null, motor = null, kaputt = false, ruhe = null, laufend = null, nr = 0;

  const kannHier = () => !!(w && typeof w.Worker === "function" && typeof w.WebAssembly === "object" && (w.AudioContext || w.webkitAudioContext) && w.caches);

  /** Ist die Stimme auf dem Gerät ? Fragt beim ersten Mal nach (und merkt es sich) ; `null`, solange die Antwort fehlt. */
  function da() {
    if (kaputt || !kannHier() || !lager) return false;
    if (stand) return stand.kann && stand.da;
    if (!fragt) fragt = Promise.resolve().then(() => lager.stand()).then((s) => { stand = s || { kann: false, da: false }; }, () => { stand = { kann: false, da: false }; });
    return null;
  }

  /** Lädt die Stimme, einmal (60 MiB) ; danach ist `da()` wahr. Mehrfach rufen schadet nicht. */
  function holen({ onFortschritt } = {}) {
    if (kaputt || !kannHier() || !lager) return Promise.resolve(false);
    if (!laedt) {
      laedt = Promise.resolve(fragt).then(() => lager.stand()).then((s) => {
        stand = s; if (!s || !s.kann) return false;
        return s.da ? true : lager.laden({ onFortschritt }).then(() => { stand = { ...s, da: true }; return true; });
      }).catch(() => false);
      laedt.then((ok) => { if (!ok) laedt = null; });
    }
    return laedt;
  }

  const bote = (a) => {   // Nachricht hin, Antwort zurück, über die Nummer
    const wartend = new Map(); let n = 0;
    a.onmessage = (ev) => { const d = ev && ev.data, f = d && wartend.get(d.id); if (!f) return; wartend.delete(d.id); if (d.fehler) f.nein(new Error(d.fehler)); else f.ok(d); };
    a.onerror = (ev) => { if (ev && ev.preventDefault) ev.preventDefault(); for (const f of wartend.values()) f.nein(new Error((ev && ev.message) || "worker")); wartend.clear(); };
    return { ruf: (m, weg) => new Promise((ok, nein) => { const id = ++n; wartend.set(id, { ok, nein }); a.postMessage({ id, ...m }, weg || []); }), zu: () => { try { a.terminate(); } catch { /* schon zu */ } for (const f of wartend.values()) f.nein(new Error("beendet")); wartend.clear(); } };
  };
  const beenden = () => { if (ruhe != null) w.clearTimeout(ruhe); ruhe = null; const m = motor; motor = null; if (m) m.then((x) => { x.laute.zu(); x.ton.zu(); }, () => {}); };
  const ausruhen = () => { if (ruhe != null) w.clearTimeout(ruhe); ruhe = w.setTimeout(beenden, RUHE_MS); };

  function motorHolen() {
    if (ruhe != null) { w.clearTimeout(ruhe); ruhe = null; }
    if (motor) return motor;
    const p = (async () => {
      const kurz = await lager.stueck(WILY_LISTE.motor.datei), blobs = [];
      for (const t of WILY_LISTE.teile) { const b = await lager.stueck(t.datei); if (!b) throw new Error("fehlt"); blobs.push(b); }
      if (!kurz) throw new Error("fehlt");
      const karte = JSON.parse(await kurz.text()), stimme = await new w.Blob(blobs).arrayBuffer();
      const laute = bote(arbeiter(ESPEAK_WORKER)), ton = bote(arbeiter(SPRECH_WORKER));
      try { await ton.ruf({ was: "laden", stimme }, [stimme]); } catch (e) { laute.zu(); ton.zu(); throw e; }
      return { karte, laute, ton };
    })();
    motor = p; p.catch(() => { if (motor === p) motor = null; });
    return p;
  }

  /** Macht die Stimme bereit (Worker starten, Stimme laden), ohne zu sprechen. */
  const bereit = () => motorHolen().then(() => { ausruhen(); return true; });

  function stoppen() { const l = laufend; laufend = null; if (l) l.aus(); }

  /** Spricht `text`. Synchron zu rufen (im Griff der Person : der Ton braucht ihn). Gibt `false`, wenn die Stimme nicht da ist.
   *  `onStart(ms)` : der erste Ton, mit der Zeit seit dem Ruf ; `onEnde()` : von selbst zu Ende ; `onFehler(grund)` : nichts mehr zu hören. */
  function sprich(text, { onStart, onEnde, onFehler } = {}) {
    if (da() !== true) return false;
    const saetze = stueckeVon(text); if (!saetze.length) return false;   // Stücke : kurze Sätze ganz, lange an den Kommas geschnitten
    stoppen();
    const AC = w.AudioContext || w.webkitAudioContext; let ctx;
    try { ctx = new AC(); if (ctx.state === "suspended" && ctx.resume) ctx.resume(); } catch { return false; }
    const ich = { id: ++nr, weg: false, quellen: [], aus: null }, t0 = w.performance && w.performance.now ? w.performance.now() : 0;
    const ruf = (f, x) => { if (f) { try { f(x); } catch { /* der Schirm ist weg */ } } };
    ich.aus = () => { ich.weg = true; for (const q of ich.quellen) { try { q.onended = null; q.stop(); } catch { /* schon zu Ende */ } } try { ctx.close(); } catch { /* schon zu */ } ausruhen(); };
    laufend = ich;
    (async () => {
      try {
        const m = await motorHolen(); let ab = 0, gestartet = false;
        for (let i = 0; i < saetze.length; i++) {
          if (ich.weg) return;
          const { laute } = await m.laute.ruf({ texte: saetze[i].teile.map((k) => k.text), stimme: m.karte.espeak || "de" }); if (ich.weg) return;
          const { ton } = await m.ton.ruf({ was: "sprich", ids: lautNummern(satzLaute(saetze[i].teile, laute), m.karte.laute), regler: m.karte.regler }); if (ich.weg) return;
          const puffer = ctx.createBuffer(1, ton.length, m.karte.takt); puffer.getChannelData(0).set(ton);
          const q = ctx.createBufferSource(); q.buffer = puffer; q.connect(ctx.destination);
          const wann = Math.max(ctx.currentTime + 0.02, ab); ab = wann + puffer.duration + (saetze[i].satzEnde ? PAUSE_S : 0); ich.quellen.push(q);
          if (i === saetze.length - 1) q.onended = () => { if (ich.weg) return; if (laufend === ich) laufend = null; ich.aus(); ruf(onEnde); };
          q.start(wann);
          if (!gestartet) { gestartet = true; ruf(onStart, Math.round((w.performance && w.performance.now ? w.performance.now() : 0) - t0)); }
        }
      } catch {
        if (ich.weg) return;
        kaputt = true; if (laufend === ich) laufend = null; ich.aus(); beenden(); ruf(onFehler, "wily");   // danach spricht wieder die Stimme des Geräts
      }
    })();
    return true;
  }

  return { da, holen, bereit, sprich, stoppen, beenden, spricht: () => !!laufend };
}

let eine = null;
/** Die Stimme dieses Fensters (eine einzige). */
export function wily(w = fenster()) { if (!eine && w) eine = wilyBauen(w); return eine; }
/** Für Bänke. */
export function wilyVergessen() { if (eine) { eine.stoppen(); eine.beenden(); } eine = null; }
