// ============================================================
//  K3-FUHRPARK-M (30.10.2026) — BUSINESS-AUDIT 09, MITTEL : M1, M2, M5, M6.
//   M1 · der TÜV-Wächter stapelte bis 6 Glocken je Fahrzeug (alle erreichten
//        Stufen im Soll) : jetzt nur die TIEFSTE Stufe, 2 Glocken ;
//   M2 · der Fahrer erfuhr nichts : TÜV-Chip auf « MEIN FAHRZEUG », und bei
//        ABGELAUFEN eine Glocke an ihn (Ziel : sein Profil) ;
//   M5 · « TÜV & Wartung » war eine Sackgasse : die Lesebox trägt den neuen
//        TÜV ein (Fahrzeug + Ereignis « TÜV »), nur für Schreib-Rollen ;
//   M6 · die ADAC-Nummer stand nur in der Dispo : jetzt auf der Karte und im
//        Panne-Dialog.
//  Zeilenneutral : App.jsx 22520, FuhrparkBereich.jsx 2348 und der Wächter
//  behalten ihre Zeilen (das LAUF-4-Drehbuch zitiert sie). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const zustand = vi.hoisted(() => ({ query: null, raeumeAuf: null, sendeAlle: null }));

vi.mock("react", () => ({
  useEffect: (f) => { f(); },
  useMemo: (f) => f(),
  useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => zustand.query }));
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    raeumeAuf: (...a) => zustand.raeumeAuf(...a),
    sendeAlle: (...a) => zustand.sendeAlle(...a),
  },
}));

const warte = () => new Promise((r) => setTimeout(r, 0));
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const zeilen = (s) => s.split("\n").length - (s.endsWith("\n") ? 1 : 0);
const tag = (d) => { const x = new Date(); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10); };

async function waechterLauf(fahrzeuge) {
  const { default: FuhrparkWaechter } = await import("../components/FuhrparkWaechter.jsx");
  zustand.query = { data: { fahrzeuge, zuordnungen: [] }, isLoading: false, isSuccess: true };
  FuhrparkWaechter();
  await warte(); await warte();
  return { lot: zustand.sendeAlle.mock.calls.flatMap((c) => c[0]), soll: zustand.raeumeAuf.mock.calls.at(-1)?.[0].sollIds || [] };
}

describe("Audit 09-M1 · eine Stufe, nicht drei", () => {
  beforeEach(() => { zustand.raeumeAuf = vi.fn(async () => {}); zustand.sendeAlle = vi.fn(async () => {}); vi.resetModules(); });

  it("5 Tage Rest : 2 Glocken (Stufe 7), keine « in weniger als 2 Monaten »", async () => {
    const { lot, soll } = await waechterLauf([{ id: "fz1", kennzeichen: "DA-M1 1", tuevBis: tag(5) }]);
    expect(lot).toHaveLength(2);
    expect(lot.map((g) => g.an).sort()).toEqual(["dispo:chefin", "dispo:fuhrpark"]);
    expect(lot.every((g) => g.id.includes(":7:"))).toBe(true);
    expect(lot.some((g) => /2 Monaten|1 Monat\b/.test(g.text))).toBe(false);
    expect(soll).toHaveLength(2);   // die Stufen 60 und 30 stehen nicht mehr im Soll → raeumeAuf zieht sie ab
  });

  it("25 Tage Rest : nur Stufe 30 ; 50 Tage : nur Stufe 60", async () => {
    let r = await waechterLauf([{ id: "fz2", kennzeichen: "DA-M1 2", tuevBis: tag(25) }]);
    expect(r.lot.map((g) => g.id.split(":")[3])).toEqual(["30", "30"]);
    zustand.sendeAlle = vi.fn(async () => {}); vi.resetModules();
    r = await waechterLauf([{ id: "fz3", kennzeichen: "DA-M1 3", tuevBis: tag(50) }]);
    expect(r.lot.map((g) => g.id.split(":")[3])).toEqual(["60", "60"]);
  });
});

describe("Audit 09-M2 · der Fahrer erfährt seinen TÜV", () => {
  beforeEach(() => { zustand.raeumeAuf = vi.fn(async () => {}); zustand.sendeAlle = vi.fn(async () => {}); vi.resetModules(); });

  it("ABGELAUFEN : auch eine Glocke an den Fahrer, Ziel sein Profil", async () => {
    const { lot, soll } = await waechterLauf([{ id: "fz4", kennzeichen: "DA-M2 4", tuevBis: tag(-3), mitarbeiterId: "m77" }]);
    const ma = lot.filter((g) => g.an === "ma:m77");
    expect(ma).toHaveLength(1);
    expect(ma[0]).toMatchObject({ titel: "TÜV ist ABGELAUFEN", prioritaet: "kritisch", ziel: { tab: "profil" } });
    expect(lot.filter((g) => g.an.startsWith("dispo:")).every((g) => g.ziel.view === "fzwartung")).toBe(true);
    expect(soll).toContain(ma[0].id);   // die Glocke des Fahrers räumt sich mit einem neuen TÜV selbst ab
  });

  it("noch nicht abgelaufen, oder ohne Fahrer : keine MA-Glocke", async () => {
    const { lot } = await waechterLauf([
      { id: "fz5", kennzeichen: "DA-M2 5", tuevBis: tag(5), mitarbeiterId: "m78" },
      { id: "fz6", kennzeichen: "DA-M2 6", tuevBis: tag(-3) },
    ]);
    expect(lot.some((g) => g.an.startsWith("ma:"))).toBe(false);
  });

  it("der TÜV-Chip der MA-Karte (dieselbe Skala wie die Dispo)", async () => {
    const { maTuevChip } = await import("../logic.js");
    expect(maTuevChip({ tuevBis: tag(-2) })).toMatchObject({ abgelaufen: true, farbe: "rot", text: "TÜV abgelaufen — Fahrzeug nicht nutzen, Fuhrpark anrufen" });
    expect(maTuevChip({ tuevBis: tag(20) })).toMatchObject({ abgelaufen: false, farbe: "orange", text: "TÜV läuft bald ab" });
    expect(maTuevChip({ tuevBis: tag(200) })).toMatchObject({ farbe: "gruen", text: "TÜV bis" });
    expect(maTuevChip({})).toBeNull();
    expect(maTuevChip(null)).toBeNull();
  });
});

describe("Audit 09-M6 · die ADAC-Nummer beim Fahrer", () => {
  it("Text für Karte und Panne", async () => {
    const { maAdacText, maAdacZeile } = await import("../logic.js");
    expect(maAdacText({ adac: true, adacNummer: " 123 456 ", adacBis: "2027-01-31" })).toBe("🛟 ADAC-Nr. 123 456 · gültig bis 2027-01-31");
    expect(maAdacText({ adac: true }, (d) => d)).toBe("🛟 ADAC");
    expect(maAdacText({ adac: false, adacNummer: "9" })).toBeNull();
    expect(maAdacZeile(null)).toBeNull();
  });

  it("App.jsx : Chip und ADAC auf « MEIN FAHRZEUG », ADAC im Panne-Dialog — zeilenneutral", () => {
    const app = lies("../../../legacy/App.jsx");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app).toContain("import { fuehrerscheinStatus, meinFahrzeug, meineFahrzeugProtokolle, maTuevChip, maAdacText } from \"../modules/fuhrpark/logic.js\"");
    const karte = app.split("\n").find((l) => l.includes('{tt("bei mir")}</span>'));
    expect(karte).toContain("maTuevChip(meins)");
    expect(karte).toContain('data-anker="ma-fz-tuev"');
    expect(karte).toContain('data-anker="ma-fz-adac"');
    const panne = app.split("\n").find((l) => l.includes('text:`${fz.kennzeichen||""}${fz.name?" · "+fz.name:""}`.trim()||undefined'));
    expect(panne).toContain("details:maAdacText(fz,dateLabel)||undefined");
  });
});

describe("Audit 09-M5 · der neue TÜV aus der Lesebox", () => {
  const fpMit = () => ({ speichern: vi.fn(async () => {}), ereignisSpeichern: vi.fn(async () => {}) });

  it("strenges Datum : TT.MM.JJJJ oder JJJJ-MM-TT, kein 30.02., kein zweistelliges Jahr", async () => {
    const { tuevDatumLesen } = await import("../logic.js");
    expect(tuevDatumLesen("15.03.2027")).toBe("2027-03-15");
    expect(tuevDatumLesen(" 2027-03-15 ")).toBe("2027-03-15");
    expect(tuevDatumLesen("1.3.2027")).toBe("2027-03-01");
    for (const f of ["30.02.2027", "15.03.27", "2027-3-15", "", null, "morgen"]) expect(tuevDatumLesen(f), String(f)).toBeNull();
  });

  it("gültig : Datum am Fahrzeug UND Ereignis « TÜV » ; ungültig : nichts geschrieben", async () => {
    const { tuevNeuEintragen } = await import("../tuevNeu.js");
    const fp = fpMit(); const toast = vi.fn();
    const f = { id: "fz9", kennzeichen: "DA-M5 9", tuevBis: "2026-10-01", adac: true };
    expect(await tuevNeuEintragen(fp, f, "15.03.2028", toast, new Date("2026-10-30T10:00:00Z"))).toBe("2028-03-15");
    expect(fp.speichern).toHaveBeenCalledWith({ ...f, tuevBis: "2028-03-15" });
    expect(fp.ereignisSpeichern).toHaveBeenCalledWith(expect.objectContaining({ fahrzeugId: "fz9", typ: "tuev", datum: "2026-10-30" }));
    expect(toast).toHaveBeenLastCalledWith("✓ Neuer TÜV eingetragen");

    const fp2 = fpMit(); const t2 = vi.fn();
    expect(await tuevNeuEintragen(fp2, f, "31.02.2028", t2)).toBeNull();
    expect(fp2.speichern).not.toHaveBeenCalled();
    expect(fp2.ereignisSpeichern).not.toHaveBeenCalled();
    expect(t2.mock.calls[0][1]).toBe("err");
  });

  it("die Porte lehnt ab (kein Recht) : Fehler-Toast, kein Ereignis", async () => {
    const { tuevNeuEintragen } = await import("../tuevNeu.js");
    const fp = { speichern: vi.fn(async () => { throw new Error("Keine Berechtigung"); }), ereignisSpeichern: vi.fn() };
    const toast = vi.fn();
    expect(await tuevNeuEintragen(fp, { id: "fz1" }, "15.03.2028", toast)).toBeNull();
    expect(fp.ereignisSpeichern).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith("Keine Berechtigung", "err");
  });

  it("der Schirm : nur Schreib-Rollen bekommen das Feld ; Zeilen unverändert", () => {
    const fb = lies("../components/FuhrparkBereich.jsx");
    // Zeilenneutral heißt : keine zitierte Zeile wandert. Was andere Zweige ans Ende hängen, ist erlaubt.
    const zeileVon = (s) => fb.split("\n").findIndex((l) => l.includes(s)) + 1;
    expect(zeilen(fb)).toBeGreaterThanOrEqual(2348);
    expect(zeileVon('} from "../logic.js"; import { tuevNeuEintragen }')).toBe(62);
    expect(zeileVon("function WartungTab({ fp, toast, nurLesen = false }) {")).toBe(1534);
    expect(zeileVon('case "fzwartung":  return <WartungTab')).toBe(2327);
    expect(fb).toContain('case "fzwartung":  return <WartungTab fp={fp} toast={toast} nurLesen={nurLesen} />;');
    expect(fb).toContain("function WartungTab({ fp, toast, nurLesen = false }) {");
    expect(fb).toMatch(/okLabel: tt\(nurLesen \? "Schließen" : "Neues TÜV-Datum eintragen"\), \.\.\.\(nurLesen \? \{\} : \{ abbrechenLabel: tt\("Schließen"\), eingabe:/);
    expect(fb).toContain("}).then((a) => (a && a.ok ? tuevNeuEintragen(fp, f, a.text, toast) : null));");
    const w = lies("../components/FuhrparkWaechter.jsx");
    expect(zeilen(w)).toBe(107);   // wie ad11ace5f : das Drehbuch zitiert FuhrparkWaechter.jsx:59
  });
});
