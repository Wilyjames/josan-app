// ============================================================
//  M3 · LV DB (08.12.2026) — banc de read_from["projekte:lv_db_1208"].
//  ① le format « josan-lv/1 » vérifié au centime · ② la fusion dans un projet (rien de saisi n'est perdu) ·
//  ③ le Nachtrag aus LV (Menge × EP du LV, positions neu « zur Freigabe ») et le dépôt · ④ les écrans AUS / AN ·
//  ⑤ bout en bout : import → Nachtrag → genehmigt → Soll du Los.
//  DONNÉES INVENTÉES (ni les prix ni les quantités des LV réels).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository as R } from "../repository.js";
import { PROJEKTE_KEY, NACHTRAG_KEY } from "../logic.js";
import { losStand } from "../lvLose.js";
import LvLosePanel from "../components/LvLosePanel.jsx";
import LvDbPanel from "../components/LvDbPanel.jsx";
import { lvDbAn, lvJsonPruefen, lvJsonLesen, lvDbVorschau, lvDbAnwenden, gNummerFehler, losGNummer, zahlLesen, lvSuche,
  mitLvText, aufmassUeberSoll, ntBerechnen, ntAusLv, ntFreigabeOffen, betragCt } from "../lvDb.js";

const S = "projekte:lv_db_1208";
const an = () => _readFromFuerBank({ [S]: "an" });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); queryClient.clear(); _readFromFuerBank({}); });
afterEach(() => { setVerlaufAkteur(null); _readFromFuerBank({}); });
const als = (drole) => setVerlaufAkteur({ drole, name: drole + " (erfunden)" });

/** Un LV inventé, à la forme de l'« Angebotsabgabe » (deux titres, cinq positions). */
const doc = (g = "G000000101", ueber = {}) => ({
  format: "josan-lv/1", projekt: "Baustelle Erfunden-Nord", gNummer: g, lv: "Sicherungsleistungen (erfunden)",
  auftraggeber: { name: "Auftraggeberin Erfunden AG", stelle: "Region Test", adresse: "Teststraße 1, 00000 Musterstadt" },
  vergabenummer: "99XYZ00001", vergabeart: "Offenes Verfahren",
  titel: [
    { oz: "01.01", bez: "Aufsicht", positionen: [
      { oz: "01.01.0010", kurztext: "Einsatz Aufsicht", katalog: "KAT_0001", langtext: "je Arbeitsstunde", menge: 100, einheit: "h", ep: 31.5, gb: 3150 },
      { oz: "01.01.0020", kurztext: "Zulage Nebenkosten", katalog: "KAT_0002", menge: 10, einheit: "ZSS", ep: 12.25, gb: 122.5 },
      { oz: "01.01.0040", kurztext: "Zulage Sonntag", katalog: "KAT_0004", menge: 7, einheit: "h", ep: 3.33, gb: 23.31 } ] },
    { oz: "03.01", bez: "Signale", positionen: [
      { oz: "03.01.0010", kurztext: "Signal auf-/abbauen", katalog: "KAT_0310", menge: 4, einheit: "St", ep: 7, gb: 28 },
      { oz: "03.01.0020", kurztext: "Signal vorhalten", katalog: "KAT_0320", menge: 30, einheit: "d", ep: 0.1, gb: 3 } ] },
  ],
  summen: { "01.01": 3295.81, "03.01": 31, gesamt: 3326.81 },
  ...ueber,
});

describe("① le format josan-lv/1, vérifié au centime", () => {
  it("un LV juste : aucun refus, somme au centime (0,1 × 30 = 3,00 ; 7 × 3,33 = 23,31)", () => {
    const r = lvJsonPruefen(doc());
    expect(r.fehler).toEqual([]);
    expect(r.summeCt).toBe(332681);
    expect(r.positionen).toBe(5);
    expect(betragCt(30, 0.1)).toBe(300);
  });
  it("GB ≠ Menge × EP, somme de titre fausse, G-Nummer, OZ doublée : refusés et nommés", () => {
    const d = doc("G12345"); d.titel[0].positionen[1].gb = 122.4; d.summen["03.01"] = 30; d.titel[1].positionen[1].oz = "03.01.0010";
    const f = lvJsonPruefen(d).fehler.join(" | ");
    expect(f).toMatch(/G-Nummer/);
    expect(f).toMatch(/01\.01\.0020: Menge × EP = 122,50 € ≠ GB 122,40 €/);
    expect(f).toMatch(/03\.01\.0010: doppelt/);
    expect(gNummerFehler("G011111111")).toBeNull();
    expect(gNummerFehler("g011111111")).not.toBeNull();
    expect(gNummerFehler("G01111111")).not.toBeNull();
  });
  it("lvJsonLesen : un objet ou une liste ; JSON cassé et G-Nummer double refusés ; nombres allemands lus", () => {
    expect(lvJsonLesen(JSON.stringify(doc())).fehler).toEqual([]);
    expect(lvJsonLesen(JSON.stringify([doc("G000000101"), doc("G000000102")])).docs).toHaveLength(2);
    expect(lvJsonLesen("{kaputt").fehler[0]).toMatch(/Kein gültiges JSON/);
    expect(lvJsonLesen([doc(), doc()]).fehler.join()).toMatch(/zweimal/);
    expect(zahlLesen("13.750,000")).toBe(13750);
    expect(zahlLesen("8,95")).toBe(8.95);
    expect(zahlLesen(12.25)).toBe(12.25);
  });
});

describe("② la fusion : un Los par G-Nummer, rien de saisi n'est perdu", () => {
  it("projet vide : un Los neu (Projekt-Nr. = G-Nummer), positions à la forme de la maison, vertrag rempli", () => {
    const v = lvDbVorschau({ id: "p", lose: [] }, [doc()]);
    expect(v.lose[0]).toMatchObject({ gNummer: "G000000101", art: "neu", positionen: 5, summe: 3326.81 });
    const out = lvDbAnwenden({ id: "p", lose: [] }, [doc()], { jetzt: Date.UTC(2026, 11, 8) });
    expect(out.vertrag).toEqual({ auftraggeber: "Auftraggeberin Erfunden AG", auftraggeberStelle: "Region Test", auftraggeberAdresse: "Teststraße 1, 00000 Musterstadt",
      vergabeNr: "99XYZ00001", vergabeart: "Offenes Verfahren", lvBezeichnung: "Sicherungsleistungen (erfunden)" });
    const l = out.lose[0];
    expect(l).toMatchObject({ id: "los_G000000101", projektNr: "G000000101", gNummer: "G000000101", titel: "Baustelle Erfunden-Nord", abrufe: [] });
    expect(l.positionen[0]).toMatchObject({ nr: "01.01.0010", kurztext: "Einsatz Aufsicht", einheit: "h", preis: 31.5, mengeLV: 100, mengeNT: 0, katalog: "KAT_0001", titel: "01.01" });
    expect(l.lv).toMatchObject({ bezeichnung: "Sicherungsleistungen (erfunden)", summeNetto: 3326.81, importiertAm: "2026-12-08T00:00:00.000Z" });
    expect(losGNummer(l)).toBe("G000000101");
  });
  it("Los existant : Abrufe, Menge NT, budget, Bestell-Nr. gardés ; EP/Menge mis à jour et annoncés ; position hors LV gardée ; vertrag jamais écrasé", () => {
    const alt = { id: "los_G000000101", projektNr: "G000000101", titel: "Alt", bestellNr: "B-9", budgetNetto: 999, farbe: "#123456",
      positionen: [{ nr: "01.01.0010.", kurztext: "[h] Einsatz Aufsicht", einheit: "h", preis: 30, mengeLV: 100, mengeNT: 5, mengeNTManuell: 6 },
        { nr: "09.09.0090", kurztext: "Altposition", einheit: "St", preis: 1, mengeLV: 1, mengeNT: 0 }],
      abrufe: [{ ln: "LN 1", rechnungNr: "R-1", mengen: { "01.01.0010": 40 }, ausImport: true }], rechnungsSchluessel: ["X"] };
    const p = { id: "p", vertrag: { vergabeNr: "ALT-1", auftraggeber: "" }, lose: [alt] };
    const v = lvDbVorschau(p, [doc()]);
    expect(v.lose[0]).toMatchObject({ art: "aktualisiert", neuePositionen: 4, ohneLv: ["09.09.0090"] });
    expect(v.lose[0].geaendert).toEqual([{ nr: "01.01.0010", feld: "EP", alt: 30, neu: 31.5 }]);
    expect(v.warnungen.join()).toMatch(/ALT-1/);
    const out = lvDbAnwenden(p, [doc()]);
    expect(out.vertrag.vergabeNr).toBe("ALT-1");
    expect(out.vertrag.auftraggeber).toBe("Auftraggeberin Erfunden AG");
    const l = out.lose[0];
    expect(l).toMatchObject({ bestellNr: "B-9", budgetNetto: 999, farbe: "#123456", titel: "Alt", rechnungsSchluessel: ["X"], gNummer: "G000000101" });
    expect(l.abrufe).toEqual(alt.abrufe);
    expect(l.positionen).toHaveLength(6);
    expect(l.positionen[0]).toMatchObject({ nr: "01.01.0010.", kurztext: "[h] Einsatz Aufsicht", preis: 31.5, mengeNT: 5, mengeNTManuell: 6, katalog: "KAT_0001" });
    expect(l.positionen[1]).toEqual(alt.positionen[1]);
  });
  it("un Los sans G-Nummer peut recevoir le LV (zuordnung) : sa Projekt-Nr. reste, la G-Nummer s'ajoute", () => {
    const p = { id: "p", lose: [{ id: "los_010", projektNr: "010", titel: "Los 010", positionen: [], abrufe: [] }] };
    expect(lvDbVorschau(p, [doc()]).lose[0].art).toBe("neu");
    const out = lvDbAnwenden(p, [doc()], { zuordnung: { G000000101: "los_010" } });
    expect(out.lose).toHaveLength(1);
    expect(out.lose[0]).toMatchObject({ id: "los_010", projektNr: "010", gNummer: "G000000101" });
    expect(out.lose[0].positionen).toHaveLength(5);
  });
});

const standVon = (los, extra = {}) => losStand(los, { reg: [], zuordnung: {}, nachtraege: [], ...extra });

describe("③ Nachtrag aus LV : Menge × EP du LV au centime ; neu = EP zur Freigabe", () => {
  const los = () => ({ ...lvDbAnwenden({ lose: [] }, [doc()]).lose[0],
    abrufe: [{ ln: "LN 1", rechnungNr: "", mengen: { "01.01.0040": 9 } }] });
  it("Soll / Ist / offen / Rest par position ; l'Aufmaß propose ce qui dépasse le Soll ; la recherche trouve OZ, Kurztext, Katalog", () => {
    const l = los(), s = { ...standVon(l) }; s.positionen = mitLvText(s.positionen, l);
    const p = s.positionen.find((x) => x.nr === "01.01.0040");
    expect(p).toMatchObject({ soll: 7, ist: 0, offen: 9, rest: 7 });
    expect(aufmassUeberSoll(p)).toBe(2);
    expect(lvSuche(s.positionen, "sonntag").map((x) => x.nr)).toEqual(["01.01.0040"]);
    expect(lvSuche(s.positionen, "03.01").map((x) => x.nr)).toEqual(["03.01.0010", "03.01.0020"]);
    expect(lvSuche(s.positionen, "kat_0320").map((x) => x.nr)).toEqual(["03.01.0020"]);
  });
  it("lignes LV + neu : EP automatique, total au centime, refus nommés", () => {
    const s = standVon(los());
    const b = ntBerechnen(s, [{ nr: "01.01.0040", menge: "3" }, { nr: "03.01.0020", menge: "0,3" },
      { neu: true, nr: "NT.01", kurztext: "Zusätzliche Absperrung", einheit: "St", preis: "19,99", menge: "3" }]);
    expect(b.fehler).toEqual([]);
    expect(b.zeilen.map((z) => z.betrag)).toEqual([9.99, 0.03, 59.97]);
    expect(b.summe).toBe(69.99);
    expect(b.zeilen[0]).toMatchObject({ preis: 3.33, einheit: "h", soll: 7, sollNach: 10 });
    expect(b.zeilen[2]).toMatchObject({ neu: true, preisFreigabe: "offen" });
    expect(b.neuAnzahl).toBe(1);
    const f = ntBerechnen(s, [{ nr: "01.01.0040", menge: "0" }, { nr: "77.77.7777", menge: 1 }, { neu: true, nr: "01.01.0010", kurztext: "x", einheit: "h", preis: 1, menge: 1 }]).fehler.join(" | ");
    expect(f).toMatch(/01\.01\.0040: Menge > 0/);
    expect(f).toMatch(/77\.77\.7777: nicht im LV/);
    expect(f).toMatch(/01\.01\.0010: steht im LV/);
    expect(ntBerechnen(s, []).fehler).toContain("Keine Position gewählt");
  });
  it("ntAusLv : le Nachtrag du circuit (ref lv:<Los>, positions, betrag = Σ, Freigabe dite) ; un refus ne part pas", () => {
    const l = los(), s = standVon(l);
    const b = ntBerechnen(s, [{ nr: "01.01.0040", menge: 3 }, { neu: true, nr: "NT.01", kurztext: "Zusatz", einheit: "St", preis: 2, menge: 1 }]);
    const n = ntAusLv({ projektId: "p", los: l, berechnung: b });
    expect(n).toMatchObject({ projektId: "p", ref: "lv:los_G000000101", typ: "frei", betreff: "Nachtrag LV G000000101", betrag: 11.99 });
    expect(n.positionen).toEqual([{ nr: "01.01.0040", kurztext: "Zulage Sonntag", einheit: "h", preis: 3.33, menge: 3 },
      { nr: "NT.01", kurztext: "Zusatz", einheit: "St", preis: 2, menge: 1, neu: true }]);
    expect(n.begruendung).toMatch(/EP zur Freigabe/);
    expect(() => ntAusLv({ projektId: "p", los: l, berechnung: ntBerechnen(s, []) })).toThrow(/Keine Position/);
  });
  it("le dépôt : AN garde la marque « neu / preisFreigabe offen » ; AUS l'efface (le dépôt d'hier)", async () => {
    als("projektmanager");
    const l = los(), b = ntBerechnen(standVon(l), [{ neu: true, nr: "NT.01", kurztext: "Zusatz", einheit: "St", preis: 2, menge: 1 }]);
    const aus = await R.nachtragErfassen(ntAusLv({ projektId: "p1", los: l, berechnung: b }), null);
    expect(aus.positionen[0]).toEqual({ nr: "NT.01", kurztext: "Zusatz", einheit: "St", preis: 2, menge: 1 });
    an();
    const mit = await R.nachtragErfassen(ntAusLv({ projektId: "p2", los: l, berechnung: b }), null);
    expect(mit.positionen[0]).toEqual({ nr: "NT.01", kurztext: "Zusatz", einheit: "St", preis: 2, menge: 1, neu: true, preisFreigabe: "offen" });
    expect(ntFreigabeOffen(await sGet(NACHTRAG_KEY, []), l.id).map((x) => x.id)).toEqual([mit.id]);
    expect(ntFreigabeOffen([{ ...mit, status: "genehmigt" }], l.id)).toEqual([]);
  });
});

const rendre = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const DATEN = { reg: [], zuordnung: {}, nachtraege: [] };

describe("④ les écrans", () => {
  it("AUS : LvDbPanel se tait ; LvLosePanel rend exactement l'écran d'hier", () => {
    queryClient.setQueryData(["projekte", "lv-rechnungen"], DATEN);
    expect(lvDbAn()).toBe(false);
    const p = { id: "p", lose: lvDbAnwenden({ lose: [] }, [doc()]).lose };
    expect(rendre(<LvDbPanel projekt={p} darf darfNachtrag />)).toBe("");
    const html = rendre(<LvLosePanel projekt={p} darf darfNachtrag />);
    expect(html).not.toContain("lvdb");
    expect(html).not.toContain("LV EINSTELLEN");
  });
  it("AN : Stammdaten, import, Nachtrag aus LV avec Soll / Ist / Rest par position", () => {
    an();
    queryClient.setQueryData(["projekte", "lv-rechnungen"], DATEN);
    const out = lvDbAnwenden({ lose: [] }, [doc()]);
    const html = rendre(<LvLosePanel projekt={{ id: "p", vertrag: out.vertrag, lose: out.lose }} darf darfNachtrag />);
    expect(html).toContain('data-testid="lv-lose"');
    expect(html).toContain('data-testid="lvdb"');
    expect(html).toContain("LV EINSTELLEN");
    expect(html).toContain("99XYZ00001");
    expect(html).toContain('data-testid="lvdb-import"');
    expect(html).toContain('data-testid="lvdb-pos-01.01.0010"');
    expect(html).toMatch(/Soll 100 · Ist 0 · Rest <b>100<\/b> h/);
    expect(html).toContain("✓ G-Nummer");
    expect(html).toContain('data-testid="lvdb-add-03.01.0020"');
  });
  it("AN sans droit projekte : pas d'import ; sans droit nachtrag : pas de ＋", () => {
    an();
    queryClient.setQueryData(["projekte", "lv-rechnungen"], DATEN);
    const out = lvDbAnwenden({ lose: [] }, [doc()]);
    const html = rendre(<LvDbPanel projekt={{ id: "p", vertrag: out.vertrag, lose: out.lose }} darf={false} darfNachtrag={false} />);
    expect(html).toContain('data-testid="lvdb-positionen"');
    expect(html).not.toContain('data-testid="lvdb-import"');
    expect(html).not.toContain("lvdb-add-");
  });
});

describe("⑤ bout en bout (magasin de démo) : import → Nachtrag → genehmigt → Soll du Los", () => {
  it("le LV entre par la porte aendern ; le Nachtrag par nachtragErfassen ; genehmigt, sa Menge monte le Soll", async () => {
    an(); als("projektmanager");
    const p = await R.anlegen({ titel: "Vergabe erfunden", kunde: "Auftraggeberin Erfunden AG" }, null);
    await R.aendern(p.id, (x) => lvDbAnwenden(x, [doc("G000000101"), doc("G000000102")]), null);
    const pj = (await sGet(PROJEKTE_KEY, [])).find((x) => x.id === p.id);
    expect(pj.lose.map((l) => l.projektNr)).toEqual(["G000000101", "G000000102"]);
    expect(pj.vertrag.vergabeNr).toBe("99XYZ00001");
    const l = pj.lose[0];
    const b = ntBerechnen(standVon(l), [{ nr: "01.01.0010", menge: "20" }]);
    const n = await R.nachtragErfassen(ntAusLv({ projektId: p.id, los: l, berechnung: b }), null);
    expect(n.betrag).toBe(630);
    for (const st of ["pruefung", "eingereicht"]) await R.nachtragStatus(n.id, st, null);
    await R.nachtragStatus(n.id, "genehmigt", null, "", { istGf: true });
    const s = standVon(l, { nachtraege: await sGet(NACHTRAG_KEY, []) });
    expect(s.positionen.find((x) => x.nr === "01.01.0010")).toMatchObject({ mengeLV: 100, mengeNT: 20, soll: 120 });
  });
});
