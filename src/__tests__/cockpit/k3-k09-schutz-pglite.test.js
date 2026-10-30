// ============================================================
//  COCKPIT-TEST · Kapitel 09, Kasten « Sensible Personalunterlagen »
//  (Josan_Cockpit_Beschreibung_DE.pdf, S. 09/32) — K09.15 bis K09.19 des
//  Prüfkatalogs docs/COCKPIT-TEST/ERGEBNIS-k3-k09.md.
//
//  Gespielt über die REST-Tür (Rolle authenticated) gegen alle Migrationen :
//  die ganze Zeile, sonst app_state_eigen_lesen — wie supabase.js.
//  Testwerte tragen « TC » ; keine echten Namen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, U } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE } from "../w4/_r32.js";

const WERTE = {
  "state:verwaltung": {
    maDokumente: [{ id: "d-med", mitarbeiterId: "bert-b", typId: "t-med", ablaufAm: "2027-02-01", dateiId: "file-med", fname: "TC_MED.pdf", notiz: "TCBEFUND" }],
    dokumentTypen: [{ id: "t-med", name: "TEST-COCKPIT G41", kategorie: "medizinisch" }],
  },
  "state:personalakte": { dokumente: { "d-med": { dateiId: "file-med", fname: "TC_MED.pdf" } } },
  "file:file-med": { data: "TCDATEI" },
  "app:stammdaten": { mitarbeiter: [
    { id: "anna-a", name: "TEST-COCKPIT A", email: "anna@test", notfallName: "TCNN-A", notfallTel: "TCNOT-A" },
    { id: "bert-b", name: "TEST-COCKPIT B", email: "bert@test", notfallName: "TCNN-B", notfallTel: "TCNOT-B" }] },
  "state:notation": { bewertungEreignisse: [{ id: "b1", maId: "bert-b", note: 2, notiz: "TCNOTIZ" }] },
};
const ALLE = [...PROFILE, "anna"];
let db;
const SICHT = {};

async function sicht(wer, key) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try {
    const z = (await db.query("select value from public.app_state where key = $1", [key])).rows;
    if (z.length) return z[0].value;
    const e = (await db.query("select public.app_state_eigen_lesen($1) e", [key])).rows[0].e;
    return String((e && e.value) || "");
  } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const wer = (key, marke) => ALLE.filter((p) => SICHT[p][key].includes(marke));

beforeAll(async () => {
  db = await r32Base();
  for (const [k, v] of Object.entries(WERTE)) await setzen(db, k, v);
  for (const p of ALLE) {
    SICHT[p] = {};
    for (const k of Object.keys(WERTE)) SICHT[p][k] = await sicht(p, k);
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("K09.15 · Medizinische Dokumente liegen in einem besonders geschützten Bereich", () => {
  it("die Datei selbst lesen nur Administrator, Geschäftsführung und Verwaltung", () => {
    expect(wer("file:file-med", "TCDATEI").sort()).toEqual(["chefin", "master", "verwaltung"]);
  });
  it("der Zeiger der Personalakte auf die Datei bleibt bei denselben drei", () => {
    expect(wer("state:personalakte", "TC_MED").sort()).toEqual(["chefin", "master", "verwaltung"]);
  });
});

describe("K09.16 · Plan- und Baustelleneinsicht ist kein Verwaltungszugriff", () => {
  it("Einsatzleitung, Teamleitung, Fuhrpark, Projekt, Unterkunft, Fahrgemeinschaft, Material, Statistik und der Mitarbeiter lesen die medizinische Datei nicht", () => {
    for (const p of ["einsatzleiter", "teamleiter", "fuhrpark", "projektmanager", "unterkunft", "fahrgemeinschaft", "material", "statistiker", "lnb", "kraftstoff", "anna"])
      expect(SICHT[p]["file:file-med"], p).not.toContain("TCDATEI");
  });
  it("wer nur Teile von state:verwaltung liest, sieht vom medizinischen Dokument weder Dateinamen noch Notiz", () => {
    for (const p of ["fuhrpark", "projektmanager", "unterkunft", "fahrgemeinschaft", "material", "statistiker", "lnb", "kraftstoff", "anna"]) {
      expect(SICHT[p]["state:verwaltung"], p).not.toContain("TC_MED");
      expect(SICHT[p]["state:verwaltung"], p).not.toContain("TCBEFUND");
    }
  });
});

describe("K09.17 · Interne Bewertungen haben ihren eigenen Schutz", () => {
  it("die Notiz einer Bewertung lesen nur die Notation-Leser, nicht Verwaltung, Fuhrpark, Material … und nicht der Mitarbeiter", () => {
    expect(wer("state:notation", "TCNOTIZ").sort()).toEqual(["chefin", "einsatzleiter", "lohn", "master", "qm", "teamleiter"]);
  });
});

describe("K09.18 · Persönliche Notfallkontakte haben ihren eigenen Schutz", () => {
  it("fremde Notfallkontakte lesen nur master, chefin, teamleiter und verwaltung", () => {
    expect(wer("app:stammdaten", "TCNOT-B").sort()).toEqual(["chefin", "master", "teamleiter", "verwaltung"]);
  });
  it("der Mitarbeiter sieht seinen eigenen Notfallkontakt, nicht den des Kollegen", () => {
    expect(SICHT.anna["app:stammdaten"]).toContain("TCNOT-A");
    expect(SICHT.anna["app:stammdaten"]).not.toContain("TCNOT-B");
  });
});
