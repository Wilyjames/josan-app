// ============================================================
//  MOD-RECHTE-1111 · ⑥ « Module je Profil » : der Satz nach dem Speichern.
//
//  Fehler : « Teamleiter: 1 Änderungen gespeichert ». Soll : « 1 Änderung ».
// ============================================================
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

vi.mock("react", async (orig) => (await import("./spiel.js")).reactSpiel(await orig()));
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async () => (await import("./spiel.js")).josanWahlSpiel());

const { default: ModuleJeProfil } = await import("../../modules/rechte/ModuleJeProfil.jsx");
const { setRechteZeilen, setRechteKatalog, DROLE_ZU_ROLLE } = await import("../../lib/rechteSpeicher.js");
const { rollenMitRecht, rechteLaden } = await import("../../lib/rechte.js");
const { rechteKatalog } = await import("../../lib/rechteKatalog.js");
const { modulListe, modusVon, modiFuer, rechteVonRolle, vorschauBerechnen } = await import("../../lib/rechteModule.js");
const { rendern, anker, neuesSpiel, serverSpiel } = await import("./spiel.js");

let server, toasts;

beforeAll(() => { setRechteZeilen([]); setRechteKatalog(null); });
beforeEach(async () => {
  neuesSpiel(); toasts = [];
  const zeilen = [];
  for (const e of rechteKatalog()) for (const d of rollenMitRecht(e.recht)) if (DROLE_ZU_ROLLE[d]) zeilen.push({ rolle: DROLE_ZU_ROLLE[d], permission: e.recht });
  server = serverSpiel(zeilen, rechteKatalog().map((e) => ({ ...e })));
  server.sofort = true;
  expect(await rechteLaden(server.supabase)).toBe(true);
});
afterAll(() => { setRechteZeilen([]); setRechteKatalog(null); });

describe("MOD-RECHTE-1111 ⑥ der Satz nach dem Speichern", () => {
  const R = "teamleiter";
  const props = () => ({ supabase: server.supabase, rolleStart: R, toast: (m, a) => toasts.push([m, a]) });
  const speichereMit = async (anzahl) => {
    const hat = rechteVonRolle(R);
    for (const m of modulListe()) for (const z of modiFuer(R, m)) {
      if (z === modusVon(m.ansicht, hat)) continue;
      let v; try { v = vorschauBerechnen(R, { [m.ansicht]: z }, hat); } catch { continue; }
      if (anzahl === 1 ? v.aenderungen.length !== 1 : v.aenderungen.length < 2) continue;
      neuesSpiel();
      anker(rendern(ModuleJeProfil, props()), `module.${m.ansicht}.${R}`).props.onChange({ target: { value: z } });
      await anker(rendern(ModuleJeProfil, props()), "module.speichern").props.onClick();
      return server.rufe[server.rufe.length - 1].aenderungen.length;
    }
    throw new Error("kein Modul mit " + anzahl + " Änderung(en)");
  };
  it("eine Änderung : « 1 Änderung gespeichert »", async () => {
    expect(await speichereMit(1)).toBe(1);
    expect(toasts).toEqual([["Teamleiter: 1 Änderung gespeichert", undefined]]);
  });
  it("mehrere : « n Änderungen gespeichert »", async () => {
    const n = await speichereMit(2);
    expect(n).toBeGreaterThan(1);
    expect(toasts).toEqual([[`Teamleiter: ${n} Änderungen gespeichert`, undefined]]);
  });
});
