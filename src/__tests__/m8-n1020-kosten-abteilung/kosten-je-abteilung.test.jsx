// Ordre n°1020 (22.11) — Überwachung : « Kosten je Abteilung » par Tag / KW / Monat.
// Bancs APRÈS correctif : AUS à l'octet ; AN présent ; sommes = lignes (3 périodes) ;
// bornes KW (lundi–dimanche, à cheval sur deux mois) et mois ; Kraftstoff = gesendet ;
// Abteilung non lisible → « nicht gemessen » ; aucune source de paie lue.
// Données inventées, aucun nom de personne.
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { rendreUeberwachung, empreinte } from "./_aus-rendu.js";

const schalter = { an: false };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (d) => schalter.an && d === "ueberwachung:kosten_abteilung_1122" }));

const { UeberwachungTab } = await import("../../modules/koordination/components/TeamleiterBereich.jsx");
const { default: KostenJeAbteilung } = await import("../../modules/koordination/components/KostenJeAbteilung.jsx");
const { default: UnterkunftBuchhaltung } = await import("../../modules/unterkunft/components/UnterkunftBuchhaltung.jsx");
const K = await import("../../modules/koordination/kostenAbteilung.js");
const { berichtAggregat } = await import("../../modules/kraftstoff/logic.js");
const { UNTERKUNFT_QK } = await import("../../modules/unterkunft/repository.js");

// Empreinte du rendu d'aujourd'hui (base bc4cd2320d, mesurée avant le correctif, date figée au 22.11.2026).
const EMPREINTE_HEUTE = "5cc6b4cb99615271c369945864b98635aa75a2e33ae678f6b17c381999970053";

// ---- données inventées ----
const anfrage = (id, tag, vorschlag, gesendet, status = "angenommen") => ({ id, besonderheit: true, createdAt: `${tag}T10:00:00Z`,
  status, betragVorschlag: vorschlag, betragFreigegeben: gesendet });
const ANFRAGEN = [
  anfrage("a1", "2026-11-29", 10, 10),            // dimanche KW48
  anfrage("a2", "2026-11-30", 50, 40),            // lundi KW49 (novembre) — Vorschlag ≠ gesendet
  anfrage("a3", "2026-12-02", 25, 25),            // mercredi KW49 (décembre)
  anfrage("a4", "2026-12-06", 30, 33.5),          // dimanche KW49
  anfrage("a5", "2026-12-07", 70, 70),            // lundi KW50
  anfrage("a6", "2026-12-02", 99, null, "eingereicht"),   // Vorschlag seul : ne compte pas
  anfrage("a7", "2026-12-02", 11, 11, "abgelehnt"),       // abgelehnt : ne coûte rien
  anfrage("a8", "2026-11-01", 5, 5), anfrage("a9", "2026-10-31", 7, 7),
];
const KFZ = [
  { id: "k1", datum: "2026-11-30", betrag: 120, art: "reparatur" }, { id: "k2", datum: "2026-12-06", betrag: 30, art: "reifen" },
  { id: "k3", datum: "2026-12-07", betrag: 999, art: "reparatur" }, { id: "k4", datum: "2026-11-29", betrag: 500, art: "reparatur" },
];
const KOSTEN = [
  { id: "p1", kategorie: "ausbildung", datum: "2026-12-02", betrag: 200 }, { id: "p2", kategorie: "ausbildung", datum: "2026-11-30", betrag: 80 },
  { id: "p3", kategorie: "material", datum: "2026-12-02", betrag: 400 }, { id: "p4", kategorie: "ausbildung", datum: "2026-12-08", betrag: 60 },
];
const HAUS = [{ id: "h1", name: "Haus (erfunden)", kostenMonat: 3000, belegungen: [] }];

const client = () => {
  const c = new QueryClient();
  c.setQueryData(["kraftstoff", "leitstand"], { anfragen: ANFRAGEN });
  c.setQueryData(UNTERKUNFT_QK, HAUS); c.setQueryData(["unterkunft", "vertraege"], []); c.setQueryData(["unterkunft", "zahlungen"], []);
  c.setQueryData(["verwaltung", "uebersicht"], { kostenPositionen: KOSTEN });
  c.setQueryData(["fuhrpark", "uebersicht"], { kfzKosten: KFZ });
  return c;
};
const ALLE = ["fuel", "unterkunft", "kosten", "fzkosten", "todosall"];
const rendreBlock = ({ heute, art, erreichbar = ALLE, c = client() }) => renderToStaticMarkup(createElement(QueryClientProvider, { client: c },
  createElement(KostenJeAbteilung, { istErreichbar: (v) => erreichbar.includes(v), goto: () => {}, heute, startPeriode: art })));
const betragVon = (html, rolle) => {
  const m = new RegExp(`data-rolle="${rolle}"[^>]*>.*?data-betrag="([^"]*)"`).exec(html);
  return m ? m[1] : undefined;
};
const summe = (xs) => Math.round(xs.reduce((s, x) => s + x * 100, 0)) / 100;

describe("n°1020 · AUS = la vue d'aujourd'hui, à l'octet", () => {
  beforeEach(() => { schalter.an = false; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-22T10:00:00Z")); });
  afterEach(() => { vi.useRealTimers(); });
  for (const akteur of ["teamleiter", "chefin", "master"]) {
    it(`${akteur} : empreinte identique à la base, aucune requête des sources du bloc`, () => {
      rendreUeberwachung(UeberwachungTab, { akteur });
      const c = new QueryClient();
      const html = rendreUeberwachung(UeberwachungTab, { akteur, client: c });
      expect(empreinte(html)).toBe(EMPREINTE_HEUTE);
      expect(html).not.toContain("kostenblick-abteilung");
      const schluessel = c.getQueryCache().getAll().map((q) => JSON.stringify(q.queryKey));
      expect(schluessel.filter((k) => /unterkunft|verwaltung|fuhrpark/.test(k))).toEqual([]);
    });
  }
  it("AN : le bloc est dans la vue, juste après les Kraftstoff-Abweichungen", () => {
    schalter.an = true;
    const html = rendreUeberwachung(UeberwachungTab, { akteur: "chefin", erreichbar: ALLE });
    const i = html.indexOf('data-anker="kraftstoff-abweichungen"'), j = html.indexOf('data-anker="kostenblick-abteilung"');
    expect(i).toBeGreaterThan(-1);
    expect(j).toBeGreaterThan(i);
    expect(j).toBeLessThan(html.indexOf("ÜBERWACHUNG — ALLE ABTEILUNGEN"));
  });
});

describe("n°1020 · fenêtres Tag / KW / Monat", () => {
  it("KW ISO lundi–dimanche, y compris à cheval sur deux mois", () => {
    expect(K.kostenPeriode("woche", "2026-12-02")).toMatchObject({ von: "2026-11-30", bis: "2026-12-06", schluessel: "2026-W49" });
    expect(K.kostenPeriode("woche", "2026-11-30")).toMatchObject({ von: "2026-11-30", bis: "2026-12-06" });
    expect(K.kostenPeriode("woche", "2026-12-06")).toMatchObject({ von: "2026-11-30", bis: "2026-12-06" });
    expect(K.kostenPeriode("woche", "2026-12-07")).toMatchObject({ von: "2026-12-07", bis: "2026-12-13", schluessel: "2026-W50" });
    expect(K.kostenPeriode("woche", "2027-01-01")).toMatchObject({ von: "2026-12-28", bis: "2027-01-03", schluessel: "2026-W53" });
    expect(K.kostenPeriode("woche", "2026-12-02").label).toMatch(/^KW 49\/2026/);
  });
  it("mois civil (28/29/30/31 jours) et jour", () => {
    expect(K.kostenPeriode("monat", "2026-11-22")).toMatchObject({ von: "2026-11-01", bis: "2026-11-30", schluessel: "2026-11" });
    expect(K.kostenPeriode("monat", "2028-02-10")).toMatchObject({ von: "2028-02-01", bis: "2028-02-29" });
    expect(K.kostenPeriode("monat", "2026-12-31")).toMatchObject({ von: "2026-12-01", bis: "2026-12-31" });
    expect(K.kostenPeriode("tag", "2026-12-02")).toMatchObject({ von: "2026-12-02", bis: "2026-12-02", label: "02.12.2026" });
  });
  it("précédent / suivant", () => {
    expect(K.kostenPeriodeSchritt("tag", "2026-12-01", -1)).toBe("2026-11-30");
    expect(K.kostenPeriodeSchritt("woche", "2026-12-02", 1)).toBe("2026-12-09");
    expect(K.kostenPeriodeSchritt("monat", "2026-01-31", -1)).toBe("2025-12-01");
    expect(K.kostenPeriodeSchritt("monat", "2026-01-31", 1)).toBe("2026-02-01");
  });
});

describe("n°1020 · somme d'une Abteilung = somme de ses lignes (3 périodes témoins)", () => {
  const FAELLE = [
    { art: "tag", heute: "2026-12-02", kf: [25], fp: [], schu: [200] },
    { art: "woche", heute: "2026-12-02", kf: [40, 25, 33.5], fp: [120, 30], schu: [200, 80] },
    { art: "monat", heute: "2026-11-15", kf: [10, 40, 5], fp: [120, 500], schu: [80] },
  ];
  for (const f of FAELLE) {
    it(`${f.art} ${f.heute}`, () => {
      const html = rendreBlock(f);
      expect(betragVon(html, "kraftstoff")).toBe(summe(f.kf).toFixed(2));
      expect(betragVon(html, "fuhrpark")).toBe(summe(f.fp).toFixed(2));
      expect(betragVon(html, "schulung")).toBe(summe(f.schu).toFixed(2));
      const p = K.kostenPeriode(f.art, f.heute);
      // la tuile existante du Kraftstoff-Bericht pour la même période
      const kachel = berichtAggregat(ANFRAGEN, f.art).zeilen.find((z) => z.key === p.schluessel);
      expect(betragVon(html, "kraftstoff")).toBe((kachel ? kachel.gesamtFreigegeben : 0).toFixed(2));
      const uk = +betragVon(html, "unterkunft");
      const tot = summe([summe(f.kf), summe(f.fp), summe(f.schu), uk]);
      expect(betragVon(html, "gesamt")).toBe(tot.toFixed(2));
    });
  }
  it("Unterkunft (mois) = le « Soll » de la Buchhaltung Unterkunft du même mois", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-22T10:00:00Z"));
    try {
      const buch = renderToStaticMarkup(createElement(UnterkunftBuchhaltung, { unterkuenfte: HAUS, vertraege: [], zahlungen: [] }));
      const soll = /Soll ([\d.]+,\d\d)/.exec(buch.replace(/&nbsp;| /g, " "))[1];
      const html = rendreBlock({ art: "monat", heute: "2026-11-22" });
      expect(betragVon(html, "unterkunft")).toBe((+soll.replace(/\./g, "").replace(",", ".")).toFixed(2));
      expect(betragVon(html, "unterkunft")).toBe("3000.00");
      // la KW à cheval : 1 jour de novembre (3000/30) + 6 jours de décembre (3000/31 × 6)
      expect(betragVon(rendreBlock({ art: "woche", heute: "2026-12-02" }), "unterkunft")).toBe((100 + Math.round(3000 * 6 / 31 * 100) / 100).toFixed(2));
    } finally { vi.useRealTimers(); }
  });
});

describe("n°1020 · Kraftstoff = gesendet, jamais le Vorschlag", () => {
  it("une ligne Vorschlag ≠ gesendet compte au gesendet ; un Vorschlag seul ne compte pas", () => {
    const tag = K.kostenPeriode("tag", "2026-11-30");
    expect(K.kraftstoffKosten(ANFRAGEN, tag)).toBe(40);   // Vorschlag 50
    const mi = K.kostenPeriode("tag", "2026-12-02");
    expect(K.kraftstoffKosten(ANFRAGEN, mi)).toBe(25);    // ni les 99 proposés, ni les 11 abgelehnt
  });
});

describe("n°1020 · droits de lecture : non lisible → « nicht gemessen »", () => {
  it("teamleiter (sans fzkosten ni kosten) : Fuhrpark et Schulung « nicht gemessen », même avec des données en cache", () => {
    const html = rendreBlock({ art: "woche", heute: "2026-12-02", erreichbar: ["fuel", "unterkunft", "todosall"] });
    for (const r of ["fuhrpark", "schulung"]) {
      expect(betragVon(html, r)).toBe("");
      expect(html).toMatch(new RegExp(`data-rolle="${r}" data-gemessen="nein"`));
    }
    expect(html).not.toContain("150,00");   // 120 + 30 Fuhrpark de la KW
    expect(html).toContain("nicht dein Bereich"); expect(html).toContain("kostenblick-abteilung.kein-recht"); expect(html).not.toContain("nicht gemessen");   // N6 24.12 : kein Recht ist keine fehlende Lesung
    expect(html).toContain("Gesamt (gemessen)");
    expect(betragVon(html, "kraftstoff")).toBe("98.50");
  });
  it("logique pure : rien de lisible → total « nicht gemessen » (null), jamais 0", () => {
    const t = K.kostenJeAbteilung({ periode: K.kostenPeriode("tag", "2026-12-02"), lesbar: () => false, quellen: { kraftstoff: { anfragen: ANFRAGEN } } });
    expect(t.gesamt).toBeNull();
    expect(t.zeilen.every((z) => z.betrag === null && z.gemessen === false)).toBe(true);
  });
  it("lisible mais pas encore lu → « nicht gemessen », pas 0", () => {
    const t = K.kostenJeAbteilung({ periode: K.kostenPeriode("tag", "2026-12-02"), lesbar: () => true, quellen: {} });
    expect(t.zeilen.map((z) => z.grund)).toEqual(["nicht_gelesen", "nicht_gelesen", "nicht_gelesen", "nicht_gelesen"]);
  });
  it("clic sur une Abteilung → son écran existant", () => {
    const html = rendreBlock({ art: "woche", heute: "2026-12-02" });
    for (const r of ["kraftstoff", "unterkunft", "schulung", "fuhrpark"]) expect(html).toContain(`kostenblick-abteilung.oeffnen.${r}`);
    expect(K.KOSTEN_ABTEILUNGEN.map((a) => a.view)).toEqual(["fuel", "unterkunft", "kosten", "fzkosten"]);
  });
});

describe("n°1020 · aucune source de paie lue", () => {
  const ici = path.dirname(new URL(import.meta.url).pathname);
  const quellen = ["../../modules/koordination/kostenAbteilung.js", "../../modules/koordination/components/KostenJeAbteilung.jsx"]
    .map((f) => fs.readFileSync(path.resolve(ici, f), "utf8"));
  it("ni clé state:lohn*, ni lohnkonditionen, ni module de paie importé", () => {
    for (const s of quellen) {
      expect(s).not.toMatch(/state:lohn/i);
      expect(s).not.toMatch(/lohnkondition/i);
      expect(s).not.toMatch(/from\s+"[^"]*\/lohn[^"]*"/i);
      expect(s).not.toMatch(/queryKey:\s*\[[^\]]*lohn/i);
      expect(s).not.toMatch(/firmenErgebnis|buildGeld|lohnkosten|lohnBy/);   // identifiants (le mot « Lohnkosten » de la phrase d’écran ne lit rien)
    }
  });
  it("les requêtes du bloc rendu sont celles des quatre Abteilungen, aucune autre", () => {
    const c = client();
    rendreBlock({ art: "woche", heute: "2026-12-02", c });
    const keys = c.getQueryCache().getAll().map((q) => JSON.stringify(q.queryKey)).sort();
    expect(keys.some((k) => /lohn/i.test(k))).toBe(false);
  });
});
