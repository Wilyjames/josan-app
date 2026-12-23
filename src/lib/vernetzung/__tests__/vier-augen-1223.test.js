// ============================================================
//  VIER AUGEN (23.12.2026, COORD4) — une validation du Zwilling ne compte comme seconde paire d'yeux que si une PERSONNE l'a décidée,
//  et seulement dans SA session (`entschieden_ich`, le serveur le dit d'après entschieden_von).
//   ① délai passé, personne n'a dit Ja : refusé avec une phrase, rien d'écrit ; ② Ja dit, un autre poste passe : il n'y touche pas, l'ordre attend ;
//   ③ la même personne, un autre onglet : exécuté à son nom ; ④ serveur sans la personne (migration absente) : refusé ;
//   ⑤ ses propres heures : le Ja est refusé AVANT le serveur, l'ordre reste pour quelqu'un d'autre ; ⑥ session sans nom : le Ja ne part pas ;
//   ⑦ un geste ordinaire fini par un autre poste porte le nom de celui qui a dit Ja ; ⑧ la porte des heures refuse « Zwilling » d'elle-même ;
//   ⑨ chaque geste qui valide le travail d'un autre porte la marque.
//  Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ rufe: [], zeilen: [] }));
vi.mock("../leser.js", async (orig) => ({ ...(await orig()), ausfuehrerAn: () => true }));
vi.mock("../../../modules/lohn/buero.js", async (orig) => { const o = await orig(); return { ...o, bueroRepository: { liste: async () => R.zeilen,
  pruefen: async (id, akteur) => { const e = R.zeilen.find((x) => x.id === id), f = o.vierAugenFehler(e, akteur); if (f) throw new Error(f); R.rufe.push([id, akteur]); } } }; });
import { _bancGestenLeeren, gesteRegistrieren, gesteVon } from "../gesten.js";
import { LOHN_REPRISE } from "../wirkung/paieReprise.js";
import { PLAN_REPRISE } from "../wirkung/planReprise.js";
import { KOMM_REPRISE } from "../wirkung/kommReprise.js";
import { OBJEKT_TUER } from "../wirkung/objektTuer.js";
import { auftragAusfuehren, faelligeAusfuehren, jaSagen, PERSON_TEXT } from "../ausfuehren.js";
import { akteurLeserSetzen } from "../../akteurKarte.js";
import { vierAugenFehler } from "../../../modules/lohn/buero.js";
import { wer } from "../wer.js";
import { koordinationRepository } from "../../../modules/koordination/repository.js";
const ID = "lo.DL.lohn.bueroStundenPruefen.bueroPruefen", ANNA = "Anna Beispiel", BERND = "Bernd Probe";
let sitzung, server;
const A = (mehr = {}) => ({ id: "a", geste: ID, status: "faellig", stufe: 3, entwurf: { id: "z1", rolle: "lohn" }, ...mehr });
const porten = { ja: async () => { server.push(["ja"]); return A({ entschieden_ich: true, entschieden_name: sitzung && sitzung.name }); }, jaVersion: async () => ({ fehler: true, code: "PGRST202" }),
  erledigt: async (x) => { server.push(["erledigt", x.p_ok, x.p_ergebnis]); return { status: x.p_ok ? "ausgefuehrt" : "fehler" }; } };
beforeEach(() => { R.rufe = []; R.zeilen = [{ id: "z1", akteur: BERND }]; server = []; sitzung = { name: ANNA, drole: "lohn" }; akteurLeserSetzen(() => sitzung); _bancGestenLeeren(); gesteRegistrieren({ id: ID, ...LOHN_REPRISE[ID] }); });
afterEach(() => akteurLeserSetzen(null));

describe("Vier Augen", () => {
  it("① personne n'a dit Ja : refusé, dit, rien d'écrit", async () => {
    for (const a of [A({ stufe: 4 }), A()]) { server = []; expect(await auftragAusfuehren(a, {}, porten)).toMatchObject({ lief: false, grund: "ohne_person", text: PERSON_TEXT.ohne }); expect(R.rufe).toEqual([]); expect(server).toEqual([["erledigt", false, { fehler: "ohne_person", text: PERSON_TEXT.ohne }]]); }
  });
  it("② un autre poste n'y touche pas ; ce n'est pas une erreur", async () => {
    const a = A({ entschieden_ich: false, entschieden_name: BERND });
    expect(await auftragAusfuehren(a, {}, porten)).toMatchObject({ lief: false, grund: "andere_person" }); expect([R.rufe, server]).toEqual([[], []]);
    expect(await faelligeAusfuehren({}, { ...porten, lesen: async () => [a] })).toMatchObject({ gelesen: 1, ausgefuehrt: 0, fehler: 0 });
  });
  it("③ la même personne, plus tard, dans un autre onglet", async () => { expect(await auftragAusfuehren(A({ entschieden_ich: true, entschieden_name: ANNA }), {}, porten)).toMatchObject({ lief: true }); expect(R.rufe).toEqual([["z1", ANNA]]); });
  it("④ Ja tout de suite, même sans la migration : la session suffit", async () => { expect(await jaSagen(A({ status: "wartet_ja" }), {}, { ...porten, ja: async () => A() })).toMatchObject({ lief: true }); expect(R.rufe).toEqual([["z1", ANNA]]); });
  it("⑤ ses propres heures : refusé avant le serveur", async () => {
    R.zeilen = [{ id: "z1", akteur: ANNA }]; const r = await jaSagen(A({ status: "wartet_ja" }), {}, porten);
    expect(r).toMatchObject({ lief: false }); expect(r.text).toMatch(/Vier-Augen-Prinzip/); expect([R.rufe, server]).toEqual([[], []]);
  });
  it("⑤b une Aufgabe qu'on a soi-même gemeldet : refusée avant le serveur, avec la phrase de la porte ; celle d'un autre passe", async () => {
    const G = "km.todo.aufgabePruefen.aufgabePruefen", t = (von) => ({ id: "t1", titel: "Probe", status: "erledigt", zugewiesenVon: "chefin", besitzerRolle: "lnb", statusVerlauf: [{ nach: "erledigt", wer: von }] });
    sitzung = { name: ANNA, drole: "chefin" }; gesteRegistrieren({ id: G, text: "Aufgabe prüfen", ...KOMM_REPRISE[G] }); const lesen = vi.spyOn(koordinationRepository, "uebersicht"), tun = vi.spyOn(koordinationRepository, "todoStatus").mockResolvedValue({});
    const ja = (von) => { lesen.mockResolvedValue({ todos: [t(von)] }); return jaSagen(A({ geste: G, status: "wartet_ja", entwurf: { id: "t1" } }), {}, { ...porten, ja: async () => { server.push(["ja"]); return A({ geste: G, entwurf: { id: "t1" }, entschieden_ich: true }); } }); };
    const r = await ja(ANNA); expect(r).toMatchObject({ lief: false, grund: "vier_augen", text: "Wer eine Aufgabe gemeldet hat, prüft sie nicht selbst" }); expect(server).toEqual([]); expect(tun).not.toHaveBeenCalled();
    expect(await ja(BERND)).toMatchObject({ lief: true }); expect(tun).toHaveBeenCalledWith({ id: "t1", status: "geprueft", wer: ANNA });
    lesen.mockRejectedValue(new Error("Netz")); expect(await jaSagen(A({ geste: G, status: "wartet_ja", entwurf: { id: "t1" } }), {}, porten)).toMatchObject({ lief: false, grund: "nicht_gelesen" });   // pas lu : pas de Ja
    vi.restoreAllMocks();
  });
  it("⑥ session sans nom : le Ja ne part pas", async () => { sitzung = { name: "", drole: "lohn" }; expect(await jaSagen(A({ status: "wartet_ja" }), {}, porten)).toMatchObject({ lief: false, grund: "ohne_person", text: PERSON_TEXT.ohne }); expect(server).toEqual([]); });
  it("⑦ un geste ordinaire fini ailleurs porte le nom de celui qui a dit Ja", async () => {
    const x = []; gesteRegistrieren({ id: "probe", text: "Probe", entwurf: () => ({}), ausfuehren: async (e, ctx) => { x.push(wer(ctx)); return {}; } });
    await auftragAusfuehren(A({ geste: "probe", entschieden_ich: false, entschieden_name: BERND }), {}, porten); await auftragAusfuehren(A({ geste: "probe", stufe: 4, entschieden_name: null }), {}, porten); expect(x).toEqual([BERND, "Zwilling"]);
  });
  it("⑧ la porte des heures ne prend jamais « Zwilling » pour une personne", () => { expect(vierAugenFehler({ akteur: BERND }, "Zwilling")).toMatch(/Person/); expect(vierAugenFehler({ akteur: BERND }, ANNA)).toBeNull(); expect(vierAugenFehler({ akteur: BERND }, "Lohnbüro")).toBeNull(); });
  it("⑨ chaque geste qui valide le travail d'un autre porte la marque", () => {
    const G = { ...LOHN_REPRISE, ...PLAN_REPRISE, ...KOMM_REPRISE, ...OBJEKT_TUER }; expect(gesteVon(ID).vierAugen).toBe(true);
    expect(Object.keys(G).filter((k) => G[k].vierAugen).sort()).toEqual(["km.todo.aufgabePruefen.aufgabePruefen", ID.replace("bueroPruefen", "bueroMonatPruefen"), ID, "pj.projektierung.pruefung.dossierSpeichern", "pl.koordination.aufgabeZuweisenUndPruefen.aufgabePruefen"]);
  });
});
