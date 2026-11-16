// ROUGE VOULU : le menu « Kraftstoff » du Teamleiter porte un compteur (« Kraftstoff 1 », puis 2) alors que
// l'abzeichen est réservé à `kraftstoff.bearbeiten` — à verdir par la correction dans
// src/modules/kraftstoff/hooks.js:284-293 (useLeitstandBadge).
//
// Joué (parcours 013, 11.11.2026, build local + PGlite) : connexion Teamleiter → menu « Kraftstoff 1 » dès la
// Lage, avant d'ouvrir le module ; après une nouvelle Anfrage « Kraftstoff 2 ». App.jsx:4355 appelle
// `useLeitstandBadge(allow.includes("fuel") && rechtOderStandard("kraftstoff.bearbeiten", …))` → false pour le
// Teamleiter. Mais `enabled:false` ne vide pas une requête : la MÊME clé ["kraftstoff","leitstand"] est remplie
// par d'autres lecteurs (App.jsx:4438 et 7439, useAnfragen.js:36, UnterkunftBereich/Waechter, le Leitstand
// lui-même) et le crochet compte ce cache-là. Un compteur « à traiter » sur un profil qui ne peut rien traiter.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useLeitstandBadge } from "../../modules/kraftstoff/hooks.js";

const cache = { anfragen: [{ id: "a1", status: "eingereicht" }, { id: "a4", status: "beleg_erhalten", beleg: { status: "eingereicht" } }] };
function Zaehler({ enabled }) { return <i>{useLeitstandBadge(enabled)}</i>; }
const zaehle = (enabled) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(["kraftstoff", "leitstand"], cache);   // un autre écran a déjà lu le Leitstand
  return renderToStaticMarkup(<QueryClientProvider client={qc}><Zaehler enabled={enabled} /></QueryClientProvider>);
};

describe("parcours 013 · F1 — l'abzeichen Kraftstoff suit le droit, pas le cache", () => {
  it("avec le droit : il compte ce qui attend (2)", () => {
    expect(zaehle(true)).toBe("<i>2</i>");
  });
  it("sans le droit (Teamleiter) : 0, même si le cache est rempli par un autre lecteur", () => {
    expect(zaehle(false)).toBe("<i>0</i>");
  });
});
