// ============================================================
//  24.12.2026 · MA-1 — Personal im Büro : vom Server abgelehnt ist nicht leer.
//  Abgelehnt antwortet der Server 200 ohne Zeile. Rot vorher : « 0 von 0 Dokumenten vorhanden », « Heute gesperrt : 0 Personen ».
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { ablehnungPruefen, ansichtBeobachten, ansichtQuellen } from "../../lib/leseAbgelehnt.js";
import { darfGemerkt, darfMerken, leerMelden, leerVergessen, leerWeg } from "../../lib/leereAntwort.js";
import { leseFehlerFuer, leseFehlerListe, leseFehlerErneut, leseFehlerOhneKopie, leseFehlerFrei, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import { oderLuecke, zahlOderStrich, nichtAllesGeladen } from "../../lib/planUngelesen.js";
import { quelleFehltListe } from "../../lib/kvEigen.js";

const K = "state:verwaltung";
const pruefe = async (frage) => { const sagt = []; const zu = ablehnungPruefen(K, (ja) => sagt.push(ja), frage); await new Promise((r) => setTimeout(r)); return { sagt, zu }; };
beforeEach(() => _leseFehlerVergessen());

describe("leer angekommen : gefragt wird der Server", () => {
  it("darf nicht lesen → nicht gelesen, kein 0, kein Band", async () => {
    expect((await pruefe(async () => false)).sagt).toEqual([false]);
    expect(leseFehlerFuer([K])).toMatchObject({ key: K, status: 403, abgelehnt: true });
    expect(leseFehlerOhneKopie(K)).toBeTruthy();
    expect(zahlOderStrich(0, K)).toBe("–"); expect(zahlOderStrich(0)).toBe("–"); expect(nichtAllesGeladen()).toBe(true);
    expect(oderLuecke("Niemand — zurzeit keine Einträge.")).toMatch(/nicht alles geladen/);
    expect(leseFehlerListe()).toEqual([]); expect(quelleFehltListe()).toEqual([]);   // nichts für das Band « Quelle fehlt » oder den Autopiloten
  });
  it("darf lesen → leer ist wahr, die 0 bleibt", async () => {
    expect((await pruefe(async () => true)).sagt).toEqual([true]); expect(leseFehlerFuer([K])).toBe(null); expect(zahlOderStrich(0, K)).toBe(0);
  });
  it("keine Antwort → nicht gelesen", async () => { expect((await pruefe(async () => null)).sagt).toEqual([false]); expect(leseFehlerFuer([K])).toBeTruthy(); });
  it("eine leere Neulesung nimmt den Vermerk nicht weg ; « Erneut laden » fragt neu", async () => {
    let ja = false; const frage = vi.fn(async () => ja); const { sagt } = await pruefe(frage);
    leseFehlerFrei(K); expect(leseFehlerFuer([K])).toBeTruthy();
    expect(await leseFehlerErneut([K])).toBe(true); expect(frage).toHaveBeenCalledTimes(2);
    ja = true; expect(await leseFehlerErneut([K])).toBe(false); expect(sagt).toEqual([false, false, true]); expect(leseFehlerFuer([K])).toBe(null);
  });
  it("der Schirm geht zu : der Vermerk geht mit, eine späte Antwort setzt ihn nicht wieder", async () => {
    (await pruefe(async () => false)).zu(); expect(leseFehlerFuer([K])).toBe(null);
    let los; const p = await pruefe(() => new Promise((r) => { los = r; })); p.zu(); los(false); await new Promise((r) => setTimeout(r));
    expect(p.sagt).toEqual([]); expect(leseFehlerFuer([K])).toBe(null);
  });
});

describe("verdrahtet nur im Büro", () => {
  const q = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
  it("Personal, Stammdaten, Abwesenheiten fragen ; die Mitarbeiter-App nicht", () => {
    expect(q("modules/verwaltung/components/VerwaltungBereich.jsx")).toContain("const vw = useVerwaltung({ buero: true });");
    for (const k of ["state:antraege", "app:stammdaten", "state:verwaltung"]) expect(q("modules/verwaltung/components/PersonalLage.jsx")).toContain(`useAbgelehnt("${k}"`);
    for (const f of ["modules/maDesign2/stunden/Stunden.jsx", "modules/maHeute/components/DeinStand.jsx"]) expect(q(f)).not.toMatch(/useAbgelehnt|useVerwaltung\(\{ buero/);
  });
  it("Genommen : nicht gelesen ist « — », nie 0", () => {
    const s = q("modules/verwaltung/components/VerwaltungBereich.jsx");
    expect(s).toContain('urlaubQuelleOffen ? "—" : tageDe(gen.effektiv)}</b>'); expect(s).toContain('<td className="r" data-lbl={tt("Genommen")}>{urlaubQuelleOffen ? "—" : tageDe(gen.effektiv)}');
  });
  it("ohne gelesene Konten wird kein Verfall gebucht", () => {
    expect(q("modules/verwaltung/components/UebertragVerfallWaechter.jsx")).toContain("if (vw.ohneWert || vw.lesefehler) return;");
  });
});

describe("ein Anschluss für alle Büroschirme", () => {
  const takt = () => new Promise((r) => setTimeout(r));
  beforeEach(() => leerVergessen());
  it("gefragt wird nur, was der Server leer beantwortet hat, einmal je Quelle und Öffnen", async () => {
    const frage = vi.fn(async () => false), zu = ansichtBeobachten("lohnauto", frage);
    await takt(); expect(frage).not.toHaveBeenCalled();
    leerMelden("state:ist"); leerMelden("state:ist"); leerMelden("state:material"); await takt();
    expect(frage.mock.calls.map((c) => c[0])).toEqual(["state:ist"]); expect(leseFehlerFuer(["state:ist"])).toMatchObject({ abgelehnt: true });
    zu(); expect(leseFehlerFuer(["state:ist"])).toBe(null);
  });
  it("kommt Inhalt an, geht der Vermerk ; danach wird nicht mehr beobachtet", async () => {
    leerMelden("state:fuhrpark"); const frage = vi.fn(async () => false), zu = ansichtBeobachten("fzwartung", frage);
    await takt(); expect(leseFehlerFuer(["state:fuhrpark"])).toBeTruthy();
    leerWeg("state:fuhrpark"); expect(leseFehlerFuer(["state:fuhrpark"])).toBe(null);
    zu(); leerMelden("state:fuhrpark"); await takt(); expect(frage).toHaveBeenCalledTimes(1);
  });
  it("wirklich leer (der Server sagt « darf lesen ») : die 0 bleibt eine 0", async () => {
    leerMelden("state:projekte"); const zu = ansichtBeobachten("projekte", async () => true); await takt();
    expect(leseFehlerFuer(["state:projekte"])).toBe(null); expect(zahlOderStrich(0, "state:projekte")).toBe(0); zu();
  });
  it("Mitarbeiter-Ansichten und unbekannte fragen nichts ; Lohnquellen stehen nur in den Lohnansichten", () => {
    for (const v of ["ma-start", "heute", "team", "lage", "", undefined]) expect(ansichtQuellen(v)).toEqual([]);
    for (const v of ["fzliste", "projekte", "rentab", "finanzen", "unterkunft", "qmcockpit", "antr", "ln"]) expect(ansichtQuellen(v).filter((k) => /lohn|monatsabschluss|:ist$/.test(k))).toEqual([]);
  });
  it("ein « ja » wird gemerkt, ein Kontowechsel vergisst es", () => {
    expect(darfGemerkt("state:ist")).toBe(false); darfMerken("state:ist"); expect(darfGemerkt("state:ist")).toBe(true);
    leerVergessen(); expect(darfGemerkt("state:ist")).toBe(false);
  });
  it("in der Schale einmal angeschlossen", () => {
    const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8"), mal = (s, x) => s.split(x).length - 1;
    // Die Schale ruft useBandMessung genau einmal mit ihrer Ansicht : dort sitzt der Anschluss, vor jedem `an`.
    expect(mal(lies("../../legacy/App.jsx"), "useBandMessung({an:lageNeu,drole,view,")).toBe(1);
    expect(mal(lies("../../modules/smart/useBandMessung.js"), "  useAnsichtQuellen(view);")).toBe(1);
  });
});
