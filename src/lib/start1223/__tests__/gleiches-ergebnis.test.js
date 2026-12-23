// Z4 · 23.12.2026 — LE CALCUL AU DÉMARRAGE VA PLUS VITE, LE RÉSULTAT EST LE MÊME. Chaque raccourci est comparé à l'écriture d'hier,
//  recopiée ici mot pour mot, sur des plans inventés tirés au sort (graine fixe). Aucune donnée réelle, aucune écriture.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { namensSchluessel, clean } from "../../format.js";
import { dayDate, isoDay } from "../../dates.js";
import { mitFicheEintrag, zellEintrag, ficheLauf } from "../../../modules/bestaetigung/zellnameFiche.js";
import { weekEinsaetze } from "../../woche.js";
import { istOkInWoche, wocheBeruehrt } from "../istWoche.js";
import { moisPleinDaten } from "../../../__tests__/l-woche-1111/lohn-l-monde.js";

let g = 7; const zufall = () => { g = (g * 1103515245 + 12345) % 2147483648; return g / 2147483648; }; const eins = (l) => l[Math.floor(zufall() * l.length)];
const id = (x) => (x === 0 || x ? String(x).trim() : "");
// — l'écriture d'hier (3ad4ba9ac80) —
const verschmelzen = (fiche, basis) => {
  if (!fiche) return basis; if (!basis) return fiche;
  const schichten = { ...((fiche && fiche.schichten) || {}) };
  for (const [s, e] of Object.entries((basis && basis.schichten) || {})) { const f = schichten[s]; if (!f || String((e && e.ts) || "") >= String((f && f.ts) || "")) schichten[s] = e; }
  return { ...fiche, ...basis, schichten };
};
function gesternMitFiche(basis, conf2, tag, zellName, maId) {
  if (!id(maId)) return basis; const karte = conf2 || {}; let fiche = null;
  const praefix = `${tag}_`, zn = namensSchluessel(zellName), m = id(maId);
  for (const kk of Object.keys(karte)) { if (!kk.startsWith(praefix)) continue; const e = karte[kk];
    if (e && e !== basis && typeof e === "object" && e.zelleFiche === true && id(e.maId) === m && namensSchluessel(e.zelle) === zn) { fiche = e; break; } }
  return verschmelzen(fiche, basis);
}
function gesternZelle(conf2, tag, zellName, maId) {
  const karte = conf2 || {}, k = `${tag}_${namensSchluessel(zellName)}`, zelle = karte[k]; if (!id(maId)) return zelle; let fiche = null;
  const praefix = `${tag}_`, zn = namensSchluessel(zellName), m = id(maId);
  for (const kk of Object.keys(karte)) { if (kk === k || !kk.startsWith(praefix)) continue; const e = karte[kk];
    if (e && typeof e === "object" && e.zelleFiche === true && id(e.maId) === m && namensSchluessel(e.zelle) === zn) { fiche = e; break; } }
  return verschmelzen(fiche, zelle);
}
const TAGE = ["W1", "W1_2", "W2"], NAMEN = ["Anna E.", "anna  e.", "Bert E.", "E. Anna"], IDS = ["m1", " m1", "m2", 0, "", null];
const eintrag = () => eins([null, "text", { ts: "1" }, { ts: "2", maId: eins(IDS), zelle: eins(NAMEN), zelleFiche: eins([true, true, false, "ja"]), schichten: { "b0:t1:p0": { st: eins(["offen", "bestaetigt"]), ts: String(Math.floor(zufall() * 9)) }, ...(zufall() > .5 ? { "b1:t2:p0": { st: "abgelehnt", ts: "5" } } : {}) } }]);
const karte = () => { const k = {}; for (let i = 0; i < 14; i++) k[`${eins(TAGE)}_${eins([...NAMEN.map(namensSchluessel), "m1", "x" + i])}`] = eintrag(); return k; };

describe("① l'entrée sous la fiche (mitFicheEintrag, zellEintrag)", () => {
  beforeEach(() => schalterLeserSetzen(() => ({ "bestaetigung:zellname_fiche_1121": "an" }))); afterEach(() => schalterLeserSetzen(null));
  it("2 000 cartes au sort : la même entrée qu'hier, seule ou dans un ficheLauf", () => {
    let gefunden = 0;
    for (let i = 0; i < 2000; i++) {
      const k = karte(), fragen = Array.from({ length: 5 }, () => { const t = eins(TAGE), n = eins(NAMEN), m = eins(IDS); return [zufall() > .4 ? k[`${t}_${namensSchluessel(n)}`] : undefined, k, t, n, m]; });
      const alt = fragen.map((f) => [gesternMitFiche(...f), gesternZelle(...f.slice(1))]);
      expect(fragen.map((f) => [mitFicheEintrag(...f), zellEintrag(...f.slice(1))])).toEqual(alt);
      expect(ficheLauf(() => fragen.map((f) => [mitFicheEintrag(...f), zellEintrag(...f.slice(1))]))).toEqual(alt);
      fragen.forEach((f, j) => { if (alt[j][0] !== f[0]) gefunden++; });
    }
    expect(gefunden).toBeGreaterThan(200);   // témoin : le cas « trouvée sous la fiche » se produit vraiment
  });
  it("rien n'est gardé après le calcul : une carte changée en place est relue, même si le calcul a levé", () => {
    const k = {}, frage = () => mitFicheEintrag(undefined, k, "W1", "Anna E.", "m1");
    expect(ficheLauf(frage)).toBe(undefined); expect(() => ficheLauf(() => { frage(); throw new Error("x"); })).toThrow("x");
    k["W1_e. anna"] = { maId: "m1", zelle: "Anna E.", zelleFiche: true, ts: "1" };
    expect(frage()).toBe(k["W1_e. anna"]); expect(ficheLauf(frage)).toBe(k["W1_e. anna"]);
  });
});

describe("② les semaines qu'on ne déplie plus", () => {
  const { data } = moisPleinDaten({ personen: 6, wochen: 12, erster: "2026-09-28" });   // la nuit du 25.10. (heure d'hiver) est dedans
  const E = data.weeks.map((w) => weekEinsaetze(w));
  it("une heure réelle « ok » : les mêmes semaines retenues qu'hier, 300 tirages", () => {
    const ids = E.flat().map((e) => e.id); let ja = 0;
    for (let i = 0; i < 300; i++) {
      const ist = {}; for (let j = 0; j < 4; j++) ist[eins([...ids.slice(0, 40), ids[ids.length - 1], "fremd_0_0_0", `${data.weeks[2].tag}_99_1_0`])] = eins([{ st: "ok" }, { st: " ok " }, { st: "offen" }, null, {}]);
      const gestern = data.weeks.map((w, k) => E[k].some((e) => e && ist[e.id] && clean(ist[e.id].st) === "ok"));
      const heute = data.weeks.map((w, k) => istOkInWoche(ist, w) && E[k].some((e) => e && ist[e.id] && clean(ist[e.id].st) === "ok"));
      expect(heute).toEqual(gestern); if (gestern.some(Boolean)) ja++;
    }
    expect(ja).toBeGreaterThan(50);
  });
  it("la fenêtre [von, bis] : aucun Einsatz d'une semaine écartée n'y tombait ; un lundi illisible n'écarte jamais", () => {
    let weg = 0;
    for (let i = 0; i < 300; i++) {
      const a = dayDate(data.weeks[0].monday, Math.floor(zufall() * 100) - 10), von = isoDay(a), bis = isoDay(dayDate(a, Math.floor(zufall() * 30)));
      data.weeks.forEach((w, k) => { const drin = E[k].filter((e) => { const t = isoDay(dayDate(w.monday, e.tag)); return t >= von && t <= bis; }).length; const b = wocheBeruehrt(w, von, bis); if (!b) { weg++; expect(drin).toBe(0); } });
    }
    expect(weg).toBeGreaterThan(500);
    for (const m of [null, undefined, "", "kein Datum"]) expect(wocheBeruehrt({ monday: m }, "2026-01-01", "2026-01-02")).toBe(true);
    expect(wocheBeruehrt(null, "2026-01-01", "2026-01-02")).toBe(true);
  });
});
