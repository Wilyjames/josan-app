// PR-off-l-03 (M2.p-off-l) — réseau mort, navigator.onLine VRAI : la lecture du profil tombe SANS statut HTTP
// avant l'échéance du veilleur (8 s). Avant : écran « Keine Verbindung » bloquant à ~7,6 s, la mémoire de
// l'appareil jamais essayée. Après : l'échec de réseau (status 0, ou rejet) entre par la mémoire, comme le
// mode avion ; une réponse du serveur (statut ≥ 1) passe telle quelle.
// Le banc évalue LE CODE de src/AuthGate.jsx (l'entrée par la mémoire et la branche d'échec), sans DOM.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { profilWacheAusgang } from "../../lib/ladeWache.js";
import { profilNotausgang } from "../../lib/profil-laden.js";

const AG = fs.readFileSync(path.join(process.cwd(), "src/AuthGate.jsx"), "utf8");
const HELFER_A = AG.indexOf("const ausDemGedaechtnis = () => {");
const HELFER_E = AG.indexOf("    const uhr = setTimeout(", HELFER_A);
const ZWEIG_A = AG.indexOf("if (erg.zustand !== \"ok\") {", HELFER_E);
const ZWEIG_E = AG.indexOf("// Multi-profils (18.07)", ZWEIG_A);
const FANG_A = AG.indexOf(".catch(() => {", ZWEIG_E);
const FANG_E = AG.indexOf("return () => { cancel = true;", FANG_A);

function lauf({ status, gemerkt, wurf = false }) {
  const z = { profile: undefined, zustand: undefined, grund: undefined, welt: undefined };
  const helfer = AG.slice(HELFER_A, HELFER_E);
  const zweig = AG.slice(ZWEIG_A, ZWEIG_E).replace(/^if \(erg\.zustand !== "ok"\) \{/, "if (erg.zustand !== \"ok\") {").trim();
  const fang = AG.slice(FANG_A, FANG_E).trim().replace(/^\.catch\(/, "(").replace(/;\s*$/, "");
  const src = `let durchDenNotausgang=false, sitzungTotGesehen=false, cancel=false; const notausgangRef={current:false};
    ${helfer}
    const fertig=()=>{};
    if (wurf) { const f = ${fang}; f(); return; }
    (function(){ ${zweig.replace(/\}\s*$/, "}")} })();`;
  const ctx = {
    session: { user: { id: "konto-1" } }, status, wurf,
    erg: { zustand: "fehler" }, error: { message: "TypeError: Failed to fetch" },
    profilErinnert: () => gemerkt, profilWacheAusgang, profilNotausgang,
    weltDerSitzung: () => "echt", weltZugang: () => ({ ok: true }), weltVerweigern: () => { z.zustand = "verweigert"; },
    setWelt: (w) => { z.welt = w; }, setProfile: (p) => { z.profile = p; }, setZustand: (s) => { z.zustand = s; },
    setLadeGrundS: (g) => { z.grund = g; }, ladeGrund: () => "server",
  };
  new Function(...Object.keys(ctx), src)(...Object.values(ctx));
  return z;
}
const GEMERKT = { id: "konto-1", role: "mitarbeiter" };

describe("PR-off-l-03 — réseau mort, onLine vrai : la mémoire de l'appareil est essayée", () => {
  it("les morceaux sont dans AuthGate.jsx", () => {
    expect([HELFER_A > 0, HELFER_E > HELFER_A, ZWEIG_A > HELFER_E, FANG_A > ZWEIG_E]).toEqual([true, true, true, true]);
  });
  it("① lecture tombée sans statut (status 0) + rôle en mémoire → entrée par la mémoire", () => {
    expect(lauf({ status: 0, gemerkt: GEMERKT })).toMatchObject({ zustand: "ok", profile: GEMERKT, welt: "echt" });
  });
  it("② rejet (fetch coupé) + rôle en mémoire → entrée par la mémoire", () => {
    expect(lauf({ status: 0, gemerkt: GEMERKT, wurf: true })).toMatchObject({ zustand: "ok", profile: GEMERKT });
  });
  it("③ réponse du serveur (500) → l'écran d'erreur, rien d'élargi", () => {
    expect(lauf({ status: 500, gemerkt: GEMERKT })).toMatchObject({ zustand: "fehler", profile: null });
  });
  it("④ sans mémoire → l'écran d'erreur réseau comme avant", () => {
    expect(lauf({ status: 0, gemerkt: null })).toMatchObject({ zustand: "fehler", profile: null, grund: "server" });
  });
});
