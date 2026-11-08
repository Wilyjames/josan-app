// 08.11.2026 · LAUF 4 · B1 — EI-12 « Gesendet », banc ALLER-RETOUR (cmp/INTERACTIONS.md) :
// « Un Antrag envoyé montre Eingereicht → In Bearbeitung → Ergebnis dans Gesendet. »
//  aller  : le MA pose un Urlaub (state:antraege) → la Verwaltung le lit, et le MA le voit
//           dans Gesendet sous « Verwaltung », 1re étape seule ;
//  retour : la Verwaltung décide (statut genehmigt) → le MA relit : 3 étapes, « Genehmigt ».
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { teamMaGesendetLesen } from "../useTeamMaGesendet.js";
import TeamGesendet from "../TeamGesendet.jsx";

const ICH = "MA-13";
const urlaub = (status) => ({ id: "a-urlaub-1", typ: "urlaub", name: ICH, von: "2026-11-19", bis: "2026-11-20", status, erstellt: "2026-11-05T09:00:00Z" });
const zeigen = (gruppen) => renderToStaticMarkup(<TeamGesendet gruppen={gruppen} />);
const an = (html) => (html.match(/<span class="mx-team-on">/g) || []).length;

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("EI-12 · Gesendet suit l'Antrag dans les deux sens", () => {
  it("aller : le MA envoie → la Verwaltung lit, le MA voit 1 étape sous « Verwaltung »", async () => {
    await sSet("state:antraege", [urlaub("eingereicht")]);
    const dispo = await sGet("state:antraege", []);
    expect(dispo.map((a) => [a.id, a.status])).toEqual([["a-urlaub-1", "eingereicht"]]);
    const g = await teamMaGesendetLesen(ICH);
    expect(g.map((x) => x.label)).toEqual(["Verwaltung"]);
    expect(g[0].eintraege[0]).toMatchObject({ titel: "Urlaubsantrag", an: "An Verwaltung", st: 0 });
    const html = zeigen(g);
    expect(html).toContain("Gesendet · 1");
    expect(html).toContain("An Verwaltung");
    expect(an(html)).toBe(1);
  });
  it("retour : la Verwaltung genehmigt → le MA relit 3 étapes et « Genehmigt »", async () => {
    await sSet("state:antraege", [urlaub("eingereicht")]);
    const liste = await sGet("state:antraege", []);
    await sSet("state:antraege", liste.map((a) => (a.id === "a-urlaub-1" ? { ...a, status: "genehmigt" } : a)));
    const html = zeigen(await teamMaGesendetLesen(ICH));
    expect(an(html)).toBe(3);
    expect(html).toContain("Genehmigt");
  });
  it("l'envoi d'un autre n'apparaît pas", async () => {
    await sSet("state:antraege", [{ ...urlaub("eingereicht"), name: "MA-16" }]);
    const g = await teamMaGesendetLesen(ICH);
    expect(g).toEqual([]);
    expect(zeigen(g)).toContain("Gesendet · 0");
  });
});
