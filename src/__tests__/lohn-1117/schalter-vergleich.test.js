// 17.11.2026 · LOHN — das Messwerkzeug scripts/lohn/schalter-vergleich.js : was ein Schalter am Lohn-Monat ändert,
// gerechnet aus einer Sicherung, durch die Türen des Schirms. ERFUNDENE WELT (« SV-Nacht », « SV-Tag »).
// Mit LOHN_SV_SICHERUNG / LOHN_SV_KARTE / LOHN_SV_AUS (Dateien AUSSERHALB des Dépôts) rechnet derselbe Lauf eine
// echte Sicherung und schreibt NUR Summen (keine Namen) nach LOHN_SV_AUS.
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { schalterVergleich, schalterVergleichCsv, uezVergleich, RECHEN_SCHALTER } from "../../../scripts/lohn/schalter-vergleich.js";

const NACHT = { id: "sv-nacht", name: "SV-Nacht", vertrag: "vollzeit_168" };
const TAG = { id: "sv-tag", name: "SV-Tag", vertrag: "vollzeit_168" };
const zelle = (ma) => ({ funktion: "100 SI", gemeldet: ma.name, abgerechnet: "", auto: "", maId: ma.id });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function block(ma, uhrzeiten) {
  const b = { ...emptyBlock(), titles: Array(7).fill("SV Musterbahnhof") };
  uhrzeiten.forEach((u, d) => { if (u) { b.days[d].uhrzeit = u; b.days[d].status = "Erfolgreich"; } });
  b.pers = [{ perDay: uhrzeiten.map((u) => (u ? zelle(ma) : leer())) }];
  return b;
}
const KEYS = { "plan:index": [] };
for (const mo of ["2026-09-14", "2026-10-12"]) {   // ein Montag im September (vor dem Stichtag), einer im Oktober
  const tag = "SV-" + mo;
  KEYS["plan:index"].push(tag);
  KEYS["plan:week:" + tag] = { tag, monday: new Date(mo + "T00:00:00Z").toISOString(),
    blocks: [block(NACHT, ["", "20:00-05:00", "", "", "", "", ""]), block(TAG, ["08:00-16:30", "08:00-16:30", "", "", "", "", ""])] };
}
KEYS["app:stammdaten"] = { mitarbeiter: [NACHT, TAG], loehne: { [NACHT.id]: { std: 20 }, [TAG.id]: { std: 20 } } };
KEYS["state:lohnkonfig"] = { nurBestaetigt: false };
const MONATE = ["2026-09", "2026-10"];
const NZ = "lohn:nz_ohne_pause_1117";

describe("Messwerkzeug Schalter-Vergleich (erfundene Welt)", () => {
  const erg = schalterVergleich({ keys: KEYS, karte: {}, monate: MONATE, heute: "2026-11-17" });
  it("NZ ohne Pause : Oktober bewegt sich bei genau einer Person, nur im Zuschlag ; September nicht", () => {
    const okt = erg.je[NZ]["2026-10"], sep = erg.je[NZ]["2026-09"];
    expect([sep.betroffen, sep.brutto]).toEqual([0, 0]);
    expect(okt.personen).toBe(2);
    expect(okt.betroffen).toBe(1);
    expect(okt.stunden).toBe(0);
    expect(okt.grundlohn).toBe(0);
    expect(okt.zuschlaege).toBeGreaterThan(0);
    expect(okt.brutto).toBe(okt.zuschlaege);
    expect(okt.groessterEinzelBrutto).toBe(okt.brutto);
  });
  it("ein Schalter ohne Fall in dieser Welt ändert nichts ; « alle zusammen » = hier der NZ allein", () => {
    for (const s of RECHEN_SCHALTER.filter((x) => x !== NZ)) for (const m of MONATE) expect([s, m, erg.je[s][m].betroffen]).toEqual([s, m, 0]);
    expect(erg.alle["2026-10"].brutto).toBe(erg.je[NZ]["2026-10"].brutto);
  });
  it("ein Schalter, der in der Karte schon an ist, wird als solcher genannt ; die Grundlage trägt ihn dann schon", () => {
    const e2 = schalterVergleich({ keys: KEYS, karte: { [NZ]: "an" }, monate: MONATE, heute: "2026-11-17", schalter: [NZ] });
    expect(e2.je[NZ]).toBe("schon an");
    expect(e2.alle["2026-10"].betroffen).toBe(0);
  });
  it("die Tafel als Text trägt keinen Namen und nennt ihre Grenzen", () => {
    const csv = schalterVergleichCsv(erg);
    expect(csv).not.toMatch(/SV-Nacht|SV-Tag/);
    expect(csv.split("\n")[0]).toBe("schalter;monat;personen;betroffen;stunden;grundlohn;zuschlaege;abwesenheiten;brutto;vma;bruttoVorher;groessterEinzelBrutto");
    expect(erg.grenzen.length).toBe(3);
  });
});

describe("Messwerkzeug : die ÜZ-Regel als Wochentag-Regel (erfundene Welt)", () => {
  // die Regeln wie im Befund : « Überstundenzuschlag » Typ tag, Mo–So, 25 %, ab 01.09.2026 — und die LN-Version nach 8 h, gleiches Datum
  const REGELN = [
    { id: "z-sa", typ: "tag", name: "Überstundenzuschlag", von: "", bis: "", proz: 25, tage: [0, 1, 2, 3, 4, 5, 6], aktiv: true, gueltigAb: "2026-09-01" },
    { id: "ln-z-uez", typ: "ueberstunden", name: "Überstundenzuschlag", von: "", bis: "", proz: 25, tage: [], aktiv: true, gueltigAb: "2026-09-01", herkunft: "ln-abgleich", referenzStunden: 8 },
  ];
  const K2 = { ...KEYS, "state:lohnsaetze": { loehne: KEYS["app:stammdaten"].loehne, zuschlaege: { regeln: REGELN, feiertage: [] } } };
  const u = uezVergleich({ keys: K2, karte: {}, monate: MONATE, heute: "2026-11-17", ab: "2026-10-01" });
  it("die falsche Regel wird gefunden ; umgewandelt ab 01.10. : September bleibt, Oktober verliert den Zuschlag auf die ersten 8 h", () => {
    expect([u.gefunden, u.ab]).toEqual([1, "2026-10-01"]);
    expect([u.umgewandelt["2026-09"].betroffen, u.umgewandelt["2026-09"].brutto]).toEqual([0, 0]);
    const okt = u.umgewandelt["2026-10"];
    expect(okt.betroffen).toBe(2);
    expect(okt.zuschlaege).toBeLessThan(0);
    expect([okt.grundlohn, okt.stunden]).toEqual([0, 0]);
    expect(okt.brutto).toBe(okt.zuschlaege);
  });
  it("« Wochentag-Regel aus » wirkt auch auf den September (die LN-Version nach 8 h gilt dann ab 01.09.)", () => {
    expect(u.aus["2026-09"].betroffen).toBe(2);
    expect(u.aus["2026-09"].zuschlaege).toBeLessThan(0);
    expect(u.aus["2026-10"].zuschlaege).toBe(u.umgewandelt["2026-10"].zuschlaege);
  });
  it("ein Datum, an dem schon eine Version steht, wird als Fehler der App genannt, nicht gerechnet ; ohne falsche Regel : nichts", () => {
    expect(uezVergleich({ keys: K2, karte: {}, monate: MONATE, heute: "2026-11-17", ab: "2026-09-01" }).umgewandelt).toMatch(/^fehler: .*schon eine Version/);
    expect(uezVergleich({ keys: KEYS, karte: {}, monate: MONATE, heute: "2026-11-17" }).gefunden).toBe(0);
    expect(schalterVergleichCsv({ ...schalterVergleich({ keys: K2, karte: {}, monate: MONATE, heute: "2026-11-17", schalter: [] }), uez: u })).toMatch(/ÜZ-REGEL umgewandelt ab 2026-10-01;2026-10;2;2;/);
  });
});

const SICHERUNG = process.env.LOHN_SV_SICHERUNG, AUS = process.env.LOHN_SV_AUS;
describe.skipIf(!SICHERUNG || !AUS)("Messlauf auf einer echten Sicherung (nur Summen, Dateien außerhalb des Dépôts)", () => {
  it("rechnet und schreibt die Tafel", () => {
    const roh = JSON.parse(fs.readFileSync(SICHERUNG, "utf8"));
    const karte = process.env.LOHN_SV_KARTE ? JSON.parse(fs.readFileSync(process.env.LOHN_SV_KARTE, "utf8")) : {};
    const monate = String(process.env.LOHN_SV_MONATE || "2026-10,2026-11").split(",").map((s) => s.trim()).filter(Boolean);
    const erg = schalterVergleich({ keys: roh && roh.keys ? roh.keys : roh, karte, monate, heute: process.env.LOHN_SV_BIS || null });
    const k = roh && roh.keys ? roh.keys : roh;
    erg.uez = uezVergleich({ keys: k, karte, monate, heute: process.env.LOHN_SV_BIS || null, ab: process.env.LOHN_SV_UEZ_AB || null });
    fs.writeFileSync(AUS, schalterVergleichCsv(erg) + "\nGRENZEN\n" + erg.grenzen.join("\n") + "\n");
    expect(erg.monate).toEqual(monate);
  }, 600_000);
});
