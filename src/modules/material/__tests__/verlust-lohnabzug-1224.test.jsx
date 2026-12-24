// A4 (24.12.2026) — verlorenes Material : Material schlägt vor, der Lohn entscheidet, die Statistik zählt das Netto. Echte Türen, Übungsspeicher, alles erfunden.
//  Der Server (Rechte, Inverse) : scripts/material-lohnabzug-1224/server.pglite.mjs.
import { describe, it, expect, beforeEach, vi } from "vitest"; import { renderToStaticMarkup } from "react-dom/server";
const karte = {}; vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (d) => karte[d] === "an" }));
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js"; import { _resetDemo, notificationsRepository } from "../../notifications/repository.js"; import { setVerlaufAkteur } from "../../../lib/verlauf.js"; import { sorteVon } from "../../notifications/infoSorten1223.js";
import { materialAbzugTuer, vorschlaegeLesen, abzugStand, gebuchteVerluste, vorschlagMitStorno, darfVorschlagen } from "../verlustLohnabzug1224.js"; import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; import { VerlustLohnabzugAnsicht } from "../components/VerlustLohnabzug.jsx";
import { fuhrparkAbzugRepository } from "../../lohn/fuhrparkAbzug.js"; import { abzuegeJeMitarbeiter } from "../../lohn/logic.js"; import { kostenAusMaterial } from "../../statistik/sammler.js"; import { lohnabzuegeLesen, lohnabzugPositionen, lohnabzugSumme, MATERIAL_LOHNABZUG_QUELLE } from "../../statistik/lohnabzugNetto1224.js"; import { LohnabzugNetto } from "../../statistik/components/FinanzHinweise.jsx";
const MAT = { inventar: [{ id: "g", name: "Übungsgitter", einheit: "Stück", preis: 20, bestand: 8 }], bewegungen: [{ id: "a1", typ: "ausgabe", artikelId: "g", menge: 5, baustelle: "Übungstal", ts: "2026-12-01T08:00:00Z" }, { id: "v1", typ: "verlust", artikelId: "g", menge: 2, baustelle: "Übungstal", grund: "liegen gelassen", empfaenger: "Uwe Übung", ts: "2026-12-10T08:00:00Z" }],
  verlusteNachtraeglich: [{ id: "n1", artikelId: "g", artikel: "Übungsgitter", menge: 1, baustelle: "Übungsau", grund: "weg", ts: "2026-12-12T08:00:00Z" }, { id: "n2", artikelId: "g", menge: 1, storniert: true, ts: "2026-12-13T08:00:00Z" }], verbrauch: [], rueckgaben: [], miete: [], audit: [] };
const VOR = { id: "mla-test-0001", verlustId: "v1", maId: "m1", maName: "Uwe Übung", betrag: 30, grund: "liegen gelassen", wer: "Lager", rolle: "material" }, LOHN = { rolle: "lohn", bearbeiter: "Lohnbüro" };
schalterLeserSetzen(() => karte);
beforeEach(async () => { for (const k of Object.keys(MEM)) delete MEM[k]; for (const k of Object.keys(karte)) delete karte[k]; Object.assign(karte, { "material:verlust_lohnabzug_1224": "an", "fuhrpark:bussgeld_abzug": "an", "statistik:kosten_voll_1224": "an" }); setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "Lager", rolle: "material" }); await sSet("state:material", structuredClone(MAT)); });
const paie = async () => abzuegeJeMitarbeiter({ monat: (await fuhrparkAbzugRepository.bestaetigte())[0]?.monat || "2026-12", fuhrpark: await fuhrparkAbzugRepository.bestaetigte() });

describe("Material schlägt vor, der Lohn entscheidet", () => {
  it("vorgeschlagen ist nicht abgezogen ; erst « Bestätigen » zieht ab, mit dem Motiv des Materials", async () => {
    await materialAbzugTuer.vorschlagen(VOR); const [v] = (await fuhrparkAbzugRepository.uebersicht()).offen;
    expect(v).toMatchObject({ quelle: "material", art: "material_verlust", ereignisId: "v1", betrag: 30, grund: "Übungsgitter, 2 Stück, Übungstal: liegen gelassen" }); expect(JSON.stringify(await paie())).not.toContain("30");
    await fuhrparkAbzugRepository.bestaetigen({ id: v.id, ...LOHN }); const P = JSON.stringify([...(await paie()).positionen]);
    expect(P).toContain("Material · Übungsgitter, 2 Stück"); expect(P).not.toContain("Fuhrpark"); expect((await fuhrparkAbzugRepository.uebersicht()).offen).toEqual([]);
    expect(abzugStand("v1", await vorschlaegeLesen()).stand).toBe("bestaetigt"); await expect(materialAbzugTuer.zurueckziehen({ id: v.id, grund: "x", rolle: "material" })).rejects.toThrow("bereits bestätigt"); await expect(materialAbzugTuer.vorschlagen({ ...VOR, id: "mla-test-0002" })).rejects.toThrow("bereits von der Lohnbuchhaltung bestätigt");
  });
  it("abgelehnt : nichts abgezogen, der Grund steht beim Material, ein neuer Vorschlag geht", async () => {
    await materialAbzugTuer.vorschlagen(VOR); await fuhrparkAbzugRepository.ablehnen({ id: VOR.id, grund: "kein Nachweis", ...LOHN }); const s = abzugStand("v1", await vorschlaegeLesen()); expect([s.stand, s.v.entscheid.grund, await fuhrparkAbzugRepository.bestaetigte()]).toEqual(["abgelehnt", "kein Nachweis", []]);
    await materialAbzugTuer.vorschlagen({ ...VOR, id: "mla-test-0002", betrag: 10 }); expect((await fuhrparkAbzugRepository.uebersicht()).offen.map((x) => x.betrag)).toEqual([10]);
  });
  it("was nicht geht : andere Profile, kein Verlust, storniert, ohne Person, mehr als der Wert, zweimal ; der Lohn allein entscheidet", async () => {
    for (const [x, w] of [[{ rolle: "einsatzleiter" }, "Nur die Materialverwaltung"], [{ verlustId: "a1" }, "nicht gebucht"], [{ verlustId: "n2" }, "nicht gebucht"], [{ maId: "" }, "Mitarbeiter wählen"], [{ betrag: 40.01 }, "nicht höher"], [{ grund: " " }, "Grund ist Pflicht"]]) await expect(materialAbzugTuer.vorschlagen({ ...VOR, ...x })).rejects.toThrow(w);
    await materialAbzugTuer.vorschlagen(VOR); expect((await materialAbzugTuer.vorschlagen(VOR)).id).toBe(VOR.id); await expect(materialAbzugTuer.vorschlagen({ ...VOR, id: "mla-test-0002" })).rejects.toThrow("bereits vorgeschlagen"); await expect(fuhrparkAbzugRepository.bestaetigen({ id: VOR.id, rolle: "material" })).rejects.toThrow("Kein Recht"); expect(["material", "chefin", "master", "fuhrpark", "teamleiter"].map((d) => darfVorschlagen(d))).toEqual([true, true, true, false, false]);
  });
  it("storniert : der Vorschlag geht mit, der Lohn sieht ihn nicht mehr ; auch ohne Rückzug", async () => {
    await materialAbzugTuer.vorschlagen({ ...VOR, verlustId: "n1", betrag: 20 }); const S = await sGet("state:material", null); await sSet("state:material", { ...S, verlusteNachtraeglich: S.verlusteNachtraeglich.map((v) => ({ ...v, storniert: true })) });
    expect((await fuhrparkAbzugRepository.uebersicht()).offen).toEqual([]); await expect(fuhrparkAbzugRepository.bestaetigen({ id: VOR.id, ...LOHN })).rejects.toThrow("nicht gefunden"); expect(await vorschlagMitStorno("n1", { rolle: "material" })).toBe(true); expect(abzugStand("n1", await vorschlaegeLesen()).stand).toBe("zurueckgezogen");
  });
  it("die Glocken : Lohn und Mitarbeiter, dann das Material ; sie sagen, woher", async () => {
    const G = vi.spyOn(notificationsRepository, "sende"); await materialAbzugTuer.vorschlagen(VOR); await fuhrparkAbzugRepository.bestaetigen({ id: VOR.id, ...LOHN }); const g = G.mock.calls.map(([n]) => n).filter((n) => n.typ === "fuhrpark_lohnabzug"); G.mockRestore();
    expect(g.map((n) => n.an)).toEqual(["dispo:lohn", "ma:m1", "ma:m1", "dispo:material"]); expect(g.slice(0, 3).map((n) => sorteVon(n).woher)).toEqual(Array(3).fill("aus der Materialausgabe")); expect(sorteVon(g[0]).tun).toBe("Abzug bestätigen oder ablehnen");
  });
  it("Schlüssel aus : keine Tür, nichts beim Lohn", async () => { await materialAbzugTuer.vorschlagen(VOR); delete karte["material:verlust_lohnabzug_1224"]; expect((await fuhrparkAbzugRepository.uebersicht()).offen).toEqual([]); await expect(materialAbzugTuer.vorschlagen(VOR)).rejects.toThrow("ausgeschaltet"); });
});

describe("die Statistik zählt das Netto", () => {
  it("brutto, einbehalten, netto ; der verlorene Teil, nicht die ganze Ausgabe ; nie mehr als er gekostet hat", async () => {
    const K = kostenAusMaterial(MAT), summe = (l) => Math.round(l.reduce((n, p) => n + p.betrag, 0) * 100) / 100; await materialAbzugTuer.vorschlagen(VOR); expect(lohnabzugPositionen(await lohnabzuegeLesen({ team: false, an: true }), K, [], MAT)).toEqual([]);
    await fuhrparkAbzugRepository.bestaetigen({ id: VOR.id, ...LOHN }); const A = await lohnabzuegeLesen({ team: false, an: true }), P = lohnabzugPositionen(A, K, [], MAT);
    expect(P).toHaveLength(1); expect(P[0]).toMatchObject({ kategorie: "material", betrag: -30, baustelle: "Übungstal", quelle: MATERIAL_LOHNABZUG_QUELLE }); expect(lohnabzugSumme([...K, ...P], MATERIAL_LOHNABZUG_QUELLE)).toEqual({ brutto: 40, einbehalten: 30, netto: 10 }); expect(summe([...K, ...P])).toBe(summe(K) - 30);
    expect(lohnabzugPositionen([{ ...A[0], betrag: 500 }], K, [], MAT)[0].betrag).toBe(-40); expect(lohnabzugPositionen([{ ereignisId: "n1", art: "material_verlust", betrag: 15, tag: "2026-12-20" }], K, [], MAT)[0]).toMatchObject({ betrag: -15, brutto: 20 });
    const h = renderToStaticMarkup(<LohnabzugNetto positionen={[...K, ...P]} />).replace(/<[^>]+>/g, "").replace(/\u00a0/g, " "); expect(h).toContain("Verlorenes Material mit Lohnabzug: brutto 40,00 €, vom Lohn einbehalten 30,00 €, netto 10,00 €."); expect(h).not.toContain("Bußgeld");
  });
  it("am Server : zwei Türen ; die neue fehlt noch : wie gestern ; sie fällt aus : nicht gelesen", async () => {
    const rpc = (m) => async (n) => (n === "fuhrpark_abzuege_bestaetigt" ? { data: [{ ereignis_id: "e", art: "bussgeld", betrag: 5, tag: "2026-12-01" }] } : m); const l = (m) => lohnabzuegeLesen({ rpc: rpc(m), an: true, team: true });
    expect((await l({ data: [{ verlust_id: "v1", betrag: 3, tag: "2026-12-02" }] })).map((x) => x.art)).toEqual(["bussgeld", "material_verlust"]); expect(await l({ error: { code: "PGRST202" } })).toHaveLength(1); expect(await l({ error: { code: "57014" } })).toBe(null);
  });
});

it("die Ansicht : je Verlust ein Knopf oder der Stand ; nicht gelesen : kein Knopf ; der stornierte fehlt", () => {
  const v = gebuchteVerluste(MAT), html = (p) => renderToStaticMarkup(<VerlustLohnabzugAnsicht verluste={v} {...p} />), z = { id: "x", verlustId: "v1", betrag: 30, maName: "Uwe Übung", status: "vorgeschlagen" };
  expect(v.map((x) => [x.id, x.wert])).toEqual([["n1", 20], ["v1", 40]]); expect(html({}).match(/lohnabzug-auf/g)).toHaveLength(2); expect(html({ ungelesen: true })).not.toContain("lohnabzug-auf"); expect(html({ vorschlaege: [z] })).toContain("die Lohnbuchhaltung entscheidet"); expect(html({ vorschlaege: [z] })).toContain("Zurückziehen");
  expect(html({ vorschlaege: [{ ...z, entscheid: { status: "bestaetigt", monat: "2026-12" } }] })).toContain("Vom Lohn abgezogen, Lohn 12.2026"); expect(renderToStaticMarkup(<VerlustLohnabzugAnsicht verluste={[]} />)).toBe("");
});
