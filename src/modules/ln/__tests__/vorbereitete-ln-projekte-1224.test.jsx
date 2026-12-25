// 24.12.2026 — ordre du Chef : « il y avait un endroit exclusivement pour les Leistungsnachweise vorbereitet, par rapport au projet ». À un clic, quatre projets (inventés), le nombre = sa liste.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LnProjektTafel from "../components/LnProjektTafel.jsx";
import { LnStrukturReiter } from "../components/LnStrukturKopf.jsx";
import LnStrukturSicht from "../components/LnStrukturSicht.jsx";
import { zoneSegs, zoneVonSeg, segAn } from "../lnStruktur.js";
import { istVorbereitetLn, projektZustand, PROJEKT_ZUSTAND } from "../lnProjektPostfach.js";

const P = ["Eins", "Zwei", "Drei", "Vier"].map((t, i) => ({ id: "p" + i, titel: "Projekt " + t, pnr: "G00" + i, ln_modus: "infrago_buero" }));
const d = (id, p, x) => ({ id, lnProjekt: "p" + p, baustelle: "Baustelle " + p, baustelleKey: `w|${p}`, zeitraum: { von: "2026-12-21", bis: "2026-12-25" }, ...x });
const offen = { zustand: "zu ergänzen", offenePflicht: ["x"] }, fertig = { zustand: "zu ergänzen", bueroStand: null, offenePflicht: [] }, akz = { zustand: "gesendet", kontrolle: { stand: "angenommen" } };
const D = [...[0, 1, 2, 3].flatMap((p) => [d(`a${p}`, p, akz), d(`v${p}`, p, p % 2 ? offen : fertig)]), d("s0", 0, { zustand: "gesendet" })];
const reihen = (h) => [...h.matchAll(/data-dossier="([^"]+)"/g)].map((m) => m[1]);

describe("Vorbereitete LN der Projekte", () => {
  it("un onglet de la première zone, avec son nombre ; l'entrée du module ne change pas", () => {
    expect(zoneSegs("pruefen")).toEqual(["pruefen", "offen", "projekte"]); expect([zoneVonSeg("projekte"), segAn("projekte")]).toEqual(["pruefen", "projekte"]);
    const h = renderToStaticMarkup(<LnStrukturReiter seg="pruefen" setSeg={() => {}} badge={{ projekte: 4 }} />);
    expect(h).toContain('data-ln-seg="projekte"'); expect(h).toContain("Vorbereitete LN der Projekte"); expect(h).toContain(">4</span>");
    expect(renderToStaticMarkup(<LnStrukturReiter seg="pruefen" setSeg={() => {}} da={(s) => s !== "projekte"} />)).not.toContain("projekte");   // Postfach sans projets : l'onglet n'est pas là
    expect(renderToStaticMarkup(<LnStrukturSicht seg="projekte" projekte={() => <i>LISTE</i>} />)).toContain("<i>LISTE</i>");
  });
  it("le mot « Vorbereitet » reste, aussi quand rien ne manque", () => {
    expect(D.filter(istVorbereitetLn).map((x) => x.id)).toEqual(["v0", "v1", "v2", "v3"]);
    for (const x of D.filter(istVorbereitetLn)) expect(PROJEKT_ZUSTAND[projektZustand(x)].label).toMatch(/^Vorbereitet/);
  });
  it("quatre projets, dans chacun les LN préparés d'abord ; aucun LN perdu ni montré deux fois", () => {
    const h = renderToStaticMarkup(<LnProjektTafel dossiers={D} bueroProjekte={P} vorbereitetZuerst onOeffnen={() => {}} />);
    for (const p of P) expect(h).toContain(p.titel);
    expect((h.match(/data-testid="ln-projekt-vorbereitet"/g) || []).length).toBe(4);
    expect(reihen(h).slice().sort()).toEqual(D.map((x) => x.id).sort());
    for (const s of h.split('data-testid="ln-projekt"').slice(1)) { expect(reihen(s)[0]).toMatch(/^v/); expect(reihen(s.split("ln-projekt-uebrige")[1])[0]).toMatch(/^[as]/); }
  });
  it("sans la demande (Archiv › Postfach › Projekte) : la liste par semaine, comme hier", () => {
    const h = renderToStaticMarkup(<LnProjektTafel dossiers={D} bueroProjekte={P} />);
    expect(h).not.toContain("ln-projekt-vorbereitet"); expect(h).not.toContain("ln-projekt-uebrige"); expect(reihen(h).length).toBe(D.length);
  });
  it("un projet sans LN préparé le dit", () => {
    expect(renderToStaticMarkup(<LnProjektTafel dossiers={[d("a0", 0, akz)]} bueroProjekte={P} vorbereitetZuerst />)).toContain("Zurzeit ist für dieses Projekt kein Leistungsnachweis vorbereitet.");
  });
});
