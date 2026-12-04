// BANC NEUF de M2.ouv-p026-050 (11.11.2026) — P041-V4 : la colonne « Tag » de Personal › Bestätigungen.
// Pourquoi un banc neuf : le banc du parcours (a/parcours-041-1111, bestaetigungen-akte-tag-kanal.rouge.test.jsx ①)
// décrit la semaine au format `pers: [["Nom"]]`, que le plan de l'app ne connaît pas (`weekEinsaetze`,
// lib/woche.js:812, lit `pers[pi].perDay[d].gemeldet`) : sa semaine n'a AUCUNE Schicht, la ligne n'a pas de
// plan, et le banc ne peut pas verdir quoi que fasse l'écran. Ici la MÊME assertion, sur une semaine écrite
// comme l'app l'écrit. Attendu : « Tag » = le jour de la Schicht (Di 10.11.26), jamais la semaine.
// Données inventées.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import BestaetigungenTab from "../../modules/verwaltung/components/BestaetigungenTab.jsx";
// Le « Tag » d'une Schicht se lit au jour LOCAL de l'appareil, à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const MA = [{ id: "ma-1", name: "Enno Sandmark" }];
const tagZelle = { gemeldet: "Enno Sandmark" };
const WOCHE = { tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z",
  blocks: [{ addr: "Gleis 4", titles: Array(7).fill("Karlsruhe Gbf"),
    days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }, {}, {}, {}, {}, {}],
    pers: [{ perDay: [tagZelle, tagZelle, {}, {}, {}, {}, {}] }], mat: [] }] };
const eintrag = (quelle) => ({ st: "bestaetigt", ts: "2026-11-09T07:00:00Z", quelle, stellvertretend: quelle !== "app",
  erfasst_von: "Erika Testfrau", snap: { b: "Karlsruhe Gbf" } });
const zeige = (schichten) => renderToStaticMarkup(h(BestaetigungenTab, { mitarbeiter: MA, maId: "ma-1", weeks: [WOCHE],
  conf2: { "09.11-15.11.26_enno sandmark": { ts: "2026-11-09T07:00:00Z", schichten } }, rueck: [] }));
const zellen = (html, lbl) => [...html.matchAll(new RegExp(`data-lbl="${lbl}">(.*?)</td>`, "g"))].map((m) => m[1].replace(/<[^>]+>/g, ""));

describe("P041-V4 · Personal › Bestätigungen : « Tag » nomme le jour de la Schicht", () => {
  it("Schicht du mardi (t1 de la KW 46) : « Tag » dit le 10.11., pas « 09.11-15.11.26 »", () => {
    const tage = zellen(zeige({ "b0:t1:p0": eintrag("whatsapp") }), "Tag");
    expect(tage).toHaveLength(1);
    expect(tage[0]).toMatch(/10\.11\./);
    expect(tage[0]).not.toBe("09.11-15.11.26");
  });
  it("Schicht du lundi (t0) : « Tag » dit le 09.11.", () => {
    const tage = zellen(zeige({ "b0:t0:p0": eintrag("telefon") }), "Tag");
    expect(tage).toHaveLength(1);
    expect(tage[0]).toMatch(/09\.11\./);
  });
});
