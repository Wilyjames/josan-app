// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — UN ÉCRAN OUVERT EN LECTURE NE TENTE
//  PAS D'ÉCRITURE DE FOND.
//
//  Smoke Staging des 16 rôles (Deploy-Agent, 106cb2bac) : « Menüpunkt
//  sichtbar, Ansicht sagt Keine Berechtigung/Zugriff verweigert ». Mesuré au
//  journal de Staging (event_log, aktion zugriff_verweigert, 3 h) : AUCUNE
//  lecture refusée — des écritures de FOND lancées à l'ouverture :
//    praesenzSetzen/-Verlassen (plan)     tous les rôles hors planification
//    nachfuehren (dateien, planFolger)    Postfach : pm, mat, fg, uk, stat, qm
//    aktualitaetPruefen (fahrgemeinschaft) qm, tl, uk
//    verlaufListe (ln) — une LECTURE prise pour une écriture : tl, qm
//  Le geste de la main garde la garde pleine (trace + motif) — banc ④.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const spur = { n: 0, porten: [] };
vi.mock("../../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, zugriffVerweigert: (x) => { spur.n += 1; spur.porten.push(x && x.porte); return null; } };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { torWache } = await import("../../lib/torwache.js");
const { planungRepository } = await import("../../data/repositories/planung.js");
const { fahrgemeinschaftenRepository } = await import("../../modules/fahrgemeinschaft/repository.js");
const { lnManagementRepository } = await import("../../modules/ln/managementRepository.js");
const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
const { planFolgen } = await import("../../lib/dokument/planFolger.js");
const { demoData } = await import("../../lib/demoData.js");

const als = (drole) => setVerlaufAkteur({ name: "Test " + drole, drole });

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  spur.n = 0; spur.porten = [];
});

describe("W4 — Hintergrund-Schreibungen eines Lesers: still übersprungen", () => {
  it("① wache.still urteilt wie die Wache, ohne Spur", () => {
    als("qm");
    const w = torWache("plan");
    expect(w.still("praesenzSetzen")).toBe(w("praesenzSetzen"));
    spur.n = 0;
    expect(w.still("praesenzSetzen")).toMatch(/Keine Berechtigung/);
    expect(spur.n).toBe(0);
    expect(w("praesenzSetzen")).toMatch(/Keine Berechtigung/);
    expect(spur.n).toBe(1);
    als("master");
    expect(w.still("praesenzSetzen")).toBe(null);
  });

  it("② Präsenz des Plans: der Leser setzt keine Pastille und hinterlässt keinen Refus", async () => {
    for (const d of ["qm", "lohn", "verwaltung", "teamleiter", "kraftstoff", "statistiker"]) {
      als(d);
      expect(await planungRepository.praesenzSetzen("2026-W44", "K1"), d).toEqual({ gesetzt: false, still: true });
      expect(await planungRepository.praesenzVerlassen("2026-W44"), d).toEqual({ gesetzt: false, still: true });
    }
    expect(spur.porten).toEqual([]);
    als("master");
    expect((await planungRepository.praesenzSetzen("2026-W44", "K1")).gesetzt).toBe(true);
  });

  it("③ Fahrgemeinschaft-Aktualität und LN-Verlauf öffnen ohne Refus", async () => {
    for (const d of ["qm", "teamleiter", "unterkunft"]) {
      als(d);
      expect(await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: "2026-10-27" }, "System"), d)
        .toEqual({ gesetzt: false, still: true });
    }
    for (const d of ["qm", "teamleiter"]) {
      als(d);
      expect(Array.isArray(await lnManagementRepository.verlaufListe("ln")), d).toBe(true);
    }
    expect(spur.porten).toEqual([]);
  });

  it("⑤ ein Schirm, der seine Felder beim Öffnen sperrt (useSchreibWache), schreibt keine Verlauf-Zeile", async () => {
    const { schreibWacheFehler } = await import("../../modules/verwaltung/components/schreibWache.js");
    als("qm");
    for (const [b, p] of [["verwaltung", "schulungSpeichern"], ["verwaltung", "psaArtikelSpeichern"],
      ["verwaltung", "dokumentTypSpeichern"], ["lohn", "lohnsaetzeSetzen"], ["lohn", "konditionenSetzen"]])
      expect(schreibWacheFehler(b, p), p).toMatch(/Keine Berechtigung/);
    expect(spur.porten).toEqual([]);
  });

  it("④ planFolger eines Lesers (Postfach): kein Geste, kein Refus im Verlauf — die Handgeste bleibt bewacht", async () => {
    const data = demoData();
    for (const d of ["projektmanager", "material", "fahrgemeinschaft", "unterkunft", "statistiker", "qm"]) {
      als(d);
      const b = await planFolgen(data, { ablage: dokumentAblage });
      expect(b.ln.angelegt.length + b.checkliste.angelegt.length, d).toBe(0);
    }
    expect(spur.porten).toEqual([]);
    als("qm");
    const r = await dokumentAblage.nachfuehren({ vorlage: "x" });
    expect(r.refus && r.refus.code).toBe("keine_berechtigung");
    expect(spur.porten).toEqual(["nachfuehren"]);
  });
});
