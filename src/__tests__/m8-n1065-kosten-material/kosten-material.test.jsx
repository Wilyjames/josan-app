// Ordre n°1065 (23.11) — Überwachung « Kosten je Abteilung » : cinquième ligne « Material »
// (Mietmaterial) sous la clé `ueberwachung:kosten_material_1123`.
// Bancs : clé absente → les 4 lignes d'avant à l'octet, aucune requête de plus ; clé AN + vue
// lisible + montants visibles → la ligne Material, montant juste en Tag / KW / Monat (porte
// `mieteKostenInTagen`, recoupée avec `kostenImMonat`) ; montants cachés → « nicht gemessen »
// (geld_verborgen) ; vue non lisible → « nicht gemessen », requête éteinte.
// Données inventées, aucun nom de personne, aucune donnée de paie.
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { createHash } from "node:crypto";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const schalter = { kosten: true, material: false };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (d) => (d === "ueberwachung:kosten_abteilung_1122" && schalter.kosten)
    || (d === "ueberwachung:kosten_material_1123" && schalter.material) }));

const { default: KostenJeAbteilung } = await import("../../modules/koordination/components/KostenJeAbteilung.jsx");
const { UeberwachungTab } = await import("../../modules/koordination/components/TeamleiterBereich.jsx");
const K = await import("../../modules/koordination/kostenAbteilung.js");
const { kostenImMonat, mieteGeldSicht } = await import("../../modules/material/miete.js");
const { mieteKostenInTagen } = await import("../../modules/material/materialWoche.js");
const { UNTERKUNFT_QK } = await import("../../modules/unterkunft/repository.js");

// Empreinte du bloc (4 lignes) mesurée sur la base b2c249406d, avant le correctif — chefin, KW 49/2026,
// date figée au 07.12.2026, mêmes données.
const EMPREINTE_BLOC_HEUTE = "834eb81de4b64572db2fc02900a4f93ad0573255b9aaa2904eb9c19a70e3f091";

// ---- données inventées ----
const MIETE = [
  // 2 pièces à 10 €/jour, 30.11 → 03.12 (4 jours), Lieferung 15 (au Beginn), Kaution 100 (hors coûts)
  { id: "m1", bezeichnung: "Gerüst (erfunden)", baustelle: "BS-A", preisArt: "tag", preis: 10, menge: 2,
    beginn: "2026-11-30", rueckgabeIst: "2026-12-03", nebenkosten: [{ art: "lieferung", betrag: 15 }, { art: "kaution", betrag: 100 }] },
  // 70 €/semaine commencée, 25.11 → 10.12 (16 jours : semaines du 25.11, 02.12, 09.12)
  { id: "m2", bezeichnung: "Bagger (erfunden)", baustelle: "BS-B", preisArt: "woche", preis: 70, beginn: "2026-11-25", rueckgabeIst: "2026-12-10" },
  // forfait 300 au Beginn, encore dehors
  { id: "m3", bezeichnung: "Container (erfunden)", baustelle: "BS-A", preisArt: "pauschal", preis: 300, beginn: "2026-12-02" },
  // storniert : ne compte jamais
  { id: "m4", bezeichnung: "Kran (erfunden)", baustelle: "BS-C", preisArt: "tag", preis: 1000, beginn: "2026-12-01",
    archiv: { art: "storniert", grund: "erfunden" } },
  // 5 €/jour depuis le 05.12, encore dehors : compte jusqu'à aujourd'hui (07.12) seulement
  { id: "m5", bezeichnung: "Pumpe (erfunden)", baustelle: "BS-B", preisArt: "tag", preis: 5, beginn: "2026-12-05" },
];
const HEUTE_SYS = "2026-12-07T10:00:00Z";

const client = (mitMaterial = true) => {
  const c = new QueryClient();
  c.setQueryData(["kraftstoff", "leitstand"], { anfragen: [] });
  c.setQueryData(UNTERKUNFT_QK, []); c.setQueryData(["unterkunft", "vertraege"], []); c.setQueryData(["unterkunft", "zahlungen"], []);
  c.setQueryData(["verwaltung", "uebersicht"], { kostenPositionen: [{ id: "p1", kategorie: "ausbildung", datum: "2026-12-02", betrag: 200 }] });
  c.setQueryData(["fuhrpark", "uebersicht"], { kfzKosten: [{ id: "k1", datum: "2026-12-02", betrag: 120 }] });
  if (mitMaterial) c.setQueryData(["material", "inventar"], { inventar: [], bewegungen: [], miete: MIETE });
  return c;
};
const ALLE = ["fuel", "unterkunft", "kosten", "fzkosten", "material", "todosall"];
const rendreBlock = ({ heute = "2026-12-02", art = "woche", erreichbar = ALLE, drole = "chefin", c = client() } = {}) =>
  renderToStaticMarkup(createElement(QueryClientProvider, { client: c },
    createElement(KostenJeAbteilung, { istErreichbar: (v) => erreichbar.includes(v), goto: () => {}, heute, startPeriode: art, drole })));
const betragVon = (html, rolle) => {
  const m = new RegExp(`data-rolle="${rolle}"[^>]*>.*?data-betrag="([^"]*)"`).exec(html);
  return m ? m[1] : undefined;
};
const empreinte = (html) => createHash("sha256").update(html).digest("hex");
const schluessel = (c) => c.getQueryCache().getAll().map((q) => JSON.stringify(q.queryKey));
const matQuery = (c) => c.getQueryCache().find({ queryKey: ["material", "inventar"], exact: true });

beforeEach(() => { schalter.kosten = true; schalter.material = false; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(HEUTE_SYS)); });
afterEach(() => { vi.useRealTimers(); });

describe("n°1065 · clé absente → les quatre lignes d'avant, à l'octet", () => {
  it("bloc : empreinte de la base, pas de ligne Material, aucune requête material", () => {
    const c = client(false);
    const html = rendreBlock({ c });
    expect(empreinte(html)).toBe(EMPREINTE_BLOC_HEUTE);
    expect(html).not.toContain('data-rolle="material"');
    expect(html.match(/<tr data-rolle="(?!gesamt)/g)).toHaveLength(4);
    expect(schluessel(c).filter((k) => /material/.test(k))).toEqual([]);
    expect(betragVon(html, "gesamt")).toBe("320.00");   // 200 Schulung + 120 Fuhrpark, comme avant
  });
  it("logique pure : sans `material`, les mêmes 4 lignes et le même total, données material ignorées", () => {
    const p = K.kostenPeriode("woche", "2026-12-02");
    const q = { fuhrpark: { kfzKosten: [{ datum: "2026-12-02", betrag: 120 }] }, material: { miete: MIETE } };
    const vorher = K.kostenJeAbteilung({ periode: p, lesbar: () => true, quellen: q });
    expect(vorher.zeilen.map((z) => z.rolle)).toEqual(["kraftstoff", "unterkunft", "schulung", "fuhrpark"]);
    expect(vorher.gesamt).toBe(120);
    expect(K.kostenMaterialAn()).toBe(false);
  });
  it("clé de la ligne absente, valeur autre que « an » → AUS", () => {
    expect(K.UEBERWACHUNG_KOSTEN_MATERIAL_SCHALTER).toBe("ueberwachung:kosten_material_1123");
    schalter.material = true;
    expect(K.kostenMaterialAn()).toBe(true);
  });
});

describe("n°1065 · clé AN, vue lisible, montants visibles → ligne Material", () => {
  beforeEach(() => { schalter.material = true; });
  const FAELLE = [
    // 02.12 : m1 2×10 + m2 (semaine commencée le 02.12) 70 + m3 forfait 300
    { art: "tag", heute: "2026-12-02", soll: 390 },
    // KW49 30.11–06.12 : m1 4×20 + Lieferung 15 ; m2 70 ; m3 300 ; m5 05.12 + 06.12 = 10 ; m4 storniert ; Kaution hors coûts
    { art: "woche", heute: "2026-12-02", soll: 475 },
    // novembre : m1 30.11 = 20 + Lieferung 15 ; m2 semaine du 25.11 = 70
    { art: "monat", heute: "2026-11-15", soll: 105 },
    // décembre : m1 3×20 ; m2 70 + 70 ; m3 300 ; m5 05→07.12 = 15
    { art: "monat", heute: "2026-12-20", soll: 515 },
  ];
  for (const f of FAELLE) {
    it(`${f.art} ${f.heute} = ${f.soll}`, () => {
      expect(mieteGeldSicht("chefin")).toBe(true);
      const html = rendreBlock(f);
      expect(html).toMatch(/data-rolle="material" data-gemessen="ja"/);
      expect(betragVon(html, "material")).toBe(f.soll.toFixed(2));
      const p = K.kostenPeriode(f.art, f.heute);
      // la porte existante, location par location, sur les jours de la fenêtre
      const tage = new Set(K.fensterTage(p));
      const porte = MIETE.filter((m) => !m.archiv).reduce((s, m) => s + mieteKostenInTagen(m, tage, "2026-12-07"), 0);
      expect(+betragVon(html, "material")).toBeCloseTo(porte, 2);
      // le total inclut la ligne
      const autres = ["kraftstoff", "unterkunft", "schulung", "fuhrpark"].reduce((s, r) => s + Math.round(+betragVon(html, r) * 100), 0);
      expect(betragVon(html, "gesamt")).toBe(((autres + Math.round(f.soll * 100)) / 100).toFixed(2));
      expect(html).toContain("Gesamt<");
      expect(html).toContain("kostenblick-abteilung.oeffnen.material");
    });
  }
  it("mois = la Buchhaltung Mietmaterial du même mois (`kostenImMonat`)", () => {
    for (const [monat, anker] of [["2026-11", "2026-11-15"], ["2026-12", "2026-12-20"]]) {
      const buch = MIETE.filter((m) => !m.archiv).reduce((s, m) => s + kostenImMonat(m, monat, "2026-12-07"), 0);
      expect(K.materialKosten(MIETE, K.kostenPeriode("monat", anker), "2026-12-07")).toBe(Math.round(buch * 100) / 100);
    }
  });
  it("logique pure : fensterTage couvre la fenêtre bornes comprises", () => {
    expect(K.fensterTage(K.kostenPeriode("woche", "2026-12-02"))).toEqual(
      ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    expect(K.fensterTage(K.kostenPeriode("monat", "2028-02-10"))).toHaveLength(29);
    expect(K.fensterTage(null)).toEqual([]);
  });
  it("la requête est celle de l'écran Mietmaterial (même clé, une seule entrée en cache)", () => {
    const c = client();
    rendreBlock({ c });
    expect(schluessel(c).filter((k) => /material/.test(k))).toEqual(['["material","inventar"]']);
    expect(matQuery(c).options.enabled).toBe(true);
    const hooks = fs.readFileSync(path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../modules/material/hooks.js"), "utf8");
    expect(hooks).toMatch(/queryKey: \["material", "inventar"\],\s*queryFn: \(\) => materialRepository\.uebersicht\(\)/);
  });
  it("pas encore lu → « nicht gemessen », jamais 0", () => {
    const html = rendreBlock({ c: client(false) });
    expect(betragVon(html, "material")).toBe("");
    expect(html).toMatch(/data-rolle="material" data-gemessen="nein"/);
  });
});

describe("n°1065 · montants du Mietmaterial cachés → « nicht gemessen » (geld_verborgen)", () => {
  beforeEach(() => { schalter.material = true; });
  it("teamleiter (vue material lisible, sans material.miete_geld) : nicht gemessen, requête éteinte, aucun montant", () => {
    expect(mieteGeldSicht("teamleiter")).toBe(false);
    const c = client();
    const html = rendreBlock({ c, drole: "teamleiter" });
    expect(html).toMatch(/data-rolle="material" data-gemessen="nein"/);
    expect(betragVon(html, "material")).toBe("");
    expect(html).not.toContain("475,00");
    expect(html).toContain("kostenblick-abteilung.geld-verborgen");
    expect(html).toContain("Gesamt (gemessen)");
    expect(betragVon(html, "gesamt")).toBe("320.00");
    expect(matQuery(c).options.enabled).toBe(false);
  });
  it("profil absent ou inconnu : nicht gemessen", () => {
    for (const drole of [null, "", "unbekannt"]) {
      const html = rendreBlock({ drole });
      expect(html).toMatch(/data-rolle="material" data-gemessen="nein"/);
    }
  });
  it("logique pure : grund geld_verborgen, betrag null, même avec les données", () => {
    const t = K.kostenJeAbteilung({ periode: K.kostenPeriode("woche", "2026-12-02"), lesbar: () => true,
      quellen: { material: { miete: MIETE, heute: "2026-12-07" } }, material: true, geldSichtbar: false });
    const z = t.zeilen.find((x) => x.rolle === "material");
    expect(z).toMatchObject({ gemessen: false, grund: "geld_verborgen", betrag: null });
    expect(t.fehlend).toContain("Material");
  });
});

describe("n°1065 · pas de droit de lecture → « nicht gemessen », requête éteinte", () => {
  beforeEach(() => { schalter.material = true; });
  it("vue « material » hors droits : grund kein_recht, enabled false", () => {
    const c = client();
    const html = rendreBlock({ c, erreichbar: ["fuel", "unterkunft", "kosten", "fzkosten"] });
    expect(html).toMatch(/data-rolle="material" data-gemessen="nein"/);
    expect(betragVon(html, "material")).toBe("");
    expect(matQuery(c).options.enabled).toBe(false);
    const t = K.kostenJeAbteilung({ periode: K.kostenPeriode("tag", "2026-12-02"), lesbar: (v) => v !== "material",
      quellen: { material: { miete: MIETE } }, material: true, geldSichtbar: true });
    expect(t.zeilen.find((x) => x.rolle === "material").grund).toBe("kein_recht");
  });
});

describe("n°1065 · Überwachung : le profil passe son drole au bloc", () => {
  it("AN + chefin : la ligne Material est mesurée dans la vue Überwachung", () => {
    schalter.material = true;
    const KO = { todos: [], todoOrganisationAkzeptieren: async () => {}, todoOrganisationZurueckziehen: async () => {} };
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: client() },
      createElement(UeberwachungTab, { ko: KO, toast: null, akteur: "chefin", istErreichbar: (v) => ALLE.includes(v), goto: () => {} })));
    expect(html).toMatch(/data-rolle="material" data-gemessen="ja"/);
  });
});

describe("n°1065 · aucune somme par personne, aucune source de paie", () => {
  const ici = path.dirname(new URL(import.meta.url).pathname);
  const quellen = ["../../modules/koordination/kostenAbteilung.js", "../../modules/koordination/components/KostenJeAbteilung.jsx"]
    .map((f) => fs.readFileSync(path.resolve(ici, f), "utf8"));
  it("ni clé state:lohn*, ni module de paie importé, ni regroupement par personne", () => {
    for (const s of quellen) {
      expect(s).not.toMatch(/state:lohn/i);
      expect(s).not.toMatch(/from\s+"[^"]*\/lohn[^"]*"/i);
      expect(s).not.toMatch(/firmenErgebnis|buildGeld|lohnBy/);
    }
  });
});
