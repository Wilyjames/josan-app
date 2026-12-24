// ============================================================
//  LE SECOND ÉCOUTEUR, AU BUREAU (FONCTIONS-2, 24.12.2026) — Whisper « small », servi par nous sous /stimme/, gardé sur l'appareil.
//
//  Vosk (geraet.js) répond en une demi-seconde mais se trompe sur les phrases longues. Ici, la MÊME phrase est réécoutée
//  plus lentement et plus juste. Seulement sur un ordinateur : 266 Mo à charger une fois, plusieurs secondes de calcul par phrase.
//
//  · RIEN NE SORT : ni le son ni le texte. Le Worker refuse toute demande au réseau.
//  · RIEN AU DÉMARRAGE : importer ce fichier ne charge rien. laden() : une fois, morceau par morceau (lager.js), et jamais sans que la personne le veuille.
//  · À PART : le calcul tourne dans un Worker, une phrase après l'autre ; il se ferme après RUHE_MS, à cause de sa mémoire.
//  Les morceaux et le Worker sont faits par scripts/stimme/zweit-packen.mjs.
// ============================================================
import { LISTE } from "./zweit-liste.js";
import { fehler, lagerBauen } from "./lager.js";

export const LAGER = "josan-stimme-zweit";
export const RUHE_MS = 300000;
export const TAKT = 16000, STUECK_S = 25;   // Whisper écoute par tranches de 30 s qui se recouvrent (zweit-arbeiter.js) : 25 s neuves à chaque fois, aucune limite de durée
const START_MS = 120000, SATZ_MS = 90000;
const WORTE = { fehlt: "Das genaue Hören ist noch nicht geladen.", beschaedigt: "Ein Teil des genauen Hörens kam nicht richtig an.",
  speicher: "Dieses Gerät hat zu wenig Speicher für das genaue Hören.", browser: "Dieser Browser kann das genaue Hören auf dem Gerät nicht." };

/** `welt` : seulement pour les essais ; dans l'app, la fenêtre. */
export function zweitBauen(welt = globalThis, L = LISTE) {
  let motor = null, ruhe = null, kette = Promise.resolve(), offen = 0, halte = 0;

  function grund() {
    if (typeof welt.WebAssembly !== "object" || typeof welt.Worker !== "function" || !welt.caches || !welt.crypto?.subtle) return "browser";
    const n = welt.navigator, ua = String(n?.userAgent || "");
    if (/Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && Number(n?.maxTouchPoints) > 1)) return "speicher";   // pas sur un téléphone ni une tablette
    if (n?.deviceMemory && n.deviceMemory < 8) return "speicher";
    return null;
  }
  const { stand, laden, lies, leeren } = lagerBauen({ welt, name: LAGER, L, grund, worte: WORTE });

  /** Ferme tout, tout de suite : la phrase en cours et celles qui attendent. */
  const beenden = () => { halte++; welt.clearTimeout(ruhe); const m = motor; motor = null; m?.zu(fehler("abgebrochen", "Abgebrochen")); };
  const ausruhen = () => { welt.clearTimeout(ruhe); if (!offen) ruhe = welt.setTimeout(beenden, RUHE_MS); };

  function motorHolen() {
    welt.clearTimeout(ruhe); if (motor) return motor.p;
    const m = { arbeiter: null, warten: new Map(), nr: 0, tot: null, zu(e) { this.tot = e; this.arbeiter?.terminate(); for (const w of this.warten.values()) w.nein(e); this.warten.clear(); } }; motor = m;
    const kaputt = (e) => { if (motor === m) motor = null; m.zu(e); };
    m.frage = (x, ms, code, weg) => new Promise((ok, nein) => {
      if (m.tot) { nein(m.tot); return; }
      const nr = ++m.nr, zeit = welt.setTimeout(() => kaputt(fehler(code, code === "start" ? "Das genaue Hören startet nicht." : "Das genaue Hören antwortet nicht.")), ms), aus = (f) => (y) => { welt.clearTimeout(zeit); m.warten.delete(nr); f(y); };
      m.warten.set(nr, { ok: aus(ok), nein: aus(nein), code }); m.arbeiter.postMessage({ ...x, nr }, weg || []);
    });
    m.p = (async () => {
      const programm = await (await lies(L.motor)).blob(), blobs = []; for (const t of L.teile) blobs.push(await (await lies(t)).blob());
      if (m.tot) throw m.tot;
      const u = welt.URL.createObjectURL(new welt.Blob([programm], { type: "text/javascript" })); m.arbeiter = new welt.Worker(u, { type: "module" });
      m.arbeiter.onerror = (e) => { e.preventDefault?.(); kaputt(fehler("start", e.message || "Das genaue Hören startet nicht.")); };
      m.arbeiter.onmessage = ({ data: x }) => { const w = m.warten.get(x?.nr); if (!w) return; if (x.fehler) w.nein(fehler(w.code, x.fehler)); else w.ok(x); };
      try { await m.frage({ art: "laden", alles: new welt.Blob(blobs), dateien: L.dateien, kleber: new URL(L.basis + L.kleber.datei, welt.location.href).href }, START_MS, "start"); } finally { welt.URL.revokeObjectURL(u); }
      return m;
    })();
    m.p.catch((e) => { if (motor === m) kaputt(e); }); return m.p;
  }

  /** Prépare l'écouteur (plusieurs secondes) : dès que la personne commence une dictée au bureau. */
  const bereit = () => motorHolen().then(() => { ausruhen(); return true; });

  /** Une phrase : `ton` (Float32Array, 16 000 Hz, mono, de toute durée) → { text }. `signal` : une phrase en attente n'est plus écoutée. */
  function hoere({ ton, sprache = "de", signal } = {}) {
    if (!ton?.length) return Promise.reject(fehler("laenge", "Kein Ton."));
    const kurz = ton.slice(), ms = SATZ_MS * Math.max(1, Math.ceil(kurz.length / (TAKT * STUECK_S)));
    const seit = halte, halt = () => { if (signal?.aborted || halte !== seit) throw fehler("abgebrochen", "Abgebrochen"); };
    offen++; motorHolen().catch(() => {});
    const p = kette.then(async () => { halt(); const m = await motorHolen(); halt(); const r = await m.frage({ art: "hoere", ton: kurz, sprache: sprache === "de" ? "german" : sprache }, ms, "hoeren", [kurz.buffer]); halt(); return { text: r.text }; })
      .finally(() => { offen--; ausruhen(); });
    kette = p.then(() => {}, () => {}); return p;
  }

  /** Enlève le second écouteur de l'appareil. */
  async function loeschen() { beenden(); return leeren(); }

  return { stand, laden, bereit, hoere, loeschen, beenden };
}

const Z = zweitBauen();
export const { stand, laden, bereit, hoere, loeschen, beenden } = Z;
