// 24.12.2026 — LA CARTE ET LE LN PROPOSENT L'HEURE DU WOCHENPLAN : un clic la prend, un clic la rend, et sans droit le bouton le dit. Noms inventés.
// Le dépôt n'a pas de DOM : l'écart se calcule tout de suite (même calcul), les boutons peints sont gardés avec leur geste.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { emptyBlock } from "../../../lib/woche.js";
const geste = vi.hoisted(() => ({ rufe: [], ablage: { d: null }, knoepfe: [] }));
vi.mock("../../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../../lib/roles.js", async (o) => ({ ...(await o()), darfSchreiben: (_d, r) => r === "lnb" }));
vi.mock("../../../lib/dokument/ablage.js", async (o) => ({ ...(await o()), dokumentAblage: { liste: async () => [geste.ablage.d], speichern: async (d) => { geste.rufe.push(d); geste.ablage.d = d; return { dokument: d }; } } }));

const plan = () => { const b = emptyBlock(); b.titles = Array(7).fill("Kaiserlei"); b.days[0] = { ...b.days[0], uhrzeit: "00:00-08:00", kunde: "P-Infrago", anr: "A-1", sid: "s-0" };
  b.pers = ["P-Anna Muster", "P-Bert Muster"].map((gemeldet) => ({ perDay: Array(7).fill(null).map((_, d) => (d ? {} : { funktion: "130 SIPO", gemeldet })) }));
  return { weeks: [{ tag: "14.12-20.12.26", monday: "2026-12-14", blocks: [b] }], stammdaten: { mitarbeiter: [], kunden: [{ name: "P-Infrago", lnwTyp: "infrago", vorlageVersion: "erfunden" }] } }; };
const dok = () => ({ id: "ln-1", wurzel: "ln-1", version: 1, vorlage: "LNW-INFRAGO", zustand: "zu ergänzen", baustelle: "14.12-20.12.26|0", lnProjekt: "p-1", zeitraum: { von: "2026-12-14", bis: "2026-12-14" },
  felder: { baustelle: { wert: "Kaiserlei" } }, tabellen: { blatt1: [{ nr: "1", name: "P-Anna Muster", datumLang: "14.", tag: "MO", von: null, bis: null, pause: null, svs: null, taetigkeit: "A", frei: ["svs"] }, { nr: "2", leer: true }] },
  zuErgaenzen: [{ feld: "zeit_x", label: "Arbeitszeit — P-Anna Muster, 14.12.2026", pflicht: true, grund: "" }], unterschriften: [], entscheidungen: [], verlauf: [] });

vi.mock("react/jsx-dev-runtime", async (o) => { const m = await o(); return { ...m, jsxDEV: (t, p, ...r) => { if (t === "button") geste.knoepfe.push(p); return m.jsxDEV(t, p, ...r); } }; });
vi.mock("../usePlanAbgleich.js", async () => { const P = await import("../../../lib/dokument/planAbgleich1224.js"), { durchziehen } = await import("../../../lib/inSchritten1223.js");
  return { usePlanAbgleich: (dok, data, bp) => { if (!dok || !data) return null; const entwurf = durchziehen(P.planEntwurfSchritte(data, dok, bp)); return { dok, a: P.planAbgleich(dok, entwurf), entwurf }; } }; });
const { default: PflichtListe } = await import("../components/PflichtListe.jsx");

describe("PlanAbgleich sur la carte des LN préparés", () => {
  const karte = (drole) => {
    geste.rufe.length = 0; geste.ablage.d = dok(); const data = plan();
    const text = () => { geste.knoepfe.length = 0; return renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, h(PflichtListe, { dokumente: [geste.ablage.d], plan: data, drole, onZumPlan: () => {} }))).replace(/<[^>]+>/g, " ").replace(/\s+/g, " "); };
    const q = (a) => { text(); return geste.knoepfe.find((p) => p["data-anker"] === a); };
    return { text, q, klick: async (a) => { await q(a).onClick(); await vi.waitFor(() => expect(geste.rufe.length).toBeGreaterThan(0)); } };
  };
  it("propose l'heure à la place du manque ; prise, rendue, ligne en plus au choix ; rien d'écrit sans clic", async () => {
    const k = karte("lnb"), t0 = k.text();
    expect(t0).toContain("Uhrzeit aus dem Wochenplan: 00:00–08:00"); expect(t0).not.toContain("Uhrzeit im Dokument oder im Wochenplan eintragen");
    expect(t0).toContain("Plan seither geändert"); expect(t0).toContain("P-Bert Muster, 14.12. neu im Wochenplan: 00:00–08:00"); expect(geste.rufe).toEqual([]);
    await k.klick("ln-plan-zeit-nehmen");
    expect(geste.rufe).toHaveLength(1); expect(geste.ablage.d.tabellen.blatt1[0]).toMatchObject({ von: "00:00", bis: "08:00", pause: "30" }); expect(geste.ablage.d.zuErgaenzen).toEqual([]); expect(k.text()).toContain("Uhrzeit aus dem Wochenplan übernommen");
    await k.klick("ln-plan-zeile-nehmen"); expect(geste.ablage.d.tabellen.blatt1.map((r) => r.name || "—")).toEqual(["P-Anna Muster", "P-Bert Muster", "—"]); expect(k.text()).not.toContain("Plan seither geändert");
    await k.klick("ln-plan-zurueck"); expect(k.text()).toContain("Uhrzeit aus dem Wochenplan: 00:00–08:00"); expect(geste.ablage.d.zuErgaenzen).toHaveLength(1);
  }, 60000);
  it("« Alle übernehmen » : un clic prend l'heure et la ligne ; « Alle rückgängig » rend tout ; une seule ligne : pas de bouton « Alle »", async () => {
    const k = karte("lnb"); expect(k.text()).toContain("2 Zeilen Alle übernehmen"); await k.klick("ln-plan-alle");
    expect(geste.rufe).toHaveLength(1); expect(geste.ablage.d.tabellen.blatt1.map((r) => [r.name, r.von])).toEqual([["P-Anna Muster", "00:00"], ["P-Bert Muster", "00:00"], [undefined, undefined]]); expect(k.q("ln-plan-alle")).toBeUndefined();
    geste.rufe.length = 0; await k.klick("ln-plan-alle-zurueck"); expect(geste.ablage.d.zuErgaenzen).toHaveLength(1); expect(k.q("ln-plan-alle-zurueck")).toBeUndefined();
    geste.rufe.length = 0; await k.klick("ln-plan-zeit-nehmen"); expect(k.q("ln-plan-alle")).toBeUndefined();
  }, 60000);
  it("sans droit d'écrire : l'heure est dite, le bouton est fermé et dit pourquoi", () => {
    const b = karte("dispo").q("ln-plan-zeit-nehmen"); expect([b.disabled, b.title]).toEqual([true, "Kein Schreibrecht für Dokumente (dateien)."]);
  }, 60000);
});
