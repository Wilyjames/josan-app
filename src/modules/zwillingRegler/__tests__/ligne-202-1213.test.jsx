// ============================================================
//  Z1 · ligne 202 (13.12.2026) — les restes « geplant » du ch. 6, sur le registre de F5b (verhalten/register.js).
//   ① Notation : « Objektive Punkte aus den erfassten Fakten vorgeschlagen » — le comportement de Q2 6.V4, inscrit et
//      monté sous zwilling:modul_verhalten_1213 ; jamais deux fois avec la clé q2 ; les deux clés éteintes : rien.
//   ③ GF-Cockpit : « Die Kette der Stunde und ihre Ausnahmen » — le panneau CockpitKette de F5b, aussi sur gfcockpit
//      (App.jsx l.6101, couche Z1L202 : ligne modifiée, aucune ajoutée).
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { Q2_SCHALTER } from "../q2/schalter.js";
import { MODUL_VERHALTEN_SCHALTER } from "../verhalten/schalter.js";
import { VERHALTEN, VERHALTEN_JE_VIEW, satzStand } from "../verhalten/register.js";
import NotationZwilling from "../verhalten/NotationZwilling.jsx";

const karte = (k) => { _readFromFuerBank(k || {}); schalterLeserSetzen(k ? () => k : null); };
afterEach(() => karte(null));
const MV = { [MODUL_VERHALTEN_SCHALTER]: "an" };
const Q2 = { [Q2_SCHALTER]: "an" };

describe("① Notation", () => {
  const NO = { laedt: false, bewertungEreignisse: [], stellungnahmen: [], notenVorschlaege: [], regeln: null, regelnEigen: false, refresh: () => {} };
  const TYPEN = [{ id: "t-stapler", name: "Staplerschein", kategorie: "qualifikation" }];
  const DOKS = [{ id: "d1", mitarbeiterId: "m1", typId: "t-stapler", ablaufAm: "2026-01-31" }];
  const MA = [{ id: "m1", name: "Person A (erfunden)" }];
  const zeig = () => r(h(QueryClientProvider, { client: queryClient }, h(NotationZwilling, { notation: NO, mitarbeiter: MA, fakten: { verwaltung: { maDokumente: DOKS, dokumentTypen: TYPEN }, anfragen: [] } })));
  it("inscrit au registre, monté sur l'écran Notation ; la phrase est « fait » clé allumée, « geplant » sinon", () => {
    expect(VERHALTEN.notation_fakten).toMatchObject({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/NotationZwilling.jsx", montiert: ["src/modules/notation/components/StellungnahmeBereich.jsx"] });
    expect(VERHALTEN_JE_VIEW.notation).toEqual(["notation_fakten"]);
    expect(satzStand("notation", { an: true })).toBe("fait");
    expect(satzStand("notation", { an: false })).toBe("geplant");
  });
  it("clés éteintes : rien ; modul_verhalten seule : le bloc ; avec q2 : rien ici (q2 le rend déjà, jamais deux fois)", () => {
    karte({});
    expect(zeig()).toBe("");
    karte(MV);
    const an = zeig();
    expect(an).toMatch(/data-anker="notation\.fakten"/);
    expect(an).toMatch(/Aus erfassten Fakten/);
    expect(an).toMatch(/nur Vorschläge/);
    expect(an).not.toMatch(/€|undefined|NaN/);
    karte({ ...MV, ...Q2 });
    expect(zeig()).toBe("");
    karte(Q2);
    expect(zeig()).toBe("");
  });
});

describe("③ GF-Cockpit (rendu à HF3)", () => {
  it("une seule chaîne par écran : gfcockpit garde la GfKette de HF3 ; App.jsx l.6101 est celle d'avant, aucune entrée F5b de chaîne sur gfcockpit", async () => {
    const fs = await import("node:fs");
    expect(VERHALTEN_JE_VIEW.gfcockpit).toEqual(["gf_kette"]);   // Z1 fusion (13.12) : la seule chaîne de gfcockpit est la GfKette de HF3 (aucune entrée F5b cockpit_stundenkette)
    const t = fs.readFileSync("src/legacy/App.jsx", "utf8");
    const L = t.split("\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(L[6100]).toMatch(/^\s*\{\["gfcockpit","berichte","entscheidungen"\]\.includes\(view\)&&/);
    expect(t).not.toContain('view==="gfcockpit"&&<ZwVh.CockpitKette');
    expect(fs.readFileSync("docs/tagesbericht/Z1L202-APP-PATCH.md", "utf8")).not.toContain("## Ligne 6101");
  });
});

describe("④ Abwesenheiten", () => {
  it("la phrase d'abwesenheiten est urlaub_wirkung : monté devant l'écran par la couche Z1L202, AbwesenheitenView intouché", async () => {
    const fs = await import("node:fs");
    expect(VERHALTEN_JE_VIEW.abwesenheiten).toEqual(["urlaub_wirkung"]);
    expect(VERHALTEN.urlaub_wirkung.montiert).toContain("src/modules/zwillingRegler/f5bAppHosts.js");
    expect(satzStand("abwesenheiten", { an: true })).toBe("fait");
    expect(satzStand("abwesenheiten", { an: false })).toBe("geplant");
    const t = fs.readFileSync("src/legacy/App.jsx", "utf8");
    const L = t.split("\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(L[5838]).toMatch(/^\s*\{view==="abwesenheiten"&&<ZwVh\.PersonalZwilling view="urlaubverw" vw=\{vwSchale\}/);
    expect(L[5838]).toMatch(/\{view==="abwesenheiten"&&<>$/);
    expect(t.match(/<ZwVh\.PersonalZwilling /g)).toHaveLength(1);
    expect(fs.readFileSync("docs/tagesbericht/Z1L202-APP-PATCH.md", "utf8")).toContain("## Ligne 5839");
  });
  it("urlaubBefund ne lit ni montant ni donnée de paie ; clé éteinte : rien", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync("src/modules/zwillingRegler/verhalten/personalZwilling.js", "utf8");
    const corps = src.slice(src.indexOf("export function urlaubBefund"), src.indexOf("export function stammBefund"));
    expect(corps.length).toBeGreaterThan(500);
    expect(corps).not.toMatch(/lohn|betrag|euro|€|stundensatz|\bs[aä]tze?\b|brutto|netto|abrechnung|gehalt|verguetung|vergütung/i);   // « Ersatz » n'est pas un taux
    const { default: PersonalZwilling } = await import("../verhalten/PersonalZwilling.jsx");
    const p = { view: "urlaubverw", vw: { maFunktionen: {} }, mitarbeiter: [], weeks: [], antraege: [], heute: "2026-12-14" };
    const mit = (e) => r(h(QueryClientProvider, { client: queryClient }, e));
    expect(mit(h(PersonalZwilling, p))).toBe("");
    karte(MV);
    expect(mit(h(PersonalZwilling, p))).toContain("Kein Urlaubsantrag wartet auf eine Entscheidung");
  });
});
