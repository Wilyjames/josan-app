// ============================================================
//  R3.5.5 · EXT-27 (28.10.2026, Befund EXT-25 #34 6479351448 ; Regel des
//  Inhabers 20:45Z) — DIE GEBURTEN EINES planFolger-DURCHGANGS LÖSEN EINE
//  INVALIDIERUNG VON ["dokumente"] AUS, NICHT EINE JE DOKUMENT.
//  Vorher : jede Geburt (`nachfuehren` → sSet → invalidateDokumente) warf
//  ALLE Dokument-Queries weg (Köpfe des Menüs, Listen) — 4 Geburten, 4
//  Refetches von state:dokumente bzw. seinen Köpfen (EXT-25 : 3 → 10
//  Lesungen ; EXT-27 boot-zeit : 5 Kopf-Lesungen à 8,5 MB).
//   ① planFolgen mit n ≥ 2 Geburten : genau EINE Invalidierung, NACH dem
//     Durchgang (der Stand danach ist derselbe : alles ist geschrieben) ;
//   ② ohne Durchgang : jede Schreibung invalidiert sofort, wie bisher ;
//   ③ nur die Schreibungen DES Durchgangs warten (keine Uhr : eine Geburt
//     dauert auf langsamem Netz > 2 s) ; andere sofort ; ein Fehler verliert nichts.
//  DONNÉES INVENTÉES (Demo-Plan).
// ============================================================
import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";

const { MEM, setDemo } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { setSchreibRechteAktuell } = await import("../../roles.js");
const { queryClient } = await import("../../../data/queryClient.js");
const ablageMod = await import("../ablage.js");
const { dokumentAblage, DOKUMENTE_KEY } = ablageMod;
const { planFolgen } = await import("../planFolger.js");
const { demoData } = await import("../../demoData.js");

const dokAufrufe = (spy) => spy.mock.calls.filter(([o]) => o && Array.isArray(o.queryKey) && o.queryKey[0] === "dokumente").length;

beforeAll(() => {
  setDemo(true);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Test master", drole: "master" });
});
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

describe("R3.5.5 · Geburten : eine Invalidierung je Durchgang", () => {
  it("① planFolgen mit mehreren Geburten : genau eine Invalidierung, am Ende", async () => {
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    const spy = vi.spyOn(queryClient, "invalidateQueries");
    const bilanz = await planFolgen(demoData(), { ablage: dokumentAblage, von: "Test" });
    const geburten = bilanz.ln.angelegt.length + bilanz.checkliste.angelegt.length + bilanz.ln.neue_version.length + bilanz.checkliste.neue_version.length;
    expect(geburten, "der Demo-Plan lässt Dokumente entstehen").toBeGreaterThan(1);
    const roh = Array.isArray(MEM[DOKUMENTE_KEY]) ? MEM[DOKUMENTE_KEY] : JSON.parse(MEM[DOKUMENTE_KEY]);
    expect(roh.length).toBeGreaterThanOrEqual(geburten);
    expect(dokAufrufe(spy)).toBe(1);
  }, 60000);

  it("② ohne Durchgang : sofort, wie bisher", async () => {
    const spy = vi.spyOn(queryClient, "invalidateQueries");
    const vorher = dokAufrufe(spy);
    await dokumentAblage.nachfuehren({ vorlage: "CHK-r355", akte: "A-r355", baustelle: "BS r355", von: "Test" });
    expect(dokAufrufe(spy) - vorher).toBe(1);
  });

  it("③ im Durchgang : fremde Schreibungen sofort ; die eigenen einmal am Ende, auch bei Fehler", async () => {
    const spy = vi.spyOn(queryClient, "invalidateQueries");
    let los; const warten = new Promise((r) => { los = r; });
    const p = ablageMod.dokumenteInvalidierungBuendeln(async () => {
      await dokumentAblage.nachfuehren({ vorlage: "CHK-r355b", akte: "A-r355b", baustelle: "BS r355b", von: "Test" }, { gebuendelt: true });
      await warten;
    });
    await new Promise((r) => setTimeout(r, 20));
    expect(dokAufrufe(spy), "eigene Geburt : gemerkt").toBe(0);
    await dokumentAblage.nachfuehren({ vorlage: "CHK-r355x", akte: "A-r355x", baustelle: "BS r355x", von: "Test" });
    expect(dokAufrufe(spy), "fremde Schreibung : sofort").toBe(1);
    los(); await p;
    expect(dokAufrufe(spy), "am Ende : die gemerkte").toBe(2);
    await expect(ablageMod.dokumenteInvalidierungBuendeln(async () => {
      await dokumentAblage.nachfuehren({ vorlage: "CHK-r355c", akte: "A-r355c", baustelle: "BS r355c", von: "Test" }, { gebuendelt: true });
      throw new Error("x");
    })).rejects.toThrow("x");
    expect(dokAufrufe(spy)).toBe(3);
    const src = (await import("node:fs")).readFileSync(new URL("../planFolger.js", import.meta.url), "utf8");
    // 28.10.2026 · train-r355 (EXT-14): mit EXT-25 de90d9f75 trägt derselbe Aufruf zusätzlich ohneGeste: true
    // (verweigerte Geburt wird nie nachgespielt). gebuendelt bleibt Pflicht, nur der Aufruf ist länger.
    expect(src).toMatch(/ablage\.nachfuehren\(\{ \.\.\.auftrag, ohneGeste: !geste, \.\.\.\(haltNachKommando \? \{ nurGeburt: true \} : \{\}\) \}, \{ gebuendelt: true \}\)/); expect(src).toContain("const geste = freigabe instanceof Set && freigabe.size > 0;");   // acte de registre 17.11 (M6.DIAG, dokument:nachfuehren_auf_kommando) : la même écriture groupée ; `ohneGeste` vaut `!geste`, VRAI pour tout passage (geste = un clic « Nach Plan aktualisieren » seulement) — la définition de `geste` est exigée à côté
  });
});
