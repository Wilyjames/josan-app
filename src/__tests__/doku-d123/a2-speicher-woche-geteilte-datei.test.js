// AUDIT-DOKUMENTE (prod a1f95e4a4) — banc de CONSTAT (C.aud-doku), repris par doku-d123 : ROUGE sur le geste d'origine, VERT avec la garde lnFreigabeDateien.
// perf-0311 (`saveFile(…, { einmal: true })`, ln/hooks.js:85) fait PARTAGER un binaire entre
// deux LN quand le même PDF est redéposé (même hors session : recherche dans l'index).
// SpeicherView.freigebenWoche (legacy/App.jsx:14891) efface le binaire de chaque LN de la
// semaine SANS regarder si un LN d'une AUTRE semaine le désigne encore (contrairement au
// bouton « entfernen » du MA, App.jsx:21078, qui teste `bleibt`).
// Ici : le geste de freigebenWoche CORRIGÉ (garde src/modules/ln/speicherFreigabe.js), tel que le JETON App.jsx le pose.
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
import { lnFreigabeDateien, lnDateiVerweise } from "../../modules/ln/speicherFreigabe.js";
import fs from "node:fs";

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
    const list = wochenLN["02.11-08.11.26"];
    for (const id of lnFreigabeDateien(lnState, list.map((x) => x.k)).entfernen) await dateiEntfernen(id);
    // Le LN du lundi, PAS encore vérifié, n'a rien libéré : sa pièce doit rester.
    const f = await getFile(lnState["09.11-15.11.26|0|0"].fileId);
    expect(f && f.data).toBeTruthy();
  });

  it("billet de corbeille LN qui partage le binaire : libérer tout (freigebenAlle) le garde", async () => {
    const id = await saveFile("ln-a", pdf(), { einmal: true });
    const lnState = {
      "02.11-08.11.26|0|1": { st: "geprueft", fileId: id },
      "09.11-15.11.26|1|2": { st: "abgelehnt", fileId: null, dateiPapierkorb: { fileId: id, fname: "LN-Fr-Mo.pdf" } },
    };
    const r = lnFreigabeDateien(lnState, ["02.11-08.11.26|0|1"]);
    expect(r).toEqual({ entfernen: [], behalten: [id] });
    for (const x of r.entfernen) await dateiEntfernen(x);
    expect((await getFile(id)).data).toBeTruthy();
  });
  it("même binaire, deux jours de la MÊME semaine, tous deux libérés : le binaire part (une fois)", () => {
    const st = { "02.11-08.11.26|0|4": { fileId: "f1" }, "02.11-08.11.26|0|5": { fileId: "f1" }, "02.11-08.11.26|1|0": { fileId: "f2" } };
    expect(lnFreigabeDateien(st, Object.keys(st))).toEqual({ entfernen: ["f1", "f2"], behalten: [] });
  });
  it("le billet de corbeille du LN libéré lui-même réclame encore le binaire", () => {
    const st = { a: { fileId: "f1", dateiPapierkorb: { fileId: "f1" } } };
    expect(lnFreigabeDateien(st, ["a"])).toEqual({ entfernen: [], behalten: ["f1"] });
  });
  it("entrées vides, clés inconnues, état absent : rien à effacer", () => {
    expect(lnFreigabeDateien(null, ["x"])).toEqual({ entfernen: [], behalten: [] });
    expect(lnFreigabeDateien({ a: null, b: { fileId: null } }, ["a", "b", "c"])).toEqual({ entfernen: [], behalten: [] });
    expect(lnDateiVerweise({ fileId: "f", dateiPapierkorb: { fileId: "g" } })).toEqual(["f", "g"]);
  });
  // TRAIN 41, 14.11.2026 — CE CAS LISAIT UN FICHIER OÙ LE CODE N'EST PLUS. Il cherchait
  // `const freigebenWoche=async` dans App.jsx ; le commit bf3d9a1ad9 (« t41 5C-R1 · VERLAUF »,
  // bloc App.jsx l.14839–14976) a sorti SpeicherView — et avec elle freigebenWoche, freigebenAlle
  // et lnFreigabeDateien — vers src/modules/dateien/SpeicherView.jsx. `corps()` rendait donc la
  // CHAÎNE VIDE, et c'est pire qu'un rouge franc : le toContain tombait, mais le not.toMatch de la
  // ligne suivante passait TOUJOURS, puisque rien ne correspond jamais dans une chaîne vide. Un vert
  // gratuit. L'ancre suit maintenant le code là où il vit, et une garde refuse le corps vide.
  // Ce n'est plus une affaire de jeton : le code n'est plus dans App.jsx.
  it("SpeicherView : freigebenWoche et freigebenAlle n'effacent que lnFreigabeDateien(…).entfernen", () => {
    const src = fs.readFileSync(new URL("../../modules/dateien/SpeicherView.jsx", import.meta.url), "utf8");
    const corps = (nom) => { const i = src.indexOf(`const ${nom}=async`); return i < 0 ? "" : src.slice(i, src.indexOf("\n  const ", i + 10)); };
    for (const nom of ["freigebenWoche", "freigebenAlle"]) {
      const c = corps(nom);
      expect(c.length, `${nom} introuvable dans SpeicherView.jsx — l'ancre de ce banc a glissé (la fonction a-t-elle encore déménagé ?)`)
        .toBeGreaterThan(0);
      expect(c, nom).toContain("lnFreigabeDateien(");
      expect(c, nom).not.toMatch(/dateiEntfernen\(x\.rec\.fileId\)/);
    }
    // et le geste ne revient pas en double dans App.jsx, où il ne vit plus.
    const app = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    for (const nom of ["freigebenWoche", "freigebenAlle"])
      expect(app, `${nom} est revenu dans App.jsx — deux gestes pour un seul effacement`)
        .not.toContain(`const ${nom}=async`);
  });
});
