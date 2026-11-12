// ============================================================
//  WORTLAUT 410 ① · 449 · 452 — L'ÉCRAN DE LA VORBEREITUNG DIT QUELLE SOURCE
//  PORTE LE DERNIER ÉTAT, ET QUAND.
//
//  Le banc mesure l'ÉCRAN rendu (react-dom/server), pas la fonction pure : une
//  règle juste qu'aucun écran ne montre ne vaut rien (« déclencheur manquant »).
//  Ancres : `lnw.quelle-stand` (toujours là), `lnw.quelle-veraltet` (le plan a
//  changé après la pièce déposée), `lnw.vorlage-fehlt` (pas d'original).
//
//  DONNÉES INVENTÉES : « Musterstrecke 410 », personnes « Muster ».
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LnwVorbereitung from "../components/LnwVorbereitung.jsx";

const T1 = "2026-10-06T09:00:00.000Z";
const T2 = "2026-10-06T10:00:00.000Z";

const einsatz = (name, funktion) => ({
  name, funktion, weekTag: "05.10-11.10.26", block: 0, tag: 0, sid: "s410-0",
  datum: "2026-10-05", uhrzeit: "07:00-15:00",
  baustelle: "Musterstrecke 410", kunde: "InfraGO", anr: "A-MUSTER-410",
});
const SD = { mitarbeiter: [{ id: "ma-1", name: "Zora Musterfall", tel: "" }] };
const props = (extra = {}) => ({
  stammdaten: SD, kundeName: "InfraGO", ist: null, kopf: { baustelle: "Musterstrecke 410" },
  einsaetze: [einsatz("Zora Musterfall", "150 SA")], dokumente: [], darfSchreiben: true,
  onEntwurfAnlegen: () => null, ...extra,
});
const stand = (am) => [{ sid: "s410-0", datum: "2026-10-05", stand: am ? { am, von: "Planer Muster" } : null, inhalt: true }];
const zone = (html, anker) => {
  const m = html.match(new RegExp(`data-anker="${anker.replace(".", "\\.")}"[\\s\\S]*?</div>`));
  return m ? m[0] : "";
};

afterEach(() => { vi.doUnmock("../../../lib/lnw.js"); vi.resetModules(); });

describe("410 ① · l'écran dit la source du dernier état et sa date", () => {
  it("sans pièce déposée : « Letzter Stand: Wochenplan », la date de Berlin et l'auteur", () => {
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props({ planStaende: stand(T1) })));
    const z = zone(html, "lnw.quelle-stand");
    expect(z).toContain('data-quelle="plan"');
    expect(z).toContain("Letzter Stand");
    expect(z).toContain("Wochenplan");
    expect(z).toContain("06.10.2026");
    expect(z).toContain("Planer Muster");
  });

  it("l'hôte ne passe aucune date : la phrase dit qu'il n'y a pas de source datée, jamais une date inventée", () => {
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props()));
    const z = zone(html, "lnw.quelle-stand");
    expect(z).toContain('data-quelle=""');
    expect(z).toContain("Keine Quelle mit Datum");
    expect(z).not.toContain("1970");
  });

  it("le plan a changé APRÈS la pièce déposée : l'écran le dit et offre « Auf den letzten Stand bringen »", () => {
    const dok = {
      id: "dok-410", vorlage: "LNW-INFRAGO", version: 1, zustand: "Entwurf", erstelltAm: T1, erstelltVon: "LN Muster",
      zeitraum: { von: "2026-10-05", bis: "2026-10-05" }, felder: {}, tabellen: { blatt1: [] },
    };
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props({ planStaende: stand(T2), dokumente: [dok] })));
    expect(zone(html, "lnw.quelle-stand")).toContain('data-quelle="plan"');
    const v = zone(html, "lnw.quelle-veraltet");
    expect(v).toContain("Der Wochenplan wurde nach der abgelegten Vorbereitung geändert.");
    expect(html).toContain('data-testid="lnwv-nachziehen-2026-10-05"');
  });

  it("la pièce déposée est la plus récente : elle est la source, et rien n'est à rattraper", () => {
    const dok = {
      id: "dok-410", vorlage: "LNW-INFRAGO", version: 1, zustand: "Entwurf", erstelltAm: T2, erstelltVon: "LN Muster",
      zeitraum: { von: "2026-10-05", bis: "2026-10-05" }, felder: {}, tabellen: { blatt1: [] },
    };
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props({ planStaende: stand(T1), dokumente: [dok] })));
    expect(zone(html, "lnw.quelle-stand")).toContain('data-quelle="vorbereitung"');
    expect(html).not.toContain("lnw.quelle-veraltet");
  });
});

// ============================================================
//  26.10.2026 — WORTLAUT 449 LEVÉ PAR LE PROPRIÉTAIRE : « on doit tjrs pouvoir alles
//  vorbereiten dans tout les cas..en ajoutant les infos dans le vorbereitung ».
//  L'écran DIT toujours que l'original manque — c'est une information qui doit
//  survivre — mais il n'emporte plus la carte : le dépôt reste offert, et la
//  pastille passe du rouge « blockiert » à l'ambre, comme les Planzeiten du 514.
// ============================================================
describe("Wortlaut 449 levé · sans original, la Vorbereitung se fait quand même", () => {
  it("un modèle fait par le système : l'écran dit que l'original manque, ET offre le dépôt", async () => {
    vi.resetModules();
    vi.doMock("../../../lib/lnw.js", async (orig) => {
      const echt = await orig();
      return {
        ...echt,
        lnwVorbereiten: (a) => {
          const r = echt.lnwVorbereiten(a);
          return { ...r, vorbereitungen: r.vorbereitungen.map((v) => ({
            ...v, gabarit: { ...v.gabarit, id: "LNW-SYSTEM" }, entwurf: { ...v.entwurf, vorlage: "LNW-SYSTEM" },
          })) };
        },
      };
    });
    const { default: Schirm } = await import("../components/LnwVorbereitung.jsx");
    const html = renderToStaticMarkup(createElement(Schirm, props({ planStaende: stand(T1) })));
    // Ce qui ne change pas : le manque se nomme, a son ancre, et se lit.
    expect(html).toContain('data-anker="lnw.vorlage-fehlt"');
    expect(html).toContain("kein Original-Formular");
    // Ce que le propriétaire a renversé : le dépôt est OFFERT, et la phrase ne prétend
    // plus qu'aucune Vorbereitung n'est créée — elle dit où passe l'original.
    expect(html).toContain("lnwv-anlegen-");
    expect(html).toContain("trotzdem erstellt");
    expect(html).toContain("wchip amber");
  });
});
