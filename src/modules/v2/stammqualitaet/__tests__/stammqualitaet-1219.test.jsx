// ============================================================
//  V2 · STAMMQUALITÄT (lot F14, 19.12) — « vom Büro zu erfassen ».
//  ① moteur : les quatre familles (Qualifikationen, Führerschein-Klasse, Fahrzeug-Typ, Mindestbestand) ; 15 articles
//    sur 16 sans Mindestbestand → 15 nommés ; source absente → « nicht gelesen », jamais 0 ; noms seulement pour le bureau.
//  ② clé AUS (absente, « aus », « AN », carte illisible) : null, aucun calcul → l'hôte identique à l'octet.
//  ③ clé AN : rendu, « Zur Fiche » ouvre la vue existante ; sans hôte capable d'ouvrir : désactivé.
//  ④ gardes : pas de <select>, pas de px hors 1px, aucune paie importée, aucune écriture, aucune ville.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_STAMMQUALITAET, stammQualitaetAn } from "../schalter.js";
import { stammQualitaet, kopfSatz, mindestGesetzt, NICHT_GELESEN, FAMILIEN } from "../stammQualitaet.js";
import { V2StammQualitaet } from "../../ansicht/stammqualitaet/V2StammQualitaet.jsx";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const DATEIEN = ["src/modules/v2/stammqualitaet/stammQualitaet.js", "src/modules/v2/stammqualitaet/schalter.js", "src/modules/v2/ansicht/stammqualitaet/V2StammQualitaet.jsx"];

const HEUTE = "2026-12-19";
const sd = { mitarbeiter: [
  { id: "m1", name: "Anna A", ort: "Berlin" },
  { id: "m2", name: "Ben B" },
  { id: "m3", name: "Cem C", aktiv: false },
  { id: "m4", name: "Dora D", austritt: "2026-11-30" },
  { id: "m5", name: "Emil E", einsatzbereich: "buero" },
  { id: "m6", name: "Fritz F" },
] };
const qualis = [{ maId: "m1", name: "SIPO", ablauf: "2027-05-01" }, { maId: "fritz-f", name: "BÜP" }, { maId: "m2", name: "" }];
const fuhrpark = {
  fahrzeuge: [{ id: "f1", kennzeichen: "B-JO 1", typ: "bus" }, { id: "f2", kennzeichen: "B-JO 2" }, { id: "f3", kennzeichen: "B-JO 3", typ: "lkw" }, { id: "f4", kennzeichen: "B-JO 4", status: "stillgelegt" }],
  fuehrerscheine: { m1: { nummer: "X1", klasse: "B" }, m2: { nummer: "X2", klasse: "" }, m6: { nummer: "" }, m4: { nummer: "X4" } },
};
const inventar = Array.from({ length: 16 }, (_, i) => ({ id: `a${i + 1}`, name: `Artikel ${i + 1}`, bestand: 3, mindest: i === 0 ? 5 : i === 1 ? "" : i === 2 ? null : 0 }));
const material = { inventar, bewegungen: [] };

afterEach(() => schalterLeserSetzen(null));

describe("concept F14 · Stammdaten-Qualität · moteur", () => {
  const r0 = stammQualitaet({ sd, qualis, fuhrpark, material, heute: HEUTE, namenSichtbar: true });
  const fam = (art) => r0.familien.find((f) => f.art === art);

  it("quatre familles, dans l'ordre, chacune avec sa vue existante", () => {
    expect(r0.familien.map((f) => f.art)).toEqual(["qualifikation", "fuehrerschein", "fahrzeugtyp", "mindestbestand"]);
    expect(r0.familien.map((f) => f.ziel.view)).toEqual(["stamm", "fzteam", "fzteam", "material"]);
  });
  it("Qualifikationen : actifs du terrain sans aucune (id ou slug du nom) ; inactif, sorti, bureau exclus ; nom vide ne compte pas", () => {
    const q = fam("qualifikation");
    expect(q.gesamt).toBe(3);                     // m1, m2, m6
    expect(q.eintraege.map((e) => e.name)).toEqual(["Ben B"]);
    expect(q.eintraege[0].fehlt).toBe("keine Qualifikation erfasst");
  });
  it("Führerschein-Klasse : permis saisi sans classe ; sans numéro ou d'un sorti : hors liste", () => {
    const f = fam("fuehrerschein");
    expect(f.gesamt).toBe(2);
    expect(f.eintraege).toEqual([{ id: "m2", name: "Ben B", fehlt: "Klasse fehlt" }]);
  });
  it("Fahrzeug-Typ : ni auto ni bus → à saisir ; stillgelegt hors liste", () => {
    const f = fam("fahrzeugtyp");
    expect(f.gesamt).toBe(3);
    expect(f.eintraege.map((e) => e.name)).toEqual(["B-JO 2", "B-JO 3"]);
  });
  it("Mindestbestand : 15 articles sur 16 sans valeur → 15 nommés, aucune valeur proposée", () => {
    const f = fam("mindestbestand");
    expect([f.offen, f.gesamt]).toEqual([15, 16]);
    expect(f.eintraege.every((e) => Object.keys(e).sort().join() === "fehlt,id,name")).toBe(true);
    expect([mindestGesetzt({ mindest: "2,5" }), mindestGesetzt({ mindest: 0 }), mindestGesetzt({ mindest: "x" }), mindestGesetzt({})]).toEqual([true, false, false, false]);
  });
  it("total et phrase", () => {
    expect(r0.offen).toBe(1 + 1 + 2 + 15);
    expect(kopfSatz(r0)).toBe("19 Angaben vom Büro zu erfassen");
  });
  it("source absente → « nicht gelesen », offen null (jamais 0), et la phrase le dit", () => {
    const r1 = stammQualitaet({ sd, qualis: null, fuhrpark: { fahrzeuge: fuhrpark.fahrzeuge }, material: null, heute: HEUTE, namenSichtbar: true });
    expect(r1.familien.map((f) => [f.quelle, f.offen])).toEqual([[NICHT_GELESEN, null], [NICHT_GELESEN, null], ["gelesen", 2], [NICHT_GELESEN, null]]);
    expect(r1.vollstaendigGelesen).toBe(false);
    expect(kopfSatz(r1)).toBe("2 Angaben vom Büro zu erfassen · nicht gelesen: Qualifikationen, Führerschein-Klassen, Mindestbestand Material");
    expect(kopfSatz(stammQualitaet({}))).toBe("Stammdaten: nicht gelesen (Qualifikationen, Führerschein-Klassen, Fahrzeug-Typen, Mindestbestand Material)");   // I24 B-S1 : rien de lu → aucun « 0 »
  });
  it("tout complet et lu → « vollständig »", () => {
    const r2 = stammQualitaet({ sd: { mitarbeiter: [] }, qualis: [], fuhrpark: { fahrzeuge: [], fuehrerscheine: {} }, material: [], heute: HEUTE });
    expect(kopfSatz(r2)).toBe("Stammdaten vollständig — nichts zu erfassen");
  });
  it("sans profil du bureau : aucun nom de Mitarbeiter, ids neutres ; les nombres restent", () => {
    const r3 = stammQualitaet({ sd, qualis, fuhrpark, material, heute: HEUTE });
    const q = r3.familien[0], f = r3.familien[1];
    expect([q.offen, f.offen]).toEqual([1, 1]);
    expect(JSON.stringify([q.eintraege, f.eintraege])).not.toMatch(/Ben|m2/);
  });
  it("aucune ville rendue, résultat gelé, entrée intacte", () => {
    const avant = JSON.stringify({ sd, qualis, fuhrpark, material });
    const r4 = stammQualitaet({ sd, qualis, fuhrpark, material, heute: HEUTE, namenSichtbar: true });
    expect(JSON.stringify(r4)).not.toContain("Berlin");
    expect(Object.isFrozen(r4) && Object.isFrozen(r4.familien[0].eintraege)).toBe(true);
    expect(JSON.stringify({ sd, qualis, fuhrpark, material })).toBe(avant);
    expect(FAMILIEN.length).toBe(4);
  });
});

describe("concept F14 · clé AUS = app identique", () => {
  it.each([["absente", {}], ["aus", { [V2_STAMMQUALITAET]: "aus" }], ["AN", { [V2_STAMMQUALITAET]: "AN" }], ["illisible", null]])("clé %s → null", (_n, karte) => {
    schalterLeserSetzen(karte === null ? () => { throw new Error("x"); } : () => karte);
    expect(stammQualitaetAn()).toBe(false);
    expect(V2StammQualitaet({ stand: { sd, qualis, fuhrpark, material }, buero: true })).toBeNull();
    expect(r(h("div", null, "hôte", h(V2StammQualitaet, { buero: true })))).toBe("<div>hôte</div>");
  });
});

describe("concept F14 · clé AN · rendu", () => {
  it("noms pour le bureau, quatre familles, « Zur Fiche » vers la vue existante", () => {
    schalterLeserSetzen(() => ({ [V2_STAMMQUALITAET]: "an" }));
    const html = r(h(V2StammQualitaet, { stand: { sd, qualis, fuhrpark, material }, buero: true, heute: HEUTE, onGehZu: () => {} }));
    expect(html).toContain("19 Angaben vom Büro zu erfassen");
    expect(html).toContain("Ben B");
    expect((html.match(/data-v2-stamm-familie=/g) || []).length).toBe(4);
    expect(html).toContain('data-view="material"');
    expect(html).not.toMatch(/disabled=""/);
  });
  it("sans bureau : pas de nom ; sans onGehZu : bouton désactivé et dit ; sans état : « nicht gelesen »", () => {
    schalterLeserSetzen(() => ({ [V2_STAMMQUALITAET]: "an" }));
    const html = r(h(V2StammQualitaet, { stand: { sd, qualis, fuhrpark, material }, heute: HEUTE }));
    expect(html).not.toContain("Ben B");
    expect(html).toMatch(/disabled=""/);
    const leer = r(h(V2StammQualitaet, { stand: null, heute: HEUTE }));
    expect(leer).toContain("nicht gelesen");
    expect(leer).not.toMatch(/>0 \//);
  });
});

describe("concept F14 · gardes", () => {
  it("pas de <select>, pas de px hors 1px, aucune paie, aucune écriture, aucun fichier épinglé importé", () => {
    for (const p of DATEIEN) {
      const t = lies(p);
      expect(t).not.toMatch(/<select/);
      expect(t.replace(/\b1px\b/g, "")).not.toMatch(/\d\s*px\b/);
      expect(t).not.toMatch(/from\s+["'][^"']*(lohn|woche\.js|vertretungQuelle|AbwesenheitenView|lohnPruefung)/i);
      expect(t).not.toMatch(/sSet\(|dualSchreiben|\.insert\(|\.update\(|\.upsert\(|fetch\(/);
      expect(t).not.toMatch(/from\s+["'][^"']*(App\.jsx|AssistentFrage|ZwillingModulBand|MeinZwilling|LeitstandPremium|planZwilling|NetzCockpit|KraftstoffLeitstand)/);
    }
  });
  it("la fiche porte Profil, Empfehlung: an, Rückweg, Lohn/Projekte manuell", () => {
    const f = lies("docs/schalter/concept-v2-stammqualitaet-1219.md");
    for (const m of ["**Profil** :", "**Empfehlung: an**", "**Rückweg**", "Lohn/Projekte : manuell"]) expect(f).toContain(m);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[V2_STAMMQUALITAET]).toBe(true);
  });
});
