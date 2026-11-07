// ------------------------------------------------------------
//  26.10.2026 · W2-DOKUMENTE — P05 à P09 de l'audit (ChatGPT, 26.10).
//
//  Chaque cas compte des ALLERS-RETOURS ou des ÉCRITURES, et vérifie en même
//  temps que la donnée est la même qu'avant : rien de perdu, rien d'inventé.
//   P05 — le compteur du menu retenu par empreinte ; le miroir non réécrit à
//         l'identique (et réécrit dès que le contenu diffère, même version).
//   P06 — une seule écriture de la file par saisie, l'attente comprise.
//   P07 — une collision du catalogue ne redépose pas le scan.
//   P08 — les noms de pièces en lectures groupées.
//   P09 — le dépôt confirmé sans relire le binaire ; l'index groupé.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

function stubLocalStorage() {
  const m = new Map();
  const schreib = [];
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { schreib.push(k); m.set(k, String(v)); },
    removeItem: (k) => m.delete(k),
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
    _m: m, _schreib: schreib,
  };
}

/** Un magasin d'équipe en mémoire, qui compte. `kopf` facultatif. */
function teamWelt({ mitKopf = true, mitViele = true } = {}) {
  const lager = new Map();
  const n = { get: [], set: [], kopf: [], viele: [] };
  let uhr = Date.parse("2026-10-26T12:00:00Z");
  let kollisionen = { key: null, rest: 0 };
  const zeile = (k) => lager.get(k) || null;
  const st = {
    // h2-mineurs-reprise (06.11.2026) : un compte CONNECTÉ. Depuis H2-ter §13.8 · 2, un hôte qui connaît
    // les comptes et répond null dit « personne de connu » : la saisie est garée `konto_unbekannt`
    // (banc h2ter-file-comptes ②). Ce banc mesure un magasin d'équipe ordinaire, pas une session morte.
    kontoId() { return "u-w2-p05"; },
    async get(k) { n.get.push(k); const z = zeile(k); return z ? { value: z.value, version: z.version, da: true } : null; },
    async set(k, v) {
      n.set.push(k);
      if (kollisionen.key === k && kollisionen.rest > 0) {
        kollisionen.rest--;
        const z = zeile(k);   // un autre appareil vient d'écrire
        if (z) lager.set(k, { ...z, version: z.version + 1, am: new Date(++uhr).toISOString() });
        const e = new Error("Kollision: " + k); e.kollision = true; throw e;
      }
      const z = zeile(k);
      const version = (z ? z.version : 0) + 1;
      lager.set(k, { value: v, version, am: new Date(++uhr).toISOString() });
      return { version };
    },
    subscribe() { return () => {}; },
  };
  if (mitKopf) {
    st.kopf = async (k) => {
      n.kopf.push(k);
      const z = zeile(k);
      return z && z.value != null ? { version: z.version, am: z.am, da: true } : { version: null, am: null, da: false };
    };
  }
  if (mitViele) {
    st.VIELE_MAX = 60;
    st.getViele = async (keys) => {
      n.viele.push(keys.slice());
      const aus = {};
      for (const k of keys) { const z = zeile(k); if (z) aus[k] = { value: z.value, version: z.version, da: true }; }
      return aus;
    };
  }
  return {
    st, n, lager,
    legen: (k, wert) => lager.set(k, { value: JSON.stringify(wert), version: (zeile(k)?.version || 0) + 1, am: new Date(++uhr).toISOString() }),
    // Une écriture qui change la valeur SANS toucher la version (l'upsert inconditionnel).
    ohneVersion: (k, wert) => lager.set(k, { ...zeile(k), value: JSON.stringify(wert), am: new Date(++uhr).toISOString() }),
    kollidiere: (key, rest) => { kollisionen = { key, rest }; },
    zaehle: (liste, praefix) => liste.filter((k) => k.startsWith(praefix)).length,
  };
}

let welt, S;
async function aufbauen(opts) {
  welt = teamWelt(opts);
  vi.stubGlobal("window", { storage: welt.st });
  vi.stubGlobal("localStorage", stubLocalStorage());
  vi.resetModules();
  S = await import("../storage.js");
  S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

// ------------------------------------------------------------
describe("P05 ① — le miroir n'est plus réécrit à l'identique", () => {
  beforeEach(() => aufbauen());

  it("deux lectures identiques : UNE écriture du miroir ; une valeur neuve : réécrit", async () => {
    welt.legen("state:x", { a: 1 });
    expect(await S.sGet("state:x", null)).toEqual({ a: 1 });
    expect(await S.sGet("state:x", null)).toEqual({ a: 1 });
    expect(localStorage._schreib.filter((k) => k === "spiegel:state:x")).toHaveLength(1);
    welt.legen("state:x", { a: 2 });
    expect(await S.sGet("state:x", null)).toEqual({ a: 2 });
    expect(localStorage._schreib.filter((k) => k === "spiegel:state:x")).toHaveLength(2);
    expect(JSON.parse(localStorage.getItem("spiegel:state:x"))).toEqual({ a: 2 });
  });

  it("chaque lecture rend un objet NEUF (l'appelant peut le muter sans salir la suivante)", async () => {
    welt.legen("state:x", { liste: [1] });
    const a = await S.sGet("state:x", null);
    a.liste.push(2);
    expect(await S.sGet("state:x", null)).toEqual({ liste: [1] });
  });

  it("un miroir qui porte AUTRE CHOSE sous la même version (saisie locale) est remplacé par le serveur", async () => {
    welt.legen("state:x", { a: 1 });
    await S.sGet("state:x", null);
    localStorage.setItem("spiegel:state:x", JSON.stringify({ a: "lokal" }));
    expect(await S.sGet("state:x", null)).toEqual({ a: 1 });
    expect(JSON.parse(localStorage.getItem("spiegel:state:x"))).toEqual({ a: 1 });
  });

  it("le miroir effacé (spiegelVergessen) est réécrit à la lecture suivante", async () => {
    welt.legen("state:x", { a: 1 });
    await S.sGet("state:x", null);
    S.spiegelVergessen();
    await S.sGet("state:x", null);
    expect(JSON.parse(localStorage.getItem("spiegel:state:x"))).toEqual({ a: 1 });
  });

  it("sKopf ne touche ni la version lue ni le miroir, et se tait quand une saisie attend", async () => {
    welt.legen("state:x", { a: 1 });
    const k = await S.sKopf("state:x");
    expect(k).toMatchObject({ key: "state:x", da: true, v: 1 });
    expect(S.gelesenVersion("state:x")).toBeNull();
    expect(localStorage.getItem("spiegel:state:x")).toBeNull();
    expect(S.schreibungVormerken("state:x", { a: 9 })).toBe(true);
    expect(await S.sKopf("state:x"), "une saisie en file : on ne sait pas").toBeNull();
  });
});

describe("P05 ② — le compteur du menu, retenu par empreinte du catalogue", () => {
  const doks = async (n) => {
    const { neuesDokument } = await import("../dokument/objekt.js");
    return Array.from({ length: n }, (_, i) => neuesDokument({ id: "dok-p05-" + i, vorlage: "P-VORLAGE", jetzt: "2026-10-26T00:00:00Z" }));
  };

  it("même empreinte : le nombre sans relire ; écriture (même sans version) : relu et recompté", async () => {
    await aufbauen();
    welt.legen("state:dokumente", await doks(3));
    const A = await import("../dokument/ablage.js");
    const zaehle = () => A.dokumentAblage[A.DOKUMENTE_ZAEHLEN]("alle", () => true);
    expect(await zaehle()).toBe(3);
    expect(await zaehle()).toBe(3);
    expect(await zaehle()).toBe(3);
    expect(welt.zaehle(welt.n.get, "state:dokumente"), "le catalogue n'est lu qu'une fois").toBe(1);
    welt.legen("state:dokumente", await doks(5));
    expect(await zaehle()).toBe(5);
    welt.ohneVersion("state:dokumente", await doks(2));
    expect(await zaehle(), "l'upsert sans version change l'heure : recompté").toBe(2);
    expect(welt.zaehle(welt.n.get, "state:dokumente")).toBe(3);
  });

  it("sans `kopf` (hôte ancien), chaque appel relit comme avant", async () => {
    await aufbauen({ mitKopf: false });
    welt.legen("state:dokumente", await doks(2));
    const A = await import("../dokument/ablage.js");
    const zaehle = () => A.dokumentAblage[A.DOKUMENTE_ZAEHLEN]("alle", () => true);
    expect(await zaehle()).toBe(2);
    expect(await zaehle()).toBe(2);
    expect(welt.zaehle(welt.n.get, "state:dokumente")).toBe(2);
  });

  it("le badge de la coque compte par cette porte, sous une clef de cache invalidée par [\"dokumente\"]", () => {
    const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toContain('const dokBadgeQ=useQuery({queryKey:["dokumente","zaehler","offenePflicht"],queryFn:()=>dokumentAblage[DOKUMENTE_ZAEHLEN]("offenePflicht",(d)=>offenePflicht(d).length>0,{nurZahl:!brauchtQuelle(drole,LN_MENUE_QUELLEN)})});');   // K3-PERF-LOHN-2 : même clef, même porte ; le nombre seul pour un profil sans têtes de menu (badge-nur-zahl.test.js)
    expect(APP).toContain("const dokOffen=dokBadgeQ.data===undefined?undefined");
  });
});

// ------------------------------------------------------------
describe("P06 — une écriture de la file par saisie", () => {
  beforeEach(() => aufbauen());

  it("en ligne : dépôt (attente comprise) puis retrait — deux écritures, plus trois", async () => {
    welt.legen("state:y", { a: 1 });
    await S.sGet("state:y", null);
    let imVol = null;
    const set = welt.st.set;
    welt.st.set = async (k, v) => { if (k === "state:y") imVol = JSON.parse(localStorage.getItem("ausstand:schreiben"))[k]; return set(k, v); };
    localStorage._schreib.length = 0;
    await S.sSet("state:y", { a: 2 });
    expect(localStorage._schreib.filter((k) => k === "ausstand:schreiben")).toHaveLength(2);
    expect(imVol && imVol.erw, "la version lue voyage dans le dépôt, avant le réseau").toEqual({ da: true, v: 1 });
    expect(S.ausstehendeSchreibungen()).toEqual([]);
  });

  it("schreibungVormerken : une écriture, attente comprise", async () => {
    welt.legen("state:y", { a: 1 });
    await S.sGet("state:y", null);
    localStorage._schreib.length = 0;
    expect(S.schreibungVormerken("state:y", { a: 3 })).toBe(true);
    expect(localStorage._schreib.filter((k) => k === "ausstand:schreiben")).toHaveLength(1);
    const e = JSON.parse(localStorage.getItem("ausstand:schreiben"))["state:y"];
    expect(e.erw).toEqual({ da: true, v: 1 });
    expect(JSON.parse(e.json)).toEqual({ a: 3 });
  });

  it("hors ligne : la saisie reste en file avec sa version, comme avant", async () => {
    welt.legen("state:y", { a: 1 });
    await S.sGet("state:y", null);
    welt.st.set = async () => { throw new TypeError("Failed to fetch"); };
    await S.sSet("state:y", { a: 4 });
    const e = JSON.parse(localStorage.getItem("ausstand:schreiben"))["state:y"];
    expect(e.grund).toBe("netz");
    expect(e.erw).toEqual({ da: true, v: 1 });
    expect(JSON.parse(e.json)).toEqual({ a: 4 });
  });
});

// ------------------------------------------------------------
describe("P07 — une collision du catalogue ne redépose pas le scan", () => {
  const GABARIT = { id: "P-VORLAGE-W2", version: "V0.1" };
  const SCAN = { name: "P-w2-scan.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQKVzI=" };

  it("papierLnAnlegen : trois collisions, UN binaire, une ligne d'index, la fiche le cite", async () => {
    await aufbauen();
    const A = await import("../dokument/ablage.js");
    welt.kollidiere("state:dokumente", 3);
    const r = await A.dokumentAblage.papierLnAnlegen({ datei: SCAN, herkunft: "Post", von: "Anna Muster" });
    expect(r.refus).toBeUndefined();
    const dateien = [...welt.lager.keys()].filter((k) => k.startsWith("file:"));
    expect(dateien, "un dépôt par reprise : des orphelins").toEqual(["file:" + r.dateiId]);
    expect(welt.zaehle(welt.n.set, "file:")).toBe(1);
    expect(JSON.parse(welt.lager.get("state:fileindex").value)).toEqual([r.dateiId]);
    const katalog = JSON.parse(welt.lager.get("state:dokumente").value);
    expect(katalog).toHaveLength(1);
    expect(katalog[0].rueckgabe.dateiId).toBe(r.dateiId);
  });

  it("rueckgabe : deux collisions, UN binaire, cité par la fiche", async () => {
    await aufbauen();
    const A = await import("../dokument/ablage.js");
    const e = await A.dokumentAblage.entwurfAnlegen({ vorlage: GABARIT.id, vorlageVersion: GABARIT.version, akte: "AKTE-W2", von: "Anna Muster" });
    expect(e.refus).toBeUndefined();
    welt.kollidiere("state:dokumente", 2);
    const r = await A.dokumentAblage.rueckgabe(e.dokument.id, { datei: SCAN, woche: "43", version: 1, von: "Anna Muster" });
    expect(r.refus).toBeUndefined();
    const dateien = [...welt.lager.keys()].filter((k) => k.startsWith("file:"));
    expect(dateien).toHaveLength(1);
    expect(dateien[0]).toBe("file:" + r.dokument.rueckgabe.dateiId);
  });

  it("deux gestes distincts gardent deux intentions (deux scans, deux ids)", async () => {
    await aufbauen();
    const A = await import("../dokument/ablage.js");
    const a = await A.dokumentAblage.papierLnAnlegen({ datei: SCAN, von: "Anna Muster" });
    const b = await A.dokumentAblage.papierLnAnlegen({ datei: { ...SCAN, data: SCAN.data + "Qg==" }, von: "Anna Muster" });
    expect(a.dateiId).not.toBe(b.dateiId);
    expect([...welt.lager.keys()].filter((k) => k.startsWith("file:"))).toHaveLength(2);
  });
});

// ------------------------------------------------------------
describe("P08 — les noms des pièces en lectures groupées", () => {
  it("dix pièces : deux lectures groupées, aucune lecture une à une ; la manquante reste sans nom", async () => {
    await aufbauen();
    for (let i = 0; i < 9; i++) welt.legen("file:f" + i, { name: "Pièce " + i + ".pdf", type: "application/pdf", data: "data:x" });
    const F = await import("../files.js");
    const ids = [...Array.from({ length: 9 }, (_, i) => "f" + i), "fehlt"];
    const namen = await F.dateiNamen(ids);
    expect(Object.keys(namen)).toHaveLength(9);
    expect(namen.f3).toBe("Pièce 3.pdf");
    expect(namen.fehlt).toBeUndefined();
    expect(welt.n.viele).toHaveLength(Math.ceil(10 / F.DATEI_NAMEN_GRUPPE));
    expect(welt.zaehle(welt.n.get, "file:")).toBe(0);
  });

  it("une lecture groupée qui lève repasse pièce par pièce, même verdict", async () => {
    await aufbauen();
    welt.legen("file:a", { name: "A.pdf", data: "data:x" });
    welt.st.getViele = async () => { throw new Error("kaputt"); };
    const F = await import("../files.js");
    expect(await F.dateiNamen(["a", "b"])).toEqual({ a: "A.pdf" });
  });

  it("le dossier passe par `dateiNamen`", () => {
    const SRC = readFileSync(new URL("../../modules/dokumentation/repository.js", import.meta.url), "utf8");
    const i = SRC.indexOf("async function dateiNamenFuer(");
    const koerper = SRC.slice(i, SRC.indexOf("\n}\n", i));
    expect(koerper).toContain("await dateiNamen([...ids], getFile)");
    expect(koerper).not.toMatch(/for \(const id of ids\)[\s\S]*await getFile/);
  });
});

// ------------------------------------------------------------
describe("P09 — le dépôt confirmé sans relire le binaire ; l'index groupé", () => {
  const DATEI = (i) => ({ name: "p" + i + ".pdf", type: "application/pdf", data: "data:application/pdf;base64,QQ" + i });

  it("saveFile : le reçu du serveur suffit, le binaire n'est pas relu", async () => {
    await aufbauen();
    const F = await import("../files.js");
    await F.saveFile("d1", DATEI(1));
    expect(welt.zaehle(welt.n.get, "file:"), "le binaire relu en entier").toBe(0);
    expect(welt.n.kopf).toContain("file:d1");
    expect(JSON.parse(welt.lager.get("file:d1").value).name).toBe("p1.pdf");
    expect(JSON.parse(welt.lager.get("state:fileindex").value)).toEqual(["d1"]);
  });

  it("un serveur qui ne porte rien sous la clef : le dépôt est refusé, rien n'est indexé", async () => {
    await aufbauen();
    welt.st.set = async () => ({ version: null });   // « accepté », mais rien n'est rangé
    const F = await import("../files.js");
    await expect(F.saveFile("d2", DATEI(2))).rejects.toThrow(/Datei konnte nicht gespeichert werden/);
    expect(welt.lager.has("state:fileindex")).toBe(false);
  });

  it("sans `kopf`, la relecture entière d'avant", async () => {
    await aufbauen({ mitKopf: false });
    const F = await import("../files.js");
    await F.saveFile("d3", DATEI(3));
    expect(welt.zaehle(welt.n.get, "file:d3")).toBe(1);
  });

  it("dix dépôts simultanés : toutes les lignes, en deux écritures d'index au plus", async () => {
    await aufbauen();
    // Un aller-retour d'index qui prend du temps, comme au réseau : les dépôts
    // qui arrivent pendant ce temps attendent ENSEMBLE la passe suivante.
    const get = welt.st.get;
    welt.st.get = async (k) => { if (k === "state:fileindex") await new Promise((r) => setTimeout(r, 40)); return get(k); };
    const F = await import("../files.js");
    await Promise.all(Array.from({ length: 10 }, (_, i) => F.saveFile("m" + i, DATEI(i))));
    const idx = JSON.parse(welt.lager.get("state:fileindex").value);
    expect([...idx].sort()).toEqual(Array.from({ length: 10 }, (_, i) => "m" + i).sort());
    expect(welt.zaehle(welt.n.set, "state:fileindex")).toBeLessThanOrEqual(2);
  });

  it("un index illisible le dit à chacun des dépôts groupés, sans l'écraser", async () => {
    await aufbauen();
    welt.legen("state:fileindex", { kaputt: true });
    const F = await import("../files.js");
    const r = await Promise.allSettled([F.saveFile("u1", DATEI(1)), F.saveFile("u2", DATEI(2))]);
    expect(r.map((x) => x.status)).toEqual(["rejected", "rejected"]);
    expect(String(r[0].reason.message)).toMatch(/Dateiindex unlesbar/);
    expect(JSON.parse(welt.lager.get("state:fileindex").value)).toEqual({ kaputt: true });
  });

  it("l'adaptateur Supabase ne demande que version et heure, jamais la valeur", () => {
    const SB = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
    const i = SB.indexOf("async kopf(key)");
    const koerper = SB.slice(i, SB.indexOf("\n  },", i));
    expect(koerper).toContain('.select("version,updated_at")');
    expect(koerper).toContain('.not("value", "is", null)');
  });
});
