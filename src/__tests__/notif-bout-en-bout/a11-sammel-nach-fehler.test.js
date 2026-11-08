// ============================================================
//  notif-bout-en-bout · A11 (audit C.aud-notif) — UN RÉSUMÉ QUI ÉCHOUE NE SE
//  DÉFAIT PAS EN N PUSHES. Un 429/5xx sur le résumé « 5 neue
//  Benachrichtigungen » posait `push_rest` sur ses cinq lignes ; au tour
//  suivant, chaque ligne « déjà servie en partie » partait SEULE : cinq
//  vibrations, exactement ce que le résumé évitait (E5, « pas de spam »).
//  Désormais les lignes d'un même homme qui attendent les MÊMES appareils
//  se regroupent encore, et le résumé ne repart que vers ces appareils.
//  Code testé : le bloc <sammeln> LIVRÉ de push-dispatch (transpilé).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { Buffer } from "node:buffer";
import { transformWithOxc } from "vite";

const DISPATCH = fs.readFileSync("supabase/functions/push-dispatch/index.ts", "utf8");
async function laden() {
  const m = DISPATCH.match(/\/\/ <sammeln>[\s\S]*?\/\/ <\/sammeln>/);
  const { code } = await transformWithOxc(m[0], "sammeln.ts", { lang: "ts" });
  return import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
}
const z = (id, o = {}) => ({ id, empfaenger_id: "u1", typ: "schicht_aenderung", prioritaet: "wichtig",
  titel: "T" + id, quelle_id: "q-" + id, stand: "2026-11-05T10:0" + id + ":00Z", rest: null, nur_abo: null, ...o });

describe("A11 · le résumé repris reste un résumé", () => {
  it("cinq lignes qui attendent le même appareil → UN résumé, vers cet appareil seul", async () => {
    const { pushSammeln } = await laden();
    const r = pushSammeln(["1", "2", "3", "4", "5"].map((i) => z(i, { rest: ["s2"] })));
    expect(r.einzeln).toEqual([]);
    expect(r.gruppen).toHaveLength(1);
    expect(r.gruppen[0].rest).toEqual(["s2"]);
    expect(r.gruppen[0].zeilen).toHaveLength(5);
  });
  it("l'ordre des appareils ne sépare pas un groupe ; des appareils différents, si", async () => {
    const { pushSammeln } = await laden();
    const r = pushSammeln([z("1", { rest: ["s2", "s1"] }), z("2", { rest: ["s1", "s2"] }), z("3", { rest: ["s1", "s2"] }),
      z("4", { rest: ["s9"] })]);
    expect(r.gruppen).toHaveLength(1);
    expect(r.gruppen[0].zeilen.map((x) => x.id)).toEqual(["1", "2", "3"]);
    expect(r.einzeln.map((x) => x.id)).toEqual(["4"]);
  });
  it("des lignes neuves et des lignes reprises ne se mêlent pas (pas les mêmes appareils)", async () => {
    const { pushSammeln } = await laden();
    const r = pushSammeln([z("1"), z("2"), z("3"), z("4", { rest: ["s1"] }), z("5", { rest: ["s1"] }), z("6", { rest: ["s1"] })]);
    expect(r.gruppen).toHaveLength(2);
    expect(r.gruppen.find((g) => !g.rest).zeilen.map((x) => x.id)).toEqual(["1", "2", "3"]);
    expect(r.gruppen.find((g) => g.rest).zeilen.map((x) => x.id)).toEqual(["4", "5", "6"]);
  });
  it("kritisch et sonde restent seuls, reprise ou non", async () => {
    const { pushSammeln } = await laden();
    const r = pushSammeln([z("1", { rest: ["s1"], prioritaet: "kritisch" }), z("2", { rest: ["s1"] }), z("3", { rest: ["s1"] }),
      z("4", { rest: ["s1"], nur_abo: "s1", typ: "push_probe" })]);
    expect(r.gruppen).toEqual([]);
    expect(r.einzeln.map((x) => x.id).sort()).toEqual(["1", "2", "3", "4"]);
  });
  it("l'envoi d'un groupe repris ne vise que ses appareils", () => {
    const i = DISPATCH.indexOf("for (const g of gruppen) {");
    const corps = DISPATCH.slice(i, DISPATCH.indexOf("\n    }", i));
    expect(corps).toMatch(/g\.rest/);
  });
});
