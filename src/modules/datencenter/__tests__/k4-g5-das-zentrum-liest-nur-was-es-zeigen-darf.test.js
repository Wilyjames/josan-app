// ============================================================
//  30.10.2026 · K4-FIX-DATENCENTER-LADEN · Audit G5 (22-1, 22-4), 22-3, 22-14
//   ① Ohne Kategorie liest das Zentrum nur die Quellen der Kategorien, die das
//     Profil sehen darf (Schleier `sichtbareKategorien`) — Lohn, AU und
//     MA-Dokumente nicht mehr für jede Rolle. Unbekannt → alles, wie vorher.
//   ② Die Abfrage wartet auf die Anzeige-Schicht (sie begrenzt die Quellen),
//     liest bei deren Ausfall alles, und hält 5 min (Echtzeit hält frisch).
//   ③ 22-3 : ein unlesbarer Bearbeitungsstand zählt nicht « Neu ».
//   ④ 22-14 : das Lösch-Protokoll liegt im Abfrage-Cache.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { quellenFuerKategorien, quellenFuerKategorie } from "../quellenTeil.js";
import { sichtbareKategorien } from "../logic.js";
import { datencenterRepository } from "../repository.js";
import { loeschProtokollLesen, loeschProtokollGemerkt, _loeschProtokollVergessen, LOESCH_PROTOKOLL_MS } from "../loeschProtokoll.js";

const VERTRAULICHE_QUELLEN = ["state:lohn", "state:lohnexporte", "state:antraege", "state:verwaltung"];
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("G5 ① die Quellen der sichtbaren Kategorien", () => {
  it("ein Profil ohne vertrauliche Kategorien liest weder Lohn noch AU noch Personalakte", () => {
    const kats = sichtbareKategorien("material");
    expect(kats).not.toContain("lohn");
    const q = quellenFuerKategorien(kats, {});
    expect(Array.isArray(q)).toBe(true);
    for (const v of VERTRAULICHE_QUELLEN) expect(q).not.toContain(v);
    expect(q).toContain("state:ln");
    expect(q).toContain("state:dateien_archiv");
  });
  it("die Geschäftsführung (alles) liest weiter alles, was sie sieht", () => {
    const kats = sichtbareKategorien("master");
    const q = quellenFuerKategorien(kats, {});
    expect(q).toContain("state:antraege");
    expect(q).toContain("state:verwaltung");
  });
  it("eine Umsortierung der Anzeige-Schicht zieht ihre Quelle mit", () => {
    const q = quellenFuerKategorien(["foto"], { "lohn:7": { kategorie: "foto" } });
    expect(q).toContain("state:lohn");
  });
  it("eine nicht begrenzbare Kategorie → null (alles lesen, wie vorher)", () => {
    expect(quellenFuerKategorien(["gibtsnicht", "ln"], {})).toBe(null);
    expect(quellenFuerKategorien([], {})).toBe(null);
    expect(quellenFuerKategorien(["ln"], {})).toEqual(quellenFuerKategorie("ln", {}));
  });
  it("quellen({ nur }) liest die vertraulichen Quellen dann wirklich nicht", async () => {
    const q = await datencenterRepository.quellen({ nur: quellenFuerKategorien(sichtbareKategorien("material"), {}) });
    for (const v of VERTRAULICHE_QUELLEN) expect(q._stand.nichtGelesen).toContain(v);
    expect(q._stand.fehlendeQuellen).toEqual([]);
  });
});

describe("G5 ② der Hook ist verdrahtet", () => {
  const h = lies("../hooks.js");
  it("ohne Kategorie : nur = Quellen der sichtbaren Kategorien des Profils", () => {
    expect(h).toMatch(/!nurKategorie && einstQ\.data \? quellenFuerKategorien\(sichtbareKategorien\(drole\), einstQ\.data\.dokumente \|\| \{\}\)/);
    expect(h).toMatch(/\[nurKategorie, einstQ\.data, drole\]/);
  });
  it("wartet auf die Anzeige-Schicht, liest bei deren Ausfall alles, hält 5 min", () => {
    expect(h).toMatch(/enabled: !!einstQ\.data \|\| einstQ\.isError, staleTime: 5 \* 60_000/);
    expect(h).toMatch(/placeholderData: nurQuellen \? \(\) => qc\.getQueryData\(QUELLEN_QK\) : undefined/);
  });
});

describe("22-3 / 22-14", () => {
  const h = lies("../hooks.js");
  const v = lies("../components/DatencenterView.jsx");
  it("22-3 : statusUngelesen aus statusQ.isError ; Kacheln « – », Stand als « nicht gelesen » benannt", () => {
    expect(h).toMatch(/statusUngelesen: !!statusQ\.isError/);
    for (const f of ["neu", "in_bearbeitung", "bearbeitet", "archiviert"])
      expect(v).toContain(`{dz.statusUngelesen ? "–" : dz.bilanz.${f}}`);
    expect(v).toMatch(/dz\.statusUngelesen && <div className="fns" data-testid=\{"stand-ungelesen-" \+ d\.id\}>\{tt\("Stand nicht gelesen"\)\}/);
  });
  it("22-14 : das Lösch-Protokoll aus dem Zwischenspeicher, eigene Schreibung liest neu", () => {
    expect(v).toMatch(/useState\(\(\) => loeschProtokollGemerkt\(\) \|\| \[\]\)/);
    expect(v).toMatch(/aufSchreiben\(\(k\) => \{ if \(k === BAUSTELLE_DELETE_AUDIT_KEY\) lesen\(true\); \}\)/);
    expect(v).not.toMatch(/useEffect\(\(\) => \{ sGet\(BAUSTELLE_DELETE_AUDIT_KEY/);
  });
  it("22-14 : eine Lesung je 5 min, frisch auf Verlangen", async () => {
    _loeschProtokollVergessen();
    MEM["state:baustelle_delete_audit"] = [{ baustelle: "A" }];
    expect(await loeschProtokollLesen()).toEqual([{ baustelle: "A" }]);
    MEM["state:baustelle_delete_audit"] = [{ baustelle: "A" }, { baustelle: "B" }];
    expect(await loeschProtokollLesen()).toHaveLength(1);            // aus dem Zwischenspeicher
    expect(await loeschProtokollLesen(false, Date.now() + LOESCH_PROTOKOLL_MS + 1)).toHaveLength(2);
    MEM["state:baustelle_delete_audit"] = [];
    expect(await loeschProtokollLesen(true)).toEqual([]);           // frisch
    expect(loeschProtokollGemerkt()).toEqual([]);
  });
});
