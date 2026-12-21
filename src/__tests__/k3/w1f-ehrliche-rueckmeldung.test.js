// ============================================================
//  30.10.2026 · K3-W1F-2 — W1-f « Ehrliche Rückmeldung ».
//  Audit 2026-10-30 : 03-H2, 03-K5, 04-2, 04-3, 05-K2, 14-M5.
//
//  Le toast et la cloche viennent APRÈS le verdict du magasin. Un refus ne
//  dit jamais « gespeichert » ; une saisie seulement déposée dans la file
//  hors ligne ne dit ni « gespeichert » ni « bestätigt ».
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { quelle } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const file = { liste: [] };
vi.mock("../../lib/storage.js", async (orig) => ({
  ...(await orig()),
  ausstehendeSchreibungen: () => file.liste.map((key) => ({ key, grund: "netz" })),
}));

const { rueckmeldung, wartetInSchlange, erfolgsText, WARTET_TEXT } = await import("../../lib/ehrlicheRueckmeldung.js");
const { letzteSchreibfolge } = await import("../../lib/letzteSchreibfolge.js");
const { planAnAlleSenden } = await import("../../modules/einsatzsteuerung/planSenden.js");

const lies = (p) => readFileSync(fileURLToPath(new URL("../../" + p, import.meta.url)), "utf8");
const APP = quelle();
const zwischen = (src, a, b) => { const i = src.indexOf(a); expect(i, a).toBeGreaterThan(-1); const j = src.indexOf(b, i + a.length); return src.slice(i, j < 0 ? undefined : j); };

beforeEach(() => { file.liste = []; });

describe("Hilfe — das Ergebnis vor dem Toast", () => {
  it("ein ausdrückliches false ist eine Absage, undefined gilt als geschrieben", async () => {
    expect(await rueckmeldung(Promise.resolve(false), "state:ist")).toEqual({ ok: false, wartet: false });
    expect(await rueckmeldung(Promise.resolve(undefined), "state:ist")).toEqual({ ok: true, wartet: false });
    expect(await rueckmeldung(Promise.resolve(true), "state:ist")).toEqual({ ok: true, wartet: false });
  });
  it("eine Ablehnung (throw) wird nicht verschluckt", async () => {
    await expect(rueckmeldung(Promise.reject(new Error("nein")), "state:ist")).rejects.toThrow("nein");
  });
  it("liegt der Schlüssel nur in der Warteschlange, sagt der Text das (03-K5)", async () => {
    file.liste = ["state:ist"];
    expect(wartetInSchlange("state:ist")).toBe(true);
    expect(wartetInSchlange(["state:conf2"])).toBe(false);
    const r = await rueckmeldung(Promise.resolve(true), "state:ist");
    expect(r).toEqual({ ok: true, wartet: true });
    expect(erfolgsText("Ist-Zeit gespeichert", r)).toBe(WARTET_TEXT);
    expect(WARTET_TEXT).not.toMatch(/gespeichert|bestätigt/i);
  });
});

describe("04-2 — die Stammdaten-Folge gibt ihr Ergebnis zurück", () => {
  it("Absage → false, Fehler → false, Erfolg → true", async () => {
    expect(await letzteSchreibfolge({ schreiben: async () => false }).plane({})).toBe(false);
    expect(await letzteSchreibfolge({ schreiben: async () => { throw new Error("x"); } }).plane({})).toBe(false);
    expect(await letzteSchreibfolge({ schreiben: async () => true }).plane({})).toBe(true);
  });
  it("Profilfelder: Toast erst nach der Zusage von updMe", () => {
    const upd = zwischen(APP, "const updMe=(extra)=>", "const cycVerf=");
    expect(upd).toMatch(/return setStammdaten\(/);
    for (const t of ["Startpunkt aktualisiert", "Telefon aktualisiert", "Geburtstag gespeichert", "Notfallkontakt gespeichert"]) {
      const i = APP.indexOf(t, APP.indexOf("const updMe=(extra)=>"));
      const zeile = APP.slice(APP.lastIndexOf("\n", i), APP.indexOf("\n", i));
      expect(zeile, t).toMatch(/rueckmeldung\(updMe\(/);
      expect(zeile.indexOf("rueckmeldung(updMe("), t).toBeLessThan(zeile.indexOf(t));
    }
  });
});

describe("04-3 — Nachweis: Toast erst nach state:qualis", () => {
  it("setQualis gibt die Zusage zurück, addQuali wartet sie ab", () => {
    expect(zwischen(APP, "const setQualis=(v)=>", "const setRechnreg=")).toMatch(/return z;/);
    const add = zwischen(APP, "const addQuali=async()=>", "// ====");
    expect(add).toMatch(/await rueckmeldung\(setQualis\(/);
    expect(add).toMatch(/if\(!r\.ok\)\{[^}]*dateiEntfernen/);
    expect(add.indexOf("await rueckmeldung(setQualis(")).toBeLessThan(add.indexOf("Nachweis gespeichert"));
  });
});

describe("03-H2 / 03-K5 — Ist-Meldung und Bestätigung", () => {
  it("saveIst wartet setIst ab; Verlauf, Glocke und Toast erst danach", () => {
    const s = zwischen(APP, "const saveIst=async(", "const all=useMemo(");
    const w = s.indexOf("await rueckmeldung(setIst(");
    expect(w).toBeGreaterThan(-1);
    expect(s).toMatch(/if\(r&&!r\.ok\)return false;/);   // AUDIT2-1113 PATCH-A2-ma-19 (OUI M1 08:29Z) : la porte refuse → saveIst le dit (false), rien d'autre ne part
    // 08.12.2026 (audit Lohn, b5aedc6454) : un mois CLOS prend une autre voie, AVANT l'écriture — la Korrektur
    // part à la Lohnabteilung (cloche + Verlauf `ist_korrektur_nach_abschluss`), l'Ist n'est PAS écrite, et la
    // voie se ferme par `return;`. L'ordre « setIst d'abord » se mesure donc sur la voie qui écrit, après elle.
    const zu = s.indexOf("if(zu){"), weiter = s.indexOf("// S04 — la porte pure décide");
    expect(zu).toBeGreaterThan(-1);
    expect(weiter).toBeGreaterThan(zu);
    const zuZweig = s.slice(zu, weiter);
    expect(zuZweig, "la voie du mois clos n'écrit pas l'Ist").not.toMatch(/setIst\(/);
    expect(zuZweig.trimEnd()).toMatch(/return;\s*\}$/);
    const schreibt = s.slice(weiter);
    expect(w).toBeGreaterThan(weiter);
    expect(w).toBeLessThan(weiter + schreibt.indexOf("logEreignis("));
    expect(w).toBeLessThan(weiter + schreibt.indexOf("ist_abweichung"));
    expect(s).toMatch(/toast\(st==="ok"\?\(r&&r\.wartet\?tt\(WARTET_TEXT\)/);   // le mot lit toujours le verdict `st` (garde l16-a2)
    expect(s.match(/r&&r\.wartet\?tt\(WARTET_TEXT\)/g)).toHaveLength(2);
  });
  it("Bestätigen sagt offline nicht „bestätigt“", () => {
    const a = zwischen(APP, "const antworte=async(", "const[open,setOpen]");
    expect(a).toMatch(/wartetInSchlange\(CONF2_KEY\)/);
    expect(a.match(/wartetInSchlange\(CONF2_KEY\)/g).length).toBe(2);
  });
});

describe("05-K2 — Plan senden: Toast nach dem Schreiben von state:msgs", () => {
  const WEEK = { tag: "02.11-08.11.26", monday: "2026-11-02", blocks: [] };
  const EINS = [{ name: "Anna Muster", maId: "ma-anna", block: 0, tag: 0, baustelle: "B1", weekTag: WEEK.tag }];
  const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] };
  const basis = (o) => ({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS,
    setWaState: () => {}, bestaetigen: async () => true, meldeAlle: async (l) => l, ...o });

  it("setMsgs gibt die Zusage zurück", () => {
    expect(zwischen(APP, "const setMsgs=(v)=>", "\n")).toMatch(/return spiegelSchreiben\("state:msgs"/);
  });
  it("Absage: kein Erfolgs-Toast, kein waState, keine Glocke", async () => {
    const toasts = []; let ws = 0; let glocke = 0;
    const r = await planAnAlleSenden(basis({ setMsgs: async () => false, setWaState: () => { ws++; },
      toast: (t, k) => toasts.push([t, k]), meldeAlle: async (l) => { glocke++; return l; } }));
    expect(r).toBe(false);
    expect(toasts.filter(([t]) => /gesendet/.test(t))).toHaveLength(0);
    expect(ws).toBe(0);
    expect(glocke).toBe(0);
  });
  it("Erfolg: Toast erst nach dem Schreiben", async () => {
    const reihe = [];
    await planAnAlleSenden(basis({ setMsgs: async () => { await null; reihe.push("msgs"); return true; },
      toast: () => reihe.push("toast") }));
    expect(reihe).toEqual(["msgs", "toast"]);
  });
  it("offline: „wird übertragen“, nicht „gesendet“", async () => {
    file.liste = ["state:msgs"]; const toasts = [];
    await planAnAlleSenden(basis({ setMsgs: async () => true, toast: (t) => toasts.push(t) }));
    expect(toasts[0]).toContain(WARTET_TEXT);
    expect(toasts[0]).not.toMatch(/gesendet \(In-App/);
  });
});

describe("14-M5 — Kontrollbogen: eine Meldung, keine falsche", () => {
  it("„vorbereitet“ nur bei art=angelegt (oder ohne Angabe)", () => {
    const k = lies("modules/projekte/components/KontrolleVorbereiten.jsx");
    const i = k.indexOf("Kontrollbogen vorbereitet");
    const zeile = k.slice(k.lastIndexOf("\n", i), k.indexOf("\n", i));
    expect(zeile).toMatch(/r\.art==="angelegt"|r\.art === "angelegt"/);
  });
});
