// ============================================================
//  R3.4 · U6 (27.10.2026, Staging après la bascule du client) — UN ONGLET
//  OUVERT SURVIT À LA DISPARITION DES ANCIENS CHUNKS.
//  Vu : la vue Unterkunft tombait sur « Failed to load module script … MIME
//  type text/html » puis « Cannot read properties of undefined (reading
//  'default') ». La chaîne, lue dans le preload helper de Vite 8.1.4 : le
//  gestionnaire `vite:preloadError` appelait `preventDefault()` même quand il
//  ne rechargeait PAS (saisie en cours) ; Vite avale alors l'erreur et
//  l'import se résout à `undefined` ; React.lazy lit `.default` → l'écran
//  tombe sur une erreur que personne ne reconnaît comme « chunk périmé ».
//  Ce banc rejoue le helper de Vite (même règle : événement annulable, erreur
//  relancée sauf `defaultPrevented`) :
//   ① saisie en cours : l'import ÉCHOUE avec l'erreur reconnue, il ne se
//     résout pas à `undefined` (ROUGE SANS LE CORRECTIF) ; la saisie finie,
//     UN rechargement ;
//   ② hors saisie : erreur empêchée, UN rechargement ;
//   ③ garde anti-boucle : un second échec dans la minute ne recharge pas, et
//     l'erreur reste visible ;
//   ④ un module livré vide devient une erreur de chunk périmé (barrière :
//     message « Neue Version » et rechargement), et `faul()` passe par là
//     (ROUGE SANS LE CORRECTIF).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { installiereChunkNeuladung } from "../neuladung.js";
import { istVeralteterChunk, modulGeliefert } from "../chunkFehler.js";

const CHUNK = new TypeError("Failed to fetch dynamically imported module: https://josan.example/assets/UnterkunftBereich-Ab12.js");

function fenster() {
  let hoerer = null, takt = null;
  const reloads = [];
  return {
    addEventListener: (typ, fn) => { if (typ === "vite:preloadError") hoerer = fn; },
    location: { reload: () => reloads.push(1) },
    setInterval: (fn) => { takt = fn; return 1; },
    clearInterval: () => { takt = null; },
    reloads,
    tick: () => takt && takt(),
    // le helper de Vite (preload, handlePreloadError) : `baseModule().catch(handlePreloadError)`
    importiere(fehler = CHUNK) {
      return Promise.reject(fehler).catch((err) => {
        const e = { payload: err, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
        if (hoerer) hoerer(e);
        if (!e.defaultPrevented) throw err;
      });
    },
  };
}
const lager = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

describe("R3.4 · U6 · chunk disparu après la bascule", () => {
  it("① saisie en cours : l'import échoue, reconnu ; la saisie finie, un rechargement", async () => {
    const f = fenster();
    let besetzt = true;
    installiereChunkNeuladung({ fenster: f, speicher: lager(), laeuftEingabe: () => besetzt });
    let fehler = null, modul = "pas résolu";
    await f.importiere().then((m) => { modul = m; }, (e) => { fehler = e; });
    expect(modul, "jamais `undefined` : React.lazy lirait undefined.default").toBe("pas résolu");
    expect(istVeralteterChunk(fehler)).toBe(true);
    expect(f.reloads).toHaveLength(0);
    f.tick();
    expect(f.reloads).toHaveLength(0);
    besetzt = false;
    f.tick();
    expect(f.reloads).toHaveLength(1);
  });

  it("② hors saisie : erreur empêchée, un rechargement", async () => {
    const f = fenster();
    installiereChunkNeuladung({ fenster: f, speicher: lager(), laeuftEingabe: () => false });
    const m = await f.importiere();
    expect(m).toBeUndefined();   // Vite : erreur avalée, la page recharge
    expect(f.reloads).toHaveLength(1);
  });

  it("③ garde anti-boucle : second échec dans la minute → pas de rechargement, erreur visible", async () => {
    const f = fenster();
    installiereChunkNeuladung({ fenster: f, speicher: lager(), laeuftEingabe: () => false });
    await f.importiere();
    let fehler = null;
    await f.importiere().catch((e) => { fehler = e; });
    expect(f.reloads).toHaveLength(1);
    expect(fehler).toBe(CHUNK);
  });

  it("④ un module livré vide = chunk périmé ; faul() passe par là", () => {
    const echt = { default: () => null };
    expect(modulGeliefert(echt)).toBe(echt);
    for (const leer of [undefined, null, {}]) {
      let e = null;
      try { modulGeliefert(leer); } catch (x) { e = x; }
      expect(istVeralteterChunk(e), String(leer)).toBe(true);
    }
    const faul = fs.readFileSync(path.join(process.cwd(), "src/components/FaulerBildschirm.jsx"), "utf8");
    // K4-MA-SPINNER (Hotfix 15) : `lade` läuft über das einmalige Nachladen (lib/ladeWache.js#ladeMitNachladen) ; `modulGeliefert` bleibt im React.lazy-Pfad.
    expect(faul).toContain("React.lazy(() => Promise.resolve().then(nachladen).then(modulGeliefert))");
    expect(faul).toContain("ladeMitNachladen(lade, ");
  });
});
