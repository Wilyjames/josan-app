// ============================================================
//  H2-bis · TOUR 4 (06.11.2026) — le rejet de 2097587ee (sondes S1-S8 du relecteur, en bancs).
//   MA-1 · sans copie locale, une trace qui ne peut pas partir ENTIÈRE (> 200 conflits, une valeur
//          > VERLAUF_WERT_GRENZE, ou > 65 536 octets mesurés comme jsonb::text) est garée
//          `spur_zu_gross` au premier tour, et le parcage est dit (journal + Verlauf). Bord à 64 Kio.
//   mi-1 · un remplacement : une lecture et une écriture du journal par sSet.
//   mi-2 · journal2 sans fin de ligne : réparé avant l'ajout.
//   mi-3 · « gesendet » rejoint le disque (délai borné) ; verworfen / geparkt tout de suite.
//   mi-4 · le nom de la personne n'est jamais en clair au journal.
//   mi-5 · après ausstandBestaetigen, une entrée spur_zu_gross part (la décision tient).
//   mi-6 · l'ancienne clé `ausstand:journal` est purgée.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { welt, platte, NETZ } from "../h2/_fusion-welt.js";
import { warteschlangeBild } from "../../modules/diagnose/warteschlange.js";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const bytes = (x) => new TextEncoder().encode(JSON.stringify(x)).length;
// la table mesure octet_length(details::jsonb::text) : une espace après ':' et ',' hors chaînes
const pgBytes = (x) => new TextEncoder().encode(JSON.stringify(x).replace(/("(?:[^"\\]|\\.)*")|([:,])/g, (m, s, p) => (s ? s : p + " "))).length;
async function laden(W, P, tabelle = [], mess = pgBytes) {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls); vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => { if (mess(z.details ?? null) > 65536) throw new Error("zu groß"); tabelle.push(z); } }));
  const S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
  return S;
}
const file = (P) => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
const disque = (P) => (P.ls.getItem("ausstand:journal2") || "").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
// n conflits ; la longueur du champ i est laenge(i)
function fusion(W, P, K, n, laenge) {
  const L = typeof laenge === "function" ? laenge : () => laenge;
  const f = (c) => Object.fromEntries(Array.from({ length: n }, (_, i) => ["f" + i, c + i + "-".repeat(L(i))]));
  W.legeAn(K, f("ALT-"), 1000); W.fremdSchreibt(K, f("KOLLEGE-"), 2000);
  P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify(f("MEINS-")), ts: 5000, grund: "netz", erw: { da: true, v: 1 } } }));
  P.ls.setItem("ausstand:basis", JSON.stringify({ [K]: JSON.stringify(f("ALT-")) }));
  P.voll("ausstand:ueberschrieben");
}
function gareeEtDite(P, K, tabelle) {
  const e = file(P)[K];
  expect(e, "l'entrée reste en file").toBeTruthy();
  expect(e.geparkt && e.geparkt.ursache, "garée spur_zu_gross").toBe("spur_zu_gross");
  expect(P.ls.getItem("ausstand:fusionen"), "pas une boucle").toBeNull();
  expect(disque(P).some((z) => z.ev === "geparkt" && z.key === K && z.motiv === "spur_zu_gross"), "ligne au journal").toBe(true);
  const v = tabelle.find((z) => z.aktion === "ausstand_spur_zu_gross" && z.ref === K);
  expect(v && v.nachher, "ligne au Verlauf").toBe("geparkt");
  expect(JSON.stringify(v.details)).not.toContain("KOLLEGE");
  expect(warteschlangeBild(P.ls, null).zeilen.find((x) => x.quelle === "ausstand:schreiben" && x.key === K).grund).toContain("spur_zu_gross");
}

describe("MA-1 · la trace ne peut pas partir entière : garée au premier tour", () => {
  it("S1 · 250 conflits, 20 tours", async () => {
    const W = welt(), P = platte(), tabelle = []; const K = "state:s1"; fusion(W, P, K, 250, 0);
    const S = await laden(W, P, tabelle);
    for (let i = 0; i < 20; i++) await S.ausstandSenden();
    await S.spurNachholen();
    gareeEtDite(P, K, tabelle);
    expect(W.wert(K).f249).toBe("KOLLEGE-249");
  });
  it("S2 · une valeur de 25 000 signes, 20 tours", async () => {
    const W = welt(), P = platte(), tabelle = []; const K = "state:s2"; fusion(W, P, K, 1, 25000);
    const S = await laden(W, P, tabelle);
    for (let i = 0; i < 20; i++) await S.ausstandSenden();
    await S.spurNachholen();
    gareeEtDite(P, K, tabelle);
    expect(W.wert(K).f0.startsWith("KOLLEGE-")).toBe(true);
  });
  it("S3 · 200 conflits de 128 signes : sous 64 Kio compacte, au-delà en jsonb::text", async () => {
    const W = welt(), P = platte(), tabelle = []; const K = "state:s3"; fusion(W, P, K, 200, 128);
    const S = await laden(W, P, tabelle);
    for (let i = 0; i < 10; i++) await S.ausstandSenden();
    await S.spurNachholen();
    gareeEtDite(P, K, tabelle);
    expect(W.wert(K).f0.startsWith("KOLLEGE-")).toBe(true);
  });
});

describe("MA-1 · le bord de 64 Kio (jsonb::text)", () => {
  // étalonnage : 4 champs de 7000 signes, le champ f3 varie ; la trace croît de 2 octets par signe de f3
  async function messen(L3) {
    const W = welt(), P = platte(), tabelle = []; const K = "state:bord";
    fusion(W, P, K, 4, (i) => (i === 3 ? L3 : 7000));
    const S = await laden(W, P, tabelle, () => 0);
    await S.ausstandSenden();
    const z = tabelle.find((x) => x.aktion === "ausstand_automatisch_zusammengefuehrt");
    return pgBytes(z.details);
  }
  async function spielen(L3) {
    const W = welt(), P = platte(), tabelle = []; const K = "state:bord";
    fusion(W, P, K, 4, (i) => (i === 3 ? L3 : 7000));
    const S = await laden(W, P, tabelle);
    await S.ausstandSenden(); await S.spurNachholen();
    return { W, P, K, tabelle };
  }
  it("65 536 octets au plus : la fusion part, tracée entière ; un octet de plus : garée", async () => {
    const B = await messen(7000);
    expect(await messen(7001), "2 octets par signe").toBe(B + 2);
    const unten = 7000 + Math.floor((65536 - B) / 2), oben = 7000 + Math.floor((65536 - B) / 2) + 1;
    expect(oben).toBeLessThan(19000);
    const groesse = (L3) => B + 2 * (L3 - 7000);
    expect(groesse(unten)).toBeLessThanOrEqual(65536);
    expect(groesse(oben)).toBeGreaterThan(65536);
    expect(groesse(oben)).toBeLessThanOrEqual(65538);
    const a = await spielen(unten);
    expect(file(a.P)[a.K], "sous le bord : partie").toBeUndefined();
    expect(a.W.wert(a.K).f3.startsWith("MEINS-")).toBe(true);
    expect(JSON.stringify(a.tabelle.find((x) => x.aktion === "ausstand_automatisch_zusammengefuehrt").details)).toContain("KOLLEGE-3");
    const b = await spielen(oben);
    gareeEtDite(b.P, b.K, b.tabelle);
    expect(b.W.wert(b.K).f3.startsWith("KOLLEGE-")).toBe(true);
  });
});

describe("mi-1 · remplacement hors ligne", () => {
  it("50 sSet : au plus 50 lectures et 50 écritures du journal", async () => {
    const W = welt(), P = platte(); let lu = 0, ecrit = 0;
    const get = P.ls.getItem, set = P.ls.setItem;
    P.ls.getItem = (k) => { if (k === "ausstand:journal2") lu++; return get(k); };
    P.ls.setItem = (k, v) => { if (k === "ausstand:journal2") ecrit++; return set(k, v); };
    const S = await laden(W, P);
    W.wirf(NETZ());
    for (let i = 0; i < 50; i++) { try { await S.sSet("state:hl", { i }); } catch { /* hors ligne */ } }
    expect(ecrit).toBeLessThanOrEqual(50);
    expect(lu).toBeLessThanOrEqual(50);
    const j = disque(P).filter((z) => z.key === "state:hl");
    expect(j.filter((z) => z.ev === "ersetzt").length).toBe(49);
    expect(j.filter((z) => z.ev === "eingereiht").length).toBe(50);
  });
});

describe("mi-2 · journal2 sans fin de ligne", () => {
  it("la ligne suivante n'est pas perdue, et la borne tient", async () => {
    const W = welt(), P = platte(); P.ls.setItem("ausstand:journal2", "{\"ev\":\"eingereiht\",\"key\":\"state:x\"");
    const S = await laden(W, P);
    W.haenge(); void S.sSet("state:c", { x: 1 }); await new Promise((r) => setTimeout(r, 20));
    expect(disque(P).some((z) => z.key === "state:c" && z.ev === "eingereiht")).toBe(true);
  });
  it("sans aucun saut de ligne, le journal est quand même recoupé", async () => {
    const W = welt(), P = platte(); P.ls.setItem("ausstand:journal2", "x".repeat(300000));
    const S = await laden(W, P);
    for (let i = 0; i < 600; i++) await S.sSet("state:r" + (i % 3), { i });
    const roh = P.ls.getItem("ausstand:journal2");
    expect(roh.split("\n").filter(Boolean).length).toBeLessThanOrEqual(500);
    expect(roh).not.toContain("xxxx");
  });
});

describe("mi-3 · ce qui compte rejoint le disque", () => {
  it("verworfen tout de suite ; gesendet avec la prochaine écriture du journal, ou à pagehide (tour 5 : sans minuteur)", async () => {
    const W = welt(), P = platte(); const S = await laden(W, P);
    await S.sSet("state:g", { x: 1 });
    await new Promise((r) => setTimeout(r, 700));
    expect(disque(P).map((z) => z.ev + ":" + z.key), "aucune écriture différée hors d'un geste").not.toContain("gesendet:state:g");
    await S.sSet("state:h", { x: 1 });
    expect(disque(P).map((z) => z.ev + ":" + z.key)).toContain("gesendet:state:g");
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ "state:v": { json: "{\"x\":2}", ts: 7, grund: "verweigert" } }));
    expect((await S.ausstandVerwerfen("state:v", "test", null)).ok).toBe(true);
    expect(disque(P).map((z) => z.ev + ":" + z.key)).toContain("verworfen:state:v");
  });
});

describe("mi-4 · le nom de la personne", () => {
  it("jamais en clair au journal", async () => {
    const W = welt(), P = platte(); const K = "state:m5";
    P.ls.setItem("ausstand:papierkorb", JSON.stringify({ [K]: [{ json: "{\"a\":1}", ts: 9, grund: "verweigert", verworfenAm: 10, verworfenGrund: "test" }] }));
    const S = await laden(W, P);
    expect((await S.ausstandWiederherstellen(K, "Erika Mustermann")).ok).toBe(true);
    const z = S.ausstandJournal().find((x) => x.ev === "wiederhergestellt");
    expect(z).toBeTruthy();
    expect(P.ls.getItem("ausstand:journal2")).not.toContain("Erika");
    expect(JSON.stringify(S.ausstandJournal())).not.toContain("Mustermann");
    expect(z.motiv).toMatch(/^a-[0-9a-f]{16}$/);
  });
});

describe("mi-5 · après la décision, aucune valeur du collègue ne disparaît (tour 5 · B-1)", () => {
  it("spur_zu_gross puis ausstandBestaetigen : refusé, rien ne part, KOLLEGE reste au serveur", async () => {
    const W = welt(), P = platte(), tabelle = []; const K = "state:s8"; fusion(W, P, K, 5, 15000);
    const S = await laden(W, P, tabelle);
    await S.ausstandSenden();
    expect(file(P)[K].geparkt.ursache).toBe("spur_zu_gross");
    expect(S.ausstandBestaetigen(K)).toBe(false);
    await S.ausstandSenden(); await S.ausstandSenden(); await S.spurNachholen();
    expect(file(P)[K].geparkt.ursache, "toujours garée").toBe("spur_zu_gross");
    for (let i = 0; i < 5; i++) expect(W.wert(K)["f" + i].startsWith("KOLLEGE-" + i + "-")).toBe(true);
    expect(tabelle.some((z) => z.aktion === "ausstand_automatisch_zusammengefuehrt")).toBe(false);
  });
});

describe("mi-6 · l'ancienne clé", () => {
  it("purgée au premier passage, jamais lue", async () => {
    const W = welt(), P = platte();
    P.ls.setItem("ausstand:journal", JSON.stringify([{ ev: "eingereiht", key: "state:alt", am: 1 }]));
    const S = await laden(W, P);
    await S.sSet("state:neu", { x: 1 });
    expect(P.ls.getItem("ausstand:journal")).toBeNull();
    expect(S.ausstandJournal().map((z) => z.key)).not.toContain("state:alt");
  });
});

describe("mi-3 · pagehide vide la mémoire", () => {
  it("gesendet rejoint le disque quand la page se ferme", async () => {
    const W = welt(), P = platte(); const hoerer = {};
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("window", { storage: W.teamSpeicher, addEventListener: (t, f) => { hoerer[t] = f; } }); vi.stubGlobal("localStorage", P.ls); vi.resetModules();
    vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async () => {} }));
    const S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
    await S.sSet("state:p", { x: 1 });
    expect(disque(P).map((z) => z.ev + ":" + z.key)).not.toContain("gesendet:state:p");
    hoerer.pagehide();
    expect(disque(P).map((z) => z.ev + ":" + z.key)).toContain("gesendet:state:p");
  });
});
