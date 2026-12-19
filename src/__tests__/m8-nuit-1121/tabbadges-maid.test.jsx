// ============================================================
//  NUIT 21.11 · n°150 — la pastille Plan de la barre du bas (TabBadges.jsx).
//  (A) elle demandait les confirmations par le NOM seul : useBestaetigung sans
//      maId, quand MaPlan (l.233) passe le maId sous mae:client. Deux juges pour
//      un même compte → la pastille et le bouton « Wochenplan bestätigen »
//      pouvaient diverger (homonymes, cellule au nom divergent).
//  (B) elle ne comptait que la semaine EN COURS : la semaine N+1 déjà publiée,
//      qui attend sa réponse, ne faisait aucune pastille. Clé neuve AUS
//      ma:plan_pastille_n1_1121 (lue === true).
// ============================================================
import "../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { itMitPaie, describeMitPaie } from "../_kasten-ohne-paie/kasten.js";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToString } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const AUFRUFE = vi.hoisted(() => []);
vi.mock("../../modules/bestaetigung/hooks.js", async (orig) => {
  const m = await orig();
  return { ...m, useBestaetigung: (week, name, opts) => { AUFRUFE.push({ tag: week && week.tag, name, opts: opts || {} }); return m.useBestaetigung(week, name, opts); } };
});

import { _readFromFuerBank } from "../../data/backendFlag.js";
import { emptyBlock } from "../../lib/woche.js";
import { PlanPastille } from "../../modules/maHeute/components/TabBadges.jsx";

const K = "ma:plan_pastille_n1_1121";
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function woche(tag, mondayIso) {
  const b = emptyBlock(); b.titles[2] = "Kaiserslautern Hbf";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  const r = mkPers(); r.perDay[2] = { funktion: "100 SI", gemeldet: "Hans Müller", abgerechnet: "", auto: "", maId: "m2" }; b.pers.push(r);
  return { tag, monday: mondayIso, blocks: [b] };
}
const DATA = { weeks: [woche("16.11-22.11.26", "2026-11-16T00:00:00.000Z"), woche("23.11-29.11.26", "2026-11-23T00:00:00.000Z")], stammdaten: { mitarbeiter: [] } };
const karte = (m) => _readFromFuerBank(m);
const zahl = (props) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const html = renderToString(React.createElement(QueryClientProvider, { client: qc }, React.createElement(PlanPastille, { data: DATA, name: "Hans Müller", ...props })));
  const m = html.match(/data-anker="ma-tab-plan-badge"[^>]*>([^<]*)</); return m ? Number(m[1]) : 0;
};
const alle = () => true;

beforeEach(() => { AUFRUFE.length = 0; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-16T05:00:00.000Z")); karte({}); });
afterEach(() => vi.useRealTimers());

describe("n°150 (A) · la pastille demande par le maId sous mae:client, comme MaPlan", () => {
  itMitPaie("mae:client an : useBestaetigung reçoit le maId de la session", () => {
    karte({ "mae:client": "an" });
    zahl({ me: { id: "m2", name: "Hans Müller" }, freigegeben: alle });
    expect(AUFRUFE.length).toBeGreaterThan(0);
    expect(AUFRUFE[0].opts.maId).toBe("m2");
  });
  itMitPaie("mae:client absente : pas de maId (comme MaPlan : le nom seul)", () => {
    zahl({ me: { id: "m2", name: "Hans Müller" }, freigegeben: alle });
    expect(AUFRUFE[0].opts.maId ?? null).toBe(null);
  });
  it("App.jsx passe `me` à la pastille Plan (attribut sur l'élément existant)", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).toContain("<MaCab.PlanPastille data={data} name={name} me={me} freigegeben=");
  });
});

describeMitPaie("n°150 (B) · la semaine N+1 publiée compte (clé AN)", () => {
  itMitPaie("clé an, N et N+1 publiées : 2 (une Schicht à confirmer dans chacune)", () => {
    karte({ [K]: "an" });
    expect(zahl({ freigegeben: alle })).toBe(2);
  });
  itMitPaie("clé an, N+1 pas encore publiée : 1", () => {
    karte({ [K]: "an" });
    expect(zahl({ freigegeben: (w) => w.tag === "16.11-22.11.26" })).toBe(1);
  });
  for (const v of [undefined, "", "aus", "ein", true, "AN"]) {
    itMitPaie(`témoin : clé = ${JSON.stringify(v)} → 1 (la semaine en cours seule, comme hier)`, () => {
      karte(v === undefined ? {} : { [K]: v });
      expect(zahl({ freigegeben: alle })).toBe(1);
    });
  }
});
