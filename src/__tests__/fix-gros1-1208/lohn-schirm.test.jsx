// ============================================================
//  gros-1 (08.12.2026) — LohnBereich rendu (renderToStaticMarkup), AUS et AN
//  de read_from["stamm:fix_gros1_1208"]. Monde inventé, aucun nom réel.
//  · n°10 : un lien ouvre un mois hors de la barre → AN : les flèches mènent quelque part.
//  · n°4  : Mitarbeiter-Verlauf, profil sans lohn_export → AN : pas de bouton d'export.
//  · n°14 : Konditionen, profil sans « lohn » → AN : les sections en lecture, le refus nommé.
//  · AUS  : empreinte md5 des rendus = celle de la base b27562e58a (ECRAN_MD5_AUS).
//  Plus des formes de source pour les gestes non rendables sans DOM (n°3, 5, 6, 7, 15, 16, 17, 18).
// ============================================================
import { nameVorher } from "../wily-1224/_nameVorher.js";   // WILY-1224 : l'empreinte d'avant se prend avec l'ancien nom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { vorGleit } from "../c4-gardes-1223/_kartenVorher1226.js";   // CSS-BUERO 26.12 : lange Listen gleiten am Telefon
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";

const schalter = { an: false };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an && d === "stamm:fix_gros1_1208" }));
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { queryClient } = await import("../../data/queryClient.js");
const { emptyBlock } = await import("../../lib/woche.js");
const { LOHN_FREIGABE_QK } = await import("../../modules/lohn/repository.js");
const { LOHN_KONFIG_DEF } = await import("../../modules/lohn/logic.js");
const { default: LohnBereich } = await import("../../modules/lohn/components/LohnBereich.jsx");

const NAME = "P-G1-ALPHA"; const FKT = "100 SI";
const MA = { id: "ma-g1", name: NAME, funktionen: [FKT] };
const SD = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 16.5 } } };
const VW = { dokumentTypen: [], maDokumente: [], maFunktionen: { [MA.id]: [FKT] }, schulungen: [] };
function woche() {
  const b = emptyBlock(); b.addr = "Adresse G1";
  for (let d = 0; d < 5; d++) { b.titles[d] = "BS-G1"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde G1", anr: "A-1" }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d < 5 ? FKT : "", gemeldet: d < 5 ? NAME : "", abgerechnet: "", auto: "" })) }];
  return { tag: "07.09-13.09", monday: "2026-09-07T00:00:00.000Z", blocks: [b] };
}
const rendre = ({ drole = "lohn", tabZiel = null } = {}) => {
  queryClient.setQueryData(["lohn", "konfig"], { ...LOHN_KONFIG_DEF, nurBestaetigt: false });
  queryClient.setQueryData(LOHN_FREIGABE_QK, {});
  queryClient.setQueryData(["verwaltung", "uebersicht"], VW);
  queryClient.setQueryData(["antraege", "lohn"], []);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(LohnBereich, { data: { weeks: [woche()], stammdaten: SD }, ist: {}, setStammdaten: () => {}, toast: () => {}, drole, goto: () => {}, tabZiel })));
};
const ECRAN = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");

beforeEach(() => { schalter.an = false; setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; queryClient.clear(); vi.useFakeTimers(); vi.setSystemTime(new Date("2026-09-15T09:05:00.000Z")); });
afterEach(() => { vi.useRealTimers(); });

const FAELLE = [
  ["monat-lohn", { drole: "lohn" }],
  ["monat-ziel-maerz", { drole: "lohn", tabZiel: { tab: "monat", monat: "2026-03", t: 1 } }],
  ["verlauf-lohn", { drole: "lohn", tabZiel: { tab: "verlauf", t: 2 } }],
  ["verlauf-teamleiter", { drole: "teamleiter", tabZiel: { tab: "verlauf", t: 3 } }],
  ["konditionen-lohn", { drole: "lohn", tabZiel: { tab: "konditionen", t: 4 } }],
  ["konditionen-teamleiter", { drole: "teamleiter", tabZiel: { tab: "konditionen", t: 5 } }],
];
// Empreinte mesurée sur la base b27562e58a (mêmes fichiers de banc, fichiers d'écran d'origine), TZ UTC et Europe/Berlin.
// A6, 23.12.2026 : ad4a853b… → a6a484db… : une seule différence, la phrase de tête du Lohn-Monat nomme aussi « 5 Leistungsnachweise fehlen », que la clôture du même écran comptait déjà.
// A5 23.12 : « PRÜFASSISTENT · 2026-09 » → « September 2026 » et les blancs français des aides (« ; » « : »).
// Réunion c4/app-gesamt-1223, 23.12 : les deux ensemble, plus les guillemets allemands d'une aide (« Außendienst » → „Außendienst“, S2). Comparé balise par
// balise au rendu de la production h96k : ces mots seuls changent, aucun montant, aucune heure.
// S5, 24.12.2026 : comparé balise par balise à f58db7130e7 : le « W » de Wily à la place du « J » dans le bouton, et le Prüfassistent refait (8a539089799, ordre du Chef : phrase, liste alignée, pied de carte). Aucun montant, aucune heure, aucun mot en moins.
// Réunion du train 33 (24.12.2026) : comparé balise par balise au train 32 : le seul écart est le bloc « Arbeitgeberanteile » de Z2 dans Konditionen (deux rendus sur six) ; aucun montant, aucune heure.
// Réunion du train 34 (24.12.2026) : comparé balise par balise au train 33 : seule l'aide de la pastille « Abrechnung Baustelle » change (Z4 : « auf dem AZK-Konto » au lieu de « im Folgemonat ausgezahlt ») ; aucun montant, aucune heure.
const ECRAN_MD5_AUS = "f4bb0c1164424b6b714150144d23df53";

describe("AUS · l'écran rendu est celui d'avant, octet pour octet", () => {
  it("md5 des six rendus = la base", () => {
    const h = createHash("md5");
    for (const [n, p] of FAELLE) { queryClient.clear(); h.update(n + "\n" + vorGleit(nameVorher(rendre(p))) + "\n"); }
    const md5 = h.digest("hex");
    console.log("[gros-1] ECRAN_MD5_AUS =", md5);
    if (ECRAN_MD5_AUS !== "__BASE_MD5__") expect(md5).toBe(ECRAN_MD5_AUS);
  });
});

describe("PAIE · avec la clé AN, aucun montant ne change", () => {
  it("Lohn-Monat (Lohnbuchhaltung) : le rendu AN est octet pour octet le rendu AUS — mêmes euros, mêmes heures", () => {
    const aus = rendre({ drole: "lohn" });
    expect(aus).toMatch(/€/);
    queryClient.clear(); schalter.an = true;
    expect(rendre({ drole: "lohn" })).toBe(aus);
  });
  it("Verlauf (Lohnbuchhaltung) : idem", () => {
    const aus = rendre({ drole: "lohn", tabZiel: { tab: "verlauf", t: 2 } });
    queryClient.clear(); schalter.an = true;
    expect(rendre({ drole: "lohn", tabZiel: { tab: "verlauf", t: 2 } })).toBe(aus);
  });
});

describe("n°10 · un lien vers un mois absent de la barre", () => {
  it("AUS : les deux flèches éteintes (le constat)", () => {
    const html = rendre({ tabZiel: { tab: "monat", monat: "2026-03", t: 1 } });
    expect(html).toContain('title="2026-03"');
    expect(html).toContain('<button disabled="">‹</button>');
    expect(html).toMatch(/<button disabled="">›<\/button>/);
  });
  it("AN : la flèche droite mène au premier mois offert", () => {
    schalter.an = true;
    const html = rendre({ tabZiel: { tab: "monat", monat: "2026-03", t: 1 } });
    expect(html).toContain('title="2026-03"');
    expect(html).toMatch(/title="September 2026" aria-label="September 2026">›<\/button>/);
  });
});

describe("n°4 · Mitarbeiter-Verlauf : les exports sous lohn_export", () => {
  it("AUS : le Teamleiter voit PDF (Vorlage), Übersicht, CSV (le constat)", () => {
    const html = rendre({ drole: "teamleiter", tabZiel: { tab: "verlauf", t: 3 } });
    expect(html).toContain("PDF (Vorlage)");
  });
  it("AN : le Teamleiter lit le refus ; la Lohnbuchhaltung garde ses boutons", () => {
    schalter.an = true;
    const tl = rendre({ drole: "teamleiter", tabZiel: { tab: "verlauf", t: 3 } });
    expect(tl).not.toContain("PDF (Vorlage)");
    expect(tl).toContain("Export nur für die Lohnbuchhaltung");
    queryClient.clear();
    const lohn = rendre({ drole: "lohn", tabZiel: { tab: "verlauf", t: 2 } });
    expect(lohn).toContain("PDF (Vorlage)");
  });
});

describe("n°14 · Konditionen en lecture sans le droit « lohn »", () => {
  const zahl = (html) => (html.match(/<fieldset[^>]*disabled=""/g) || []).length;
  it("AN : Teamleiter → deux fieldsets fermés de plus, le refus nomme le droit ; lohn → aucun", () => {
    const tlAus = rendre({ drole: "teamleiter", tabZiel: { tab: "konditionen", t: 5 } });
    queryClient.clear(); schalter.an = true;
    const tlAn = rendre({ drole: "teamleiter", tabZiel: { tab: "konditionen", t: 5 } });
    expect(zahl(tlAn) - zahl(tlAus)).toBe(2);
    expect(tlAn).toContain("(lohn)");
    queryClient.clear();
    const lohnAn = rendre({ drole: "lohn", tabZiel: { tab: "konditionen", t: 4 } });
    queryClient.clear(); schalter.an = false;
    const lohnAus = rendre({ drole: "lohn", tabZiel: { tab: "konditionen", t: 4 } });
    expect(zahl(lohnAn)).toBe(zahl(lohnAus));
  });
});

describe("formes de source (gestes hors rendu statique)", () => {
  const bloc = (von, bis) => ECRAN.slice(ECRAN.indexOf(von), ECRAN.indexOf(bis, ECRAN.indexOf(von)));
  it("n°3 : PDF et Excel demandent abweichungFreigeben sous AN", () => {
    expect(bloc("  const pdf = async () => {", "  const excel = async")).toContain("if (schalterAn(FIX_GROS1) && !(await abweichungFreigeben())) return;");
    expect(bloc("  const excel = async () => {", "  return (")).toContain("if (schalterAn(FIX_GROS1) && !(await abweichungFreigeben())) return;");
    expect((ECRAN.match(/if \(!\(await abweichungFreigeben\(\)\)\) return;/g) || []).length).toBe(3);   // AUD-D16-G5-001 : les trois d'avant, intacts
  });
  it("n°6 : ladeCsv rend sa promesse ; les quatre CSV ne tracent qu'après la sortie sous AN", () => {
    expect(ECRAN).toContain("return dateiAusgeben({ blob, name }).catch((e) => ({ fehler: e }));");
    expect((ECRAN.match(/const ausg = ladeCsv\(datei, inhalt\);/g) || []).length).toBe(4);
    expect((ECRAN.match(/ausgabeGelungen\(ausg, /g) || []).length).toBe(4);
  });
  it("n°5 : le CSV du Verlauf a son filet", () => {
    expect(ECRAN).toContain("if (imFilet(verlaufCsvFilet, schalterAn(FIX_GROS1), () => csv(), verlaufExportFehler)) return;");
  });
  it("n°7 : sous AN, Aktiv, gültig ab, Absenz, Standard, Pausenstufen passent par geprueftSchreiben avant le journal", () => {
    for (const a of ['"zuschlag_regel_geaendert", { regel: r.name || "—", feld: "aktiv" }', '"zuschlag_regel_geaendert", { regel: r.name || "—", feld: "gültig ab" }, vorher, w',
      '"absenz_regel_geaendert", { vertragsart: v.label, kategorie: z.name }, vorher, an', '"absenz_regeln_standard"', '"pausenregel_stufe_entfernt"', '"pausenregel_stufe_hinzugefuegt"']) {
      const i = ECRAN.indexOf("ok: () => journal(" + a);
      expect(i, a).toBeGreaterThan(-1);
      expect(ECRAN.lastIndexOf("if (fixK) {", i)).toBeGreaterThan(ECRAN.lastIndexOf("\n", i));
    }
  });
  it("n°15/16/17/18 : sentinelle par ligne, attente par maId, contrat par maId, un geste à la fois", () => {
    expect(ECRAN).toContain("datevZeilen({ ...resA, rows: [A] }, sd, { istFrei: istFreiFuerExport })");
    expect(ECRAN).toContain("wartet={!!freigabeWartet[wartKey(A.name, A)]}");
    expect(ECRAN).toContain("(sd.mitarbeiter || []).find((m) => m && m.id === A.maId)) || maByName(sd, A.name)");
    for (const g of ["pdf", "excel", "csv", "datev", "gesamt", "freigeben"]) expect(ECRAN).toContain(`einmal(gesteZustand, schalterAn(FIX_GROS1), "${g}"`);
  });
});
