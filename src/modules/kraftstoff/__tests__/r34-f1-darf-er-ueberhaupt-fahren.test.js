// ============================================================
//  R3.4 · F1 (Écran-tester, 28.10.2026) — Andrei : 1,26 € libérés sur le
//  MA-VT 2602, sans permis enregistré ni période sur ce véhicule.
//  Décision : pas de blocage ; un AVERTISSEMENT visible sur la carte AVANT
//  la libération, et une courte note obligatoire pour libérer quand même.
//   ① la règle (fahrerHinweise) : permis absent / périmé, véhicule non
//     attribué AU JOUR DE LA SCHICHT, rien quand on ne sait pas ;
//   ② la note entre dans la Bearbeitungs-Notiz (donc au Verlauf) ;
//   ③ la carte réelle (LeitstandAnfragen) dit l'avertissement avant les
//     boutons, et se tait quand le parc n'est pas lu.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fahrerHinweise, hinweisNotiz } from "../fahrerHinweise.js";
import { queryClient } from "../../../data/queryClient.js";
import LeitstandAnfragen from "../components/LeitstandAnfragen.jsx";

const FZ = [{ id: "fz-2602", kennzeichen: "MA-VT 2602" }];
// Schicht du mardi 03.11.26 (semaine 02.11–08.11.26, index 1)
const ANDREI = { id: "a-f1", maId: "ma-andrei", name: "Andrei Probe", status: "eingereicht", betragVorschlag: 1.26,
  fahrzeugId: "fz-2602", schichtId: "02.11-08.11.26_0_1_0", schichtInfo: { baustelle: "ECRAN-TEST", datum: "03.11.26" },
  createdAt: "2026-10-27T15:10:00.000Z", revisionen: [] };
const FS_OK = { "ma-andrei": { nummer: "B-123", gueltigBis: "2031-01-01" } };
const ZU_OK = [{ id: "z1", fahrzeugId: "fz-2602", mitarbeiterId: "ma-andrei", von: "2026-11-01", bis: null }];

describe("① fahrerHinweise — avertir, jamais bloquer, jamais inventer", () => {
  it("le cas d'Andrei : ni permis, ni période → les deux avertissements", () => {
    expect(fahrerHinweise(ANDREI, { fuehrerscheine: {}, zuordnungen: [], fahrzeuge: FZ }).map((h) => h.text)).toEqual([
      "Kein Führerschein erfasst", "Fahrzeug MA-VT 2602 ist ihm an diesem Tag nicht zugeordnet"]);
  });
  it("permis valable et véhicule à lui ce jour-là → rien", () => {
    expect(fahrerHinweise(ANDREI, { fuehrerscheine: FS_OK, zuordnungen: ZU_OK, fahrzeuge: FZ })).toEqual([]);
  });
  it("le jour jugé est celui de la SCHICHT (03.11), pas celui du dépôt (27.10)", () => {
    const abNov = [{ ...ZU_OK[0], von: "2026-11-03" }];
    expect(fahrerHinweise(ANDREI, { fuehrerscheine: FS_OK, zuordnungen: abNov, fahrzeuge: FZ })).toEqual([]);
    const bisOkt = [{ ...ZU_OK[0], von: "2026-10-01", bis: "2026-10-31" }];
    expect(fahrerHinweise(ANDREI, { fuehrerscheine: FS_OK, zuordnungen: bisOkt, fahrzeuge: FZ }).map((h) => h.code)).toEqual(["fahrzeug_nicht_zugeordnet"]);
  });
  it("le véhicule est à quelqu'un d'autre ce jour-là → avertissement", () => {
    const anderer = [{ ...ZU_OK[0], mitarbeiterId: "ma-x" }];
    expect(fahrerHinweise(ANDREI, { fuehrerscheine: FS_OK, zuordnungen: anderer, fahrzeuge: FZ }).map((h) => h.code)).toEqual(["fahrzeug_nicht_zugeordnet"]);
  });
  it("permis périmé → « Führerschein abgelaufen »", () => {
    const alt = { "ma-andrei": { nummer: "B-123", gueltigBis: "2020-01-01" } };
    expect(fahrerHinweise(ANDREI, { fuehrerscheine: alt, zuordnungen: ZU_OK, fahrzeuge: FZ }).map((h) => h.text)).toEqual(["Führerschein abgelaufen"]);
  });
  it("ce qu'on ne sait pas ne se dit pas : parc non lu (null) → rien", () => {
    expect(fahrerHinweise(ANDREI, { fuehrerscheine: null, zuordnungen: null, fahrzeuge: FZ })).toEqual([]);
  });
  it("sans aucun véhicule (passager) → rien ; véhicule privé → le permis compte, pas la période", () => {
    const ohne = { ...ANDREI, fahrzeugId: null };
    expect(fahrerHinweise(ohne, { fuehrerscheine: {}, zuordnungen: [] })).toEqual([]);
    expect(fahrerHinweise({ ...ohne, privatFahrzeug: "Golf HD-AB 1" }, { fuehrerscheine: {}, zuordnungen: [] }).map((h) => h.code))
      .toEqual(["kein_fuehrerschein"]);
  });
});

describe("② la note « trotz Hinweis » entre dans la Bearbeitungs-Notiz", () => {
  it("avec les avertissements et le motif", () => {
    const h = fahrerHinweise(ANDREI, { fuehrerscheine: {}, zuordnungen: ZU_OK, fahrzeuge: FZ });
    expect(hinweisNotiz("Werkstatt bestätigt", h, "Beifahrer"))
      .toBe("Werkstatt bestätigt · Trotz Hinweis (Kein Führerschein erfasst): Beifahrer");
    expect(hinweisNotiz("Werkstatt bestätigt", [], "")).toBe("Werkstatt bestätigt");
  });
  it("la carte : bouton fermé sans motif, motif contrôlé au clic, note composée avant le magasin", () => {
    const src = readFileSync(new URL("../components/LeitstandAnfragen.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/disabled=\{busy \|\| !!ukFehlt \|\| \(hinweise\.length > 0 && !clean\(hinweisGrund\)\)\}/);
    expect(src).toMatch(/if \(hinweise\.length && !clean\(hinweisGrund\)\) \{ toast && toast\(tt\("Trotz Hinweis freigeben: kurze Begründung ist Pflicht"\), "warn"\); return; \}/);
    expect(src).toMatch(/const notizMitPruefung = hinweisNotiz\(/);
  });
});

describe("③ la carte réelle du Leitstand", () => {
  const lt = (anfragen) => ({ laedt: false, anfragen, schreibRechte: null,
    annehmen: async () => {}, ablehnen: async () => {}, anfrageWiederOeffnen: async () => {}, freigabeKorrigieren: async () => {} });
  const rendern = () => renderToStaticMarkup(createElement(LeitstandAnfragen,
    { lt: lt([ANDREI]), fahrzeuge: FZ, toast: null, weeks: [], drole: "kraftstoff" }));
  afterEach(() => queryClient.removeQueries({ queryKey: ["fuhrpark", "uebersicht"] }));

  it("parc lu : l'avertissement est sur la carte, AVANT les boutons de décision", () => {
    queryClient.setQueryData(["fuhrpark", "uebersicht"], { fahrzeuge: FZ, zuordnungen: [], fuehrerscheine: {} });
    const html = rendern();
    const w = html.indexOf('data-anker="kraftstoff.anfrage.fahrer-hinweis"');
    const b = html.indexOf('data-anker="kraftstoff.anfrage.annehmen"');
    expect(w, html.slice(0, 400)).toBeGreaterThan(0);
    expect(html).toContain("Kein Führerschein erfasst");
    expect(html).toContain("Fahrzeug MA-VT 2602 ist ihm an diesem Tag nicht zugeordnet");
    expect(b).toBeGreaterThan(w);
    expect(html, "pas de blocage : « Annehmen » reste offert").toMatch(/Annehmen/);
  });
  it("parc non lu : la carte reste telle qu'elle était", () => {
    const html = rendern();
    expect(html).not.toContain("kraftstoff.anfrage.fahrer-hinweis");
    expect(html).toMatch(/Annehmen/);
  });
});
