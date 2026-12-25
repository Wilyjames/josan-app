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
//   · lib/stimme/sprecher.js (SRV2) lädt die Stimme EINMAL (33 MB, Teile von
//     4 MiB mit Fingerabdruck, eigenes Lager), behält sie und macht in seinem
//     Worker aus Lauten Ton.
//   · diese Datei schneidet den Text in Stücke, lässt Stück für Stück rechnen
//     und spielt ab : das ERSTE Stück ist zu hören, während der Rest rechnet.
//
//  Bis die Stimme auf dem Gerät liegt, spricht die Stimme des Geräts.
// ============================================================
import { flussAn } from "../../lib/stimme/gespraech1225.js"; import { sprecherBauen, LAUTE, TAKT, REGLAGES } from "../../lib/stimme/sprecher.js";
import { beenden as hoerenBeenden } from "../../lib/stimme/geraet.js";
import { stueckeVon, satzLaute, lautNummern } from "../../lib/stimme/laute.js";
import { lauteLagerBauen } from "../../lib/stimme/lauteLager.js"; import { schalterAn } from "../../lib/schalterKarte.js"; import { bereitAn } from "../../lib/stimme/bereit1225.js";

/** 25.12. · josan:wily_ohne_netz_1225 (AUS : nichts gefragt, nichts geladen) : auch espeak-ng liegt auf dem Gerät, Wily spricht ohne Netz mit seiner Stimme. */
export const WILY_OHNE_NETZ = "josan:wily_ohne_netz_1225";

export const ESPEAK_WORKER = "/stimme/espeak-ng-1.0.2/espeak-worker.js";
export const RUHE_MS = 180000;   // danach geht der Laut-Worker zu
const PAUSE_S = 0.18;            // zwischen zwei Sätzen
const fenster = () => (typeof window === "undefined" ? null : window);

/** Eine Stimme je Fenster. `teile` : nur für Bänke (Sprecher, Worker, Hören schließen). */
export function wilyBauen(w = fenster(), teile = {}) {
  const lager = teile.sprecher || (w ? sprecherBauen(w) : null);
  const arbeiter = teile.arbeiter || ((pfad) => new w.Worker(pfad, { type: "module" }));
  const hoerenZu = teile.hoerenZu || hoerenBeenden;
  let stand = null;        // null = nicht gefragt ; { kann, da }
  let fragt = null, laedt = null, motor = null, kaputt = false, ruhe = null, laufend = null, nr = 0;

  //  Das Lager der Laute (nur mit WILY_OHNE_NETZ). `lauteDa` : null = nicht gefragt. Fehlt es, spricht Wily wie bisher über den Worker aus dem Netz.
  let lauteLager = null, lauteDa = null, lauteMb = 0, lauteLaedt = null;
  const lauteAn = () => { try { if (!(schalterAn(WILY_OHNE_NETZ) || bereitAn()) || !w) return null; } catch { return null; } return (lauteLager = lauteLager || teile.laute || lauteLagerBauen(w)); };
  const lauteFragen = () => { const l = lauteAn(); return l ? l.stand().then((s) => { lauteDa = !!(s.kann && s.da); lauteMb = s.kann && !s.da ? s.fehltMb : 0; }, () => { lauteDa = false; }) : Promise.resolve(); };
  /** Holt die Laute dazu ; `sparsam` : nur, was der Browser schon hat, nichts aus dem Netz. Misslingt es, bleibt alles wie bisher. */
  function lauteHolenLager(o = {}) {
    const l = lauteAn(); if (!l || lauteDa || kaputt) return Promise.resolve(false);
    if (!lauteLaedt) { lauteLaedt = l.laden(o).then(() => { lauteDa = true; lauteMb = 0; if (!laufend) lauteZu(); return true; }, () => false); lauteLaedt.then(() => { lauteLaedt = null; }); }
    return lauteLaedt;
  }

  const kannHier = () => !!(w && typeof w.Worker === "function" && typeof w.WebAssembly === "object" && (w.AudioContext || w.webkitAudioContext) && w.caches);

  /** Ist die Stimme auf dem Gerät ? Fragt beim ersten Mal nach (und merkt es sich) ; `null`, solange die Antwort fehlt. */
  function da() {
    if (kaputt || !kannHier() || !lager) return false;
    if (stand) return !!(stand.kann && stand.da);
    if (!fragt) fragt = Promise.resolve().then(lauteFragen).then(() => lager.stand()).then((s) => { stand = s || { kann: false, da: false }; }, () => { stand = { kann: false, da: false }; });
    return null;
  }

  /** Lädt die Stimme, einmal (33 MB) ; danach ist `da()` wahr. Mehrfach rufen schadet nicht. */
  function holen({ onFortschritt, sanft } = {}) {
    if (kaputt || !kannHier() || !lager) return Promise.resolve(false);
    if (!laedt) {
      laedt = Promise.resolve(fragt).then(() => lager.stand()).then((s) => {
        stand = s; if (!s || !s.kann) return false;
        const a = lauteAn() && !lauteDa ? 0.64 : 1, teil = (von, mal) => (onFortschritt ? (x) => onFortschritt(von + x * mal) : undefined);   // die Stimme 34 MB, die Laute 19
        return (s.da ? Promise.resolve() : lager.laden({ onFortschritt: a === 1 ? onFortschritt : teil(0, a), sanft })).then(() => (a === 1 ? true : lauteHolenLager({ onFortschritt: teil(a, 1 - a), sanft }))).then(() => { stand = { ...s, da: true }; return true; });
      }).catch(() => false);
      laedt.then((ok) => { if (!ok) laedt = null; });
    }
    return laedt;
  }

  const bote = (a) => {   // Nachricht hin, Antwort zurück, über die Nummer
    const wartend = new Map(); let n = 0;
    a.onmessage = (ev) => { const d = ev && ev.data, f = d && wartend.get(d.id); if (!f) return; wartend.delete(d.id); if (d.fehler) f.nein(new Error(d.fehler)); else f.ok(d); };
    a.onerror = (ev) => { if (ev && ev.preventDefault) ev.preventDefault(); for (const f of wartend.values()) f.nein(new Error((ev && ev.message) || "worker")); wartend.clear(); };
    return { ruf: (m) => new Promise((ok, nein) => { const id = ++n; wartend.set(id, { ok, nein }); a.postMessage({ id, ...m }); }), zu: () => { try { a.terminate(); } catch { /* schon zu */ } for (const f of wartend.values()) f.nein(new Error("beendet")); wartend.clear(); } };
  };
  //  Der Laut-Worker (espeak-ng) geht nach RUHE_MS zu ; der Sprecher schließt seinen eigenen Worker selbst.
  const lauteZu = () => { if (ruhe != null) w.clearTimeout(ruhe); ruhe = null; const m = motor; motor = null; if (m) m.zu(); };
  const beenden = () => { lauteZu(); try { lager.beenden(); } catch { /* schon zu */ } };
  const ausruhen = () => { if (ruhe != null) w.clearTimeout(ruhe); ruhe = w.setTimeout(lauteZu, RUHE_MS); };
  const lauteHolen = () => { if (ruhe != null) { w.clearTimeout(ruhe); ruhe = null; } if (!motor) motor = bote(lauteDa && lauteAn() ? lauteLager.arbeiter() : arbeiter(ESPEAK_WORKER)); return motor; };
  //  Wenig Speicher : Hören (Vosk) und Sprechen zusammen sind für ein Telefon zu schwer — das Hören geht zu, bevor Wily spricht.
  const platzMachen = () => { const gb = w.navigator && w.navigator.deviceMemory; if (gb && gb < 6) { try { hoerenZu(); } catch { /* es hörte nicht */ } } };

  /** Macht die Stimme bereit (Worker starten, Stimme laden), ohne zu sprechen. */
  const bereit = () => { platzMachen(); const l = lauteHolen(); return Promise.all([lager.bereit(), l.ruf({ texte: ["ja"], stimme: "de" })]).then(() => { ausruhen(); return true; }); };

  function stoppen() { const l = laufend; laufend = null; if (l) l.aus(); }

  /** Spricht `text`. Synchron zu rufen (im Griff der Person : der Ton braucht ihn). Gibt `false`, wenn die Stimme nicht da ist.
   *  `onStart(ms)` : der erste Ton, mit der Zeit seit dem Ruf ; `onEnde()` : von selbst zu Ende ; `onFehler(grund)` : nichts mehr zu hören. */
  function sprich(text, { onStart, onEnde, onFehler } = {}) {
    if (da() !== true) return false;
    const saetze = flussAn() ? stueckeVon(text, 45, 26) : stueckeVon(text); if (!saetze.length) return false;   // Stücke : kurze Sätze ganz, lange an den Kommas geschnitten
    stoppen();
    const AC = w.AudioContext || w.webkitAudioContext; let ctx;
    try { ctx = new AC(); if (ctx.state === "suspended" && ctx.resume) ctx.resume(); } catch { return false; }
    const AB = w.AbortController || globalThis.AbortController, halt = AB ? new AB() : null;
    const ich = { id: ++nr, weg: false, quellen: [], aus: null }, t0 = w.performance && w.performance.now ? w.performance.now() : 0;
    const ruf = (f, x) => { if (f) { try { f(x); } catch { /* der Schirm ist weg */ } } };
    ich.aus = () => { ich.weg = true; if (halt) halt.abort(); for (const q of ich.quellen) { try { q.onended = null; q.stop(); } catch { /* schon zu Ende */ } } try { ctx.close(); } catch { /* schon zu */ } ausruhen(); };
    laufend = ich; platzMachen();
    (async () => {
      try {
        const m = lauteHolen(); let ab = 0, gestartet = false;
        //  Alle Stücke gehen SOFORT in die Reihe des Sprechers : er rechnet eines nach dem anderen, das erste zuerst.
        const toene = saetze.map((s) => m.ruf({ texte: s.teile.map((k) => k.text), stimme: "de" })
          .then(({ laute }) => lager.sprich({ ids: lautNummern(satzLaute(s.teile, laute), LAUTE), reglages: REGLAGES, signal: halt ? halt.signal : undefined })));
        for (const p of toene) p.catch(() => {});
        for (let i = 0; i < saetze.length; i++) {
          const { ton, takt } = await toene[i]; if (ich.weg) return;
          const puffer = ctx.createBuffer(1, ton.length, takt || TAKT); puffer.getChannelData(0).set(ton);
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

  /** Kann dieses Gerät die Stimme tragen (erst nach `da()` bekannt) ? Und wie viele MB noch zu laden sind. */
  /** Für das leise Laden (bereitTeile1225.js) : { kann, da } ; `da` erst mit Stimme UND Lauten. */
  const fragen = async () => { da(); await fragt; const s = stand || { kann: false }; return { kann: kann() && !!s.kann, da: !!s.da && (!lauteAn() || !!lauteDa) }; };
  const kann = () => !kaputt && kannHier() && !!(stand && stand.kann);
  const mb = () => ((stand && (stand.fehltMb || stand.mb)) || 34) + (lauteAn() ? lauteMb : 0);
  /** Die Stimme liegt da, die Laute noch nicht : `frei` (WLAN, Rechner) holt sie ; sonst nur aus dem, was der Browser vom Sprechen noch hat. */
  const nachholen = (frei) => (da() === true && !laufend ? lauteHolenLager({ sparsam: !frei }) : Promise.resolve(false));
  return { da, kann, mb, fragen, holen, nachholen, bereit, sprich, stoppen, beenden, spricht: () => !!laufend };
}

let eine = null;
/** Die Stimme dieses Fensters (eine einzige). */
export function wily(w = fenster()) { if (!eine && w) eine = wilyBauen(w); return eine; }
/** Für Bänke. */
export function wilyVergessen() { if (eine) { eine.stoppen(); eine.beenden(); } eine = null; }
