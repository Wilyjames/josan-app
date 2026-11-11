// ROUGE VOULU : une Schicht de nuit EN COURS (Sa 21:00–05:00, il est So 01:00) est dite « vorbei » sur la carte du Plan : plus de réponse possible, « LN: fehlt · hochladen » proposé en pleine Schicht — alors que la porte (`selbstAntwortErlaubt`) accepte la réponse jusqu'à 05:00 — à verdir par la correction dans src/modules/maDesign2/plan/Plan.jsx (l. 275 et 532 : `vorbei = !!(iso && iso < heuteIso)` → fin de Schicht réelle, `!selbstAntwortErlaubt(e, week.monday)`)
// ============================================================
//  PARCOURS 002 (11.11.2026) — Mitarbeiter, Plan / LN, 390×844.
//
//  VU À L'ÉCRAN (build local, monde de banc, horloge réelle) : Di 10.11,
//  Schicht 20:00–04:30, à 00:10 le mercredi : la carte dit « vorbei », les
//  boutons « Bestätigen / Ablehnen » disparaissent, la ligne « LN: fehlt ·
//  hochladen · digital ✓ » apparaît ; l'onglet Stunden dit encore « geplant ».
//
//  Ici : le VRAI composant Plan rendu (renderToStaticMarkup) sur la palette de
//  la maquette (seedPalette.plan.js : Sa 14.11 BS-040, 21:00–05:00, ajoutée
//  APRÈS la confirmation → « offen »), horloge simulée So 15.11 01:00.
//  Témoin : à 05:30 la carte dit bien « vorbei ». Données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { planPalette, PALETTE_ICH } from "../../modules/maDesign2/seedPalette.plan.js";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { weekEinsaetze } from "../../lib/woche.js";
import { selbstAntwortErlaubt } from "../../modules/bestaetigung/logic.js";

afterEach(() => { vi.useRealTimers(); });

/** Le texte de la carte du samedi, telle que le Plan la rend à l'heure `jetzt`. */
function samstagsKarte(jetzt) {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(jetzt);
  const { week } = planPalette(undefined, jetzt);
  const alle = weekEinsaetze(week);
  const eins = alle.filter((e) => e.name === PALETTE_ICH);
  const k = { data: { weeks: [week], stammdaten: { mitarbeiter: [] } }, name: PALETTE_ICH, me: {}, week, wi: 0, abs: new Map(),
    toast: () => {}, nurLesen: false, wocheFreigegeben: true, eins, all: alle,
    best: { statusVon: () => ({ st: "offen" }), neueSeit: () => ({ neue: [] }), faellige: [], refresh: () => {} },
    bstBusy: false, karten: eins, nurUnbest: false, setNurUnbest: () => {}, antworte: () => {}, wocheOk: false, total: 0,
    notif: "", askNotif: () => {}, zuWoche: () => {}, hinweise: {}, schichtZiel: null, ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {} };
  const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(Plan, { k })));
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const sa = text.slice(text.indexOf("Sa 14"), text.indexOf("So 15"));
  const nacht = eins.find((e) => e.tag === 5);
  return { sa, nacht, week };
}

describe("Parcours 002 · une Schicht de nuit en cours n'est pas « vorbei »", () => {
  it("préalable : à So 01:00, la porte accepte encore la réponse du Mitarbeiter", () => {
    const { nacht, week } = samstagsKarte(new Date("2026-11-15T01:00:00"));
    expect(nacht && nacht.von).toBe("21:00");
    expect(selbstAntwortErlaubt(nacht, week.monday, new Date("2026-11-15T01:00:00"))).toBe(true);
  });

  it("So 01:00 : la carte n'est pas « vorbei », la réponse est offerte, pas de dépôt de LN en pleine Schicht", () => {
    const { sa } = samstagsKarte(new Date("2026-11-15T01:00:00"));
    expect(sa, "la carte du samedi est rendue").toContain("21:00 – 05:00");
    expect(sa).not.toContain("vorbei");
    expect(sa, "la porte accepte encore : l'écran doit offrir la réponse").toContain("Bestätigen");
    expect(sa, "pas de LN pendant la Schicht").not.toContain("hochladen");
  });

  it("témoin : So 05:30, la Schicht est finie → « vorbei »", () => {
    const { sa } = samstagsKarte(new Date("2026-11-15T05:30:00"));
    expect(sa).toContain("vorbei");
  });
});
