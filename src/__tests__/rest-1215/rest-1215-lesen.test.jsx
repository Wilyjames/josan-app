// ============================================================
//  REPRISE 15.12.2026 — hotfix:rest_1215, les LECTURES (moteur de hooks du dépôt, miniHooks.js). DONNÉES INVENTÉES.
//   ① R28, comme la correction 14 : « Zwilling · Vorhersage gegen Ist » (VorhersageIstPanel). On passe du jour A au jour B
//      pendant que B se lit : clé AN, l'ancienne valeur n'est JAMAIS montrée sous B (le panneau attend, comme à l'ouverture) ;
//      deux requêtes, la première résolue après la seconde : la valeur de la seconde. Clé AUS : aujourd'hui (relevé tel quel).
//   ② R56 : la carte de l'autopilote lit le protocole du jour et montre 2 Erinnerungen, 1 Vorgang (offen), 0 abgeschlossen ;
//      lecture refusée : « nicht gemessen · Protokoll nicht gelesen », jamais 0.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../modules/anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
vi.mock("../../modules/zwillingRegler/verhalten/vorhersageZwilling.js", async (orig) => ({ ...(await orig()), vorhersageIstBefund: (d) => ({ wer: d.weeks, heute: d.heute }) }));
vi.mock("../../modules/zwillingRegler/verhalten/ZwillingBefund.jsx", () => ({ default: () => null }));
vi.setConfig({ testTimeout: 120000 });

const R = await import("react");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const SK = await import("../../lib/schalterKarte.js");
const { VorhersageIstPanel } = await import("../../modules/zwillingRegler/verhalten/DiagnoseZwilling.jsx");
const teile = async () => (await import("../../modules/tagesbericht/components/AutopilotTeile1215.jsx")).default;   // chargé dans les cas R56 seulement (sur la base, le fichier n'existe pas : rouge là, et là seulement)

const PROD = JSON.parse(readFileSync(new URL("./fixtures/carte-prod-gt2-plus5.json", import.meta.url), "utf8"));
const KEY = "hotfix:rest_1215";
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const flush = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
beforeEach(() => { zuruecksetzen(); });

/** Des portes dont chaque lecture du plan attend qu'on la résolve : tueren.offen[i](wert). */
function portes() {
  const offen = [];
  return { offen, vorhersagenLesen: async () => [], planLesen: () => new Promise((resolve) => { offen.push(resolve); }), festhalten: async () => ({}) };
}
const A = "2026-12-14", B = "2026-12-21";
function Sonde({ heute, tueren, log }) {
  return R.createElement("div", { "data-sonde": heute }, R.createElement(VorhersageIstPanel, { heute, tueren, onStand: (s) => log.push(s) }));
}
const zeigt = async (heute, tueren, log) => { await rendern(R.createElement(Sonde, { heute, tueren, log }), R); const s = log[log.length - 1]; return s ? `${s.heute} · ${s.wer}` : "wird gelesen"; };

describe("① R28 — Vorhersage gegen Ist : jamais la valeur d'un autre jour sous la nouvelle date", () => {
  it("clé AN — pendant la lecture de B, la valeur de A n'est pas montrée sous B", async () => {
    karte({ ...PROD, [KEY]: "an" });
    const t = portes(), log = [];
    await zeigt(A, t, log);
    t.offen[0]("KW 51"); await flush();
    expect(await zeigt(A, t, log)).toBe(`${A} · KW 51`);
    expect(await zeigt(B, t, log)).toBe("wird gelesen");
    t.offen[1]("KW 52"); await flush();
    expect(await zeigt(B, t, log)).toBe(`${B} · KW 52`);
  });
  it("clé AN — deux requêtes, la première résolue après la seconde : la valeur de la seconde", async () => {
    karte({ ...PROD, [KEY]: "an" });
    const t = portes(), log = [];
    await zeigt(A, t, log);
    expect(await zeigt(B, t, log)).toBe("wird gelesen");
    t.offen[1]("KW 52"); await flush();
    expect(await zeigt(B, t, log)).toBe(`${B} · KW 52`);
    t.offen[0]("KW 51"); await flush();
    expect(await zeigt(B, t, log)).toBe(`${B} · KW 52`);
  });
  for (const k of [PROD, { ...PROD, [KEY]: "aus" }]) {
    it(`clé AUS (${k[KEY] ?? "absente"}) — aujourd'hui : la valeur de A reste sous B pendant la lecture (le défaut que la clé corrige)`, async () => {
      karte(k);
      const t = portes(), log = [];
      await zeigt(A, t, log);
      t.offen[0]("KW 51"); await flush();
      expect(await zeigt(B, t, log)).toBe(`${B} · KW 51`);
      t.offen[1]("KW 52"); await flush();
      expect(await zeigt(B, t, log)).toBe(`${B} · KW 52`);
    });
  }
});

describe("② R56 — la carte de l'autopilote lit le protocole du jour", () => {
  const JETZT = new Date("2026-12-15T10:00:00Z");
  const akt = (id, t) => ({ id, aktion: "erinnern", vorgang_id: "v-1", zustand: "ausgefuehrt", simuliert: false, durch_motor: true, erledigt_am: t });
  const VERLAUF = { aktionen: [akt("a1", "2026-12-15T07:00:00Z"), akt("a2", "2026-12-15T09:30:00Z")], vorgaenge: [{ id: "v-1", stand: "offen", geschlossen_am: null }] };
  const kacheln = (baum) => Object.fromEntries(finden(baum, "data-anker", (v) => typeof v === "string" && v.startsWith("autopilot-rest-")).map((n) => [n.props["data-anker"], text(n)]));
  it("deux relances du même cas ouvert : 2 Erinnerungen · 1 Vorgang, 1 davon noch offen · 0 abgeschlossen", async () => {
    karte({ ...PROD, [KEY]: "an" });
    const k = kacheln(await rendern(R.createElement(await teile(), { lesen: async () => VERLAUF, jetzt: JETZT }), R));
    expect(k["autopilot-rest-erinnert"]).toMatch(/^Erinnerungen heute2laut Protokoll/);
    expect(k["autopilot-rest-vorgaenge"]).toMatch(/^Vorgänge betroffen11 davon noch offen/);
    expect(k["autopilot-rest-abgeschlossen"]).toMatch(/^Vorgänge abgeschlossen0heute, laut Protokoll/);
  });
  it("lecture refusée : « nicht gemessen · Protokoll nicht gelesen », jamais 0", async () => {
    karte({ ...PROD, [KEY]: "an" });
    for (const lesen of [async () => ({ fehler: "Keine Berechtigung" }), async () => { throw new Error("netz"); }]) {
      zuruecksetzen();
      const k = kacheln(await rendern(R.createElement(await teile(), { lesen, jetzt: JETZT }), R));
      expect(Object.keys(k)).toHaveLength(3);
      for (const v of Object.values(k)) expect(v).toMatch(/^(Erinnerungen heute|Vorgänge betroffen|Vorgänge abgeschlossen)nicht gemessenProtokoll nicht gelesen/);   // la valeur : « nicht gemessen », jamais 0
    }
  });
});
