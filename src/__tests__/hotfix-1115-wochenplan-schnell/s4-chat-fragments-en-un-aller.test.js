// ============================================================
//  HOTFIX 15.11.2026 · lenteur A1 — LA CHAÎNE DES LECTURES UNITAIRES DU CHAT.
//  Journal prod : 15 à 21 kv_zeilen_lesen UNITAIRES en série (≈ 400 ms chacun)
//  à chaque ouverture au téléphone. Forme dans le code : « un sGet attendu par
//  fragment du fil » (chat/repository.js, quatre portes : alsGelesen,
//  lesungZuruecknehmen, nachrichtBearbeiten, nachrichtZuruecknehmen).
//  Team (TeamFil.jsx l.90) et DispoChatFaeden appellent alsGelesen à
//  l'ouverture du fil actif : un fil de chantier à 18 fragments = 18 allers.
//   ① alsGelesen, tout est déjà lu : UN aller groupé, aucun sGet de fil, aucune écriture ;
//   ② alsGelesen, 2 fragments portent du non-lu : UN aller groupé, puis la porte
//      relit par sGet ces 2 fragments seulement et les écrit (relecture avant écriture gardée) ;
//   ③ lesungZuruecknehmen : seuls les fragments qui portent ma quittance sont relus ;
//   ④ correction / retrait : seul le fragment qui porte la bulle est relu ;
//   ⑤ la lecture groupée tombe : le repli clé par clé, même résultat.
//  ROUGE SANS LE FIX : ① compte 18 sGet en série. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const N = 17;   // fragments en plus du fil demandé
const st = vi.hoisted(() => ({ daten: new Map(), get: [], viele: [], set: [], inFlug: 0, max: 0, vieleFaellt: false }));
vi.mock("../../lib/storage.js", async (orig) => {
  const o = await orig();
  const warte = () => new Promise((r) => setTimeout(r, 5));
  const kopie = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)));
  return { ...o, DEMO: false,
    sGet: async (k, fb) => { st.get.push(k); st.inFlug++; st.max = Math.max(st.max, st.inFlug); await warte(); st.inFlug--; if (k === "plan:index") return ["09.11-15.11.26"]; return st.daten.has(k) ? kopie(st.daten.get(k)) : fb; },
    sGetViele: async (keys, fb) => { st.viele.push([...keys]); await warte(); if (st.vieleFaellt && keys[0] !== "plan:index") throw new Error("réseau"); return Object.fromEntries(keys.map((k) => [k, k === "plan:index" ? ["09.11-15.11.26"] : st.daten.has(k) ? kopie(st.daten.get(k)) : fb])); },
    sSet: async (k, v) => { st.set.push(k); st.daten.set(k, kopie(v)); return { version: 2 }; },
    aufSchreiben: () => () => {} };
});
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), backendFuer: () => "kv", chatBilanzServer: () => false }));
vi.mock("../../modules/chat/logic.js", async (orig) => { const o = await orig(); return { ...o, istBaustellenFaden: (k) => /^b_/.test(String(k)), baustelleFragmentIds: (w, k) => Array.from({ length: N }, (_, i) => k.replace(/_b\d+$/, "_b" + (i + 2))) }; });
vi.mock("../../data/repositories/planung.js", async (orig) => ({ ...(await orig()), planBasis: () => ({ blocks: [] }) }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => null }));

const ICH = "ma-ich";
let konv, K, repo;
const fil = (i) => konv.replace(/_b\d+$/, "_b" + i);
const bulle = (id, gelesenVon = [ICH], vonId = "ma-andere") => ({ id, vonId, vonName: "Kollege Muster", text: "Text " + id, ts: "2026-11-15T08:00:00.000Z", gelesenVon });
const konvGets = () => st.get.filter((k) => k.startsWith("chat:konv:"));

beforeEach(async () => {
  vi.resetModules();
  Object.assign(st, { get: [], viele: [], set: [], inFlug: 0, max: 0, vieleFaellt: false }); st.daten.clear();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const { slug } = await import("../../lib/format.js");
  konv = "b_" + slug("09.11-15.11.26") + "_b1";
  const m = await import("../../modules/chat/repository.js");
  repo = m.chatRepository; K = m.CHAT_KONV_KEY;
  for (let i = 1; i <= N + 1; i++) st.daten.set(K(fil(i)), { messages: [bulle("n" + i)] });
});

describe("hotfix 15.11 · A1 — les fragments d'un fil se lisent en un aller", () => {
  it("① alsGelesen, tout déjà lu : un aller groupé, aucun sGet de fil, aucune écriture", async () => {
    await repo.alsGelesen(konv, ICH);
    expect(konvGets(), "sGet de fil en série").toEqual([]);
    expect(st.viele.filter((ks) => ks.some((k) => k.startsWith("chat:konv:"))).map((ks) => ks.length)).toEqual([N + 1]);
    expect(st.set).toEqual([]);
  });

  it("② alsGelesen, 2 fragments à marquer : la porte relit ces 2-là par sGet et les écrit, eux seuls", async () => {
    st.daten.set(K(fil(4)), { messages: [bulle("n4", [])] });
    st.daten.set(K(fil(9)), { messages: [bulle("n9", ["ma-dritte"]), bulle("m9", [], ICH)] });
    await repo.alsGelesen(konv, ICH);
    expect(konvGets()).toEqual([K(fil(4)), K(fil(9))]);
    expect(st.set).toEqual([K(fil(4)), K(fil(9))]);
    expect(st.daten.get(K(fil(4))).messages[0].gelesenVon).toEqual([ICH]);
    expect(st.daten.get(K(fil(9))).messages[0].gelesenVon).toEqual(["ma-dritte", ICH]);
    expect(st.daten.get(K(fil(9))).messages[1].gelesenVon).toEqual([]);   // ma propre bulle ne se quittance pas
  });

  it("③ lesungZuruecknehmen : seuls les fragments qui portent ma quittance sont relus et écrits", async () => {
    for (let i = 1; i <= N + 1; i++) if (i !== 3 && i !== 12) st.daten.set(K(fil(i)), { messages: [bulle("n" + i, ["ma-dritte"])] });
    const r = await repo.lesungZuruecknehmen(konv, ICH);
    expect(r.entfernt).toBe(2);
    expect(konvGets()).toEqual([K(fil(3)), K(fil(12))]);
    expect(st.set).toEqual([K(fil(3)), K(fil(12))]);
    expect(st.daten.get(K(fil(3))).messages[0].gelesenVon).toEqual([]);
  });

  //  20.11 (bombe de date) : la façade juge « archiviert » sur l'horloge RÉELLE
  //  (konvArchiviert(konvId, undefined, { nachtGnade: true }) — `jetzt` n'y entre pas).
  //  Le fil de la KW 09.11-15.11 est fermé depuis le 17.11 : la correction rendait
  //  { verboten: "archiviert" }. L'horloge du banc est figée au `jetzt` du banc
  //  (Date seulement : les setTimeout du faux stockage restent réels).
  afterEach(() => { vi.useRealTimers(); });
  it("④ correction et retrait : seul le fragment qui porte la bulle est relu", async () => {
    const jetzt = new Date("2026-11-15T08:05:00.000Z");
    vi.useFakeTimers({ now: jetzt, toFake: ["Date"] });
    st.daten.set(K(fil(15)), { messages: [bulle("meine", [], ICH)] });
    const b = await repo.nachrichtBearbeiten(konv, "meine", { text: "korrigiert", michId: ICH, jetzt });
    expect(b && b.msg && b.msg.text).toBe("korrigiert");
    expect(konvGets()).toEqual([K(fil(15))]);
    st.get.length = 0;
    const z = await repo.nachrichtZuruecknehmen(konv, "meine", { michId: ICH, grund: "falscher Faden", jetzt });
    expect(z && z.msg && z.msg.zurueckgezogen).toBe(true);
    expect(konvGets()).toEqual([K(fil(15))]);
    st.get.length = 0;
    // une bulle inconnue : aucune relecture unitaire, le refus d'avant
    await repo.nachrichtBearbeiten(konv, "gibt-es-nicht", { text: "x", michId: ICH, jetzt }).catch(() => null);
    expect(konvGets()).toEqual([]);
  });

  it("⑤ la lecture groupée tombe : repli clé par clé, même résultat", async () => {
    st.vieleFaellt = true;
    st.daten.set(K(fil(4)), { messages: [bulle("n4", [])] });
    await repo.alsGelesen(konv, ICH);
    expect(st.set).toEqual([K(fil(4))]);
    expect(st.daten.get(K(fil(4))).messages[0].gelesenVon).toEqual([ICH]);
    expect(st.max, "le repli part ensemble, pas en série").toBeGreaterThan(1);
  });
});
