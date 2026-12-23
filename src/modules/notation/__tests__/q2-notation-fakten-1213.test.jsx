// ============================================================
//  Z1 · Q2 6.V4 (13.12.2026) — Notation : « des points objectifs proposés depuis les faits enregistrés »
//  (clé zwilling:q2_konzept_1213).
//  ① le calcul pur (notationFakten) : Tankbeleg-Erinnerung ouverte, Nachweis échu non renouvelé ; jamais un médical ;
//     un fait déjà proposé ou compté ne revient pas ; source désactivée = rien ;
//  ② la porte (notationRepository.faktVorschlagen, KV réel) : une proposition « vorgeschlagen », sans point posé ;
//     la décision (ereignisEntscheiden) pose le point de SA source ; une par fait ; le compte Mitarbeiter n'écrit pas ;
//  ③ l'écran (rendu réel) : AUS = l'écran d'hier au caractère près ; AN = le bloc « Aus erfassten Fakten » en plus.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";

const H = vi.hoisted(() => ({ no: null }));
vi.mock("../hooks.js", () => ({ useNotation: () => H.no }));
vi.mock("../../bestaetigung/index.js", () => ({ useBestaetigung: () => ({ statusMap: {} }), alleSchichtenVon: () => [], offeneVon: () => [] }));

import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { Q2_SCHALTER } from "../../zwillingRegler/q2/schalter.js";
import { faktVorschlaege } from "../../zwillingRegler/q2/notationFakten.js";
import { notationRepository, NOTATION_KEY } from "../repository.js";

const HEUTE = "2026-12-13";
const TYPEN = [{ id: "t-stapler", name: "Staplerschein", kategorie: "qualifikation" }, { id: "t-g25", name: "G25", kategorie: "medizinisch" }];
const DOKS = [
  { id: "d1", mitarbeiterId: "m1", typId: "t-stapler", ablaufAm: "2026-11-30" },            // échu, pas renouvelé → fait
  { id: "d2", mitarbeiterId: "m2", typId: "t-stapler", ablaufAm: "2026-10-01" },            // échu mais renouvelé (d3)
  { id: "d3", mitarbeiterId: "m2", typId: "t-stapler", ablaufAm: "2027-10-01" },
  { id: "d4", mitarbeiterId: "m1", typId: "t-g25", ablaufAm: "2026-01-01" },                // médical : jamais
  { id: "d5", mitarbeiterId: "m3", typId: "t-stapler", ablaufAm: "2026-12-20" },            // encore valable
];
const JETZT = new Date("2026-12-13T10:00:00Z");
/** Anfragen Kraftstoff (forme du Leitstand) : argent parti, Beleg absent depuis 11 jours (fait) / 3 jours (pas mûr) /
 *  versement à 0 € (chasse close) / Beleg là. */
const ANFRAGEN = [
  { id: "a7", maId: "m3", transaktion: { betrag: 80, gesendetAm: "2026-12-02T08:00:00Z" }, beleg: null },
  { id: "a8", maId: "m1", transaktion: { betrag: 60, gesendetAm: "2026-12-10T08:00:00Z" }, beleg: null },
  { id: "a9", maId: "m1", transaktion: { betrag: 0, gesendetAm: "2026-11-01T08:00:00Z" }, beleg: null },
  { id: "a10", maId: "m1", transaktion: { betrag: 50, gesendetAm: "2026-11-01T08:00:00Z" }, beleg: { id: "b1", status: "eingereicht" } },
];
const karte = (k) => { schalterLeserSetzen(k ? () => k : null); _readFromFuerBank(k || {}); };

describe("① le calcul : seulement des faits enregistrés", () => {
  const f = (o = {}) => faktVorschlaege({ maDokumente: DOKS, dokumentTypen: TYPEN, anfragen: ANFRAGEN, jetzt: JETZT, heute: HEUTE, ...o });
  it("Tankbeleg manquant depuis ≥ 7 jours (règle du module, clé = l'Anfrage), Nachweis échu non renouvelé — rien d'autre", () => {
    const l = f();
    expect(l.map((x) => x.key).sort()).toEqual(["dokument_verspaetung|d1", "tankbeleg_fehlt|a7"]);
    expect(l.find((x) => x.quelle === "dokument_verspaetung")).toMatchObject({ mitarbeiterId: "m1", delta: -2, notiz: "Staplerschein abgelaufen, nicht erneuert — Punktabzug nach dem Bewertungsschema, kein Sperrgrund im Plan", seit: "2026-11-30" });
    expect(l.find((x) => x.quelle === "tankbeleg_fehlt")).toMatchObject({ mitarbeiterId: "m3", delta: -2, refTabelle: "fuelreq", refId: "a7", notiz: "Tankbeleg fehlt seit 11 Tagen", seit: "2026-12-09" });
    expect(JSON.stringify(l)).not.toMatch(/G25|€|80,00/);
  });
  it("déjà proposé ou déjà compté : ne revient pas ; source désactivée : rien ; personne inconnue : rien", () => {
    expect(f({ notenVorschlaege: [{ quelle: "dokument_verspaetung", refId: "d1" }] }).map((x) => x.key)).toEqual(["tankbeleg_fehlt|a7"]);
    expect(f({ ereignisse: [{ quelle: "tankbeleg_fehlt", refId: "a7" }] }).map((x) => x.key)).toEqual(["dokument_verspaetung|d1"]);
    expect(f({ regeln: { aktiv: { tankbeleg_fehlt: false, dokument_verspaetung: false } } })).toEqual([]);
    expect(f({ mitarbeiter: [{ id: "m9" }] })).toEqual([]);
  });
});

describe("② la porte : proposer n'est pas poser", () => {
  beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Bank", rolle: "einsatzleiter", drole: "einsatzleiter" }); });
  afterEach(() => setVerlaufAkteur(null));
  it("une proposition « vorgeschlagen », aucun point ; une seule par fait ; la décision pose le point de SA source", async () => {
    const a = { mitarbeiterId: "m1", quelle: "dokument_verspaetung", refTabelle: "ma_dokumente", refId: "d1", notiz: "Staplerschein abgelaufen, nicht erneuert — Punktabzug nach dem Bewertungsschema, kein Sperrgrund im Plan", seit: "2026-11-30" };
    const v = await notationRepository.faktVorschlagen(a);
    expect(v).toMatchObject({ status: "vorgeschlagen", quelle: "dokument_verspaetung", delta: -2, refId: "d1" });
    expect((await notationRepository.faktVorschlagen(a)).id).toBe(v.id);
    let S = await sGet(NOTATION_KEY, {});
    expect(S.notenVorschlaege.length).toBe(1);
    expect(S.bewertungEreignisse || []).toEqual([]);
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen", begruendung: "Nachweis seit zwei Wochen fällig", wer: "Bank" });
    S = await sGet(NOTATION_KEY, {});
    expect(S.bewertungEreignisse.map((e) => [e.quelle, e.delta, e.refId])).toEqual([["dokument_verspaetung", -2, "d1"]]);
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "abgelehnt", begruendung: "", wer: "Bank" });
    S = await sGet(NOTATION_KEY, {});
    expect(S.bewertungEreignisse.filter((e) => e.refId === "d1")).toEqual([]);
  });
  it("source inconnue, fait absent, compte Mitarbeiter : refusé", async () => {
    await expect(notationRepository.faktVorschlagen({ mitarbeiterId: "m1", quelle: "manuell", refId: "x" })).rejects.toThrow("Unbekannte Quelle");
    await expect(notationRepository.faktVorschlagen({ mitarbeiterId: "m1", quelle: "tankbeleg_fehlt", refId: "" })).rejects.toThrow("Ohne erfassten Fakt");
    setVerlaufAkteur({ name: "MA", rolle: "mitarbeiter", drole: "mitarbeiter" });
    await expect(notationRepository.faktVorschlagen({ mitarbeiterId: "m1", quelle: "tankbeleg_fehlt", refId: "a7" })).rejects.toThrow("Keine Berechtigung");
  });
});

describe("③ l'écran Notation", async () => {
  const { default: StellungnahmeBereich } = await import("../components/StellungnahmeBereich.jsx");
  const { default: NotationFakten } = await import("../../zwillingRegler/q2/NotationFakten.jsx");
  const MA = [{ id: "m1", name: "Person A (erfunden)" }, { id: "m3", name: "Person C (erfunden)" }];
  const VS = [{ id: "v1", mitarbeiterId: "m1", quelle: "puenktlichkeit", delta: -2, minutenVerspaetung: 12, status: "vorgeschlagen", createdAt: "2026-12-10T07:00:00Z", notiz: "Check-in: 12 Min. später" }];
  const NO = { laedt: false, bewertungEreignisse: [], stellungnahmen: [], notenVorschlaege: VS, regeln: null, regelnEigen: false, refresh: () => {} };
  const rendre = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><StellungnahmeBereich akteur="einsatzleiter" mitarbeiter={MA} /></QueryClientProvider>);
  beforeEach(() => { H.no = NO; queryClient.clear(); });
  afterEach(() => karte(null));
  it("AUS (absente, « aus », « AN ») : l'écran d'hier ; AN : le même écran + le bloc seul", () => {
    karte(null); const gestern = rendre();
    expect(gestern).not.toContain("notation.fakten");
    for (const k of [{ [Q2_SCHALTER]: "aus" }, { [Q2_SCHALTER]: "AN" }]) { karte(k); expect(rendre()).toBe(gestern); }
    karte({ [Q2_SCHALTER]: "an" });
    queryClient.setQueryData(["q2", "notation-fakten"], { verwaltung: { maDokumente: DOKS, dokumentTypen: TYPEN }, anfragen: ANFRAGEN });
    const an = rendre();
    const block = an.match(/<section class="sec" data-anker="notation\.fakten">[\s\S]*?<\/section>/)[0];
    expect(an.replace(block, "")).toBe(gestern);
    expect(block).toContain("Aus erfassten Fakten");
    expect(block).toContain("Person A (erfunden)");
    expect(block).toContain("Staplerschein abgelaufen, nicht erneuert — Punktabzug nach dem Bewertungsschema, kein Sperrgrund im Plan");
    expect(block).toContain("Vorschlagen");
    expect(block).toContain("wird pro Person nicht erfasst");
    expect(block).not.toMatch(/G25|€|<select|type="date"/);
  });
  it("sources illisibles : l'écran le dit ; sans droit d'écrire : aucun geste", () => {
    const h = renderToStaticMarkup(<QueryClientProvider client={queryClient}><NotationFakten notation={NO} mitarbeiter={MA} darf={false} fakten={{ verwaltung: null, anfragen: null }} /></QueryClientProvider>);
    expect(h).toContain("Personalakte nicht gelesen");
    expect(h).toContain("Kraftstoff-Anfragen nicht gelesen");
    const h2 = renderToStaticMarkup(<QueryClientProvider client={queryClient}><NotationFakten notation={NO} mitarbeiter={MA} darf={false} fakten={{ verwaltung: { maDokumente: DOKS, dokumentTypen: TYPEN }, anfragen: ANFRAGEN }} /></QueryClientProvider>);
    expect(h2).toContain("Staplerschein");
    expect(h2).not.toContain("Vorschlagen</button>");
  });
  it("une proposition de fait dit son fait ; la ponctualité garde sa ligne d'hier (minutes)", () => {
    karte(null);
    H.no = { ...NO, notenVorschlaege: [...VS, { id: "v2", mitarbeiterId: "m3", quelle: "tankbeleg_fehlt", delta: -2, status: "vorgeschlagen", createdAt: "2026-12-11T07:00:00Z", notiz: "Tankbeleg fehlt seit 11 Tagen" }] };
    const h = rendre();
    expect(h).toContain("+12′");
    expect(h).toContain("Tankbeleg fehlt seit 11 Tagen");
    expect((h.match(/0′/g) || []).length).toBe(0);
  });
});
