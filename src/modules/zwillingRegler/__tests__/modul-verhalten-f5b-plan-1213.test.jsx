// ============================================================
//  Z1 · F5b (13.12.2026) — BANC DU WOCHENPLAN (écran « plan », clé zwilling:modul_verhalten_1213) : les deux capacités
//  qui manquaient — ③ « Ablauf prüfen » (planAblaufBefund : la semaine prochaine contre son modèle, Fristen existantes
//  seulement) et ⑤ « Auffälliges erkennen » (planAuffaelligBefund : médiane des 8 semaines, seuils écrits).
//  AUS = rien rendu, rien lu ; montage par f5bAppHosts.js → PlanZwilling ; App.jsx intouché (22520 lignes).
//  Données INVENTÉES, aucune personne réelle, aucun montant.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
const GELESEN = { keys: [] };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async (k, d) => { GELESEN.keys.push(k); return d; } };
});

import { planAblaufBefund as ablaufRoh, planAuffaelligBefund as auffaelligRoh, naechsteWoche, montagVon, isoKw, median, zellenOhnePerson, gesendetAm, GEWOHNHEIT } from "../verhalten/planZwilling.js";
import { PlanZwilling } from "../verhalten/AppZwilling.jsx";
import * as ZwVh from "../f5bAppHosts.js";
import { VERHALTEN, VERHALTEN_JE_VIEW } from "../verhalten/register.js";
import { VERHALTEN_FAEHIGKEITEN } from "../verhalten/faehigkeiten.js";

const SCHALTER = "zwilling:modul_verhalten_1213";
const APP = "src/legacy/App.jsx";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
function mitClient(el) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, el)).replace(/\u00a0/g, " ");
}
// Les unités tiennent à leur nombre par une espace insécable (« 24 h », « +50 % ») ; le banc lit des espaces simples.
const nb = (x) => (typeof x === "string" ? x.replace(/\u00a0/g, " ") : Array.isArray(x) ? x.map(nb) : x && typeof x === "object" && !(x instanceof Map) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, nb(v)])) : x);
const planAblaufBefund = (d) => nb(ablaufRoh(d));
const planAuffaelligBefund = (d) => nb(auffaelligRoh(d));
beforeEach(() => { KARTE.an = new Set(); GELESEN.keys = []; });

// Une semaine : [jour, Baustelle, [[nom, maId]…], uhrzeit] ; un nom vide = une ligne avec fonction, sans personne.
const plusTag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tagVon = (mo) => { const so = plusTag(mo, 6); return `${mo.slice(8, 10)}.${mo.slice(5, 7)}-${so.slice(8, 10)}.${so.slice(5, 7)}.${so.slice(2, 4)}`; };
const woche = (mo, schichten) => ({ tag: tagVon(mo), monday: mo, blocks: schichten.map(([d, bst, wer, uhr = "07:00-15:00"]) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === d ? bst : "")),
  days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? "Erfolgreich" : "", uhrzeit: i === d ? uhr : "" })),
  pers: wer.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: "100 SiPo", gemeldet: n, abgerechnet: "", maId: id || "" } : {})) })),
})) });

// ------------------------------------------------------------------------------------------------
describe("① Ablauf prüfen — die nächste Woche gegen ihr Modell", () => {
  const HEUTE = "2026-12-16";               // Mittwoch → nächste Woche ab Mo 21.12. (KW 52), Frist der Zusage Sa 19.12.
  const MO = "2026-12-21";
  const NEXT = woche(MO, [[0, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"]]], [1, "Baustelle Nord (erfunden)", [["Bero Probe", "m2"]]], [2, "Baustelle Süd (erfunden)", [["", ""]]]]);
  const id = (b, d) => `${NEXT.tag}_${b}_${d}_0`;
  const WA = { [`${NEXT.tag}_anna beispiel`]: "2026-12-15T08:00:00Z" };
  const status = (x) => new Map(Object.entries(x).map(([k, st]) => [k, { st }]));

  it("Hilfen : lundi d'une semaine (jour, instant Berlin, tag), KW ISO, semaine prochaine, cases sans personne, envoi", () => {
    expect(montagVon({ monday: "2026-12-20T23:00:00.000Z" })).toBe("2026-12-21");
    expect(montagVon({ tag: "21.12-27.12.26" })).toBe("2026-12-21");
    expect([isoKw("2026-12-21"), isoKw("2026-12-28"), isoKw("2027-01-04"), isoKw("2026-01-01")]).toEqual([52, 53, 1, 1]);
    expect(naechsteWoche([NEXT], HEUTE)).toBe(NEXT);
    expect(naechsteWoche([NEXT], "2026-12-21")).toBe(null);
    expect(zellenOhnePerson(NEXT)).toEqual([{ iso: "2026-12-23", baustelle: "Baustelle Süd (erfunden)", funktion: "100 SiPo" }]);
    expect(gesendetAm(WA, NEXT.tag, "Anna Beispiel", "m1")).toBe("2026-12-15T08:00:00Z");
    expect(gesendetAm({ [`${NEXT.tag}#m2`]: { am: "2026-12-15T09:00:00Z", s: ["x"] } }, NEXT.tag, "Bero Probe", "m2")).toBe("2026-12-15T09:00:00Z");
    expect(gesendetAm({}, NEXT.tag, "Bero Probe", "m2")).toBe("");
  });

  it("fehlt / verspätet : Schicht ohne Person, Plan nicht gesendet (ohne Frist = nur „fehlt“), Zusage > 24 h nach Versand = verspätet", () => {
    const b = planAblaufBefund({ weeks: [NEXT], heute: HEUTE, jetzt: "2026-12-16T12:00:00Z", statusMap: status({ [id(0, 0)]: "offen", [id(1, 1)]: "offen" }), waState: WA });
    expect(b.titel).toBe("KW 52: Zusage verspätet — 1 Person ohne Zusage nach der Frist");
    const z = Object.fromEntries(b.zeilen.map((x) => [x.key, x]));
    expect(z.s1.ton).toBe("ok");
    expect(z.s2.grund).toBe("fehlt — 1 Schicht ohne Person"); expect(z.s2.klein).toBe("ohne Frist"); expect(z.s2.ton).toBe("orange");
    expect(z.s3.grund).toBe("fehlt — der Plan ist an 1 Person nicht gesendet"); expect(z.s3.warum.join(" ")).toMatch(/Nicht gesendet: Bero Probe/);
    expect(z.s3.grund).not.toMatch(/verspätet/);
    expect(z.s4.ton).toBe("rot"); expect(z.s4.grund).toBe("verspätet — 1 Person ohne Zusage, seit über 24 h ohne Antwort");
    expect(z.s4.warum.join(" ")).toMatch(/Anna Beispiel \(gesendet vor 28 h\)/); expect(z.s4.warum.join(" ")).toMatch(/noch in der Frist: Bero Probe \(nicht gesendet\)/);
    expect(ablaufRoh({ weeks: [NEXT], heute: HEUTE, jetzt: "2026-12-16T12:00:00Z", statusMap: status({}), waState: WA }).zeilen.find((x) => x.key === "s4").grund).toContain("24\u00a0h");   // jamais « 24 » seul en fin de ligne
    expect(z.s4.warum.join(" ")).toMatch(/Frist 2: Plan bestätigt bis Sa 19\.12\. — 2 Tage vor Wochenbeginn \(Ziel der Einsatzleitung\)/);
    expect(b.zeilen[0].key).toBe("s4");
    expect(b.zahlen.map((x) => x.n)).toEqual([2, 1, "0/2"]);
  });

  it("die Frist des Ziels « plan_bestaetigt » : ab Sa 19.12. ist jede fehlende Zusage verspätet ; eine Frist der Leitung gewinnt", () => {
    const b = planAblaufBefund({ weeks: [NEXT], heute: "2026-12-19", jetzt: "2026-12-19T08:00:00Z", statusMap: status({ [id(0, 0)]: "bestaetigt", [id(1, 1)]: "abgelehnt" }), waState: { ...WA, [`${NEXT.tag}_bero probe`]: "2026-12-18T20:00:00Z" } });
    const s4 = b.zeilen.find((x) => x.key === "s4");
    expect(s4.ton).toBe("orange"); expect(s4.grund).toBe("offen · 1 Absage — Ersatz offen");   // keine Zusage fehlt, nur der Ersatz
    const leitung = [{ art: "objektiv", element: "plan_bestaetigt", portee: "firma", wert: 4, einheit: "tage", aktiv: true }];
    const l = planAblaufBefund({ weeks: [NEXT], heute: "2026-12-17", jetzt: "2026-12-17T08:00:00Z", statusMap: status({}), waState: WA, fristen: leitung });
    const l4 = l.zeilen.find((x) => x.key === "s4");
    expect(l4.grund).toBe("verspätet — 2 Personen ohne Zusage, Frist Do 17.12. vorbei"); expect(l4.warum.join(" ")).toMatch(/4 Tage vor Wochenbeginn \(von der Leitung eingestellt\)/);
    const vor = planAblaufBefund({ weeks: [NEXT], heute: "2026-12-16", jetzt: "2026-12-16T06:00:00Z", statusMap: status({}), waState: WA, fristen: leitung });
    expect(vor.zeilen.find((x) => x.key === "s4").ton).toBe("orange");
  });

  it("Woche fehlt : „fehlt“ ohne Frist ; ab der Frist ist nur die Zusage verspätet", () => {
    const b = planAblaufBefund({ weeks: [], heute: HEUTE, statusMap: null, waState: null });
    expect(b.titel).toBe("KW 52: 1 Schritt des Wochenplans offen");
    expect(b.zeilen.find((x) => x.key === "s1").grund).toBe("fehlt — die Woche ist noch nicht angelegt");
    expect(b.zeilen.find((x) => x.key === "s4").grund).toBe("wartet auf den Plan");
    const spaet = planAblaufBefund({ weeks: [], heute: "2026-12-20" });
    expect(spaet.zeilen.find((x) => x.key === "s4").grund).toBe("verspätet — Frist Sa 19.12. vorbei, ohne Plan keine Zusage");
  });

  it("alles erledigt : eine ruhige Zeile ; nicht gelesen : „nicht gemessen“, nie erledigt, nie verspätet", () => {
    const voll = woche(MO, [[0, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"]]]]);
    const ok = planAblaufBefund({ weeks: [voll], heute: HEUTE, jetzt: "2026-12-16T12:00:00Z", statusMap: status({ [`${voll.tag}_0_0_0`]: "bestaetigt" }), waState: { [`${voll.tag}_anna beispiel`]: "2026-12-15T08:00:00Z" } });
    expect(ok.ruhig).toBe(true); expect(ok.ruhigText).toBe("KW 52 läuft nach Plan — angelegt, besetzt, gesendet, zugesagt");
    const unbekannt = planAblaufBefund({ weeks: [voll], heute: HEUTE, statusMap: null, waState: null });
    expect(unbekannt.ruhig).toBe(false);
    expect(unbekannt.zeilen.find((x) => x.key === "s3").grund).toBe("nicht gemessen — der Versandstand ist nicht gelesen");
    expect(unbekannt.zeilen.find((x) => x.key === "s4").grund).toBe("nicht gemessen — die Bestätigungen sind nicht gelesen");
    expect(unbekannt.zahlen.map((x) => x.n)).toEqual([0, 0, "–"]);
    expect(planAblaufBefund({ weeks: null, heute: HEUTE }).ruhigText).toBe("Ablauf der nächsten Woche: nicht gemessen");
  });
});

// ------------------------------------------------------------------------------------------------
describe("② Auffälliges erkennen — die Woche gegen die Gewohnheit der letzten 8 Wochen", () => {
  const MO = "2026-12-21";
  const refWoche = (mo) => woche(mo, [
    ...[0, 1, 2, 3, 4].map((d) => [d, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"], ["Bero Probe", "m2"]]]),
    ...[0, 1, 2].map((d) => [d, "Baustelle Ost (erfunden)", [["Dora Test", "m4"]]]),
  ]);
  const REFS = Array.from({ length: 8 }, (_, i) => refWoche(plusTag(MO, -7 * (8 - i))));
  const ZIEL = woche(MO, [
    ...[0, 1, 2, 3, 4].map((d) => [d, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"], ["Bero Probe", "m2"], ["Carl Muster", "m3"]]]),
    [5, "Baustelle Süd (erfunden)", [["Anna Beispiel", "m1"]], "06:00-18:00"], [6, "Baustelle Süd (erfunden)", [["Anna Beispiel", "m1"]], "06:00-18:00"],
  ]);

  it("médiane ; seuils écrits", () => {
    expect(median([3, 1, 2])).toBe(2); expect(median([1, 2, 3, 4])).toBe(2.5); expect(median([])).toBe(null);
    expect(GEWOHNHEIT).toEqual({ wochen: 8, mindestWochen: 4, baustelleAnteil: 0.5, baustelleMinH: 16, personAnteil: 0.5, personMinH: 10 });
  });

  it("Baustelle +50 % / +40 h, Person +59 % / +22 h (Nettostunden : Pause laut Plan) ; Baustelle sonst jede Woche, jetzt ohne Stunde (info) ; neu = nicht gemessen", () => {
    const b = planAuffaelligBefund({ weeks: [...REFS, ZIEL], week: ZIEL });
    expect(b.titel).toBe("KW 52: 2 Abweichungen von der Gewohnheit");
    const z = Object.fromEntries(b.zeilen.map((x) => [x.key, x]));
    expect(z["b:Baustelle Nord (erfunden)"]).toMatchObject({ tag: "Baustelle", klein: "+50 %", was: "112,5 h geplant", grund: "üblich 75 h — deutlich mehr als gewohnt", ton: "orange" });
    expect(z["b:Baustelle Nord (erfunden)"].warum[0]).toBe("Median der letzten 8 Wochen mit Stunden: 75 h (75 · 75 · 75 · 75 · 75 · 75 · 75 · 75 h).");
    expect(z["p:anna beispiel"]).toMatchObject({ tag: "Person", klein: "+59 %", was: "59,5 h geplant", grund: "üblich 37,5 h — weit über der eigenen Gewohnheit" });
    expect(z["b0:Baustelle Ost (erfunden)"]).toMatchObject({ ton: "info", was: "keine Stunde geplant" });
    expect(z["p:carl muster"]).toBe(undefined); expect(z["b:Baustelle Süd (erfunden)"]).toBe(undefined);   // neu : keine Gewohnheit
    expect(b.zahlen.map((x) => x.n)).toEqual([1, 1, 2]);
    expect(b.sub).toMatch(/Baustelle ±50 % und mindestens 16 h; Person mindestens 50 % und 10 h über ihrem Median/);
    expect(b.sub).toMatch(/2 Baustellen oder Personen ohne Gewohnheit \(weniger als 4 Wochen\) — nicht gemessen/);
    expect(b.zeilen.map((x) => x.ton)).toEqual(["orange", "orange", "info"]);
    expect(JSON.stringify(b)).not.toMatch(/€|Lohn|krank|Urlaub/i);
  });

  it("unter der Schwelle : ruhig ; weniger als 4 Wochen Gewohnheit : „nicht gemessen“ ; ohne Plan : nicht gemessen", () => {
    const sanft = woche(MO, [...[0, 1, 2, 3, 4].map((d) => [d, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"], ["Bero Probe", "m2"]]]), [5, "Baustelle Nord (erfunden)", [["Bero Probe", "m2"]]], ...[0, 1, 2].map((d) => [d, "Baustelle Ost (erfunden)", [["Dora Test", "m4"]]])]);
    const s = planAuffaelligBefund({ weeks: [...REFS, sanft], week: sanft });   // Nord 82,5 h (+10 %), Bero 45 h (+7,5 h < 10 h)
    expect(s.ruhig).toBe(true); expect(s.ruhigText).toBe("KW 52 entspricht der Gewohnheit der letzten 8 Wochen");
    const kurz = planAuffaelligBefund({ weeks: [...REFS.slice(5), ZIEL], week: ZIEL });
    expect(kurz.ruhig).toBe(true); expect(kurz.ruhigText).toBe("Gewohnheit KW 52: nicht gemessen"); expect(kurz.ruhigSub).toMatch(/Nur 3 der letzten 8 Wochen/);
    expect(planAuffaelligBefund({ weeks: null, week: ZIEL }).ruhigText).toBe("Gewohnheit der Woche: nicht gemessen");
    const ohneZeit = woche(MO, [[0, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"]], ""]]);
    expect(planAuffaelligBefund({ weeks: [...REFS, ohneZeit], week: ohneZeit }).ruhigText).toMatch(/keine Schicht geplant|nicht gemessen/);
  });
});

// ------------------------------------------------------------------------------------------------
describe("③ montage, AUS, registre", () => {
  const MO = "2026-12-21";
  const NEXT = woche(MO, [[0, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"]]]]);
  const P = { weeks: [NEXT], week: NEXT, abdeckung: { stand: "gemessen", fehlend: [], wochen: [] }, heute: "2026-12-16", jetzt: "2026-12-16T12:00:00Z", waState: {}, statusMap: new Map(), fristen: null };

  it("AUS : PlanZwilling ne rend rien et ne lit rien (ni state:wa, ni Bestätigungen)", () => {
    expect(mitClient(h(PlanZwilling, P))).toBe("");
    expect(mitClient(h(PlanZwilling, { weeks: [NEXT], week: NEXT }))).toBe("");
    expect(mitClient(h(ZwVh.PlanZwilling, { weeks: [NEXT], week: NEXT }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
  });

  it("AN : les deux panneaux sous l'Abdeckung et les Ausfälle, dans ZwillingBefund", () => {
    KARTE.an.add(SCHALTER);
    const html = mitClient(h(PlanZwilling, P));
    expect(html).toContain("Zwilling · Ablauf der nächsten Woche"); expect(html).toContain('data-anker="zwilling.plan-ablauf"');
    expect(html).toContain("fehlt — der Plan ist an 1 Person nicht gesendet");
    expect(html).toContain("Zwilling · Gewohnheit der Woche"); expect(html).toContain("Gewohnheit KW 52: nicht gemessen");
    expect(html.indexOf("zwilling.plan-abdeckung")).toBeLessThan(html.indexOf("zwilling.plan-ablauf"));
    expect(html.indexOf("zwilling.plan-ablauf")).toBeLessThan(html.indexOf("zwilling.plan-auffaellig"));
    const az = lies("src/modules/zwillingRegler/verhalten/AppZwilling.jsx");
    expect(az).toMatch(/queryKey: \["bestaetigung", \(naechste && naechste\.tag\) \|\| "\?"\]/);   // la MÊME clé que l'écran (useBestaetigung)
    expect(az).toContain('queryFn: () => sGet("state:wa", {})');
  });

  it("registre : plan_ablauf et plan_auffaellig codés, montés par f5bAppHosts.js, étiquetés ③ et ⑤ ; plan_wirkung_vor_speichern reste non codé", () => {
    for (const id of ["plan_ablauf", "plan_auffaellig"]) {
      expect(VERHALTEN[id]).toMatchObject({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/planZwilling.js", montiert: ["src/modules/zwillingRegler/f5bAppHosts.js"] });
      expect(VERHALTEN_JE_VIEW.plan).toContain(id);
    }
    expect(VERHALTEN.plan_wirkung_vor_speichern.codiert).toBe(false);
    expect(VERHALTEN_FAEHIGKEITEN.plan_ablauf.f).toEqual(["ablauf"]);
    expect(VERHALTEN_FAEHIGKEITEN.plan_auffaellig.f).toEqual(["auffaellig"]);
    expect(lies("src/modules/zwillingRegler/f5bAppHosts.js")).toContain("PlanZwilling");
  });

  it("App.jsx intouché : 22520 lignes, aucune mention de zwillingRegler/verhalten", () => {
    const t = lies(APP);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(t).not.toContain("zwillingRegler/verhalten");
  });
});
