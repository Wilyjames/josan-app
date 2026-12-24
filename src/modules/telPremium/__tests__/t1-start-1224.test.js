// 24.12.2026 — le thème du téléphone est là dès le premier dessin de l'app Mitarbeiter ; la carte des clés garde le dernier mot.
import { it, expect, beforeEach, afterEach, vi } from "vitest";
import { TEL_PREMIUM_ATTR, telPremiumBlick } from "../schalter.js";
const attr = new Map(), platte = new Map();
const html = { hasAttribute: (n) => attr.has(n), getAttribute: (n) => attr.get(n) ?? null, setAttribute: (n, w) => { attr.set(n, String(w)); }, removeAttribute: (n) => { attr.delete(n); } }, document = { documentElement: html };
const localStorage = { getItem: (k) => platte.get(k) ?? null, setItem: (k, w) => { platte.set(k, String(w)); } };
const da = () => html.hasAttribute(TEL_PREMIUM_ATTR);
const vor = { lesen: () => false, geantwortet: () => false }, karte = (an) => ({ lesen: () => an, geantwortet: () => true });
beforeEach(() => { attr.clear(); platte.clear(); vi.stubGlobal("localStorage", localStorage); }); afterEach(() => { vi.unstubAllGlobals(); });

it("app Mitarbeiter, carte pas encore lue, rien de connu : le thème allumé en production", () => {
  html.setAttribute("data-maapp", ""); telPremiumBlick(document, vor); expect(da()).toBe(true); expect(localStorage.getItem("v2:tel_premium")).toBe(null);
});
it("la carte répond « aus » : l'ancien thème revient, et reste au prochain départ", () => {
  html.setAttribute("data-maapp", ""); telPremiumBlick(document, vor); telPremiumBlick(document, karte(false)); expect(da()).toBe(false);
  telPremiumBlick(document, vor); expect(da()).toBe(false);
});
it("la carte rallume : la nouvelle réponse remplace l'ancienne", () => {
  html.setAttribute("data-maapp", ""); localStorage.setItem("v2:tel_premium", "aus"); telPremiumBlick(document, karte(true)); expect(da()).toBe(true); expect(localStorage.getItem("v2:tel_premium")).toBe("an");
});
it("bureau et connexion : sans carte, rien, même si l'appareil se souvient", () => {
  localStorage.setItem("v2:tel_premium", "an"); telPremiumBlick(document, vor); expect(da()).toBe(false);
});
it("carte qui jette : pas de réponse, l'app ne tombe pas", () => {
  html.setAttribute("data-maapp", ""); const f = () => { throw new Error("x"); }; expect(telPremiumBlick(document, { lesen: f, geantwortet: f })).toBe(true);
});
