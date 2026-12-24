// WILY NIMMT JEMANDEN AUS DEM PLAN (A5, 24.12.2026) : der Satz, die Karte, das Schreiben, die Nachricht, der Rückweg.
import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("../../modules/planspielFassung/josan/schalter.js", async (o) => ({ ...(await o()), zwillingEinsAn: () => true }));
const erledigt = vi.hoisted(() => ({ l: [] }));
vi.mock("../../modules/notifications/repository.js", async (o) => ({ ...(await o()), schichtGlockenErledigen: async (id) => { erledigt.l.push(id); } }));
const { planSchreibenTuer } = await import("../../lib/assistent/planTuer.js"), { planZuruecknehmenTuer } = await import("../../lib/assistent/planZurueck.js"), { entfernenPlaetze } = await import("../../lib/assistent/planEntfernen.js");
const { PL_GESTEN } = await import("../../modules/assistent/voll1224/haus-plan.js"), { emptyBlock } = await import("../../lib/woche.js");

const JETZT = new Date("2026-12-24T08:00:00Z"), raus = PL_GESTEN.find((g) => g.id === "pl_raus");
const zelle = (name, id, mehr = {}) => ({ gemeldet: name, maId: id, funktion: "100 SI", abgerechnet: "", abMaId: "", ...mehr }), sd = { mitarbeiter: [{ id: "m1", name: "Dario Beispiel" }, { id: "m2", name: "Ida Fantasius" }] };
function wochen(mehr = {}) { const b = emptyBlock(); b.titles = Array(7).fill("Beispielhausen Bf"); b.days = b.days.map((d) => ({ ...d, uhrzeit: "07:00-15:00" })); b.pers = [{ perDay: Array.from({ length: 7 }, (_, t) => (t < 5 ? zelle("Dario Beispiel", "m1", t === 4 ? mehr : {}) : zelle("", ""))) }, { perDay: Array.from({ length: 7 }, () => zelle("Ida Fantasius", "m2")) }]; return [{ tag: "21.12-27.12.26", monday: "2026-12-20T23:00:00.000Z", blocks: [b] }]; }
let W, spur, post, zu;
const h = () => ({ weeks: () => W, anzeige: () => 0, stammdaten: () => sd, darf: null, istGeschlossen: async (k) => zu.includes(k), bestaetigt: async (p) => p.maId === "m1", updateWeek: (wi, mut) => { W = JSON.parse(JSON.stringify(W)); mut(W[wi]); }, logEreignis: async (e) => { spur.push(e); }, sende: async (n) => { post.push(n); } });
const o = (satz) => ({ satz, welt: { data: { weeks: W, stammdaten: sd } }, jetzt: JETZT }), z = (t, p = 0) => W[0].blocks[0].pers[p].perDay[t], ja = async (satz) => { const k = await raus.lesen(o(satz)); return planSchreibenTuer(h())({ ...k.schritt.args, von: "Emil Leitung" }); };
beforeEach(() => { W = wochen(); spur = []; post = []; zu = []; erledigt.l.length = 0; });

describe("Aus dem Plan nehmen", () => {
  it("die Sätze", () => {
    const w = o("").welt, passt = (s) => raus.re.test(s) && raus.passt(s, w);
    for (const s of ["Nimm Dario Beispiel am Freitag aus dem Plan", "Lösch die Schicht von Dario Beispiel am Freitag", "Streich Dario Beispiel morgen aus dem Wochenplan", "Nimm Dario Beispiel morgen aus der Schicht", "Entferne Dario Beispiel am 25.12. aus dem Plan", "Plane Dario Beispiel am Freitag aus", "Nimm Dario Beispiel morgen raus"]) expect(passt(s), s).toBe(true);
    for (const s of ["Nimm Dario Beispiel morgen aus dem Auto von Ida Fantasius", "Nimm Dario Beispiel aus der Unterkunft", "Lösch die Nachricht von Dario Beispiel", "Plane Dario Beispiel am Freitag in Beispielhausen Bf ein", "Wer ist morgen aus dem Plan?", "Nimm den letzten Eintrag aus dem Plan zurück", "Such einen Ersatz für die Schicht von Dario Beispiel"]) expect(passt(s), s).toBe(false);
  });
  it("die Karte nennt Tag, Baustelle, Zeit ; ohne Tag fragt sie ; niemand eingeplant steht da", async () => {
    const k = await raus.lesen(o("Nimm Dario Beispiel am Freitag aus dem Plan")); expect(k.zeilen).toEqual([["Person", "Dario Beispiel"], ["25.12.2026", "Beispielhausen Bf, 07:00-15:00, 100 SI"]]); expect(k.schritt.text).toBe("Dario Beispiel am 25.12.2026 aus dem Plan nehmen");
    expect((await raus.lesen(o("Nimm Dario Beispiel aus dem Plan"))).halt).toMatch(/An welchem Tag/); expect((await raus.lesen(o("Nimm Dario Beispiel am Sonntag aus dem Plan"))).halt).toMatch(/nicht eingeplant/);
    expect((await raus.lesen(o("Nimm Dario Beispiel diese Woche aus dem Plan"))).schritt.args.isos).toEqual(["2026-12-24", "2026-12-25"]);
  });
  it("Ja : die Zelle ist leer, die Funktion bleibt, der Kollege bleibt, die Person erfährt es ; Rückgängig stellt alles wieder her", async () => {
    const vorher = JSON.stringify(W), r = await ja("Lösch die Schicht von Dario Beispiel am Freitag"); expect(r.ok).toBe(true); expect(z(4)).toEqual({ gemeldet: "", maId: "", funktion: "100 SI", abgerechnet: "", abMaId: "" }); expect(z(4, 1).gemeldet).toBe("Ida Fantasius"); expect(z(3).gemeldet).toBe("Dario Beispiel");
    expect(spur[0]).toMatchObject({ aktion: "schicht_entfernt", vorher: "Dario Beispiel", details: { tag: 4, freigegebenVon: "Emil Leitung", ueber: "assistent" } }); expect(post).toHaveLength(1); expect(post[0]).toMatchObject({ an: "ma:m1", typ: "schicht_entfernt" }); expect(erledigt.l).toEqual(["m1"]);
    await planZuruecknehmenTuer(h())({ ergebnis: r, von: "Emil Leitung" }); expect(JSON.stringify(W)).toBe(vorher); expect(spur.at(-1)).toMatchObject({ aktion: "schicht_zugewiesen", nachher: "Dario Beispiel" });
  });
  it("nichts wird geschrieben : ohne Ja, Monat zu, Plan geändert, ein anderer abgerechnet, Zeile inzwischen belegt", async () => {
    const k = (await raus.lesen(o("Nimm Dario Beispiel am Freitag aus dem Plan"))).schritt.args, tun = (a) => planSchreibenTuer(h())(a); const vor = JSON.stringify(W);
    await expect(tun(k)).rejects.toMatchObject({ code: "ohne_freigabe" }); zu = ["2026-12"]; await expect(tun({ ...k, von: "E" })).rejects.toMatchObject({ code: "monat_geschlossen" }); zu = []; expect(JSON.stringify(W)).toBe(vor);
    W[0].blocks[0].pers[0].perDay[4].funktion = "150 SA"; await expect(tun({ ...k, von: "E" })).rejects.toMatchObject({ code: "geaendert" });
    W = wochen({ abgerechnet: "Ida Fantasius", abMaId: "m2" }); expect(entfernenPlaetze({ weeks: W, args: k, stammdaten: sd }).refus.code).toBe("vertreten");
    W = wochen(); const r = await tun({ ...k, stand: null, von: "E" }); Object.assign(W[0].blocks[0].pers[0].perDay[4], { gemeldet: "Ida Fantasius", maId: "m2" }); await expect(planZuruecknehmenTuer(h())({ ergebnis: r, von: "E" })).rejects.toMatchObject({ code: "wieder_belegt" });
  });
});
