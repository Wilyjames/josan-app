// ============================================================
//  LA VOIX D'HOMME DE WILY SUR L'APPAREIL (SRV2, 24.12.2026) — Piper « Thorsten », servie par nous sous /stimme/, gardée sur l'appareil.
//
//  · RIEN NE SORT : ni le texte ni le son. L'appelant donne les numéros des sons d'une phrase (LAUTE), il reçoit le son ; jouer est son affaire.
//  · RIEN AU DÉMARRAGE : importer ce fichier ne charge rien. laden() : 33 Mo, une fois, morceau par morceau (lager.js).
//  · À PART : le calcul tourne dans un Worker, une phrase après l'autre ; il se ferme après RUHE_MS sans parole, à cause de sa mémoire.
//  Les morceaux et le Worker sont faits par scripts/stimme/sprecher-packen.mjs.
// ============================================================
import { LISTE, PLAN, LAUTE } from "./sprecher-liste.js";
import { fehler, lagerBauen } from "./lager.js";

export const LAGER = "josan-stimme-sprecher";
export const RUHE_MS = 180000;
export const TAKT = LISTE.takt, REGLAGES = LISTE.reglages;
export { LAUTE };
const START_MS = 90000, SATZ_MS = 60000, MAX_LAUTE = 1200;
const WORTE = { fehlt: "Die Stimme ist noch nicht geladen.", beschaedigt: "Ein Teil der Stimme kam nicht richtig an.",
  speicher: "Dieses Gerät hat zu wenig Speicher für die Stimme.", browser: "Dieser Browser kann die Stimme auf dem Gerät nicht." };

/** `welt` : seulement pour les essais ; dans l'app, la fenêtre. */
export function sprecherBauen(welt = globalThis, L = LISTE) {
  let motor = null, ruhe = null, kette = Promise.resolve(), offen = 0, halte = 0;

  function grund() {
    if (typeof welt.WebAssembly !== "object" || typeof welt.Worker !== "function" || typeof welt.DecompressionStream !== "function" || typeof welt.BigInt64Array !== "function" || !welt.caches || !welt.crypto?.subtle) return "browser";
    if (welt.navigator?.deviceMemory && welt.navigator.deviceMemory < 3) return "speicher";
    return null;
  }
  const { stand, laden, lies, leeren } = lagerBauen({ welt, name: LAGER, L, grund, worte: WORTE });

  /** Tait tout, tout de suite : la phrase en cours et celles qui attendent. */
  const beenden = () => { halte++; welt.clearTimeout(ruhe); const m = motor; motor = null; m?.zu(fehler("abgebrochen", "Abgebrochen")); };
  const ausruhen = () => { welt.clearTimeout(ruhe); if (!offen) ruhe = welt.setTimeout(beenden, RUHE_MS); };

  function motorHolen() {
    welt.clearTimeout(ruhe); if (motor) return motor.p;
    const m = { arbeiter: null, warten: new Map(), nr: 0, tot: null, zu(e) { this.tot = e; this.arbeiter?.terminate(); for (const w of this.warten.values()) w.nein(e); this.warten.clear(); } }; motor = m;
    const kaputt = (e) => { if (motor === m) motor = null; m.zu(e); };
    m.frage = (x, ms, code) => new Promise((ok, nein) => {
      if (m.tot) { nein(m.tot); return; }
      const nr = ++m.nr, zeit = welt.setTimeout(() => kaputt(fehler(code, code === "start" ? "Die Stimme startet nicht." : "Die Stimme antwortet nicht.")), ms), aus = (f) => (y) => { welt.clearTimeout(zeit); m.warten.delete(nr); f(y); };
      m.warten.set(nr, { ok: aus(ok), nein: aus(nein), code }); m.arbeiter.postMessage({ ...x, nr });
    });
    m.p = (async () => {
      const programm = await (await lies(L.motor)).blob(), blobs = []; for (const t of L.teile) blobs.push(await (await lies(t)).blob());
      if (m.tot) throw m.tot;
      const u = welt.URL.createObjectURL(new welt.Blob([programm], { type: "text/javascript" })); m.arbeiter = new welt.Worker(u, { type: "module" });
      m.arbeiter.onerror = (e) => { e.preventDefault?.(); kaputt(fehler("start", e.message || "Die Stimme startet nicht.")); };
      m.arbeiter.onmessage = ({ data: x }) => { const w = m.warten.get(x?.nr); if (!w) return; if (x.fehler) w.nein(fehler(w.code, x.fehler)); else w.ok(x); };
      try { await m.frage({ art: "laden", alles: new welt.Blob(blobs), dateien: L.dateien, plan: PLAN, gross: L.gross, takt: L.takt }, START_MS, "start"); } finally { welt.URL.revokeObjectURL(u); }
      return m;
    })();
    m.p.catch((e) => { if (motor === m) kaputt(e); }); return m.p;
  }

  /** Prépare la voix (1 à 2 s sur un ordinateur) : dès que la réponse de Wily commence à se faire. */
  const bereit = () => motorHolen().then(() => { ausruhen(); return true; });

  /** Une phrase : ids (numéros des sons, début et fin compris) → { ton: Float32Array, takt }. Plusieurs demandes se suivent dans l'ordre ;
   *  `signal` : une phrase encore en attente n'est plus calculée, et rien n'est rendu. */
  function sprich({ ids, reglages = L.reglages, signal } = {}) {
    if (!ids?.length || ids.length > MAX_LAUTE) return Promise.reject(fehler("laenge", "Dieser Satz ist leer oder zu lang."));
    const seit = halte, halt = () => { if (signal?.aborted || halte !== seit) throw fehler("abgebrochen", "Abgebrochen"); };
    offen++; motorHolen().catch(() => {});   // la voix se prépare pendant que la file avance
    const p = kette.then(async () => { halt(); const m = await motorHolen(); halt(); const r = await m.frage({ art: "sprich", ids: [...ids], reglages: [...reglages] }, SATZ_MS, "sprechen"); halt(); return { ton: r.ton, takt: r.takt }; }).finally(() => { offen--; ausruhen(); });
    kette = p.then(() => {}, () => {}); return p;
  }

  /** Enlève la voix de l'appareil. */
  async function loeschen() { beenden(); return leeren(); }

  return { stand, laden, bereit, sprich, loeschen, beenden };
}

const S = sprecherBauen();
export const { stand, laden, bereit, sprich, loeschen, beenden } = S;
