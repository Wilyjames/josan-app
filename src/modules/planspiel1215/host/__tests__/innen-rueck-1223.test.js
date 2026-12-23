// C2-ANSCHLUSS-MITTEL · 23.12.2026 — banc de host/innenRueck1223.js : demandes de LN, retours, notes. Données inventées.
import { describe, it, expect, vi } from "vitest";
import * as N from "../../../notation/logic.js";
import { lnAnfragenFlach, lnAnfragenLesen, notenAus, notenLesen, rueckFlach, rueckLesen } from "../innenRueck1223.js";
const WEEKS = [{ tag: "w51", monday: "14.12.2026", blocks: [] }], MA = [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }, { id: "m3", name: "Bert Beispiel" }];
describe("innenRueck1223", () => {
  it("demandes de LN : le nombre de personnes, jamais leurs noms ; sans l'écran rien n'est demandé", async () => {
    const roh = [{ id: "a1", key: "w51|2", titel: "Gleis Nord", von: "2026-12-14", bis: "2026-12-15", empfaenger: ["Anna Muster", "GEHEIM"], status: "offen", mahnungen: 1, letzteMahnung: "2026-12-16T08:00:00Z", wer: "GEHEIM", createdAt: "2026-12-15T08:00:00Z" }];
    expect(lnAnfragenFlach(WEEKS, roh)).toEqual([{ id: "a1", montag: "2026-12-14", bi: 2, name: "Gleis Nord", von: "2026-12-14", bis: "2026-12-15", status: "offen", am: "2026-12-15", mahnungen: 1, letzte: "2026-12-16", an: 2 }]);
    const lesen = vi.fn(async () => roh); expect(await lnAnfragenLesen(WEEKS, ["plan"], { lesen })).toBeNull(); expect(lesen).not.toHaveBeenCalled(); expect(await lnAnfragenLesen(WEEKS, ["ln"], { lesen: async () => null })).toBeNull();
  });
  it("retours : par la fiche ou le nom unique, jamais le motif ; un nom porté deux fois n'est à personne", async () => {
    const roh = [{ id: "r1", tag: "w51", name: "anna  muster", umfang: "woche", antwort: "abgelehnt", grund: "GEHEIM", quelle: "telefon", empfangen_am: "2026-12-12T08:00:00Z", st: "validiert" }, { id: "r2", tag: "w51", name: "Bert Beispiel", antwort: "bestaetigt" }];
    const r = rueckFlach(WEEKS, roh, MA); expect(r.map((x) => x.rueck.length)).toEqual([1, 0, 0]); expect(r[0].rueck[0]).toEqual({ montag: "2026-12-14", umfang: "woche", antwort: "abgelehnt", quelle: "telefon", am: "2026-12-12", stand: "validiert" }); expect(JSON.stringify(r)).not.toMatch(/GEHEIM/);
    const lesen = vi.fn(async () => roh); expect((await rueckLesen({ weeks: WEEKS, mitarbeiter: MA }, ["plan"], { lesen }))[0]).toEqual({ ma: "m1", zu: true }); expect(lesen).not.toHaveBeenCalled(); expect(await rueckLesen({ weeks: WEEKS, mitarbeiter: MA }, ["wa"], { lesen: async () => null })).toBeNull();
  });
  it("notes : le calcul de l'app ; une réponse est là ou manque, son texte ne sort pas", async () => {
    const S = { bewertungEreignisse: [{ id: "e1", mitarbeiterId: "m1", quelle: "ln_verspaetung", delta: -3, createdAt: "2026-12-10T08:00:00Z", notiz: "GEHEIM" }], stellungnahmen: [{ id: "s1", baustelle: "Gleis Nord", betreff: "Absperrung", status: "offen", verursacher: ["m1", "m2"], antworten: { m1: { text: "GEHEIM" } }, schuldfrage: {}, createdAt: "2026-12-11T08:00:00Z" }], notenVorschlaege: [{ id: "v1", mitarbeiterId: "m2", quelle: "checkin_ort", delta: -1, status: "vorgeschlagen" }, { id: "v2", mitarbeiterId: "m2", status: "abgelehnt" }] };
    const r = notenAus(S, N); expect(r.personen).toHaveLength(1); expect(r.personen[0]).toMatchObject({ ma: "m1", note: N.notationFuerMa(S.bewertungEreignisse, "m1").gesamt, posten: [{ punkte: -3, am: "2026-12-10" }] });
    expect(r.faelle[0].personen).toEqual([{ ma: "m1", schuld: "offen", antwort: true }, { ma: "m2", schuld: "offen", antwort: false }]); expect(r.offen.map((v) => v.id)).toEqual(["v1"]); expect(JSON.stringify(r)).not.toMatch(/GEHEIM/);
    expect(notenAus({ stellungnahmen: [] }, N)).toBeNull(); expect(await notenLesen({ lesen: async () => null })).toBeNull();   // une partie retirée par le serveur : pas lu, jamais « aucune note »
  });
});
