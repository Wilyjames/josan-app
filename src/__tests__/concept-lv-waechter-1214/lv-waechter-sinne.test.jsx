// ============================================================
//  AUTO-GELD (14.12.2026) — concept #133 : les sens LV-Wächter et Pflichten-Deckung (clé concept:lv_waechter_1214).
//  Monde INVENTÉ. Rouge avant (les deux constructeurs et leurs branchements n'existent pas à 46145857ee), vert après.
//   ① AUS (la clé concept, même avec les deux clés de la file) : rien n'est bâti, aucun appel ne part
//   ② LV-Wächter : un constat par Los en alarme, titulaires de la cloche, aucun montant
//   ③ Pflichten-Deckung : UN constat agrégé par Mitarbeiter, ni nom ni pièce médicale, « nicht bewertet » n'est pas un manque
//   ④ branchés dans les écrans qui calculent déjà (LvWaechter, PflichtenDeckung), sans planificateur neuf
//   ⑤ la charge envoyée à zwilling_fakten_melden
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { readFileSync } from "node:fs";

const KARTE = { an: new Set() };
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});
const AUFRUFE = [];
vi.mock("../../modules/zwillingZustand/assistenten.js", async (orig) => {
  const echt = await orig();
  return { ...echt, useSinnMelden: (name, bauen, quelle) => { AUFRUFE.push({ name, bauen, quelle }); return echt.useSinnMelden(name, bauen, quelle); } };
});
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { ZUSTAND_SCHALTER } from "../../modules/zwillingZustand/zustand.js";
import { SINNE_SCHALTER, sinneAn, assistentAbgleichen, _bruckeZuruecksetzen } from "../../modules/zwillingZustand/assistenten.js";
import { LV_WAECHTER_SCHALTER, conceptLvWaechterAn } from "../../modules/zwillingZustand/conceptLvWaechter1214.js";
import { lvWaechterKonstate, lvWaechterAusCockpit, LV_SINN_NAME } from "../../modules/projekte/lvWaechterSinn1214.js";
import { pflichtenDeckungKonstate, pflichtenSinnName } from "../../modules/pflichten/pflichtenDeckungSinn1214.js";
import PflichtenDeckung from "../../modules/pflichten/components/PflichtenDeckung.jsx";
import { DECKUNG } from "../../lib/pflichten/deckung.js";
import { PFLICHT_ART } from "../../lib/pflichten/registre.js";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { PROJEKTE_KEY } from "../../modules/projekte/logic.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../../modules/ln/rechnungRepository.js";
import { lvCockpitLesen } from "../../modules/projekte/lvCockpit.js";

schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])));
const FILE = () => { KARTE.an.add(ZUSTAND_SCHALTER); KARTE.an.add(SINNE_SCHALTER); };
const ALLE = () => { FILE(); KARTE.an.add(LV_WAECHTER_SCHALTER); };
beforeEach(() => { KARTE.an.clear(); _bruckeZuruecksetzen(); AUFRUFE.length = 0; for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ drole: "projektmanager", name: "PM (erfunden)" }); });
afterEach(() => setVerlaufAkteur(null));

const HEUTE = "2026-12-14";
const PROJEKT = { id: "pj1", titel: "Muster Strecke", lose: [{ id: "los_A", projektNr: "M-1", zeitraum: { von: "2026-12-01", bis: "2027-12-31" },
  positionen: [{ nr: "01", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100, mengeNT: 0 }],
  abrufe: [{ ln: "LN 1", rechnungNr: "R-1", mengen: { "01": 80 } }], rechnungsSchluessel: [] }] };
const cockpit = async () => {
  await sSet(PROJEKTE_KEY, [PROJEKT]);
  await sSet("state:rechnreg", { stand: "", rows: [{ nr: "R-1", anr: "M-1", netto: 800, von: "2027-01-01" }] });
  await sSet(RECHNUNG_ZUORDNUNG_KEY, { k: { nr: "R-1", bestaetigt: true } });
  return lvCockpitLesen();
};
const PERSON = { art: "person", id: "ma-erfunden-1", name: "Erika Erfunden" };
const zeile = (ergebnis, { kategorie = "fahrerlaubnis", art = PFLICHT_ART.DOKUMENT, am = null, block = false, name = "Führerschein Beispiel" } = {}) => ({
  pflicht: { id: `p-${ergebnis}-${kategorie}-${am}`, art, nachweisVerlangt: { art, typName: name, kategorie }, frist: am ? { am } : null, blockierend: block },
  deckung: { ergebnis, blockierend: block } });
const OHNE_GELD = (x) => { const s = JSON.stringify(x); expect(s).not.toMatch(/€|EUR|\d+,\d{2}/); };

describe("① AUS", () => {
  it("clé concept éteinte (file allumée) : aucun constructeur ne bâtit", async () => {
    FILE();
    expect(conceptLvWaechterAn()).toBe(false);
    const d = await cockpit();
    expect(lvWaechterAusCockpit(d)).toBeNull();
    expect(lvWaechterKonstate([{ id: "lv-alarm:pj1:los_A:nachtrag:chefin", titel: "x" }], HEUTE)).toBeNull();
    expect(pflichtenDeckungKonstate({ objekt: PERSON, liste: [zeile(DECKUNG.FEHLT)] })).toBeNull();
  });
  it("le crochet de l'écran ne bâtit pas sans les clés de la file (clé concept seule)", () => {
    KARTE.an.add(LV_WAECHTER_SCHALTER);
    expect(sinneAn()).toBe(false);
    r(h(PflichtenDeckung, { objekt: PERSON, jetzt: new Date("2026-12-14T08:00:00"), quellen: { dokumentTypen: [{ id: "typ-fs", name: "Führerschein Beispiel", kategorie: "fahrerlaubnis", pflicht: true }], maDokumente: [], funktionen: [] }, nachweiseFuer: () => [] }));
    expect(AUFRUFE.length, "le crochet est posé…").toBe(1);
    expect(AUFRUFE[0].name).toBe(pflichtenSinnName(PERSON));   // …mais useSinnMelden ne bâtit rien tant que sinneAn() est faux (assistenten.js)
  });
});

describe("② LV-Wächter", () => {
  it("un constat par Los en alarme ; titulaires de la cloche ; Frist +7 ; ni montant ni texte de cloche", async () => {
    ALLE();
    const d = await cockpit();
    const k = lvWaechterAusCockpit(d, new Date(`${HEUTE}T10:00:00Z`));
    expect(k.map((x) => x.daten.los).sort(), "le Los et la somme totale du projet, comme la cloche").toEqual(["gesamt", "los"]);
    for (const x of k) {
      expect(x).toMatchObject({ regel: "lv_waechter", objekt_art: "projekt", katalog_id: "639043d34e", frist: "2026-12-21",
        inhaber: ["chefin", "projektmanager"], daten: { stand: "nachtrag" } });
      expect(x.id).toMatch(/^los:[0-9a-f]{8,}:nachtrag$/);
      expect(x.objekt_ref).not.toContain("pj1");
    }
    expect(new Set(k.map((x) => x.id)).size).toBe(2);
    expect(k.find((x) => x.daten.los === "los").titel).toBe("LV-Wächter · Muster Strecke · Los M-1: ≤ 25 % Rest — Nachtrag beantragen");
    OHNE_GELD(k);
  });
  it("aucune alarme → liste vide (le serveur ferme le fait d'hier) ; source absente → null", async () => {
    ALLE();
    expect(lvWaechterKonstate([], HEUTE)).toEqual([]);
    expect(lvWaechterAusCockpit(null)).toBeNull();
    expect(lvWaechterKonstate([{ id: "autre:x", titel: "y" }], HEUTE)).toEqual([]);
  });
});

describe("③ Pflichten-Deckung", () => {
  it("UN constat par Mitarbeiter : nombre, Frist la plus proche, sperrend → rot ; ni nom ni type de pièce", () => {
    ALLE();
    const k = pflichtenDeckungKonstate({ objekt: PERSON, liste: [
      zeile(DECKUNG.FEHLT, { am: "2027-01-10" }), zeile(DECKUNG.ABGELAUFEN, { am: "2026-12-20", block: true, kategorie: "schulung" }),
      zeile(DECKUNG.GEDECKT), zeile(DECKUNG.NICHT_BEWERTET), zeile(DECKUNG.ZU_PRUEFEN)] });
    expect(k).toHaveLength(1);
    expect(k[0]).toMatchObject({ regel: "pflichten_deckung", objekt_art: "person", katalog_id: "7e81e79718", frist: "2026-12-20",
      schwere: "rot", inhaber: ["verwaltung"], daten: { anzahl: 2, stand: DECKUNG.ABGELAUFEN } });
    expect(k[0].titel).toBe("Pflichten-Deckung · 2 Pflichten nicht gedeckt · sperrend");
    const s = JSON.stringify(k);
    expect(s).not.toContain("Erika"); expect(s).not.toContain("ma-erfunden-1"); expect(s).not.toContain("Führerschein");
  });
  it("une pièce médicale (ou sans catégorie, jugée au serveur) ne part jamais ; tout couvert → []", () => {
    ALLE();
    expect(pflichtenDeckungKonstate({ objekt: PERSON, liste: [zeile(DECKUNG.FEHLT, { kategorie: "medizinisch", name: "G25-Untersuchung Beispiel" }), zeile(DECKUNG.FEHLT, { kategorie: "" })] })).toEqual([]);
    expect(pflichtenDeckungKonstate({ objekt: PERSON, liste: [zeile(DECKUNG.GEDECKT)] })).toEqual([]);
    expect(pflichtenDeckungKonstate({ objekt: PERSON, liste: null })).toBeNull();
    const eins = pflichtenDeckungKonstate({ objekt: PERSON, liste: [zeile(DECKUNG.FEHLT)] });
    expect(eins[0]).toMatchObject({ schwere: "orange", titel: "Pflichten-Deckung · 1 Pflicht nicht gedeckt", frist: null });
  });
  it("un émetteur par Mitarbeiter (le dossier d'un autre ne ferme pas le premier)", () => {
    const a = pflichtenSinnName(PERSON), b = pflichtenSinnName({ ...PERSON, id: "ma-erfunden-2" });
    expect(a).toMatch(/^pflichten_[0-9a-f]{8,}$/); expect(b).toMatch(/^pflichten_[0-9a-f]{8,}$/);
    expect(a).not.toBe(b);
    expect(a.length).toBeLessThanOrEqual(60);
  });
});

describe("④ branchés dans les écrans existants", () => {
  it("PflichtenDeckung publie SES lignes, sous son émetteur", () => {
    ALLE();
    r(h(PflichtenDeckung, { objekt: PERSON, jetzt: new Date("2026-12-14T08:00:00"),
      quellen: { dokumentTypen: [{ id: "typ-fs", name: "Führerschein Beispiel", kategorie: "fahrerlaubnis", pflicht: true }], maDokumente: [], funktionen: [] }, nachweiseFuer: () => [] }));
    const a = AUFRUFE.find((x) => x.name === pflichtenSinnName(PERSON));
    expect(a).toBeTruthy();
    expect(a.quelle.objekt).toBe(PERSON);
    const k = a.bauen(a.quelle);
    expect(k).toHaveLength(1);
    expect(k[0].daten.anzahl).toBe(1);
  });
  it("LvWaechter : le sens est posé sur la source déjà lue, sans planificateur neuf ; imports dans le code", () => {
    const w = readFileSync(new URL("../../modules/projekte/components/LvWaechter.jsx", import.meta.url), "utf8");
    expect(w).toContain("useSinnMelden(LV_SINN_NAME, lvWaechterAusCockpit, aktiv && q.isSuccess && q.data ? q.data : null);");
    const code = w.split("\n").map((z) => z.replace(/\/\/.*$/, "")).join("\n");
    expect(code).toContain('import { useSinnMelden } from "../../zwillingZustand/assistenten.js";');
    expect(code).toContain('import { lvWaechterAusCockpit, LV_SINN_NAME } from "../lvWaechterSinn1214.js";');
    expect(w).not.toMatch(/setInterval|setTimeout|cron/);
    expect(LV_SINN_NAME).toBe("lv_waechter");
  });
});

describe("⑤ la charge envoyée", () => {
  it("zwilling_fakten_melden reçoit l'émetteur et des faits sans montant", async () => {
    ALLE();
    const d = await cockpit();
    const rpc = vi.fn(async () => ({ neu: 1 }));
    await assistentAbgleichen(LV_SINN_NAME, lvWaechterAusCockpit(d, new Date(`${HEUTE}T10:00:00Z`)), { rpc });
    expect(rpc).toHaveBeenCalledTimes(1);
    const [fn, args] = rpc.mock.calls[0];
    expect(fn).toBe("zwilling_fakten_melden");
    expect(args.p_quelle).toBe("assistent");
    expect(args.p_herkunft).toEqual(["lv_waechter"]);
    expect(args.p_fakten[0].id).toMatch(/^lv_waechter:los:/);
    for (const f of args.p_fakten) expect(f.id).toMatch(/^[a-z0-9_:.#|-]{3,200}$/);
    OHNE_GELD(args);
  });
});
