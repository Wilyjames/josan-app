// ============================================================
//  24.12.2026 · MA-1 — Personal im Büro : vom Server abgelehnt ist nicht leer.
//  Abgelehnt antwortet der Server 200 ohne Zeile. Rot vorher : « 0 von 0 Dokumenten vorhanden », « Heute gesperrt : 0 Personen ».
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { ablehnungPruefen } from "../../lib/leseAbgelehnt.js";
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
    expect(s).toContain('urlaubQuelleOffen ? "—" : gen.effektiv}</b>'); expect(s).toContain('<td className="r" data-lbl={tt("Genommen")}>{urlaubQuelleOffen ? "—" : gen.effektiv}');
  });
  it("ohne gelesene Konten wird kein Verfall gebucht", () => {
    expect(q("modules/verwaltung/components/UebertragVerfallWaechter.jsx")).toContain("if (vw.ohneWert || vw.lesefehler) return;");
  });
});
