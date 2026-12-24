// JUMEAU-2 · 24.12.2026 (COORD, 22:06) — le jour et la nuit du Zwilling : le même nombre chez Wily et dans la Zwilling-Steuerung ; « Stoppen » arrête exactement ce qui est montré.
import { describe, it, expect, vi } from "vitest";
vi.mock("../../lib/vernetzung/leser.js", async (echt) => ({ ...(await echt()), ausfuehrerAn: () => true }));
import { tagUndNacht, nachtBis, berlinUhr } from "../../modules/zwillingBericht/tag.js";
import { heuteGanz } from "../../modules/zwillingNeu/steuerung/lesen.js";
import { heuteSicht } from "../../modules/zwillingNeu/steuerung/modell.js";
import { NACHT_GESTEN, NACHT_TUER, nachtTueren } from "../../modules/assistent/voll1224/zwillingNacht.js";

const JETZT = new Date("2026-12-24T21:06:00Z");   // 22:06 in Berlin
const gesteVon = (id) => ({ g1: { text: "Unterlage anfordern" }, g2: { text: "Aufgabe anlegen" } }[id] || null);
const getan = (n, stufe = 4, geste = "g1") => Array.from({ length: n }, (_, i) => ({ id: `t${geste}${stufe}-${i}`, geste, ablauf: "D4.x.y", stufe, status: "ausgefuehrt", ausgefuehrt_am: "2026-12-24T10:00:00Z", erstellt_am: "2026-12-23T10:00:00Z", entwurf: { ma: `p${i % 10}` } }));
const nacht = (n, bis = "2026-12-24T23:04:00Z") => Array.from({ length: n }, (_, i) => ({ id: `n${bis}-${i}`, geste: "g1", ablauf: "D4.x.y", stufe: 4, status: "einspruch_frist", einspruch_bis: bis, erstellt_am: "2026-12-24T09:00:00Z", entwurf: { ma: `p${i % 40}` } }));

describe("le jour", () => {
  it("39 étapes, par sorte, seules ou après un Ja ; hier ne compte pas", () => {
    const h = tagUndNacht([...getan(31), ...getan(8, 3, "g2"), { ...getan(1)[0], id: "gestern", ausgefuehrt_am: "2026-12-23T10:00:00Z" }], { jetzt: JETZT, gesteVon }).heute;
    expect(h).toMatchObject({ zahl: 39, allein: 31, nachJa: 8, zurueck: 0 });
    expect(h.sorten.map((g) => [g.thema, g.anzahl, g.personen])).toEqual([["Unterlage anfordern", 31, 10], ["Aufgabe anlegen", 8, 8]]);
  });
  it("la Steuerung : le serveur rend trente lignes, il en manque neuf, elles sont lues ; le même nombre partout", async () => {
    const alle = getan(39), heute = { zahl: { ausgefuehrt: 39 }, liste: alle.slice(0, 30).map((a) => ({ ...a, objekt: "vom Server" })) }, lesen = vi.fn(async () => alle);
    const g = await heuteGanz(heute, { alle: lesen, jetzt: JETZT }); expect(g.liste).toHaveLength(39); expect(g.liste[0].objekt).toBe("vom Server");
    const s = heuteSicht(g, null); expect(s.liste).toHaveLength(39); expect(s.getan).toBe(39); expect(tagUndNacht(alle, { jetzt: JETZT }).heute.zahl).toBe(39);
  });
  it("rien ne manque : aucune lecture de plus ; lecture tombée : les trente restent, le nombre reste juste", async () => {
    const lesen = vi.fn(), voll = { zahl: { ausgefuehrt: 2 }, liste: getan(2) }; expect(await heuteGanz(voll, { alle: lesen })).toBe(voll); expect(lesen).not.toHaveBeenCalled();
    const kurz = { zahl: { ausgefuehrt: 39 }, liste: getan(30) }; expect(await heuteGanz(kurz, { alle: async () => { throw new Error("weg"); } })).toBe(kurz);
  });
});
describe("la nuit", () => {
  it("jusqu'à 8 h demain ; après minuit, 8 h aujourd'hui", () => { expect(berlinUhr(JETZT)).toBe("2026-12-24T22:06"); expect(nachtBis(JETZT)).toBe("2026-12-25T08:00"); expect(nachtBis(new Date("2026-12-24T23:30:00Z"))).toBe("2026-12-25T08:00"); });
  it("69 étapes chez 40 personnes, l'heure ; ce qui finit demain à midi n'est pas la nuit", () => {
    const n = tagUndNacht([...nacht(69), ...nacht(3, "2026-12-25T11:00:00Z")], { jetzt: JETZT, gesteVon, gestoppt: new Set() }).nacht;
    expect(n).toMatchObject({ zahl: 69, personen: 40, angehalten: 0 }); expect(n.sorten[0]).toMatchObject({ thema: "Unterlage anfordern", ab: "2026-12-25T00:04" }); expect(n.sorten[0].ids).toHaveLength(69);
  });
  it("un Bereich arrêté ne tourne pas ; un arrêt non lu est dit (null), jamais zéro ; le Lohn n'est pas là ; rien lu : null", () => {
    const o = { jetzt: JETZT, gesteVon, domaeneVon: () => "verw" };
    expect(tagUndNacht(nacht(5), { ...o, gestoppt: new Set(["verw"]) }).nacht).toMatchObject({ zahl: 0, angehalten: 5 }); expect(tagUndNacht(nacht(5), { ...o, gestoppt: null }).nacht).toMatchObject({ zahl: 5, angehalten: null });
    expect(tagUndNacht(null, o)).toBe(null);
  });
});
describe("« Stoppen »", () => {
  const g = NACHT_GESTEN[0], T = tagUndNacht([...nacht(3), { ...nacht(1)[0], id: "b1", geste: "g2" }], { jetzt: JETZT, gesteVon, gestoppt: new Set() });
  const lies = (satz, N = T) => g.lesen({ satz, kontext: { drole: "chefin" }, nacht: N });
  it("comprend les deux phrases des boutons, pas une autre", () => {
    for (const t of ["Stoppe, was der Zwilling heute Nacht allein macht", "Stoppe „Unterlage anfordern“ vom Zwilling heute Nacht", "Halte den Zwilling heute Nacht an"]) expect(g.re.test(t), t).toBe(true);
    for (const t of ["Stoppe den Dauerauftrag", "Was macht der Zwilling heute Nacht?", "Halte den Termin heute Nacht frei"]) expect(g.re.test(t), t).toBe(false);
  });
  it("tout, ou une seule sorte : exactement les identifiants montrés", async () => {
    expect((await lies("Stoppe, was der Zwilling heute Nacht allein macht")).schritt.args.ids).toHaveLength(4);
    const r = await lies("Stoppe „Aufgabe anlegen“ vom Zwilling heute Nacht"); expect(r.schritt.args.ids).toEqual(["b1"]); expect(r.zeilen).toEqual([["Aufgabe anlegen", "1 Schritt"]]);
    expect((await lies("Stoppe „Weg“ vom Zwilling heute Nacht")).halt).toContain("nicht mehr allein"); expect((await lies("Stoppe, was der Zwilling heute Nacht allein macht", null)).halt).toContain("nicht gelesen");
  });
  it("chaque ordre reçoit son Nein ; un ordre déjà parti n'arrête pas les autres et est dit", async () => {
    const nein = vi.fn(async ({ p_id }) => (p_id === "c" ? { fehler: true, code: "55000" } : { status: "einspruch" }));
    expect(await nachtTueren({ nein })[NACHT_TUER]({ ids: ["a", "b", "c", "d", "e"] })).toEqual({ ok: true, hinweis: "4 Schritte gestoppt. 1 Schritt war nicht mehr zu stoppen." }); expect(nein).toHaveBeenCalledTimes(5);
    expect((await nachtTueren({ nein: async () => ({ fehler: true }) })[NACHT_TUER]({ ids: ["a"] })).ok).not.toBe(true);
  });
});
