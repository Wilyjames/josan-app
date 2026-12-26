// ============================================================
//  T3 · LA LIGNE « Für morgen liegen 3 Ersatzpläne bereit. » : ce qu'elle dit, ce qu'elle garde sur l'appareil (sans nom), et qu'éteinte elle ne fait rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../fuhrpark/logic.js";
import { sitzplaetze } from "../../fahrgemeinschaft/logic.js";
import { voll, KARTE, DI, MI, materialWerkzeuge } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { namenAus, fahrzeugeAus } from "../../einsatzsteuerung/besterPlan/sicht.js";
import { probeRechnen } from "../probe.js";
import { probeSicht, haeuserAus } from "../sicht.js";
import { merkAus, merkLesen, merkSchreiben, umWort, kurz } from "../merken.js";
import { nachtProbeAn, nachtProbeSetzen, NACHT_PROBE_SCHALTER } from "../schalter.js";
import ErsatzplaeneZeile, { ErsatzplaeneBild } from "../ErsatzplaeneZeile.jsx";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
afterEach(() => nachtProbeSetzen(null));
const stand = voll(), probe = () => probeRechnen({ stand, heute: DI }, { tag: MI });
const sicht = () => probeSicht(probe(), { name: namenAus(stand), fahrzeug: fahrzeugeAus(stand), haus: haeuserAus(stand) });
const lager = () => { const m = new Map(); return { localStorage: { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }, m }; };

describe("der Schalter", () => {
  it("heißt zwilling:nacht_probe_1224 und ist ohne Karte aus", () => {
    expect(NACHT_PROBE_SCHALTER).toBe("zwilling:nacht_probe_1224");
    expect(nachtProbeAn()).toBe(false);
    _readFromFuerBank({ ...KARTE, [NACHT_PROBE_SCHALTER]: "an" }); expect(nachtProbeAn()).toBe(true); _readFromFuerBank(KARTE);
  });
  it("aus: nichts im Bild; an, aber ohne Recht auf den Wochenplan: nichts", () => {
    expect(renderToStaticMarkup(<ErsatzplaeneZeile darf />)).toBe("");
    nachtProbeSetzen(true);
    expect(renderToStaticMarkup(<ErsatzplaeneZeile darf={false} />)).toBe("");
  });
});

describe("was die Zeile sagt", () => {
  it("eine Zeile je Ausfall, der Stunden öffnet: wer, wie viel, welcher Weg, welcher Stand", () => {
    const s = sicht();
    expect(s.satz).toBe("Für morgen liegen 3 Ersatzpläne bereit. Für 1 Ausfall steht der Weg fest, er ist von Hand zu gehen.");
    expect(s.zeilen.map((z) => [z.wer, z.offen, z.wort])).toEqual([
      ["Unterkunft Haus Süd", "15 Std. offen", "Von Hand zu regeln"],
      ["Person p3", "15 Std. offen", "Ersatzplan bereit"],
      ["Person p4", "15 Std. offen", "Ersatzplan bereit"],
      ["Fahrzeug XX-1", "15 Std. offen", "Ersatzplan bereit"],
    ]);
    expect(s.zeilen[1].weg).toBe("1 Person könnte einspringen, 1 Fahrzeug würde wechseln, 1 Bett nötig, Bestätigung offen");
    expect(s.fuss).toBe("Durchgespielt: 2 Personen, 1 Fahrzeug, 1 Unterkunft. Nicht gelesen: Fahrzeiten.");   // le banc ne donne pas de trajets : dit, jamais 0
  });
  it("ohne gelesenen Namen: das neutrale Wort, nie die Nummer", () => {
    const s = probeSicht(probe());
    expect(s.zeilen.map((z) => z.wer)).toEqual(["Unterkunft ohne Namen", "Eine Person", "Eine Person", "Fahrzeug ohne Kennzeichen"]);
  });
  it("nicht gelesen: keine Zeile", () => { expect(probeSicht({ gelesen: false })).toBe(null); expect(probeSicht(null)).toBe(null); });
  it("das Bild: zu eine Zeile mit „Ansehen“, offen die Liste", () => {
    const zu = renderToStaticMarkup(<ErsatzplaeneBild sicht={sicht()} um={Date.UTC(2026, 11, 22, 5, 12)} jetzt={Date.UTC(2026, 11, 22, 7, 0)} onAuf={() => {}} />);
    expect(zu).toContain("Für morgen liegen 3 Ersatzpläne bereit."); expect(zu).toContain("Gerechnet heute um 06:12 Uhr."); expect(zu).toContain(">Ersatzpläne ansehen<");
    expect(zu).not.toContain("<ul");
    const auf = renderToStaticMarkup(<ErsatzplaeneBild sicht={sicht()} auf onAuf={() => {}} />);
    expect(auf).toContain("Fällt aus: Person p3"); expect(auf).toContain("Schließen"); expect((auf.match(/<li /g) || []).length).toBe(4);
    expect(renderToStaticMarkup(<ErsatzplaeneBild sicht={null} />)).toBe("");
  });
  it("das Bild aus der Erinnerung des Geräts: der Satz von gestern, und dass neu gerechnet wird", () => {
    const merk = merkAus(probe(), Date.UTC(2026, 11, 21, 21, 40));
    const html = renderToStaticMarkup(<ErsatzplaeneBild sicht={null} merk={merk} jetzt={Date.UTC(2026, 11, 22, 5, 0)} />);
    expect(html).toContain("Für morgen liegen 3 Ersatzpläne bereit."); expect(html).toContain("Gerechnet gestern um 22:40 Uhr. Wird gerade neu gerechnet.");
    expect(html).not.toContain("ansehen<");
  });
});

describe("was das Gerät behält", () => {
  it("kein Name, keine Nummer, kein Schritt: nur Zählung, Satz, Stand und ein kurzer Abdruck", () => {
    const merk = merkAus(probe(), 1);
    const text = JSON.stringify(merk);
    expect(text).not.toMatch(/Person p\d|"p[34]"|XX-1|Haus Süd|aktionen|werte/);
    expect(merk.plaene).toHaveLength(4);
    expect(merk.plaene[1]).toEqual({ art: "person", id: kurz("p3"), zustand: "bereit", plan: kurz(probe().plaene[1].abdruck) });
    expect(merkAus({ gelesen: false }, 1)).toBe(null);
  });
  it("je Konto ein Fach, und nur für den Tag, für den gerechnet wurde", () => {
    const w = lager(), merk = merkAus(probe(), 5);
    expect(merkSchreiben("einsatzleiter|a", merk, w)).toBe(true);
    expect(merkLesen("einsatzleiter|a", MI, w)).toEqual(merk);
    expect(merkLesen("einsatzleiter|b", MI, w)).toBe(null);
    expect(merkLesen("einsatzleiter|a", DI, w)).toBe(null);
    expect(merkLesen("x", MI, {})).toBe(null); expect(merkSchreiben("x", merk, {})).toBe(false);
  });
  it("die Uhrzeit in Worten", () => {
    const j = Date.UTC(2026, 11, 22, 7, 0);
    expect(umWort(Date.UTC(2026, 11, 22, 5, 12), j)).toBe("heute um 06:12 Uhr");
    expect(umWort(Date.UTC(2026, 11, 21, 21, 40), j)).toBe("gestern um 22:40 Uhr");
    expect(umWort(Date.UTC(2026, 11, 19, 8, 0), j)).toBe("am 19.12. um 09:00 Uhr");
  });
});

describe("le calcul réessaie quand l'état du plan arrive", () => {
  const hoerer = new Set(), abonnieren = (f) => { hoerer.add(f); return () => hoerer.delete(f); }, wecken = async () => { for (const f of [...hoerer]) f(); await new Promise((ok) => setTimeout(ok, 0)); };
  it("réussi du premier coup : on n'écoute pas", async () => {
    const { mitWiederholung } = await import("../wiederholen.js"); hoerer.clear();
    const w = await mitWiederholung(async () => true, { abonnieren }); expect(w.erster).toBe(true); expect(hoerer.size).toBe(0);
  });
  it("rien au premier passage : réessaie à l'annonce, seulement quand l'état est là, puis n'écoute plus", async () => {
    const { mitWiederholung } = await import("../wiederholen.js"); hoerer.clear();
    let da = false, bereit = false; const rufe = [];
    const w = await mitWiederholung(async () => { rufe.push(da); return da; }, { abonnieren, bereit: () => bereit });
    expect(w.erster).toBe(false); expect(hoerer.size).toBe(1);
    await wecken(); expect(rufe).toEqual([false]);                    // annonce sans l'état du plan : pas de calcul
    bereit = true; await wecken(); expect(rufe).toEqual([false, false]); expect(hoerer.size).toBe(1);   // l'état est là, le calcul ne rend encore rien : on écoute toujours
    da = true; await wecken(); expect(rufe).toEqual([false, false, true]); expect(hoerer.size).toBe(0);
    await wecken(); expect(rufe.length).toBe(3);
  });
  it("jamais deux à la fois ; l'écran fermé : plus rien ; l'arrêt retire l'écoute", async () => {
    const { mitWiederholung } = await import("../wiederholen.js"); hoerer.clear();
    let offen = null, n = 0, lebt = true;
    const w = await mitWiederholung(() => { n += 1; return n === 1 ? Promise.resolve(false) : new Promise((ok) => { offen = ok; }); }, { abonnieren, lebt: () => lebt });
    for (const f of [...hoerer]) { f(); f(); f(); } await new Promise((ok) => setTimeout(ok, 0)); expect(n).toBe(2);
    offen(false); await new Promise((ok) => setTimeout(ok, 0)); lebt = false; await wecken(); expect(n).toBe(2);
    w.halt(); expect(hoerer.size).toBe(0);
  });
});
