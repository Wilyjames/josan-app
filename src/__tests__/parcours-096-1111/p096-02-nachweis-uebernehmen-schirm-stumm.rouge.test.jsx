// ROUGE VOULU : « übernehmen » d'un Nachweis eingereicht écrit la pièce mais l'écran ne se relit pas (toujours « Noch keine Dokumente », le bouton reste) — à verdir par la correction dans src/modules/verwaltung/BefaehigungFelder.jsx:40
// ============================================================
//  PARCOURS 096 · Administrator (master) · Dokumente & Befähigungen · faute P096-02.
//
//  Geste réel (build local, monde de banc) : Personal › Dokumente & Befähigungen
//  › Unterlagenkasten « Dorian Hellmann » › « 📥 Eingereichte Nachweise (1) —
//  Sehtest G25 » › übernehmen. Toast « Nachweis übernommen — bitte
//  kontrollieren »… et l'écran ne bouge pas : « Noch keine Dokumente für
//  diesen Mitarbeiter », l'entrée eingereicht et son bouton restent. La pièce
//  est pourtant dans state:verwaltung (lue en base) ; elle n'apparaît qu'après
//  un rechargement de la page.
//
//  Cause : BefaehigungFelder.jsx:40 appelle `nachweisUebernehmen` (module
//  nachweisUebernahme.js) qui écrit par `verwaltungRepository` EN DIRECT ; le
//  hook `useVerwaltung` (hooks.js l.30) n'invalide la requête ["verwaltung"]
//  que pour les gestes passés par ses `aktion(...)`. Personne ne dit à la vue
//  de se relire.
//
//  Le dépôt n'a pas de DOM : le composant est appelé tel quel (useState
//  bouchonné), son bouton « übernehmen » est pressé, et l'on regarde ce que la
//  vue de l'écran (la requête ["verwaltung","uebersicht"]) apprend.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (v) => [typeof v === "function" ? v() : v, () => {}];
  return { ...R, useState, default: { ...R.default, useState } };
});

const { MEM, setDemo, sSet } = await import("../../lib/storage.js");
const { VERWALTUNG_KEY, verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
const { _resetDemo } = await import("../../modules/notifications/repository.js");
const { queryClient } = await import("../../data/queryClient.js");
const { EingereichteNachweise } = await import("../../modules/verwaltung/BefaehigungFelder.jsx");

const leer = { maDokumente: [], dokumentTypen: [], schulungen: [], kostenPositionen: [], psaArtikel: [],
  psaBestellungen: [], urlaubKonto: {}, urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [] };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
  queryClient.clear();
});

/** Le premier élément de l'arbre dont `pred` est vrai. */
function finde(el, pred) {
  if (!el || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const x of el) { const r = finde(x, pred); if (r) return r; } return null; }
  if (pred(el)) return el;
  return finde(el.props && el.props.children, pred);
}

describe("P096-02 · übernehmen relit l'écran", () => {
  it("après le geste, la vue « verwaltung » de l'écran montre la pièce reprise", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer });
    const KEY = ["verwaltung", "uebersicht"];
    await queryClient.fetchQuery({ queryKey: KEY, queryFn: () => verwaltungRepository.uebersicht() });
    expect((queryClient.getQueryData(KEY).maDokumente || []).length).toBe(0);

    const toasts = [];
    const q = { id: "q1", maId: "m-erfunden", name: "Sehtest G25", ablauf: "2027-09-07" };
    const baum = EingereichteNachweise({ qualis: [q], maId: "m-erfunden", toast: (t, art) => toasts.push([t, art]) });
    const knopf = finde(baum, (e) => typeof e.props?.onClick === "function" && /übernehmen/.test(String(e.props.children)));
    expect(knopf, "le bouton « übernehmen » est rendu").toBeTruthy();
    await knopf.props.onClick();

    expect(toasts[0][1], "le geste a réussi (pas de toast d'erreur)").not.toBe("err");
    const zustand = queryClient.getQueryState(KEY);
    const neuGelesen = zustand.isInvalidated
      || (queryClient.getQueryData(KEY).maDokumente || []).some((d) => d.quelle && d.quelle.id === "q1");
    expect(neuGelesen, "la vue de l'écran est relue (invalidée) ou porte déjà la pièce reprise").toBe(true);
  });
});
