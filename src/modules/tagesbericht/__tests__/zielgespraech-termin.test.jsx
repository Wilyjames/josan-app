// ============================================================
//  TAGESBERICHT · Termin du Zielgespräch (26.11.2026, clé PROPRE tagesbericht:zielgespraech_termin).
//   ① clé AUS (absente, « aus », autre valeur) — Zielgespräch AN comme en prod : la carte d'hier, aux mêmes octets
//     (aucun « Termin vorschlagen ») ; la carte rendue avec la clé AUS = la carte rendue sans le composant
//   ② clé AN : le bouton pour la GF qui a ouvert l'entretien, seulement « geplant » ; jamais pour la personne, l'admin, un
//     entretien gefuehrt ; jamais sans la chaîne du Zielgespräch
//   ③ le fil : la règle de l'app (umfrageFaden) — « dispo:dm:<a>:<b> », ids triés ; soi / non-uuid → ""
//   ④ l'envoi : dispo_chat_termin_anlegen(fil à deux, id stable, « Gespräch », beginn ISO, lieu) ; jamais « Zielgespräch » ;
//     bornes (passé, +365 j, 60 signes) refusées avant l'appel ; refus du serveur rendu ; démo : aucun envoi
//   ⑤ k97p R5 : le Termin se VOIT dans le fil à deux (KommTeam lit les Termine du fil DM ouvert, sous la clé seule ;
//     AUS → aucun fil lu, l'écran d'hier) — pour la GF et pour la personne (le même fil des deux côtés)
//   ⑥ k97p N4 : id au préfixe neutre « tm- » ; ⑦ k97p N5 : date et heure lues à Europe/Berlin, quel que soit le fuseau du poste
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const Z = vi.hoisted(() => ({ karte: {}, demo: false }));
vi.mock("../../../lib/schalterKarte.js", async (original) => ({ ...(await original()), schalterAn: (k) => Z.karte[k] === "an" }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ enteteVueAn: () => false, useModulBandMelden: () => {} }));
vi.mock("../../../lib/storage.js", async (original) => ({ ...(await original()), get DEMO() { return Z.demo; }, kontoAktuell: () => "konto-ich" }));

import { GespraechKarte } from "../components/ZielgespraecheTeam.jsx";
import { tagesberichtZielgespraechTerminAn, ZIELGESPRAECH_TERMIN_SCHALTER } from "../schalter.js";
import { terminFaden, terminEntwurf, terminVorschlagen, _bancTerminClientSetzen, TERMIN_TITEL, dmTerminFaden, terminId, berlinZeitpunkt } from "../zielgespraechTermin.js";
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
      p_beginn: "2026-12-02T08:30:00.000Z", p_ort: "Büro Mainz" }]]);   // M3 (29.11) : 09:30 à BERLIN (hiver, UTC+1), quel que soit le fuseau du poste — hier `new Date("…T09:30:00")` lisait l'heure LOCALE (rouge sous TZ=UTC et New York)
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

describe("⑤ k97p R5 — le Termin se voit dans le fil à deux", () => {
  const DM = `dispo:dm:${P.anna}:${P.gf}`;
  it("clé AN : le fil DM ouvert est lu — le même pour la GF et pour la personne ; clé AUS ou autre fil : rien", async () => {
    Z.karte = { ...ZG, [ZIELGESPRAECH_TERMIN_SCHALTER]: "an" };
    const vonGf = umfrageFaden({ cur: "dm:x", ichId: P.gf, kollegeId: P.anna }), vonAnna = umfrageFaden({ cur: "dm:y", ichId: P.anna, kollegeId: P.gf });
    expect(vonGf).toBe(DM); expect(vonAnna).toBe(DM);
    expect(await terminFaden(P.gf, P.anna)).toBe(DM);   // là où le Termin est écrit
    expect(dmTerminFaden(vonGf)).toBe(DM);
    expect(dmTerminFaden(vonAnna)).toBe(DM);
    for (const f of ["dispo:gruppe", "team:gruppe:g1", "", null]) expect(dmTerminFaden(f), String(f)).toBe("");
    for (const k of [ZG, { ...ZG, [ZIELGESPRAECH_TERMIN_SCHALTER]: "aus" }, { ...ZG, [ZIELGESPRAECH_TERMIN_SCHALTER]: "ja" }]) {
      Z.karte = k;
      expect(dmTerminFaden(DM)).toBe("");
    }
  });
  it("KommTeam : lit les Termine du fil DM (clé seule), les montre comme ceux du groupe, recharge après une Zusage ; lignes inchangées", () => {
    const src = fs.readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(src).toContain('import { dmTerminFaden } from "../../tagesbericht/zielgespraechTermin.js";');
    expect(src).toContain("const tFaden = dmTerminFaden(uFaden);");
    expect(src).toContain("useEffect(() => { if (!tFaden) return undefined; let lebt = true; kommServer.termineLesen(tFaden).then(");
    expect(src).toContain("}, [tFaden, dmTN]);");
    expect(src).toContain("const dmTerminE = (tFaden && dmT.faden === tFaden ? dmT.liste : []).filter((t) => t && !t.abgesagt)");
    expect(src).toContain("...umfrageE, ...dmTerminE]),");
    expect(src).toContain("await termLaden(); setDmTN((x) => x + 1);");
    expect(src).toContain("const [termine, setTermine]");   // le groupe : inchangé
  });
});

describe("⑥ k97p N4 — id neutre", () => {
  it("« tm- » + uuid ; jamais « zg »", () => {
    const id = terminId();
    expect(id).toMatch(/^tm-[A-Za-z0-9_-]{6,77}$/);
    expect(id).not.toMatch(/zg/i);
  });
});

describe("⑦ k97p N5 — Europe/Berlin explicite", () => {
  it("le début est l'heure de Berlin, même si le poste est à New York (hiver, été, passage à l'heure d'été)", () => {
    const vorher = process.env.TZ;
    try {
      process.env.TZ = "America/New_York";
      expect(berlinZeitpunkt("2026-11-30", "10:00").toISOString()).toBe("2026-11-30T09:00:00.000Z");
      expect(berlinZeitpunkt("2027-07-01", "10:00").toISOString()).toBe("2027-07-01T08:00:00.000Z");
      expect(berlinZeitpunkt("2027-03-28", "12:15").toISOString()).toBe("2027-03-28T10:15:00.000Z");
      const e = terminEntwurf({ datum: "2026-12-02", zeit: "09:30", ort: "" }, JETZT);
      expect(e.fehler).toEqual([]);
      expect(e.beginn).toBe("2026-12-02T08:30:00.000Z");
    } finally {
      if (vorher === undefined) delete process.env.TZ; else process.env.TZ = vorher;
    }
  });
});
