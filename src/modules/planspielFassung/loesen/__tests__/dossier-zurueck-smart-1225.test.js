// ZWILLING-SMART-2 (25.12.2026) · In der Stadt gedrückt : Smart zeigt bei der Rückkehr dasselbe Ergebnis. Erfundene Welt.
import { afterEach, describe, it, expect, vi } from "vitest";
const wer = { drole: "chefin", id: "k1", name: "Testleitung" };
vi.mock("../../../../lib/zwilling/loesen/ausfuehren.js", async (o) => ({ ...(await o()), werJetzt: () => wer }));
const { empfangNeu } = await import("../empfang.js"), { beweisNeu, erledigtLeer, erledigtLegen, erledigtLesen, schluessel } = await import("../../../../components/loesen/erledigt.js"), { getanMerken, inDerStadtGetan, schonGetan, wiederOffen } = await import("../../../wilyPlattform1224/dossierWeg.js");
const { dossierRein } = await import("../../../../lib/zwilling/dossier1225.js");
const D = [{ id: "schicht:1-2", name: "Süd" }], ORT = schluessel("person", D, wer), DOSSIER = dossierRein({ art: "person", titel: "Süd: ein Posten fehlt", ort: "", dinge: D, zurueck: { view: "assistent", reiter: "smart", filter: { schritt: "eintrag:9" } } });
const stadt = (an = true, r = {}, mappe = DOSSIER) => { const post = [], blick = { neu: vi.fn(), aus: vi.fn() }; let melden; const ohr = empfangNeu({ wer: () => wer, darf: () => true, dossier: () => an, mappe: () => mappe, tun: async () => ({ ok: true, getan: [D[0].id], nicht: [], text: "Ada eingesetzt", namen: [], zurueck: { porte: "z" }, nachlesen: { dinge: D }, ...r }), zurueck: async () => ({ ok: true, getan: [D[0].id], nicht: [], text: "Zurück" }), beweis: async (_n, f) => { melden = f; return blick; } });
  return { post, blick, melden: (b) => melden({ schritte: [], offen: [], ...b }), sag: (x) => ohr({ v: 1, ursache: "person", dinge: D, ...x }, (m) => post.push(m)) }; };
afterEach(erledigtLeer);
describe("ein Druck in der Stadt steht auch in Smart", () => {
  it("Ergebnis, Beweis und « Neu lesen » hängen an derselben Stelle ; der Schritt gilt als getan", async () => {
    const s = stadt(); await s.sag({ art: "loesung-tun", nr: "1", loesung: "x" }); expect(erledigtLesen(ORT).text).toBe("Ada eingesetzt"); s.melden({ stand: "geprueft", satz: "Gelöst" }); expect(erledigtLesen(ORT).beweis.stand).toBe("geprueft"); beweisNeu(ORT); expect(s.blick.neu).toHaveBeenCalledTimes(1);
    expect(inDerStadtGetan(DOSSIER)).toMatchObject([{ id: "eintrag:9", titel: "Süd: ein Posten fehlt", loesen: { ursache: "person" } }]);
  });
  it("« Rückgängig » in der Stadt : auch hier ist nichts mehr getan", async () => { const s = stadt(); await s.sag({ art: "loesung-tun", nr: "1", loesung: "x" }); await s.sag({ art: "loesung-zurueck", nr: "2", von: "1" }); expect(erledigtLesen(ORT)).toBe(null); expect(s.blick.aus).toHaveBeenCalled(); expect(inDerStadtGetan(DOSSIER)).toEqual([]); });
  it("die Quelle sagt, es steht noch da : der Schritt ist wieder offen", async () => { const s = stadt(); await s.sag({ art: "loesung-tun", nr: "1", loesung: "x" }); const [x] = inDerStadtGetan(DOSSIER); s.melden({ stand: "offen", satz: "Steht noch da", offen: [[D[0].id, "leer"]] }); expect(wiederOffen(x)).toBe(true); expect(inDerStadtGetan(DOSSIER)).toEqual([]); });
  it("die Stadt nennt es anders, oder löst nur einen Teil : genau dieser Teil ist in Smart getan", async () => {
    const s = stadt(); await s.sag({ art: "loesung-tun", nr: "1", loesung: "x", ursache: "absage" }); expect(erledigtLesen(ORT).text).toBe("Ada eingesetzt"); expect(inDerStadtGetan(DOSSIER)).toHaveLength(1); erledigtLeer();
    const zwei = dossierRein({ ...DOSSIER, id: undefined, art: "zusage", dinge: [...D, { id: "schicht:1-3" }] }), t = stadt(true, {}, zwei); await t.sag({ art: "loesung-tun", nr: "1", loesung: "x", ursache: "zusage" }); expect(inDerStadtGetan(zwei).map((x) => [x.titel, x.loesen.dinge.map((d) => d.id)])).toEqual([["Süd", [D[0].id]]]);
  });
  it("in Smart gedrückt, dann in die Stadt und zurück : beide Ergebnisse stehen da ; ohne Ergebnis in diesem Speicher keines", async () => {
    const s = stadt(), hier = { id: "eintrag:1", titel: "Ein Schritt davor", loesen: { ursache: "bett", dinge: [{ id: "bett:1" }] } }; erledigtLegen(schluessel("bett", hier.loesen.dinge, wer), { getan: ["bett:1"], nicht: [], text: "Getan" }); getanMerken([hier]); await s.sag({ art: "loesung-tun", nr: "1", loesung: "x" });
    expect(schonGetan(DOSSIER).map((x) => x.id)).toEqual(["eintrag:1", "eintrag:9"]); erledigtLeer(); expect(schonGetan(DOSSIER)).toEqual([]); getanMerken([]);
  });
  it("Schalter aus, nichts getan, oder kein Dossier : wie gestern", async () => { const s = stadt(false); await s.sag({ art: "loesung-tun", nr: "1", loesung: "x" }); expect(erledigtLesen(ORT)).toBe(null); const t = stadt(true, { getan: [], nicht: [[D[0].id, "nein"]], nachlesen: null }); await t.sag({ art: "loesung-tun", nr: "1", loesung: "x" }); expect(erledigtLesen(ORT)).toBe(null); expect(inDerStadtGetan(null)).toEqual([]); });
});
