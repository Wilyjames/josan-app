// ============================================================
//  Z1 · FARBE-R (13.12.2026) — LES ONGLETS DU REGLER EN COULEUR (clé zwilling:farbe_premium_1213, AUS par défaut).
//   ① AUS : les huit onglets premium + la table des titulaires, à l'octet du rendu de l'essai pose n (5b7489ad20 ; reprise 19.12, empreinte d'origine 7753802f0f) —
//      empreinte (longueur + sha256 par onglet) prise sur ce commit (FARBE_GOLD_SCHREIBEN=1), __fixtures__/farbe-r-aus-gold.json
//   ② AN : l'attribut et la feuille posés, les jetons --zp-* partagés, ni <select> ni date native, pas de px ni #000
//   ③ contraste : chaque teinte de texte ≥ 4,5:1 sur la carte, le fond et son fond teinté (clair et sombre)
//   ④ défaut 3 : un compte sans nom dit « Konto ohne Namen » (AN) ; la Vertretung absente se dit en mots
// ============================================================
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const GOLD = path.join(process.cwd(), "src/modules/zwillingRegler/__tests__/__fixtures__/farbe-r-aus-gold.json");
const TABS = ["ziele", "glieder", "fristen", "szenarien", "vergleich", "autonomie", "uebersicht", "verlauf"];
const HEUTE = "2026-12-13";

async function lade({ farbe = null } = {}) {
  vi.resetModules();
  const karte = { "zwilling:regler_1213": "an", "zwilling:leitstand_voll_1213": "an", "zwilling:fristen_wirken_1213": "an", "zwilling:regler_premium_1213": "an",
    "zwilling:concept_reste_1213": "an", ...(farbe ? { "zwilling:farbe_premium_1213": farbe } : {}) };
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const W = await import("./hotfix-regler-1213.welt.js");
  const daten = W.leitstand(HEUTE, false);
  vi.doMock("../leitstand/laden.js", async (orig) => ({ ...(await orig()), useLeitstandDaten: () => ({ daten, neu: () => {} }) }));
  const RR = await import("../conceptReste/reglerReste.js");
  RR._titulareSetzen(W.PROFILE.map((p, i) => ({ profil: p, titulare: [
    ...(i % 4 === 3 ? [] : [{ name: i % 3 === 0 ? "Konto Nordbaustelle-Langname (erfunden)" : `Konto ${String.fromCharCode(65 + i)} (erfunden)`, abwesend: p === "fuhrpark" }]),
    ...(i % 5 === 1 ? [{ name: "Ohne Namen", abwesend: false }] : [])] })));
  return { W };
}
async function seiten() {
  const { W } = await lade.aktuell();
  const { ReglerAnsicht } = await import("../etape7/ReglerSeite.jsx");
  const LESEN = W.lesen(true, false);
  const porten = { lesen: async () => LESEN, ziel: async (m) => W.detail(m), autonomieLesen: async () => ({ zeilen: [], darf_autonomie: true }), vorschau: async () => ({}),
    speichern: async () => ({}), annehmen: async () => ({}), verwerfen: async () => ({}), fristSetzen: async () => ({}), sollSetzen: async () => ({}), autonomieSetzen: async () => ({}) };
  const kette = { heute: HEUTE, setzen: async () => ({}), lesen: async () => ({}) };
  return Object.fromEntries(TABS.map((t) => [t, r(h(ReglerAnsicht, { porten, start: LESEN, kette, tabStart: t }))]));
}
lade.aktuell = () => lade();

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-13T09:00:00Z")); });
afterEach(() => { vi.doUnmock("../leitstand/laden.js"); vi.unstubAllGlobals(); vi.resetModules(); vi.useRealTimers(); });

describe("① AUS : le rendu de la prod, à l'octet", () => {
  // 24.12 (Z3) : empreinte reprise, un seul écart mesuré : « im Diagnose » → « in der Diagnose » (faute corrigée).
  it("les huit onglets (clé absente) = l'empreinte prise sur 5b7489ad20", async () => {
    lade.aktuell = () => lade();
    const jetzt = await seiten();
    // REGLER-100 n° 4 (Chef, 25.12.2026) : l'onglet « Einstellungen » est nouveau sur la page ; sans lui, tout le reste est encore l'empreinte d'hier
    for (const t of TABS) { expect(jetzt[t]).toContain('data-tab="einstellungen"'); jetzt[t] = jetzt[t].replace(/<button[^>]*data-tab="einstellungen"[^>]*>Einstellungen<\/button>/, ""); }
    const abdruck = Object.fromEntries(TABS.map((t) => [t, { laenge: jetzt[t].length, sha256: crypto.createHash("sha256").update(jetzt[t]).digest("hex") }]));
    if (process.env.FARBE_GOLD_SCHREIBEN === "1") { fs.writeFileSync(GOLD, `${JSON.stringify(abdruck, null, 1)}\n`); return; }
    const gold = JSON.parse(fs.readFileSync(GOLD, "utf8"));
    for (const t of TABS) {
      expect(jetzt[t].length, t).toBeGreaterThan(500);
      expect(abdruck[t], t).toEqual(gold[t]);
    }
  });
  it("clé « aus » écrite = clé absente", async () => {
    lade.aktuell = () => lade({ farbe: "aus" });
    const aus = await seiten();
    lade.aktuell = () => lade();
    const ohne = await seiten();
    for (const t of TABS) { expect(aus[t]).toBe(ohne[t]); expect(aus[t]).not.toContain("data-zp-farbe"); expect(aus[t]).not.toContain("--zp-"); }
  });
});

describe("② AN : la couleur posée, les règles d'écran tenues", () => {
  it("chaque onglet porte data-zp-farbe et la feuille --zp-* ; ni <select> ni date ; pas de px ni #000 dans la feuille neuve", async () => {
    lade.aktuell = () => lade({ farbe: "an" });
    const an = await seiten();
    for (const t of TABS) {
      expect(an[t], t).toContain('data-zp-farbe=""');
      expect(an[t], t).toContain("--zp-ziel:");
      expect(an[t]).not.toMatch(/<select/i);
      expect(an[t]).not.toMatch(/type="date"/);
      expect(an[t]).not.toMatch(/undefined|NaN|\[object/);
    }
    const { REGLER_FARBE_CSS } = await import("../reglerPremium/farbeStil.js");
    const { ZP_FARBE_TOKENS } = await import("../farbePremium.js");
    for (const css of [REGLER_FARBE_CSS, ZP_FARBE_TOKENS]) {
      expect(css).not.toMatch(/\d px|\dpx/);
      expect(css).not.toMatch(/#000\b|#000000/i);
    }
    expect(REGLER_FARBE_CSS).not.toMatch(/#[0-9a-f]{3,6}\b/i);   // aucune couleur en dur : tout passe par les jetons
  });
  it("Übersicht : « Konto ohne Namen », « Keine Vertretung » en mots ; AUS : le nom du serveur, le tiret d'hier", async () => {
    lade.aktuell = () => lade({ farbe: "an" });
    const an = (await seiten()).uebersicht;
    expect(an).toContain("Konto ohne Namen");
    expect(an).not.toMatch(/>Ohne Namen</);
    expect(an).toContain('class="zr-ohne-vertretung">Keine Vertretung');
    lade.aktuell = () => lade();
    const aus = (await seiten()).uebersicht;
    expect(aus).not.toContain("Konto ohne Namen");
    expect(aus).toContain(">Ohne Namen<");
  });
});

describe("③ contraste ≥ 4,5:1", () => {
  const L = (x) => { const c = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const K = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  it("clair (#FFFFFF, #F6F4EE) et sombre (#1B222D, #141922, #232C39), sur le fond teinté aussi ; bouton principal", async () => {
    const { ZP_HELL, ZP_DUNKEL, ZP_SINNE, ZP_HAUPT } = await import("../farbePremium.js");
    for (const [t, fonds] of [[ZP_HELL, ["#FFFFFF", "#F6F4EE"]], [ZP_DUNKEL, ["#1B222D", "#141922", "#232C39"]]]) {
      for (const s of ZP_SINNE) for (const f of [...fonds, t[s][1]]) expect(K(t[s][0], f), `${s} sur ${f}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(K(...ZP_HAUPT.hell)).toBeGreaterThanOrEqual(4.5);
    expect(K(...ZP_HAUPT.dunkel)).toBeGreaterThanOrEqual(4.5);
    // la chip active : la carte écrite sur la teinte pleine
    for (const s of ZP_SINNE) { expect(K(ZP_HELL[s][0], "#FFFFFF")).toBeGreaterThanOrEqual(4.5); expect(K(ZP_DUNKEL[s][0], "#1B222D")).toBeGreaterThanOrEqual(4.5); }
  });
});
