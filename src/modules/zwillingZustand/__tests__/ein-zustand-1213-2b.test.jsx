// ============================================================
//  Z1 · ÉTAPE 2b (13.12.2026) — le pont des assistants et des événements, côté client. Monde inventé.
//   ① AUS : le constructeur ne tourne pas, aucun appel ne part (crochets et fonctions)
//   ② AN : la forme attendue par le serveur ; identifiants hachés (ni clé de LN, ni nom de chantier dans l'id) ;
//      un passage identique ne repart pas ; un refus se retente ; un événement ne part qu'une fois
//   ③ les constats : LN-Prüfscore, LN abgelehnt, Postfach-Radar (non mesuré → rien)
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});

import { ZUSTAND_SCHALTER } from "../zustand.js";
import { kurzHash, assistentAbgleichen, ereignisEinmal, useAssistentMelden, useEreignisseMelden, lnPruefscoreKonstate, lnAbgelehntEreignisse,
  postfachRadarKonstate, _bruckeZuruecksetzen } from "../assistenten.js";

const SCORES = [{ e: { key: "ln-geheim-1", title: "Baustelle Nord" }, s: { unterschiede: [{ feld: "stunden" }, { feld: "anr" }], stufe: "kritisch" } },
  { e: { key: "ln-2", title: "Baustelle Süd" }, s: { unterschiede: [], stufe: "sauber" } }];
const DECK = { gemessen: true, erwartungen: [
  { sid: "s1", baustelleKey: "bs-nord", baustelle: "Baustelle Nord", datum: "2026-12-10", bestaetigt: true, stand: "ln_fehlt" },
  { sid: "s2", baustelleKey: "bs-nord", baustelle: "Baustelle Nord", datum: "2026-12-08", bestaetigt: true, stand: "ln_fehlt" },
  { sid: "s3", baustelleKey: "bs-nord", baustelle: "Baustelle Nord", datum: "2026-12-07", bestaetigt: true, stand: "gedeckt" },
  { sid: "s4", baustelleKey: "bs-sued", baustelle: "Baustelle Süd", datum: "2026-12-07", bestaetigt: false, stand: "ln_fehlt" },
  { sid: "s5", baustelleKey: "bs-west", baustelle: "Baustelle West", datum: "2026-12-07", bestaetigt: true, stand: "ausnahme" }] };

beforeEach(() => { KARTE.an.clear(); _bruckeZuruecksetzen(); });

describe("① AUS", () => {
  it("aucun appel, le constructeur ne tourne pas", async () => {
    const rpc = vi.fn(async () => ({ neu: 1 }));
    expect(await assistentAbgleichen("ln_pruefscore", lnPruefscoreKonstate(SCORES), { rpc })).toBeNull();
    expect(await ereignisEinmal({ art: "ln_abgelehnt", objektArt: "ln", objektRef: "abc", titel: "x" }, { rpc })).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
    const bauen = vi.fn(() => []);
    const Probe = () => { useAssistentMelden("ln_pruefscore", bauen, SCORES); useEreignisseMelden(bauen, []); return h("i"); };
    r(h(Probe));
    expect(bauen).not.toHaveBeenCalled();
  });
});

describe("② AN", () => {
  it("forme serveur, ids hachés, empreinte, refus retenté", async () => {
    KARTE.an.add(ZUSTAND_SCHALTER);
    let antwort = { neu: 1 };
    const rpc = vi.fn(async () => antwort);
    const k = lnPruefscoreKonstate(SCORES);
    expect(await assistentAbgleichen("ln_pruefscore", k, { rpc })).toEqual({ neu: 1 });
    const [name, args] = rpc.mock.calls[0];
    expect(name).toBe("zwilling_fakten_melden");
    expect(args.p_herkunft).toEqual(["ln_pruefscore"]);
    expect(args.p_fakten).toHaveLength(1);
    const f = args.p_fakten[0];
    expect(f.id).toMatch(/^[a-z0-9_:.#|-]{3,200}$/);
    expect(f.id).not.toContain("geheim");
    expect(f).toMatchObject({ herkunft: "ln_pruefscore", objekt_art: "ln", schwere: "orange", inhaber: ["lnb", "qm"], titel: "LN prüfen · Baustelle Nord · 2 Abweichungen" });
    expect(await assistentAbgleichen("ln_pruefscore", k, { rpc })).toBeNull();   // identique : ne repart pas
    expect(rpc).toHaveBeenCalledTimes(1);
    antwort = Promise.reject(Object.assign(new Error("x"), { code: "55000" }));
    antwort.catch(() => {});
    expect(await assistentAbgleichen("ln_pruefscore", [], { rpc })).toMatchObject({ fehler: true, code: "55000" });
    antwort = { neu: 0 };
    expect(await assistentAbgleichen("ln_pruefscore", [], { rpc })).toEqual({ neu: 0 });   // le refus se retente
    expect(rpc).toHaveBeenCalledTimes(3);
  });
  it("un événement part une fois", async () => {
    KARTE.an.add(ZUSTAND_SCHALTER);
    const rpc = vi.fn(async () => ({ id: "x" }));
    const [e] = lnAbgelehntEreignisse([{ key: "ln-geheim-1", title: "Baustelle Nord", lnStatus: "abgelehnt" }, { key: "ln-3", lnStatus: "eingereicht" }]);
    expect(e).toEqual({ art: "ln_abgelehnt", objektArt: "ln", objektRef: kurzHash("ln-geheim-1"), titel: "LN abgelehnt · Baustelle Nord" });
    await ereignisEinmal(e, { rpc });
    await ereignisEinmal(e, { rpc });
    expect(rpc.mock.calls.filter((c) => c[0] === "zwilling_ereignis_melden")).toHaveLength(1);
    expect(rpc.mock.calls[0][1]).toMatchObject({ p_art: "ln_abgelehnt", p_objekt_art: "ln", p_objekt_ref: kurzHash("ln-geheim-1") });
    expect(kurzHash("ln-geheim-1")).toMatch(/^[0-9a-f]{16}$/);
  });
});

describe("③ Postfach-Radar", () => {
  it("une ligne par chantier : confirmées et non couvertes seulement ; non mesuré → rien", () => {
    expect(postfachRadarKonstate({ gemessen: false, erwartungen: null })).toBeNull();
    expect(postfachRadarKonstate(null)).toBeNull();
    const k = postfachRadarKonstate(DECK);
    expect(k).toHaveLength(1);
    expect(k[0]).toMatchObject({ objekt_art: "baustelle", objekt_ref: kurzHash("bs-nord"), titel: "LN fehlt · Baustelle Nord · 2 Schichten", frist: "2026-12-08", inhaber: ["lnb"] });
    expect(k[0].id).not.toContain("nord");
  });
});
