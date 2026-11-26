// ============================================================
//  TAGESBERICHT · Termin du Zielgespräch (26.11.2026, clé PROPRE tagesbericht:zielgespraech_termin).
//   ① clé AUS (absente, « aus », autre valeur) — Zielgespräch AN comme en prod : la carte d'hier, aux mêmes octets
//     (aucun « Termin vorschlagen ») ; la carte rendue avec la clé AUS = la carte rendue sans le composant
//   ② clé AN : le bouton pour la GF qui a ouvert l'entretien, seulement « geplant » ; jamais pour la personne, l'admin, un
//     entretien gefuehrt ; jamais sans la chaîne du Zielgespräch
//   ③ le fil : la règle de l'app (umfrageFaden) — « dispo:dm:<a>:<b> », ids triés ; soi / non-uuid → ""
//   ④ l'envoi : dispo_chat_termin_anlegen(fil à deux, id stable, « Gespräch », beginn ISO, lieu) ; jamais « Zielgespräch » ;
//     bornes (passé, +365 j, 60 signes) refusées avant l'appel ; refus du serveur rendu ; démo : aucun envoi
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const Z = vi.hoisted(() => ({ karte: {}, demo: false }));
vi.mock("../../../lib/schalterKarte.js", async (original) => ({ ...(await original()), schalterAn: (k) => Z.karte[k] === "an" }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ enteteVueAn: () => false, useModulBandMelden: () => {} }));
vi.mock("../../../lib/storage.js", async (original) => ({ ...(await original()), get DEMO() { return Z.demo; }, kontoAktuell: () => "konto-ich" }));

import { GespraechKarte } from "../components/ZielgespraecheTeam.jsx";
import { tagesberichtZielgespraechTerminAn, ZIELGESPRAECH_TERMIN_SCHALTER } from "../schalter.js";
import { terminFaden, terminEntwurf, terminVorschlagen, _bancTerminClientSetzen, TERMIN_TITEL } from "../zielgespraechTermin.js";
import { umfrageFaden } from "../../dispoteam/kommServer.js";

const HEUTE = "2026-11-24";
const ZG = { "tagesbericht:modul": "an", "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an" };
const P = { gf: "00000000-0000-4000-8000-0000112600f1", anna: "00000000-0000-4000-8000-0000112600a1" };
const gespraech = (x = {}) => ({ id: "00000000-0000-4000-8000-0000112600d1", profil_id: P.anna, datum: "2026-12-02", termin_ref: null,
  status: "geplant", version: 3, vorbereitet: false, freigegeben_am: null, vorbereitung: { markiert: [], punkte: null }, protokoll: null,
  gefuehrt_am: null, frist_bis: null, nicht_bestaetigt: false, bestaetigt_am: null, stellungnahme: null, stellungnahme_am: null,
  eigen_gf: true, eigen_person: false, ziele: [], ...x });
const karte = (g) => renderToStaticMarkup(createElement(GespraechKarte, { g, heute: HEUTE, ziele: [], titel: new Map(), schreiben: async () => ({}) }));
const JETZT = new Date("2026-11-24T10:00:00+01:00");

let aufrufe;
beforeEach(() => {
  Z.karte = { ...ZG }; Z.demo = false; aufrufe = [];
  _bancTerminClientSetzen({
    auth: { getSession: async () => ({ data: { session: { user: { id: P.gf } } } }) },
    rpc: async (name, args) => { aufrufe.push([name, args]); return { data: args.p_id, error: null }; },
  });
});

describe("① clé AUS : la carte d'hier", () => {
  it("absente / « aus » / autre valeur : aucun Termin, mêmes octets dans les trois cas", () => {
    const basis = karte(gespraech());
    expect(basis).not.toMatch(/Termin/);
    for (const v of ["aus", "ja", true]) {
      Z.karte = { ...ZG, [ZIELGESPRAECH_TERMIN_SCHALTER]: v };
      expect(tagesberichtZielgespraechTerminAn()).toBe(false);
      expect(karte(gespraech())).toBe(basis);
    }
  });
});

describe("② clé AN", () => {
  it("la GF qui a ouvert, entretien geplant : « Termin vorschlagen » ; sinon rien", () => {
    const aus = karte(gespraech());
    Z.karte = { ...ZG, [ZIELGESPRAECH_TERMIN_SCHALTER]: "an" };
    expect(tagesberichtZielgespraechTerminAn()).toBe(true);
    const an = karte(gespraech());
    expect(an).toMatch(/Termin vorschlagen/);
    expect(an.replace(/<div class="tb-zg-aktionen"><button type="button" class="tb-knopf" aria-expanded="false"[^>]*>Termin vorschlagen<\/button><\/div>/, "")).toBe(aus);
    expect(karte(gespraech({ eigen_gf: false, eigen_person: true }))).not.toMatch(/Termin vorschlagen/);
    expect(karte(gespraech({ eigen_gf: false, eigen_person: false }))).not.toMatch(/Termin vorschlagen/);
    expect(karte(gespraech({ status: "gefuehrt", protokoll: null, gefuehrt_am: "2026-11-20", frist_bis: "2026-12-04" }))).not.toMatch(/Termin vorschlagen/);
  });
  it("sans la chaîne du Zielgespräch (module, Ziele ou Zielgespräch absent) : éteint", () => {
    for (const k of Object.keys(ZG)) {
      Z.karte = { ...ZG, [k]: "aus", [ZIELGESPRAECH_TERMIN_SCHALTER]: "an" };
      expect(tagesberichtZielgespraechTerminAn(), k).toBe(false);
    }
  });
});

describe("③ le fil à deux : la règle de l'app", () => {
  it("dispo:dm:<a>:<b>, ids triés, la même chaîne que umfrageFaden ; soi / non-uuid → vide", async () => {
    const f = await terminFaden(P.gf, P.anna);
    expect(f).toBe(`dispo:dm:${P.anna}:${P.gf}`);
    expect(f).toBe(umfrageFaden({ cur: "dm:x", ichId: P.gf, kollegeId: P.anna }));
    expect(await terminFaden(P.anna, P.gf)).toBe(f);
    expect(await terminFaden(P.gf, P.gf)).toBe("");
    expect(await terminFaden(P.gf, "anna")).toBe("");
    expect(await terminFaden(null, P.anna)).toBe("");
  });
});

describe("④ l'envoi", () => {
  it("dispo_chat_termin_anlegen : fil à deux, id stable, titre neutre « Gespräch », début ISO, lieu", async () => {
    const r = await terminVorschlagen({ personId: P.anna, datum: "2026-12-02", zeit: "09:30", ort: "  Büro   Mainz ", id: "zg-test-1" }, JETZT);
    expect(r).toEqual({ ok: true, id: "zg-test-1" });
    expect(aufrufe).toEqual([["dispo_chat_termin_anlegen", { p_faden: `dispo:dm:${P.anna}:${P.gf}`, p_id: "zg-test-1", p_titel: "Gespräch",
      p_beginn: new Date("2026-12-02T09:30:00").toISOString(), p_ort: "Büro Mainz" }]]);
    expect(TERMIN_TITEL).toBe("Gespräch");
    expect(JSON.stringify(aufrufe)).not.toMatch(/Zielgespr/);
  });
  it("bornes refusées avant tout appel ; lieu vide = null", async () => {
    expect(terminEntwurf({ datum: "2026-11-23", zeit: "09:00" }, JETZT).fehler).toEqual(["Der Termin liegt in der Vergangenheit"]);
    expect(terminEntwurf({ datum: "2028-01-01", zeit: "09:00" }, JETZT).fehler).toEqual(["Höchstens ein Jahr im Voraus"]);
    expect(terminEntwurf({ datum: "2026-12-02", zeit: "9" }, JETZT).fehler).toEqual(["Uhrzeit wählen"]);
    expect(terminEntwurf({ datum: "", zeit: "09:00" }, JETZT).fehler).toEqual(["Datum wählen"]);
    expect(terminEntwurf({ datum: "2026-12-02", zeit: "09:00", ort: "x".repeat(61) }, JETZT).fehler).toEqual(["Ort: höchstens 60 Zeichen"]);
    expect(terminEntwurf({ datum: "2026-12-02", zeit: "09:00", ort: "  " }, JETZT).ort).toBe(null);
    expect((await terminVorschlagen({ personId: P.anna, datum: "2026-11-23", zeit: "09:00" }, JETZT)).fehler).toMatch(/Vergangenheit/);
    expect(aufrufe).toEqual([]);
  });
  it("refus du serveur rendu tel quel ; sans fil commun : rien envoyé", async () => {
    _bancTerminClientSetzen({ auth: { getSession: async () => ({ data: { session: { user: { id: P.gf } } } }) },
      rpc: async () => ({ data: null, error: { message: "Keine Berechtigung" } }) });
    expect(await terminVorschlagen({ personId: P.anna, datum: "2026-12-02", zeit: "09:00" }, JETZT)).toEqual({ fehler: "Keine Berechtigung" });
    _bancTerminClientSetzen({ auth: { getSession: async () => ({ data: { session: { user: { id: P.anna } } } }) }, rpc: async (n, a) => { aufrufe.push([n, a]); return { data: null, error: null }; } });
    expect(await terminVorschlagen({ personId: P.anna, datum: "2026-12-02", zeit: "09:00" }, JETZT)).toEqual({ fehler: "Kein gemeinsamer Chat-Faden" });
    expect(aufrufe).toEqual([]);
  });
  it("démo : aucun envoi", async () => {
    _bancTerminClientSetzen(null);
    Z.demo = true;
    const r = await terminVorschlagen({ personId: P.anna, datum: "2026-12-02", zeit: "09:00" }, JETZT);
    expect(r.fehler).toMatch(/Demo/);
  });
});
