// AUDIT-DOKUMENTE (prod a1f95e4a4) — banc de CONSTAT, ROUGE attendu.
// perf-0311 (`saveFile(…, { einmal: true })`, ln/hooks.js:85) fait PARTAGER un binaire entre
// deux LN quand le même PDF est redéposé (même hors session : recherche dans l'index).
// SpeicherView.freigebenWoche (legacy/App.jsx:14891) efface le binaire de chaque LN de la
// semaine SANS regarder si un LN d'une AUTRE semaine le désigne encore (contrairement au
// bouton « entfernen » du MA, App.jsx:21078, qui teste `bleibt`).
// Ici : le geste de freigebenWoche est reproduit mot pour mot (l. 14891-14892).
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sDateiMeta: async (keys) => {
    const aus = {};
    for (const k of keys) { const w = await echt.sGet(k, null); if (w && w.data) aus[k] = { name: w.name ?? null, typ: w.type ?? null, groesse: w.data.length, sha256: w.sha256 ?? null }; }
    return aus;
  } };
});
import { MEM, setDemo } from "../../lib/storage.js";
import { saveFile, dateiEntfernen, dateiAblageVergessen, getFile } from "../../lib/files.js";
import { lnFreigabeDateien } from "../../modules/ln/speicherFreigabe.js";

const pdf = () => ({ name: "LN-Fr-Mo.pdf", type: "application/pdf", data: "data:application/pdf;base64," + btoa("%PDF-1.4 LN Wochenende") });
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); dateiAblageVergessen(); });

describe("A2 · Speicher freigeben (Woche) efface la pièce d'un LN d'une autre semaine", () => {
  it("LN du vendredi (KW45) et du lundi (KW46), même PDF : libérer KW45 laisse le LN KW46 avec sa pièce", async () => {
    // Le Sakra dépose le LN Fr–Mo sur le vendredi, puis (rechargement) le même PDF sur le lundi.
    const idFr = await saveFile("ln-fr", pdf(), { einmal: true });
    dateiAblageVergessen();
    const idMo = await saveFile("ln-mo", pdf(), { einmal: true });
    expect(idMo).toBe(idFr);   // perf-0311 : un seul binaire pour deux LN
    const lnState = {
      "02.11-08.11.26|0|4": { st: "geprueft", fileId: idFr, fname: "LN-Fr-Mo.pdf" },
      "09.11-15.11.26|0|0": { st: "hochgeladen", fileId: idMo, fname: "LN-Fr-Mo.pdf" },
    };
    // SpeicherView : wochenLN (App.jsx:14852-14854) puis freigebenWoche("02.11-08.11.26") (l. 14891).
    const wochenLN = {};
    Object.entries(lnState).forEach(([k, rec]) => { if (!rec || !rec.fileId || rec.freigegeben) return; const tag = k.split("|")[0]; (wochenLN[tag] = wochenLN[tag] || []).push({ k, rec }); });
    for (const id of lnFreigabeDateien(lnState, wochenLN["02.11-08.11.26"].map((x) => x.k)).entfernen) await dateiEntfernen(id);   // correctif doku-d123 (jeton App.jsx:14891)
    // Le LN du lundi, PAS encore vérifié, n'a rien libéré : sa pièce doit rester.
    const f = await getFile(lnState["09.11-15.11.26|0|0"].fileId);
    expect(f && f.data).toBeTruthy();
  });
});

describe("A2b · relecture doku-d123", () => {
  it("billet de corbeille LN partagé : libérer la semaine garde le binaire du billet", async () => {
    const id = await saveFile("ln-a", pdf(), { einmal: true });
    const st = { "02.11-08.11.26|0|4": { st: "geprueft", fileId: id }, "09.11-15.11.26|0|0": { fileId: null, dateiPapierkorb: { fileId: id } } };
    for (const x of lnFreigabeDateien(st, ["02.11-08.11.26|0|4"]).entfernen) await dateiEntfernen(x);
    expect((await getFile(id))?.data).toBeTruthy();
  });
  it("binaire non partagé : il part bien (l'effacement Art. 17 / Speicher reste effectif)", async () => {
    const id = await saveFile("ln-seul", pdf(), { einmal: true });
    const st = { "02.11-08.11.26|0|4": { st: "geprueft", fileId: id } };
    const r = lnFreigabeDateien(st, ["02.11-08.11.26|0|4"]);
    expect(r.entfernen).toEqual([id]);
    for (const x of r.entfernen) await dateiEntfernen(x);
    expect(await getFile(id)).toBeNull();
  });
});
