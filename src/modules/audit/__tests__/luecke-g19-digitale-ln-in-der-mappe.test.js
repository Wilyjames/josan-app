// ============================================================
//  LÜCKE G19 (Audit 21 F3, F9 · 24 #6) · DAS GLIED „LEISTUNGSNACHWEIS“ DER
//  AUDIT-MAPPE LIEST BEIDE QUELLEN.
//
//  Vorher las `wochenBefunde` nur `state:ln` (Dateien der Sakra). Ein
//  digitaler, unterschriebener LN aus `state:dokumente` (abgeleitet, Wortlaut
//  516) deckte den Tag nicht, obwohl Postfach und LN-Ansicht ihn zählen
//  (`lib/dokument/abgeleitet.js`). Der Lader las die Wochen nacheinander und
//  die Dokumente gar nicht.
//  09.11.2026 (Audit-Business) : übernommen aus fix/luecken-dokumente (nie im Train) ; die
//  Wochen liest der Lader seit AUD-D15-009 schon parallel.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { wochenBefunde } from "../mappeQuellen.js";
import { MAILLON_STAND } from "../../../lib/audit/auditMappe.js";
import { sidFuer } from "../../../lib/schichtId.js";

const MONTAG = new Date("2026-11-02T00:00:00.000Z").toISOString();
const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const leerPers = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const WOCHE = { tag: "KW45", monday: MONTAG, blocks: [
  { addr: "", rechnr: "", titles: ["", "ECRAN-TEST", "", "", "", "", ""],
    days: [leerTag, { ...leerTag, uhrzeit: "07:00-15:00", kunde: "Test", sid: "s-g19-1" }, ...Array(5).fill(leerTag)],
    pers: [{ perDay: [leerPers, { ...leerPers, funktion: "100 SI", gemeldet: "Andrei" }, ...Array(5).fill(leerPers)] }],
    mat: [] },
] };
const basis = { aNummer: "ECRAN-TEST", weeks: [WOCHE], stichtag: "2026-11-05", lnState: {} };
const lnw = (extra) => ({ id: "dok-g19", vorlage: "LNW-1", version: 1, zustand: "gesendet", sids: ["s-g19-1"],
  unterschriften: [], erstelltAm: "2026-11-03T16:00:00Z", ...extra });

describe("G19 · digitale LN decken den Tag der Mappe", () => {
  it("ein unterschriebener digitaler LN zur Schicht → Glied „da“", () => {
    const b = wochenBefunde({ ...basis, dokumente: [lnw({ zustand: "unterschrieben", unterschriften: [{ zone: "kunde" }] })] });
    expect(b.leistungsnachweis).toBe(MAILLON_STAND.DA);
    expect(b.leistungsnachweis_hinweis).toBe("1 von 1 Tagen mit LN");
  });

  it("ein digitaler LN OHNE Unterschrift deckt nicht (zu unterschreiben ist kein Nachweis)", () => {
    const b = wochenBefunde({ ...basis, dokumente: [lnw()] });
    expect(b.leistungsnachweis).toBe(MAILLON_STAND.FEHLT);
  });

  it("archiviert oder fremde Schicht deckt nicht", () => {
    expect(wochenBefunde({ ...basis, dokumente: [lnw({ zustand: "archiviert", unterschriften: [{ zone: "k" }] })] }).leistungsnachweis).toBe(MAILLON_STAND.FEHLT);
    expect(wochenBefunde({ ...basis, dokumente: [lnw({ sids: ["andere"], unterschriften: [{ zone: "k" }] })] }).leistungsnachweis).toBe(MAILLON_STAND.FEHLT);
  });

  it("Zelle ohne gespeicherte sid: der Brücken-sid (sidFuer) gilt wie im Postfach", () => {
    const ohneSid = { ...WOCHE, blocks: [{ ...WOCHE.blocks[0], days: WOCHE.blocks[0].days.map((d, i) => (i === 1 ? { ...d, sid: "" } : d)) }] };
    const b = wochenBefunde({ ...basis, weeks: [ohneSid], dokumente: [lnw({ sids: [sidFuer("", "KW45", 0, 1)], unterschriften: [{ zone: "k" }] })] });
    expect(b.leistungsnachweis).toBe(MAILLON_STAND.DA);
  });

  it("Dokumente nicht lesbar (null) und Tage ohne Datei-LN → „nicht gemessen“, nie ein falsches „fehlt“", () => {
    const b = wochenBefunde({ ...basis, dokumente: null });
    expect(b.leistungsnachweis).toBeUndefined();
  });

  it("der Lader liest state:dokumente und die Wochen parallel", async () => {
    vi.resetModules();
    const offen = { jetzt: 0, max: 0 };
    vi.doMock("../../../data/repositories/planung.js", () => ({ planungRepository: {
      listWeeks: async () => ["KW44", "KW45", "KW46"],
      readWeek: async (tag) => { offen.jetzt += 1; offen.max = Math.max(offen.max, offen.jetzt); await new Promise((r) => setTimeout(r, 5)); offen.jetzt -= 1; return { tag, blocks: [] }; },
    } }));
    vi.doMock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => d }));
    vi.doMock("../../../lib/dokument/listenLeser.js", () => ({ dokumenteListeAbfrage: () => ({ queryFn: async () => [lnw()] }) }));
    const { mappeQuellenLaden } = await import("../mappeQuellen.js");
    const q = await mappeQuellenLaden();
    expect(q.weeks.map((w) => w.tag)).toEqual(["KW44", "KW45", "KW46"]);
    expect(offen.max).toBeGreaterThan(1);
    expect(q.dokumente).toEqual([lnw()]);
    vi.doUnmock("../../../data/repositories/planung.js"); vi.doUnmock("../../../lib/storage.js"); vi.doUnmock("../../../lib/dokument/listenLeser.js");
  }, 60000);   // die echten Module des Laders werden importiert : unter Last langsam
});
