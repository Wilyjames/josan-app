// ============================================================
//  HOTFIX SELBST · JOBNAMEN (19.12.2026, COORD2 10:06Z) — aucun nom technique de tâche serveur en TEXTE sous la
//  Selbstständigkeit (relais ueberwachungDazu) ni dans l'Überwachung, vide (LEER) comme lue (VOLL), clé
//  fix:v2_ueberwachung_namen_1219 AN.
//   ① clé AN : aucun mot « [a-z0-9]+-[a-z0-9-]+ » dans le texte rendu (style et attributs ôtés) ; l'id reste en data-job ;
//   ② contre-épreuve : clé AUS → les noms techniques sont bien là (le motif mord) ;
//   ③ ohneJobIds : résultats fixés (bord de texte, parenthèses, virgule, deux ids voisins, faux voisins « x-waechter-uhr ») ;
//   ④ namen1219.js : aucun lookbehind (« (?< »).
//  Données INVENTÉES. TZ=UTC et Europe/Berlin, sous paie-garde.wache.mjs.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
// surveillant de paie : modules de paie atteints par le graphe, remplacés par nom, jamais lus
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [], istLohnRecht: () => false }));
vi.mock("../../../../../lib/lohnEntscheide1111.js", () => ({ LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheidAn: () => false, lohnEntscheideQuelle: () => {} }));
vi.mock("../../../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { UeberwachungAnsicht, ueberwachungDazu } from "../V2Ueberwachung.jsx";
import { ohneJobIds, jobName, V2_UEBERWACHUNG_NAMEN } from "../namen1219.js";
import { SERVER_JOBS } from "../register.js";

const TECH = /(^|[^\w-])([a-z0-9]+-[a-z0-9-]*[a-z0-9])(?![\w-])/g;
const text = (html) => html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, " ").replace(/<[^>]*>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");
const technisch = (t) => [...new Set([...t.matchAll(TECH)].map((m) => m[2]))];
const BASIS = { "concept:v2_ueberwachung_1218": "an", "concept:v2_echte_daten_1217": "an" };
const karte = (k) => schalterLeserSetzen(() => ({ ...BASIS, ...k }));
afterEach(() => schalterLeserSetzen(null));
const VOLL = {
  stand: "2026-12-19T09:00:00Z",
  quellen: [{ quelle: "kompass", zuletzt: "2026-12-19T08:00:00Z", offen: 1, nicht_mehr_gemeldet: 2, geschlossen: 3 }],
  jobs: [{ name: "waechter-uhr", aktiv: true, zuletzt: "2026-12-19T08:55:00Z", status: "succeeded" }, { name: "fuhrpark-fs-60", aktiv: false },
    { name: "l2-fristen-glocken", aktiv: true, status: "failed" }],
};
const FAELLE = [["LEER", null], ["VOLL", VOLL], ["FEHLER", { fehler: true, text: "nicht gelesen" }]];
const selbst = (roh) => r(h(UeberwachungAnsicht, { roh }));
const relais = () => r(ueberwachungDazu(h("p", null, "Selbstständigkeit")));

describe("Selbst · Überwachung : aucun nom technique de tâche en texte", () => {
  it("① clé AN : LEER, VOLL, FEHLER et le relais de la Selbstständigkeit — aucun nom technique ; l'id reste en data-job", () => {
    karte({ [V2_UEBERWACHUNG_NAMEN]: "an" });
    for (const [n, roh] of FAELLE) {
      const html = selbst(roh);
      expect(technisch(text(html)), n).toEqual([]);
      expect(html, n).toContain('data-job="fuhrpark-fs-60"');
    }
    expect(technisch(text(relais()))).toEqual([]);
    expect(text(selbst(VOLL))).toContain(jobName("fuhrpark-fs-60"));
  });
  it("② contre-épreuve : clé AUS → les noms techniques sont rendus (le motif mord)", () => {
    karte({});
    for (const [n, roh] of FAELLE) {
      const t = technisch(text(selbst(roh)));
      expect(t.length, n).toBeGreaterThanOrEqual(SERVER_JOBS.length - 2);
      expect(t, n).toEqual(expect.arrayContaining(["fuhrpark-fs-60", "n3-fz-tuev-sortie", "l2-fristen-glocken", "g6-event-log-pflege", "s2-profil-austritt", "komm-autopilot-1214", "signale-v2-digest", "v2-befund-l2"]));
    }
  });
  it("③ ohneJobIds : résultats fixés", () => {
    const W = jobName("waechter-uhr"), V = jobName("vernetzung-tick");
    expect(ohneJobIds("waechter-uhr")).toBe(W);
    expect(ohneJobIds("durch waechter-uhr · ausgeschaltet")).toBe(`durch ${W} · ausgeschaltet`);
    expect(ohneJobIds("(vernetzung-tick)")).toBe(`(${V})`);
    expect(ohneJobIds("waechter-uhr,vernetzung-tick")).toBe(`${W},${V}`);
    expect(ohneJobIds("x-waechter-uhr waechter-uhr-y waechter-uhr2")).toBe("x-waechter-uhr waechter-uhr-y waechter-uhr2");
    expect(ohneJobIds("push-uhr-kehraus und push-uhr")).toBe(`${jobName("push-uhr-kehraus")} und ${jobName("push-uhr")}`);
    expect(ohneJobIds(null)).toBe(null);
  });
  it("④ namen1219.js : aucun lookbehind", () => {
    const quelle = fs.readFileSync(path.resolve(__dirname, "../namen1219.js"), "utf8");
    expect(quelle.includes("(?<")).toBe(false);
  });
});
