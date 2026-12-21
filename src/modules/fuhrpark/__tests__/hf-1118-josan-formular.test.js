// ------------------------------------------------------------
//  HF-FUHRPARK-ÜBERGABE (18.11.2026) — LE FORMULAIRE PAPIER JOSAN, sous
//  `fuhrpark:protokoll_josan_formular` (AUS par défaut). Données inventées.
//   ① les textes = la RÉFÉRENCE du dépôt, caractère par caractère (le texte
//      attendu vient du fichier, jamais des constantes du code)
//   ② la PORTE refuse sans les cases obligatoires (pas seulement le bouton)
//   ③ les confirmations, la version et l'heure sont enregistrées ; les
//      protocoles anciens restent lisibles et valides
//   ④ AUS : la saisie et la porte d'aujourd'hui
//   ⑤ la feuille : AUS = celle d'avant ; AN = le papier, cases non cochées,
//      signature fermée ; ⑥ le PDF : la page porte le protocole
// ------------------------------------------------------------
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import * as J from "../josanFormular.js";
import { josanSeite, josanPdfBauen } from "../josanPdf.js";
import { letzteBewegung } from "../fahrzeugAkte.js";

// ---------- la référence, lue et découpée ----------
const REF = readFileSync("docs/fuhrpark/uebergabeprotokoll-referenz-1118.txt", "utf8").replace(/\r/g, "");
const teil = (name) => {
  const i = REF.indexOf(`[${name}]\n`);
  expect(i, `rubrique [${name}] dans la référence`).toBeGreaterThan(-1);
  const rest = REF.slice(i + name.length + 3);
  const j = rest.search(/\n\[[A-Z0-9_]+\]\n/);
  return (j < 0 ? rest : rest.slice(0, j)).split("\n").filter((l) => l !== "");
};
const unescape = (h) => h.replace(/<!-- -->/g, "").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

afterEach(() => { J.josanFormularSetzen(null); vi.restoreAllMocks(); });

describe("① les textes = la référence, caractère par caractère", () => {
  it("la référence nomme sa source et ne porte aucun Kennzeichen", () => {
    expect(REF.split("\n")[0]).toBe("Quelle : Papierformular Josan GmbH, Foto des Inhabers 18.11.2026 (transkribiert durch M6)");
    expect(REF).not.toMatch(/\b[A-ZÄÖÜ]{1,3}-[A-Z]{1,2} ?\d{1,4}\b/);
  });
  it("§6 Haftung, Sauberkeit, Führerschein, Schluss", () => {
    const [titel, haftung, sauberkeit, fuehrerschein, schluss, ...mehr] = teil("6");
    expect(mehr).toEqual([]);
    expect(J.ABSCHNITT_6.titel).toBe(titel);
    expect(J.ABSCHNITT_6.haftung).toBe(haftung);
    expect(J.ABSCHNITT_6.sauberkeitFett + J.ABSCHNITT_6.sauberkeit).toBe(sauberkeit);
    expect(J.ABSCHNITT_6.sauberkeitFett).toBe("Sauberkeit bei Übergabe und Rückgabe:");
    expect(J.ABSCHNITT_6.fuehrerscheinFett + J.ABSCHNITT_6.fuehrerschein).toBe(fuehrerschein);
    expect(J.ABSCHNITT_6.fuehrerscheinFett).toBe("Führerschein:");
    expect(J.ABSCHNITT_6.schluss).toBe(schluss);
  });
  it("en-tête, titres, rubriques 1 à 5, signatures, pied, cases, version", () => {
    expect([J.KOPF.firma, J.KOPF.adresse, J.KOPF.kontakt]).toEqual(teil("KOPF"));
    expect([J.TITEL.uebernahme, J.UNTERTITEL]).toEqual(teil("TITEL"));
    expect([J.TITEL.rueckgabe]).toEqual(teil("TITEL_RUECKGABE"));
    const a1 = J.ABSCHNITT_1; expect([a1.titel, a1.datum, a1.ort, a1.rueckgabe, a1.empfaenger, a1.uebergeber]).toEqual(teil("1"));
    const a2 = J.ABSCHNITT_2;
    expect([a2.titel, a2.kennzeichen, a2.modell, a2.km, a2.fin, a2.tank, ...J.TANK_KRANZ.map((x) => x[1]), a2.schluessel]).toEqual(teil("2"));
    expect([J.ABSCHNITT_3.titel, J.ABSCHNITT_3.hinweis, ...J.ZUSTAND_STUFEN.map((x) => x[1]), ...J.ZUSTAND_ZEILEN.map((x) => x[1])]).toEqual(teil("3"));
    expect([J.ABSCHNITT_4.titel, ...J.AUSSTATTUNG.slice(0, 3).map((x) => x[1]), ...J.ZULASSUNG_ART.map((x) => x[1]), J.AUSSTATTUNG[3][1]]).toEqual(teil("4"));
    expect([J.ABSCHNITT_5.titel, J.ABSCHNITT_5.keine, J.ABSCHNITT_5.dokumentiert]).toEqual(teil("5"));
    expect([J.UNTERSCHRIFTEN.uebergeber, J.UNTERSCHRIFTEN.empfaenger]).toEqual(teil("UNTERSCHRIFTEN"));
    expect([J.FUSS]).toEqual(teil("FUSS"));
    expect(J.BESTAETIGUNGEN.map((x) => x[1])).toEqual(teil("BESTAETIGUNGEN"));
    expect([J.FORMULAR_VERSION]).toEqual(teil("VERSION"));
  });
  it("Rückgabe : « bei Übergabe » devient « bei Rückgabe » dans les intitulés 2 et 3", () => {
    expect(J.titelFuer("rueckgabe")).toEqual({ titel: "Fahrzeug-Rückgabeprotokoll", km: "Kilometerstand bei Rückgabe", zustand: "Fahrzeugzustand bei Rückgabe" });
    expect(J.titelFuer("uebernahme")).toEqual({ titel: "Fahrzeug-Übergabeprotokoll", km: "Kilometerstand bei Übergabe", zustand: "Fahrzeugzustand bei Übergabe" });
  });
});

// ---------- un formulaire rempli, inventé ----------
const ZUSTAND_OK = Object.fromEntries(J.ZUSTAND_ZEILEN.map(([k]) => [k, "ok"]));
const formular = (bestaetigt = { fuehrerschein: true, sauberkeit: true, haftung: true }, extra = {}) => ({
  version: J.FORMULAR_VERSION, bestaetigt, zustand: ZUSTAND_OK, ausstattung: { schluessel: true, warnweste: true },
  uebergabeort: "Betrieb", uebergeber: "Test-Fuhrpark", modell: "Testwagen", schluesselAnzahl: "2", ...extra });

describe("② ③ ④ la porte : protokollAnlegen", () => {
  const IN_TAGEN = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);
  beforeEach(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false); _resetDemo();
    setVerlaufAkteur({ name: "Test-Fuhrpark", rolle: "Fuhrpark" });
    await sSet(FUHRPARK_KEY, {
      fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-TS 700", name: "Testwagen", typ: "auto", tuevBis: IN_TAGEN(300), status: "verfuegbar", mitarbeiterId: null }],
      zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
      fuehrerscheine: { "ma-t": { nummer: "B-1", gueltigBis: IN_TAGEN(300), klassen: "B" } },
      protokolle: [{ id: "alt-1", fahrzeugId: "fz-1", kennzeichen: "XX-TS 700", art: "rueckgabe", maId: "ma-x", maName: "Alt Test", km: 100, tank: "voll", zustand: "gut", ts: "2026-10-01T08:00:00Z" }],
      dokumente: [], fahrzeugAnfragen: [], einstellungen: {} });
  });
  const anlegen = (extra = {}) => fuhrparkRepository.protokollAnlegen({ fahrzeugId: "fz-1", art: "uebernahme", maId: "ma-t", maName: "Test Mann",
    km: 1000, tank: "3/4", zustand: J.zustandText(formular()), bedingungen: J.ABSCHNITT_6.haftung, bedingungenOk: true, schaedenUebernahme: true,
    unterschriftId: "file:sig-t", wer: "Fuhrpark-Manager", rolle: "fuhrpark", ...extra });
  const protokolle = async () => (await fuhrparkRepository.uebersicht()).protokolle;

  it("② AN : sans formulaire, ou avec 2 cases sur 3, la PORTE refuse — et rien n'est écrit", async () => {
    J.josanFormularSetzen(true);
    await expect(anlegen()).rejects.toThrow(/Übergabeprotokoll vollständig/);
    await expect(anlegen({ formular: formular({ fuehrerschein: false, sauberkeit: true, haftung: true }) })).rejects.toThrow(/Führerschein im Original dabei, kein Fahrverbot/);
    await expect(anlegen({ formular: formular({ fuehrerschein: true, sauberkeit: true }) })).rejects.toThrow(/Haftung bei Schäden gelesen/);
    await expect(anlegen({ formular: formular(undefined, { version: "alt" }) })).rejects.toThrow(/Veraltete Fassung/);
    await expect(anlegen({ formular: formular(undefined, { zustand: { ...ZUSTAND_OK, reifen: undefined } }) })).rejects.toThrow(/jede Zeile ankreuzen/);
    expect((await protokolle()).map((p) => p.id)).toEqual(["alt-1"]);
  });
  it("③ AN : les confirmations, la version et l'heure sont posées sur la pièce ; l'ancienne reste valide", async () => {
    J.josanFormularSetzen(true);
    const r = await anlegen({ formular: formular(undefined, { pirate: "x" }) });
    expect(r.formular).toMatchObject({ version: "josan-uep-2026-11", bestaetigt: { fuehrerschein: true, sauberkeit: true, haftung: true }, uebergeber: "Test-Fuhrpark", schluesselAnzahl: 2 });
    expect(Date.parse(r.formular.bestaetigtUm)).toBeGreaterThan(Date.now() - 60000);
    expect(r.formular.pirate, "seuls les champs connus").toBeUndefined();
    const l = await protokolle();
    expect(l.find((p) => p.id === "alt-1").formular, "l'ancienne pièce n'est pas réécrite").toBeUndefined();
    expect(letzteBewegung(l, "fz-1").id).toBe(r.id);
  });
  it("③ AN, Rückgabe : Sauberkeit et Haftung suffisent (la personne qui rend ne reçoit pas de véhicule)", async () => {
    J.josanFormularSetzen(true);
    await anlegen({ formular: formular() });
    const r = await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "fz-1", art: "rueckgabe", maId: "ma-t", maName: "Test Mann", km: 1100, tank: "1/2",
      zustand: "x", unterschriftId: "file:sig-r", wer: "Fuhrpark-Manager", rolle: "fuhrpark", formular: formular({ sauberkeit: true, haftung: true }) });
    expect(r.formular.bestaetigt).toEqual({ fuehrerschein: false, sauberkeit: true, haftung: true });
  });
  it("④ AUS : la porte d'aujourd'hui — sans formulaire, la pièce passe ; un formulaire envoyé n'est pas posé", async () => {
    expect(J.josanFormularAn()).toBe(false);
    const a = await anlegen();
    expect(a.formular).toBeUndefined();
    await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "fz-1", art: "rueckgabe", maId: "ma-t", maName: "Test Mann", km: 1200, tank: "1/2", zustand: "x", unterschriftId: "file:sig-r2", wer: "Fuhrpark-Manager", rolle: "fuhrpark", formular: formular() });
    expect((await protokolle()).every((p) => p.formular === undefined)).toBe(true);
  });
});

describe("⑤ la feuille de saisie", () => {
  const fp = { protokolle: [], zuordnungen: [], fuehrerscheine: {}, protokollAnlegen: async () => ({}) };
  const fz = { id: "fz-1", kennzeichen: "XX-TS 700", name: "Testwagen", tuevBis: "2027-10-01", status: "verfuegbar" };
  const rendern = async (an) => {
    J.josanFormularSetzen(an);
    const { default: Sheet } = await import("../components/FahrzeugProtokollSheet.jsx");
    return unescape(renderToStaticMarkup(createElement(Sheet, { fahrzeug: fz, fp, mitarbeiter: [{ id: "ma-t", name: "Test Mann" }], wer: "Fuhrpark-Manager", rolle: "fuhrpark", toast: () => {}, onClose: () => {} })));
  };
  it("l'aiguillage vit DANS la feuille, après tous ses hooks ; points d'appel et chargement paresseux intacts", () => {
    const src = readFileSync("src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", "utf8").split("\n");
    const zeile = src.findIndex((l) => l.includes("if (josanAn) return createElement(JosanProtokollSheet,"));
    const letzterHook = Math.max(...src.map((l, i) => (/\buse(State|Ref|Effect|Memo|Callback)\(/.test(l) && i > 30 && i < zeile + 5 ? i : -1)));
    expect(zeile).toBeGreaterThan(letzterHook);
    expect(readFileSync("src/legacy/App.jsx", "utf8")).toContain('const FahrzeugProtokollSheet=faul(()=>import("../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx"));');
  });
  it("AUS : la feuille d'aujourd'hui", async () => {
    const html = await rendern(false);
    expect(html).toMatch(/Übernahme verbindlich unterschreiben/);
    expect(html).not.toMatch(/fz-josan-formular/);
  });
  it("AN : le papier — §6 mot pour mot, cases NON cochées, signature fermée, bouton refusé", async () => {
    const html = await rendern(true);
    expect(html).toMatch(/data-anker="fz-josan-formular"/);
    expect(html).toContain("Fahrzeug-Übergabeprotokoll");
    const [, haftung, sauberkeit, fuehrerschein, schluss] = teil("6");
    const text = html.replace(/<[^>]+>/g, "");
    for (const satz of [haftung, sauberkeit, fuehrerschein, schluss]) expect(text).toContain(satz);
    for (const k of ["fuehrerschein", "sauberkeit", "haftung"]) {
      const m = new RegExp(`data-anker="jf-bestaetigung-${k}"><input type="checkbox" name="jf-b-${k}"([^>]*)/>`).exec(html);
      expect(m, k).toBeTruthy();
      expect(m[1], `${k} n'est pas pré-cochée`).not.toMatch(/checked/);
    }
    expect(html).toMatch(/data-anker="jf-unterschrift-gesperrt"/);
    expect(html).toMatch(/<button type="button" class="btn-prim btn-prim-breit" data-anker="jf-unterschreiben" disabled=""/);
    for (const l of teil("UNTERSCHRIFTEN")) expect(text).toContain(l);
    expect(text).toContain(teil("FUSS")[0]);
  });
});

describe("⑥ le PDF", () => {
  const p = { id: "pv-1", fahrzeugId: "fz-1", kennzeichen: "XX-TS 700", art: "uebernahme", maId: "ma-t", maName: "Test Mann", km: 1000, tank: "3/4", ts: "2026-11-18T08:30:00Z",
    formular: { ...formular(), bestaetigtUm: "2026-11-18T08:29:00Z", schluesselAnzahl: 2, zulassungArt: "kopie" } };
  it("la page porte les parties, le véhicule, les cases et la version", () => {
    const S = josanSeite(p, { name: "Testwagen" });
    expect(S.titel).toBe("Fahrzeug-Übergabeprotokoll");
    expect(Object.fromEntries(S.a1)).toMatchObject({ "Empfangende Person / Mitarbeiter": "Test Mann", "Übergebende Person": "Test-Fuhrpark", "Übergabedatum / Uhrzeit": "18.11.2026, 09:30" });
    expect(Object.fromEntries(S.a2)).toMatchObject({ Kennzeichen: "XX-TS 700", "Kilometerstand bei Übergabe": "1000 km" });
    expect(S.tank).toBe("3/4");
    expect(S.bestaetigt.every(([, an]) => an)).toBe(true);
    expect(S.version).toBe("josan-uep-2026-11");
    const R = josanSeite({ ...p, art: "rueckgabe" });
    expect(R.titel).toBe("Fahrzeug-Rückgabeprotokoll");
    expect(Object.fromEntries(R.a1)["Übergebende Person"]).toBe("Test Mann");
  });
  it("le document A4 se construit (une page sans photos)", async () => {
    const doc = await josanPdfBauen(p, { name: "Testwagen" }, {});
    expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
    const fmt = doc.internal.pageSize;
    expect([Math.round(fmt.getWidth()), Math.round(fmt.getHeight())]).toEqual([210, 297]);
  });
});
