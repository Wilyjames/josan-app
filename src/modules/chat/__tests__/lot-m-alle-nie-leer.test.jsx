// ============================================================
//  LOT M (11.11.2026) — « ALLE MITARBEITER » N'OUVRE PLUS UN ÉCRAN VIDE (Team du Mitarbeiter, palette).
//  Vu par la fenêtre vidéo. Cause (chat/components/AlleMitarbeiterKanal.jsx, `if (!z.mitglied) return null`) : tant que
//  team_alle_lesen n'a pas répondu — et pour toujours si elle tombe — le fil plein écran ne rendait RIEN, pas même « retour ».
//   ① avant la réponse : en-tête, bouton retour, « wird geladen … » ;
//   ② la lecture tombe (null) ou lève : « Zurzeit nicht abrufbar », le retour reste ; aucun message, aucune saisie ;
//   ③ la lecture répond : le fil, comme avant ;
//   ④ hors palette (Disposition, ancien écran) : rien, comme avant (team-alle-offen l'exige).
//  Rouge avant : ① et ② rendaient "".
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const EFFEKTE = [];
const rt = { hooks: [], i: 0 };
vi.mock("react", async (orig) => {
  const R = await orig();
  const gleich = (a, b) => a && b && a.length === b.length && a.every((d, k) => Object.is(d, b[k]));
  const useState = (init) => { const i = rt.i++; if (!(i in rt.hooks)) { const h = { v: typeof init === "function" ? init() : init }; h.set = (n) => { h.v = typeof n === "function" ? n(h.v) : n; }; rt.hooks[i] = h; } return [rt.hooks[i].v, rt.hooks[i].set]; };
  const useRef = (init) => { const i = rt.i++; if (!(i in rt.hooks)) rt.hooks[i] = { current: init }; return rt.hooks[i]; };
  const merke = (fn, deps) => { const i = rt.i++; const alt = rt.hooks[i]; if (alt && gleich(deps, alt.deps)) return alt.v; const v = fn(); rt.hooks[i] = { v, deps }; return v; };
  const useEffect = (fn, deps) => { const i = rt.i++; const alt = rt.hooks[i]; if (!alt || !gleich(deps, alt.deps)) { rt.hooks[i] = { deps }; EFFEKTE.push(fn); } };
  return { ...R, default: R, useState, useRef, useEffect, useMemo: merke, useCallback: (fn, deps) => merke(() => fn, deps) };
});
const { default: AlleMitarbeiterKanal } = await import("../components/AlleMitarbeiterKanal.jsx");

const tt = (x) => x;
const ANTWORT = { zaehler: null, nachrichten: [{ id: "a1", wer: "Kai", mein: false, text: "Hallo zusammen", am: "2026-11-09T08:00:00Z", gelesen: true }] };
const serverMit = (lesen) => ({ alleLesen: lesen, alleGelesen: () => {}, alleSenden: async () => ({}), alleZitate: async () => null, alleZurueckziehen: async () => {} });
/** Joue le composant vrai : rendu, effets, attente des promesses, nouveau rendu — et rend le HTML de chaque étape. */
async function spiele(server, palette = true) {
  rt.hooks = []; EFFEKTE.length = 0;
  const html = () => { rt.i = 0; const el = AlleMitarbeiterKanal({ server, tt, palette, onZurueck: () => {} }); return el ? renderToStaticMarkup(el) : ""; };
  const erst = html();
  for (const f of EFFEKTE.splice(0)) { try { f(); } catch { /* effet annexe (profil, noms) : sans objet ici */ } }
  await new Promise((r) => setTimeout(r, 20));
  return { erst, dann: html() };
}

describe("Alle Mitarbeiter (palette) : jamais un écran vide", () => {
  it("① avant la réponse : en-tête, retour, « wird geladen … »", async () => {
    const { erst } = await spiele(serverMit(() => new Promise(() => {})));
    expect(erst).toContain('data-stand="laedt"'); expect(erst).toContain('data-a="w-back"');
    expect(erst).toContain("Alle Mitarbeiter"); expect(erst).toContain("wird geladen …");
  });
  it("② la lecture tombe ou lève : « Zurzeit nicht abrufbar », le retour reste, rien d'autre", async () => {
    for (const lesen of [async () => null, async () => { throw new Error("réseau"); }]) {
      const { dann } = await spiele(serverMit(lesen));
      expect(dann).toContain('data-stand="unlesbar"'); expect(dann).toContain("Zurzeit nicht abrufbar"); expect(dann).toContain('data-a="w-back"');
      expect(dann).not.toContain("alle-nachricht"); expect(dann).not.toContain("alle-text");
    }
  });
  it("③ la lecture répond : le fil, comme avant", async () => {
    const { dann } = await spiele(serverMit(async () => ANTWORT));
    expect(dann).toContain("Hallo zusammen"); expect(dann).toContain('data-anker="alle-text"'); expect(dann).not.toContain("data-stand=");
  });
  it("④ hors palette : rien, comme avant", async () => {
    const { erst, dann } = await spiele(serverMit(async () => null), false);
    expect([erst, dann]).toEqual(["", ""]);
  });
});
