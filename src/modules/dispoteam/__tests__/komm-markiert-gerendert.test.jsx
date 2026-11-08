// KOMM-DESIGN-9 · B5 (verdict 76dedf795d, points 3 à 6) : la liste et l'entrée d'Einstellungen RENDUES, le chemin unique
// de « Entfernen », l'oubli de l'état connu à la déconnexion.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const rpc = vi.fn(async () => []);
let authCb = null;
vi.mock("../../../supabase.js", () => ({ supabase: {
  rpc: (...a) => rpc(...a).then((data) => ({ data, error: null })),
  auth: { onAuthStateChange: (cb) => { authCb = cb; return { data: { subscription: { unsubscribe() {} } } }; } },
} }));
vi.mock("../../../lib/demo/kommWelt.js", () => ({ kommWelt: () => null }));

const { EinstellungenPanel } = await import("../komm/KommRubriken.jsx");
const { markiertBekannt, markiertUmschalten, markiertEntfernen, _bekanntVergessen } = await import("../komm/markiert.js");
const P = { name: "Du", pushStatus: "aus", onPush() {}, onArchiv() {}, onProfil() {}, wand: "", setWand() {} };

beforeEach(() => { rpc.mockClear(); _bekanntVergessen(); });

describe("B5 · Einstellungen et liste, rendues", () => {
  it("sans nurLesen passé (défaut) : l'entrée « Markierte Nachrichten » est ABSENTE", () => {
    const html = renderToStaticMarkup(<EinstellungenPanel {...P} />);
    expect(html).not.toContain("team.set.markiert");
    expect(html).toContain("team.set.push");
  });
  it("nurLesen=true : absente ; nurLesen=false : présente", () => {
    expect(renderToStaticMarkup(<EinstellungenPanel {...P} nurLesen />)).not.toContain("team.set.markiert");
    expect(renderToStaticMarkup(<EinstellungenPanel {...P} nurLesen={false} />)).toContain("team.set.markiert");
  });
  it("MarkiertListe : nurLesen = true par défaut (source)", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("src/modules/dispoteam/komm/KommRubriken.jsx", "utf8");
    expect(src).toMatch(/function MarkiertListe\(\{ nurLesen = true,/);
    // MJ4 : Einstellungen PASSE son nurLesen à la liste (ôté, la liste retomberait sur son défaut — et le banc doit le voir)
    expect(src).toMatch(/<MarkiertListe nurLesen=\{nurLesen\} /);
    expect(src).toMatch(/await markiertEntfernen\(z\.quelle, z\.id, \{ nurLesen \}\)/);   // « Entfernen » : le chemin qui tient l'état connu
    expect(src).not.toMatch(/markiertServer\.entmarkieren/);
  });
});

describe("B5 · Entfernen et état connu", () => {
  it("Entfernen depuis la liste met à jour l'état connu du menu", async () => {
    const roh = { id: "m1", from: "a@b", to: ["c@d"], text: "Hallo", ts: "t" };
    await markiertUmschalten(roh, true, {});
    expect((await markiertBekannt({})).has("dm:m1")).toBe(true);
    await markiertEntfernen("dm", "m1", {});
    expect((await markiertBekannt({})).has("dm:m1")).toBe(false);
    expect(rpc.mock.calls.at(-1)).toEqual(["team_nachricht_entmarkieren", { p_quelle: "dm", p_id: "m1" }]);
    rpc.mockClear();
    expect(await markiertEntfernen("dm", "m1", { nurLesen: true })).toBe(null);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("déconnexion : l'état connu est oublié, le compte suivant relit le sien", async () => {
    await markiertBekannt({});
    await vi.waitFor(() => expect(authCb).toBeTypeOf("function"));
    authCb("INITIAL_SESSION", { user: { id: "u1" } });
    await markiertBekannt({});
    const n = rpc.mock.calls.filter((c) => c[0] === "team_markierte_lesen").length;
    await markiertBekannt({});
    expect(rpc.mock.calls.filter((c) => c[0] === "team_markierte_lesen").length).toBe(n);   // en cache tant que la session dure
    authCb("SIGNED_OUT", null);
    await markiertBekannt({});
    expect(rpc.mock.calls.filter((c) => c[0] === "team_markierte_lesen").length).toBe(n + 1);
  });
});
