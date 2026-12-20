// V2-RACCORD R3 (LISTE-RESTE-V2-1218 §B) — les sources et le temps à l'écran : 6 états, heure de lecture, S−1 / S+1,
// « Neu lesen » ; clé concept:v2_quellen_zeit_1218 AUS = bandeau identique.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, appStandTeilMelden, appStandZeiten, appStand, _appStandLeeren } from "../appStand.js";
import { v2ZusatzMelden, _zusatzLeeren, zusatzZuletzt, NEU_LESEN_MS } from "../zusatz.js";
import { quellenZeit, nachbarWochen, uhrText, V2_QUELLEN_ZEIT, FELD_JE_QUELLE, RECHT_JE_QUELLE } from "../quellenZeit.js";
import { QUELLEN } from "../quellen.js";
import { echtLesen } from "../echt.js";
import { QuellenBand } from "../QuellenBand.jsx";
import { aktuellerLeser } from "../sicht.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { echtStand, echtWoche } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";

const WURZEL = process.cwd();
const AN = () => true;
const T0 = Math.floor(Date.UTC(2026, 11, 15, 7, 30) / 60000);   // 15.12. 08:30 Berlin
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _zusatzLeeren(); });
const vorwoche = () => ({ ...echtWoche(), tag: "KW50-2026", monday: "2026-12-07T11:00:00.000Z" });
const folgewoche = () => ({ ...echtWoche(), tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z" });

describe("① les 6 états, par source", () => {
  alsProfil("einsatzleiter");
  const lesen = (s) => echtLesen(s, { heute: "2026-12-15" });
  it("le registre entier est couvert (champ du relais et droit)", () => {
    for (const q of QUELLEN) expect(FELD_JE_QUELLE[q.name], q.name).toBeTruthy();
    for (const k of Object.keys(RECHT_JE_QUELLE)) expect(QUELLEN.some((q) => q.name === k), k).toBe(true);
  });
  it("gelesen avec l'heure ; nicht gelesen sans heure (« nicht gemessen ») ; Wochenplan sans S−1/S+1 → teilweise", () => {
    alsProfil("einsatzleiter");
    const s = echtStand();
    const q = lesen(s);
    const z = quellenZeit(q.a, { zeiten: { sd: T0, weeks: T0 }, weeks: s.weeks, von: q.von, L: aktuellerLeser() });
    const zeile = (n) => z.zeilen.find((x) => x.quelle === n);
    expect(zeile("Stammdaten").zustand).toBe("gelesen");
    expect(zeile("Stammdaten").text).toBe("Stammdaten: gelesen · Stand 15.12. 08:30");
    expect(zeile("Wochenplan").zustand).toBe("teilweise");
    expect(zeile("Material").zustand).toBe("nicht gelesen");
    expect(zeile("Material").text).toBe("Material: nicht gelesen · Stand nicht gemessen");
    expect(z.wochen.text).toBe("Vorwoche 07.12.–13.12.: nicht gelesen · Folgewoche 21.12.–27.12.: nicht gelesen");
    expect(z.gueltigkeit).toMatch(/nicht festgelegt/);
    expect(z.zeilen.some((x) => x.zustand === "widerspruch")).toBe(false);   // aucun détecteur : jamais affirmé
  });
  it("S−1 et S+1 lues → Wochenplan gelesen", () => {
    alsProfil("einsatzleiter");
    const s = echtStand(); s.weeks = [vorwoche(), ...s.weeks, folgewoche()];
    const q = lesen(s);
    const z = quellenZeit(q.a, { zeiten: { weeks: T0 }, weeks: s.weeks, von: q.von, L: aktuellerLeser() });
    expect(z.zeilen.find((x) => x.quelle === "Wochenplan").zustand).toBe("gelesen");
    expect(nachbarWochen(s.weeks, "2026-12-14")).toEqual({ vorwoche: { von: "2026-12-07", bis: "2026-12-13", gelesen: true }, folgewoche: { von: "2026-12-21", bis: "2026-12-27", gelesen: true } });
  });
  it("veraltet seulement avec une durée de validité donnée", () => {
    alsProfil("einsatzleiter");
    const s = echtStand();
    const q = lesen(s);
    const z = quellenZeit(q.a, { zeiten: { sd: T0 }, weeks: s.weeks, von: q.von, L: aktuellerLeser(), jetzt: T0 + 120, maxAlter: { Stammdaten: 60 } });
    expect(z.zeilen.find((x) => x.quelle === "Stammdaten").zustand).toBe("veraltet");
    expect(z.gueltigkeit).toBeNull();
    const ok = quellenZeit(q.a, { zeiten: { sd: T0 }, weeks: s.weeks, von: q.von, L: aktuellerLeser(), jetzt: T0 + 30, maxAlter: { Stammdaten: 60 } });
    expect(ok.zeilen.find((x) => x.quelle === "Stammdaten").zustand).toBe("gelesen");
  });
  it("nicht erlaubt : source d'un domaine sans droit — ni heure ni détail", () => {
    alsProfil("mitarbeiter");
    const s = echtStand();
    const q = lesen(s);
    const z = quellenZeit(q.a, { zeiten: { fuhrpark: T0 }, weeks: s.weeks, von: q.von, L: aktuellerLeser() });
    const f = z.zeilen.find((x) => x.quelle === "Fahrzeuge");
    expect(f.zustand).toBe("nicht erlaubt");
    expect(f.um).toBeNull();
    expect(f.text).toBe("Fahrzeuge: nicht erlaubt");
    // sans lecteur : rien n'est « erlaubt »
    expect(quellenZeit(q.a, { L: null }).zeilen.every((x) => x.zustand === "nicht erlaubt")).toBe(true);
  });
  it("plusieurs champs : la lecture la plus ancienne compte (dossier = pièces + types)", () => {
    alsProfil("chefin");   // le dossier demande Verwaltung / Personalakte
    const q = lesen({ ...echtStand(), maDokumente: [], dokumentTypen: [] });
    const z = quellenZeit(q.a, { zeiten: { maDokumente: T0 + 10, dokumentTypen: T0 }, L: aktuellerLeser() });
    expect(z.zeilen.find((x) => x.quelle === "Mitarbeiter-Dokumente").um).toBe(T0);
    expect(uhrText(null)).toBe("nicht gemessen");
  });
});

describe("② l'heure de lecture tenue par le relais", () => {
  it("chaque champ reçoit l'heure de SA référence ; même référence → heure gardée", () => {
    const s = echtStand();
    appStandMelden(s, { an: AN, jetzt: () => T0 });
    expect(appStandZeiten().weeks).toBe(T0);
    expect(appStandZeiten().sd).toBe(T0);
    const z1 = appStandZeiten();
    appStandMelden({ ...s, verf: { ...s.verf } }, { an: AN, jetzt: () => T0 + 5 });
    expect(appStandZeiten().verf).toBe(T0 + 5);
    expect(appStandZeiten().weeks).toBe(T0);
    expect(appStandZeiten()).not.toBe(z1);
    appStandTeilMelden({ material: { inventar: [], bewegungen: [] } }, { an: AN, jetzt: () => T0 + 9 });
    expect(appStandZeiten().material).toBe(T0 + 9);
    const z2 = appStandZeiten();
    appStandTeilMelden({ material: appStand().material }, { an: AN, jetzt: () => T0 + 20 });
    expect(appStandZeiten()).toBe(z2);
  });
  it("clé des données réelles AUS : rien déposé, aucune heure", () => {
    appStandMelden(echtStand(), { an: () => false, jetzt: () => T0 });
    expect(appStandZeiten()).toEqual({});
  });
});

describe("③ « Neu lesen » passe la limite des 5 min, jamais deux lectures à la fois", () => {
  it("sofort", async () => {
    const lesen = async () => null;
    let t = 1_000_000;
    await v2ZusatzMelden(lesen, { an: AN, jetzt: () => t });
    t += 1000;
    expect(v2ZusatzMelden(lesen, { an: AN, jetzt: () => t })).toBe(false);   // < 5 min : rien
    const p = v2ZusatzMelden(lesen, { an: AN, jetzt: () => t, sofort: true });
    expect(p).toBeInstanceOf(Promise);
    expect(v2ZusatzMelden(lesen, { an: AN, jetzt: () => t, sofort: true })).toBe(p);   // en cours : la même lecture
    await p;
    expect(zusatzZuletzt()).toBe(t);
    expect(NEU_LESEN_MS).toBe(300000);
  });
});

describe("④ l'écran", () => {
  const html = () => r(h(QuellenBand));
  it("clé AUS : le bandeau d'avant (gelesen / nicht gelesen), sans heure ni bouton", () => {
    alsProfil("einsatzleiter");
    schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an" }));
    appStandMelden(echtStand(), { an: AN, jetzt: () => T0 });
    const x = html();
    expect(x).toContain("data-v2-quellen=");
    expect(x).not.toContain("data-v2-quellen-zeit");
    expect(x).not.toContain("data-v2-neu-lesen");
    expect(x).toContain("Wochenplan: gelesen");
  });
  it("clé AN : états, heures, semaines voisines, « Neu lesen »", () => {
    alsProfil("einsatzleiter");
    schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an", [V2_QUELLEN_ZEIT]: "an" }));
    appStandMelden(echtStand(), { an: AN, jetzt: () => T0 });
    const x = html();
    expect(x).toContain("data-v2-quellen-zeit");
    expect(x).toContain("Wochenplan: teilweise · Stand 15.12. 08:30");
    expect(x).toContain('data-zustand="nicht gelesen"');
    expect(x).toContain("data-v2-nachbarwochen");
    expect(x).toContain("Vorwoche 07.12.–13.12.: nicht gelesen");
    expect(x).toContain("data-v2-neu-lesen");
    expect(x).toContain("Neu lesen");
  });
  it("sans droit plan : le refus, rien d'autre", () => {
    alsProfil("mitarbeiter");
    schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an", [V2_QUELLEN_ZEIT]: "an" }));
    appStandMelden(echtStand(), { an: AN, jetzt: () => T0 });
    const x = html();
    expect(aktuellerLeser().darf.plan).toBe(false);
    expect(x).toContain("data-v2-verweigert");
    expect(x).not.toContain("data-v2-quellen-zeit");
  });
});

describe("⑤ gardes", () => {
  it("quellenZeit.js : pur, sans paie ; textes sans <select>, sans px, sans « h »", () => {
    const x = reinheit(path.join(WURZEL, "src/modules/v2/anschluss/quellenZeit.js"));
    expect(x.verboten).toEqual([]);
    expect(x.dateien.filter((d) => /lohn|woche\.js|vertretungQuelle|AbwesenheitenView/.test(d))).toEqual([]);
    for (const f of ["quellenZeit.js", "QuellenBand.jsx"]) {
      const s = fs.readFileSync(path.join(WURZEL, "src/modules/v2/anschluss", f), "utf8");
      expect(s, f).not.toMatch(/<select|createElement\(["']select/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d(\.\d+)?px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b(?![-\w])/);
    }
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/v2/anschluss/quellenZeit.js"), "utf8")).not.toMatch(/Date\.now/);   // aucune horloge
  });
  it("la fiche de la clé existe", () => {
    expect(fs.existsSync(path.join(WURZEL, "docs/schalter/concept-v2-quellen-zeit-1218.md"))).toBe(true);
  });
});
