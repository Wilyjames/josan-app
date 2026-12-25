// JUMEAU-3 (25.12.2026) — domaine res, lot 3 : douze gestes qui posaient une marque sans pouvoir l'enlever. Aller-retour par geste sur LES VRAIES
// portes, magasin en mémoire du banc, données inventées : écrit → défait → l'état d'avant ; quelqu'un d'autre a agi depuis → rien n'est écrit.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { MATERIAL_KEY } from "../../../modules/material/repository.js";
import { FUHRPARK_KEY } from "../../../modules/fuhrpark/repository.js";
import { unterkunftRepository, unterkunftEntscheidungRepository, UNTERKUNFT_ENTSCHEIDUNG_KEY } from "../../../modules/unterkunft/repository.js";
import { UK_PROBLEM_KEY } from "../../../modules/unterkunft/problemFall.js";
import { UNTERKUNFT_SCHRITTE } from "../../../modules/unterkunft/entscheidung.js";
import { berlinTagPlus, heuteIso } from "../../dates.js";
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren } from "../wirkung/res.js";
import { NICHT_VON_HIER } from "../wirkung/resReprise.js";

const WER = "P-BANC-ZWILLING", CTX = {}, HEUTE = heuteIso(), JETZT = `${HEUTE}T08:00:00.000Z`;
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: WER, rolle: "Chefin" }); _bancGestenLeeren(); registrieren(); });
const hin = async (id, ctx) => { const g = gesteVon(id); expect(typeof g.rueckgaengig, id).toBe("function"); const e = g.entwurf(ctx); expect(gesteDeckel(g, e)).toBe(4); return { g, e, erg: JSON.parse(JSON.stringify(await g.ausfuehren(e, CTX))) }; };
const kern = async (key) => { const s = JSON.parse(JSON.stringify((await sGet(key, null)) || {})); delete s.audit; delete s.zuordnungen; return s; };

const MAT = () => ({ inventar: [{ id: "a1", name: "Banc Artikel", einheit: "Stk", bestand: 10 }], bewegungen: [], audit: [],
  verbrauch: [{ id: "v1", artikelId: "a1", name: "Banc Artikel", menge: 2, einheit: "Stk", ts: JETZT, schicht: { sid: "s1", baustelle: "Banc-Bau", tag: HEUTE } }],
  nichtErhalten: [{ id: "n1", schluessel: "s1|a1", artikelId: "a1", artikel: "Banc Artikel", baustelle: "Banc-Bau", menge: 1, datum: HEUTE, gemeldetAm: JETZT, zurueckgezogen: false }],
  verlusteNachtraeglich: [{ id: "w1", artikelId: "a1", artikel: "Banc Artikel", menge: 3, baustelle: "Banc-Bau", ts: JETZT }],
  verlustMeldungenMa: [{ id: "m1", artikelId: "a1", artikel: "Banc Artikel", menge: 1, baustelle: "Banc-Bau", ts: JETZT }], verlustMeldungenMaEntscheid: [] });
const FUHR = () => ({ fahrzeuge: [{ id: "f1", kennzeichen: "BA-NC 1", mitarbeiterId: "ma1" }], ereignisse: [], zuordnungen: [],
  fahrzeugAnfragen: [{ id: "q1", maId: "ma1", maName: "Banc Person", grund: "Bus", status: "offen", ts: JETZT }],
  protokolle: [{ id: "p1", art: "uebernahme", fahrzeugId: "f1", maId: "ma1", maName: "Banc Person", km: 10, ts: JETZT, mitarbeiterIdVorher: null }] });

describe("Material und Fuhrpark : une marque posée, une marque enlevée", () => {
  const F = [["rs.material.ablauf.verbrauch.verbrauchZuruecknehmen", MATERIAL_KEY, MAT, { id: "v1", rolle: "material" }, (s) => s.verbrauch[0].storniert === true],
    ["rs.material.ablauf.verbrauch.nichtErhaltenZuruecknehmen", MATERIAL_KEY, MAT, { id: "n1" }, (s) => s.nichtErhalten[0].zurueckgezogen === true],
    ["rs.material.ablauf.verlust.verlustNachtraeglichStornieren", MATERIAL_KEY, MAT, { id: "w1", rolle: "material" }, (s) => s.inventar[0].bestand === 13],
    ["rs.material.ablauf.verlust.verlustMaEntscheiden", MATERIAL_KEY, MAT, { id: "m1", entscheid: "abgelehnt", rolle: "material" }, (s) => s.verlustMeldungenMaEntscheid.length === 1],
    ["rs.fuhrpark.ablauf.anfrage.fahrzeugAnfrageErledigen", FUHRPARK_KEY, FUHR, { id: "q1", antwort: "Ja, ab morgen", entscheidung: "bewilligt" }, (s) => s.fahrzeugAnfragen[0].status === "erledigt"],
    ["rs.fuhrpark.ablauf.flotte.protokollWiderrufen", FUHRPARK_KEY, FUHR, { id: "p1", rolle: "fuhrpark" }, (s) => s.protokolle[0].widerrufen === true && s.fahrzeuge[0].mitarbeiterId === null]];
  it.each(F)("%s", async (id, key, saat, ctx, getan) => {
    await sSet(key, saat()); const davor = await kern(key);
    const { g, e, erg } = await hin(id, ctx); expect(getan(await kern(key))).toBe(true); expect(erg.am).toBeTruthy();
    await g.rueckgaengig(e, CTX, erg); const danach = await kern(key);
    for (const k of Object.keys(davor)) for (const [i, z] of (Array.isArray(davor[k]) ? davor[k] : [davor[k]]).entries()) for (const f of Object.keys(z)) expect((Array.isArray(danach[k]) ? danach[k] : [danach[k]])[i][f] ?? null, `${k}.${f}`).toEqual(z[f] ?? null);
    if (danach.verbrauch) expect(danach.verbrauch[0].storniert).toBeUndefined();
    if (danach.fahrzeugAnfragen) expect(danach.fahrzeugAnfragen[0].antwort).toBeUndefined();
    const fest = JSON.stringify(await sGet(key, null)); await expect(g.rueckgaengig(e, CTX, erg)).rejects.toThrow(/nichts zurückgenommen/); expect(JSON.stringify(await sGet(key, null))).toBe(fest);
  });
  it("déjà marqué avant ce pas : il n'y a rien à défaire", async () => {
    const s = MAT(); s.verbrauch[0] = { ...s.verbrauch[0], storniert: true, stornoTs: "2026-01-02T08:00:00.000Z" }; await sSet(MATERIAL_KEY, s);
    const { g, e, erg } = await hin("rs.material.ablauf.verbrauch.verbrauchZuruecknehmen", { id: "v1", rolle: "material" }); expect(erg.am).toBeUndefined();
    await expect(g.rueckgaengig(e, CTX, erg)).rejects.toThrow(NICHT_VON_HIER);
  });
  it("le véhicule a changé de main depuis : le Protokoll reste widerrufen", async () => {
    await sSet(FUHRPARK_KEY, FUHR()); const { g, e, erg } = await hin("rs.fuhrpark.ablauf.flotte.protokollWiderrufen", { id: "p1", rolle: "fuhrpark" });
    const s = await sGet(FUHRPARK_KEY, null); await sSet(FUHRPARK_KEY, { ...s, fahrzeuge: [{ ...s.fahrzeuge[0], mitarbeiterId: "ma2" }] });
    await expect(g.rueckgaengig(e, CTX, erg)).rejects.toThrow("inzwischen gewechselt"); expect((await sGet(FUHRPARK_KEY, null)).protokolle[0].widerrufen).toBe(true);
  });
  it("Bestand trop bas depuis : le Storno reste", async () => {
    await sSet(MATERIAL_KEY, MAT()); const { g, e, erg } = await hin("rs.material.ablauf.verlust.verlustNachtraeglichStornieren", { id: "w1", rolle: "material" });
    const s = await sGet(MATERIAL_KEY, null); await sSet(MATERIAL_KEY, { ...s, inventar: [{ ...s.inventar[0], bestand: 1 }] });
    await expect(g.rueckgaengig(e, CTX, erg)).rejects.toThrow("Bestand reicht"); expect((await sGet(MATERIAL_KEY, null)).inventar[0].bestand).toBe(1);
  });
});

describe("Baustellen-QR", () => {
  const E = "rs.material.ablauf.baustellen_qr.baustellenQrErzeugen", W = "rs.material.ablauf.baustellen_qr.baustellenQrEntziehen", C = { baustelle: "Banc-Bau", rolle: "material" };
  const qr = async () => Object.values((await sGet(MATERIAL_KEY, {})).baustellenQr)[0];
  it("neuf → défait : plus de code valable ; retiré → défait : le même code vaut ; remplacé → défait : le code d'avant vaut, le neuf est refusé", async () => {
    await sSet(MATERIAL_KEY, MAT()); let x = await hin(E, C); expect((await qr()).token).toBeTruthy(); await x.g.rueckgaengig(x.e, CTX, x.erg); expect((await qr()).token).toBe("");
    await hin(E, C); const erst = (await qr()).token; x = await hin(W, { ...C, erwartet: erst }); expect((await qr()).token).toBe(""); await x.g.rueckgaengig(x.e, CTX, x.erg); expect((await qr()).token).toBe(erst);
    x = await hin(E, { ...C, erwartet: erst }); const neu = (await qr()).token; expect(neu).not.toBe(erst); expect(JSON.stringify(x.erg)).not.toContain(erst);
    await x.g.rueckgaengig(x.e, CTX, x.erg); expect((await qr()).token).toBe(erst); expect((await qr()).alt).toContain(neu);
  });
});

describe("Unterkunft", () => {
  it.each([["problemUebernehmen", { kommentar: "Wir schauen" }, "in_bearbeitung"], ["problemErledigen", { antwort: "Repariert" }, "erledigt"]])("%s : le cas est de nouveau offen, la réponse est partie", async (n, mehr, ziel) => {
    const p = { id: "u1", text: "Heizung kalt", haus: "Banc-Haus", maId: "ma1", status: "offen", ts: JETZT }; await sSet(UK_PROBLEM_KEY, { probleme: [p] });
    const { g, e, erg } = await hin("rs.unterkunft.ablauf.problemBuero." + n, { id: "u1", ...mehr }); expect((await sGet(UK_PROBLEM_KEY)).probleme[0].status).toBe(ziel);
    await g.rueckgaengig(e, CTX, erg); expect((await sGet(UK_PROBLEM_KEY)).probleme).toEqual([p]);
  });
  const haus = () => unterkunftRepository.anlegen({ name: "Banc-Haus", adresse: "Teststr. 3", plaetze: 4 }, WER);
  const belegungen = async (id) => (await unterkunftRepository.liste()).find((x) => x.id === id).belegungen || [];
  it("belegen (séjour à venir) → défait : le lit est libre ; un séjour d'aujourd'hui garde le Ja", async () => {
    const u = await haus(), c = { id: u.id, name: "Banc Person", von: berlinTagPlus(HEUTE, 3), bis: berlinTagPlus(HEUTE, 6), bett: "A" };
    const { g, e, erg } = await hin("rs.unterkunft.ablauf.belegung.belegen", c); expect(await belegungen(u.id)).toHaveLength(1);
    await g.rueckgaengig(e, CTX, erg); expect(await belegungen(u.id)).toHaveLength(0); expect(gesteDeckel(g, { ...e, von: HEUTE })).toBe(3);
  });
  it("Nachfass → défait : l'échéance d'avant", async () => {
    const u = await haus(), b = await unterkunftRepository.belegen(u.id, { name: "Banc Person", von: HEUTE, bis: "", bett: "A" }, WER);
    const { g, e, erg } = await hin("rs.unterkunft.ablauf.belegung.nachfassBestaetigen", { id: u.id, belegungId: b.id, rolle: "unterkunft" }); expect((await belegungen(u.id))[0].nachgefasstAm).toBeTruthy();
    await g.rueckgaengig(e, CTX, erg); expect((await belegungen(u.id))[0].nachgefasstAm).toBeNull();
  });
  it("Schritt setzen → défait : le Schritt d'avant", async () => {
    const d = { id: "e1", mitarbeiterName: "Banc Person", baustelle: "Banc-Bau", von: HEUTE, bis: HEUTE, wahl: "unterkunft", schritt: UNTERKUNFT_SCHRITTE[0] };
    await sSet(UNTERKUNFT_ENTSCHEIDUNG_KEY, { entscheidungen: [d] }); const da = async () => (await unterkunftEntscheidungRepository.liste()).find((x) => x.id === d.id), vor = d.schritt;
    const { g, e, erg } = await hin("rs.unterkunft.ablauf.entscheidung.schrittSetzen", { id: d.id, schritt: "gebucht" }); expect((await da()).schritt).toBe("gebucht");
    await g.rueckgaengig(e, CTX, erg); expect((await da()).schritt).toBe(vor);
  });
});
