// ============================================================
//  MOD-RECHTE-1111 · ⑤ « Module je Profil » : jedes Feld zeigt den Stand.
//
//  Fehler : « Mein Konto » ist fest (nur « Lesen » wählbar). Das Profil
//  Mitarbeiter hat das Menü nicht : sein Stand ist « Kein Zugriff », aber
//  dieser Modus stand nicht in der Liste — das Feld zeigte « — wählen — »
//  statt des Standes. Soll : der HEUTIGE Stand steht immer in der Liste
//  und ist gewählt ; wählbar wird dadurch nichts Neues (zum heutigen Stand
//  zurück ist keine Änderung).
// ============================================================
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

vi.mock("react", async (orig) => (await import("./spiel.js")).reactSpiel(await orig()));
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async () => (await import("./spiel.js")).josanWahlSpiel());

const { default: ModuleJeProfil, MODUL_ROLLEN } = await import("../../modules/rechte/ModuleJeProfil.jsx");
const { setRechteZeilen, setRechteKatalog, DROLE_ZU_ROLLE } = await import("../../lib/rechteSpeicher.js");
const { rollenMitRecht, rechteLaden } = await import("../../lib/rechte.js");
const { rechteKatalog } = await import("../../lib/rechteKatalog.js");
const { modulListe, modusVon, modiFuer, rechteVonRolle } = await import("../../lib/rechteModule.js");
const { rendern, anker, neuesSpiel, serverSpiel } = await import("./spiel.js");

let server;
const optionen = (feld) => [].concat(feld.props.children).map((o) => o.props.value);

beforeAll(() => { setRechteZeilen([]); setRechteKatalog(null); });
beforeEach(async () => {
  neuesSpiel();
  const zeilen = [];
  for (const e of rechteKatalog()) for (const d of rollenMitRecht(e.recht)) if (DROLE_ZU_ROLLE[d]) zeilen.push({ rolle: DROLE_ZU_ROLLE[d], permission: e.recht });
  server = serverSpiel(zeilen, rechteKatalog().map((e) => ({ ...e })));
  server.sofort = true;
  expect(await rechteLaden(server.supabase)).toBe(true);
});
afterAll(() => { setRechteZeilen([]); setRechteKatalog(null); });

describe("MOD-RECHTE-1111 ⑤ jedes Feld zeigt den heutigen Stand", () => {
  it("für alle 16 Profile und jedes Modul : der gewählte Wert steht in der Liste", () => {
    let n = 0;
    for (const r of MODUL_ROLLEN) {
      neuesSpiel();
      const k = rendern(ModuleJeProfil, { supabase: server.supabase, rolleStart: r });
      for (const m of modulListe()) {
        const feld = anker(k, `module.${m.ansicht}.${r}`);
        expect(optionen(feld), `${r} · ${m.ansicht} = ${feld.props.value}`).toContain(feld.props.value);
        n++;
      }
    }
    expect(n).toBe(16 * modulListe().length);
  });
  it("Mitarbeiter › Mein Konto : « Kein Zugriff » ist der Stand und steht da ; « Lesen » bleibt die einzige Änderung", () => {
    const hat = rechteVonRolle("mitarbeiter");
    expect(modusVon("konto", hat), "Voraussetzung : das Profil hat das Menü nicht").toBe("kein");
    let k = rendern(ModuleJeProfil, { supabase: server.supabase, rolleStart: "mitarbeiter" });
    let feld = anker(k, "module.konto.mitarbeiter");
    expect(feld.props.value).toBe("kein");
    expect(optionen(feld)).toEqual(["kein", "lesen"]);
    // « Lesen » wählen, dann zurück auf den heutigen Stand : keine Änderung, kein Fehler
    feld.props.onChange({ target: { value: "lesen" } });
    k = rendern(ModuleJeProfil, { supabase: server.supabase, rolleStart: "mitarbeiter" });
    expect(anker(k, "module.speichern").props.disabled).toBe(false);
    anker(k, "module.konto.mitarbeiter").props.onChange({ target: { value: "kein" } });
    k = rendern(ModuleJeProfil, { supabase: server.supabase, rolleStart: "mitarbeiter" });
    expect(k.filter((x) => x.props && x.props.className === "err")).toEqual([]);
    expect(anker(k, "module.speichern").props.disabled).toBe(true);
  });
  it("wo der Stand schon in der Liste steht, ändert sich die Liste nicht (kein Modus dazu)", () => {
    for (const r of ["teamleiter", "chefin", "fuhrpark"]) {
      neuesSpiel();
      const k = rendern(ModuleJeProfil, { supabase: server.supabase, rolleStart: r });
      const hat = rechteVonRolle(r);
      for (const m of modulListe()) {
        if (!modiFuer(r, m).includes(modusVon(m.ansicht, hat))) continue;
        expect(optionen(anker(k, `module.${m.ansicht}.${r}`)), `${r} · ${m.ansicht}`).toEqual([...modiFuer(r, m)]);
      }
    }
  });
});
