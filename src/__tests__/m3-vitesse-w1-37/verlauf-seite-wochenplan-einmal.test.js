// ============================================================
//  12.11.2026 · M3.vitesse — W1 (CONCEPTS-vitesse-34.md) : à l'ouverture du
//  Wochenplan (Dispo), `rpc/verlauf_seite` part DEUX fois.
//  Cause : src/lib/verlauf.js:1019/1026 passe `liveGrenze()` (verlaufTabelle.js:214,
//  précision à la MILLISECONDE) comme `von` à `tabelleLesen`. La clé du partage
//  en vol (verlaufTabelle.js:160) contient ce `von` : deux lecteurs montés à
//  quelques ms d'écart n'ont pas la même clé, et chacun envoie sa lecture.
//  Ce banc COMPTE les `verlauf_seite` : 2 sur la prod (rouge), 1 après le correctif.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";

const Z = vi.hoisted(() => ({ rufe: [], los: null }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (name, args) => {
    Z.rufe.push([name, args]);
    if (Z.los) await Z.los;
    if (name === "verlauf_seite") return { data: [{ id: "e1", server_id: 1, ts: "2026-11-12T05:00:00Z", domaene: "notifications", aktion: "gelesen" }], error: null };
    return { data: null, error: null };
  } },
}));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), DEMO: false, istTeamModus: () => true }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), modusFuer: () => "tables" }));

const seiten = () => Z.rufe.filter(([n]) => n === "verlauf_seite");

describe("W1 · Wochenplan : un seul verlauf_seite par ouverture", () => {
  beforeAll(async () => { await import("../../supabase.js"); });
  afterEach(() => { vi.useRealTimers(); Z.los = null; });

  it("deux lecteurs du Verlauf montés à 3 ms d'écart, la première lecture encore en vol → 1 verlauf_seite", async () => {
    const { verlaufListe } = await import("../../lib/verlauf.js");
    const { verlaufModus } = await import("../../lib/verlaufTabelle.js");
    expect(verlaufModus()).toBe("tables");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-12T07:00:00.100Z"));
    Z.rufe.length = 0;
    let frei; Z.los = new Promise((r) => { frei = r; });
    const a = verlaufListe("notifications");            // ex. lesemarkierungOffen.js:35 (cloche)
    vi.setSystemTime(new Date("2026-11-12T07:00:00.103Z"));
    const b = verlaufListe("notifications");            // ex. notifications/repository.js:248 (second lecteur)
    await new Promise((r) => setTimeout(r, 20));
    frei();
    const [la, lb] = await Promise.all([a, b]);
    expect(seiten().length, "verlauf_seite par ouverture").toBe(1);
    expect(la.length).toBe(1); expect(lb.length).toBe(1);
    la[0].aktion = "x";
    expect(lb[0].aktion, "chaque lecteur garde sa copie").toBe("gelesen");
  });

  it("toujours pas un cache : une lecture APRÈS la réponse repart", async () => {
    const { verlaufListe } = await import("../../lib/verlauf.js");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-12T07:00:00.100Z"));
    Z.rufe.length = 0;
    await verlaufListe("notifications");
    await verlaufListe("notifications");
    expect(seiten().length).toBe(2);
  });

  it("la borne vive et la borne de l'archive restent la même (aucune entrée vue deux fois ni perdue)", async () => {
    const { verlaufListe, verlaufArchiv } = await import("../../lib/verlauf.js");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-12T07:00:00.100Z"));
    Z.rufe.length = 0;
    await verlaufListe("plan");
    vi.setSystemTime(new Date("2026-11-12T07:00:00.104Z"));
    await verlaufArchiv("plan");
    const [[, vive], [, archiv]] = seiten();
    expect(vive.p_bis).toBe(null);
    expect(archiv.p_von).toBe(null);
    expect(vive.p_von).toBe(archiv.p_bis);
  });
});
