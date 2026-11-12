// T51 · W6 — E13 : le libellé du seuil suit le paramètre (AN) ; AUS = écran d'aujourd'hui, à l'identique. Données inventées.
import { describe, it, expect, beforeEach, vi } from "vitest";
const flag = vi.hoisted(() => ({ an: false }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => k === "projekte:nachtrag_tracker" && flag.an }));
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { lvAlarme } from "../lvLose.js";
import LvLosePanel from "../components/LvLosePanel.jsx";

const los = { id: "los_M-1", projektNr: "M-1", titel: "Los 1 (erfunden)", positionen: [{ nr: "01.01.0010", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100, mengeNT: 0 }],
  abrufe: [{ ln: "LN 1", rechnungNr: "R-1", mengen: { "01.01.0010": 72 } }], rechnungsSchluessel: [] };
const daten = { reg: [{ nr: "R-1", anr: "M-1", netto: 720 }], zuordnung: { k: { nr: "R-1", bestaetigt: true } }, nachtraege: [] };
const projekt = (tracker) => ({ id: "p", titel: "Projekt (erfunden)", lose: [los], ...(tracker ? { tracker } : {}) });
const rendre = (p, reiter) => { queryClient.setQueryData(["projekte", "lv-rechnungen"], daten); return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={p} darf darfNachtrag {...(reiter ? { reiterStart: reiter } : {})} /></QueryClientProvider>); };
// W2b : sous AN, l'écran a des onglets ; on rend chacun (le défaut est le Cockpit).
const alleReiter = (p) => ["cockpit", "lose", "parameter", "lv"].map((r) => rendre(p, r)).join("\n");
beforeEach(() => { flag.an = false; queryClient.clear(); });

describe("① les cloches LV", () => {
  it("AUS : « ≤ 25 % Rest » mot pour mot, même si le projet porte un tracker à 30 %", () => {
    const { meldungen } = lvAlarme([projekt({ alarm: 0.3 })], daten);
    expect(meldungen.length).toBe(0);   // 28 % de reste : au-dessus de 25 %, AUS ignore les 30 %
    const ein = lvAlarme([{ ...projekt(), lose: [{ ...los, abrufe: [{ ...los.abrufe[0], mengen: { "01.01.0010": 80 } }] }] }], daten).meldungen;
    expect(ein[0].titel).toMatch(/≤ 25 % Rest — Nachtrag beantragen/);
  });
  it("AN + seuil 30 % : la position à 28 % sonne, le titre dit « ≤ 30 % », jamais « 25 % »", () => {
    const { meldungen } = lvAlarme([projekt({ alarm: 0.3 })], { ...daten, trackerAn: true });
    expect(meldungen.length).toBe(4);   // Los + Gesamtsumme, × Projektmanager et Chefin
    for (const m of meldungen) { expect(m.titel).toMatch(/≤ 30 % Rest — Nachtrag beantragen/); expect(m.titel + m.text).not.toMatch(/25 %/); }
  });
});

describe("② l'écran LV & Lose", () => {
  it("AUS : rendu identique avec ou sans `tracker` ; ni Parameter ni LV du Tracker", () => {
    const sans = rendre(projekt()), mit = rendre(projekt({ alarm: 0.3 }));
    expect(mit).toBe(sans);
    expect(sans).not.toContain('data-testid="tracker-parameter"');
    expect(sans).not.toContain('data-testid="tracker-lv"');
  });
  it("AN + seuil 30 % : « 30 % » partout, aucun « 25 % » ; Parameter et LV montés", () => {
    flag.an = true;
    const html = alleReiter(projekt({ alarm: 0.3 }));
    expect(html).toContain('data-testid="tracker-parameter"');
    expect(html).toContain('data-testid="tracker-lv"');
    expect(html).toContain("Rest ≤ 30 % der Gesamtmenge");
    expect(html).not.toMatch(/25 %/);
    expect(html).toContain('data-testid="tp-lv-netto"');
  });
  it("AN sans tracker : libellés « 25 % » comme aujourd'hui (le seuil par défaut)", () => {
    flag.an = true;
    queryClient.setQueryData(["projekte", "lv-rechnungen"], daten);
    const html = rendre({ ...projekt(), lose: [{ ...los, abrufe: [{ ...los.abrufe[0], mengen: { "01.01.0010": 80 } }] }] }, "lose");
    expect(html).toContain("Rest ≤ 25 % der Gesamtmenge");
  });
});
