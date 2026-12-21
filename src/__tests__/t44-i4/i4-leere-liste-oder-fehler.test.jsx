// ============================================================
//  T44 · I4 (17.11.2026, M6.DIAG) — UNE LISTE EN ÉCHEC NE REND JAMAIS L'ÉTAT VIDE.
//  TRAIN-42 P2 I4 : « Listes vides : « Konnte nicht geladen werden » + « Erneut
//  laden » (35 états vides), sur le composant de prod LeerOderFehlerSchalter ».
//  Relevé au gel (docs/t44/I4-RELEVE.md) : l'inventaire T28 (41 écrans) est
//  branché presque partout ; il reste UN écran qui lit lui-même sa liste et
//  montre « Kein offenes Problem. » quand la lecture est tombée : UkProbleme.
//  `ui:fehlerzustand` est ALLUMÉE en prod : un nouveau branchement sur
//  LeerOderFehlerSchalter changerait l'écran au déploiement. D'où la clé neuve
//  fehler:leere_liste_erneut_laden, livrée AUS, et un composant mince à elle.
//   ① la clé et son lecteur ;
//   ② LeereListeOderFehler : AUS → les enfants tels quels ; AN + panne →
//      « Konnte nicht geladen werden » + « Erneut laden », jamais les enfants ;
//   ③ UkProbleme, lecture tombée : AUS = le gel (indice + « Kein offenes
//      Problem. ») ; AN = la forme d'erreur, sans état vide ni indice doublé ;
//   ④ UkProbleme, lecture réussie et vide : l'état vide, AUS comme AN.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as K from "../../modules/gemeinsam/LeereListeOderFehler.jsx";
import UkProbleme from "../../modules/unterkunft/components/UkProbleme.jsx";
import { UK_PROBLEM_QK } from "../../modules/unterkunft/repository.js";

afterEach(() => _readFromFuerBank(null));
const KLEF = "fehler:leere_liste_erneut_laden";
const LEER = "Kein offenes Problem.";
const FEHLER = "Konnte nicht geladen werden";
const ALT_HINWEIS = "Die gemeldeten Probleme konnten nicht geladen werden";

const mitStand = (stand) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false, staleTime: Infinity } } });
  const q = client.getQueryCache().build(client, { queryKey: UK_PROBLEM_QK });
  q.setState(stand === "fehler"
    ? { status: "error", error: new Error("503"), fetchStatus: "idle", data: undefined }
    : { status: "success", data: [], dataUpdatedAt: Date.now(), fetchStatus: "idle" });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(UkProbleme, { drole: "unterkunft", akteur: "Uta" })));
};
const kind = createElement("div", { className: "empty" }, "leer");
const schalter = (p) => renderToStaticMarkup(createElement(K.LeereListeOderFehler, p, kind));

describe("I4 ① la clé, livrée AUS", () => {
  it("le nom de la clé", () => expect(K.LEERE_LISTE_SCHALTER).toBe(KLEF));
  it("AUS : carte vide, absente, « ein », « aus » → faux ; « an » → vrai", () => {
    for (const k of [null, {}, { [KLEF]: "ein" }, { [KLEF]: "aus" }]) { _readFromFuerBank(k); expect(K.leereListeAn()).toBe(false); }
    _readFromFuerBank({ [KLEF]: "an" }); expect(K.leereListeAn()).toBe(true);
  });
});

describe("I4 ② LeereListeOderFehler", () => {
  it("AUS : les enfants tels quels, même en panne (ui:fehlerzustand allumée ou non)", () => {
    for (const k of [{}, { "ui:fehlerzustand": "an" }]) { _readFromFuerBank(k); expect(schalter({ fehler: true })).toBe('<div class="empty">leer</div>'); }
  });
  it("AN sans panne : les enfants", () => {
    _readFromFuerBank({ [KLEF]: "an" }); expect(schalter({ fehler: false })).toBe('<div class="empty">leer</div>');
  });
  it("AN + panne : « Konnte nicht geladen werden » + « Erneut laden », jamais l'état vide", () => {
    _readFromFuerBank({ [KLEF]: "an" });
    const h = schalter({ fehler: true, onErneut: () => {} });
    expect(h).toContain(FEHLER); expect(h).toContain("Erneut laden"); expect(h).toContain('role="alert"');
    expect(h).not.toContain("leer</div>");
  });
});

describe("I4 ③ UkProbleme, lecture tombée", () => {
  it("AUS : le gel — l'indice ET « Kein offenes Problem. »", () => {
    _readFromFuerBank({});
    const h = mitStand("fehler");
    expect(h).toContain(ALT_HINWEIS); expect(h).toContain(LEER); expect(h).not.toContain("Erneut laden");
  });
  it("AN : la forme d'erreur avec « Erneut laden », sans état vide ni indice doublé", () => {
    _readFromFuerBank({ [KLEF]: "an" });
    const h = mitStand("fehler");
    expect(h).toContain(FEHLER); expect(h).toContain("Erneut laden");
    expect(h).not.toContain(LEER); expect(h).not.toContain(ALT_HINWEIS);
  });
});

describe("I4 ④ UkProbleme, lecture réussie et vide", () => {
  it("l'état vide, AUS comme AN", () => {
    for (const k of [{}, { [KLEF]: "an" }]) {
      _readFromFuerBank(k);
      const h = mitStand("ok");
      expect(h).toContain(LEER); expect(h).not.toContain(FEHLER); expect(h).not.toContain(ALT_HINWEIS);
    }
  });
});
