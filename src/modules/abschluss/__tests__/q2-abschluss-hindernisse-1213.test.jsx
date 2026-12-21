// ============================================================
//  Z1 · Q2 6.L4 (13.12.2026) — Abschluss : « ce qui empêche de clore, par titulaire, avec la date de clôture prévue »
//  (clé zwilling:q2_konzept_1213).
//  ① le calcul pur : la Prüfung déjà calculée, rangée par titulaire (matrice des droits), date = règle du mois calendaire ;
//  ② MonatsAbschluss, rendu réel (react-dom/server) : AUS = le panneau d'hier au caractère près ; AN = le bloc en plus,
//     rien d'autre ne bouge ; mois fermé ou Prüfung absente → aucun bloc. Données inventées, aucun montant lu.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { Q2_SCHALTER } from "../../zwillingRegler/q2/schalter.js";
import { abschlussHindernisse, titulareFuer } from "../../zwillingRegler/q2/abschlussHindernisse.js";
import { abschlussPruefung } from "../logic.js";
import MonatsAbschluss from "../components/MonatsAbschluss.jsx";

const MONAT = "2026-11";
const ZIEL = { bestaetigt: { view: "unbest", wo: "Bestätigungen" }, ist: { view: "cockpit", wo: "Cockpit — Ist-Zeiten bestätigen" },
  belege: { view: "fuel", wo: "Kraftstoff" }, ln: { view: "ln", wo: "Leistungsnachweise" }, kosten: { view: "statzuord", wo: "Kosten-Zuordnung" },
  lohnpruefung: { wo: "PRÜFASSISTENT" }, klaerung: { wo: "Klärungen" } };
/** Une matrice inventée (même forme que profileMitAnsicht). */
const MATRIX = { unbest: ["master", "chefin", "teamleiter", "einsatzleiter", "lohn", "qm"], cockpit: ["master", "chefin", "einsatzleiter", "qm"],
  fuel: ["master", "chefin", "kraftstoff", "qm"], ln: ["master", "chefin", "lnb", "qm"], statzuord: ["master", "chefin", "qm"], lohn: ["master", "chefin", "lohn", "qm"] };
const pm = (v) => MATRIX[v] || [];
const PRUEF = abschlussPruefung({ monat: MONAT, offeneBelege: 2, offeneIstZeiten: 3, offeneVorschlaege: 1, offeneKlaerungen: 1 });
const karte = (k) => { schalterLeserSetzen(k ? () => k : null); _readFromFuerBank(k || {}); };

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });
afterEach(() => karte(null));

describe("① le calcul : par titulaire, date du mois calendaire", () => {
  it("les titulaires : les profils métier de la vue ; la GF, l'Administrator et le QM seulement si personne d'autre", () => {
    expect(titulareFuer("fuel", pm)).toEqual(["kraftstoff"]);
    expect(titulareFuer("unbest", pm)).toEqual(["teamleiter", "einsatzleiter", "lohn"]);
    expect(titulareFuer("statzuord", pm)).toEqual(["master", "chefin", "qm"]);
    expect(titulareFuer("inconnue", pm)).toEqual([]);
  });
  it("les points ouverts rangés par titulaire, le compte par profil, les points sans vue chez la vue Lohn", () => {
    const h = abschlussHindernisse({ pruefung: PRUEF, monat: MONAT, heute: "2026-12-13", ziel: ZIEL, profileMitAnsicht: pm });
    expect(h.offenGesamt).toBe(7);
    const by = Object.fromEntries(h.gruppen.map((g) => [g.drole, g]));
    expect(by.kraftstoff.punkte.map((p) => p.id)).toEqual(["belege"]);
    expect(by.kraftstoff.offen).toBe(2);
    expect(by.einsatzleiter.punkte.map((p) => p.id)).toEqual(["ist"]);
    expect(by.lohn.punkte.map((p) => p.id)).toEqual(["klaerung"]);
    expect(Object.keys(by)).toEqual(expect.arrayContaining(["master", "chefin", "qm"]));   // Kosten-Zuordnung : personne d'autre
    expect(by.master.punkte.map((p) => p.id)).toEqual(["kosten"]);
    expect(h.gruppen.every((g) => g.punkte.every((p) => !("betrag" in p)))).toBe(true);
    expect(h.ohneTitular).toEqual([]);
  });
  it("la date : le 1er du mois suivant ; « läuft noch » avant, sinon passée", () => {
    expect(abschlussHindernisse({ pruefung: PRUEF, monat: MONAT, heute: "2026-11-20", ziel: ZIEL, profileMitAnsicht: pm })).toMatchObject({ ab: "2026-12-01", laeuftNoch: true });
    expect(abschlussHindernisse({ pruefung: PRUEF, monat: "2026-12", heute: "2026-12-13", ziel: ZIEL, profileMitAnsicht: pm }).ab).toBe("2027-01-01");
    expect(abschlussHindernisse({ pruefung: PRUEF, monat: MONAT, heute: "2026-12-13", ziel: ZIEL, profileMitAnsicht: pm }).laeuftNoch).toBe(false);
  });
  it("sans Prüfung : null (rien deviné) ; un point sans titulaire est dit, jamais avalé", () => {
    expect(abschlussHindernisse({ pruefung: null, monat: MONAT })).toBe(null);
    const h = abschlussHindernisse({ pruefung: PRUEF, monat: MONAT, heute: "2026-12-13", ziel: ZIEL, profileMitAnsicht: () => [] });
    expect(h.gruppen).toEqual([]);
    expect(h.ohneTitular.map((p) => p.id)).toEqual(["ist", "belege", "kosten", "klaerung"]);
  });
});

describe("② MonatsAbschluss : le bloc « Was den Abschluss aufhält »", () => {
  const rendre = (ab, pruefung = PRUEF) => {
    queryClient.setQueryData(["abschluss", MONAT], ab);
    return renderToStaticMarkup(<QueryClientProvider client={queryClient}>
      <MonatsAbschluss monat={MONAT} monatLabel="November 2026" pruefung={pruefung} lohnRes={null} drole="lohn" toast={null} goto={null} schreibRechte={null} nurZustand />
    </QueryClientProvider>);
  };
  const OFFEN = { monat: MONAT, status: "offen", verlauf: [] };
  it("AUS (absente, « aus », « AN ») : le panneau d'hier au caractère près ; AN : le même panneau + le bloc seul", () => {
    karte(null); const gestern = rendre(OFFEN);
    expect(gestern).not.toContain("abschluss.hindernisse");
    for (const k of [{ [Q2_SCHALTER]: "aus" }, { [Q2_SCHALTER]: "AN" }]) { karte(k); expect(rendre(OFFEN)).toBe(gestern); }
    karte({ [Q2_SCHALTER]: "an" }); const an = rendre(OFFEN);
    const block = an.match(/<section class="tb-auftrag"[^>]*data-anker="abschluss\.hindernisse"[\s\S]*?<\/section>/)[0];
    expect(an.replace(block, "")).toBe(gestern);
    expect(block).toContain("Was den Abschluss aufhält");
    expect(block).toContain("nach Zuständigen");
    expect(block).toMatch(/Abschluss (möglich seit|geplant ab) \d{2}\.\d{2}\.\d{4}/);
    expect(block).toContain("Ein eigenes Zieldatum ist in der App nicht hinterlegt");
    expect(block).toContain('data-zustaendig="kraftstoff"');
    expect(block).not.toMatch(/€|<select|type="date"/);
  });
  it("AN, mois fermé ou Prüfung absente : aucun bloc", () => {
    karte({ [Q2_SCHALTER]: "an" });
    expect(rendre(OFFEN, null)).not.toContain("abschluss.hindernisse");
    const ZU = { monat: MONAT, status: "geschlossen", erzwungen: false, notiz: null, geschlossenVon: "Lohnbuchhaltung", geschlossenAm: "2026-12-01T06:00:00.000Z",
      schnappschuss: { lohn: { mitarbeiter: 1, netMin: 60, brutto: 1, auszahlung: 1 }, offenBeimSchliessen: 0 }, verlauf: [] };
    expect(rendre(ZU)).not.toContain("abschluss.hindernisse");
  });
  it("AN, rien d'ouvert : le bloc dit « Nichts hält den Abschluss auf »", () => {
    karte({ [Q2_SCHALTER]: "an" });
    expect(rendre(OFFEN, abschlussPruefung({ monat: MONAT }))).toContain("Nichts hält den Abschluss auf");
  });
});
