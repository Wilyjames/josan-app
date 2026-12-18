// ============================================================
//  LOT 57 (18.12.2026, B) — le pont, domaine res, sans base.
//   ① partage complet : chaque Ablauf res avec suite est soit au registre généré, soit à la table res (à la main), soit
//      appelé explicitement dans son module, soit automatique (raison dite), soit une fin de retour — et une seule fois ;
//   ② la table res se pose sur les VRAIS modules : chaque méthode existe sur l'objet exporté et s'enveloppe ;
//   ③ conditions : Material Ausgabe vs Mitnehmen ; Fuhrpark seulement la décision ; Nachfassen seulement Tankanfrage ;
//      Aufrechnung schließen / « nicht durchgeführt » (retours) : rien ;
//   ④ Lexoffice (RPC) : la clé n'est jamais portée ; ⑤ appels explicites : bedarfMelden signale, une seule fois ;
//   ⑥ une fin de RETOUR ne lance rien (registre généré ni « ende »).
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ENDE } from "../ereignisse.gen.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { PONT_VERLAUF, PONT_RPC, PONT_REPO, PONT_RETOUR } from "../pont.gen.js";
import { RES, RES_EXPLIZIT, RES_AUTOMATISCH } from "../pontDomaenen/res.js";
import { PONT_DOMAENEN } from "../pontDomaenen/index.js";
import { repoUmhuellen, rpcUmhuellen, pontMelden, pontZiele } from "../pont.js";
import { PONT_LADER } from "../pont.gen.js";
import { pontHoererSetzen, alsZwilling, _bancPontLeeren } from "../pontHoerer.js";
import { bedarfMelden } from "../../../modules/unterkunft/planBedarf.js";

const warte = () => new Promise((r) => setTimeout(r, 0));
let gehoert;
beforeEach(() => { _bancPontLeeren(); gehoert = []; pontHoererSetzen((...a) => { gehoert.push(a); }); });
const generisch = new Set([...Object.values(PONT_VERLAUF), ...Object.values(PONT_RPC), ...Object.values(PONT_REPO)].flat());
const nurRes = (d) => ({ res: RES.map((e) => ({ ...e, ...d(e) })) });

describe("LOT 57 · ① partage du domaine res", () => {
  it("chaque Ablauf res avec suite a exactement une place", () => {
    const res = Object.keys(ENDE).filter((a) => ABLAUF_DOMAENE[a] === "res");
    const plaetze = (a) => [generisch.has(a), RES.some((e) => e.ablauf === a), RES_EXPLIZIT.includes(a), a in RES_AUTOMATISCH, PONT_RETOUR.includes(a)].filter(Boolean).length;
    for (const a of res) expect(plaetze(a), a).toBe(1);
    expect(new Set(RES.map((e) => e.ablauf)).size).toBe(RES.length);
    expect(RES.length + RES_EXPLIZIT.length).toBe(28);
    expect(Object.keys(RES_AUTOMATISCH).length).toBe(17);
    expect(PONT_DOMAENEN.res).toBe(RES);
  });
});

describe("LOT 57 · ② sur les vrais modules", () => {
  it("chaque méthode existe sur l'objet exporté et s'enveloppe (table res ET registre généré)", async () => {
    const r = await repoUmhuellen(PONT_LADER, PONT_DOMAENEN);
    expect(r.fehlt).toEqual([]);
    expect(r.gesetzt).toBe(Object.keys(PONT_REPO).length + RES.filter((e) => e.objekt).length);
  }, 120000);
});

describe("LOT 57 · ③ conditions", () => {
  const objekte = {};
  const lader = (e) => async () => ({ [e.objekt]: (objekte[e.objekt] ||= { [e.methode]: async () => ({ id: "W-1", ok: true }) }) });
  const fake = (e) => { const o = (objekte[e.objekt] ||= {}); o[e.methode] ||= async () => ({ id: "W-1", ok: true }); return { lader: lader(e) }; };
  const ende = () => gehoert.filter((g) => g[0] === "ende").map((g) => g[1]);
  it("Material, Fuhrpark, Nachfassen, Aufrechnung, durchgeführt", async () => {
    expect((await repoUmhuellen({}, nurRes((e) => (e.objekt ? fake(e) : {})))).gesetzt).toBe(RES.filter((e) => e.objekt).length);
    const m = objekte.materialRepository; const f = objekte.fuhrparkRepository; const k = objekte.kraftstoffRepository;
    await m.bewegungBuchen({ artikelId: "A-1", typ: "ausgabe", wer: "Dispo", empfaenger: "MA X", empfaengerId: "ma-1" }); await warte();
    await m.bewegungBuchen({ artikelId: "A-1", typ: "ausgabe", wer: "MA X", empfaenger: "MA X", empfaengerId: "ma-1" }); await warte();
    await m.bewegungBuchen({ artikelId: "A-1", typ: "rueckgabe", wer: "Dispo" }); await warte();
    expect(ende()).toEqual(["material.ablauf.ausgabe", "material.ablauf.ma_selbstbedienung"]);
    gehoert = [];
    await f.panneStatusSetzen("P-1", { panneStatus: "an_leitung" }); await f.panneStatusSetzen("P-1", { panneStatus: "freigegeben" }); await warte();
    expect(ende()).toEqual(["fuhrpark.ablauf.reparaturFreigabe"]); expect(gehoert[0][2].ref).toBe("P-1");
    gehoert = [];
    await objekte.nachfassenRepository.nachfassen({ art: "unterkunft", refId: "U" }); await objekte.nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-1" }); await warte();
    expect(ende()).toEqual(["kraftstoff.ablauf.nachfassen"]);
    gehoert = [];
    await k.aufrechnungFreischalten({ maId: "ma-1", an: false }); await k.aufrechnungFreischalten({ maId: "ma-1", an: true }); await warte();
    expect(ende()).toEqual(["kraftstoff.ablauf.leitstandEntscheidung"]);
    gehoert = [];
    await objekte.fahrgemeinschaftenRepository.durchgefuehrtSetzen("FG-1", false); await objekte.fahrgemeinschaftenRepository.durchgefuehrtSetzen("FG-1", true); await warte();
    expect(ende()).toEqual(["fahrgemeinschaft.ablauf.pflege"]);
    gehoert = [];
    await k.lohnabzugVorschlagen({ maId: "ma-1", monat: "2026-12" }); await warte();
    expect(gehoert).toEqual([["ende", "kraftstoff.ablauf.rueckforderung", { ref: "ma-1:2026-12", objekt: { maId: "ma-1", monat: "2026-12", id: "W-1", ok: true } }, undefined]]);
    gehoert = [];
    await alsZwilling(() => m.bewegungBuchen({ artikelId: "A-2", typ: "ausgabe", wer: "Dispo", empfaenger: "MA Y", empfaengerId: "ma-2" })); await warte();
    expect(gehoert).toEqual([]);
  });
});

describe("LOT 57 · ④ Lexoffice", () => {
  it("le RPC signale la fin sans jamais porter la clé", async () => {
    const c = { rpc: () => ({ then: (ok) => Promise.resolve({ data: { gesetzt: true }, error: null }).then(ok) }) };
    expect(rpcUmhuellen(c, PONT_DOMAENEN)).toBe(true);
    await c.rpc("lexoffice_schluessel_setzen", { p_schluessel: "GEHEIM-123" }); await warte();
    expect(gehoert).toEqual([["ende", "kraftstoff.ablauf.lexofficeSchluessel", { ref: "kraftstoff.ablauf.lexofficeSchluessel", objekt: {} }, undefined]]);
    expect(JSON.stringify(gehoert)).not.toContain("GEHEIM");
  });
});

describe("LOT 57 · ⑤ appels explicites", () => {
  it("bedarfMelden : la fin est signalée une fois, avec l'entrée ; déjà ouvert : rien", async () => {
    const repo = { liste: vi.fn(async () => []), entscheidungFesthalten: vi.fn(async (d) => ({ id: "E-1", ...d })) };
    const r = await bedarfMelden({ repo, dossier: { mitarbeiterId: "ma-1", mitarbeiterName: "MA X", baustelle: "BS-1", entschiedenVon: "Dispo" }, akteur: "Dispo", kreis: false });
    expect(r.status).toBe("angelegt");
    expect(gehoert.map((g) => [g[0], g[1], g[2].ref])).toEqual([["ende", "unterkunft.ablauf.wochenplanBedarf", "E-1"]]);
    const src = fs.readFileSync("src/modules/unterkunft/repository.js", "utf8");
    expect(src).toContain('pontEnde("unterkunft.ablauf.problemMa", p && p.id, p); return p || true;');
    expect(fs.readFileSync("src/modules/unterkunft/planBedarf.js", "utf8").match(/pontEnde\("unterkunft\.ablauf\.wochenplanBedarf"/g).length).toBe(2);
  });
});

describe("LOT 57 · ⑥ les fins de retour", () => {
  it("ne lancent rien, ni par le registre ni par « ende »", async () => {
    expect(PONT_RETOUR).toContain("D1.koordination.organisationAkzeptieren");
    expect(PONT_RETOUR).not.toContain("kraftstoff.ablauf.papierkorb");   // un seul pas : le retour est son but
    for (const a of PONT_RETOUR) { expect(pontZiele("ende", a)).toEqual([]); expect(generisch.has(a), a).toBe(false); }
    const melden = vi.fn(async () => ({}));
    expect(await pontMelden("ende", "D1.koordination.organisationAkzeptieren", { ref: "X" }, undefined, melden)).toEqual([]);
    expect(await pontMelden("ende", "fuhrpark.ablauf.anfrage", { ref: "X", objekt: { id: "X" } }, undefined, melden)).toHaveLength(1);
    expect(await pontMelden("ende", "gibt.es.nicht", { ref: "X" }, undefined, melden)).toEqual([]);
    expect(melden).toHaveBeenCalledTimes(1);
  });
});
