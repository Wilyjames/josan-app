// PLANSPIEL-FASSUNG · VORLIEBEN (L12) — la page lit, garde et retire une préférence. Données INVENTÉES ; le serveur est une fausse liste en mémoire.
import { describe, it, expect, vi } from "vitest";
import { handFensterMelden } from "../../../planspiel1215/host/plan1222/hand/fenster.js";
import { ECRANS_V2_SCHALTER } from "../../../planspiel1215/host/PraeferenzenTeil1221.jsx";
import { frageLesen } from "../vertrag.js";
import { vorliebenBeantworten, KEIN_RECHT, KEIN_SCHREIBEN, GEMERKT, ENTFERNT, SCHON_WEG } from "../tun.js";
import { vorliebenAn } from "../schalter.js";

const M = (mehr = {}) => ({ kanal: "josan-planspiel", v: 1, art: "vorlieben", ruf: "v1", tun: "lesen", ...mehr }), F = (mehr) => frageLesen(M(mehr));
const sd = { mitarbeiter: [{ id: "m1", name: "Anna Probe" }, { id: "m2", name: "Doppel Probe" }, { id: "m3", name: "doppel  Probe" }] }, FZ = [{ id: "f1", kennzeichen: "XX-AB 1" }, { id: "f2", kennzeichen: "XX-AB 2" }];
const server = (l = []) => { const S = { l: [...l], vu: [], lesen: vi.fn(async () => S.l), rpc: vi.fn(async (n, a) => { S.vu.push([n, a]); if (n === "v2_praeferenz_setzen") S.l.push({ id: 50 + S.l.length, art: a.p_art, ressource_id: a.p_ressource_id, engagement_id: null, baustelle: a.p_baustelle }); else S.l = S.l.filter((x) => x.id !== a.p_id); return { data: {} }; }) }; return S; };
const los = (S, mehr, tor = {}) => vorliebenBeantworten(F(mehr), { sd, sieht: () => true, darf: () => true, porten: async () => S, fahrzeuge: async () => FZ, ...tor });

describe("les clés et le message", () => {
  it("les deux clés existantes ensemble allument l'oreille, une seule non", () => {
    const an = (...k) => (x) => k.includes(x), A = "concept:v2_praeferenzen_1220"; expect(ECRANS_V2_SCHALTER).toBe("fix:planspiel_l14_ecrans_v2_1221");
    expect([vorliebenAn(an(A)), vorliebenAn(an(ECRANS_V2_SCHALTER)), vorliebenAn(an(A, ECRANS_V2_SCHALTER)), vorliebenAn(() => { throw new Error("x"); })]).toEqual([false, false, true, false]);
    expect(handFensterMelden({ weeks: [] }, an(A))).toBe(null); const e = handFensterMelden({ weeks: [], stammdaten: sd }, an(A, ECRANS_V2_SCHALTER), () => "einsatzleiter"); expect(handFensterMelden({ weeks: [] }, an(A, ECRANS_V2_SCHALTER), () => null)).toBe(null); expect([].concat(e.props.children)[0].props.sd).toBe(sd); handFensterMelden(null, () => false);
  });
  it("seul un message lisible passe ; Material et Projekt jamais", () => {
    expect(frageLesen(null)).toBe(null); for (const x of [{ art: "fahrt" }, { v: 2 }, { ruf: "" }, { tun: "alles" }, { tun: "merken" }, { tun: "entfernen" }, { tun: "merken", sorte: "projekt", name: "x" }, { tun: "merken", sorte: "material", name: "x" }]) expect(F(x)).toBe(null);
    expect(F({ tun: "entfernen", id: 7 }).id).toBe("7"); expect(F({ tun: "merken", sorte: "buero", name: " Anna  Probe " })).toMatchObject({ name: "Anna Probe", baustelle: null });
  });
});

describe("lire", () => {
  it("les noms à la place des identifiants, ce qui n'agit pas est compté", async () => {
    const a = await los(server([{ id: 1, art: "fahrzeug", ressource_id: "f2", baustelle: "Süd" }, { id: 2, art: "buero", ressource_id: "weg" }, { id: 3, art: "material", ressource_id: "a" }, { id: 4, art: "projekt", ressource_id: "p" }, { id: 5, art: "buero", ressource_id: "m1", engagement_id: "e" }]));
    expect(a).toMatchObject({ stand: "ok", ruf: "v1", schreiben: true, ohneWirkung: 2 }); expect(a.liste).toEqual([{ id: 1, art: "fahrzeug", name: "XX-AB 2", baustelle: "Süd", einsatz: false }, { id: 2, art: "buero", name: "", baustelle: null, einsatz: false }, { id: 5, art: "buero", name: "Anna Probe", baustelle: null, einsatz: true }]);
  });
  it("sans le droit rien n'est lu ; une source tombée est nommée, jamais une liste vide", async () => {
    const S = server(); expect(await los(S, {}, { sieht: () => false })).toMatchObject({ stand: "abgelehnt", satz: KEIN_RECHT }); expect(S.lesen).not.toHaveBeenCalled();
    for (const [tor, wort] of [[{ sd: null }, "Mitarbeiter"], [{ fahrzeuge: async () => null }, "Fuhrpark"], [{ porten: async () => ({ ...S, lesen: async () => null }) }, "nicht gelesen"], [{ porten: async () => { throw new Error("x"); } }, "ließen sich nicht"]]) { const a = await los(S, {}, tor); expect(a.stand).toBe("ungelesen"); expect(a.satz).toContain(wort); expect(a.liste).toBeUndefined(); }
  });
});

describe("écrire, seulement sur demande", () => {
  it("lire n'écrit jamais ; garder écrit une fois la bonne ressource ; retirer la retire", async () => {
    const S = server(); await los(S); expect(S.rpc).not.toHaveBeenCalled();
    const a = await los(S, { tun: "merken", sorte: "fahrzeug", name: "xx ab 1", baustelle: "Süd" }); expect(S.vu).toEqual([["v2_praeferenz_setzen", { p_art: "fahrzeug", p_ressource_id: "f1", p_engagement_id: null, p_baustelle: "Süd" }]]); expect(a).toMatchObject({ stand: "ok", satz: GEMERKT }); expect(a.liste[0].name).toBe("XX-AB 1");
    const b = await los(S, { tun: "entfernen", id: String(a.liste[0].id) }); expect(S.vu[1]).toEqual(["v2_praeferenz_loeschen", { p_id: a.liste[0].id }]); expect(b).toMatchObject({ stand: "ok", satz: ENTFERNT, liste: [] });
    expect((await los(S, { tun: "entfernen", id: "999" })).satz).toBe(SCHON_WEG); expect(S.vu).toHaveLength(2);
  });
  it("un nom inconnu ou double n'écrit rien ; sans le droit non plus ; un refus du serveur est dit", async () => {
    const S = server(), m = (name, sorte = "buero") => los(S, { tun: "merken", sorte, name }); expect((await m("Doppel Probe")).satz).toMatch(/mehrmals/); expect((await m("Niemand")).satz).toMatch(/Stammdaten/); expect((await m("YY 1", "fahrzeug")).satz).toMatch(/Fuhrpark/);
    expect(await los(S, { tun: "merken", sorte: "buero", name: "Anna Probe" }, { darf: () => false })).toMatchObject({ stand: "abgelehnt", satz: KEIN_SCHREIBEN, schreiben: false }); expect(S.rpc).not.toHaveBeenCalled();
    const T = { ...server([{ id: 1, art: "buero", ressource_id: "m1" }]), rpc: async () => ({ fehler: "PGRST202" }) }; expect((await los(T, { tun: "merken", sorte: "buero", name: "Anna Probe" })).satz).toMatch(/Server-Funktion fehlt/); expect((await los(T, { tun: "entfernen", id: "1" })).satz).toMatch(/^Nicht gelöscht/);
  });
});
