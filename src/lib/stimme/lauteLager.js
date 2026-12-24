// ============================================================
//  espeak-ng GARDÉ SUR L'APPAREIL (SRV2, 24.12.2026) : les deux fichiers du programme des sons, sans changement, contrôlés et gardés une fois (lager.js).
//  Sans eux, la voix de Wily (sprecher.js) ne parle pas hors réseau : le cache du navigateur seul peut les jeter.
//  Ce fichier ne lance rien et ne lie rien : il rend des octets. Le Worker GPL (public/stimme/espeak-ng-1.0.2/) reste à part.
// ============================================================
import { lagerBauen } from "./lager.js";

export const LAGER = "josan-stimme-laute";
export const LISTE = Object.freeze({ version: "espeak-ng-1.0.2", basis: "/stimme/espeak-ng-1.0.2/",
  motor: { datei: "espeak-ng.js", bytes: 178386, sha: "406c6655a6cacf34d84fc69dc4478c81b71518809080ce2d05df1b706d76429d" },
  teile: [{ datei: "espeak-ng.wasm", bytes: 18485010, sha: "10d24bb7e4124e983aa9cd8cd96c52c8ea4b607d81956ec70846684e2827d532" }] });
const WORTE = { fehlt: "Die Stimme ist noch nicht geladen.", beschaedigt: "Ein Teil der Stimme kam nicht richtig an.",
  speicher: "Dieses Gerät hat zu wenig Speicher für die Stimme.", browser: "Dieser Browser kann die Stimme auf dem Gerät nicht." };

/** `welt` : seulement pour les essais ; dans l'app, la fenêtre. */
export function lauteLagerBauen(welt = globalThis) {
  const grund = () => (typeof welt.WebAssembly !== "object" || typeof welt.Worker !== "function" || !welt.caches || !welt.crypto?.subtle ? "browser" : null);
  const L = lagerBauen({ welt, name: LAGER, L: LISTE, grund, worte: WORTE });
  /** « espeak-ng.js » ou « espeak-ng.wasm » → Blob ; pas encore chargé : erreur « fehlt ». */
  async function datei(name) { const s = [LISTE.motor, ...LISTE.teile].find((x) => x.datei === name); if (!s) throw new Error(`Unbekannte Datei: ${name}`); return (await L.lies(s)).blob(); }
  return { stand: L.stand, laden: L.laden, datei, loeschen: async () => L.leeren() };
}
const X = lauteLagerBauen();
export const { stand, laden, datei, loeschen } = X;
