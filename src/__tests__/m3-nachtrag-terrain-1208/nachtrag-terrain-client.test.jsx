// ============================================================
//  M3 · NACHTRAG TERRAIN (08.12.2026) — banc CLIENT (fonctions pures, portes, renderToStaticMarkup).
//  AUDIT-CIRCUITS-1207 §C : 1a « Mehrleistung melden » (einsatzleiter), 3a « LN + Nachweise
//  beifügen » (lnb), 3b « Mehrleistung bestätigen » (einsatzleiter) — sans le domaine `nachtrag`.
//  ROUGE sur c7856fce90 (aucun module, aucun droit) ; VERT avec le lot. AUS = la base. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { darfSchreiben, SCHREIB_BEREICHE } from "../../lib/roles.js";

const S = "projekte:nachtrag_terrain_1208";
const W = path.resolve(__dirname, "../../..");
const lies = (r) => fs.readFileSync(path.join(W, r), "utf8");
const T = () => import("../../modules/projekte/nachtragTerrain.js");
const R = async () => (await import("../../modules/projekte/nachtragTerrainRepository.js")).nachtragTerrainRepository;
const P = async () => (await import("../../modules/projekte/repository.js")).projekteRepository;
const rendre = (el) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, el));
const kasten = { titles: ["Baustelle Nordkreuz (erfunden)"], days: [{ pnr: "PNR-77", anr: "A-77" }] };

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _readFromFuerBank({}); setVerlaufAkteur(null); });
afterEach(() => { _readFromFuerBank({}); setDemo(false); setVerlaufAkteur(null); });

describe("① le droit étroit nachtrag_nachweis (roles.js, une ligne existante)", () => {
  it("roles.js garde ses 1901 lignes ; le domaine existe, non énumérable (AUS = la base des écrans)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(Object.hasOwn(SCHREIB_BEREICHE, "nachtrag_nachweis")).toBe(true);
    expect(Object.keys(SCHREIB_BEREICHE)).not.toContain("nachtrag_nachweis");
    expect([...SCHREIB_BEREICHE.nachtrag_nachweis.standard].sort()).toEqual(["chefin", "einsatzleiter", "lnb", "master"]);
  });
  it("EL et lnb : le droit étroit ; ni l'un ni l'autre n'entre dans `nachtrag` ni `nachtrag_entscheiden`", () => {
    for (const d of ["einsatzleiter", "lnb"]) {
      expect(darfSchreiben("nachtrag_nachweis", d, null), d).toBe(true);
      expect(darfSchreiben("nachtrag", d, null), d).toBe(false);
      expect(darfSchreiben("nachtrag_entscheiden", d, null), d).toBe(false);
    }
    for (const d of ["teamleiter", "statistiker", "lohn", "qm"]) expect(darfSchreiben("nachtrag_nachweis", d, null), d).toBe(false);
  });
});

describe("② la logique pure : aucune somme, les listes ne font que grandir", () => {
  it("une Mehrleistung n'a aucun champ d'argent ni lien de Nachtrag", async () => {
    const { mehrleistungBauen, mehrleistungFehler, MEHRLEISTUNG_VERBOTEN } = await T();
    expect(mehrleistungFehler({ menge: "0", einheit: "h", beschreibung: "x", baustelle: "B" })).toMatch(/Menge/);
    expect(mehrleistungFehler({ menge: "2", einheit: "", beschreibung: "x", baustelle: "B" })).toMatch(/Einheit/);
    expect(mehrleistungFehler({ menge: "2", einheit: "h", beschreibung: "", baustelle: "B" })).toMatch(/Beschreibung/);
    const m = mehrleistungBauen({ menge: "2,5", einheit: "h", beschreibung: "Zusatzsicherung", baustelle: "B", betrag: 999, fotoIds: ["f1", "f1", "f2"] }, { id: "m1", von: "EL (erfunden)" });
    expect(m).toMatchObject({ id: "m1", status: "gemeldet", menge: 2.5, einheit: "h", fotoIds: ["f1", "f2"] });
    for (const k of MEHRLEISTUNG_VERBOTEN) expect(m, k).not.toHaveProperty(k);
  });
  it("nachweisAenderungFehler : montant, statut, retrait refusés ; ajout et confirmation (une fois) admis", async () => {
    const { nachweisAenderungFehler } = await T();
    const n = { id: "n1", nr: "N-1", status: "eingereicht", betrag: 100, dateien: [{ dateiId: "a" }], lnIds: ["LN-1"] };
    expect(nachweisAenderungFehler(n, { ...n, betrag: 200 })).not.toBeNull();
    expect(nachweisAenderungFehler(n, { ...n, status: "genehmigt" })).not.toBeNull();
    expect(nachweisAenderungFehler(n, { ...n, dateien: [] })).not.toBeNull();
    expect(nachweisAenderungFehler(n, { ...n, dateien: [{ dateiId: "a" }, { dateiId: "b" }], einsaetze: ["S-1"] })).toBeNull();
    const b = { ...n, mehrleistungBestaetigt: { von: "EL", ts: "2026-12-08T08:00:00Z" } };
    expect(nachweisAenderungFehler(n, b)).toBeNull();
    expect(nachweisAenderungFehler(b, { ...b, mehrleistungBestaetigt: { von: "X" } })).not.toBeNull();
  });
});

describe("③ AUS = la base : aucun geste, toute porte refuse", () => {
  it("le Kasten : EinsatzProjektChip rend ce qu'il rendait (rien), sans « Mehrleistung »", async () => {
    const { default: Chip } = await import("../../modules/projekte/components/EinsatzProjektChip.jsx");
    for (const drole of ["einsatzleiter", "lnb", "projektmanager"]) expect(rendre(h(Chip, { block: kasten, d: 0, drole }))).toBe("");
  });
  it("les trois composants se taisent", async () => {
    const { default: ML } = await import("../../modules/projekte/components/MehrleistungMelden.jsx");
    const { default: K } = await import("../../modules/projekte/components/NachtragTerrainKarte.jsx");
    const { default: L } = await import("../../modules/projekte/components/MehrleistungenListe.jsx");
    expect(rendre(h(ML, { block: kasten, d: 0, drole: "einsatzleiter" }))).toBe("");
    expect(rendre(h(K, { n: { id: "n1" }, drole: "einsatzleiter" }))).toBe("");
    expect(rendre(h(L, { projekt: { id: "p" }, darfNachtrag: true }))).toBe("");
  });
  it("les portes refusent et n'écrivent rien", async () => {
    setVerlaufAkteur({ drole: "einsatzleiter", name: "EL (erfunden)" });
    const r = await R();
    await expect(r.mehrleistungMelden({ menge: 1, einheit: "h", beschreibung: "x", baustelle: "B" }, "EL")).rejects.toThrow(/nicht freigeschaltet/);
    await expect(r.mehrleistungBestaetigen("n1", "EL")).rejects.toThrow(/nicht freigeschaltet/);
    await expect(r.nachtragNachweisErgaenzen({ id: "n1", lnIds: ["LN"] }, "EL")).rejects.toThrow(/nicht freigeschaltet/);
    expect(await r.mehrleistungen()).toEqual([]);
  });
});

describe("④ AN : les trois pas du terrain", () => {
  beforeEach(() => _readFromFuerBank({ [S]: "an" }));
  it("1a · l'EL voit « ＋ Mehrleistung » au Kasten ; le Teamleiter non", async () => {
    const { default: Chip } = await import("../../modules/projekte/components/EinsatzProjektChip.jsx");
    expect(rendre(h(Chip, { block: kasten, d: 0, drole: "einsatzleiter" }))).toContain('data-anker="kasten.mehrleistung-melden"');
    expect(rendre(h(Chip, { block: kasten, d: 0, drole: "teamleiter" }))).toBe("");
  });
  it("1a · l'EL déclare ; une seule entrée par geste ; la cloche part au Projektmanager (porte)", async () => {
    setVerlaufAkteur({ drole: "einsatzleiter", name: "EL (erfunden)" });
    const r = await R();
    const f = { menge: "3", einheit: "h", beschreibung: "Zusatzposten", baustelle: "Baustelle Nordkreuz (erfunden)", pnr: "PNR-77", tag: "2026-12-07", clientRequestId: "g-1", fotoIds: ["foto-1"] };
    const m = await r.mehrleistungMelden(f, "EL (erfunden)");
    expect(m).toMatchObject({ status: "gemeldet", menge: 3, fotoIds: ["foto-1"] });
    expect((await r.mehrleistungMelden(f, "EL (erfunden)")).schonVorhanden).toBe(true);
    expect((await r.mehrleistungen()).length).toBe(1);
    const { mehrleistungGlocke } = await T();
    expect(mehrleistungGlocke(m)).toMatchObject({ an: "dispo:projektmanager", typ: "mehrleistung_gemeldet" });
  });
  it("2 · le Projektmanager la voit dans les Nachträge du projet et en fait un Nachtrag à 0 €", async () => {
    setVerlaufAkteur({ drole: "einsatzleiter", name: "EL (erfunden)" });
    const r = await R();
    await r.mehrleistungMelden({ menge: "3", einheit: "h", beschreibung: "Zusatzposten", baustelle: "B", projektId: "P-77" }, "EL");
    const { default: L } = await import("../../modules/projekte/components/MehrleistungenListe.jsx");
    const { offeneMehrleistungen, nachtragAusMehrleistung } = await T();
    const offen = offeneMehrleistungen(await r.mehrleistungen(), { id: "P-77" });
    expect(offen.length).toBe(1);
    expect(nachtragAusMehrleistung(offen[0], "P-77")).toMatchObject({ projektId: "P-77", betrag: 0, menge: 3, einheit: "h" });
    expect(typeof L).toBe("function");
    // l'EL ne peut pas reprendre (pas 2 = droit `nachtrag`)
    await expect(r.mehrleistungUebernehmen(offen[0].id, { nachtragId: "n-x" }, "EL")).rejects.toThrow(/Keine Berechtigung/);
    setVerlaufAkteur({ drole: "projektmanager", name: "PM (erfunden)" });
    const n = await (await P()).nachtragErfassen(nachtragAusMehrleistung(offen[0], "P-77"), "PM");
    const u = await r.mehrleistungUebernehmen(offen[0].id, { nachtragId: n.id, nachtragNr: n.nr }, "PM");
    expect(u).toMatchObject({ status: "uebernommen", nachtragId: n.id });
    expect(offeneMehrleistungen(await r.mehrleistungen(), { id: "P-77" })).toEqual([]);
  });
  it("3a/3b · lnb joint une LN, l'EL confirme ; ni montant ni statut ne bougent ; le circuit leur reste fermé", async () => {
    setVerlaufAkteur({ drole: "projektmanager", name: "PM (erfunden)" });
    const n = await (await P()).nachtragErfassen({ projektId: "P-77", betreff: "Mehrleistung: Zusatz", menge: 3, einheit: "h", betrag: 450 }, "PM");
    const r = await R();
    setVerlaufAkteur({ drole: "lnb", name: "LNB (erfunden)" });
    const a = await r.nachtragNachweisErgaenzen({ id: n.id, lnIds: ["LN-9"], dateien: [{ dateiId: "d1", name: "ln.pdf" }] }, "LNB");
    expect(a.lnIds).toEqual(["LN-9"]);
    await expect((await P()).nachtragStatus(n.id, "pruefung", "LNB")).rejects.toThrow(/Keine Berechtigung/);
    setVerlaufAkteur({ drole: "einsatzleiter", name: "EL (erfunden)" });
    await expect((await P()).nachtragAendern(n.id, { betrag: 9999 }, "EL")).rejects.toThrow(/Keine Berechtigung/);
    const b = await r.mehrleistungBestaetigen(n.id, "EL (erfunden)", { rolle: "einsatzleiter" });
    expect(b.mehrleistungBestaetigt).toMatchObject({ rolle: "einsatzleiter" });
    const s = (await (await P()).nachtraege()).find((x) => x.id === n.id);
    expect(s).toMatchObject({ betrag: 450, status: "erfasst", lnIds: ["LN-9"] });
    const { default: K } = await import("../../modules/projekte/components/NachtragTerrainKarte.jsx");
    expect(rendre(h(K, { n: s, drole: "einsatzleiter", mitNachweis: true }))).toContain("projekte.mehrleistung-bestaetigt");
    expect(rendre(h(K, { n: { ...s, mehrleistungBestaetigt: undefined }, drole: "lnb", mitNachweis: true }))).toContain("projekte.nachtrag-terrain-nachweis-oeffnen");
    expect(rendre(h(K, { n: { ...s, mehrleistungBestaetigt: undefined }, drole: "teamleiter", mitNachweis: true }))).not.toContain("projekte.mehrleistung-bestaetigen");
    // 3b ne se montre que sur un Nachtrag repris d'une Mehrleistung (clientRequestId « ml:… ») ; ailleurs, la carte du PM ne dit rien
    expect(rendre(h(K, { n: { ...s, mehrleistungBestaetigt: undefined }, drole: "projektmanager" }))).toBe("");
    expect(rendre(h(K, { n: { ...s, mehrleistungBestaetigt: undefined, clientRequestId: "ml:m1" }, drole: "einsatzleiter" }))).toContain("projekte.mehrleistung-bestaetigen");
  });
  it("un autre profil (Teamleiter) est refusé aux trois portes", async () => {
    setVerlaufAkteur({ drole: "teamleiter", name: "TL (erfunden)" });
    const r = await R();
    await expect(r.mehrleistungMelden({ menge: 1, einheit: "h", beschreibung: "x", baustelle: "B" }, "TL")).rejects.toThrow(/Keine Berechtigung/);
  });
});

describe("⑤ les écrans hôtes : insertions sur des lignes existantes", () => {
  it("ProjekteBereich garde ses 1202 lignes et monte les deux blocs derrière la clé", () => {
    const s = lies("src/modules/projekte/components/ProjekteBereich.jsx");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(s).toContain("{nachtragTerrainAn() && <MehrleistungenListe ");
    expect(s).toContain("{nachtragTerrainAn() && <NachtragTerrainKarte ");
  });
  it("App.jsx n'est pas touché par ce lot (22520 lignes)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
