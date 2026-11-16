// ============================================================
//  10.11.2026 · MIETMATERIAL — LE BANC DE L'ÉCRAN (rendu serveur, sans
//  navigateur) : le formulaire, le retour confirmé par `frage()`, la vue
//  Buchhaltung — avec et sans les montants. Noms fictifs.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialMiete from "../components/MaterialMiete.jsx";
import { rueckgabeBestaetigenGeste, mitGrundGeste, leererEntwurf, entwurfAus } from "../mieteGesten.js";
import { MAT_BEREICHE, MAT_REITER_LABEL } from "../matBereiche.js";
import { mieteFilterWahl } from "../miete.js";

const QUELLE = readFileSync(new URL("../components/MaterialMiete.jsx", import.meta.url), "utf8")
  + readFileSync(new URL("../mieteGesten.js", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const JETZT = new Date("2026-11-10T10:00:00Z");
const m = (x = {}) => ({ id: "m1", bezeichnung: "Minibagger 1,7 t", menge: 1, vermieter: { name: "Muster-Verleih", kontakt: "0000 111" },
  baustelle: "Bahnhof Nord", beginn: "2026-11-01", rueckgabeGeplant: "2026-11-12", preisArt: "tag", preis: 45,
  nebenkosten: [{ id: "a", art: "lieferung", betrag: 80 }, { id: "k", art: "kaution", betrag: 500 }], vertragNr: "MS-0042", status: "im_einsatz", ...x });
const LISTE = [m(),
  m({ id: "m2", bezeichnung: "Stromaggregat", vermieter: { name: "Beispiel Mietpark" }, baustelle: "Brücke Süd", beginn: "2026-10-20",
    rueckgabeGeplant: "2026-10-30", rueckgabeIst: "2026-10-31", rueckgabeVon: "Nadja Lager", preisArt: "pauschal", preis: 300, nebenkosten: [], status: "zurueckgegeben" }),
  m({ id: "m3", bezeichnung: "Bauzaun", archiv: { art: "storniert", grund: "doppelt", von: "Nadja Lager" } })];
const rendern = (props) => renderToStaticMarkup(createElement(MaterialMiete, {
  mat: { miete: LISTE }, weeks: [], jetzt: JETZT, wer: "Nadja Lager", ...props }));

describe("le Bereich est branché dans le module Material", () => {
  it("un Bereich « Mietmaterial », un Reiter, un rendu dans MaterialView", () => {
    expect(MAT_BEREICHE.find((b) => b.id === "miete")).toMatchObject({ segs: ["miete"] });
    expect(MAT_REITER_LABEL.miete).toBe("Mietmaterial");
    expect(APP).toMatch(/seg==="miete"&&<MaterialMiete mat=\{mat\}/);
    expect(APP).toMatch(/const MaterialMiete=faul\(\(\)=>import\("\.\.\/modules\/material\/components\/MaterialModulKopf\.jsx"\)\.then\(\(m\)=>\(\{default:m\.MaterialMiete\}\)\)\)/);
  });
});

describe("Übersicht : alertes et cartes", () => {
  it("la location due dans 2 jours est signalée ; la rendue montre qui l'a confirmée ; l'archivée reste hors liste", () => {
    const html = rendern({ drole: "material", kannSchreiben: true });
    expect(html).toContain('data-anker="material-miete-alarm"');
    expect(html).toContain("Rückgabe in 2 Tagen fällig");
    expect(html).toContain("Bestätigt von");
    expect(html).toContain("Nadja Lager");
    expect(html).not.toContain("Bauzaun");
    expect(html).toContain("450,00 €".replace("450", "530"));   // 10 jours × 45 + Lieferung 80 ; la Kaution est à part
  });
  it("sans droit d'écriture : chaque bouton grisé dit pourquoi", () => {
    const html = rendern({ drole: "teamleiter", kannSchreiben: false });
    const grises = html.match(/<button[^>]*disabled=""[^>]*>/g) || [];
    expect(grises.length).toBeGreaterThan(0);
    for (const b of grises) expect(b, b).toMatch(/title="[^"]+"/);
  });
});

describe("le formulaire", () => {
  it("tous les champs demandés ; les dates passent par DatumFeld, jamais un <input type=date> écrit ici", () => {
    const html = rendern({ drole: "material", kannSchreiben: true, startEntwurf: leererEntwurf("2026-11-10") });
    for (const wort of ["Bezeichnung", "Vermieter", "Kontakt", "Baustelle", "Beginn der Nutzung", "Rückgabe geplant", "Preisart", "Preis je Stück (€)",
      "Nebenkosten", "Mietschein / Vertragsnummer", "Mietschein als Foto oder PDF", "Status"]) expect(html, wort).toContain(wort);
    expect((html.match(/class="datum-feld/g) || []).length, "Beginn + Rückgabe geplant").toBe(2);
    expect(QUELLE).not.toMatch(/type=["']date/);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*title="Die Bezeichnung des Mietmaterials fehlt"[^>]*data-anker="material-miete-speichern"/);
  });
  it("sans droit aux montants : pas de champ de prix, la règle est dite", () => {
    const html = rendern({ drole: "teamleiter", kannSchreiben: true, startEntwurf: leererEntwurf("2026-11-10") });
    expect(html).not.toContain("Preis je Stück (€)");
    expect(html).not.toContain("Pauschale gesamt (€)");
    expect(html).toContain("Beträge nur für");
  });
  it("relecture C4 : le prix se dit « je Stück » au jour et à la semaine, « gesamt » au forfait", () => {
    const woche = rendern({ drole: "material", kannSchreiben: true, startEntwurf: { ...leererEntwurf("2026-11-10"), preisArt: "woche" } });
    expect(woche).toContain("Preis je Stück (€)");
    expect(woche).not.toContain("Pauschale gesamt (€)");
    const pauschal = rendern({ drole: "material", kannSchreiben: true, startEntwurf: { ...leererEntwurf("2026-11-10"), preisArt: "pauschal" } });
    expect(pauschal).toContain("Pauschale gesamt (€)");
    expect(pauschal).not.toContain("Preis je Stück (€)");
  });
  it("relecture C4 : la carte compte la Menge — 3 pièces à 45 €/jour sur 10 jours + 80 € de Lieferung", () => {
    const html = renderToStaticMarkup(createElement(MaterialMiete, { mat: { miete: [m({ menge: 3 })] }, weeks: [], jetzt: JETZT, drole: "material", kannSchreiben: true }));
    expect(html).toContain("1.430,00 €");
    expect(html).not.toContain("530,00 €");
    expect(html).toContain("pro Tag je Stück");
  });
  it("le brouillon d'une location existante relit les nombres à l'allemande", () => {
    const e = entwurfAus(m({ preis: 12.5 }));
    expect(e).toMatchObject({ id: "m1", preis: "12,5", vermieter: { name: "Muster-Verleih" } });
    expect(e.nebenkosten).toHaveLength(2);
  });
});

describe("Rückgabe bestätigen : la question d'abord (frage), puis la porte", () => {
  const basis = { m: m(), datum: "2026-11-10", wer: "Nadja Lager", drole: "material", schreibRechte: null, heute: "2026-11-10" };
  it("non : la porte n'est pas appelée", async () => {
    const mat = { mieteRueckgabeBestaetigen: vi.fn() };
    const fragen = vi.fn(async () => false);
    expect(await rueckgabeBestaetigenGeste({ ...basis, mat, fragen, geld: true })).toBe(false);
    expect(fragen).toHaveBeenCalledTimes(1);
    expect(fragen.mock.calls[0][0]).toMatchObject({ titel: "Rückgabe bestätigen" });
    expect(fragen.mock.calls[0][0].details).toMatch(/Endkosten: 530,00 €/);
    expect(fragen.mock.calls[0][0].details).toMatch(/Kaution zurückfordern: 500,00 €/);
    expect(mat.mieteRueckgabeBestaetigen).not.toHaveBeenCalled();
  });
  it("oui : la porte reçoit la date, qui, le rôle", async () => {
    const mat = { mieteRueckgabeBestaetigen: vi.fn(async () => ({})) };
    const toast = vi.fn();
    expect(await rueckgabeBestaetigenGeste({ ...basis, mat, fragen: async () => true, toast })).toBe(true);
    expect(mat.mieteRueckgabeBestaetigen).toHaveBeenCalledWith({ id: "m1", datum: "2026-11-10", notiz: "", wer: "Nadja Lager", rolle: "material", schreibRechte: null });
    expect(toast).toHaveBeenCalledWith("Rückgabe bestätigt", "ok");
  });
  it("sans droit aux montants : la question ne montre aucun euro", async () => {
    const fragen = vi.fn(async () => false);
    await rueckgabeBestaetigenGeste({ ...basis, mat: {}, fragen, geld: false });
    expect(JSON.stringify(fragen.mock.calls[0][0])).not.toContain("€");
  });
  it("un retour dans le futur ne pose même pas la question", async () => {
    const fragen = vi.fn(async () => true);
    const toast = vi.fn();
    expect(await rueckgabeBestaetigenGeste({ ...basis, datum: "2026-11-12", mat: {}, fragen, toast })).toBe(false);
    expect(fragen).not.toHaveBeenCalled();
    expect(toast.mock.calls[0][1]).toBe("err");
  });
  it("archiver / reprendre : un motif est exigé dans la boîte (eingabe pflicht)", async () => {
    const tun = vi.fn(async () => ({}));
    const fragen = vi.fn(async () => ({ ok: true, text: "doppelt erfasst" }));
    expect(await mitGrundGeste({ titel: "Mietvorgang stornieren", text: "x", okLabel: "Stornieren", tun, fragen, erfolg: "ok" })).toBe(true);
    expect(fragen.mock.calls[0][0].eingabe).toMatchObject({ pflicht: true });
    expect(tun).toHaveBeenCalledWith("doppelt erfasst");
    expect(await mitGrundGeste({ titel: "t", text: "x", okLabel: "o", tun, fragen: async () => ({ ok: true, text: "  " }), erfolg: "ok" })).toBe(false);
    expect(QUELLE).not.toMatch(/window\.(confirm|alert|prompt)|\bconfirm\(|\balert\(|\bprompt\(/);
  });
});

describe("Buchhaltung", () => {
  it("avec le droit aux montants : coûts, totaux par Baustelle et par loueur, CSV actif", () => {
    const html = rendern({ drole: "lohn", kannSchreiben: false, startAnsicht: "buchhaltung" });
    expect(html).toContain('data-anker="material-miete-buchhaltung-ansicht"');
    expect(html).toContain("Minibagger 1,7 t");
    expect(html).toContain("Stromaggregat");
    expect(html).not.toContain("Bauzaun");
    expect(html).toContain('data-anker="material-miete-summe-baustelle"');
    expect(html).toContain('data-anker="material-miete-summe-vermieter"');
    expect(html).toContain("530,00 €");
    expect(html).toContain("300,00 €");
    expect(html).toMatch(/<button type="button" class="btn-dark" data-anker="material-miete-csv"/);
    for (const f of ["Alle Monate", "Alle Baustellen", "Alle Vermieter"]) expect(html, f).toContain(f);
    expect(html, "les filtres sont des JosanWahl, pas des <select> natifs").not.toContain("<select");
    expect(mieteFilterWahl(LISTE, "2026-11-10")).toEqual({ monate: ["2026-11", "2026-10"], baustellen: ["Bahnhof Nord", "Brücke Süd"],
      vermieter: ["Beispiel Mietpark", "Muster-Verleih"] });
  });
  it("sans le droit : le suivi sans un euro, le CSV grisé avec son motif", () => {
    for (const drole of ["teamleiter", "qm", ""]) {
      const html = rendern({ drole, kannSchreiben: false, startAnsicht: "buchhaltung" });
      expect(html, drole).toContain("Minibagger 1,7 t");
      expect(html, drole).not.toMatch(/\d,\d\d €/);
      expect(html, drole).toContain('data-anker="material-miete-ohne-betraege"');
      expect(html, drole).toMatch(/<button type="button" class="btn-dark" disabled="" title="Beträge nur für[^"]*" data-anker="material-miete-csv"/);
    }
  });
});
