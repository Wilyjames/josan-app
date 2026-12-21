// ============================================================
//  05.11.2026 · Lot E5 — « App complète » : ziehen zum Aktualisieren
//  (maîtrisé, app installée seulement), retour de mise à jour, manifeste
//  (raccourci, captures), pas de flash blanc, iPhone sans installation.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { ziehenUrteil, SEUIL_PX, istInstalliert, obenAngekommen } from "../ziehenZumAktualisieren.js";
import { vorNeuladenMerken, hinweisNehmen, UPDATE_HINWEIS_KEY } from "../updateHinweis.js";
import { iosOhneInstallation, installHinweisZeigen } from "../../notifications/iosInstallation.js";

const lager = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
afterEach(() => vi.unstubAllGlobals());

describe("ziehen zum Aktualisieren", () => {
  it("un petit glissé ne fait rien ; un vrai tirage recharge ; jamais pendant une saisie ni hors ligne", () => {
    expect(ziehenUrteil({ weg: SEUIL_PX - 1 }).tun).toBe("nichts");
    expect(ziehenUrteil({ weg: SEUIL_PX }).tun).toBe("neuladen");
    expect(ziehenUrteil({ weg: 200, eingabe: true })).toEqual({ tun: "nichts", text: "Eingabe läuft — erst speichern" });
    expect(ziehenUrteil({ weg: 200, online: false }).tun).toBe("nichts");
  });
  it("seulement dans l'app installée", () => {
    expect(istInstalliert({ navigator: { standalone: true } })).toBe(true);
    expect(istInstalliert({ navigator: {}, matchMedia: (q) => ({ matches: q === "(display-mode: standalone)" }) })).toBe(true);
    expect(istInstalliert({ navigator: {}, matchMedia: () => ({ matches: false }) })).toBe(false);
  });
  it("seulement tout en haut, page ET liste sous le doigt", () => {
    const wurzel = { scrollTop: 0 };
    const liste = { scrollTop: 0, nodeType: 1, parentElement: null };
    const ziel = { scrollTop: 0, nodeType: 1, parentElement: liste };
    const d = { scrollingElement: wurzel };
    expect(obenAngekommen(ziel, d)).toBe(true);
    liste.scrollTop = 40;
    expect(obenAngekommen(ziel, d)).toBe(false);
    liste.scrollTop = 0; wurzel.scrollTop = 5;
    expect(obenAngekommen(ziel, d)).toBe(false);
  });
  it("le geste natif de Chrome reste coupé (EXT-51) : la règle overscroll ne bouge pas", () => {
    expect(fs.readFileSync("index.html", "utf8")).toContain("html,body{overscroll-behavior-y:none}");
  });
});

describe("retour de mise à jour", () => {
  it("le build noté avant le rechargement se lit une fois au démarrage suivant", () => {
    const s = lager();
    vorNeuladenMerken("abc123", s);
    expect(s.m.get(UPDATE_HINWEIS_KEY)).toBe("abc123");
    expect(hinweisNehmen(s)).toBe("abc123");
    expect(hinweisNehmen(s)).toBe(null);
  });
  it("main.jsx note le build au rechargement automatique et montre la pastille au démarrage", () => {
    const m = fs.readFileSync("src/main.jsx", "utf8");
    expect(m).toMatch(/vorNeuladenMerken\(e\.data\.build\);[^\n]*\n\s*nachDerEingabe\(\(\) => saisieLaeuftIrgendwo\(\), \(\) => window\.location\.reload\(\)\);/);
    expect(m).toContain("const e5Start = () => { updateHinweisZeigen(); };");
  });
  it("08.11 Proprietaire : aucun glissé du doigt ne recharge l'app (ni geste maison, ni geste natif)", () => {
    const m = fs.readFileSync("src/main.jsx", "utf8");
    expect(m).not.toMatch(/ziehenZumAktualisierenInstallieren\(/);
    expect(m).not.toMatch(/from "\.\/modules\/pwa\/ziehenZumAktualisieren\.js"/);
    const st = fs.readFileSync("src/styles.js", "utf8");
    expect(st).toContain("html{max-width:100vw;overflow-x:hidden;overscroll-behavior-y:none}");
    expect(st).toContain("body{max-width:100vw;overflow-x:clip;overscroll-behavior-y:none}");
    // personne d'autre ne pose le geste : aucun fichier de l'app n'importe le module
    const quellen = fs.readdirSync("src", { recursive: true }).filter((f) => /\.(jsx?|mjs)$/.test(f) && !/__tests__/.test(f) && !/ziehenZumAktualisieren/.test(f));
    const poseurs = quellen.filter((f) => /ziehenZumAktualisieren/.test(fs.readFileSync("src/" + f, "utf8")));
    expect(poseurs).toEqual([]);
  });
});

describe("manifeste et démarrage", () => {
  const man = JSON.parse(fs.readFileSync("public/manifest.webmanifest", "utf8"));
  it("standalone, thème, raccourci vers la cloche, captures existantes", () => {
    expect(man.display).toBe("standalone");
    expect(man.theme_color).toBe("#0A1523");
    expect(man.shortcuts.map((s) => s.url)).toEqual(["/?notif=offen"]);
    for (const sc of man.screenshots) expect(fs.existsSync("public" + sc.src), sc.src).toBe(true);
    expect(man.screenshots.map((s) => s.form_factor).sort()).toEqual(["narrow", "wide"]);
  });
  it("pas de flash blanc : la page porte la couleur du voile tant qu'il est là", () => {
    expect(fs.readFileSync("index.html", "utf8")).toContain(":root:has(#boot0),:root:has(#boot0) body{background-color:#0C1826}");
  });
});

describe("iPhone dans Safari : le chemin vers les notifications est dit", () => {
  it("iPhone non installé → le hinweis ; installé ou Android → non", () => {
    expect(iosOhneInstallation({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)" }, { matchMedia: () => ({ matches: false }) })).toBe(true);
    expect(iosOhneInstallation({ userAgent: "iPhone", standalone: true })).toBe(false);
    expect(iosOhneInstallation({ userAgent: "Mozilla/5.0 (Linux; Android 14)" })).toBe(false);
    expect(installHinweisZeigen("unsupported", false, true)).toBe(true);
    expect(installHinweisZeigen("inaktiv", false, true)).toBe(false);
    expect(installHinweisZeigen("unsupported", true, true)).toBe(false);
  });
});
