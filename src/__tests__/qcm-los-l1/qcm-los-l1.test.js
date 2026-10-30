// ============================================================
//  QCM LOS-L1 (Inhaber, 30.10.2026, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md
//  auf origin/docs/inhaber-entscheide) — LN : Versionen und Unterschrift.
//
//   D4  « Figer la version signée ; nouveaux jours dans un LN de suite ;
//       « Archiver » retire toute la chaîne » (Audit 12-3, 21-F1, 21-F5).
//   D5  « Liste chiffrée des LN concernés, re-signature papier, PDF de retour
//       comme preuve » — nur Skript mit Vorschau, nichts gegen Prod.
//   D6  « Laisser « Numérique » avec un message clair, maintenant ».
//   D9  « Photo au lieu de PDF pour l'envoi d'un LN » → Oui (Audit 01-B7 :
//       im Gerät zu PDF wandeln, die PDF-Prüfung bleibt gleich).
//
//  ROT AUF DER BASIS (r363 `ad11ace5f`) : nachfuehren legt nach einer
//  Unterschrift v(n+1) in DERSELBEN Kette an, auch ohne neuen Tag und auch
//  für eine archivierte Kette ; Archivieren nimmt nur eine Fassung ;
//  `quelleMeta("plan")` sagt « Sakra » ; fotoPdf.js und das Skript fehlen.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";
import { Buffer } from "node:buffer";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { neuesDokument, Z_ARCHIVIERT } = await import("../../lib/dokument/objekt.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../lib/dokument/ablage.js");
const { quelleMeta } = await import("../../modules/ln/logic.js");
const { nurPdfPruefen } = await import("../../lib/dokument/nurPdf.js");
const fotoPdf = await import("../../lib/dokument/fotoPdf.js").catch(() => null);
const d5 = await import("../../../scripts/ln/d5-unterschriften-verloren.mjs").catch(() => null);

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

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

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

describe("QCM D5 · Zählliste der LN mit verlorener Kundenunterschrift (nur Skript, nur lesen)", () => {
  const daten = {
    dokumente: [
      { id: "dok-aaaaaa111111", vorlage: LN, zeitraum: ZR, unterschriften: [{ zone: "auftraggeber", name: "TEST-KUNDE", ereignisId: "e-1" }] },
      { id: "dok-bbbbbb222222", vorlage: LN, zeitraum: ZR, unterschriften: [] },
      { id: "dok-cccccc333333", vorlage: LN, zeitraum: { von: "2026-11-02", bis: "2026-11-08" }, unterschriften: [] },
      { id: "dok-checkliste01", vorlage: "CHECKLISTE", zeitraum: ZR, unterschriften: [] },
    ],
    ereignisse: [
      { am: "2026-10-28T10:00:00Z", aktion: "ausgangsdokument_unterschrieben", ref: { id: "dok-aaaaaa111111" }, details: { zone: "auftraggeber", ereignisId: "e-1", name: "TEST-KUNDE" } },
      { am: "2026-10-28T11:00:00Z", aktion: "ausgangsdokument_unterschrieben", ref: { id: "dok-bbbbbb222222" }, details: { zone: "auftraggeber", ereignisId: "e-2", name: "TEST-KUNDE" } },
      { am: "2026-10-28T11:00:01Z", aktion: "ausgangsdokument_zurueck_an_manager", ref: { id: "dok-bbbbbb222222" }, details: {} },
      { am: "2026-10-29T09:00:00Z", aktion: "ausgangsdokument_unterschrieben", ref: JSON.stringify({ id: "dok-cccccc333333" }), details: { zone: "vorgesetzter", name: "TEST-BUE" } },
      { am: "2026-10-29T09:00:00Z", aktion: "ausgangsdokument_unterschrieben", ref: { id: "dok-checkliste01" }, details: { zone: "x" } },
      { am: "2026-10-20T09:00:00Z", aktion: "ausgangsdokument_unterschrieben", ref: { id: "dok-bbbbbb222222" }, details: { zone: "alt" } },
    ],
  };
  it("zählt die betroffenen LN, mit und ohne Rücklauf-PDF, ohne Checkliste und ohne Ereignisse vor dem 27.10.", () => {
    expect(d5, "scripts/ln/d5-unterschriften-verloren.mjs fehlt").toBeTruthy();
    const e = d5.zaehlen(daten);
    expect(e.summe).toMatchObject({ ln_betroffen: 2, zonen_verloren: 2, mit_ruecklauf_pdf: 1, ohne_ruecklauf_pdf: 1 });
    expect(e.jeKw).toEqual({ "2026-KW44": 1, "2026-KW45": 1 });
  });
  it("die Ausgabe nennt keine Namen, nur gekürzte Dokument-ids", () => {
    expect(d5).toBeTruthy();
    const text = d5.zeilen(d5.zaehlen(daten)).join("\n");
    expect(text).not.toMatch(/TEST-KUNDE|TEST-BUE/);
    expect(text).toContain("LN …222222");
    expect(text).toContain("Papier-Neusignatur");
  });
  it("ohne erlaubte Ref Exit 2, ohne Jeton Exit 1 ; nur ein SELECT kommt durch", () => {
    expect(d5).toBeTruthy();
    expect(d5.zugangPruefen([], {}).exit).toBe(2);
    expect(d5.zugangPruefen(["--ref", d5.STAGING], {}).exit).toBe(1);
    expect(() => d5.nurLesen("delete from public.app_state")).toThrow();
    for (const q of Object.values(d5.abfragen())) expect(() => d5.nurLesen(q)).not.toThrow();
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

// Ein gültiges PNG 2×1 (rot, blau), ohne Bilddatei im Repo.
function png() {
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (typ, daten) => { const t = Buffer.from(typ); const l = Buffer.alloc(4); l.writeUInt32BE(daten.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, daten]))); return Buffer.concat([l, t, daten, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(2, 0); ihdr.writeUInt32BE(1, 4); ihdr[8] = 8; ihdr[9] = 2;
  const roh = Buffer.from([0, 255, 0, 0, 0, 0, 255]);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(roh)), chunk("IEND", Buffer.alloc(0))]);
}

describe("QCM D9 · Foto statt PDF : auf dem Gerät zum PDF, danach dieselbe PDF-Prüfung", () => {
  it("ein Foto (PNG) wird ein PDF mit einer Seite, das nurPdfPruefen besteht", async () => {
    expect(fotoPdf, "src/lib/dokument/fotoPdf.js fehlt").toBeTruthy();
    const foto = new File([png()], "LN-Foto.png", { type: "image/png" });
    const pdf = await fotoPdf.fotoAlsPdf(foto, { verkleinern: async () => null });
    expect(pdf.name).toBe("LN-Foto.pdf");
    expect(pdf.type).toBe("application/pdf");
    await expect(nurPdfPruefen([pdf])).resolves.toHaveLength(1);
  });
  it("ein PDF bleibt unverändert, eine Textdatei auch — und wird von der PDF-Prüfung abgelehnt", async () => {
    expect(fotoPdf).toBeTruthy();
    const echt = new File([Buffer.from("%PDF-1.4\n%%EOF")], "a.pdf", { type: "application/pdf" });
    const text = new File([Buffer.from("kein pdf")], "b.pdf", { type: "application/pdf" });
    const [x, y] = await fotoPdf.fotosAlsPdf([echt, text]);
    expect(x).toBe(echt);
    expect(y).toBe(text);
    await expect(nurPdfPruefen([y])).rejects.toMatchObject({ nurPdf: true });
  });
  it("jeder LN-Upload wandelt vor der Prüfung und bietet Fotos an", () => {
    expect(fotoPdf && fotoPdf.LN_ACCEPT).toMatch(/image\/jpeg/);
    const sakra = lies("src/modules/ln/components/SakraLnBereich.jsx");
    expect(sakra).toContain("const pdfs = await fotosAlsPdf(fs); await nurPdfPruefen(pdfs);");
    expect(sakra).toContain("accept={LN_ACCEPT}");
    const hooks = lies("src/modules/ln/hooks.js");
    expect(hooks).toContain("const files = await fotosAlsPdf(");
    expect(hooks).toContain("file = await fotosAlsPdf(file); await nurPdfPruefen(file);");
    const app = lies("src/legacy/App.jsx");
    expect(app).toContain("const fPdf=await fotosAlsPdf(f);await nurPdfPruefen(fPdf);");
    expect(app).toContain("accept={LN_ACCEPT}");
    expect(lies("src/modules/ln/components/LnPostfach.jsx")).toContain("const fPdf = await fotosAlsPdf(f); await nurPdfPruefen(fPdf);");
  });
});
