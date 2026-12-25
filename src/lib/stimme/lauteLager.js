// ============================================================
//  espeak-ng GARDÉ SUR L'APPAREIL (SRV2, 24.12.2026 ; branché le 25.12. par josan:wily_ohne_netz_1225) : le programme des sons, contrôlé et gardé une fois (lager.js).
//  Sans lui, la voix de Wily (sprecher.js) ne parle pas hors réseau : le cache du navigateur seul peut le jeter.
//  Le Worker GPL (public/stimme/espeak-ng-1.0.2/) reste un programme à part : on ne lui parle que par messages. « motor » = espeak-ng.js sans changement
//  plus son démarrage, en un fichier (scripts/stimme/laute-packen.mjs) : un Worker né de l'appareil ne peut rien importer.
// ============================================================
import { lagerBauen } from "./lager.js";

export const LAGER = "josan-stimme-laute";
export const LISTE = Object.freeze({ version: "espeak-ng-1.0.2", basis: "/stimme/espeak-ng-1.0.2/",
  motor: { datei: "espeak-lager-ae1c44f51b5d.js", bytes: 179746, sha: "ae1c44f51b5d1c89b5915b5a8c3c8aed28fd4945ecf7c3d35295b6b7910cb9f7" },
  teile: [{ datei: "espeak-ng.wasm", bytes: 18485010, sha: "10d24bb7e4124e983aa9cd8cd96c52c8ea4b607d81956ec70846684e2827d532" }] });
const WORTE = { fehlt: "Die Stimme ist noch nicht geladen.", beschaedigt: "Ein Teil der Stimme kam nicht richtig an.",
  speicher: "Dieses Gerät hat zu wenig Speicher für die Stimme.", browser: "Dieser Browser kann die Stimme auf dem Gerät nicht." };

/** `welt` : seulement pour les essais ; dans l'app, la fenêtre. */
export function lauteLagerBauen(welt = globalThis) {
  const grund = () => (typeof welt.WebAssembly !== "object" || typeof welt.Worker !== "function" || !welt.caches || !welt.crypto?.subtle ? "browser" : null);
  //  Wily a déjà parlé en ligne : le navigateur a ces 18 Mo dans son cache. On les y prend d'abord (`sparsam` : là et nulle part ailleurs), on ne les paie pas deux fois.
  let sparsam = false; const versuche = new Map();
  const holen = (url, o) => {
    const gross = String(url).endsWith(".wasm"), n = (versuche.get(url) || 0) + 1; versuche.set(url, n); if (!gross) return welt.fetch(url, o);
    return welt.fetch(url, sparsam ? { ...o, cache: "only-if-cached", mode: "same-origin" } : { ...o, cache: n === 1 ? "force-cache" : "no-store" });
  };
  const L = lagerBauen({ welt: { ...weltTeile(welt), fetch: holen }, name: LAGER, L: LISTE, grund, worte: WORTE });
  const laden = (o = {}) => { sparsam = !!o.sparsam; versuche.clear(); return L.laden(o); };
  /** Un fichier gardé → Blob ; pas encore chargé : erreur « fehlt ». */
  async function datei(name) { const s = [LISTE.motor, ...LISTE.teile].find((x) => x.datei === name); if (!s) throw new Error(`Unbekannte Datei: ${name}`); return (await L.lies(s)).blob(); }

  /** Le Worker des sons, fait de ce qui est sur l'appareil : aucun appel au réseau. Même parole que espeak-worker.js ; ce qu'on lui dit avant qu'il soit né attend. */
  function arbeiter() {
    const a = { onmessage: null, onerror: null, postMessage(m) { if (echt) echt.postMessage(m); else wartend.push(m); }, terminate() { tot = true; echt?.terminate(); } }; let echt = null, tot = false; const wartend = [];
    (async () => {
      const programm = await datei(LISTE.motor.datei), wasm = await datei(LISTE.teile[0].datei); if (tot) return;
      const u = welt.URL.createObjectURL(new welt.Blob([programm], { type: "text/javascript" })), w = new welt.Worker(u, { type: "module" });
      w.onmessage = (e) => { welt.URL.revokeObjectURL(u); a.onmessage?.(e); }; w.onerror = (e) => { welt.URL.revokeObjectURL(u); a.onerror?.(e); };
      w.postMessage({ programm: wasm }); for (const m of wartend.splice(0)) w.postMessage(m); echt = w;
    })().catch((e) => { if (!tot) a.onerror?.({ message: e.message }); });
    return a;
  }
  return { stand: L.stand, laden, datei, arbeiter, loeschen: async () => L.leeren() };
}
/** Ce que lager.js lit de la fenêtre (une fenêtre ne se recopie pas avec « ... »). */
const weltTeile = (w) => ({ caches: w.caches, crypto: w.crypto, Response: w.Response, navigator: w.navigator, location: w.location, setTimeout: (f, ms) => w.setTimeout(f, ms) });

const X = lauteLagerBauen();
export const { stand, laden, datei, arbeiter, loeschen } = X;
