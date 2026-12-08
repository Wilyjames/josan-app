// ============================================================
//  M3-LN (08.12.2026) — le circuit d'envoi visible : « Stand je KW » (versendet / Fehler / läuft / wartet), par LN et par KW,
//  dans l'onglet Verlauf du LN-Versand, sous ln:offenbach_signal_1208 (AUS = hier : rien rendu, rien lu).
//  DONNÉES INVENTÉES (projets « offenbach-* » de la forme de la pose M3, LN fictifs, aucun nom).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { versandStand, versandStandAn, isoKw, VERSAND_STAND_SCHALTER } from "../lnVersandStand.js";
import { StandListe } from "../LnVersandStandListe.jsx";

afterEach(() => schalterLeserSetzen(null));
const BUERO = [{ id: "offenbach-f", titel: "BS FFM Mühlberg" }, { id: "offenbach-k", titel: "BS OFF Kaiserlei" }];
const fg = (version = 1) => ({ art: "freigabe", am: "2026-12-18T10:00:00Z", von: "x", version });
const ln = (id, tag, projekt, nummer, mehr = {}) => ({ id, vorlage: "LNW-INFRAGO", version: 1, lnProjekt: projekt, lnNummer: nummer, zeitraum: { von: tag }, entscheidungen: [fg()], ...mehr });
const DOKS = [
  ln("a", "2026-12-14", "offenbach-f", "F-2026-0001"), ln("b", "2026-12-15", "offenbach-f", "F-2026-0002"),
  ln("c", "2026-12-16", "offenbach-f", "F-2026-0003"), ln("d", "2026-12-17", "offenbach-f", null, { entscheidungen: [] }),
  ln("e", "2026-12-14", "offenbach-k", "K-2026-0001"), ln("f", "2026-12-21", "offenbach-k", "K-2026-0002"),
  ln("x1", "2026-12-14", "offenbach-f", "F-X", { vorlage: "LNW-PAPIER" }), ln("x2", "2026-12-14", "offenbach-f", "F-Y", { zustand: "archiviert" }),
  ln("x3", "2026-12-14", "standard-1", "S-1"), ln("x4", "2026-12-14", "offenbach-f", "F-Z", { deletedAt: "2026-12-19T00:00:00Z" }),
];
const VERSAND = [{ id: 1, status: "gesendet", gesendet_am: "2026-12-21T07:00:05Z" }, { id: 2, status: "fehler", fehler: "503:ServiceUnavailable", angelegt_am: "2026-12-21T07:00:00Z" },
  { id: 3, status: "laeuft", angelegt_am: "2026-12-21T07:01:00Z" }, { id: 4, status: "fehler", fehler: "429", angelegt_am: "2026-12-20T07:00:00Z" }];
const VLN = [{ versand_id: 1, dok_id: "a" }, { versand_id: 2, dok_id: "b" }, { versand_id: 3, dok_id: "e" }, { versand_id: 4, dok_id: "c" }, { versand_id: 1, dok_id: "c" }];

describe("la règle pure", () => {
  it("KW ISO (bords d'année)", () => {
    expect(isoKw("2026-12-14")).toMatchObject({ kw: "2026-W51", nr: 51, montag: "2026-12-14" });
    expect(isoKw("2027-01-03")).toMatchObject({ kw: "2026-W53", nr: 53 });
    expect(isoKw("2027-01-04")).toMatchObject({ kw: "2027-W01", nr: 1 });
    expect(isoKw("x")).toBeNull();
  });
  it("par KW et projet : versendet / Fehler / läuft / wartet (freigegeben ou non) ; Papier, archivé, effacé, hors Büro : dehors", () => {
    const g = versandStand({ versand: VERSAND, versandLn: VLN, dokumente: DOKS, buero: BUERO });
    expect(g.map((x) => [x.kw, x.titel])).toEqual([["2026-W52", "BS OFF Kaiserlei"], ["2026-W51", "BS FFM Mühlberg"], ["2026-W51", "BS OFF Kaiserlei"]]);
    const f = g[1];
    expect(f.lns.map((l) => [l.id, l.stand])).toEqual([["a", "gesendet"], ["b", "fehler"], ["c", "gesendet"], ["d", "wartet"]]);
    expect(f.zaehler).toEqual({ gesendet: 2, fehler: 1, laeuft: 0, wartet: 1 });
    expect(f.lns[1].fehler).toBe("503:ServiceUnavailable");
    expect(f.lns[3].freigegeben).toBe(false);
    expect(g[2].lns.map((l) => l.stand)).toEqual(["laeuft"]);
    expect(g[0].lns).toMatchObject([{ id: "f", stand: "wartet", freigegeben: true }]);
  });
});

describe("l'écran", () => {
  it("AUS (absente, « AN », « aus ») : la clé est éteinte ; LnVersandSchirm ne monte la liste que sous la clé", () => {
    for (const k of [null, {}, { [VERSAND_STAND_SCHALTER]: "AN" }, { [VERSAND_STAND_SCHALTER]: "aus" }]) {
      schalterLeserSetzen(k ? () => k : null);
      expect(versandStandAn()).toBe(false);
    }
    schalterLeserSetzen(() => ({ [VERSAND_STAND_SCHALTER]: "an" }));
    expect(versandStandAn()).toBe(true);
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/projekte/lnVersand/LnVersandSchirm.jsx"), "utf8");
    expect(src).toMatch(/\{versandStandAn\(\) && <LnVersandStandListe d=\{d\} /);
  });
  it("AN : chaque KW nomme le projet, chaque LN son état ; puces de la carte (.lnv-chip lnv-ok / lnv-err / lnv-warn), aucune couleur en dur", () => {
    const html = renderToStaticMarkup(<StandListe gruppen={versandStand({ versand: VERSAND, versandLn: VLN, dokumente: DOKS, buero: BUERO })} />);
    expect(html).toContain("KW 51/2026 · BS FFM Mühlberg");
    expect(html).toContain("F-2026-0002 · 15.12. · Fehler · 503:ServiceUnavailable");
    expect(html).toContain("ohne Nummer · 17.12. · wartet · noch nicht freigegeben");
    expect(html).toContain("K-2026-0002 · 21.12. · wartet · freigegeben, geht beim nächsten Termin raus");
    expect(html).toMatch(/class="lnv-chip lnv-ok">2 versendet/);
    expect(html).toMatch(/class="lnv-chip lnv-err">1 Fehler/);
    expect(html).toMatch(/class="lnv-chip lnv-warn">1 wartet/);
    expect(html).not.toMatch(/style=|#[0-9a-f]{3,6}\b/i);
    expect(renderToStaticMarkup(<StandListe gruppen={[]} />)).toContain("Noch kein LN eines Büro-Projekts.");
  });
});
