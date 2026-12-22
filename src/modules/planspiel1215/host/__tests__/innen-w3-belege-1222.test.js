// C2-PS-INNEN-W3 — H.4 : la lecture des pièces reçues, par les VRAIES règles du Datencenter (sammleDokumente, couche, voile) ; lecteur injecté, données inventées.
import { describe, it, expect, vi } from "vitest";
import { belegeLaden, belegeLesen, BELEG_ORT, BELEG_QUELLE } from "../innenW3Belege1222.js";
import { innenW3Quellen1222, INNEN_MODELL_1222_SCHALTER } from "../innenW3Lesen1222.js";
import { ALLE_QUELLEN } from "../../../datencenter/quellenTeil.js";
import { KATEGORIEN } from "../../../datencenter/logic.js";
import { ansichtenVon } from "../../../../lib/roles.js";

const weeks = [{ tag: "21.12-27.12.26", blocks: [{ titles: ["Probebaustelle Nord"] }] }];
const Q = {
  antraege: [{ id: "1", typ: "krank", grund: "GEHEIM", name: "Anna Muster", maId: "m1", fileId: "f1", fname: "GEHEIM-AU.pdf", status: "eingereicht", erstellt: "2026-12-21T07:00:00Z" }, { id: "2", typ: "urlaub", name: "Bernd Beispiel", fileId: "f2", status: "genehmigt", erstellt: "2026-12-20T07:00:00Z" },
    { id: "3", typ: "urlaub", name: "Bernd Beispiel", status: "eingereicht" }, { id: "4", typ: "urlaub", name: "Bernd Beispiel", fileId: "f4", status: "storniert" }],
  qualis: [{ id: "7", maId: "m1", name: "Kettensäge", fileId: "f7", fname: "scan.pdf", erstellt: "2026-12-19", von: "ich@example.test" }, { id: "8", maId: "m1", name: "Attest", fileId: "f8", erstellt: "2026-12-19" }],
  rechnungZuordnung: { "21.12-27.12.26|0": { nr: "RE-1", dateiId: "f9", betrag: 4711, ts: "2026-12-21T09:00:00Z", von: "Carla Probe" }, "14.12-20.12.26|1": { nr: "RE-2", ts: "2026-12-18T09:00:00Z" } },
  ausgangsdokumente: [{ id: "d1", vorlage: "Baustellenkontrolle", version: 1, akte: "A1", baustelle: "21.12-27.12.26|0", zustand: "gesendet", ausgabe: { dateiId: "f10", am: "2026-12-20T09:00:00Z" } }],
  dokumentationen: [{ id: "k1", titel: "Projekt-Chronik", dateiId: "f11", stand: "endgueltig", betraege: false }, { id: "k2", titel: "Lohnbuch", abteilungId: "lohn", dateiId: "f12" }],
  anschlaege: [{ id: "s1", titel: "Winterdienst", dateiId: "f13", gueltigBis: "2026-12-31", ts: "2026-12-01" }],
};
const lesen = (mehr = {}) => vi.fn(async () => ({ q: Q, overlay: {}, status: {}, kaputt: [], ...mehr }));
const lade = (ort, o = {}) => belegeLaden(BELEG_ORT[ort], { lesen: lesen(), profil: "chefin", weeks, idVonName: (n) => ({ "Bernd Beispiel": "m2" })[n] || null, ...o });
const kurz = (r) => r.zeilen.map((z) => [z.id, z.person || z.baustelle || z.titel, z.datei, z.zugeordnet, z.stand, z.urteil]);

describe("H.4 : les pièces par bâtiment", () => {
  it("chaque catégorie a une source que le Datencenter connaît, jamais la Personalakte ni la paie", () => {
    for (const k of Object.values(BELEG_ORT).flat()) { expect(ALLE_QUELLEN).toContain(BELEG_QUELLE[k]); expect(KATEGORIEN.map((x) => x.id)).toContain(k); }
    expect(Object.values(BELEG_QUELLE)).not.toContain("state:verwaltung"); expect(Object.keys(BELEG_QUELLE)).not.toContain("lohn");
  });
  it("les états viennent de la source et du suivi du centre", async () => {
    expect(kurz(await lade("antraege"))).toEqual([["au:1", "m1", true, true, "neu", "offen"], ["au:2", "m2", true, true, "bearbeitet", "ja"]]);
    expect(kurz(await lade("antraege", { lesen: lesen({ status: { "au:1": { status: "in_bearbeitung" } } }) }))[0][4]).toBe("in_bearbeitung");
    expect(kurz(await lade("finanzen"))).toEqual([["re:21.12-27.12.26|0", "Probebaustelle Nord", true, true, "bearbeitet", null], ["re:14.12-20.12.26|1", "RE-2", false, true, "bearbeitet", null]]);
    expect(kurz(await lade("verwaltung"))).toEqual([["quali:7", "m1", true, true, "neu", null]]);
    expect((await lade("qm")).zeilen.map((z) => [z.id, z.baustelle, z.wartet || null, z.urteil])).toEqual([["dokumentation:k1", null, null, "ja"], ["ausgangsdokument:d1", "Probebaustelle Nord", "unterschrift", "offen"]]);
    expect((await lade("kommunikation")).zeilen).toMatchObject([{ id: "anschlag:s1", titel: "Winterdienst", aushang: true, frist: "2026-12-31" }]);
  });
  it("ni nom de fichier, ni motif, ni montant, ni e-mail, ni paie, ni santé", async () => {
    for (const o of Object.keys(BELEG_ORT)) expect(JSON.stringify(await lade(o)), o).not.toMatch(/GEHEIM|\.pdf|4711|@|krank|Attest|Lohnbuch/);
  });
  it("une pièce retirée du centre ne revient pas ; le voile du profil et une source tombée sont nommés", async () => {
    expect(kurz(await lade("antraege", { lesen: lesen({ overlay: { "au:1": { geloescht: true } } }) })).map((z) => z[0])).toEqual(["au:2"]);
    expect(await lade("antraege", { profil: "material" })).toMatchObject({ zeilen: [], fehlt: ["au"] });
    expect(await lade("qm", { lesen: lesen({ kaputt: ["state:dokumente"] }) })).toMatchObject({ fehlt: ["ausgangsdokument", "systemerzeugt"], zeilen: [{ id: "dokumentation:k1" }] });
    expect(await lade("antraege", { lesen: lesen({ status: null }) })).toMatchObject({ statusFehlt: true, zeilen: [{ stand: null }, { stand: "bearbeitet" }] });
  });
  it("dans l'hôte : seulement les clés du bâtiment ouvert ; sans l'écran, rien n'est lu", async () => {
    const L = lesen(), an = (k) => k === INNEN_MODELL_1222_SCHALTER, o = (rechte) => ({ rechte, profil: "chefin", heute: "2026-12-22", kw: "2026-W52", an, leser: { belege: L, schluessel: async (k, leer) => leer } });
    const g = await innenW3Quellen1222("antraege", { weeks, mitarbeiter: [] }, o(ansichtenVon("chefin")));
    expect(L).toHaveBeenCalledTimes(1); expect(L).toHaveBeenCalledWith(["state:antraege"]); expect(g.belege.zeilen).toHaveLength(2);
    expect("belege" in (await innenW3Quellen1222("antraege", { weeks, mitarbeiter: [] }, o(["antr"])))).toBe(false); expect(L).toHaveBeenCalledTimes(1);
  });
  it("la vraie lecture se charge (magasin local vide du banc) et rend sa forme", async () => {
    const r = await belegeLesen(["state:antraege", "state:dokumente"]);
    expect(r).toMatchObject({ overlay: {}, kaputt: [] }); expect(r.q.antraege).toEqual([]);
  });
});
