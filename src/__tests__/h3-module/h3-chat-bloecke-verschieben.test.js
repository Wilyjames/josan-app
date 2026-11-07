// ============================================================
//  H3 · AUDIT PROD (06.11.2026), lot « écritures automatiques des modules »
//  — chat/repository.js `bloeckeVerschieben` : UN FIL QU'ON N'A PAS LU AVEC
//  CERTITUDE N'EST JAMAIS VIDÉ.
//
//  Le déclencheur : dupliquer un Kasten qui n'est pas le dernier (App.jsx,
//  `dupGespeichert.then(... chatRepository.bloeckeVerschieben(week.tag,bi+1))`),
//  sans confirmation. Avant : `sGet(von, null)` rend le repli `null` quand la
//  lecture tombe, rien n'est copié, puis `sSet(von, null)` détruit le fil, et
//  l'index est réécrit comme si le fil avait suivi. Même faute que H1.3 du
//  hotfix des cascades ; même motif : la certitude se lit à la porte du
//  magasin (`frischGelesen` : le serveur a répondu ; `leseFehlerFuer` : la
//  lecture est tombée). Un seul fil incertain arrête TOUT le déplacement
//  avant sa première écriture : aucun fil touché, index intact.
//  Ce banc ne parle à aucun serveur : un faux `window.storage` (mode équipe),
//  `supabase` simulé. Données inventées.
// ============================================================
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { chatRepository, CHAT_KONV_KEY, CHAT_VERSCHIEBEN_UNSICHER } = await import("../../modules/chat/repository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");
const { frageHostSetzen } = await import("../../lib/frage.js");
const { CHAT_VERSCHIEBEN_TITEL } = await import("../../modules/chat/repository.js");
const { slug } = await import("../../lib/format.js");

const TAG = "2026-11-23";
const SL = slug(TAG);
const f0 = `b_${SL}_b0`, f2 = `b_${SL}_b2`, f3 = `b_${SL}_b3`;
const f4 = `b_${SL}_b4`;
const SERVER = new Map();
let GESCHRIEBEN = [];
let KAPUTT_LESEN = new Set();
let KAPUTT_SCHREIBEN = new Set();
let ABGELAUFEN = new Set();
let FRAGEN = []; let hostAb = null;
let echterWindow;
const lies = (k) => { const r = SERVER.get(k); return r ? JSON.parse(r.value) : undefined; };
const setz = (k, v) => SERVER.set(k, { value: JSON.stringify(v), version: 1 });

beforeEach(() => {
  setDemo(false); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  SERVER.clear(); GESCHRIEBEN = []; KAPUTT_LESEN = new Set(); KAPUTT_SCHREIBEN = new Set(); ABGELAUFEN = new Set();
  FRAGEN = []; hostAb = frageHostSetzen((e) => FRAGEN.push(e));   // l'hôte de la boîte, comme FrageHost à la racine de l'app
  try { _leseFehlerVergessen(); } catch { /* rien */ }
  setVerlaufAkteur({ name: "Sarah Kim", drole: "master" });
  echterWindow = globalThis.window;
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      get: async (key) => {
        if (KAPUTT_LESEN.has(key)) throw Object.assign(new Error("Netzabbruch (Bank): " + key), { status: 503 });
        if (ABGELAUFEN.has(key)) throw Object.assign(new Error("JWT expired (Bank): " + key), { status: 401 });
        const r = SERVER.get(key);
        return r ? { value: r.value, version: r.version } : null;
      },
      set: async (key, json) => {
        if (KAPUTT_SCHREIBEN.has(key)) throw Object.assign(new Error("Netzabbruch (Bank): " + key), { status: 503 });
        GESCHRIEBEN.push(key);
        const v = ((SERVER.get(key) || {}).version || 0) + 1;
        if (json == null || json === "null") SERVER.delete(key); else SERVER.set(key, { value: json, version: v });
        return { version: v };
      },
    } };
  setz("state:chatindex", [f0, f2, f3]);
  setz(CHAT_KONV_KEY(f0), [{ von: "A", text: "Fil d'Alpha" }]);
  setz(CHAT_KONV_KEY(f2), [{ von: "G", text: "Fil de Gamma" }]);
  setz(CHAT_KONV_KEY(f3), [{ von: "D", text: "Fil de Delta" }]);
});
afterEach(() => {
  globalThis.window = echterWindow; setVerlaufAkteur(null); sitzungWiederDa(); if (hostAb) hostAb();
  try { _leseFehlerVergessen(); } catch { /* rien */ }
});

describe("H3 chat · bloeckeVerschieben — « absent » n'est pas « lecture tombée »", () => {
  it("① un fil à déplacer est lu en échec : refus nommé AVANT toute écriture ; fils et index intacts", async () => {
    KAPUTT_LESEN.add(CHAT_KONV_KEY(f2));
    const e = await chatRepository.bloeckeVerschieben(TAG, 2).then(() => null, (x) => x);
    expect(lies(CHAT_KONV_KEY(f2)), "le fil illisible n'est PAS vidé").toEqual([{ von: "G", text: "Fil de Gamma" }]);
    expect(GESCHRIEBEN.filter((k) => k.startsWith("chat:konv:")), "aucun fil touché").toEqual([]);
    expect(GESCHRIEBEN, "l'index n'est pas réécrit").not.toContain("state:chatindex");
    expect(lies("state:chatindex")).toEqual([f0, f2, f3]);
    expect(e, "le déplacement s'arrête, et le dit").toBeTruthy();
    expect(typeof CHAT_VERSCHIEBEN_UNSICHER, "le refus est exporté").toBe("string");
    expect(String(e && e.message)).toContain(CHAT_VERSCHIEBEN_UNSICHER);
  });
  it("② la source ne se vide qu'APRÈS l'écriture de sa cible", async () => {
    KAPUTT_SCHREIBEN.add(CHAT_KONV_KEY(f4));   // la cible de Delta (b3 → b4)
    await chatRepository.bloeckeVerschieben(TAG, 2).then(() => null, (x) => x);
    expect(lies(CHAT_KONV_KEY(f3)), "la cible n'a pas pris : la source garde son fil").toEqual([{ von: "D", text: "Fil de Delta" }]);
    expect(lies("state:chatindex"), "l'index n'a pas bougé").toEqual([f0, f2, f3]);
  });
  it("③ témoin : tout est lisible — chaque fil suit son Kasten, Alpha ne bouge pas", async () => {
    const n = await chatRepository.bloeckeVerschieben(TAG, 2);
    expect(n).toBe(2);
    expect(lies(CHAT_KONV_KEY(`b_${SL}_b3`))).toEqual([{ von: "G", text: "Fil de Gamma" }]);
    expect(lies(CHAT_KONV_KEY(f4))).toEqual([{ von: "D", text: "Fil de Delta" }]);
    expect(lies(CHAT_KONV_KEY(f2)) ?? null, "b2 libéré pour le Kasten dupliqué").toBeNull();
    expect(lies(CHAT_KONV_KEY(f0))).toEqual([{ von: "A", text: "Fil d'Alpha" }]);
    expect(lies("state:chatindex")).toEqual([f0, `b_${SL}_b3`, f4]);
  });
  it("④ témoin : une source que le serveur dit ABSENTE ne bloque rien et ne réécrit pas sa cible", async () => {
    SERVER.delete(CHAT_KONV_KEY(f2));
    const n = await chatRepository.bloeckeVerschieben(TAG, 2);
    expect(n).toBe(2);
    expect(lies(CHAT_KONV_KEY(f4))).toEqual([{ von: "D", text: "Fil de Delta" }]);
    expect(lies(CHAT_KONV_KEY(`b_${SL}_b3`)) ?? null, "rien n'est inventé pour le fil absent").toBeNull();
    expect(lies("state:chatindex")).toEqual([f0, `b_${SL}_b3`, f4]);
  });
});

describe("H3 chat · tour 3 — l'index aussi ; et le refus s'ANNONCE", () => {
  it("⑤ l'INDEX est lu en échec (l'onglet garde une copie ancienne) : rien n'est écrit, les entrées des autres restent", async () => {
    const neu = `b_${slug("2026-11-30")}_b0`;
    setz("state:chatindex", [f0, f2, f3, neu]);     // le serveur, à jour : un collègue a ouvert un fil
    setz(CHAT_KONV_KEY(neu), [{ von: "K", text: "Fil d'un collègue" }]);
    MEM["state:chatindex"] = [f0, f2, f3];          // la copie de l'onglet, d'avant
    KAPUTT_LESEN.add("state:chatindex");
    const e = await chatRepository.bloeckeVerschieben(TAG, 2).then(() => null, (x) => x);
    expect(String(e && e.message)).toContain("Verschieben abgebrochen");
    expect(GESCHRIEBEN, "ni fil ni index").toEqual([]);
    expect(lies("state:chatindex")).toEqual([f0, f2, f3, neu]);
  });
  it("⑤ session expirée (401) sur l'INDEX, copie ancienne dans l'onglet : refus, rien n'est écrit", async () => {
    const neu = `b_${slug("2026-11-30")}_b0`;
    setz("state:chatindex", [f0, f2, f3, neu]);
    MEM["state:chatindex"] = [f0, f2, f3];
    ABGELAUFEN.add("state:chatindex");
    const e = await chatRepository.bloeckeVerschieben(TAG, 2).then(() => null, (x) => x);
    expect(e && e.verweigert).toBe(true);
    expect(GESCHRIEBEN).toEqual([]);
    expect(lies("state:chatindex")).toEqual([f0, f2, f3, neu]);
  });
  it("⑤ session expirée (401) sur un fil : refus, rien n'est écrit", async () => {
    ABGELAUFEN.add(CHAT_KONV_KEY(f3));
    const e = await chatRepository.bloeckeVerschieben(TAG, 2).then(() => null, (x) => x);
    expect(e && e.verweigert).toBe(true);
    expect(GESCHRIEBEN).toEqual([]);
  });
  it("⑥ le refus s'ANNONCE une fois, par la boîte de l'app : ce qui n'est pas parti, et « Erneut versuchen »", async () => {
    KAPUTT_LESEN.add(CHAT_KONV_KEY(f2));
    const e = await chatRepository.bloeckeVerschieben(TAG, 2).then(() => null, (x) => x);
    expect(e && e.angekuendigt, "l'erreur porte la marque : un appelant ne la redit pas").toBe(true);
    expect(FRAGEN.map((q) => q.titel)).toEqual([CHAT_VERSCHIEBEN_TITEL]);
    expect(FRAGEN[0].text).toMatch(/NICHT verschoben.*nichts gelöscht.*erneut versuchen/s);
    expect(FRAGEN[0].okLabel).toBe("Erneut versuchen");
    // tour 4 : « der folgenden Kästen » — la boîte NOMME le Kasten resté en place
    expect(FRAGEN[0].details).toContain(f2);
    expect(FRAGEN[0].details).not.toContain(f3);
  });
  it("⑥ « Erneut versuchen », la lecture revenue : le même déplacement passe", async () => {
    KAPUTT_LESEN.add(CHAT_KONV_KEY(f2));
    await chatRepository.bloeckeVerschieben(TAG, 2).catch(() => null);
    KAPUTT_LESEN.clear();
    FRAGEN[0].aufloesen(true);
    await vi.waitFor(() => expect(lies("state:chatindex")).toEqual([f0, `b_${SL}_b3`, f4]));
    expect(lies(CHAT_KONV_KEY(f4))).toEqual([{ von: "D", text: "Fil de Delta" }]);
  });
  it("⑥ « Später » : rien ne repart, rien n'est écrit", async () => {
    KAPUTT_LESEN.add(CHAT_KONV_KEY(f2));
    await chatRepository.bloeckeVerschieben(TAG, 2).catch(() => null);
    KAPUTT_LESEN.clear();
    FRAGEN[0].aufloesen(false);
    await new Promise((r) => setTimeout(r, 20));
    expect(GESCHRIEBEN).toEqual([]);
  });
  it("⑥ témoin : un déplacement réussi ne pose aucune question", async () => {
    await chatRepository.bloeckeVerschieben(TAG, 2);
    expect(FRAGEN).toEqual([]);
  });
});

describe("H3 chat · tour 5 — l'index n'est pas un Kasten", () => {
  it("⑦ l'INDEX lu en échec : la boîte ne présente pas « state:chatindex » comme un Kasten, elle dit que la liste elle-même manque", async () => {
    KAPUTT_LESEN.add("state:chatindex");
    const e = await chatRepository.bloeckeVerschieben(TAG, 2).then(() => null, (x) => x);
    expect(e && e.verweigert).toBe(true);
    expect(GESCHRIEBEN).toEqual([]);
    expect(FRAGEN.length).toBe(1);
    expect(FRAGEN[0].details).not.toMatch(/Betroffene Kästen: state:chatindex/);
    expect(FRAGEN[0].details).toMatch(/Betroffene Kästen: unbekannt — die Kastenliste \(Index\) selbst war nicht lesbar/);
  });
  it("⑦ témoin : un fil tombé reste nommé, sans mention de l'index", async () => {
    KAPUTT_LESEN.add(CHAT_KONV_KEY(f3));
    await chatRepository.bloeckeVerschieben(TAG, 2).catch(() => null);
    expect(FRAGEN[0].details).toMatch(new RegExp("^Betroffene Kästen: " + f3));
    expect(FRAGEN[0].details).not.toContain("unbekannt");
  });
});
