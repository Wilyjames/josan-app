// ============================================================
//  l-revue-b (11.11.2026) · revue en profondeur de src/lib/files.js.
//
//  ① L'INDEX DES FICHIERS ÉCRASÉ APRÈS UNE LECTURE TOMBÉE. `dateiIndexieren`
//    lit `state:fileindex` avec le repli `[]`. Une lecture tombée (timeout,
//    503, trou de réseau) sur un appareil qui n'a pas encore de miroir de la
//    clé rend `[]` SANS lever ; l'écriture qui suit part sans version : l'index
//    du serveur (3 lignes) devient `["neu1"]`. Les binaires restent, mais plus
//    rien ne les nomme : ils sortent de la sauvegarde et de la restauration.
//  ② LE DÉPÔT « EINMAL » RENDAIT L'ID D'UN FICHIER SUPPRIMÉ. Déposer, retirer,
//    redéposer la même pièce dans le quart d'heure : la mémoire des dépôts
//    rendait l'ancien id — un pointeur vers un binaire effacé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { saveFile, getFile, dateiEntfernen, dateiAblageVergessen } from "../../lib/files.js";
import { _leseFehlerVergessen } from "../../lib/leseFehler.js";

const PF = { name: "ln.pdf", type: "application/pdf", data: "data:application/pdf;base64,QUJD" };

describe("① une lecture tombée de l'index n'écrase pas l'index", () => {
  let echt, store, indexFaellt, lauf = 0;   // `lauf` : chaque cas part d'une version plus haute (storage.js garde la dernière version vue en mémoire)
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    try { localStorage.clear(); } catch { /* */ }
    _leseFehlerVergessen(); dateiAblageVergessen(); setDemo(false);
    store = new Map([["state:fileindex", { value: JSON.stringify(["alt1", "alt2", "alt3"]), version: (++lauf) * 100 }]]);
    indexFaellt = 1;
    globalThis.window = globalThis.window || {};
    echt = globalThis.window.storage;
    globalThis.window.storage = {
      async get(k) { if (k === "state:fileindex" && indexFaellt > 0) { indexFaellt--; throw new TypeError("Failed to fetch"); } const r = store.get(k); return r ? { key: k, value: r.value, version: r.version } : null; },
      async set(k, json, erw) { const alt = store.get(k); if (erw && erw.v != null && alt && alt.version !== erw.v) return { ok: false, grund: "kollision" }; const v = (alt ? alt.version : 0) + 1; store.set(k, { value: json, version: v }); return { ok: true, version: v }; },
    };
  });
  afterEach(() => { globalThis.window.storage = echt; setDemo(true); _leseFehlerVergessen(); dateiAblageVergessen(); });

  it("le dépôt se dit non indexé, et les trois lignes du serveur restent", async () => {
    await expect(saveFile("neu1", PF)).rejects.toThrow(/Dateiindex/);
    expect(JSON.parse(store.get("state:fileindex").value)).toEqual(["alt1", "alt2", "alt3"]);
  });
  it("la lecture revenue, le même dépôt s'indexe à la suite des autres", async () => {
    await saveFile("neu1", PF).catch(() => {});
    await saveFile("neu1", PF);
    expect(JSON.parse(store.get("state:fileindex").value)).toEqual(["alt1", "alt2", "alt3", "neu1"]);
  });
  it("témoin : sans panne, rien ne change (ligne ajoutée)", async () => {
    indexFaellt = 0;
    await saveFile("neu2", PF);
    expect(JSON.parse(store.get("state:fileindex").value)).toEqual(["alt1", "alt2", "alt3", "neu2"]);
  });
});

describe("② un fichier retiré n'est plus rendu par le dépôt « einmal »", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; try { localStorage.clear(); } catch { /* */ } dateiAblageVergessen(); setDemo(true); });
  afterEach(() => { dateiAblageVergessen(); });
  it("déposer, retirer, redéposer : la pièce existe", async () => {
    const a = await saveFile("id-A", PF, { einmal: true, nurIn: "state:ln" });
    expect(await getFile(a)).not.toBeNull();
    await dateiEntfernen(a);
    const b = await saveFile("id-B", PF, { einmal: true, nurIn: "state:ln" });
    expect(await getFile(b)).not.toBeNull();
  });
  it("témoin : deux dépôts de suite de la même pièce gardent UN binaire", async () => {
    const a = await saveFile("id-A", PF, { einmal: true, nurIn: "state:ln" });
    const b = await saveFile("id-B", PF, { einmal: true, nurIn: "state:ln" });
    expect(b).toBe(a);
  });
});
