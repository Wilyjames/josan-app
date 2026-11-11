// Repris du parcours 006 (P006-F1), vert depuis la revue rev-lib 11.11. Avant : « Meine Unterweisungen & Schulungen » dit « Zurzeit nicht abrufbar · Die Ablage der Verwaltung
//   (Schulungen) ist von diesem Gerät aus nicht lesbar » quand la Verwaltung n'a simplement encore RIEN écrit
//   (clé state:verwaltung absente, lecture réussie) — à verdir par la correction dans src/lib/eigene-unterweisungen.js.
// ============================================================
//  PARCOURS 006 (Mitarbeiter, Profil, téléphone 390×844) — P006-F1.
//  Joué : monde de banc sans state:verwaltung → le Profil affiche « nicht
//  lesbar » ; la même session, une fois la clé posée (vide), affiche « Noch
//  keine Unterweisung eingetragen ». La lecture n'avait donc jamais échoué.
//  CAUSE : `sGet(UNTERWEISUNG_QUELLE, null)` rend le repli `null` pour une clé
//  ABSENTE (storage.js l. 486) comme pour une lecture TOMBÉE sans miroir
//  (l. 501) ; eigene-unterweisungen.js l. 48-51 passe ce `null` à
//  `unterweisungenAusAblage`, qui le juge ABLAGE_FEHLT (unterweisung-zeilen.js
//  l. 53). Or le module dit lui-même (l. 23-25) : « Aucune » et « non lisible »
//  sont deux verdicts distincts. La lecture tombée se sait : storage.js
//  l. 491 l'inscrit (`leseFehlerMelden`), `leseFehlerFuer` la rend.
//  CORRECTION PROPOSÉE (eigene-unterweisungen.js, l. 49-50) :
//    try { ablage = await sGet(UNTERWEISUNG_QUELLE, null); } catch { ablage = null; }
//    if (ablage == null && !leseFehlerFuer(UNTERWEISUNG_QUELLE)) ablage = {};   // absente ≠ illisible
//  (import { leseFehlerFuer } from "./leseFehler.js").
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const ablage = vi.hoisted(() => ({ wert: null }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: vi.fn(async (_k, fb) => (ablage.wert == null ? fb : ablage.wert)) }));
vi.mock("../../supabase.js", () => ({ supabase: null }));

const { eigeneUnterweisungen } = await import("../../lib/eigene-unterweisungen.js");
const { leseFehlerMelden, _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { UW_GRUND } = await import("../../lib/unterweisung-zeilen.js");

describe("PARCOURS 006 · F1 — « aucune Unterweisung » n'est pas « illisible »", () => {
  beforeEach(() => { ablage.wert = null; _leseFehlerVergessen(); });

  it("clé state:verwaltung absente, lecture réussie → « Noch keine Unterweisung » (ok, zéro ligne), pas « nicht lesbar »", async () => {
    const r = await eigeneUnterweisungen("dorian-hellmann");
    expect(r.grund, "la Verwaltung n'a rien écrit : ce n'est pas un appareil qui ne peut pas lire").not.toBe(UW_GRUND.ABLAGE_FEHLT);
    expect(r).toEqual({ ok: true, zeilen: [], grund: null });
  });

  it("garde-fou (déjà vert) : la lecture TOMBÉE reste « nicht lesbar »", async () => {
    leseFehlerMelden("state:verwaltung", Object.assign(new Error("Failed to fetch"), { status: 0 }));
    const r = await eigeneUnterweisungen("dorian-hellmann");
    expect(r.ok).toBe(false);
    expect(r.grund).toBe(UW_GRUND.ABLAGE_FEHLT);
  });

  it("garde-fou (déjà vert) : la Gruppenschulung et la sienne apparaissent, celle d'un autre non", async () => {
    ablage.wert = { schulungen: [{ id: "s1", thema: "Sicherheitsunterweisung", von: "2026-10-01" },
      { id: "s2", thema: "Fremd", mitarbeiterId: "timon-neuber", von: "2026-10-02" },
      { id: "s3", thema: "Erste Hilfe", mitarbeiterId: "dorian-hellmann", von: "2026-10-03" }] };
    const r = await eigeneUnterweisungen("dorian-hellmann");
    expect(r.ok).toBe(true);
    expect(r.zeilen.map((z) => z.id)).toEqual(["s3", "s1"]);
  });
});
