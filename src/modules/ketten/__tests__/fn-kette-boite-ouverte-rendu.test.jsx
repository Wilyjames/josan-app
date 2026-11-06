// ============================================================
//  K3/mineurs — « la boîte reste ouverte après un refus », prouvé par le
//  RENDU et non plus par une expression régulière sur la source.
//
//  Pas de DOM de banc dans la maison : le composant est appelé comme une
//  fonction, `useState` est remplacé par un petit registre d'états, et le clic
//  est le VRAI `onClick` lu dans l'arbre rendu. Après chaque clic, on
//  re-rend et on regarde ce qui est peint.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const H = { etats: [], i: 0 };
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const k = H.i++;
    if (!(k in H.etats)) H.etats[k] = typeof init === "function" ? init() : init;
    return [H.etats[k], (v) => { H.etats[k] = typeof v === "function" ? v(H.etats[k]) : v; }];
  };
  return { ...R, useState, default: { ...R.default, useState } };
});

const { KetteAbbrechen, SchrittWiederholen } = await import("../components/KetteSteuerung.jsx");

const rendre = (C, props) => { H.i = 0; return C(props); };
const kinder = (n) => (n && n.props ? [].concat(n.props.children ?? []) : []);
function trouve(n, anker) {
  if (!n || typeof n !== "object") return null;
  if (Array.isArray(n)) { for (const x of n) { const t = trouve(x, anker); if (t) return t; } return null; }
  if (n.props && n.props["data-anker"] === anker) return n;
  return trouve(kinder(n), anker);
}
const dialog = (n) => {
  if (!n || typeof n !== "object") return false;
  if (Array.isArray(n)) return n.some(dialog);
  return (n.props && n.props.role === "alertdialog") || dialog(kinder(n));
};

// Une chaîne en cours : une étape a reçu un oui, rien n'est terminé.
const KETTE = { id: "k1", kette: "abwesenheit", schritte: [
  { code: "plan_ersetzen", stand: "erledigt", freigabe: { am: "x" } },
  { code: "bestaetigung_anfordern", stand: "fehlgeschlagen" },
] };

beforeEach(() => { H.etats = []; H.i = 0; });

describe("fn-kette · la boîte reste ouverte, par le rendu", () => {
  it("Kette abbrechen : un refus (false) garde la question ouverte ET le motif saisi", async () => {
    const appels = [];
    const props = { kette: KETTE, drole: "chefin", onAbbrechen: async (g) => { appels.push(g); return false; } };
    let t = rendre(KetteAbbrechen, props);
    expect(dialog(t)).toBe(false);
    trouve(t, "kette.abbrechen").props.onClick();
    t = rendre(KetteAbbrechen, props);
    expect(dialog(t)).toBe(true);
    trouve(t, "kette.abbrechen-grund").props.onChange({ target: { value: "  Absage  " } });
    t = rendre(KetteAbbrechen, props);
    await trouve(t, "kette.abbrechen-bestaetigen").props.onClick();
    expect(appels).toEqual(["Absage"]);
    t = rendre(KetteAbbrechen, props);
    expect(dialog(t), "après un refus, la question reste peinte").toBe(true);
    expect(trouve(t, "kette.abbrechen-grund").props.value, "le motif n'est pas perdu").toBe("  Absage  ");
  });

  it("Kette abbrechen : un succès ferme la question et vide le motif", async () => {
    const props = { kette: KETTE, drole: "chefin", onAbbrechen: async () => true };
    let t = rendre(KetteAbbrechen, props);
    trouve(t, "kette.abbrechen").props.onClick();
    t = rendre(KetteAbbrechen, props);
    trouve(t, "kette.abbrechen-grund").props.onChange({ target: { value: "Absage" } });
    t = rendre(KetteAbbrechen, props);
    await trouve(t, "kette.abbrechen-bestaetigen").props.onClick();
    t = rendre(KetteAbbrechen, props);
    expect(dialog(t)).toBe(false);
    trouve(t, "kette.abbrechen").props.onClick();
    t = rendre(KetteAbbrechen, props);
    expect(trouve(t, "kette.abbrechen-grund").props.value).toBe("");
  });

  it("Schritt wiederholen : un refus garde la question ouverte, un succès la ferme", async () => {
    for (const [rendu, ouvert] of [[false, true], [true, false]]) {
      H.etats = [];
      const props = { code: "bestaetigung_anfordern", onWiederholen: async () => rendu };
      let t = rendre(SchrittWiederholen, props);
      trouve(t, "kette.wiederholen-bestaetigung_anfordern").props.onClick();
      t = rendre(SchrittWiederholen, props);
      await trouve(t, "kette.wiederholen-bestaetigen").props.onClick();
      t = rendre(SchrittWiederholen, props);
      expect(!!trouve(t, "kette.wiederholen-bestaetigen"), `rendu ${rendu}`).toBe(ouvert);
    }
  });
});
