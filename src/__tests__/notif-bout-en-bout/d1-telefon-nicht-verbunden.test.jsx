// ============================================================
//  notif-bout-en-bout · D1 (client) — « 📵 N Mitarbeiter ohne verbundenes
//  Handy » dans la cloche de la Dispo. Prod 06.11 : 97 % des avis ne
//  partent pas au téléphone. La Dispo le voit là où elle lit ses avis.
//  Les données viennent de push_erreichbarkeit() (banc pglite voisin).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import * as E from "../../modules/notifications/erreichbarkeit.js";
import PushErreichbarkeit from "../../modules/notifications/components/PushErreichbarkeit.jsx";
import fs from "node:fs";

const DATEN = { aktiv: 5, verbunden: 1,
  ohne_geraet: [{ ma: "MA-2", name: "Berta Ohnegerät" }, { ma: "MA-3", name: "Carl Abgelehnt" }],
  ohne_konto: [{ ma: "MA-4", name: "Dora Ohnekonto" }] };
const rendere = (daten, props = {}) => {
  queryClient.setQueryData(E.ERREICHBARKEIT_KEY, daten);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(PushErreichbarkeit, { aktiv: true, ...props })));
};
afterEach(() => queryClient.clear());

describe("D1 · erreichbarkeitSatz (pure)", () => {
  it("compte ceux que le push n'atteint pas, sans compte compris", () => {
    expect(E.erreichbarkeitSatz(DATEN)).toEqual({ ohne: 3, aktiv: 5,
      text: "3 von 5 Mitarbeitern erhalten keine Push-Nachricht" });
  });
  it("tout le monde relié : rien à dire", () => {
    expect(E.erreichbarkeitSatz({ aktiv: 2, verbunden: 2, ohne_geraet: [], ohne_konto: [] })).toBeNull();
  });
  it("données absentes ou de mauvaise forme : rien (jamais une exception)", () => {
    expect(E.erreichbarkeitSatz(null)).toBeNull();
    expect(E.erreichbarkeitSatz({ aktiv: "x" })).toBeNull();
  });
});

describe("D1 · la ligne dans la cloche de la Dispo", () => {
  it("dit le nombre, nomme les hommes, sépare « ohne Handy » et « ohne App-Konto »", () => {
    const html = rendere(DATEN);
    expect(html).toContain("📵");
    expect(html).toContain("3 von 5 Mitarbeitern erhalten keine Push-Nachricht");
    expect(html).toContain("Berta Ohnegerät");
    expect(html).toContain("Carl Abgelehnt");
    expect(html).toContain("Dora Ohnekonto");
    expect(html).toMatch(/Kein Handy verbunden/);
    expect(html).toMatch(/Kein App-Konto/);
    expect(html).toContain('data-anker="glocke.push-erreichbarkeit"');
  });
  it("tout relié, ou pas de données (fonction pas encore posée) : rien ne s'affiche", () => {
    expect(rendere({ aktiv: 2, verbunden: 2, ohne_geraet: [], ohne_konto: [] })).toBe("");
    expect(rendere(undefined)).toBe("");
  });
  it("éteinte (vue empruntée, Mitarbeiter) : rien", () => {
    expect(rendere(DATEN, { aktiv: false })).toBe("");
  });
  it("la ligne porte sa mise en forme (hotfix 407c22c317 : perdue une fois en 648df060f1)", async () => {
    const html = rendere(DATEN);
    expect(html).toMatch(/<details class="nc-erreichbarkeit"/);
    const { css } = await import("../../styles.js");
    // une rangée de panneau : marge, trait bas, taille de texte, cible 44 px, chevron
    expect(css).toMatch(/\.nc-erreichbarkeit\{[^}]*padding:[^}]*border-bottom:[^}]*font-size:var\(--fs-sm\)/);
    expect(css).toMatch(/\.nc-erreichbarkeit>summary\{[^}]*min-height:calc\(var\(--sp-7\) - var\(--sp-1\)\)/);
    expect(css).toMatch(/\.nc-erreichbarkeit>summary::after\{content:"▸"/);
    // lignes « Zu erledigen » : titre puis motif dessous, pas en colonne à droite
    expect(css).toMatch(/\.nc-gruppe-h\{display:grid;grid-template-columns:auto minmax\(0,1fr\) auto/);
    expect(css).toMatch(/\.nc-gruppe-h>\.fns\{grid-column:2;grid-row:2\}/);
  });
  it("la cloche la monte pour la Dispo seulement, dans sa propre boîte", () => {
    const BELL = fs.readFileSync("src/modules/notifications/components/NotificationBell.jsx", "utf8");
    expect(BELL).toMatch(/<PushErreichbarkeit aktiv=\{[^}]*who\.art === "dispo"[^}]*quittiert[^}]*\}/);
  });
});
