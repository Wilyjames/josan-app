// ============================================================
//  H3 (chat) — `bloeckeVerschieben` NE DÉTRUIT PAS UN FIL QU'IL N'A PAS LU.
//
//  Défaut (ca85b48a4, repository.js l.1487-1491) : pour chaque fil à décaler,
//  `sGet` lisait l'ancienne clé ; si la lecture TOMBAIT (réseau, 408, 5xx),
//  `sGet` rendait le repli (`null`), rien n'était copié — et pourtant
//  `sSet(ancienne, null)` partait, puis l'index était réécrit. La conversation
//  entière disparaissait.
//
//  Règle tenue ici (fail-closed) : une lecture tombée ou incertaine (index ou
//  fil) annule TOUT le décalage — aucune écriture, l'index reste, le refus se
//  dit au journal. Une ancienne clé n'est vidée qu'après la copie réussie.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";

const WOCHE = "01.09-07.09.26";
const B1 = "b_01-09-07-09-26_b1";
const B2 = "b_01-09-07-09-26_b2";
const B3 = "b_01-09-07-09-26_b3";

let echt;
let daten;
let fallen;
let gesetzt;
let tot;       // clés dont la lecture rend un 401 (session morte)
let beimLesen; // crochet : appelé avant la réponse d'une lecture (lectures concurrentes)

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  try { localStorage.clear(); } catch { /* */ }
  _leseFehlerVergessen();
  setDemo(false);
  setVerlaufAkteur({ name: "Banc", rolle: "Administrator" });
  globalThis.window = globalThis.window || {};
  echt = globalThis.window.storage;
  daten = new Map();
  fallen = new Set();
  gesetzt = [];
  tot = new Set();
  beimLesen = null;
  globalThis.window.storage = {
    get: async (key) => {
      if (beimLesen) await beimLesen(key);
      if (tot.has(key)) throw Object.assign(new Error("JWT expired"), { status: 401 });
      if (fallen.has(key)) throw Object.assign(new Error("Lesen hat nicht geantwortet"), { status: 408 });
      return daten.has(key) ? { key, value: daten.get(key), version: 1 } : null;
    },
    set: async (key, json) => { gesetzt.push({ key, json }); daten.set(key, json); return { ok: true, version: 2 }; },
  };
});
afterEach(() => {
  globalThis.window.storage = echt;
  setVerlaufAkteur(null);
  setDemo(true);
  _leseFehlerVergessen();
});

const fadenSchreibungen = () => gesetzt.filter((s) => s.key.startsWith("chat:konv:") || s.key === "state:chatindex");

describe("H3 chat · bloeckeVerschieben fail-closed", () => {
  it("la lecture d'un fil TOMBE : rien n'est mis à null, l'index n'est pas réécrit", async () => {
    daten.set("state:chatindex", JSON.stringify([B1, B2]));
    daten.set(CHAT_KONV_KEY(B1), JSON.stringify({ messages: [{ id: "m1", text: "eins" }] }));
    daten.set(CHAT_KONV_KEY(B2), JSON.stringify({ messages: [{ id: "m2", text: "zwei" }] }));
    fallen.add(CHAT_KONV_KEY(B2));

    const n = await chatRepository.bloeckeVerschieben(WOCHE, 1);

    expect(n, "un décalage sur lecture tombée a été annoncé").toBe(0);
    expect(fadenSchreibungen(), "une écriture est partie sans lecture sûre").toEqual([]);
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B2))).messages[0].id).toBe("m2");
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B1))).messages[0].id).toBe("m1");
    expect(JSON.parse(daten.get("state:chatindex"))).toEqual([B1, B2]);
  });

  it("la lecture de l'INDEX tombe (repli du miroir) : aucun fil ne bouge", async () => {
    // l'onglet garde un index en mémoire ; le serveur ne répond pas
    MEM["state:chatindex"] = [B1];
    daten.set(CHAT_KONV_KEY(B1), JSON.stringify({ messages: [{ id: "m1", text: "eins" }] }));
    fallen.add("state:chatindex");

    const n = await chatRepository.bloeckeVerschieben(WOCHE, 1);

    expect(n).toBe(0);
    expect(fadenSchreibungen()).toEqual([]);
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B1))).messages[0].id).toBe("m1");
  });

  it("lectures sûres : le décalage se fait, le contenu suit, seule la clé de départ libérée est vidée", async () => {
    daten.set("state:chatindex", JSON.stringify([B1, B2]));
    daten.set(CHAT_KONV_KEY(B1), JSON.stringify({ messages: [{ id: "m1", text: "eins" }] }));
    daten.set(CHAT_KONV_KEY(B2), JSON.stringify({ messages: [{ id: "m2", text: "zwei" }] }));

    const n = await chatRepository.bloeckeVerschieben(WOCHE, 1);

    expect(n).toBe(2);
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B3))).messages[0].id).toBe("m2");
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B2))).messages[0].id).toBe("m1");
    expect(JSON.parse(daten.get("state:chatindex"))).toEqual([B2, B3]);
    // aucune clé n'est vidée AVANT que sa copie soit posée
    const nullAn = gesetzt.findIndex((s) => s.key === CHAT_KONV_KEY(B1) && s.json === "null");
    const kopieAn = gesetzt.findIndex((s) => s.key === CHAT_KONV_KEY(B2) && s.json && s.json.includes("m1"));
    expect(kopieAn).toBeGreaterThanOrEqual(0);
    if (nullAn >= 0) expect(nullAn).toBeGreaterThan(kopieAn);
  });

  it("un fil ABSENT sous un fil présent : la clé copiée est libérée, rien d'étranger n'y reste", async () => {
    daten.set("state:chatindex", JSON.stringify([B1, B2]));
    daten.set(CHAT_KONV_KEY(B2), JSON.stringify({ messages: [{ id: "m2", text: "zwei" }] }));

    const n = await chatRepository.bloeckeVerschieben(WOCHE, 1);

    expect(n).toBe(2);
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B3))).messages[0].id).toBe("m2");
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B2)) || "null"), "le fil de b1 (vide) hérite des messages de b2").toBe(null);
    // la clé de b1, lue absente, n'est pas écrite
    expect(gesetzt.some((s) => s.key === CHAT_KONV_KEY(B1))).toBe(false);
  });

  // -- tour 2 (relecture de 4aac70102) : 401 et lecture concurrente --------
  it("la lecture d'un fil rend un 401 (session morte) : B1 n'écrase pas B2, rien n'est écrit", async () => {
    daten.set("state:chatindex", JSON.stringify([B1, B2]));
    daten.set(CHAT_KONV_KEY(B1), JSON.stringify({ messages: [{ id: "m1", text: "eins" }] }));
    daten.set(CHAT_KONV_KEY(B2), JSON.stringify({ messages: [{ id: "m2", text: "zwei" }] }));
    tot.add(CHAT_KONV_KEY(B2));

    const n = await chatRepository.bloeckeVerschieben(WOCHE, 1);

    expect(n, "un décalage sur un 401 a été annoncé").toBe(0);
    expect(fadenSchreibungen(), "une écriture est partie après un 401").toEqual([]);
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B2))).messages[0].id, "le fil de B2 a été écrasé").toBe("m2");
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B1))).messages[0].id).toBe("m1");
    expect(daten.has(CHAT_KONV_KEY(B3))).toBe(false);
    expect(JSON.parse(daten.get("state:chatindex"))).toEqual([B1, B2]);
  });

  it("la lecture de l'INDEX rend un 401 : aucun fil ne bouge", async () => {
    MEM["state:chatindex"] = [B1];
    daten.set(CHAT_KONV_KEY(B1), JSON.stringify({ messages: [{ id: "m1", text: "eins" }] }));
    tot.add("state:chatindex");

    const n = await chatRepository.bloeckeVerschieben(WOCHE, 1);

    expect(n).toBe(0);
    expect(fadenSchreibungen()).toEqual([]);
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B1))).messages[0].id).toBe("m1");
  });

  it("une lecture CONCURRENTE réussie de la même clé n'efface pas l'échec : rien n'est écrit", async () => {
    daten.set("state:chatindex", JSON.stringify([B1, B2]));
    daten.set(CHAT_KONV_KEY(B1), JSON.stringify({ messages: [{ id: "m1", text: "eins" }] }));
    daten.set(CHAT_KONV_KEY(B2), JSON.stringify({ messages: [{ id: "m2", text: "zwei" }] }));
    fallen.add(CHAT_KONV_KEY(B2));
    // pendant la lecture de B1 (après l'échec de B2), un autre écran relit B2
    // avec succès : le Lesefehler de B2 est levé, sa version est connue.
    let nebenbei = false;
    beimLesen = async (key) => {
      if (key === CHAT_KONV_KEY(B1) && !nebenbei) {
        nebenbei = true;
        fallen.delete(CHAT_KONV_KEY(B2));
        await sGet(CHAT_KONV_KEY(B2), null);
      }
    };

    const n = await chatRepository.bloeckeVerschieben(WOCHE, 1);

    expect(n, "l'échec caché par la relecture concurrente a été ignoré").toBe(0);
    expect(fadenSchreibungen()).toEqual([]);
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B2))).messages[0].id, "le fil de B2 a été écrasé").toBe("m2");
    expect(JSON.parse(daten.get("state:chatindex"))).toEqual([B1, B2]);
  });

  it("une lecture CONCURRENTE réussie après un 401 (session revenue) ne cache pas le 401", async () => {
    daten.set("state:chatindex", JSON.stringify([B1, B2]));
    daten.set(CHAT_KONV_KEY(B1), JSON.stringify({ messages: [{ id: "m1", text: "eins" }] }));
    daten.set(CHAT_KONV_KEY(B2), JSON.stringify({ messages: [{ id: "m2", text: "zwei" }] }));
    tot.add(CHAT_KONV_KEY(B2));
    let nebenbei = false;
    beimLesen = async (key) => {
      if (key === CHAT_KONV_KEY(B1) && !nebenbei) {
        nebenbei = true;
        tot.delete(CHAT_KONV_KEY(B2));
        await sGet(CHAT_KONV_KEY(B2), null);
      }
    };

    const n = await chatRepository.bloeckeVerschieben(WOCHE, 1);

    expect(n).toBe(0);
    expect(fadenSchreibungen()).toEqual([]);
    expect(JSON.parse(daten.get(CHAT_KONV_KEY(B2))).messages[0].id).toBe("m2");
  });
});
