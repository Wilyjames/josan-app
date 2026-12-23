// A6 (23.12.2026) — Vertragliche Wochenstunden am Telefon : fünf Zeilen und ein Knopf mit der Zahl ; am Rechner alle. Erfundene Personen.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import VertragsWochenstunden from "../components/VertragsWochenstunden.jsx";
const personen = Array.from({ length: 12 }, (_, i) => ({ id: `m${i}`, name: `Probe ${i}` }));
const html = (schmal, mitarbeiter = personen) => { vi.stubGlobal("window", { matchMedia: (q) => ({ matches: schmal && q === "(max-width: 640px)" }) }); return renderToStaticMarkup(<VertragsWochenstunden sd={{ mitarbeiter }} setStammdaten={() => {}} />); };
const zeilen = (h) => h.split("<tbody>")[1].split("</tbody>")[0].split("<tr").length - 1;
afterEach(() => vi.unstubAllGlobals());
it("am Rechner : alle Zeilen, kein Knopf", () => { const h = html(false); expect(zeilen(h)).toBe(12); expect(h).not.toContain("vws-alle"); });
it("am Telefon : fünf Zeilen, der Knopf nennt alle zwölf", () => { const h = html(true); expect(zeilen(h)).toBe(5); expect(h).toMatch(/vws-alle"[^>]*>[^<]*\(12\)/); });
it("am Telefon mit drei Personen : kein Knopf", () => { const h = html(true, personen.slice(0, 3)); expect(zeilen(h)).toBe(3); expect(h).not.toContain("vws-alle"); });
