// ============================================================
//  K2 · 01.10.2026 : LE NACHWEIS-PAKET DEPUIS LE DATENCENTER PORTE SA
//  COUVERTURE.
//  (Concept Datencenter v3 §8 et §11 ; mission K2, livrable ⑤ ; R16.)
//
//  CE QUE CE BANC TIENT, sur les VRAIES portes (magasin du Postfach, registre,
//  catalogue) et le vrai lecteur du Postfach :
//   · quand la couverture est mesurée pour le Kasten et la période, le
//     manifeste NE déclare PLUS `deckung_nicht_bewertet`, porte son verdict et
//     les versions des règles lues (`regeln`) ;
//   · quand elle ne l'est pas (aucune Schicht confirmée), il le déclare
//     toujours : un appelant ne reçoit pas un paquet plus propre que le monde ;
//   · sous des droits qui ne voient pas les LN, la couverture est « non
//     évaluée », jamais « fehlt » ;
//   · « vollständig » reste faux tant qu'une lacune existe (ici : les octets
//     des fichiers ne sont pas au magasin) : un export réussi n'est pas un
//     dossier complet ;
//   · le catalogue est NOTÉ avant la décision (constat au journal).
//
//  UN BANC N'EST PAS UN NAVIGATEUR : le panneau qui appelle cette fonction
//  n'est pas monté par ce banc.
//  DONNÉES INVENTÉES : « Baustelle Muster », « Verwaltung Muster ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { nachweisPaketVorbereiten, erwartungenFuer } from "../nachweisPaketVorbereiten.js";
import { lnPostfachRepository } from "../../ln/postfachRepository.js";
import { schichtenAusWochen } from "../../ln/postfachRadar.js";
import { DECKUNG } from "../../../lib/dokument/deckung.js"; import { medizinProfilSetzen, medizinZuruecksetzen } from "../../verwaltung/medizinUrteil.js";
import { LNW_VORLAGE_ID } from "../../../lib/lnwVordruck.js";
import { LNW_INFRAGO } from "../../../lib/kunden.js";
import { D_ANGENOMMEN } from "../../../lib/dokument/objekt.js";

const WTAG = "28.09-04.10.26";
const KEY = `${WTAG}|0`;
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const WEEKS = [{ tag: WTAG, monday: "2026-09-28T00:00:00.000Z", blocks: [{
  addr: "", rechnr: "", titles: Array(7).fill("").map((_, d) => (d < 3 ? "Baustelle Muster" : "")), pers: [], mat: [],
  days: Array(7).fill(null).map((_, d) => (d < 3 ? { ...leerTag(), uhrzeit: "22:00 - 06:00", kunde: "Kunde Muster", anr: "A-MUSTER-40" } : leerTag())),
}] }];
const ZEITRAUM = { von: "2026-09-28", bis: "2026-10-04" };
const ZIELE = [{ art: "kasten", id: KEY, bezeichnung: "Baustelle Muster" }];
const LN = { id: "ln-1", wurzel: "ln-1", version: 1, vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1",
  baustelle: KEY, zeitraum: { von: "2026-09-28", bis: "2026-09-29" },
  felder: { anr: { wert: "A-MUSTER-40", schicht: "plan" } },
  zustand: "zurück erhalten",
  rueckgabe: { dateiId: "r-1", name: "scan.pdf", woche: "", version: 1, am: "2026-09-30T09:00:00.000Z", von: null },
  entscheidungen: [{ art: D_ANGENOMMEN, am: "2026-09-30T10:00:00.000Z", von: "Muster Manager", version: 1 }],
  erstelltAm: "2026-09-30T08:00:00.000Z" };
const JETZT = "2026-10-01T08:00:00.000Z";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur(null);
});

const sids = () => schichtenAusWochen(WEEKS).map((s) => s.sid);
const bestaetigen = async (welche) => {
  const alle = schichtenAusWochen(WEEKS);
  for (const i of welche) {
    await lnPostfachRepository.erwartungBestaetigen({ sid: alle[i].sid, datum: alle[i].datum, baustelleKey: KEY,
      von: "Verwaltung Muster", grund: "Leistung erbracht" });
  }
};

describe("UNITÉ · les attentes du périmètre", () => {
  it("seulement les Kästen visés, seulement la période, et null reste null", () => {
    const e = [{ baustelleKey: KEY, datum: "2026-09-28" }, { baustelleKey: "x|1", datum: "2026-09-28" }, { baustelleKey: KEY, datum: "2026-10-09" }];
    expect(erwartungenFuer(e, { kaesten: [KEY], zeitraum: ZEITRAUM })).toEqual([e[0]]);
    expect(erwartungenFuer(null, { kaesten: [KEY], zeitraum: ZEITRAUM })).toBe(null);
  });
});

describe("CHAÎNE · le paquet du Datencenter et sa couverture", () => {
  it("deux Schichten confirmées, un LN accepté qui les couvre : la lacune « non évaluée » tombe", async () => {
    expect(sids().length).toBe(3);
    await bestaetigen([0, 1]);
    await sSet("state:dokumente", [LN]);
    // Sur la semaine entière, la troisième Schicht n'est pas confirmée : on ne
    // sait pas si un LN y est dû, et l'ensemble reste « non évalué ». C'est la
    // règle : un inconnu empêche de conclure sur la période.
    const woche = await nachweisPaketVorbereiten({ ziele: ZIELE, zeitraum: ZEITRAUM, weeks: WEEKS, drole: "master", jetzt: JETZT });
    expect(woche.deckung.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    // Sur les deux jours confirmés, la couverture est mesurée.
    const r = await nachweisPaketVorbereiten({ ziele: ZIELE, zeitraum: { von: "2026-09-28", bis: "2026-09-29" }, weeks: WEEKS,
      von: "Verwaltung Muster", drole: "master", jetzt: JETZT });
    expect(r.deckung.ergebnis).toBe(DECKUNG.GEDECKT);
    expect(r.deckung.anteil).toMatchObject({ gedeckt: 2, anwendbar: 2 });
    const codes = r.manifest.luecken.map((l) => l.code);
    expect(codes, "une couverture mesurée a laissé la lacune « non évaluée »").not.toContain("deckung_nicht_bewertet");
    expect(r.manifest.bewertung).toBe(DECKUNG.GEDECKT);
    expect(r.manifest.regeln.katalogVersion).toMatch(/^[0-9a-f]{16}$/);
    // UN EXPORT RÉUSSI N'EST PAS UN DOSSIER COMPLET : les octets manquent.
    expect(r.manifest.vollstaendig).toBe(false);
    expect(typeof r.manifest.manifestSumme).toBe("string");
  });

  it("une Schicht confirmée et non couverte : TEILWEISE, et le jour ouvert est nommé", async () => {
    await bestaetigen([0, 1, 2]);
    await sSet("state:dokumente", [LN]);
    const r = await nachweisPaketVorbereiten({ ziele: ZIELE, zeitraum: ZEITRAUM, weeks: WEEKS, drole: "master", jetzt: JETZT });
    expect(r.deckung.ergebnis).toBe(DECKUNG.TEILWEISE);
    expect(r.deckung.fehlend.map((f) => f.datum)).toEqual(["2026-09-30"]);
    expect(r.manifest.luecken.some((l) => l.code === "anforderung_offen")).toBe(true);
  });

  it("23.12.2026 : un poste qui ne lit pas le médical ne note pas le catalogue (il peut recevoir un nom neutre) ; celui qui le lit, oui", async () => {
    await sSet("state:dokumente", [LN]);
    const eins = async (p) => { medizinProfilSetzen(p); const r = await nachweisPaketVorbereiten({ ziele: ZIELE, zeitraum: ZEITRAUM, weeks: WEEKS, drole: p, jetzt: JETZT }); return r.katalogBeobachtet; };
    try { expect(await eins("teamleiter")).toMatchObject({ geaendert: false, grund: "nicht_notiert" }); expect((await eins("verwaltung")).grund).not.toBe("nicht_notiert"); } finally { medizinZuruecksetzen(); }
  });

  it("aucune Schicht confirmée : la couverture n'est PAS mesurée, et le paquet le dit toujours", async () => {
    await sSet("state:dokumente", [LN]);
    const r = await nachweisPaketVorbereiten({ ziele: ZIELE, zeitraum: ZEITRAUM, weeks: WEEKS, drole: "master", jetzt: JETZT });
    expect(r.deckung.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(r.manifest.luecken.map((l) => l.code)).toContain("deckung_nicht_bewertet");
    expect(r.manifest.bewertung).toBe("nicht_bewertet");
  });

  //  27.10.2026 (R3.3, Koordinator-Entscheid d, Grund : Menü = Recht, eine
  //  Quelle) — DATIERT NACHGEZOGEN. Dieser Fall nahm « lohn » als Profil, das
  //  die LN nicht sieht : gemessen wurde aber « Mein Bereich » (`kategorienFuer`),
  //  nicht das Leserecht. Lohn und Einsatzleitung LESEN die LN im ganzen Haus
  //  (`sichtbareKategorien`) — ihr Paket wird jetzt bewertet wie das des
  //  Administrators. « Ohne Zugriff → nicht bewertet, nie fehlt » bleibt die
  //  Regel des Richters, getestet in lib/dokument/__tests__/k2-ein-richter-nicht-drei
  //  und k2-die-schichten-einer-periode.
  it("Lohn und Einsatzleitung lesen die LN : ihr Paket wird bewertet, nie « kein Zugriff »", async () => {
    await bestaetigen([0, 1]);
    await sSet("state:dokumente", [LN]);
    for (const drole of ["lohn", "einsatzleiter"]) {
      const r = await nachweisPaketVorbereiten({ ziele: ZIELE, zeitraum: { von: "2026-09-28", bis: "2026-09-29" },
        weeks: WEEKS, drole, jetzt: JETZT });
      expect(r.deckung.ergebnis, drole).toBe(DECKUNG.GEDECKT);
      expect((r.deckung.fehlend || []).some((f) => f.art === "zugriff"), drole).toBe(false);
    }
  });

  it("le catalogue est NOTÉ avant la décision, une fois", async () => {
    await nachweisPaketVorbereiten({ ziele: ZIELE, zeitraum: ZEITRAUM, weeks: WEEKS, von: "Verwaltung Muster", drole: "master", jetzt: JETZT });
    await nachweisPaketVorbereiten({ ziele: ZIELE, zeitraum: ZEITRAUM, weeks: WEEKS, von: "Verwaltung Muster", drole: "master", jetzt: JETZT });
    const spuren = (await verlaufListe("dateien")).filter((s) => s.aktion === "dokumentkatalog_beobachtet");
    expect(spuren.length).toBe(1);
  });
});
