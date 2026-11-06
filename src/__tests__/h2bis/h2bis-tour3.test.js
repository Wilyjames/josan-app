// ============================================================
//  H2-bis · TOUR 3 (06.11.2026) — le rejet de c5a76011a, point par point.
//   MAJ-1 · une fusion à plus de 200 conflits, sans copie locale : rien ne part.
//   m1    · une trace > 64 Kio : garée sous `spur_zu_gross`, jamais comptée comme boucle.
//   m2    · ausstandBestaetigen ne vide le compte de boucle qu'APRÈS avoir vérifié l'entrée.
//   m3    · la ligne `ausstand_schleife_gestoppt` dit nachher:"geparkt".
//   m4    · journal : clé neuve `ausstand:journal2`, au plus FILE_JOURNAL_MAX lignes,
//           une lecture et une écriture du journal par écriture de saisie, « eingereiht » avant l'envoi.
//   m5    · le rétablissement depuis le Papierkorb est au journal (« wiederhergestellt »).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { welt, platte } from "../h2/_fusion-welt.js";
import { warteschlangeBild } from "../../modules/diagnose/warteschlange.js";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const bytes = (x) => new TextEncoder().encode(JSON.stringify(x)).length;
async function laden(W, P, tabelle = []) {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls); vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => { if (bytes(z.details ?? null) > 65536) throw new Error("zu groß"); tabelle.push(z); } }));
  const S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
  return S;
}
const file = (P) => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");

describe("MAJ-1 · 250 conflits, ueberschrieben plein", () => {
  it("rien ne part, l'entrée reste en file, KOLLEGE-249 n'est pas perdu", async () => {
    const W = welt(), P = platte(), tabelle = [];
    const K = "state:maj1";
    const f = (c) => Object.fromEntries(Array.from({ length: 250 }, (_, i) => ["f" + i, c + i]));
    W.legeAn(K, f("ALT-"), 1000); W.fremdSchreibt(K, f("KOLLEGE-"), 2000);
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify(f("MEINS-")), ts: 5000, grund: "netz", erw: { da: true, v: 1 } } }));
    P.ls.setItem("ausstand:basis", JSON.stringify({ [K]: JSON.stringify(f("ALT-")) }));
    P.voll("ausstand:ueberschrieben");
    const S = await laden(W, P, tabelle);
    await S.ausstandSenden(); await S.spurNachholen();
    expect(W.wert(K).f249, "le serveur garde la valeur du collègue").toBe("KOLLEGE-249");
    expect(file(P)[K], "l'entrée reste en file").toBeTruthy();
    expect(JSON.stringify(tabelle)).not.toContain("ausstand_automatisch_zusammengefuehrt");
  });
});

// une fusion dont la trace ENTIÈRE dépasse 64 Kio, chaque valeur restant sous VERLAUF_WERT_GRENZE
function grosseFusion(W, P, K) {
  const f = (c) => Object.fromEntries(["a", "b", "c", "d", "e"].map((x) => [x, c + x + "-".repeat(15000)]));
  W.legeAn(K, f("ALT-"), 1000); W.fremdSchreibt(K, f("KOLLEGE-"), 2000);
  P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify(f("MEINS-")), ts: 5000, grund: "netz", erw: { da: true, v: 1 } } }));
  P.ls.setItem("ausstand:basis", JSON.stringify({ [K]: JSON.stringify(f("ALT-")) }));
  P.voll("ausstand:ueberschrieben");
}
describe("m1 · trace > 64 Kio", () => {
  it("garée sous spur_zu_gross, affichée dans la Tafel, jamais comptée comme boucle", async () => {
    const W = welt(), P = platte();
    const K = "state:m1gross";
    grosseFusion(W, P, K);
    const S = await laden(W, P);
    for (let i = 0; i < 7; i++) await S.ausstandSenden();
    const e = file(P)[K];
    expect(e, "l'entrée reste en file").toBeTruthy();
    expect(e.geparkt && e.geparkt.ursache).toBe("spur_zu_gross");
    expect(JSON.parse(P.ls.getItem("ausstand:fusionen") || "{}")[K], "pas une boucle").toBeUndefined();
    expect(W.wert(K).a.startsWith("KOLLEGE-")).toBe(true);
    const z = warteschlangeBild(P.ls, null).zeilen.find((x) => x.quelle === "ausstand:schreiben" && x.key === K);
    expect(z.grund).toContain("spur_zu_gross");
  });
  it("seules les fusions ABOUTIES comptent", async () => {
    const W = welt(), P = platte();
    const K = "state:m1zaehlen";
    grosseFusion(W, P, K);
    P.ls.setItem("ausstand:fusionen", JSON.stringify({ [K]: { ts: 5000, n: 2 } }));
    const S = await laden(W, P);
    await S.ausstandSenden();
    expect(JSON.parse(P.ls.getItem("ausstand:fusionen"))[K].n, "une fusion qui ne part pas ne compte pas").toBe(2);
  });
});

describe("m2 · ausstandBestaetigen sur une entrée non retenue", () => {
  it("rend false et garde le compte de boucle", async () => {
    const W = welt(), P = platte();
    const K = "state:m2";
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: "{\"a\":1}", ts: 77, grund: "netz" } }));
    P.ls.setItem("ausstand:fusionen", JSON.stringify({ [K]: { ts: 77, n: 4 } }));
    const S = await laden(W, P);
    expect(S.ausstandBestaetigen(K)).toBe(false);
    expect(JSON.parse(P.ls.getItem("ausstand:fusionen"))[K]).toEqual({ ts: 77, n: 4 });
  });
});

describe("m3 · la ligne de l'arrêt de boucle", () => {
  it("nachher = geparkt", async () => {
    const W = welt(), P = platte(), tabelle = [];
    const K = "state:m3";
    const E = { json: JSON.stringify({ a: 1, b: "meins" }), ts: 4242, grund: "kollision", erw: { da: true, v: 1 } };
    const S = await laden(W, P, tabelle);
    W.legeAn(K, { a: 1, b: "s0" }, 1000);
    for (let i = 0; i < 8; i++) { W.fremdSchreibt(K, { a: 1, b: "server " + i }, 1000 + i); P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: E })); await S.ausstandSenden(); }
    await S.spurNachholen();
    const z = tabelle.find((x) => x.aktion === "ausstand_schleife_gestoppt");
    expect(z, "la ligne existe").toBeTruthy();
    expect(z.nachher).toBe("geparkt");
  });
});

describe("m4 · journal", () => {
  it("clé neuve : l'ancien journal (tableau) n'est ni lu ni écrasé", async () => {
    const W = welt(), P = platte();
    const alt = JSON.stringify([{ ev: "eingereiht", key: "state:alt", am: 1 }]);
    P.ls.setItem("ausstand:journal", alt);
    const S = await laden(W, P);
    await S.sSet("state:neu", { x: 1 });
    expect(P.ls.getItem("ausstand:journal"), "l'ancienne clé n'est jamais réécrite (tour 4 · mi-6 : purgée)").toBeNull();
    expect(P.ls.getItem("ausstand:journal2")).toContain("state:neu");
    expect(S.ausstandJournal().map((z) => z.key)).not.toContain("state:alt");
  });
  it("borne : jamais plus de 500 lignes", async () => {
    const W = welt(), P = platte();
    const S = await laden(W, P);
    for (let i = 0; i < 700; i++) await S.sSet("state:b" + (i % 5), { i });
    const roh = P.ls.getItem("ausstand:journal2") || "";
    expect(roh.split("\n").filter(Boolean).length).toBeLessThanOrEqual(500);
    expect(S.ausstandJournal().length).toBeLessThanOrEqual(500);
    expect(S.ausstandJournal().at(-1).key).toBe("state:b4");
  });
  it("une lecture et une écriture du journal par écriture de saisie ; eingereiht avant l'envoi", async () => {
    const W = welt(), P = platte(); let lu = 0, ecrit = 0;
    const get = P.ls.getItem, set = P.ls.setItem;
    P.ls.getItem = (k) => { if (k === "ausstand:journal2") lu++; return get(k); };
    P.ls.setItem = (k, v) => { if (k === "ausstand:journal2") ecrit++; return set(k, v); };
    const S = await laden(W, P);
    for (let i = 0; i < 300; i++) await S.sSet("state:k" + (i % 7), { i });
    expect(ecrit, "écritures").toBeLessThanOrEqual(301);
    expect(lu, "lectures").toBeLessThanOrEqual(301);
    // l'onglet meurt pendant la requête : « eingereiht » est déjà sur le disque
    W.haenge();
    void S.sSet("state:mort", { x: 2 });
    await new Promise((r) => setTimeout(r, 20));
    expect(get("ausstand:journal2")).toContain("\"ev\":\"eingereiht\",\"am\"");
    expect(get("ausstand:journal2").split("\n").filter(Boolean).map((l) => JSON.parse(l)).some((z) => z.ev === "eingereiht" && z.key === "state:mort")).toBe(true);
    W.heile();
    // et rien ne se perd : la dernière écriture en ligne a son « gesendet » au journal
    const j = S.ausstandJournal().filter((z) => z.key === "state:k5");
    expect(j.at(-1).ev).toBe("gesendet");
    expect(j.at(-2).ev).toBe("eingereiht");
  });
});

describe("m5 · rétablissement depuis le Papierkorb", () => {
  it("ligne « wiederhergestellt » au journal de la clé", async () => {
    const W = welt(), P = platte();
    const K = "state:m5";
    P.ls.setItem("ausstand:papierkorb", JSON.stringify({ [K]: [{ json: "{\"a\":1}", ts: 9, grund: "verweigert", verworfenAm: 10, verworfenGrund: "test" }] }));
    const S = await laden(W, P);
    const r = await S.ausstandWiederherstellen(K, "Diagnose");
    expect(r.ok).toBe(true);
    expect(S.ausstandJournal().some((z) => z.ev === "wiederhergestellt" && z.key === K)).toBe(true);
  });
});
