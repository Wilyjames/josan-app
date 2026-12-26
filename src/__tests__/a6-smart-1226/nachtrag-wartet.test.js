// A6 · 26.12.2026 — ein Nachtrag liegt länger als die Nachfassfrist beim Kunden (business:nachtrag_wartet_1226). ERFUNDENE DATEN.
import { afterEach, describe, expect, it } from "vitest";
import * as F from "../../data/backendFlag.js";
import { nachtragWartetListe, NACHTRAG_WARTET_SCHALTER } from "../../modules/projekte/nachtragWartet1226.js";
import { entscheidungenFuer, zaehlerFuerMenue } from "../../lib/entscheidungen.js";
import { n3Abfragen } from "../../hooks/useC2Quellen.js";
import { ALLE_PROFILE, ansichtenVon } from "../../lib/roles.js";
import { wasLiegtBei } from "../../modules/zwillingNeu/kern/liste.js";
import { kompassAngaben } from "../../modules/zwillingNeu/kern/kompassZeile.js";
import { genauMerken, genauer } from "../../modules/zwillingNeu/kern/zielOrt.js";
import { hin } from "../../modules/zwillingNeu/kern/Karten.jsx";
import { projektZielNehmen } from "../../modules/projekte/projektZiel1223.js";
import { auftragFuer } from "../../modules/smart/profil/auftrag.js";

afterEach(() => { F._readFromFuerBank({}); genauMerken("nachtrag_wartet", [], () => null); });
const HEUTE = "2026-12-26", P = [{ id: "p1", titel: "Übung Nord" }];
const N = (o = {}) => ({ id: "n1", projektId: "p1", nr: "N-001", betreff: "Mehr Posten", status: "eingereicht", betrag: 4711, verlauf: [{ nach: "eingereicht", ts: "2026-12-05T09:00:00Z" }], ...o });

describe("die Quelle", () => {
  it("21 Tage beim Kunden : eine Zeile, mit Frist, ohne Betrag", () => {
    const l = nachtragWartetListe(P, [N()], HEUTE);
    expect(l).toEqual([{ id: "n1", name: "Übung Nord · N-001 Mehr Posten", baustelle: "", frist: "2026-12-19", tage: 21, grund: "Seit 21 Tagen beim Kunden, noch keine Antwort", stand: "offen", projektId: "p1" }]);
    expect(JSON.stringify(l)).not.toMatch(/€|4711/);
  });
  it("genau 14 Tage : noch nicht ; 15 : ja ; die Frist des Projekts geht vor", () => {
    expect(nachtragWartetListe(P, [N({ antragDatum: "2026-12-12" })], HEUTE)).toEqual([]);
    expect(nachtragWartetListe(P, [N({ antragDatum: "2026-12-11" })], HEUTE)).toHaveLength(1);
    expect(nachtragWartetListe([{ ...P[0], tracker: { nachfassenTage: 30 } }], [N()], HEUTE)).toEqual([]);
  });
  it("beantwortet, zurückgezogen, gelöscht, Projekt weg oder ohne Datum : keine Zeile", () => {
    for (const status of ["erfasst", "pruefung", "genehmigt", "abgerechnet", "abgelehnt", "storniert"]) expect(nachtragWartetListe(P, [N({ status })], HEUTE), status).toEqual([]);
    expect(nachtragWartetListe(P, [N({ geloescht: true }), N({ verlauf: [] }), N({ projektId: "fremd" }), null], HEUTE)).toEqual([]);
    expect(nachtragWartetListe([{ ...P[0], archiviert: true }], [N()], HEUTE)).toEqual([]);
    expect(nachtragWartetListe(null, [N()], HEUTE)).toEqual([]); expect(nachtragWartetListe(P, [N()], "")).toEqual([]);
  });
});

describe("wer es sieht", () => {
  const welt = { nachtragWartet: nachtragWartetListe(P, [N()], HEUTE) }, da = (p) => entscheidungenFuer(p, welt).filter((e) => e.regel === "nachtrag_wartet");
  it("AUS : nichts gelesen, nichts gezeigt", () => { for (const p of ALLE_PROFILE) { expect(n3Abfragen(p).ntWartet, p).toBeUndefined(); expect(da(p), p).toEqual([]); } });
  it("AN : nur wer den Schirm Projekte schon hat, die Geschäftsführung dabei", () => {
    F._readFromFuerBank({ [NACHTRAG_WARTET_SCHALTER]: "an" });
    for (const p of ALLE_PROFILE) { const auf = ansichtenVon(p).includes("projekte"); expect(!!n3Abfragen(p).ntWartet, p).toBe(auf); if (!auf) expect(da(p), p).toEqual([]); }
    for (const p of ["chefin", "projektmanager"]) { expect(da(p), p).toHaveLength(1); expect(zaehlerFuerMenue(p, welt).projekte, p).toBeGreaterThan(0); }
  });
  it("die Zeile : wer, bis wann, wann fertig ; der Knopf öffnet genau diesen Nachtrag", () => {
    F._readFromFuerBank({ [NACHTRAG_WARTET_SCHALTER]: "an" }); genauMerken("nachtrag_wartet", welt.nachtragWartet, (x) => ({ view: "projekte", such: [`nachtrag:${x.id}`], projektId: x.projektId }));
    const l = wasLiegtBei({ profil: "chefin", jetzt: Date.parse("2026-12-26T09:00:00Z"), teile: { FILES: { chefin: { faelle: da("chefin"), ungelesen: [], abgeglichen: true } }, DRAN: { vorgaenge: [], nichtGelesen: [] }, FAELLE: { faelle: [], nichtGelesen: [] }, SPAETER: [] } });
    expect(l.eintraege).toHaveLength(1); const e = l.eintraege[0], k = kompassAngaben(e, "chefin");
    expect(e.was).toBe("Ein Nachtrag liegt ohne Antwort beim Kunden"); expect(e.geste).toBe("Nachtrag öffnen");
    expect(k.wer).toBe("Zuständig: Projektmanager"); expect(k.frist).toBe("überfällig seit 19.12.2026"); expect(k.fertig).toContain("Der Kunde hat geantwortet");
    expect(genauer(e)).toMatchObject({ such: ["nachtrag:n1"], ziel: { view: "projekte", projektId: "p1" } });
    let auf = null; hin((z) => { auf = z; }, e, []); expect(auf.view).toBe("projekte"); expect(projektZielNehmen()).toBe("p1");
    const a = auftragFuer("chefin", e); expect(JSON.stringify(a)).toContain("Frag den Projektmanager");
  });
});
