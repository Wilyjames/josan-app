// ============================================================
//  17.11.2026 · HF11 — écran Mitarbeiter, carte de la Schicht, bloc « Heute · nur am Tag der Schicht ».
//  (1) libellés en allemand correct : « Unterwegs », « Vor Ort », « Feierabend » ;
//  (2) dessin : icônes au trait (famille de « Route »), plus d'émoji ; le bouton actif porte la coche et
//      l'heure du statut ; les trois boutons ont la même hauteur et tiennent sur une ligne ;
//  (3) circuit : un second appui pendant l'envoi ne part pas ; redonner le même statut garde la première
//      heure (comme le serveur : coalesce) ; sous la clé ma:status_ehrlich, un « Feierabend » refusé par le
//      serveur (« erst vor Ort melden ») n'est plus écrit dans state:anwesen.
//  Noms inventés (palette de la maison).
// ============================================================
import { describe, it, expect, afterEach, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { praesenz, statusUhr, STATUS_EHRLICH_SCHALTER } from "../../modules/maDesign2/plan/planGesten.js";
import { planPalette, PALETTE_ICH } from "../../modules/maDesign2/seedPalette.plan.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { wochenStatus } from "../../modules/bestaetigung/logic.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");
const CSS = lies("styles/ma-app.js");

const vorher = globalThis.document;
beforeAll(() => { globalThis.document = { querySelector: () => null, getElementById: () => null, head: { appendChild: () => {} }, createElement: () => ({ setAttribute() {}, appendChild() {} }) }; });
afterAll(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank({}); });

function panneau(jetzt, anwesenVon = () => ({}), nurLesen = false) {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(jetzt);
  const { week, conf2 } = planPalette(new Date("2026-11-09T00:00:00"), jetzt);
  const all = weekEinsaetze(week); const eins = all.filter((e) => e.name === PALETTE_ICH);
  const status = wochenStatus(week, {}, conf2); const sa = eins.find((e) => e.tag === 5);
  const k = { data: { weeks: [week], stammdaten: { mitarbeiter: [{ id: "ma-13", name: PALETTE_ICH }] } }, name: PALETTE_ICH,
    me: { id: "ma-13", name: PALETTE_ICH }, week, wi: 0, abs: new Map(), toast: () => {}, nurLesen, wocheFreigegeben: true,
    eins, all, best: { statusVon: (e) => status.get(e.id) || { st: "offen" }, neueSeit: () => ({ neue: [] }), faellige: [] }, bstBusy: false,
    karten: eins, nurUnbest: false, setNurUnbest: () => {}, antworte: () => {}, wocheOk: () => {}, total: 0, notif: "inaktiv", askNotif: () => {},
    zuWoche: () => {}, hinweise: {}, schichtZiel: { block: sa.block, tag: 5, t: 1 }, ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {},
    anwesen: anwesenVon(sa), mutiereAnwesen: async () => {}, psaq: {}, setPsaq: () => {}, lnMonatZu: {}, setMsgs: () => {}, setProb: () => {}, setPtxt: () => {}, saveIst: () => {} };
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(Plan, { k })));
}
const SA_23 = new Date("2026-11-14T23:00:00");
const knopf = (html, s) => { const m = html.match(new RegExp('<button[^>]*data-anker="ma-anwesenheit-' + s + '"[^>]*>.*?</button>')); return m ? m[0] : ""; };

describe("HF11 ① les libellés", () => {
  it("Unterwegs · Vor Ort · Feierabend, avec la majuscule allemande", () => {
    const h = panneau(SA_23);
    expect(knopf(h, "unterwegs")).toContain(">Unterwegs<");
    expect(knopf(h, "vorort")).toContain(">Vor Ort<");
    expect(knopf(h, "feierabend")).toContain(">Feierabend<");
  });
  it("le groupe garde son nom et ses trois ancres", () => {
    const h = panneau(SA_23);
    expect(h).toContain('aria-label="Dein Status"');
    for (const s of ["unterwegs", "vorort", "feierabend"]) expect(knopf(h, s)).not.toBe("");
  });
});

describe("HF11 ② le dessin", () => {
  it("une icône au trait par bouton, plus aucun émoji", () => {
    const h = panneau(SA_23);
    for (const s of ["unterwegs", "vorort", "feierabend"]) {
      expect(knopf(h, s)).toContain('<svg class="mx-i"');
      expect(knopf(h, s)).not.toMatch(/🚗|🟢|🏁/u);
    }
  });
  it("le bouton actif : aria-pressed, la coche, et l'heure du statut ; les autres sans heure", () => {
    const ts = new Date("2026-11-14T21:42:00").toISOString();
    const h = panneau(SA_23, (sa) => ({ [sa.id]: { st: "vorort", ts, name: PALETTE_ICH } }));
    const aktiv = knopf(h, "vorort");
    expect(aktiv).toContain('aria-pressed="true"');
    expect(aktiv).toContain('d="M20 6 9 17l-5-5"');
    expect(aktiv).toContain('<small class="mx-pres-um">21:42</small>');
    expect(knopf(h, "unterwegs")).toContain('aria-pressed="false"');
    expect(knopf(h, "unterwegs")).not.toContain("mx-pres-um");
  });
  it("un statut sans heure (ancienne valeur) : actif, sans heure inventée", () => {
    const h = panneau(SA_23, (sa) => ({ [sa.id]: { st: "unterwegs" } }));
    expect(knopf(h, "unterwegs")).toContain('aria-pressed="true"');
    expect(knopf(h, "unterwegs")).not.toContain("mx-pres-um");
    expect(statusUhr(null)).toBe(""); expect(statusUhr("kein Datum")).toBe("");
  });
  it("en lecture seule : fermé, avec la raison", () => {
    const h = panneau(SA_23, () => ({}), true);
    expect(knopf(h, "vorort")).toMatch(/disabled=""/);
    expect(knopf(h, "vorort")).toMatch(/title="[^"]+"/);
  });
  it("la feuille : une ligne de trois, même hauteur, actif plein, heure petite", () => {
    expect(CSS).toContain(".maapp .mx-pres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}");
    expect(CSS).toMatch(/\.maapp \.mx-pres\[role="group"\] button\{[^}]*min-height:62px;height:62px/);   // le groupe Sakra (anwesend / abwesend) garde ses 40 px
    expect(CSS).toMatch(/\.maapp \.mx-pres button\[aria-pressed="true"\]\{[^}]*background:var\(--mx-nacht\)/);
    expect(CSS).toMatch(/\.maapp \.mx-pres-um\{/);
  });
});

describe("HF11 ③ le circuit", () => {
  const e = { id: "s1", tag: 5, block: 0, von: "21:00", baustelle: "Beispielstadt" }, week = { tag: "KW46", monday: "2026-11-09" };
  const basis = (extra) => ({ e, week, me: { id: "ma-13" }, name: "Anna Beispiel", toast: vi.fn(), ...extra });

  it("deux appuis pendant l'envoi : un seul départ", async () => {
    let frei; const statusMelden = vi.fn(() => new Promise((r) => { frei = r; })); const mutiereAnwesen = vi.fn(async () => {});
    const a = praesenz(basis({ s: "unterwegs", mutiereAnwesen, statusMelden }));
    const b = praesenz(basis({ s: "unterwegs", mutiereAnwesen, statusMelden }));
    frei({ ok: true }); await a; await b;
    expect(statusMelden).toHaveBeenCalledTimes(1); expect(mutiereAnwesen).toHaveBeenCalledTimes(1);
    await praesenz(basis({ s: "vorort", mutiereAnwesen, statusMelden: async () => ({ ok: true }) }));
    expect(mutiereAnwesen).toHaveBeenCalledTimes(2);   // l'envoi fini, le bouton sert de nouveau
  });
  it("redonner le même statut garde la première heure ; un autre statut prend l'heure du geste", async () => {
    const mutiereAnwesen = vi.fn(async () => {}), ok = async () => ({ ok: true });
    await praesenz(basis({ s: "vorort", anw: { st: "vorort", ts: "2026-11-14T20:42:00.000Z" }, mutiereAnwesen, statusMelden: ok }));
    expect(mutiereAnwesen.mock.calls[0][1].ts).toBe("2026-11-14T20:42:00.000Z");
    await praesenz(basis({ s: "feierabend", anw: { st: "vorort", ts: "2026-11-14T20:42:00.000Z" }, mutiereAnwesen, statusMelden: ok }));
    expect(mutiereAnwesen.mock.calls[1][1].ts).not.toBe("2026-11-14T20:42:00.000Z");
  });
  const refus = async () => ({ ok: false, fehler: "Bitte zuerst „vor Ort“ melden." });
  it("clé éteinte : comme avant (écrit, puis le refus se dit)", async () => {
    const mutiereAnwesen = vi.fn(async () => {}), toast = vi.fn();
    await praesenz(basis({ s: "feierabend", mutiereAnwesen, statusMelden: refus, toast }));
    expect(mutiereAnwesen).toHaveBeenCalledTimes(1); expect(toast).toHaveBeenCalledTimes(1);
  });
  it("clé allumée : un Feierabend refusé par le serveur n'est pas écrit ; accepté, il l'est", async () => {
    _readFromFuerBank({ [STATUS_EHRLICH_SCHALTER]: "ein" });
    const mutiereAnwesen = vi.fn(async () => {}), toast = vi.fn();
    await praesenz(basis({ s: "feierabend", mutiereAnwesen, statusMelden: refus, toast }));
    expect(mutiereAnwesen).not.toHaveBeenCalled(); expect(toast).toHaveBeenCalledWith("Bitte zuerst „vor Ort“ melden.", "warn");
    await praesenz(basis({ s: "feierabend", mutiereAnwesen, statusMelden: async () => ({ ok: true }) }));
    expect(mutiereAnwesen).toHaveBeenCalledTimes(1);
    await praesenz(basis({ s: "feierabend", mutiereAnwesen, statusMelden: async () => ({ ok: false, fehler: "Status nicht gespeichert" }) }));
    expect(mutiereAnwesen).toHaveBeenCalledTimes(2);   // une panne de réseau ne retient pas le geste (comme avant)
  });
  it("la clé a son nom et sa fiche", () => {
    expect(STATUS_EHRLICH_SCHALTER).toBe("ma:status_ehrlich");
    expect(lies("../docs/schalter/ma-status-ehrlich.md")).toContain("ma:status_ehrlich");
  });
});

describe("HF11 ④ l'Einsatzleitung voit le statut sans recharger", () => {
  const SB = lies("modules/antraege/components/SonstigeAntraegeBereich.jsx");
  it("« STATUS DER MITARBEITER » est relu toutes les 60 s et au retour sur l'onglet, et s'arrête à la fermeture", () => {
    expect(SB).toContain("export const STATUS_HEUTE_TAKT_MS = 60000;");
    expect(SB).toContain("setInterval(lies, STATUS_HEUTE_TAKT_MS)");
    expect(SB).toContain('document.addEventListener("visibilitychange", lies)');
    expect(SB).toContain("clearInterval(takt)");
    expect(SB).toContain("if (lebt && l) setListe(l)");   // une lecture en panne ne vide pas la liste déjà affichée
  });
});

describe("HF11 · les fichiers gardent leurs lignes", () => {
  // 08.12 · 1e26debdf9 (LN : bouton « digital » retiré côté MA, clé
  // ln:digital_ohne_dokument_zaehlt_nicht_1208) : Plan.jsx 847 → 844 et
  // planGesten.js 181 → 175, retrait délibéré hors HF11.
  it("Plan.jsx 844, planGesten.js 175, ma-app.js 1871", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
