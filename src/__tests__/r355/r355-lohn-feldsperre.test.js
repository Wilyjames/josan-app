// ============================================================
//  R355 · 28.10.2026 — lohn AN BAUSTELLEN-FICHES : GESPERRT UND NIE STILL
//  VERWORFEN (Randbefund 700a7f7f1 ; Koordinator #25 6478065667).
//
//  Die Feldprojektion (trg_17) lässt lohn an einer Baustellen-Fiche nur den
//  Einsatzbereich schreiben ; `tel`, `name` … verwirft sie STILL — die Geste
//  meldete Erfolg. Dass lohn sie nicht schreiben darf, ist gewollt ; das
//  stille Verwerfen nicht. Jetzt :
//   ① im Formular sind die Felder gesperrt, mit Hinweis « nur Verwaltung/
//     Administrator » ;
//   ② wird doch etwas verworfen, liest die Tür den KV nach und meldet
//     (`aufFelderVerworfen`), welches Feld nicht übernommen wurde — das
//     Büro-Personal zeigt es als Toast. Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen, fichenRechtVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY, aufFelderVerworfen } from "../../lib/lohnsaetze.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

vi.mock("../../data/backendFlag.js", async (echt) => ({ ...(await echt()), backendFuer: () => "kv" }));
vi.mock("../../supabase.js", () => ({ supabase: { from: () => ({}), rpc: async () => ({ data: null, error: { code: "42501", message: "Keine Berechtigung" } }) } }));

const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const BERT = { id: "b1", name: "Bert Brandt", tel: "2" };
const OLGA = { id: "o1", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-10-01", tel: "5" };
// Der Server wie trg_17 für lohn : an einer Baustellen-Fiche bleibt alles außer dem Einsatzbereich, wie es war.
const projektionLohn = async (k, v) => {
  if (k !== STAMMDATEN_KEY) { MEM[k] = JSON.parse(JSON.stringify(v)); return true; }
  const alt = MEM[k] || { mitarbeiter: [] };
  const neu = JSON.parse(JSON.stringify(v));
  neu.mitarbeiter = neu.mitarbeiter.map((m) => { const a = (alt.mitarbeiter || []).find((x) => x.id === m.id); return a && a.einsatzbereich !== "buero" ? { ...a, einsatzbereich: m.einsatzbereich, einsatzbereichAb: m.einsatzbereichAb } : m; });
  MEM[k] = neu; return true;
};
let funde; let weg = null;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); fichenRechtVergessen(); funde = [];
  MEM[STAMMDATEN_KEY] = { mitarbeiter: [{ ...BERT }, { ...OLGA }] }; MEM[LOHNSAETZE_KEY] = { loehne: {}, funktionsZusaetze: {} };
  setVerlaufAkteur({ name: "Muster", drole: "lohn" });
  weg = aufFelderVerworfen((f) => funde.push(f));
});
afterEach(() => { if (weg) weg(); setVerlaufAkteur(null); for (const k of Object.keys(MEM)) delete MEM[k]; lohnsaetzeVergessen(); });

describe("② nie still verworfen : die Tür meldet, welches Feld nicht übernommen wurde", () => {
  it("lohn ändert tel einer Baustellen-Fiche → der Server verwirft es → Meldung { ref b1, felder [tel] }", async () => {
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben({ ...sd0, mitarbeiter: sd0.mitarbeiter.map((m) => (m.id === "b1" ? { ...m, tel: "999" } : m)) }, { schreiben: projektionLohn, drole: "lohn" });
    expect(MEM[STAMMDATEN_KEY].mitarbeiter.find((m) => m.id === "b1").tel).toBe("2");
    expect(funde).toEqual([[{ ref: "b1", name: "Bert Brandt", felder: ["tel"] }]]);
  });
  it("Wechsel + tel in einer Schreibung : nur tel wird gemeldet, der Einsatzbereich ist übernommen", async () => {
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben({ ...sd0, mitarbeiter: sd0.mitarbeiter.map((m) => (m.id === "b1" ? { ...m, tel: "999", einsatzbereich: "buero" } : m)) }, { schreiben: projektionLohn, drole: "lohn" });
    expect(funde).toEqual([[{ ref: "b1", name: "Bert Brandt", felder: ["tel"] }]]);
  });
  it("eine Büro-Fiche (übernommen) : keine Meldung", async () => {
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben({ ...sd0, mitarbeiter: sd0.mitarbeiter.map((m) => (m.id === "o1" ? { ...m, tel: "6" } : m)) }, { schreiben: projektionLohn, drole: "lohn" });
    expect(funde).toEqual([]);
  });
  it("ein Profil mit mitarbeiter.write liest nicht nach (kein Mehraufwand)", async () => {
    setVerlaufAkteur({ name: "Muster", drole: "chefin" });
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben({ ...sd0, mitarbeiter: sd0.mitarbeiter.map((m) => (m.id === "b1" ? { ...m, tel: "999" } : m)) }, { schreiben: projektionLohn, drole: "chefin" }).catch(() => {});
    expect(funde).toEqual([]);
  });
});

describe("① das Formular : gesperrt mit Hinweis, und der Toast hört zu", () => {
  const JSX = src("../../modules/lohn/components/BueroPersonal.jsx");
  it("Hinweis « nur Verwaltung/Administrator » an einer gesperrten Fiche", () => {
    expect(JSX).toMatch(/data-anker="lohn\.buero-personal\.nur-verwaltung"[^\n]*nur Verwaltung\/Administrator/);
    expect(JSX).toMatch(/disabled=\{ficheGesperrt\} onChange=\{set\("tel"\)\}/);
  });
  it("Toast : das Büro-Personal hört auf aufFelderVerworfen und nennt Feld und Person", () => {
    expect(JSX).toMatch(/aufFelderVerworfen\([^\n]*toast/);
  });
});
