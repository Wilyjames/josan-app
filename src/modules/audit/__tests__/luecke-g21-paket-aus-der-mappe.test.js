// ============================================================
//  LÜCKE G21 (Audit 24 #2 · 22 #5) · DIE MAPPE ÜBERGIBT UMFANG UND LÜCKEN AN
//  DAS NACHWEIS-PAKET.
//
//  Der Schirm sagte es, der Code tat es nicht: `mappeFuerPaket` diente nur der
//  Anzeige, « Zum Datencenter » wechselte bloß die Ansicht. Jetzt baut ein
//  Knopf das Paket aus der Mappe über dieselbe Tür wie Datencenter und Akte
//  (`nachweisPaketVorbereiten`): Umfang → Kästen (`ziele`), Lücken → Prüfpunkte
//  (`befunde`), JSON und PDF wie in der Akte.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { MAILLON_STAND } from "../../../lib/audit/auditMappe.js";
import { nachweisPaketManifest } from "../../../lib/dokument/nachweisPaket.js";

const MP = await import("../mappePaket.js").catch(() => ({}));
const SRC = fs.readFileSync(path.resolve("src/modules/audit/components/AuditMappe.jsx"), "utf8");

const MONTAG = new Date("2026-11-02T00:00:00.000Z").toISOString();
const leer = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ln: "", lo: "", re: "" };
const lp = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const WOCHE = { tag: "KW45", monday: MONTAG, blocks: [
  { titles: ["Hbf Speyer", "", "", "", "", "", ""], days: [{ ...leer, uhrzeit: "07:00-15:00", anr: "A-1" }, { ...leer, uhrzeit: "07:00-15:00", anr: "A-1" }, ...Array(5).fill(leer)],
    pers: [{ perDay: [{ ...lp, gemeldet: "Lili" }, { ...lp, gemeldet: "Lili" }, ...Array(5).fill(lp)] }], mat: [] },
  { titles: ["", "", "", "ECRAN-TEST", "", "", ""], days: [leer, leer, leer, { ...leer, uhrzeit: "07:00-15:00" }, ...Array(3).fill(leer)],
    pers: [{ perDay: [lp, lp, lp, { ...lp, gemeldet: "Andrei" }, ...Array(3).fill(lp)] }], mat: [] },
  { titles: ["Fremd", "", "", "", "", "", ""], days: [{ ...leer, uhrzeit: "07:00-15:00", anr: "A-9" }, ...Array(6).fill(leer)],
    pers: [{ perDay: [{ ...lp, gemeldet: "Otto" }, ...Array(6).fill(lp)] }], mat: [] },
] };
const KETTEN = [
  { aNummer: "A-1", glieder: [{ code: "leistungsnachweis", wort: "Leistungsnachweis", stand: MAILLON_STAND.DA, quelle: "LN" },
    { code: "kontrolle", wort: "Kontrolle", stand: MAILLON_STAND.FEHLT, hinweis: "1 von 2 Tagen ohne Kontrolle", quelle: "EL" }] },
  { aNummer: "Projekt X", glieder: [{ code: "psa", wort: "PSA", stand: MAILLON_STAND.UNGEMESSEN }] },
];

describe("G21 · Umfang → Kästen", () => {
  it("die Kästen der Baustellen des Umfangs (A-Nummer und Plan-Schlüssel), fremde nicht", () => {
    const z = MP.mappePaketZiele([{ aNummer: "A-1" }, { aNummer: "Projekt X", planSchluessel: ["ECRAN-TEST"] }], [WOCHE]);
    expect(z.map((x) => x.id)).toEqual(["KW45|0", "KW45|1"]);
    expect(z.every((x) => x.art === "kasten")).toBe(true);
  });
  it("nur Tage im Zeitraum der Mappe", () => {
    expect(MP.mappePaketZiele([{ aNummer: "A-1" }, { aNummer: "ECRAN-TEST" }], [WOCHE], { von: "2026-11-04", bis: "2026-11-30" }).map((x) => x.id)).toEqual(["KW45|1"]);
  });
});

describe("G21 · Lücken → Prüfpunkte, nichts verschwiegen", () => {
  it("da → gedeckt, fehlt → offen, nicht gemessen → nicht bewertet; das Manifest führt beide Lücken", () => {
    const b = MP.mappePaketBefunde(KETTEN);
    expect(b.map((x) => [x.punkt, x.gedeckt])).toEqual([["A-1 · Leistungsnachweis", true], ["A-1 · Kontrolle", false], ["Projekt X · PSA", null]]);
    const m = nachweisPaketManifest({ eintraege: [], ziele: MP.mappePaketZiele([{ aNummer: "A-1" }], [WOCHE]), befunde: b, stand: { fehlendeQuellen: [] } });
    const arten = m.luecken.map((l) => l.code);
    expect(arten).toContain("befund_offen");
    expect(arten).toContain("befund_nicht_bewertet");
    expect(arten).not.toContain("befunde_unbekannt");
    expect(m.vollstaendig).toBe(false);
  });
});

describe("G21 · die Tür bekommt Umfang, Zeitraum und Lücken", () => {
  it("mappePaketVorbereiten ruft nachweisPaketVorbereiten mit ziele, zeitraum (Stichtag als Ende) und befunde", async () => {
    let arg = null;
    const r = await MP.mappePaketVorbereiten({ mappe: { auswahl: { zeitraum: { von: "2026-11-01", bis: null } } }, ketten: KETTEN,
      baustellen: [{ aNummer: "A-1" }], weeks: [WOCHE], stichtag: "2026-11-05", drole: "qm", von: "Pia Prüf",
      vorbereiten: async (a) => { arg = a; return { manifest: { ok: true } }; } });
    expect(r).toEqual({ manifest: { ok: true } });
    expect(arg.ziele.map((z) => z.id)).toEqual(["KW45|0"]);
    expect(arg.zeitraum).toEqual({ von: "2026-11-01", bis: "2026-11-05" });
    expect(arg.befunde).toHaveLength(3);
    expect(arg).toMatchObject({ von: "Pia Prüf", drole: "qm" });
  });
  it("kein Kasten im Plan → benannter Refus, kein leeres Paket", async () => {
    const r = await MP.mappePaketVorbereiten({ mappe: {}, ketten: [], baustellen: [{ aNummer: "A-404" }], weeks: [WOCHE], vorbereiten: async () => { throw new Error("darf nicht laufen"); } });
    expect(r.refus.code).toBe("ohne_kasten");
  });
  it("der Schirm hat den Knopf und ruft den Helfer der Mappe", () => {
    expect(SRC).toMatch(/data-anker="auditmappe\.paket\.vorbereiten"/);
    expect(SRC).toMatch(/mappePaketHerunterladen\(/);
  });
  it("der Helfer lädt erst JSON, dann PDF, und meldet Kästen, Lücken und einen PDF-Fehler", async () => {
    const reihe = [];
    const geraet = { nachweisPaketHerunterladen: async () => { reihe.push("json"); },
      nachweisPaketPdfHerunterladen: async () => { reihe.push("pdf"); throw new Error("kein jsPDF"); } };
    const st = await MP.mappePaketHerunterladen({ mappe: {}, ketten: KETTEN, baustellen: [{ aNummer: "A-1" }], weeks: [WOCHE], von: "Pia",
      vorbereiten: async () => ({ manifest: { ziele: [{}], luecken: [{}, {}], vollstaendig: false } }) }, { geraet });
    expect(reihe).toEqual(["json", "pdf"]);
    expect(st).toMatchObject({ kaesten: 1, luecken: 2, vollstaendig: false });
    expect(st.fehler).toMatch(/Manifest ist gespeichert/);
    expect(await MP.mappePaketHerunterladen({ mappe: {}, ketten: [], baustellen: [], weeks: [], von: "Pia" }, { geraet })).toEqual({ fehler: expect.stringMatching(/kein Ziel/) });
  });
  it("Zeilen neutral: AuditMappe und DatencenterNachweisPaket behalten ihre Zeilenzahl (Register-Anker)", () => {
    const n = (f) => fs.readFileSync(path.resolve(f), "utf8").split("\n").length - 1;
    //  14.11 · P82 : la porte du parcours guide est posee EN FIN DE FICHIER —
    //  les 548 lignes d'avant ne bougent pas d'une, aucune ancre de registre ne
    //  glisse ; le fichier en compte 14 de plus, toutes apres la derniere.
    expect(n("src/modules/audit/components/AuditMappe.jsx")).toBe(562);
    //  14.11 · DatencenterNachweisPaket : LE NOMBRE NE DIT PLUS RIEN D'UTILE.
    //  BA06-B4 (train 41, M3.app37 @9e8c3547dc) ajoute 12 lignes a ce fichier
    //  — une case « alle Wochen dieser Baustelle im Zeitraum » et son indice.
    //  C'est un ajout VOULU et NOMME, etranger a G21. Un nombre fige ici ne
    //  mesurait donc pas G21 : il mesurait les autres.
    //  Ce que G21 exigeait vraiment : NE RIEN INSERER dans ce fichier — la
    //  version PDF part sur la ligne MEME du JSON, et son import sur la ligne
    //  d'import qui existait. C'est cela qui est verifie, directement, et qui
    //  reste vrai quoi que les autres items ajoutent.
    const paket = fs.readFileSync(path.resolve("src/modules/datencenter/components/DatencenterNachweisPaket.jsx"), "utf8");
    expect(paket).toMatch(/await nachweisPaketHerunterladen\(r\.manifest\);[^\n]*nachweisPaketPdfHerunterladen\(r\.manifest/);
    expect(paket).toMatch(/import \{ nachweisPaketHerunterladen, nachweisPaketPdfHerunterladen \} from "\.\.\/\.\.\/\.\.\/lib\/dokument\/geraet\.js";/);
    expect(paket.split("\n").filter((l) => /nachweisPaketPdfHerunterladen/.test(l))).toHaveLength(2);
  });
});

describe("G21 · 22 #5 — das Paket im Datencenter auch als PDF", () => {
  it("nach dem JSON-Manifest lädt der Datencenter-Knopf die PDF-Fassung", () => {
    const dc = fs.readFileSync(path.resolve("src/modules/datencenter/components/DatencenterNachweisPaket.jsx"), "utf8");
    const json = dc.indexOf("await nachweisPaketHerunterladen(r.manifest)");
    const pdf = dc.indexOf("await nachweisPaketPdfHerunterladen(r.manifest");
    expect(json).toBeGreaterThan(-1);
    expect(pdf).toBeGreaterThan(json);
  });
});
