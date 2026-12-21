// ============================================================
//  Z1 · AP-A (13.12.2026) — BANC « JOSAN-ASSISTENT PREMIUM », part A (clé josan:assistent_premium_1213).
//   ① AUS = hier : KiSchalter caché ne rend rien, HeuteReiter ne pose aucun attribut neuf, la feuille n'est pas posée
//   ② AN : HeuteReiter marque le 0 (data-null) et l'état (data-stand) ; rien d'autre ne change dans le texte
//   ③ la feuille : chaque règle préfixée par body[data-ap="1213"], pas de px (sauf 1px), pas de couleur en dur, --fs-* seulement
//   ④ le point de montage : une seule balise <style>, posée une fois ; AssistentFrage.jsx et App.jsx intouchés
//  Données INVENTÉES, aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const WURZEL = path.resolve(__dirname, "../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const AN = { "josan:assistent_premium_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const LAGE = {
  morgen: { lesungen: [{ wort: "Was zu entscheiden ist", gemessen: true, zahl: 3 }, { wort: "Das Haus in fünf Zahlen", gemessen: false, fehlt: "" }] },
  abend: { saetze: [{ id: "a", text: "Heute erledigt", zahl: 0 }, { id: "b", text: "Bleibt offen", zahl: 2 }, { id: "c", text: "Heute ist nichts offen geblieben." }] },
  dauer: { faellig: [] },
};
const LISTE = [
  { id: "d1", satz: "Wochenbericht vorbereiten", rhythmus: { wochentag: 4, uhrzeit: "15:00" }, stand: "aktiv" },
  { id: "d2", satz: "Nachweise prüfen", rhythmus: { taeglich: true, uhrzeit: "08:00" }, stand: "pausiert" },
];
const heute = async () => {
  const H = (await import("../components/HeuteReiter.jsx")).default;
  return r(h(H, { lage: LAGE, dauerListe: LISTE, onVorbereiten: () => {}, onNeu: () => null, onStand: () => {} }));
};

describe("① AUS = hier", () => {
  it("la clé absente ou ≠ « an » : AUS", async () => {
    for (const karte of [{}, { "josan:assistent_premium_1213": "ein" }, { "josan:assistent_premium_1213": true }]) {
      await lade(karte);
      const S = await import("../premium/Stil.jsx");
      expect(S.assistentPremiumAn()).toBe(false);
    }
  });
  it("KiSchalter caché (sans smart.ki_knopf) ne rend rien ; le point de montage rend null", async () => {
    await lade({});
    const K = (await import("../../smart/components/KiSchalter.jsx")).default;
    const S = await import("../premium/Stil.jsx");
    expect(r(h(K, { drole: "gf", karte: {} }))).toBe("");
    expect(r(h(S.default))).toBe("");
  });
  it("HeuteReiter : aucun data-null, aucun data-stand", async () => {
    await lade({});
    const html = await heute();
    expect(html).not.toMatch(/data-null|data-stand|data-ap/);
    expect(html).toContain("Heute erledigt");
  });
});

describe("② AN", () => {
  it("HeuteReiter : le 0 porte data-null, l'état porte data-stand, le texte est le même qu'AUS", async () => {
    await lade({});
    const aus = await heute();
    await lade(AN);
    const S = await import("../premium/Stil.jsx");
    expect(S.assistentPremiumAn()).toBe(true);
    const an = await heute();
    expect(an).toMatch(/<span class="ja-zahl" data-null="">0<\/span>/);
    expect(an).toMatch(/<span class="ja-zahl">2<\/span>/);
    expect(an).toMatch(/<span class="ja-zahl">3<\/span>/);
    expect(an).toContain('data-stand="aktiv"');
    expect(an).toContain('data-stand="pausiert"');
    expect(an.replace(/ data-(null|stand)="[^"]*"/g, "")).toBe(aus);
    expect(an).not.toMatch(/<select|type="date"|undefined|NaN|\[object/);
  });
  it("KiSchalter visible : le bouton reste le même", async () => {
    await lade(AN);
    const K = (await import("../../smart/components/KiSchalter.jsx")).default;
    const html = r(h(K, { drole: "chefin", karte: { "smart.ki_knopf": "ein" } }));
    expect(html).toContain('data-anker="assistent.ki-schalter-knopf"');
    expect(html).toContain("Assistent KI");
  });
});

describe("③ la feuille", () => {
  it("chaque règle est préfixée, pas de px hors 1px, pas de couleur en dur, tailles --fs-*", async () => {
    await lade(AN);
    const S = await import("../premium/Stil.jsx");
    const css = S.AP_CSS;
    expect(css.length).toBeGreaterThan(1000);
    // un bloc @keyframes n'a pas de sélecteur (0%, 100%) : on le retire avant de lire les sélecteurs ;
    // les contrôles px / couleurs / tailles plus bas lisent toujours TOUTE la feuille, keyframes compris.
    const ohneKeyframes = css.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
    expect(ohneKeyframes).not.toContain("@keyframes");
    const ohneMedia = ohneKeyframes.replace(/@(media|container)[^{]*\{/g, "");
    const regeln = ohneMedia.split("}").map((x) => x.trim()).filter((x) => x.includes("{"));
    expect(regeln.length).toBeGreaterThan(40);
    for (const regel of regeln) {
      const sel = regel.split("{")[0];
      for (const teil of sel.split(",")) expect(teil.trim().startsWith('body[data-ap="1213"]'), teil).toBe(true);
    }
    for (const m of css.matchAll(/(\d*\.?\d+)px/g)) expect(m[1], m[0]).toBe("1");
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|!important/);
    for (const m of css.matchAll(/font-size:([^;}]+)/g)) expect(m[1]).toMatch(/^(var\(--fs-[a-z0-9]+\)|inherit)$/);
  });
  it("les fragments des parts B et C existent et sont des chaînes", async () => {
    const B = (await import("../premium/teil-gespraech.js")).default;
    const C = (await import("../premium/teil-verlauf.js")).default;
    expect(typeof B).toBe("string");
    expect(typeof C).toBe("string");
  });
});

describe("④ le point de montage", () => {
  it("apStilEinsetzen pose UNE balise, une seule fois", async () => {
    await lade(AN);
    const S = await import("../premium/Stil.jsx");
    const kinder = [];
    const doc = {
      head: { appendChild: (e) => kinder.push(e) },
      createElement: (t) => ({ tagName: t, id: "", textContent: "" }),
      getElementById: (id) => kinder.find((e) => e.id === id) || null,
    };
    expect(S.apStilEinsetzen(doc)).toBe(true);
    expect(S.apStilEinsetzen(doc)).toBe(false);
    expect(kinder).toHaveLength(1);
    expect(kinder[0].tagName).toBe("style");
    expect(kinder[0].id).toBe("josan-assistent-premium-1213");
    expect(kinder[0].textContent).toBe(S.AP_CSS);
  });
  it("monté par KiSchalter ; AssistentFrage.jsx et App.jsx ne le connaissent pas", () => {
    expect(lies("src/modules/smart/components/KiSchalter.jsx")).toContain("<AssistentPremiumStil />");
    expect(lies("src/modules/assistent/components/AssistentFrage.jsx")).not.toMatch(/assistent_premium_1213|premium\/Stil/);
    expect(lies("src/legacy/App.jsx")).not.toMatch(/assistent_premium_1213|data-ap/);
    expect(lies("src/modules/assistent/components/AssistentFrage.jsx").split("\n")).toHaveLength(952);
  });
  it("la fiche existe", () => {
    expect(lies("docs/schalter/josan-assistent-premium-1213.md")).toContain("josan:assistent_premium_1213");
  });
});
