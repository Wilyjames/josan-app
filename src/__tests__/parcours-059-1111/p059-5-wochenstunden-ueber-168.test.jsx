// ============================================================
//  P059-5 (parcours 059, 11.11.2026) — BANC DE COMPORTEMENT, vert après le lot K
//  (rouge sur 9d7684a035, avant la correction : « 200 » laissait le bouton armé).
//
//  Mesuré au navigateur : Lohn › Stundenlöhne › Vertragliche Wochenstunden,
//  Mitarbeiter choisi, h/Woche « 200 », Übernehmen — le bouton était actif, le
//  clic vidait le champ, RIEN n'était enregistré (`wochenstundenSetzen` rejette
//  > 168 en silence, vertragsWochen.js) et aucun mot ne le disait.
//  Attendu : bouton inactif, avec le motif (« bis 168 ») ; aucun chiffre changé —
//  l'écran refuse seulement ce que le calcul ignorait déjà.
//
//  Le dépôt n'a pas de DOM : le composant est APPELÉ (rendu à la main, l'état
//  posé d'avance dans l'ordre de ses `useState` : Mitarbeiter, Stunden, gültig
//  ab) et on lit le bouton de l'arbre rendu, puis on joue son `onClick`.
//  Données fabriquées.
// ============================================================
import { describe, it, expect, vi } from "vitest";

const zustand = { vor: [], gesetzt: [] };
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (i) => {
    const n = zustand.gesetzt.length;
    const v = n < zustand.vor.length ? zustand.vor[n] : (typeof i === "function" ? i() : i);
    const setzer = vi.fn();
    zustand.gesetzt.push(setzer);
    return [v, setzer];
  } };
});

const { default: VertragsWochenstunden } = await import("../../modules/lohn/components/VertragsWochenstunden.jsx");

function finde(el, test) {
  if (!el || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const k of el) { const f = finde(k, test); if (f) return f; } return null; }
  if (el.props && test(el)) return el;
  return finde(el.props && el.props.children, test);
}
const SD = { mitarbeiter: [{ id: "p059-ma", name: "P-MA-BANK-059" }] };
/** Monte l'écran avec la saisie donnée ; rend le bouton, la porte d'écriture et le setter du champ Stunden. */
function spiel(stunden, { maId = "p059-ma", ab = "2026-11-11" } = {}) {
  zustand.vor = [maId, stunden, ab]; zustand.gesetzt = [];
  const setStammdaten = vi.fn();
  const baum = VertragsWochenstunden({ sd: SD, setStammdaten, gesperrt: false, journal: null });
  const knopf = finde(baum, (e) => e.props["data-testid"] === "vws-uebernehmen");
  return { knopf, setStammdaten, setStunden: zustand.gesetzt[1] };
}

describe("P059-5 · Vertragliche Wochenstunden : plus de 168 h par semaine se refuse à l'écran, avec le motif", () => {
  it.each(["200", "168,5", "169", "99999"])("« %s » : bouton inactif, motif « bis 168 », le clic n'écrit rien et ne vide pas le champ", (stunden) => {
    const { knopf, setStammdaten, setStunden } = spiel(stunden);
    expect(knopf, "le bouton Übernehmen est rendu").toBeTruthy();
    expect(knopf.props.disabled).toBe(true);
    expect(knopf.props.title).toBe("Mitarbeiter, Stunden pro Woche (bis 168) und „gültig ab“ angeben");
    knopf.props.onClick();
    expect(setStammdaten).not.toHaveBeenCalled();
    expect(setStunden, "la saisie reste dans le champ").not.toHaveBeenCalled();
  });

  it.each([["168", 168], ["38,5", 38.5], ["0,5", 0.5]])("témoin — « %s » : bouton armé, sans motif ; le clic enregistre %s h et vide le champ", (stunden, soll) => {
    const { knopf, setStammdaten, setStunden } = spiel(stunden);
    expect(knopf.props.disabled).toBe(false);
    expect(knopf.props.title).toBe("");
    knopf.props.onClick();
    expect(setStammdaten).toHaveBeenCalledTimes(1);
    expect(setStammdaten.mock.calls[0][0].vertragsWochenstunden["p059-ma"]).toEqual([{ ab: "2026-11-11", stunden: soll }]);
    expect(setStunden).toHaveBeenCalledWith("");
  });

  it.each(["", "0", "-5", "abc"])("témoin — « %s » : inactif comme avant (rien ne s'élargit)", (stunden) => {
    const { knopf, setStammdaten } = spiel(stunden);
    expect(knopf.props.disabled).toBe(true);
    knopf.props.onClick();
    expect(setStammdaten).not.toHaveBeenCalled();
  });

  it("sans Mitarbeiter ou sans « gültig ab » : inactif, même avec 38 h", () => {
    expect(spiel("38", { maId: "" }).knopf.props.disabled).toBe(true);
    expect(spiel("38", { ab: "" }).knopf.props.disabled).toBe(true);
  });
});
