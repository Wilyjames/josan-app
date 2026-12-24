// ============================================================
//  JUMEAU-3 (24.12.2026) — famille B du relevé des plafonds, domaine res, lot 2 : six gestes dont la porte est son propre retour.
//  Essai aller-retour par geste : écrit → défait → l'état d'avant. Ici les portes sont LES VRAIES (repositories du module), sur le magasin
//  en mémoire du banc (MEM, mode démo) — jamais la vraie base. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { materialRepository, MATERIAL_KEY } from "../../../modules/material/repository.js";
import { unterkunftRepository, unterkunftZuordnungRepository } from "../../../modules/unterkunft/repository.js";
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren } from "../wirkung/res.js";
import { OHNE_STAND, OHNE_VORWERT } from "../wirkung/resReprise.js";

const WER = "P-BANC-ZWILLING", CTX = {};
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: WER, rolle: "Unterkunft" }); _bancGestenLeeren(); registrieren(); });
const geste = (id) => { const g = gesteVon(id); expect(g, id).toBeTruthy(); expect(typeof g.rueckgaengig).toBe("function"); expect(gesteDeckel(g)).toBe(4); return g; };
const hin = async (id, ctx) => { const g = geste(id), e = g.entwurf(ctx), erg = await g.ausfuehren(e, CTX); return { g, e, erg }; };

describe("Kraftstoff · Schwelle und Weg-Toleranz", () => {
  const F = [["rs.kraftstoff.ablauf.einstellungen.verbrauchRegelnSpeichern", "schwelleProzent", "verbrauchRegelnSpeichern", 30, "45"],
    ["rs.kraftstoff.ablauf.einstellungen.wegToleranzSpeichern", "wegToleranzProzent", "wegToleranzSpeichern", 8, "12,5"]];
  it.each(F)("%s : réglée avant → écrit → défait → la valeur d'avant", async (id, name, tuer, vorher, neu) => {
    await kraftstoffRepository[tuer]({ [name]: vorher, akteur: WER });
    const { g, e, erg } = await hin(id, { [name]: neu });
    expect((await kraftstoffRepository.verbrauchRegeln())[name]).toBe(Number(neu.replace(",", ".")));
    expect(erg).toMatchObject({ gesetzt: true, vorher });
    await g.rueckgaengig(e, CTX, erg);
    expect((await kraftstoffRepository.verbrauchRegeln())[name]).toBe(vorher);
  });
  it.each(F)("%s : jamais réglée avant → le retour le dit et n'écrit rien (la porte ne sait pas enlever une valeur)", async (id, name, tuer, vorher, neu) => {
    const { g, e, erg } = await hin(id, { [name]: neu });
    expect(erg.gesetzt).toBe(false); expect("vorher" in erg).toBe(false);
    const stand = JSON.stringify(await kraftstoffRepository.verbrauchRegeln());
    await expect(g.rueckgaengig(e, CTX, erg)).rejects.toThrow(OHNE_STAND);
    expect(JSON.stringify(await kraftstoffRepository.verbrauchRegeln())).toBe(stand);
  });
  it("les deux règles vivent dans un objet : défaire l'une ne touche pas l'autre", async () => {
    await kraftstoffRepository.verbrauchRegelnSpeichern({ schwelleProzent: 30, akteur: WER }); await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 8, akteur: WER });
    const { g, e, erg } = await hin("rs.kraftstoff.ablauf.einstellungen.verbrauchRegelnSpeichern", { schwelleProzent: "60" });
    await g.rueckgaengig(e, CTX, erg);
    expect(await kraftstoffRepository.verbrauchRegeln()).toMatchObject({ schwelleProzent: 30, wegToleranzProzent: 8 });
  });
});

describe("Material · Verbrauchsart", () => {
  const saat = (art) => sSet(MATERIAL_KEY, { inventar: [{ id: "banc-a1", name: "Banc Artikel", einheit: "Stk", bestand: 10, ...(art === undefined ? {} : { verbrauchsart: art }) }], bewegungen: [], verbrauch: [] });
  const art = async () => { const a = (await materialRepository.uebersicht()).inventar.find((x) => x.id === "banc-a1"); return a.verbrauchsart == null ? null : a.verbrauchsart; };
  it.each([["verbrauchbar", "dauerhaft"], [undefined, "verbrauchbar"]])("avant %s → écrit %s → défait → la valeur d'avant (ou le vide)", async (vorher, neu) => {
    await saat(vorher);
    const davor = await art(); expect(davor).toBe(vorher === undefined ? null : vorher);
    let r; try { r = await hin("rs.material.ablauf.katalog.verbrauchsartSetzen", { id: "banc-a1", art: neu, rolle: "material" }); } catch (err) { throw new Error("aller : " + err.message); }
    expect(await art()).toBe(neu); expect(r.erg.vorher).toBe(davor);
    await r.g.rueckgaengig(r.e, CTX, r.erg);
    expect(await art()).toBe(davor);
  });
  it("article inconnu : le geste refuse, rien à défaire", async () => {
    await saat("dauerhaft");
    await expect(hin("rs.material.ablauf.katalog.verbrauchsartSetzen", { id: "gibt-es-nicht", art: "dauerhaft", rolle: "material" })).rejects.toThrow("Artikel nicht gefunden");
    await expect(geste("rs.material.ablauf.katalog.verbrauchsartSetzen").rueckgaengig({ id: "banc-a1" }, CTX, {})).rejects.toThrow(OHNE_VORWERT);
  });
});

describe("Unterkunft · Belegung und Zuordnung", () => {
  const haus = async (bis = "") => { const u = await unterkunftRepository.anlegen({ name: "Banc-Haus", adresse: "Teststr. 3", plaetze: 4 }, WER);
    const b = await unterkunftRepository.belegen(u.id, { name: "Banc Person", von: "2026-10-01", bis: "", bett: "A" }, WER); const bId = b.id || (b.belegung && b.belegung.id);
    if (bis) await unterkunftRepository.freigeben(u.id, bId, bis, WER);
    return { id: u.id, belegungId: bId }; };
  const beleg = async ({ id, belegungId }) => ((await unterkunftRepository.liste()).find((x) => x.id === id).belegungen || []).find((x) => x.id === belegungId);
  const kern = async (k) => { const b = await beleg(k); return JSON.stringify({ von: b.von, bis: b.bis || "", bett: b.bett || "", name: b.name }); };

  it("Belegung ändern (Bett) : écrit → défait → comme avant", async () => {
    const k = await haus(), davor = await kern(k);
    const { g, e, erg } = await hin("rs.unterkunft.ablauf.belegung.belegungAendern", { ...k, feld: "bett", wert: "B" });
    expect((await beleg(k)).bett).toBe("B");
    await g.rueckgaengig(e, CTX, erg); expect(await kern(k)).toBe(davor);
  });
  it("Belegung ändern (bis), séjour ouvert avant : le retour passe par « Auszug zurücknehmen », le séjour est rouvert", async () => {
    const k = await haus(), davor = await kern(k);
    const { g, e, erg } = await hin("rs.unterkunft.ablauf.belegung.belegungAendern", { ...k, feld: "bis", wert: "2026-10-20" });
    expect((await beleg(k)).bis).toBe("2026-10-20"); expect(erg).toMatchObject({ vorherDa: true, vorher: "" });
    await g.rueckgaengig(e, CTX, erg); expect(await kern(k)).toBe(davor);
  });
  it("Belegung ändern (bis), séjour déjà terminé avant : la date d'avant revient", async () => {
    const k = await haus("2026-10-20"), davor = await kern(k);
    const { g, e, erg } = await hin("rs.unterkunft.ablauf.belegung.belegungAendern", { ...k, feld: "bis", wert: "2026-10-25" });
    expect((await beleg(k)).bis).toBe("2026-10-25");
    await g.rueckgaengig(e, CTX, erg); expect(await kern(k)).toBe(davor);
  });
  it.each([["", "ouvert"], ["2026-10-20", "déjà terminé"]])("Auszug (freigeben), séjour %s avant (%s) : écrit → défait → comme avant", async (bis) => {
    const k = await haus(bis), davor = await kern(k);
    const { g, e, erg } = await hin("rs.unterkunft.ablauf.belegung.freigeben", { ...k, bis: "2026-10-28" });
    expect((await beleg(k)).bis).toBe("2026-10-28"); expect(erg.vorherBis).toBe(bis);
    await g.rueckgaengig(e, CTX, erg); expect(await kern(k)).toBe(davor);
  });
  it("Belegung inconnue : le geste refuse ; sans résultat, le retour refuse aussi", async () => {
    const k = await haus();
    await expect(hin("rs.unterkunft.ablauf.belegung.freigeben", { id: k.id, belegungId: "gibt-es-nicht", bis: "2026-10-28" })).rejects.toThrow("Belegung nicht gefunden.");
    await expect(geste("rs.unterkunft.ablauf.belegung.freigeben").rueckgaengig({ ...k }, CTX, { id: k.id })).rejects.toThrow(OHNE_VORWERT);
  });

  const zu = async (id) => (await unterkunftZuordnungRepository.liste()).find((x) => x.id === id);
  const zKern = async (id) => { const z = await zu(id); return JSON.stringify({ beendet: z.beendet === true, bis: z.bis || "", davor: z.beendetVorherBis || "" }); };
  it.each([["2026-12-31", "terme prévu avant la clôture"], ["", "sans terme avant la clôture"]])("Zuordnung wieder öffnen (%s · %s) : écrit → défait → de nouveau close, à la même date", async (bis) => {
    const k = await haus();
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: k.id, baustelle: "Banc-Baustelle", von: "2026-10-01", bis, geplant: 2 }, WER);
    await unterkunftZuordnungRepository.beenden(z.id, "2026-11-15", WER, "Baustelle fertig");
    const davor = await zKern(z.id); expect(JSON.parse(davor)).toMatchObject({ beendet: true, bis: "2026-11-15", davor: bis });
    const { g, e, erg } = await hin("rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.wiederOeffnen", { id: z.id });
    expect((await zu(z.id)).beendet).toBe(false); expect((await zu(z.id)).bis || "").toBe(bis);
    await g.rueckgaengig(e, CTX, erg); expect(await zKern(z.id)).toBe(davor);
  });
  it("Zuordnung déjà ouverte : le geste n'écrit rien, le retour non plus", async () => {
    const k = await haus();
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: k.id, baustelle: "Banc-Baustelle", von: "2026-10-01", bis: "", geplant: 2 }, WER);
    const davor = JSON.stringify(await zu(z.id));
    const { g, e, erg } = await hin("rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.wiederOeffnen", { id: z.id });
    expect(erg.war).toBe(false); await g.rueckgaengig(e, CTX, erg); expect(JSON.stringify(await zu(z.id))).toBe(davor);
  });
});
