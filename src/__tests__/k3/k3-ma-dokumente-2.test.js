// ============================================================
//  30.10.2026 · K3-W1F-2 — Audit 2026-10-30, Bereich 04, zweites RENDU :
//  04-10, 04-12, 04-13, 04-15, 04-16 (Logik und Schirmverhalten), 04-7 Rest.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const welt = { konto: "konto-a", rpc: 0, gelesen: [] };
vi.mock("../../lib/storage.js", async (orig) => ({
  ...(await orig()),
  istTeamModus: () => true,
  kontoAktuell: () => welt.konto,
  sGet: async (k, fb) => { welt.gelesen.push(k); return fb; },
}));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async () => { welt.rpc++; return { data: [{ id: "l1", monat: "2026-09", datei_id: "f1" }], error: null }; } },
}));

const { meineLohnabrechnungen, lohnabrechnungenVergessen, LOHN_MERKEN_MS } = await import("../../modules/lohn/meineAbrechnungen.js");
const { entprellt } = await import("../../lib/entprellen.js");
const { setRechteProfil } = await import("../../lib/rechte.js");
const { setRechteZeilen } = await import("../../lib/rechteSpeicher.js");
const { verwaltungRepository, PERSONALAKTE_KEY } = await import("../../modules/verwaltung/repository.js");
const { abschnittFinden } = await import("../../ma/MaProfilDokumente.jsx");

const lies = (p) => readFileSync(fileURLToPath(new URL("../../" + p, import.meta.url)), "utf8");
const APP = lies("legacy/App.jsx");
const profil = () => { const i = APP.indexOf("function MaProfil("); return APP.slice(i, APP.indexOf("\nfunction ", i + 10)); };

beforeEach(() => { welt.konto = "konto-a"; welt.rpc = 0; welt.gelesen = []; lohnabrechnungenVergessen(); });

describe("04-10 — Foto: Verarbeitung und Speichern getrennt", () => {
  it("ein Speicherfehler sagt nicht „nicht verarbeitet“", () => {
    const up = profil().slice(profil().indexOf("const upFoto=async(e)=>"), profil().indexOf("const down=async(l)=>"));
    expect(up).toMatch(/let d;try\{d=await compressImage\(f,256,0\.85\);\}catch\{[^}]*Foto konnte nicht verarbeitet werden/);
    expect(up).toMatch(/catch\(err\)\{toast\(tt\(schreibFehlerText\(err\)\),"err"\);\}/);
  });
});

describe("04-12 — Lohnabrechnungen und Unterweisungen 5 min im Speicher, je Konto", () => {
  it("zweiter Besuch: keine zweite Anfrage", async () => {
    await meineLohnabrechnungen({ jetzt: 1000 });
    const r = await meineLohnabrechnungen({ jetzt: 2000 });
    expect(r[0].fileId).toBe("f1");
    expect(welt.rpc).toBe(1);
  });
  it("nach 5 min oder mit einem anderen Konto: neu", async () => {
    await meineLohnabrechnungen({ jetzt: 1000 });
    await meineLohnabrechnungen({ jetzt: 1000 + LOHN_MERKEN_MS + 1 });
    welt.konto = "konto-b";
    await meineLohnabrechnungen({ jetzt: 1000 + LOHN_MERKEN_MS + 2 });
    expect(welt.rpc).toBe(3);
  });
  it("das Profil nimmt die gemerkte Unterweisungs-Lesung", () => {
    expect(APP).toMatch(/import \{ eigeneUnterweisungenGemerkt as eigeneUnterweisungen \}/);
    expect(lies("lib/eigene-unterweisungen.js")).toMatch(/if \(k && wert && wert\.ok\) unterweisungMerker\.set/);
  });
});

describe("04-13 — der MA-Boot fragt die Personalakte nicht mehr", () => {
  it("Profil ohne personal.select / personal.akte_lesen: nur state:verwaltung", async () => {
    setRechteZeilen([{ rolle: "verwaltung", permission: "personal.select" }]);
    setRechteProfil("mitarbeiter");
    welt.gelesen = [];
    await verwaltungRepository.uebersicht();
    expect(welt.gelesen).toContain("state:verwaltung");
    expect(welt.gelesen).not.toContain(PERSONALAKTE_KEY);
  });
  it("Profil unbekannt: die Lesung von gestern (beide)", async () => {
    setRechteProfil(null);
    welt.gelesen = [];
    await verwaltungRepository.uebersicht();
    expect(welt.gelesen).toContain(PERSONALAKTE_KEY);
  });
});

describe("04-15 — Verfügbarkeit: ein Schreiben, wenn die Finger ruhen; Sprungmarken", () => {
  it("drei Tipps → eine Schreibung, die letzte", () => {
    vi.useFakeTimers();
    try {
      const e = entprellt(1000); const geschrieben = [];
      e.plane(() => geschrieben.push(1)); e.plane(() => geschrieben.push(2)); e.plane(() => geschrieben.push(3));
      vi.advanceTimersByTime(999); expect(geschrieben).toEqual([]);
      vi.advanceTimersByTime(1); expect(geschrieben).toEqual([3]);
      e.plane(() => geschrieben.push(4)); e.spuelen(); expect(geschrieben).toEqual([3, 4]);
    } finally { vi.useRealTimers(); }
  });
  it("setVerf schreibt über verfSchreiber, das Profil hat Sprungmarken", () => {
    expect(APP).toMatch(/const setVerf=\(v\)=>\{setVerfS\(v\);verfSchreiber\.plane\(\(\)=>spiegelSchreiben\("state:verf",v\)\);\};/);
    expect(profil()).toMatch(/return\(<div><ProfilSprungmarken\/>/);
  });
  it("abschnittFinden findet die Sektion über ihren Titel", () => {
    const sek = (t) => ({ titel: t, querySelector: () => ({ textContent: t }) });
    const wurzel = { querySelectorAll: (sel) => (sel === ".sec" ? [sek("MEINE DATEN"), sek("MEINE DOKUMENTE")] : []) };
    expect(abschnittFinden(wurzel, "MEINE DOKUMENTE", (t) => t).titel).toBe("MEINE DOKUMENTE");
    expect(abschnittFinden(wurzel, "ANZEIGE", (t) => t)).toBeNull();
  });
});

describe("04-16 — schlanke Schale: der Tipp zeigt, dass sich etwas öffnet", () => {
  it("kein sofortiger Wechsel in die leere App, Status sichtbar", () => {
    const s = lies("ma/MaSchlank.jsx");
    const w = s.slice(s.indexOf("const waehlen = (id) =>"), s.indexOf("const jetzt ="));
    expect(w).not.toMatch(/setVoll\(true\)/);
    expect(w).toMatch(/setGewaehlt\(id\)/);
    expect(s).toMatch(/data-testid="ma-schlank-oeffnet"/);
  });
});

describe("04-7 Rest — ohne Akte: Push und Anzeige bleiben", () => {
  it("MaOhneAkte bekommt push und ui", () => {
    expect(profil()).toMatch(/if\(!me\)return<MaOhneAkte [^\n]*push=\{<PushOptIn toast=\{toast\}\/>\} ui=\{uiRoh\} setUi=\{setUi\}/);
  });
});
