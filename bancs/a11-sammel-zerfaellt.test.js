// AUDIT-NOTIFICATIONS · A11 — un résumé (≥ SAMMEL_AB avis d'un même homme)
// dont UN appareil répond 429/5xx : push-dispatch pose `p_rest` sur CHAQUE
// ligne du groupe (index.ts, boucle « rendre compte ») ; au tour suivant,
// `pushSammeln` met toute ligne portant `rest` en `einzeln` → N messages sur
// cet appareil au lieu d'un résumé (contraire au Lot E5 « pas de spam »).
// ROUGE attendu sur a1f95e4a4.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { Buffer } from "node:buffer";
import { transformWithOxc } from "vite";

const DISPATCH = fs.readFileSync("supabase/functions/push-dispatch/index.ts", "utf8");
async function sammelnLaden() {
  const m = DISPATCH.match(/\/\/ <sammeln>[\s\S]*?\/\/ <\/sammeln>/);
  const { code } = await transformWithOxc(m[0], "sammeln.ts", { lang: "ts" });
  return import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
}
const z = (i, rest = null) => ({ id: "n" + i, empfaenger_id: "anna", typ: "schicht_aenderung", prioritaet: "wichtig",
  titel: "T" + i, quelle_id: null, stand: "2026-11-06T20:0" + i + ":00Z", rest, nur_abo: null });

describe("A11 · la reprise d'un résumé reste un résumé", () => {
  it("tour 1 : 3 avis → 1 groupe ; tour 2 (même 3 avis, rest=[tel]) → toujours 1 envoi, pas 3", async () => {
    const { pushSammeln } = await sammelnLaden();
    const t1 = pushSammeln([z(1), z(2), z(3)]);
    expect(t1.gruppen.length, "témoin : résumé au 1er tour").toBe(1);
    const t2 = pushSammeln([z(1, ["tel"]), z(2, ["tel"]), z(3, ["tel"])]);
    const sendungen = t2.einzeln.length + t2.gruppen.length;
    expect(sendungen).toBe(1);
  });
});
