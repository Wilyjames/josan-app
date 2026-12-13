// =============================================================================
// Z1 LOT N3 (13.12.2026) — MOYEN « 1→2 LV / fonction » : des heures faites sur une fonction sans position au LV.
// CONSTAT : elles ne se voyaient que dans l'écran Projekte (« Ohne LV-Position » / Nachtrag-Kandidat) ; aucune règle ne
// prévenait le Projektmanager. CLÉ business:stunden_ohne_lv_position_1213 (AUS) : règle « stunden_ohne_lv », avec les heures.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { emptyBlock } from "../../lib/woche.js";
import { stundenOhneLvPosition, OHNE_LV_SCHALTER } from "../../modules/projekte/ohneLvPosition1213.js";
import { entscheidungenFuer, zaehlerFuerMenue, regelVon } from "../../lib/entscheidungen.js";
import { n3Abfragen } from "../../hooks/useC2Quellen.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

afterEach(() => F._readFromFuerBank({}));
const AN = { [OHNE_LV_SCHALTER]: "an" };
const HEUTE = "2026-12-13";

function woche(funktion, baustelle = "Test Baustelle Nord", tage = [1, 2]) {
  const b = emptyBlock(); b.titles = Array(7).fill(""); b.addr = "Teststr. 1, 67346 Speyer";
  for (const t of tage) { b.titles[t] = baustelle; b.days[t].uhrzeit = "07:00-15:00"; }
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion, gemeldet: "", abgerechnet: "" })) }];
  for (const t of tage) b.pers[0].perDay[t].gemeldet = "Test Anna";
  return { tag: "30.11-06.12.26", monday: "2026-11-30", blocks: [b] };
}
const P = (o = {}) => ({ id: "p1", titel: "Test Projekt Nord", baustellen: ["Test Baustelle Nord"], sollStunden: { "200": 40 }, ...o });
const WEEKS = [woche("SI")];

describe("① la source : les candidats « funktion_fremd » de l'écran Projekte, avec les heures", () => {
  it("SI (100) travaillé, Soll seulement pour 200 → un fait, 15 h, sans montant", () => {
    const l = stundenOhneLvPosition([P()], { weeks: WEEKS, heute: HEUTE });
    expect(l).toEqual([{ id: "ohne-lv:p1:100", name: "Test Projekt Nord · Funktion 100 SI", baustelle: "",
      grund: "15 h geleistet — keine LV-Position (Nachtrag prüfen)", stand: "offen", stunden: 15, projektId: "p1", code: "100" }]);
    expect(JSON.stringify(l)).not.toMatch(/€/);
  });
  it("se ferme : Soll saisi pour 100 ; Nachtrag portant la ref ff:100 ; projet archivé ou supprimé ; aucun Soll du tout (rien à comparer)", () => {
    expect(stundenOhneLvPosition([P({ sollStunden: { "200": 40, "100": 20 } })], { weeks: WEEKS, heute: HEUTE })).toEqual([]);
    expect(stundenOhneLvPosition([P()], { weeks: WEEKS, heute: HEUTE, nachtraege: [{ projektId: "p1", ref: "ff:100", status: "erfasst" }] })).toEqual([]);
    expect(stundenOhneLvPosition([P({ archiviert: true }), P({ id: "p2", geloescht: true })], { weeks: WEEKS, heute: HEUTE })).toEqual([]);
    expect(stundenOhneLvPosition([P({ sollStunden: {} })], { weeks: WEEKS, heute: HEUTE })).toEqual([]);
  });
  it("un Nachtrag abgelehnt ne ferme pas le fait ; une Schicht à venir ne compte pas ; entrées illisibles : []", () => {
    expect(stundenOhneLvPosition([P()], { weeks: WEEKS, heute: HEUTE, nachtraege: [{ projektId: "p1", ref: "ff:100", status: "abgelehnt" }] })).toHaveLength(1);
    expect(stundenOhneLvPosition([P()], { weeks: WEEKS, heute: "2026-11-30" })).toEqual([]);
    expect(stundenOhneLvPosition(null, { weeks: WEEKS })).toEqual([]);
    expect(stundenOhneLvPosition([P()], { weeks: null })).toEqual([]);
  });
});

describe("② la règle de file : Projektmanager, écran Projekte, comptée au menu", () => {
  const welt = () => ({ jetzt: "2026-12-13T09:00:00.000Z", stundenOhneLv: stundenOhneLvPosition([P()], { weeks: WEEKS, heute: HEUTE }) });
  it("AUS : rien (le défaut d'hier : aucune règle) ; AN : un fait chez le Projektmanager, compté sous « projekte »", () => {
    expect(entscheidungenFuer("projektmanager", welt()).some((e) => e.regel === "stunden_ohne_lv")).toBe(false);
    F._readFromFuerBank(AN);
    const f = entscheidungenFuer("projektmanager", welt()).filter((e) => e.regel === "stunden_ohne_lv");
    expect(f).toHaveLength(1);
    expect(JSON.stringify(f[0])).toMatch(/15 h geleistet/);
    expect(zaehlerFuerMenue("projektmanager", welt()).projekte).toBe(1);
    expect(regelVon("stunden_ohne_lv")).toMatchObject({ besitzer: "projektmanager", ziel: "projekte", impakt: "geld" });
  });
  it("les lectures ne montent que sous AN et pour un profil qui a l'écran Projekte (profil principal)", () => {
    expect(n3Abfragen("projektmanager").ohneLv).toBe(false);
    F._readFromFuerBank(AN);
    expect(n3Abfragen("projektmanager").ohneLv).toBe(true);
    expect(n3Abfragen("projektmanager").sig).toContain("o");
    expect(n3Abfragen("material").ohneLv).toBe(false);
    expect(n3Abfragen(null).ohneLv).toBe(false);
    // aucun profil sans l'écran Projekte ne reçoit le fait
    for (const p of ALLE_PROFILE) {
      if (n3Abfragen(p).ohneLv) continue;
      expect(entscheidungenFuer(p, welt()).some((e) => e.regel === "stunden_ohne_lv"), p).toBe(false);
    }
  });
  it("la fiche de la clé existe", () => {
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/business-stunden-ohne-lv-position-1213.md"))).toBe(true);
  });
});
