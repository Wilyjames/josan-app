// ERFAHRUNG 26.12.2026 — Wily dit les mêmes leçons que la Lage, avec les mêmes chantiers et le même bouton, pour chaque profil. DONNÉES INVENTÉES.
import { it, expect } from "vitest";
import { leseErfahrung } from "../../lib/assistent/wissen/gruppe-zwilling.js";
import { baustellenDerWoche, lektionenFuerLage } from "../../modules/erfahrung/lageQuellen.js";
import { lehrenZeilen } from "../../modules/smart/lageListe.js";
import { ALLE_PROFILE, ansichtenVon } from "../../lib/roles.js";
import { HEUTE, LEHREN, WOCHE } from "./welt.js";
const jetzt = new Date(`${HEUTE}T10:00:00+01:00`), welt = { jetzt, data: { weeks: [WOCHE] }, wissen: { zwillingLehren: LEHREN } };
it("dieselben Sätze, Baustellen und Ziele wie in der Lage, für jedes Profil", () => {
  for (const drole of ALLE_PROFILE) {
    const lage = lehrenZeilen(lektionenFuerLage(LEHREN, { baustellen: baustellenDerWoche(WOCHE), heute: HEUTE, erlaubt: ansichtenVon(drole) }));
    const a = leseErfahrung({ text: "Welche Lehren gelten diese Woche?", drole }, welt), z = (a.zeilen || a.liste || []).filter((x) => !/vielleicht/.test(x.text));
    expect(z.map((x) => [x.text, x.ziel.view, x.ziel.anker]).sort(), drole).toEqual(lage.map((x) => [`${x.was} · ${x.wo}`, x.ziel.view, x.ziel.anker]).sort());
  }
});
