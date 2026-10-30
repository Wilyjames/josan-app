// ============================================================
//  30.10.2026 · K1-FEHLERTEXTE · Audit 37-2, 37-5, 37-6 — die Lücken aus der
//  Übergabe von K4 (fix/luecken-fehlertexte) :
//   ① `sGetPraefix` meldet eine gefallene Familien-Lesung wie `sGet`
//     (Schlüssel `praefix*`), wirft weiter, und eine gelungene löscht sie ;
//     « Erneut laden » liest die Familie über `sGetPraefix` neu.
//   ② `sGetViele` : eine gelungene Bündel-Lesung löscht den Lesefehler auch.
//   ③ Angezeigte Fehlerzustände (`setFehler(e.message)` …) gehen über
//     `fehlerKlartext` ; Stammdaten hängen keinen Rohtext mehr an (37-6) ;
//     die Fehlergrenze zeigt einen deutschen Satz, der Rohtext nur in die
//     Konsole (37-5).
//   ④ Die wichtigsten Listen (MA-App, Lohn, Material, Kraftstoff, LN) zeigen
//     bei einem Lesefehler « Konnte nicht geladen werden » + « Erneut laden ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet, sGetPraefix, sGetViele } from "../../lib/storage.js";
import { leseFehlerFuer, leseFehlerListe, leseFehlerErneut, _leseFehlerVergessen, PLAN_QUELLE } from "../../lib/leseFehler.js";
import { quelleFehltListe } from "../../lib/kvEigen.js";
import { LeerOderFehler } from "../../components/LeseFehler.jsx";

vi.spyOn(console, "warn").mockImplementation(() => {});
const PRAEFIX = "state:eventlog_tag_";
let echt;
let antwort;
let praefixAntwort;
let praefixAufrufe;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  try { localStorage.clear(); } catch { /* */ }
  _leseFehlerVergessen();
  setDemo(false);
  globalThis.window = globalThis.window || {};
  echt = globalThis.window.storage;
  antwort = null; praefixAntwort = null; praefixAufrufe = 0;
  globalThis.window.storage = {
    get: async (key) => { if (antwort instanceof Error) throw antwort; return antwort ? { key, value: JSON.stringify(antwort), version: 1 } : null; },
    set: async () => ({ ok: true }),
    getPraefix: async (p) => {
      praefixAufrufe++;
      if (praefixAntwort instanceof Error) throw praefixAntwort;
      return { zeilen: [{ key: p + "2026-10-30", value: JSON.stringify([{ id: 1 }]) }], abgeschnitten: false };
    },
  };
});
afterEach(() => { globalThis.window.storage = echt; setDemo(true); _leseFehlerVergessen(); });

describe("K1 ① sGetPraefix meldet den Ausfall wie sGet", () => {
  it("Netzfehler : wirft weiter, der Fehler ist als Familie abfragbar, Erfolg löscht ihn", async () => {
    praefixAntwort = new TypeError("Failed to fetch");
    await expect(sGetPraefix(PRAEFIX)).rejects.toThrow("Failed to fetch");
    const f = leseFehlerFuer(PRAEFIX + "*");
    expect(f && f.key).toBe(PRAEFIX + "*");
    expect(f.roh).toBe("Failed to fetch");
    praefixAntwort = null;
    const r = await sGetPraefix(PRAEFIX);
    expect(r.zeilen.length).toBe(1);
    expect(leseFehlerFuer(PRAEFIX + "*")).toBe(null);
  });
  it("tote Sitzung (401) bleibt bei der Sitzungswache, kein Lesefehler", async () => {
    praefixAntwort = Object.assign(new Error("JWT expired"), { status: 401 });
    await expect(sGetPraefix(PRAEFIX)).rejects.toThrow();
    expect(leseFehlerListe()).toEqual([]);
  });
  it("eine Familie geht nicht ins Band « Quelle fehlt » (kein lesbarer Name)", async () => {
    praefixAntwort = new TypeError("Failed to fetch");
    await expect(sGetPraefix(PRAEFIX)).rejects.toThrow();
    expect(quelleFehltListe().some((k) => k.startsWith(PRAEFIX))).toBe(false);
  });
  it("« Erneut laden » liest die Familie über sGetPraefix neu (nicht über sGet eines Phantomschlüssels)", async () => {
    praefixAntwort = new TypeError("Failed to fetch");
    await expect(sGetPraefix(PRAEFIX)).rejects.toThrow();
    expect(await leseFehlerErneut([PRAEFIX + "*"])).toBe(true);
    const vorher = praefixAufrufe;
    praefixAntwort = null;
    expect(await leseFehlerErneut([PRAEFIX + "*"])).toBe(false);
    expect(praefixAufrufe).toBe(vorher + 1);
  });
});

describe("K1 ② sGetViele löscht den Lesefehler nach einer gelungenen Bündel-Lesung", () => {
  it("erst gefallen (sGet), dann gebündelt gelesen → kein Fehler mehr", async () => {
    antwort = new TypeError("Failed to fetch");
    await sGet("state:lohn", []);
    expect(leseFehlerFuer("state:lohn")).not.toBe(null);
    globalThis.window.storage.getViele = async (keys) => Object.fromEntries(keys.map((k) => [k, { key: k, value: "[]", version: 2 }]));
    await sGetViele(["state:lohn"], []);
    expect(leseFehlerFuer("state:lohn")).toBe(null);
  });
});

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const SRC = new URL("../../", import.meta.url).pathname;
function dateien(dir, aus = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (n === "__tests__" || n === "node_modules") continue;
    if (statSync(p).isDirectory()) dateien(p, aus);
    else if (/\.(js|jsx)$/.test(n)) aus.push(p);
  }
  return aus;
}

describe("K1 ③ angezeigte Fehlertexte auf Deutsch", () => {
  it("kein Fehlerzustand bekommt mehr den rohen e.message (außer Diagnose und dem title-Feld des MA-Chats)", () => {
    const AUSNAHMEN = /modules[\\/](diagnose[\\/]components[\\/]DiagnoseView|chat[\\/]components[\\/]MaChatSchichten)\.jsx$/;
    const roh = /\bset[A-Z][A-Za-z0-9_]*\([^;]{0,80}\b(e|err|error|ex|er|fehler|x)\??\.message/;
    const treffer = [];
    for (const f of dateien(SRC)) {
      if (AUSNAHMEN.test(f)) continue;
      readFileSync(f, "utf8").split("\n").forEach((z, i) => {
        if (roh.test(z) && !z.includes("fehlerKlartext(")) treffer.push(`${f.slice(SRC.length)}:${i + 1}`);
      });
    }
    expect(treffer).toEqual([]);
  });
  it("37-6 : Stammdaten hängen an den Rechte-Satz keinen Rohtext mehr an", () => {
    const app = lies("../../legacy/App.jsx");
    expect(app).not.toMatch(/bitte neu laden\."\)\} — \$\{tt\(schreibFehlerText\(e\)\)\}/);
    expect(app).toMatch(/toast\(istRechtRefus\(e\)\?tt\("Keine Berechtigung für diese Änderung — die Eingabe wurde nicht gespeichert\. Rechte können geändert worden sein: bitte neu laden\."\):tt\(schreibFehlerText\(e\)\),"err"\)/);
  });
  it("37-5 : die Fehlergrenze zeigt keinen Rohtext, das Original geht in die Konsole", () => {
    const g = lies("../../components/FaulerBildschirm.jsx");
    expect(g).not.toMatch(/String\(\(fehler && fehler\.message\) \|\| fehler\)/);
    expect(g).toMatch(/tt\("Ein Fehler ist aufgetreten\. Bitte neu laden — bleibt der Fehler, bitte den Admin informieren\."\)/);
    expect(g).toMatch(/componentDidCatch\(fehler\) \{\n(?:\s*\/\/.*\n)*\s*try \{ console\.error\("\[Grenze\] Renderfehler:", fehler\); \}/);
  });
});

describe("K1 ④ die wichtigsten Listen sagen « nicht geladen » statt « leer »", () => {
  it("LeerOderFehler : `fehler` (q.isError) erzwingt die Fehlerform, `className` bleibt", () => {
    const html = renderToStaticMarkup(<LeerOderFehler fehler className="hint lohn-leer">Keine Vorschuss-Anträge.</LeerOderFehler>);
    expect(html).toMatch(/class="hint lohn-leer lese-fehler" role="alert"/);
    expect(html).toMatch(/<button[^>]*>Erneut laden<\/button>/);
    expect(html).not.toMatch(/Keine Vorschuss-Anträge/);
    expect(renderToStaticMarkup(<LeerOderFehler className="hint">Leer.</LeerOderFehler>)).toBe('<div class="hint">Leer.</div>');
  });
  it("PLAN_QUELLE trifft eine gefallene Woche und die Wochen-Übersicht", async () => {
    antwort = new TypeError("Failed to fetch");
    await sGet("plan:index", null);
    expect(leseFehlerFuer(PLAN_QUELLE)).not.toBe(null);
    _leseFehlerVergessen();
    await sGet("plan:week:2026-10-26", null);
    expect(leseFehlerFuer(PLAN_QUELLE)).not.toBe(null);
  });
  it("App.jsx : Empty kennt `fehler` ; MA-App, Lohn, Material, Kraftstoff und LN tragen ihre Quelle", () => {
    const app = lies("../../legacy/App.jsx");
    expect(app).toMatch(/function Empty\(\{children,quelle=null,onErneut=null,fehler=false\}\)/);
    expect((app.match(/<Empty quelle=\{\["plan:index","plan:week:\*"\]\}>/g) || []).length).toBe(15);
    for (const t of [
      '<Empty quelle="state:lohn">{tt("Noch keine Lohnabrechnungen hochgeladen.")}',
      '<Empty quelle="state:lohn">{tt("Noch keine Lohnabrechnungen abgelegt',
      '<Empty quelle="state:qualis">{tt("Noch keine Nachweise hinterlegt.")}',
      '<Empty quelle="state:ln">{tt("Noch keine LN erfasst.")}',
      '<Empty quelle="state:antraege">{tt("Keine Einträge.")}',
      '<Empty quelle={["plan:index","plan:week:*","state:fuelwk"]}>',
      '<Empty quelle="state:material" fehler={mat.fehler} onErneut={mat.erneut}>{tt("Kein Material erfasst.")}',
      '<Empty quelle="state:material" fehler={mat.fehler} onErneut={mat.erneut}>{tt("Noch kein Artikel im Lager-Inventar',
      '{ukQ.isError?<LeseFehlerHinweis fehler onErneut={()=>ukQ.refetch()}',
      ':fgQ.isError?<LeseFehlerHinweis fehler onErneut={()=>fgQ.refetch()}',
    ]) expect(app).toContain(t);
  });
  it("Module : Kraftstoff (MA + Leitstand + Doppelbelege), Lohn (Klärung, Vorschuss, Büro-Kalender, Monat), Material, LN", () => {
    const m = (p) => lies("../../modules/" + p);
    expect(m("material/hooks.js")).toMatch(/fehler: !!q\.isError,\n\s*erneut: \(\) => q\.refetch\(\)/);
    expect((m("kraftstoff/hooks.js").match(/fehler: !!q\.isError, erneut: \(\) => q\.refetch\(\)/g) || []).length).toBe(2);
    expect(m("kraftstoff/components/MeineAnfragen.jsx")).toMatch(/\(leseFehler\n\s*\? <LeseFehlerHinweis fehler onErneut=\{erneut\}/);
    expect(m("kraftstoff/components/LeitstandAnfragen.jsx")).toMatch(/\(lt\.fehler\n\s*\? <LeseFehlerHinweis fehler onErneut=\{lt\.erneut\}/);
    expect(m("kraftstoff/components/LeitstandDoppelbelege.jsx")).toMatch(/if \(q\.isError && !liste\.length\) return <LeseFehlerHinweis/);
    expect(m("lohn/components/KlaerungTab.jsx")).toMatch(/!faelle\.length && q\.isError &&\n\s*<LeseFehlerHinweis/);
    expect(m("lohn/components/KlaerungTab.jsx")).toMatch(/!faelle\.length && !q\.isError &&/);
    expect(m("lohn/components/LohnabzuegeTab.jsx")).toMatch(/\(vq\.isError\n\s*\? <LeseFehlerHinweis/);
    expect(m("lohn/components/BueroKalender.jsx")).toMatch(/<LeseFehlerHinweis quelle="state:antraege"/);
    expect((m("lohn/components/LohnBereich.jsx").match(/<LeerOderFehler quelle=\{PLAN_QUELLE\} className="hint lohn-leer">/g) || []).length).toBe(3);
    expect(m("ln/components/LnManagementView.jsx")).toMatch(/if \(!week\) return <LeerOderFehler quelle=\{\["plan:index", "plan:week:\*"\]\}>/);
  });
});
