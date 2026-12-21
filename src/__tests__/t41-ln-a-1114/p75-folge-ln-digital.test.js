// ============================================================
//  TRAIN 41 · P3 P75 — QCM LOS-L1 (Inhaber-Entscheide 30.10.2026), repris de
//  feat/qcm-los-l1@d8fd3d7fa5 (banc qcm-los-l1.test.js), RÉÉCRIT sous AUS :
//   · D4 (Folge-LN, archivage de la chaîne) sous ln:folge_ln ;
//   · D6 (« Digital » avec Hinweis) sous ln:digital_hinweis.
//  Les cas D4 et D6 de la source sont repris tels quels sous AN. Les cas AUS
//  sont neufs : à AUS, le comportement d'hier.
//  NON repris : D5 (le script lit la base par l'API de gestion : refusé,
//  personne ne lit la prod) et D9 (photo → PDF : doublon de lnPapier.js,
//  question posée à M3).
//  Données inventées (TEST-…). Aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";


const S = await import("../../lib/storage.js");
S.setDemo(true);
const { neuesDokument, Z_ARCHIVIERT } = await import("../../lib/dokument/objekt.js");
const { quelleMeta } = await import("../../modules/ln/logic.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../lib/dokument/ablage.js");
const { lnFolgeLnSetzen, lnDigitalHinweisSetzen } = await import("../../lib/dokument/lnL1Schalter.js");

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

const LN = "LNW-FWD";
const ZR = { von: "2026-10-26", bis: "2026-11-01" };
const zeile = (tag, name, von = "07:00") => ({ tagFwd: tag, name, von, bis: "15:00" });
const blatt = (...tage) => ({ blatt1: tage.flatMap(([tag, von]) => [zeile(tag, "TEST-A", von), { leer: true }]) });
const unterschrift = { zone: "auftraggeber", name: "TEST-KUNDE", zeit: "2026-10-27T10:00:00.000Z", bild: "data:image/png;base64,AAAA" };
const signiert = (id, tabellen, sids) => ({
  ...neuesDokument({ id, vorlage: LN, vorlageVersion: 1, akte: "A-L1", baustelle: "K-L1", zeitraum: ZR, tabellen, sids, jetzt: "2026-10-27T08:00:00.000Z" }),
  unterschriften: [unterschrift],
});
const auftrag = (id, tabellen, sids, extra = {}) => ({
  vorlage: LN, vorlageVersion: 1, akte: "A-L1", baustelle: "K-L1", zeitraum: ZR, tabellen, sids,
  von: "TEST-PLAN", id, am: "2026-10-28T09:00:00.000Z", ohneGeste: true, ...extra,
});
const liste = () => dokumentAblage.liste();

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; lnFolgeLnSetzen(true); lnDigitalHinweisSetzen(true); });
afterEach(() => { lnFolgeLnSetzen(null); lnDigitalHinweisSetzen(null); });

describe("QCM D4 ① · die signierte Fassung bleibt eingefroren, neue Tage gehen in einen Folge-LN", () => {
  it("ein neuer Tag nach der Unterschrift : ein Folge-LN (eigene Kette, folgeVon), die signierte Fassung bleibt allein", async () => {
    await S.sSet(DOKUMENTE_KEY, [signiert("dok-s1", blatt(["Mo 26.10."]), ["s-mo"])]);
    const r = await dokumentAblage.nachfuehren(auftrag("dok-f1", blatt(["Mo 26.10."], ["Di 27.10."]), ["s-mo", "s-di"]));
    expect(r.art).toBe("angelegt");
    expect(r.dokument.folgeVon).toBe("dok-s1");
    expect(r.dokument.wurzel).toBe("dok-f1");
    expect(r.dokument.tabellen.blatt1.map((z) => z.tagFwd).filter(Boolean)).toEqual(["Di 27.10."]);
    expect(r.dokument.sids).toEqual(["s-di"]);
    const l = await liste();
    expect(l.filter((d) => (d.wurzel || d.id) === "dok-s1").length).toBe(1);
    expect(l.find((d) => d.id === "dok-s1").unterschriften.length).toBe(1);
  });
  it("nur ein signierter Tag ändert sich : nichts wird geschrieben (eingefroren)", async () => {
    await S.sSet(DOKUMENTE_KEY, [signiert("dok-s2", blatt(["Mo 26.10."]), ["s-mo"])]);
    const r = await dokumentAblage.nachfuehren(auftrag("dok-x2", blatt(["Mo 26.10.", "09:00"]), ["s-mo"]));
    expect(r.art).toBe("unveraendert");
    expect(r.eingefroren).toBe(true);
    expect((await liste()).length).toBe(1);
  });
  it("ein zweiter neuer Tag : der offene Folge-LN wird nachgeführt, kein zweiter Folge-LN", async () => {
    await S.sSet(DOKUMENTE_KEY, [signiert("dok-s3", blatt(["Mo 26.10."]), ["s-mo"])]);
    await dokumentAblage.nachfuehren(auftrag("dok-f3", blatt(["Mo 26.10."], ["Di 27.10."]), ["s-mo", "s-di"]));
    const r = await dokumentAblage.nachfuehren(auftrag("dok-f3b", blatt(["Mo 26.10."], ["Di 27.10."], ["Mi 28.10."]), ["s-mo", "s-di", "s-mi"], { am: "2026-10-28T10:00:00.000Z" }));
    expect(r.art).toBe("neue_version");
    expect(r.dokument.vorgaenger).toBe("dok-f3");
    expect(r.dokument.folgeVon).toBe("dok-s3");
    expect(r.dokument.tabellen.blatt1.map((z) => z.tagFwd).filter(Boolean)).toEqual(["Di 27.10.", "Mi 28.10."]);
    expect((await liste()).filter((d) => d.folgeVon).map((d) => d.wurzel || d.id)).toEqual(["dok-f3", "dok-f3"]);
  });
  it("Gegenprobe : eine Vorlage, die kein LN ist, bekommt wie bisher eine neue Fassung", async () => {
    const c = { ...neuesDokument({ id: "dok-c1", vorlage: "V-TEST", vorlageVersion: 1, akte: "A-L1", baustelle: "K-L1", zeitraum: ZR, jetzt: "2026-10-27T08:00:00.000Z" }), unterschriften: [unterschrift] };
    await S.sSet(DOKUMENTE_KEY, [c]);
    const r = await dokumentAblage.nachfuehren({ ...auftrag("dok-c2", null, null), vorlage: "V-TEST", felder: { neu: 1 } });
    expect(r.art).toBe("neue_version");
    expect(r.dokument.vorgaenger).toBe("dok-c1");
  });
});

describe("QCM D4 ③ · « Archivieren » nimmt die ganze Kette aus dem Umlauf", () => {
  it("archivieren(signierter LN) archiviert auch seinen Folge-LN", async () => {
    await S.sSet(DOKUMENTE_KEY, [signiert("dok-s4", blatt(["Mo 26.10."]), ["s-mo"])]);
    await dokumentAblage.nachfuehren(auftrag("dok-f4", blatt(["Mo 26.10."], ["Di 27.10."]), ["s-mo", "s-di"]));
    const r = await dokumentAblage.archivieren("dok-s4", { grund: "TEST Kette", von: "TEST-LNM" });
    expect(r.refus).toBeFalsy();
    const l = await liste();
    expect(l.map((d) => [d.id, d.zustand]).sort()).toEqual([["dok-f4", Z_ARCHIVIERT], ["dok-s4", Z_ARCHIVIERT]]);
  });
  it("die Postfach-Tür (zustand → archiviert) auf v2 archiviert auch v1 derselben Kette", async () => {
    const v1 = neuesDokument({ id: "dok-v1", vorlage: LN, vorlageVersion: 1, akte: "A-L1", baustelle: "K-L1", zeitraum: ZR, jetzt: "2026-10-27T08:00:00.000Z" });
    const v2 = { ...v1, id: "dok-v2", wurzel: "dok-v1", vorgaenger: "dok-v1", version: 2, erstelltAm: "2026-10-28T08:00:00.000Z" };
    await S.sSet(DOKUMENTE_KEY, [v1, v2]);
    const r = await dokumentAblage.zustand("dok-v2", Z_ARCHIVIERT, { grund: "TEST", von: "TEST-LNM" });
    expect(r.refus).toBeFalsy();
    expect((await liste()).every((d) => d.zustand === Z_ARCHIVIERT)).toBe(true);
  });
  it("eine archivierte LN-Kette wird ohne Geste nicht nachgeführt ; mit Geste wie bisher", async () => {
    const a = { ...neuesDokument({ id: "dok-a1", vorlage: LN, vorlageVersion: 1, akte: "A-L1", baustelle: "K-L1", zeitraum: ZR, tabellen: blatt(["Mo 26.10."]), jetzt: "2026-10-27T08:00:00.000Z" }), zustand: Z_ARCHIVIERT };
    await S.sSet(DOKUMENTE_KEY, [a]);
    const r = await dokumentAblage.nachfuehren(auftrag("dok-a2", blatt(["Mo 26.10."], ["Di 27.10."]), ["s-mo", "s-di"]));
    expect(r.art).toBe("unveraendert");
    expect(r.archiviert).toBe(true);
    expect((await liste()).length).toBe(1);
    const g = await dokumentAblage.nachfuehren(auftrag("dok-a3", blatt(["Mo 26.10."], ["Di 27.10."]), ["s-mo", "s-di"], { ohneGeste: false }));
    expect(g.art).toBe("neue_version");
  });
});

describe("QCM D6 · « Digital » mit klarem Hinweis", () => {
  it("ein in der App unterschriebener LN (Quelle plan) heißt « Digital », nicht « Sakra », und sagt warum", () => {
    const m = quelleMeta("plan");
    expect(m.label).toBe("Digital");
    expect(m.hinweis).toMatch(/Unterschrift in der App/);
    expect(m.hinweis).toMatch(/keine Eingabe durch den Mitarbeiter/);
    expect(quelleMeta("mitarbeiter").label).toBe("Mitarbeiter");
  });
  it("der Chip der Tafel zeigt den Hinweis, das Postfach auch beim Träger « Digital »", () => {
    expect(lies("src/modules/ln/components/LnManagementView.jsx")).toContain("title={tt(m.hinweis || \"Herkunft des Leistungsnachweises\")}");
    expect(lies("src/modules/ln/components/LnPostfach.jsx")).toContain("d.traeger === \"digital\" ? tt(DIGITAL_HINWEIS)");
  });
});


describe("P75 · AUS (défaut) : le comportement d'hier", () => {
  it("ln:folge_ln AUS : après la signature, un nouveau jour donne une nouvelle Fassung de la même chaîne (pas de Folge-LN)", async () => {
    lnFolgeLnSetzen(false);
    await S.sSet(DOKUMENTE_KEY, [signiert("dok-u1", blatt(["Mo 26.10."]), ["s-mo"])]);
    const r = await dokumentAblage.nachfuehren(auftrag("dok-u2", blatt(["Mo 26.10."], ["Di 27.10."]), ["s-mo", "s-di"]));
    expect(r.art).toBe("neue_version");
    expect(r.dokument.vorgaenger).toBe("dok-u1");
    expect(r.dokument.folgeVon).toBeUndefined();
  });
  it("ln:folge_ln AUS : archivieren ne prend que le document nommé", async () => {
    lnFolgeLnSetzen(false);
    const v1 = neuesDokument({ id: "dok-w1", vorlage: LN, vorlageVersion: 1, akte: "A-L1", baustelle: "K-L1", zeitraum: ZR, jetzt: "2026-10-27T08:00:00.000Z" });
    const v2 = { ...v1, id: "dok-w2", wurzel: "dok-w1", vorgaenger: "dok-w1", version: 2, erstelltAm: "2026-10-28T08:00:00.000Z" };
    await S.sSet(DOKUMENTE_KEY, [v1, v2]);
    const r = await dokumentAblage.archivieren("dok-w2", { grund: "TEST", von: "TEST-LNM" });
    expect(r.refus).toBeFalsy();
    const l = await liste();
    expect(l.find((d) => d.id === "dok-w2").zustand).toBe(Z_ARCHIVIERT);
    expect(l.find((d) => d.id === "dok-w1").zustand).not.toBe(Z_ARCHIVIERT);
  });
  it("ln:digital_hinweis AUS : la source « plan » s'affiche comme hier (Sakra, sans Hinweis)", () => {
    lnDigitalHinweisSetzen(false);
    const m = quelleMeta("plan");
    expect(m.label).toBe("Sakra");
    expect(m.hinweis).toBeUndefined();
    expect(lies("src/modules/ln/components/LnPostfach.jsx")).toContain("title={lnDigitalHinweisAn() && ");
  });
});
