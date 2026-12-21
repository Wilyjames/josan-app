// ============================================================
//  T02 (12.11.2026, M1.ba-05) — Schaden / Unfall sur TOUT véhicule que le MA a utilisé
//  (pool, Fahrgemeinschaft), avec photo et date. Magasin en mémoire (setDemo). DONNÉES INVENTÉES.
//  ① véhicule du pool (utilisé par PV, jamais attribué) accepté ; ② photo reliée (fotoId + Verlauf) ;
//  ③ date passée acceptée, date future refusée, > 7 jours sans motif refusée, avec motif acceptée ;
//  ④ véhicule jamais utilisé : refusé (client ; le serveur au banc PGlite voisin) ;
//  ⑤ le bus de la Fahrgemeinschaft compte comme utilisé ; ⑥ interrupteur éteint = aucun bouton.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { genutzteFahrzeuge, SCHADEN_TEXTE } from "../../modules/fuhrpark/schadenMelden.js";
import SchadenMelden from "../../modules/fuhrpark/components/SchadenMelden.jsx";

const ETAT = () => ({
  fahrzeuge: [
    { id: "F-POOL", kennzeichen: "B-PL 1", name: "Pool-Caddy", typ: "auto", status: "verfuegbar", mitarbeiterId: null, tuevBis: "2030-01-01" },
    { id: "F-FG", kennzeichen: "B-FG 2", name: "FG-Bus", typ: "bus", status: "verfuegbar", mitarbeiterId: "M9", tuevBis: "2030-01-01" },
    { id: "F-FREMD", kennzeichen: "B-FR 3", name: "Fremd", typ: "auto", status: "verfuegbar", mitarbeiterId: "M7", tuevBis: "2030-01-01" }],
  zuordnungen: [], einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 }, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: {}, dokumente: [], fahrzeugAnfragen: [],
  protokolle: [
    { id: "pv-1", fahrzeugId: "F-POOL", maId: "M1", maName: "P-Bank-Ali", art: "uebernahme", km: 1000, ts: "2026-11-03T07:00:00Z" },
    { id: "pv-2", fahrzeugId: "F-POOL", maId: "M1", maName: "P-Bank-Ali", art: "rueckgabe", km: 1200, ts: "2026-11-05T16:00:00Z" }],
});
const FG = { fahrgemeinschaften: [{ id: "fg-1", datum: "2026-11-10", fahrzeugId: "F-FG", fahrerId: "M9", fahrerName: "P-Bank-Fahrer", plaetze: 3, mitfahrer: [{ maId: "M1", name: "P-Bank-Ali" }] }] };
const JETZT = new Date();
const vorTagen = (n) => new Date(JETZT.getTime() - n * 86400000).toISOString();
const melden = (x = {}) => fuhrparkRepository.schadenMelden({ fahrzeugId: "F-POOL", maId: "M1", maName: "P-Bank-Ali", art: "unfall",
  beschreibung: "Parkrempler hinten", zeitpunkt: vorTagen(1), ort: "Parkplatz Baustelle", fotoId: "foto-t02", ...x });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "P-Bank-Ali", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "M1" });
  await sSet(FUHRPARK_KEY, ETAT());
  await sSet("state:fahrgemeinschaften", FG);
});

describe("T02 · la porte", () => {
  it("① véhicule du pool (utilisé par PV) accepté, même cycle que la panne", async () => {
    const e = await melden();
    expect(e).toMatchObject({ fahrzeugId: "F-POOL", typ: "panne", schadenArt: "unfall", panneStatus: "gemeldet", meldungMaId: "M1", ort: "Parkplatz Baustelle" });
    expect((await sGet(FUHRPARK_KEY, null)).ereignisse).toHaveLength(1);
  });
  it("② la photo est reliée (fotoId et Verlauf)", async () => {
    const e = await melden();
    expect(e.fotoId).toBe("foto-t02");
    expect((await verlaufListe()).find((v) => v.aktion === "panne_gemeldet").dateien).toEqual(["foto-t02"]);
  });
  it("③ date passée acceptée (datum = ce jour-là), future refusée, > 7 jours sans motif refusée", async () => {
    const z = vorTagen(3); const e = await melden({ zeitpunkt: z });
    expect(e.zeitpunkt).toBe(z);
    await expect(melden({ zeitpunkt: new Date(JETZT.getTime() + 3600000).toISOString() })).rejects.toThrow(SCHADEN_TEXTE.zukunft);
    await expect(melden({ zeitpunkt: vorTagen(10) })).rejects.toThrow(SCHADEN_TEXTE.zuAlt);
    const alt = await melden({ zeitpunkt: vorTagen(10), spaetGrund: "erst jetzt bemerkt", beschreibung: "Delle Tür" });
    expect(alt.spaetGrund).toBe("erst jetzt bemerkt");
  });
  it("④ véhicule jamais utilisé : refusé, rien écrit", async () => {
    await expect(melden({ fahrzeugId: "F-FREMD" })).rejects.toThrow(SCHADEN_TEXTE.nichtGenutzt);
    expect((await sGet(FUHRPARK_KEY, null)).ereignisse).toHaveLength(0);
  });
  it("⑤ le bus de la Fahrgemeinschaft compte comme utilisé", async () => {
    expect(genutzteFahrzeuge({ fp: ETAT(), fahrgemeinschaften: FG.fahrgemeinschaften, ma: { id: "M1", name: "P-Bank-Ali" } }).sort()).toEqual(["F-FG", "F-POOL"]);
    const e = await melden({ fahrzeugId: "F-FG", art: "schaden" });
    expect(e.schadenArt).toBe("schaden");
  });
});

describe("T02 · l'écran", () => {
  const peint = (p) => renderToStaticMarkup(createElement(SchadenMelden, { fp: ETAT(), fahrgemeinschaften: FG.fahrgemeinschaften, me: { id: "M1", name: "P-Bank-Ali" }, ...p }));
  it("⑥ interrupteur éteint : aucun bouton ; allumé : « Schaden / Unfall melden »", () => {
    expect(peint({ an: false })).toBe("");
    expect(peint({ an: true })).toContain("Schaden / Unfall melden");
  });
});
