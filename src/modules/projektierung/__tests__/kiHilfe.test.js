// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA KI-HILFE (option, éteinte)
//  ① par défaut : AUCUN appel réseau (fetch espionné), aucune proposition ;
//  ② allumée : seules les rubriques ouvertes, des valeurs jugées ;
//  ③ ce qui part est restreint et noirci ;
//  ④ accepter une proposition = `korrigieren`, tracé « Vorschlag der KI übernommen ».
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { siplaModell } from "../siplaModell.js";
import { lesebericht } from "../lesebericht.js";
import { dossierAnlegen, modellMitKorrekturen } from "../dossier.js";
import {
  KI_ANBIETER_AUS, KI_DATENSCHUTZ_SATZ, KI_VERMERK, kiAnbieterMitAufruf, kiAnfrage, kiErlaubt, kiVorschlaege, schwaerzen, vorschlagUebernehmen,
} from "../kiHilfe.js";
import { setSmartSchalterLeser } from "../../smart/schalter.js";
import { schulfall } from "./siplaFixture.js";

const akteur = { id: "u1", name: "Planer Banc" };
// ngl1 : deux mesures cochées → « unsicher », ouverte à la KI.
const modell = siplaModell(schulfall({ ngl1: { massnahme: [4, 5] } }), { mitLesung: true });
const bericht = lesebericht(modell);
const seitenText = [{ seite: 2, text: "Fachautor: Erika Beispiel\n5 [X] Sicherungsposten mit Handschalter\nTel. 0123 456 7890" }, { seite: 4, text: "2.10 Lage des Sicherheitsraums" }];
const AN = { ki: { an: true } };

afterEach(() => { vi.restoreAllMocks(); setSmartSchalterLeser(null); });

describe("① éteinte par défaut", () => {
  it("fournisseur « aus », maison sans réglage : [] et pas un seul fetch", async () => {
    const netz = vi.spyOn(globalThis, "fetch").mockImplementation(() => { throw new Error("réseau interdit"); });
    expect(await kiVorschlaege({ seitenText, modell, lesebericht: bericht })).toEqual([]);
    expect(await kiVorschlaege({ seitenText, modell, lesebericht: bericht }, KI_ANBIETER_AUS, { haus: AN })).toEqual([]);
    expect(netz).not.toHaveBeenCalled();
  });
  it("un fournisseur branché ne part pas tant que la maison n'a pas allumé (ni si smart.kein_modell)", async () => {
    const aufruf = vi.fn(async () => ({ data: { vorschlaege: [] } }));
    const anbieter = kiAnbieterMitAufruf(aufruf);
    expect(await kiVorschlaege({ seitenText, modell, lesebericht: bericht }, anbieter, { haus: {} })).toEqual([]);
    expect(await kiVorschlaege({ seitenText, modell, lesebericht: bericht }, anbieter, { haus: { ki: { an: "ja" } } })).toEqual([]);
    setSmartSchalterLeser(() => ({ "smart.kein_modell": "ein" }));
    expect(kiErlaubt(AN)).toBe(false);
    expect(await kiVorschlaege({ seitenText, modell, lesebericht: bericht }, anbieter, { haus: AN })).toEqual([]);
    expect(aufruf).not.toHaveBeenCalled();
    expect(kiAnbieterMitAufruf(null)).toBe(KI_ANBIETER_AUS);
  });
});

describe("② allumée : des propositions, jamais une écriture", () => {
  it("seules les rubriques ouvertes, des valeurs valides, une par champ", async () => {
    const aufruf = vi.fn(async () => ({ data: { vorschlaege: [
      { feld: "gleise.ngl1.massnahme", wertVorschlag: "5", begruendung: "Kästchen 5 angekreuzt", seite: 2 },
      { feld: "gleise.ngl1.massnahme", wertVorschlag: 4, begruendung: "doppelt", seite: 2 },
      { feld: "gleise.agl1.massnahme", wertVorschlag: 2, begruendung: "sicher gelesen : refusé", seite: 2 },
      { feld: "gleise.ngl1.vArbeitKmh", wertVorschlag: -3 },
      { feld: "kopf.nummer", wertVorschlag: 1 },
    ] } }));
    const vor = JSON.stringify(modell);
    const v = await kiVorschlaege({ seitenText, modell, lesebericht: bericht }, kiAnbieterMitAufruf(aufruf), { haus: AN });
    expect(v).toEqual([{ feld: "gleise.ngl1.massnahme", wertVorschlag: 5, begruendung: "Kästchen 5 angekreuzt", seite: 2 }]);
    expect(JSON.stringify(modell)).toBe(vor);
    expect(aufruf).toHaveBeenCalledTimes(1);
  });
  it("un fournisseur en erreur ou trop lent : []", async () => {
    const kaputt = { name: "x", aktiv: true, vorschlagen: async () => { throw new Error("kaputt"); } };
    expect(await kiVorschlaege({ seitenText, modell, lesebericht: bericht }, kaputt, { haus: AN })).toEqual([]);
    const langsam = kiAnbieterMitAufruf(() => new Promise(() => {}), { zeitlimitMs: 5 });
    expect(await kiVorschlaege({ seitenText, modell, lesebericht: bericht }, langsam, { haus: AN })).toEqual([]);
  });
});

describe("③ ce qui partirait", () => {
  it("seulement les pages des rubriques ouvertes, noms et numéros noircis", () => {
    const a = kiAnfrage({ seitenText, lesebericht: bericht });
    expect(a.felder.map((f) => f.feld)).toContain("gleise.ngl1.massnahme");
    expect(a.text).toContain("Seite 2");
    expect(a.text).not.toContain("Seite 4");
    expect(a.text).not.toContain("Erika");
    expect(a.text).not.toContain("456 7890");
    expect(schwaerzen("mail an x.y@example.org")).toBe("mail an […]");
    expect(kiAnfrage({ seitenText, lesebericht: lesebericht(siplaModell(schulfall(), { mitLesung: true })) })).toBeNull();
  });
  it("la phrase de protection des données dit que les textes quittent l'appareil et qu'il y a des noms", () => {
    expect(KI_DATENSCHUTZ_SATZ).toMatch(/^Mit der KI-Hilfe verlassen Texte des Sicherungsplans dieses Gerät/);
    expect(KI_DATENSCHUTZ_SATZ).toMatch(/Namen/);
  });
});

describe("④ accepter une proposition", () => {
  it("passe par `korrigieren` et laisse la trace « Vorschlag der KI übernommen »", () => {
    const d = dossierAnlegen({ id: "d1", modell, akteur, zeit: "2026-11-16T10:00:00Z" }).dossier;
    const r = vorschlagUebernehmen(d, { feld: "gleise.ngl1.massnahme", wertVorschlag: 5, begruendung: "Kästchen 5", seite: 2 }, { akteur, zeit: "2026-11-16T10:05:00Z" });
    expect(r.fehler).toBeUndefined();
    expect(r.dossier.korrekturen.ngl1.massnahme.wert).toBe(5);
    expect(r.dossier.spur.at(-1)).toMatchObject({ aktion: "korrigiert", gleis: "ngl1", feld: "massnahme", wert: 5, quelle: "ki", vermerk: KI_VERMERK, seite: 2 });
    expect(modellMitKorrekturen(r.dossier.modell, r.dossier.korrekturen).gleise.find((g) => g.art === "ngl" && g.nr === 1).massnahme).toBe(5);
    expect(vorschlagUebernehmen(d, { feld: "kopf.nummer", wertVorschlag: 1 }, { akteur, zeit: "x" }).fehler).toBe("feld_unbekannt");
    expect(vorschlagUebernehmen(d, { feld: "gleise.ngl1.massnahme", wertVorschlag: 5 }, { akteur: null, zeit: "x" }).fehler).toBe("akteur_fehlt");
  });
});
