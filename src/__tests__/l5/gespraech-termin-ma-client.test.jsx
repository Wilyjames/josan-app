// ============================================================
//  M9 (30.11.2026) · C24 — le CLIENT du Gesprächstermin avec le MA (gespraechTermin.js, GespraechTerminDialog,
//  GespraechTerminMaZeile, MaAntragAktionen), sous antraege:gespraech_termin_ma_1130.
//   ① datetime-local lu en heure de BERLIN : 23:30 en hiver = 22:30Z, en été = 21:30Z — sous TZ=UTC comme sous
//      TZ=Europe/Berlin (le banc se lance deux fois) ; 00:30 hiver / 01:30 été = 23:30Z la veille ; le 25.10 ;
//      l'heure du saut de mars et un jour impossible = null ; une autre forme = null ;
//   ② la suite d'un Gespräch accordé : date saisie → la porte NEUVE (gespraech_termin_ma_anlegen) avec le bon
//      instant, pas de tâche ; sans date, boîte fermée ou refus de la porte → la tâche C43 de L5-v2, inchangée ;
//      clé AUS → la boîte ne s'ouvre pas, rien n'est appelé ;
//   ③ l'écran du MA : AUS = le rendu d'hier, octet pour octet ; EIN = la ligne « Gesprächstermin » sous la demande.
//  Données INVENTÉES. Rouge sur la base (helpers absents), vert sur la pointe.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const H = vi.hoisted(() => ({ schalter: {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => H.schalter[d] === "an" }));

const gt = await import("../../modules/abwesenheit/gespraechTermin.js");
const MaAntragAktionen = (await import("../../modules/abwesenheit/components/MaAntragAktionen.jsx")).default;
const dlg = await import("../../modules/abwesenheit/components/GespraechTerminDialog.jsx").catch(() => null);
const { berlinZeit } = await import("../../lib/dates.js");

const MA = "antraege:gespraech_termin_ma_1130";
const G = (extra = {}) => ({ id: "gmc-1", typ: "gespraech", name: "Testa Muster", maId: "m-1", status: "eingereicht", detail: "Thema privat erfunden", ...extra });
const ROLLEN = ["teamleiter", "chefin", "master"];
const rufe = [];
const client = (antwort = { data: "gs-gmc-1", error: null }) => ({
  auth: { getSession: async () => ({ data: { session: { user: { id: "00000000-0000-4000-8000-000000000001" } } } }) },
  rpc: async (fn, a) => { rufe.push([fn, a]); return typeof antwort === "function" ? antwort(fn, a) : antwort; },
});
const aufgaben = [];
const speichern = async (t) => { aufgaben.push(t); return { id: "todo-1" }; };

beforeEach(() => {
  H.schalter = {}; rufe.length = 0; aufgaben.length = 0;
  gt._bancGespraechMaFragenSetzen(null); gt._bancGespraechClientSetzen(null); gt.gespraechTermineVergessen && gt.gespraechTermineVergessen();
});

describe(`① datetime-local → instant, en heure de Berlin (TZ du poste : ${process.env.TZ || "non posé"})`, () => {
  it("23:30 : hiver 22:30Z, été 21:30Z ; 00:30 hiver et 01:30 été = 23:30Z la veille", () => {
    expect(gt.gespraechLokalNachIso("2026-12-15T23:30")).toBe("2026-12-15T22:30:00.000Z");
    expect(gt.gespraechLokalNachIso("2027-07-15T23:30")).toBe("2027-07-15T21:30:00.000Z");
    expect(gt.gespraechLokalNachIso("2026-12-15T00:30")).toBe("2026-12-14T23:30:00.000Z");
    expect(gt.gespraechLokalNachIso("2027-07-15T01:30")).toBe("2027-07-14T23:30:00.000Z");
    expect(gt.gespraechLokalNachIso("2026-12-31T23:30")).toBe("2026-12-31T22:30:00.000Z");   // pas le 1er janvier UTC
    expect(gt.gespraechLokalNachIso("2026-12-15T23:30:00")).toBe("2026-12-15T22:30:00.000Z"); // le champ peut rendre les secondes
  });
  it("le jour de bascule (25.10.2026) et le saut de mars : une heure qui n'existe pas = null", () => {
    expect(gt.gespraechLokalNachIso("2026-10-25T12:00")).toBe("2026-10-25T11:00:00.000Z");
    expect(gt.gespraechLokalNachIso("2026-10-24T23:30")).toBe("2026-10-24T21:30:00.000Z");   // encore l'heure d'été
    expect(gt.gespraechLokalNachIso("2026-10-25T23:30")).toBe("2026-10-25T22:30:00.000Z");   // déjà l'heure d'hiver
    expect(gt.gespraechLokalNachIso("2027-03-28T02:30")).toBe(null);
    expect(gt.gespraechLokalNachIso("2027-03-28T03:30")).toBe("2027-03-28T01:30:00.000Z");
  });
  it("illisible, impossible, ou un instant avec fuseau (pas un datetime-local) : null", () => {
    for (const x of ["", null, undefined, "kaputt", "2026-02-30T10:00", "2026-12-15", "2026-12-15T24:00", "2026-12-15T23:30Z", "2026-12-15T23:30+01:00"])
      expect(gt.gespraechLokalNachIso(x)).toBe(null);
  });
  it("la saisie de la boîte : fin le même jour (après le début, sinon rien), lieu ramené à une ligne", () => {
    expect(gt.gespraechMaEingabe({ lokal: "2026-12-15T23:00", bis: "23:30", ort: "  Büro \n Nord " }))
      .toEqual({ p_beginn: "2026-12-15T22:00:00.000Z", p_ende: "2026-12-15T22:30:00.000Z", p_ort: "Büro Nord" });
    expect(gt.gespraechMaEingabe({ lokal: "2027-07-15T10:00", bis: "09:00" })).toEqual({ p_beginn: "2027-07-15T08:00:00.000Z", p_ende: null, p_ort: null });
    expect(gt.gespraechMaEingabe({ lokal: "" })).toBe(null);
    expect(gt.gespraechMaEingabe(null)).toBe(null);
  });
});

describe("② la suite d'un Gespräch accordé, sous la clé", () => {
  it("EIN · date saisie à 23:30 (hiver) : la porte NEUVE reçoit 22:30Z, le Termin revient, aucune tâche", async () => {
    H.schalter[MA] = "an";
    const fragen = vi.fn(async () => ({ lokal: "2026-12-15T23:30", bis: "", ort: "Büro" }));
    const r = await gt.gespraechTerminMaVersuch(G(), { client: client(), fragen });
    expect(r).toEqual({ art: "termin", id: "gs-gmc-1", mit: "ma" });
    expect(rufe).toEqual([["gespraech_termin_ma_anlegen", { p_antrag_id: "gmc-1", p_beginn: "2026-12-15T22:30:00.000Z", p_ende: null, p_ort: "Büro" }]]);
    expect(JSON.stringify(rufe)).not.toContain("Thema");
    // par gespraechFolge (le chemin réel de la porte) : la même chose, et pas de tâche C43
    rufe.length = 0;
    gt._bancGespraechMaFragenSetzen(async () => ({ lokal: "2027-07-15T23:30" }));
    expect(await gt.gespraechFolge(G(), { client: client(), aufgabeSpeichern: speichern, drole: "teamleiter", rollen: ROLLEN }))
      .toEqual({ art: "termin", id: "gs-gmc-1", mit: "ma" });
    expect(rufe.map((x) => x[1].p_beginn)).toEqual(["2027-07-15T21:30:00.000Z"]);
    expect(aufgaben).toHaveLength(0);
  });

  it("EIN · sans date (boîte fermée ou vide) : rien n'est appelé, la tâche C43 de L5-v2", async () => {
    H.schalter[MA] = "an";
    for (const antwort of [null, { lokal: "" }, { lokal: "kaputt" }]) {
      gt._bancGespraechMaFragenSetzen(async () => antwort);
      const r = await gt.gespraechFolge(G({ id: "gmc-2" }), { client: client(), aufgabeSpeichern: speichern, drole: "teamleiter", rollen: ROLLEN });
      expect(r).toEqual({ art: "aufgabe", id: "todo-1" });
    }
    expect(rufe).toEqual([]);
    expect(aufgaben.map((t) => t.clientRequestId)).toEqual(["gespraech:gmc-2", "gespraech:gmc-2", "gespraech:gmc-2"]);
    expect(aufgaben[0]).toEqual(gt.gespraechAufgabe(G({ id: "gmc-2" }), "teamleiter", ROLLEN));   // la tâche d'hier, mot pour mot
  });

  it("EIN · la porte refuse (non genehmigt, non-décideur, AUS serveur…) : la tâche C43", async () => {
    H.schalter[MA] = "an";
    gt._bancGespraechMaFragenSetzen(async () => ({ lokal: "2026-12-15T10:00" }));
    const nein = client({ data: null, error: { message: "Keine Berechtigung", code: "42501" } });
    const r = await gt.gespraechFolge(G({ id: "gmc-3" }), { client: nein, aufgabeSpeichern: speichern, drole: "teamleiter", rollen: ROLLEN });
    expect(r).toEqual({ art: "aufgabe", id: "todo-1" });
    expect(rufe.map((x) => x[0])).toEqual(["gespraech_termin_ma_anlegen"]);
  });

  it("EIN · une demande sans maId (un Dispo, ou une ancienne) : la boîte ne s'ouvre pas", async () => {
    H.schalter[MA] = "an";
    const fragen = vi.fn(async () => ({ lokal: "2026-12-15T10:00" }));
    expect(await gt.gespraechTerminMaVersuch(G({ maId: "" }), { client: client(), fragen })).toBe(null);
    expect(await gt.gespraechTerminMaVersuch(G({ typ: "sonstige" }), { client: client(), fragen })).toBe(null);
    expect(fragen).not.toHaveBeenCalled();
  });

  it("AUS (défaut) : la boîte ne s'ouvre pas, la porte n'est pas appelée ; la suite d'hier, mot pour mot", async () => {
    const fragen = vi.fn(async () => ({ lokal: "2026-12-15T10:00" }));
    gt._bancGespraechMaFragenSetzen(fragen);
    expect(gt.gespraechTerminMaAn()).toBe(false);
    expect(await gt.gespraechTerminMaVersuch(G(), { client: client(), fragen })).toBe(null);
    const r = await gt.gespraechFolge(G({ id: "gmc-4" }), { client: client(), aufgabeSpeichern: speichern, drole: "teamleiter", rollen: ROLLEN });
    expect(r).toEqual({ art: "aufgabe", id: "todo-1" });
    expect(fragen).not.toHaveBeenCalled();
    expect(rufe).toEqual([]);
  });
});

describe("③ l'écran du MA (Anträge › MaAntragAktionen) et la boîte du décideur", () => {
  const zeige = (p) => renderToStaticMarkup(createElement(MaAntragAktionen, p));
  it("AUS : le rendu d'hier, octet pour octet (genehmigt sans motif = rien ; avec motif = le motif seul)", () => {
    expect(zeige({ antrag: G({ status: "genehmigt" }) })).toBe("");
    expect(zeige({ antrag: G({ status: "genehmigt", entscheidGrund: "Bis bald" }) })).not.toContain("gespraech-termin");
  });
  it("EIN : la place de la ligne existe sous un Gespräch genehmigt ; pas en vue empruntée, pas pour un autre type", () => {
    H.schalter[MA] = "an";
    expect(zeige({ antrag: G({ status: "genehmigt" }) })).toContain('data-anker="ma-antrag-aktionen"');
    expect(zeige({ antrag: G({ status: "genehmigt" }), nurLesen: true })).toBe("");
    expect(zeige({ antrag: G({ status: "eingereicht" }) })).not.toContain("gespraech-termin");   // MA-3 23.12 : seul le délai de la demande s'y lit
    expect(zeige({ antrag: { ...G({ status: "genehmigt" }), typ: "urlaub" } })).toBe("");
  });
  it("EIN : la ligne lit la porte de lecture et dit jour, heure (Berlin), fin, lieu, l'autre personne — jamais le Thema", async () => {
    H.schalter[MA] = "an";
    const zeilen = [{ id: "gs-gmc-1", antrag_id: "gmc-1", beginn: "2026-12-15T22:30:00+00:00", ende: "2026-12-15T23:15:00+00:00", ort: "Büro", abgesagt: false, eigene: false, mit_name: "Tom Leiter" }];
    const l = await gt.gespraechTermineLesen({ client: client({ data: zeilen, error: null }) });
    expect(rufe.map((x) => x[0])).toEqual(["gespraech_termine_lesen"]);
    expect(gt.gespraechTerminText(l[0], berlinZeit)).toBe("15.12.2026, 23:30 – 00:15 · Büro · mit Tom Leiter");
    expect(gt.gespraechTerminText(null, berlinZeit)).toBe("");
    gt.gespraechTermineVergessen();
    expect(await gt.gespraechTermineLesen({ client: client({ data: null, error: { code: "42501" } }) })).toEqual([]);
  });
  // N4 (13.12, audit app-A MOYEN) : le début n'est plus un datetime-local natif (gabarit du navigateur dans sa langue) —
  // DatumFeld + ZeitFeld de la maison, même valeur « JJJJ-MM-TTTHH:MM » ; la fin = ZeitFeld.
  it("la boîte : date + heure de la maison (plus de datetime-local natif), une fin, un lieu ≤ 60 ; le Thema n'y est pas", () => {
    expect(dlg).not.toBe(null);
    const h = renderToStaticMarkup(createElement(dlg.default, { name: "Testa Muster", onFertig: () => {} }));
    expect(h).not.toContain('type="datetime-local"');
    expect(h).toMatch(/class="datum-feld[^"]*"[^>]*>[<]input type="date" id="gespraech-termin-beginn"/);
    expect((h.match(/class="zeit-feld[^"]*"[^>]*><input type="time"/g) || []).length).toBe(2);
    expect(h).toContain('maxLength="60"');
    expect(h).toContain("Testa Muster");
    expect(h).not.toContain("Thema privat");
    expect(h).toContain('role="dialog"');
  });
  it("la question sans document (rendu serveur, banc) : null, jamais un « oui » deviné ; la règle de la ligne", async () => {
    const { gespraechTerminFragen } = await import("../../modules/abwesenheit/gespraechTerminFrage.js");
    expect(await gespraechTerminFragen(G())).toBe(null);
    expect(gt.gespraechTerminMaZeigen(G({ status: "genehmigt" }), false, true)).toBe(true);
    expect(gt.gespraechTerminMaZeigen(G({ status: "genehmigt" }), false, false)).toBe(false);
    expect(gt.gespraechTerminMaZeigen(G({ status: "genehmigt" }), true, true)).toBe(false);
    expect(gt.gespraechTerminMaZeigen(G({ status: "abgelehnt" }), false, true)).toBe(false);
  });
});
