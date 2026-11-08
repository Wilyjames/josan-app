// ============================================================
//  05.11.2026 · Lot E5 — le push du téléphone : résumé d'une rafale, son et
//  vibration, pastille, cloche ouverte relue à l'arrivée ; et l'abonnement
//  du Mitarbeiter qui survit à la fermeture pour inactivité (AUD G30).
//  Le code testé est celui LIVRÉ : le bloc <sammeln> de push-dispatch
//  (transpilé), les fonctions de public/sw.js (extraites).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { Buffer } from "node:buffer";
import { transformWithOxc } from "vite";

const DISPATCH = fs.readFileSync("supabase/functions/push-dispatch/index.ts", "utf8");
const SW = fs.readFileSync("public/sw.js", "utf8");

async function sammelnLaden() {
  const m = DISPATCH.match(/\/\/ <sammeln>[\s\S]*?\/\/ <\/sammeln>/);
  if (!m) throw new Error("bloc <sammeln> introuvable dans push-dispatch/index.ts");
  const { code } = await transformWithOxc(m[0], "sammeln.ts", { lang: "ts" });
  return import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
}
const zeile = (id, o = {}) => ({ id, empfaenger_id: "u1", typ: "schicht_aenderung", prioritaet: "wichtig",
  titel: "Titel " + id, quelle_id: "q-" + id, stand: "2026-11-05T10:0" + id + ":00Z", rest: null, nur_abo: null, ...o });

describe("push-dispatch · une rafale = une notification résumée", () => {
  it("3 avis d'un même homme → 1 résumé ; 2 → deux messages ; kritisch, sonde et reste partent seuls", async () => {
    const { pushSammeln, SAMMEL_AB } = await sammelnLaden();
    expect(SAMMEL_AB).toBe(3);
    const r = pushSammeln([zeile("1"), zeile("2"), zeile("3"),
      zeile("4", { empfaenger_id: "u2" }), zeile("5", { empfaenger_id: "u2" }),
      zeile("6", { prioritaet: "kritisch" }), zeile("7", { nur_abo: "s1", typ: "push_probe" }), zeile("8", { rest: ["s1"] })]);
    expect(r.gruppen).toHaveLength(1);
    expect(r.gruppen[0].zeilen.map((z) => z.id)).toEqual(["1", "2", "3"]);
    expect(r.einzeln.map((z) => z.id).sort()).toEqual(["4", "5", "6", "7", "8"]);
  });
  it("le résumé : nombre, trois titres récents, lien vers la cloche, tag fixe", async () => {
    const { sammelPayload } = await sammelnLaden();
    const p = sammelPayload([zeile("1", { prioritaet: "info" }), zeile("2", { prioritaet: "info" }), zeile("3", { prioritaet: "hoch" }), zeile("4", { prioritaet: "info" })]);
    expect(p).toMatchObject({ titel: "4 neue Benachrichtigungen", text: "Titel 4 · Titel 3 · Titel 2 …",
      url: "/?notif=q-4", id: "q-4", prioritaet: "wichtig", tag: "josan-sammel", anzahl: 4, sammel: true });
  });
  it("chaque ligne du résumé reçoit son compte rendu (idempotence par ligne)", () => {
    expect(DISPATCH).toMatch(/for \(const n of sd\.zeilen\) \{\s*const bericht = await admin\.rpc\("push_ergebnis_melden"/);
  });
});

function swFunktionen() {
  const sig = SW.match(/function pushSignal\([\s\S]*?\n\}/);
  const nach = SW.match(/async function pushNachher\([\s\S]*?\n\}/);
  if (!sig || !nach) throw new Error("pushSignal/pushNachher introuvables dans public/sw.js");
  return (self) => new Function("self", `${sig[0]}\n${nach[0]}\nreturn { pushSignal, pushNachher };`)(self);
}

describe("sw.js · son, vibration, pastille, cloche ouverte", () => {
  it("vibration selon la priorité, son du système, résumé qui sonne de nouveau", () => {
    const { pushSignal } = swFunktionen()({});
    expect(pushSignal({ prioritaet: "kritisch" }).vibrate.length).toBe(5);
    expect(pushSignal({ prioritaet: "hoch" }).vibrate).toEqual([200, 100, 200]);
    expect(pushSignal({ prioritaet: "info" }).silent).toBe(false);
    expect(pushSignal({ tag: "josan-sammel" }).renotify).toBe(true);
    expect(pushSignal({ tag: "josan-x" }).renotify).toBeUndefined();
  });
  it("la pastille de l'icône prend le plus grand de la barre et du résumé ; les fenêtres ouvertes sont prévenues", async () => {
    const posts = [];
    const setAppBadge = vi.fn(async () => {});
    const self = { navigator: { setAppBadge },
      registration: { getNotifications: async () => [{}, {}] },
      clients: { matchAll: async () => [{ postMessage: (m) => posts.push(m) }] } };
    const { pushNachher } = swFunktionen()(self);
    await pushNachher({ id: "q-1", anzahl: 5 });
    expect(setAppBadge).toHaveBeenCalledWith(5);
    await pushNachher({ id: "q-2" });
    expect(setAppBadge).toHaveBeenLastCalledWith(2);
    expect(posts).toEqual([{ typ: "push-eingang", id: "q-1" }, { typ: "push-eingang", id: "q-2" }]);
  });
  it("sans Badging API ni fenêtre : rien ne jette", async () => {
    const { pushNachher } = swFunktionen()({ navigator: {}, registration: {}, clients: { matchAll: async () => { throw new Error("x"); } } });
    await expect(pushNachher({})).resolves.toBeUndefined();
  });
  it("le handler push appelle pushSignal et pushNachher", () => {
    expect(SW).toContain("...pushSignal(d),");
    expect(SW).toMatch(/await self\.registration\.showNotification\(titel, opts\);\s*await pushNachher\(d\);/);
  });
  it("l'app relit la cloche à l'arrivée d'un push (hooks.js écoute « push-eingang »)", () => {
    const HOOK = fs.readFileSync("src/modules/notifications/hooks.js", "utf8");
    expect(HOOK).toContain('e.data.typ === "push-eingang"');
  });
});

describe("AUD G30 · la fermeture pour inactivité ne désabonne pas le téléphone", () => {
  it("la sentinelle pose le motif, la porte le prend une fois", async () => {
    const m = await import("../../../lib/abmeldeGrund.js");
    m.abmeldeGrundSetzen("inaktiv");
    expect(m.abmeldeGrundNehmen()).toBe("inaktiv");
    expect(m.abmeldeGrundNehmen()).toBe(null);
  });
  it("SitzungsWache pose « inaktiv » avant d'ouvrir la porte ; signOut ne désabonne pas dans ce cas", () => {
    const wache = fs.readFileSync("src/components/SitzungsWache.jsx", "utf8");
    expect(wache).toMatch(/abmeldeGrundSetzen\("inaktiv"\);\s*porte\.current\(\{ grund: "inaktiv"/);
    const gate = fs.readFileSync("src/AuthGate.jsx", "utf8");
    expect(gate).toContain('const inaktiv = abmeldeGrundNehmen() === "inaktiv";');
    expect(gate).toContain("if (pushImSpiel() && !weltGrund && !inaktiv) {");
  });
});
