// T51 · W2b — audit métier ba-13 (12.11), F1–F4, sous AN ; AUS reste la prod (t51-w2-aus, t51-w5-aus). Données inventées (repros de ba-13).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const flag = vi.hoisted(() => ({ an: true }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => k === "projekte:nachtrag_tracker" && flag.an }));
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import LvLosePanel from "../components/LvLosePanel.jsx";
import TrackerLv from "../components/TrackerLv.jsx";
import { trackerStand } from "../trackerDaten.js";

const HEUTE = "2026-07-01";
const projekt = () => ({ id: "pjA", titel: "Muster (erfunden)", zeitraum: { von: "2026-01-01", bis: "2026-12-31" }, vertrag: { auftraggeber: "<Firma>" },
  lose: [{ id: "los_X", projektNr: "X-1", titel: "Abschnitt (erfunden)", rechnungsSchluessel: [],
    positionen: [{ nr: "01", kurztext: "[h] Einsatz (erfunden)", einheit: "h", preis: 10, mengeLV: 100, mengeNT: 0 }, { nr: "02", kurztext: "[St] Signal (erfunden)", einheit: "St", preis: 5, mengeLV: 100, mengeNT: 0 }],
    abrufe: [{ ln: "LN 1", datum: "2026-03-01", rechnungNr: "R-1", bezahltAm: "2026-03-20", mengen: { "01": 60, "02": 10 } },
             { ln: "LN 2", datum: "2026-05-01", rechnungNr: "R-2", bezahltAm: "2026-05-20", mengen: { "01": 20 } },
             { ln: "LN 3", datum: "2026-06-01", rechnungNr: "R-3", mengen: { "01": 5 } }] }] });   // R-3 validée, PAS payée
const reg = [{ nr: "R-1", anr: "X-1", netto: 650 }, { nr: "R-2", anr: "X-1", netto: 200 }, { nr: "R-3", anr: "X-1", netto: 50 }];
const zuordnung = { a: { nr: "R-1", bestaetigt: true }, b: { nr: "R-2", bestaetigt: true }, c: { nr: "R-3", bestaetigt: true } };
const rendre = (p, nachtraege = [], extra = {}) => { queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg, zuordnung, nachtraege });
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={p} darf darfNachtrag reiterStart="lose" {...extra} /></QueryClientProvider>); };
const zeile = (html, nr) => { const i = html.indexOf(`<div class="fns tnum">${nr} ·`); return html.slice(html.lastIndexOf("<tr", i), html.indexOf("</tr>", i)); };
beforeEach(() => { flag.an = true; queryClient.clear(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T12:00:00Z`)); });
afterEach(() => vi.useRealTimers());

describe("F1 : sous AN, « LV & Lose » compte au PAIEMENT, comme le Tracker", () => {
  it("position 01 : payé 80 (R-3 validée non payée ne compte pas) → Rest 20, 20 % — le même chiffre que le Tracker", () => {
    const t = trackerStand(projekt(), { reg, zuordnung, nachtraege: [] }, { heute: HEUTE }).lose[0].positionen.find((x) => x.nr === "01");
    expect([t.mengeBezahlt, t.rest]).toEqual([80, 20]);
    const z = zeile(rendre(projekt()), "01");
    expect(z).toContain(">80<"); expect(z).toContain(">20<"); expect(z).toContain("20 %");
  });
  it("AUS : la lecture d'aujourd'hui (validé = compté : 85 abgerechnet)", () => {
    flag.an = false;
    expect(zeile(rendre(projekt()), "01")).toContain(">85<");
  });
});

describe("F2 / F3 : le bouton « Nachtrag beantragen » sous AN", () => {
  it("F2 : le Los demandé ouvre le NT-Antrag de W5 (Vorschlag E6 du Tracker), pas le chemin nachtragMindestMenge", () => {
    expect(rendre(projekt(), [], { antragStart: "los_X" })).toContain('data-testid="nt-antrag"');
  });
  it("F3 : un NT du même Los eingereicht ou in Prüfung → bouton grisé + message ; un NT d'un AUTRE Los ne bloque rien", () => {
    for (const status of ["eingereicht", "pruefung"]) {
      const h = rendre(projekt(), [{ id: "n1", nr: "N-007", projektId: "pjA", ref: "lv:los_X", status, positionen: [] }]);
      expect(h).toMatch(/data-testid="lv-nachtrag-beantragen"[^>]*disabled=""|disabled=""[^>]*data-testid="lv-nachtrag-beantragen"/);
      expect(h).toContain('data-testid="lv-nachtrag-gesperrt"'); expect(h).toContain("N-007");
    }
    const frei = rendre(projekt(), [{ id: "n2", nr: "N-008", projektId: "pjA", ref: "lv:los_Y", status: "eingereicht", positionen: [] }]);
    expect(frei).not.toContain('data-testid="lv-nachtrag-gesperrt"');
  });
});

describe("F4 (E5) : la NT de l'import n'est pas une NT manuelle", () => {
  it("import 30 + registre genehmigt 30 → gesamt 130 (manuel 0 + registre 30), jamais 160 ni « max »", () => {
    const p = projekt(); p.lose[0].positionen[0].mengeNT = 30;
    const n = [{ id: "n1", projektId: "pjA", nr: "N-001", ref: "lv:los_X", typ: "budget", status: "genehmigt", positionen: [{ nr: "01", menge: 30 }] }];
    const t = trackerStand(p, { reg, zuordnung, nachtraege: n }, { heute: HEUTE }).lose[0].positionen.find((x) => x.nr === "01");
    expect([t.mengeNT, t.gesamt]).toEqual([30, 130]);
    const p2 = projekt(); p2.lose[0].positionen[0].mengeNT = 30;
    expect(trackerStand(p2, { reg, zuordnung, nachtraege: [] }, { heute: HEUTE }).lose[0].positionen.find((x) => x.nr === "01").gesamt).toBe(100);
  });
  it("l'avertissement « LV » s'affiche dès que l'import diffère, même SANS saisie manuelle", () => {
    const p = projekt(); p.lose[0].positionen[0].mengeNT = 30;
    expect(renderToStaticMarkup(<TrackerLv projekt={p} />)).toContain('data-testid="tlv-nt-abweichung"');
    const q = projekt(); q.lose[0].positionen[0] = { ...q.lose[0].positionen[0], mengeNT: 30, mengeNTManuell: 30 };
    expect(renderToStaticMarkup(<TrackerLv projekt={q} />)).not.toContain('data-testid="tlv-nt-abweichung"');
  });
});
