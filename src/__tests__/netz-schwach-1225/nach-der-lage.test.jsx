// A5 · 26.12.2026 — erst die Lage, dann der Rest (src/lib/nachDerLage.js) : nichts Schweres holt seinen Code, bevor die Lage ihre Zahlen zeigt.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup as bild } from "react-dom/server";
import { nachDerLage, ladenNachDerLage, lageZeigt, lageSteht, NachDerLage, STEHT_MS, HOECHSTENS_MS, _lageVergessen, wilyKommt, wilyWartet, wilySteht, ladenNachWily, ersteSeiteSteht } from "../../lib/nachDerLage.js";
import { leitungKbit, LANGSAM_KBIT } from "../../lib/faulVorladen.js"; import { zahlenDa, _tempoVergessen } from "../../lib/appTempo1223.js";

beforeEach(() => { vi.useFakeTimers(); _lageVergessen(); _tempoVergessen(); });
afterEach(() => { _lageVergessen(); _tempoVergessen(); vi.useRealTimers(); });
const lauf = (ms = 1) => vi.advanceTimersByTimeAsync(ms);

describe("nachDerLage", () => {
  it("wartet auf die Zahlen, dann eins nach dem anderen", async () => {
    const los = []; let fertig;
    nachDerLage(() => { los.push("a"); return new Promise((r) => { fertig = r; }); }); nachDerLage(() => { los.push("b"); throw new Error("x"); }); nachDerLage(() => { los.push("c"); });
    await lauf(60000); expect(los).toEqual([]);
    zahlenDa(); await lauf(5); expect(los).toEqual(["a"]);
    fertig(); await lauf(5); expect(los).toEqual(["a", "b", "c"]);
    nachDerLage(() => { los.push("d"); }); await lauf(5); expect(los.at(-1)).toBe("d");
  });
  it("ohne Zahlen : STEHT_MS nach der Lage ; ohne Lage : HOECHSTENS_MS, nie ganz weg", async () => {
    const f = vi.fn(); nachDerLage(f); lageSteht(1000); await lauf(STEHT_MS - 10); expect(f).not.toHaveBeenCalled(); await lauf(20); expect(f).toHaveBeenCalledTimes(1);
    _lageVergessen(); const h = vi.fn(); nachDerLage(h); lageSteht(64000); await lauf(127000); expect(h).not.toHaveBeenCalled(); await lauf(1100); expect(h).toHaveBeenCalledTimes(1);   // schwache Leitung
    _lageVergessen(); const g = vi.fn(); nachDerLage(g); await lauf(HOECHSTENS_MS - 10); expect(g).not.toHaveBeenCalled(); await lauf(20); expect(g).toHaveBeenCalledTimes(1);
  });
  it("als Versprechen : das Modul nach der Lage, der Fehler kommt an", async () => {
    const f = vi.fn(async () => 7), a = ladenNachDerLage(f), b = ladenNachDerLage(async () => { throw new Error("weg"); }).catch((e) => e.message);
    await lauf(100); expect(f).not.toHaveBeenCalled(); lageZeigt(); await lauf(10); expect(await a).toBe(7); expect(await b).toBe("weg");
  });
  it("la ligne se mesure sur ce qui est déjà arrivé ; une pause ne compte pas ; réserve ou trop peu : inconnu", () => {
    const e = (startTime, responseEnd, n, transferSize = n) => ({ startTime, responseEnd, encodedBodySize: n, transferSize });
    expect(leitungKbit([e(0, 10000, 250000), e(0, 10000, 250000), e(60000, 70000, 500000)])).toBe(400); expect(leitungKbit([e(0, 1000, 900000, 0)])).toBe(null); expect(leitungKbit([e(0, 1000, 1000)])).toBe(null); expect(LANGSAM_KBIT).toBe(4000);
  });
  it("« Start » von Wily ist die erste Seite : was die Lage braucht, wartet auf ihn und kommt dann zuerst ; ohne ihn sofort", async () => {
    const los = []; const f = (n) => async () => { los.push(n); return n; };
    expect(wilyWartet()).toBe(false); expect(await ladenNachWily(f("lage"))).toBe("lage"); await wilySteht();   // die Lage selbst wartet nie auf sich
    wilyKommt(); expect(wilyWartet()).toBe(true); nachDerLage(f("spät")); const a = ladenNachWily(f("Fälle")); let steht = false; wilySteht().then(() => { steht = true; });
    await lauf(60000); expect([los, steht]).toEqual([["lage"], false]);
    lageZeigt(); await lauf(10); expect(await a).toBe("Fälle"); expect(los).toEqual(["lage", "Fälle", "spät"]); expect([steht, wilyWartet()]).toEqual([true, false]);
    expect(await ladenNachWily(f("danach"))).toBe("danach");
  });
  it("sein Tor meldet sich schon beim ersten Zeichnen (neu geladen steht die App, bevor die Schlüssel gelesen sind) ; mit einer mitgebrachten Frage nicht", async () => {
    const { WilyTor, WILY_PLATTFORM_SCHALTER } = await import("../../modules/wilyPlattform1224/index.js"), { schalterLeserSetzen } = await import("../../lib/schalterKarte.js"), Feld = () => <p>Feld</p>;
    schalterLeserSetzen(() => ({ [WILY_PLATTFORM_SCHALTER]: "an" }));
    try { bild(<WilyTor Feld={Feld} startText="Wer fehlt morgen?" />); expect(wilyWartet()).toBe(false); expect(bild(<WilyTor Feld={Feld} />)).toContain("wily-vorfeld"); expect(wilyWartet()).toBe(true); } finally { schalterLeserSetzen(null); }
  });
  it("wer schon vor der App fragt (die Stimme, 1,6 MB), wartet im Büro immer auf die erste Seite und stellt sich dann hinten an ; beim Mitarbeiter sofort", async () => {
    const los = []; ersteSeiteSteht(false).then(() => los.push("ma")); ersteSeiteSteht().then(() => los.push("stimme")); await lauf(30000); expect(los).toEqual(["ma"]);
    wilyKommt(); nachDerLage(async () => { los.push("schirme"); }); await lauf(100000); expect(los).toEqual(["ma"]); lageZeigt(); await lauf(20); expect(los).toEqual(["ma", "schirme", "stimme"]);
  });
  it("hinter « Start » von Wily hängen : was unter ihm steht, die Stimme, die Suche der Abläufe, die Stadt im Voraus, das Fenster « Wily »", () => {
    const lies = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
    expect(lies("modules/assistent/lernt1224/WilyLerntSchirm.jsx")).toContain('faul(() => wilySteht().then(() => import("./WilyTrainieren1225.jsx")))'); expect(lies("lib/maSchlank.js")).toContain('ersteSeiteSteht((letzteRolleLesen() || role) !== "mitarbeiter").then(() => import("./stimme/bereitHalten1225.js"))');
    expect(lies("lib/vernetzung/laufTakt1221.js")).toContain("await wilySteht();"); expect(lies("modules/planspielFassung/vorbereiten/anstoss.js")).toContain("if (wilyWartet()) nachDerLage(geh); else geh();"); expect(lies("modules/smart/components/JosanTiroir.jsx")).toContain("if (lageKommt()) nachDerLage(holen); else holen();");
    for (const p of ["modules/smart/lageQuelle.js", "modules/zwillingNeu/kern/useListe.js"]) expect(lies(p)).toContain("ladenNachWily(() => import(");
  });
  it("abbestellt : läuft nicht", async () => { const f = vi.fn(); nachDerLage(f)(); lageZeigt(); await lauf(10); expect(f).not.toHaveBeenCalled(); });
  it("ein Stück : leer bis zur Lage ; auf einem anderen Schirm sofort", () => {
    const st = (p) => bild(<NachDerLage {...p}><b>da</b></NachDerLage>);
    expect(st({})).toBe(""); expect(st({ an: false })).toBe("<b>da</b>"); lageZeigt(); expect(st({})).toBe("<b>da</b>");
  });
  it("die sechs Stücke hängen daran", () => {
    const lies = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
    expect(lies("legacy/App.jsx")).toMatch(/<NachDerLage zuerst an=\{view==="lage"\} laden=\{ScheineEnde\.vorladen\}><ScheineEnde /);
    expect(lies("lib/kraftstoffVorladen.js")).toContain("ladenNachDerLage(lade)");
    expect(lies("modules/planspiel1215/host/vues/PlanspielVues.jsx")).toContain("PlanspielAusnahmen = faul(() => ladenNachDerLage(innen)");
    expect(lies("modules/zwillingRegler/raccord7/ZwillingAccueil.jsx")).toContain("useNachDerLage(MeinZwillingFaul.vorladen");
    expect(lies("modules/zwillingRegler/q2/vorausNachholen1223.js")).toContain('ladenNachDerLage(() => import("../leitstand/tagesLauf1225.js"))');
    const vb = lies("modules/zwillingRegler/etape6/components/Vorausblick.jsx"); expect(vb).toContain('ladenNachDerLage(() => import("../../q2rest/prognoseIstLaden.js"))'); expect(vb).toContain('import { ladenNachDerLage }');
    expect(lies("modules/smart/components/Lage.jsx")).toContain("useLageSteht(!!(p.lage && p.lage.kompass && p.lage.kompass.gelesen)");
  });
});
