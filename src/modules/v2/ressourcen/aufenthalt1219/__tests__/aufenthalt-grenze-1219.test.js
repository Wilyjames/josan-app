// ============================================================
//  I166e (C2, 19.12.2026) — H2 / R07 : la règle pure de la limite du séjour (aufenthaltGrenze.js) et sa clé.
//  Le chemin réel (gesamtEcht.js / echt.js, zone v2/anschluss) passe par le PATCH C1 besoins/I166e/aufenthalt/01 ;
//  son banc de chemin est besoins/I166e/aufenthalt/banc/01. Ici : pur, sans horloge. À lancer en TZ=UTC ET Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { aufenthaltGrenze, naechteZwischen } from "../aufenthaltGrenze.js";
import { AUFENTHALT_GRENZE, aufenthaltGrenzeAn } from "../schalter.js";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "../../../../../..");
const W = { von: "2026-12-14", bis: "2026-12-20" };
const haus = (belegungen, extra = {}) => [{ id: "H1", baustelle: "Ost", status: "Aktiv", belegungen, ...extra }];
const g = (belegungen, o = {}) => aufenthaltGrenze({ haeuser: haus(belegungen, o.haus), baustelle: "Ost", personIds: ["e01"], tag: "2026-12-16", ...W, ...o });

afterEach(() => schalterLeserSetzen(null));

describe("H2 / R07 · 90 nuits demandées, une semaine lue → limite visible, jamais un prix", () => {
  it("14.11.2026–11.02.2027 = 90 Personennächte ; 7 dans la semaine 14.12–20.12 ; 83 non vérifiées", () => {
    expect(naechteZwischen("2026-11-14", "2027-02-11")).toBe(90);
    const r = g([{ id: "b1", maId: "e01", von: "2026-11-14", bis: "2027-02-11" }]);
    expect(r).toMatchObject({ naechte: 90, geprueft: 7, offen: 83, offenOhneEnde: 0 });
    expect(r.text).toBe("Aufenthalt über die gelesene Woche hinaus — 90 Personennächte erfasst, 7 in der gelesenen Woche 14.12.2026–20.12.2026 geprüft, 83 nicht geprüft. Kein Preis berechnet.");
    expect(r.text).not.toMatch(/€|EUR|\d+,\d{2}|\bh\b/);
  });
  it("séjour entièrement dans la semaine → null (rien de plus que hier)", () => {
    expect(g([{ id: "b1", maId: "e01", von: "2026-12-14", bis: "2026-12-18" }])).toBeNull();
  });
  it("séjour sans Abreise → ouvert, rien n'est estimé", () => {
    const r = g([{ id: "b1", maId: "e01", von: "2026-12-01" }]);
    expect(r).toMatchObject({ naechte: 0, offenOhneEnde: 1, offen: 0 });
    expect(r.text).toBe("Aufenthalt über die gelesene Woche hinaus — 1 Aufenthalt ohne Abreisedatum: nur die gelesene Woche 14.12.2026–20.12.2026 geprüft. Kein Preis berechnet.");
  });
  it("ignorés : Belegung d'une autre personne, annulée, qui ne couvre pas la nuit, maison inactive ou d'une autre Baustelle", () => {
    expect(g([{ id: "x", maId: "e09", von: "2026-11-01", bis: "2027-01-31" }])).toBeNull();
    expect(g([{ id: "x", maId: "e01", von: "2026-11-01", bis: "2027-01-31", storniert: true }])).toBeNull();
    expect(g([{ id: "x", maId: "e01", von: "2026-12-17", bis: "2027-01-31" }])).toBeNull();
    expect(g([{ id: "x", maId: "e01", von: "2026-11-01", bis: "2027-01-31" }], { haus: { status: "beendet" } })).toBeNull();
    expect(g([{ id: "x", maId: "e01", von: "2026-11-01", bis: "2027-01-31" }], { baustelle: "Nord" })).toBeNull();
  });
  it("non lu / semaine inconnue / équipe vide → null (le chemin d'hier dit déjà « nicht gelesen »)", () => {
    expect(aufenthaltGrenze({ haeuser: null, baustelle: "Ost", personIds: ["e01"], tag: "2026-12-16", ...W })).toBeNull();
    expect(aufenthaltGrenze({ haeuser: haus([]), baustelle: "Ost", personIds: ["e01"], tag: "2026-12-16", von: "", bis: "" })).toBeNull();
    expect(aufenthaltGrenze({ haeuser: haus([{ maId: "e01", von: "2026-11-01", bis: "2027-01-01" }]), baustelle: "Ost", personIds: [], tag: "2026-12-16", ...W })).toBeNull();
  });
  it("deux membres : les Personennächte s'additionnent", () => {
    const r = aufenthaltGrenze({ haeuser: haus([{ maId: "e01", von: "2026-12-10", bis: "2026-12-24" }, { maId: "e02", von: "2026-12-14", bis: "2026-12-27" }]),
      baustelle: "Ost", personIds: ["e01", "e02"], tag: "2026-12-16", ...W });
    expect(r).toMatchObject({ naechte: 15 + 14, geprueft: 7 + 7, offen: 8 + 7 });
  });
});

describe("clé fix:v2_aufenthalt_grenze_1219 — AUS par défaut, seul « an » allume ; fiche présente", () => {
  it("lecteur", () => {
    expect(AUFENTHALT_GRENZE).toBe("fix:v2_aufenthalt_grenze_1219");
    schalterLeserSetzen(null); expect(aufenthaltGrenzeAn()).toBe(false);
    schalterLeserSetzen(() => ({ [AUFENTHALT_GRENZE]: "aus" })); expect(aufenthaltGrenzeAn()).toBe(false);
    schalterLeserSetzen(() => ({ [AUFENTHALT_GRENZE]: "ja" })); expect(aufenthaltGrenzeAn()).toBe(false);
    schalterLeserSetzen(() => ({ [AUFENTHALT_GRENZE]: "an" })); expect(aufenthaltGrenzeAn()).toBe(true);
  });
  it("fiche docs/schalter/fix-v2-aufenthalt-grenze-1219.md : Profil, Rückweg, Empfehlung: an, Lohn/Projekte, Standardwerte", () => {
    const f = join(WURZEL, "docs/schalter/fix-v2-aufenthalt-grenze-1219.md");
    expect(existsSync(f)).toBe(true);
    const t = readFileSync(f, "utf8");
    for (const m of ["**Profil**", "**Rückweg**", "**Empfehlung: an**", "**Lohn/Projekte : manuell, auf Wunsch des Chefs**", "**Standardwerte**"]) expect(t).toContain(m);
  });
});
