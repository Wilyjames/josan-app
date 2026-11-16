// ============================================================
//  11.11.2026 · MOD-AUDIT 2 — LA PÉRIODE D'UN URLAUB SE LIT EN ALLEMAND.
//
//  La file « Offene Urlaubsanträge » de la QM-Übersicht écrivait la période
//  telle qu'elle dort au magasin : « 2026-11-02 → 2026-11-06 ». Partout
//  ailleurs la maison écrit TT.MM.JJJJ (AUD-D15-004, `anzeigeTag`).
//
//  MONDE INVENTÉ : « Ana Pop », « Jan Nowak ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import QmUebersicht from "../components/QmUebersicht.jsx";

const URLAUB = [
  { id: "u-1", typ: "urlaub", name: "Ana Pop", status: "eingereicht",
    erstellt: "2026-10-01T08:00:00.000Z", von: "2026-11-02", bis: "2026-11-06" },
  { id: "u-2", typ: "urlaub", name: "Jan Nowak", status: "eingereicht",
    erstellt: "2026-10-05T08:00:00.000Z", von: "2026-12-24" },
  { id: "u-3", typ: "urlaub", name: "Eva Ein", status: "eingereicht",
    erstellt: "2026-10-06T08:00:00.000Z", von: "2026-12-30", bis: "2026-12-30" },
];
const rendre = () => renderToStaticMarkup(
  createElement(QmUebersicht, { welt: null, profil: "qm", anfragen: [], antraege: URLAUB }));
const zeile = (html, id) => {
  const m = new RegExp(`<li[^>]*data-anfrage="${id}"[^>]*>(.*?)</li>`).exec(html);
  return m ? m[1].replace(/<[^>]+>/g, " ") : "";
};

describe("MOD-AUDIT 2 · la période d'un Urlaub, en TT.MM.JJJJ", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("von → bis : « 02.11.2026 → 06.11.2026 », plus aucun jour ISO", () => {
    const z = zeile(rendre(), "u-1");
    expect(z).toContain("02.11.2026 → 06.11.2026");
    expect(z).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });

  it("un seul jour (sans bis, ou bis = von) : le jour une fois, sans flèche", () => {
    const html = rendre();
    expect(zeile(html, "u-2")).toContain("24.12.2026");
    expect(zeile(html, "u-2")).not.toContain("→");
    expect(zeile(html, "u-3")).toContain("30.12.2026");
    expect(zeile(html, "u-3")).not.toContain("→");
  });
});
