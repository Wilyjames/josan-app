// ============================================================
//  QCM LOS-U1 (Inhaber, 30.10.2026) — Abwesenheiten : ABW.1, ABW.3, ABW.4.
//   ABW.1  Spalte « Resturlaub » nur für Profile, die die Urlaubskonten schon
//          lesen (Ansicht « urlaubverw »).
//   ABW.3  Krankheit in Kalendertagen.
//   ABW.4  Korrektur « genommen » erst nach dem Jahreswechsel-Los — hier nicht
//          gebaut (fix/k1-urlaub-jahreswechsel gehört K1-URLAUB-JAHR).
//  ROUGE AVANT (`fix/abwesenheit-liste` @ 7bd5a602e) : Krank ohne `tage`,
//  pas de `kalendertage`, pas de `resturlaub.js`, pas de colonne.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as L from "../../modules/abwesenheit/logic.js";
import { luSchalterSetzen, LU_SCHALTER } from "../../modules/abwesenheit/luSchalter.js";   // P1 P40 (train 41) : derrière abwesenheit:resturlaub_spalte, AUS par défaut

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");
const A = (x) => ({ status: "genehmigt", name: "Anna Muster", ...x });

describe("QCM ABW.3 · Krankheit in Kalendertagen", () => {
  beforeEach(() => luSchalterSetzen(LU_SCHALTER.RESTURLAUB_SPALTE, true));
  afterEach(() => luSchalterSetzen(LU_SCHALTER.RESTURLAUB_SPALTE, null));
  it("Fr–Mo zählt 4 Kalendertage, Urlaub bleibt Werktage", () => {
    expect(typeof L.kalendertage).toBe("function");
    const liste = L.abwesenheitsListe({ antraege: [
      A({ id: "k", typ: "krank", von: "2026-10-23", bis: "2026-10-26" }),
      A({ id: "u", typ: "urlaub", von: "2026-10-23", bis: "2026-10-26" })], heute: new Date("2026-10-30T10:00:00Z") });
    expect(liste.krank[0].tage).toBe(4);
    expect(liste.krank[0].tageArt).toBe("kalender");
    expect(liste.urlaub[0].tage).toBe(2);
    expect(L.kalendertage("2026-10-31", "2026-10-30")).toBeNull();
  });
  it("der Export trägt die Kalendertage, die Liste sagt « Kalendertage »", () => {
    const liste = L.abwesenheitsListe({ antraege: [A({ id: "k", typ: "krank", von: "2026-10-23", bis: "2026-10-26" })], heute: "2026-10-30" });
    expect(L.abwesenheitenCsv(liste).split("\n")[1]).toMatch(/;23\.10\.2026;26\.10\.2026;4;/);
    expect(lies("src/modules/abwesenheit/components/AbwesenheitenView.jsx")).toContain('{mitQuelle && z.tageArt === "kalender" && <span className="abw-quelle"> · {tt("Kalendertage")}</span>}');
  });
});

describe("QCM ABW.1 · Resturlaub nur mit Leserecht auf die Urlaubskonten", () => {
  it("das Recht ist die bestehende Ansicht « urlaubverw » — kein neues Recht", async () => {
    expect(existsSync(join(RACINE, "src/modules/abwesenheit/resturlaub.js"))).toBe(true);
    const R = await import("../../modules/abwesenheit/resturlaub.js");
    expect(R.RESTURLAUB_ANSICHT).toBe("urlaubverw");
    expect(R.darfResturlaubLesen("verwaltung")).toBe(true);
    expect(R.darfResturlaubLesen("mitarbeiter")).toBe(false);
    expect(R.darfResturlaubLesen("")).toBe(false);
  });
  it("derselbe Rest wie in der Verwaltung (urlaubRestAnzeige, gleiche Quelle)", async () => {
    const R = await import("../../modules/abwesenheit/resturlaub.js");
    const V = await import("../../modules/verwaltung/logic.js");
    const now = new Date("2026-10-30T10:00:00Z");
    const konto = { anspruch: 24, genommen: 5 };
    const m = R.resturlaubJeName({ mitarbeiter: [{ id: "m1", name: "Anna Muster", vertrag: "vollzeit_168" }],
      urlaubKonto: { m1: konto }, antraege: [], now });
    expect(m.get("Anna Muster")).toMatchObject(V.urlaubRestAnzeige(konto, now, 24, V.belegteTageAusFakten({ ma: { id: "m1", name: "Anna Muster" } })));
    expect(m.get("Anna Muster").wert).toBe(19);
  });
  it("die Liste liest die Konten nur mit dem Recht (enabled), die Spalte nur dann", () => {
    const v = lies("src/modules/abwesenheit/components/AbwesenheitenView.jsx");
    expect(v).toContain("const darfRest = luAn(LU_SCHALTER.RESTURLAUB_SPALTE) && darfResturlaubLesen(drole);");
    expect(v).toMatch(/queryFn: \(\) => verwaltungRepository\.uebersicht\(\), enabled: darfRest/);
    expect(v).toMatch(/queryFn: \(\) => sGet\("state:buero", \[\]\), enabled: darfRest/);
    expect(v).toContain('{rest && <th className="r" data-anker="abw-resturlaub-kopf">{tt("Resturlaub")}</th>}');
  });
});

describe("P1 P40 · interrupteur abwesenheit:resturlaub_spalte AUS = la liste d'aujourd'hui", () => {
  it("AUS (carte absente) : Krank sans « tage » ni « tageArt », Urlaub inchangé", () => {
    luSchalterSetzen(LU_SCHALTER.RESTURLAUB_SPALTE, null);
    const liste = L.abwesenheitsListe({ antraege: [
      A({ id: "k", typ: "krank", von: "2026-10-23", bis: "2026-10-26" }),
      A({ id: "u", typ: "urlaub", von: "2026-10-23", bis: "2026-10-26" })], heute: new Date("2026-10-30T10:00:00Z") });
    expect(liste.krank[0].tage).toBeUndefined();
    expect(liste.krank[0].tageArt).toBeUndefined();
    expect(liste.urlaub[0].tage).toBe(2);
  });
  it("AUS : la colonne et la lecture des comptes dépendent de la clé", () => {
    const v = lies("src/modules/abwesenheit/components/AbwesenheitenView.jsx");
    expect(v).toContain("luAn(LU_SCHALTER.RESTURLAUB_SPALTE) && darfResturlaubLesen(drole)");
    expect(LU_SCHALTER.RESTURLAUB_SPALTE).toBe("abwesenheit:resturlaub_spalte");
  });
});
