// ============================================================
//  M10-L (06.12.2026) · mission 21 point 4, partie App.jsx (« oui de principe » de M3, inbox/M10 06:00Z ; oui final
//  hunk par hunk à la pose) — audit des circuits B2, défaut transmis T1, src/legacy/App.jsx:17071.
//  Statistik : retirer la Nr. d'un Kasten (setKasten avec une Nr. vide) appelle, par auditZuordnung, la cascade
//  `rechnungRepository.aufheben` SANS `nr` → sur un Kasten dont la Nr. venait du plan (aucune entrée
//  state:rechnungzuordnung), la porte sortait muette (aucun Verlauf) alors que l'écran efface la Nr.
//  Même clé client que le Postfach : ln:rechnung_aufheben_nr_1206 (AUS = l'appel d'hier, clé par clé).
//  La ligne d'App.jsx est LUE et son objet évalué tel quel (aucune copie à la main), puis donné à la vraie porte.
//   ① AUS : l'objet d'hier → aucune ligne de Verlauf, comme hier ;
//   ② AN : la Nr. retirée (lue AVANT la mutation du plan) part → UNE ligne, motif « In der Statistik manuell entfernt » ;
//   ③ setKasten lit l'ancienne Nr. avant updateWeek ; la couche RECHNUNGNR (_patchStand) : App.jsx garde ses lignes.
//  DONNÉES INVENTÉES : « Bf Statistik », RE-S1.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { sSet } from "../../lib/storage.js";
import { clean } from "../../lib/format.js";
import { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } from "../../modules/ln/rechnungRepository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";

const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n");
const KASKADE = APP.findIndex((z) => z.includes(':rechnungRepository.aufheben({key,akteur,baustelle:z.title,grund:"In der Statistik manuell entfernt"'));
/** L'argument de l'appel, tel qu'écrit à la ligne de la cascade (parenthèses équilibrées). */
function argument(zeile) {
  const a = zeile.indexOf("rechnungRepository.aufheben(") + "rechnungRepository.aufheben(".length;
  let tiefe = 1, i = a;
  for (; i < zeile.length && tiefe; i += 1) { if (zeile[i] === "(") tiefe += 1; else if (zeile[i] === ")") tiefe -= 1; }
  return zeile.slice(a, i - 1);
}
const karte = {};
const auswerten = (z) => new Function("schalterAn", "clean", "key", "akteur", "z", `return (${argument(APP[KASKADE])});`)(
  (k) => karte[k] === "an", clean, `${z.wtag}|${z.bi}`, "Test lnb", z);
const verlauf = async () => ((await lnManagementRepository.verlaufListe("ln")) || []).filter((e) => e.aktion === "rechnung_zuordnung_aufgehoben");
const ZIEL = { wtag: "30.11-06.12.26", bi: 4, title: "Bf Statistik", altNr: " RE-S1 " };
const GESTERN = { key: "30.11-06.12.26|4", akteur: "Test lnb", baustelle: "Bf Statistik", grund: "In der Statistik manuell entfernt" };

describe("T1 · App.jsx — la cascade Statistik « aufheben » et la Nr. retirée", () => {
  beforeEach(async () => { for (const k of Object.keys(karte)) delete karte[k]; await sSet(RECHNUNG_ZUORDNUNG_KEY, {}); setVerlaufAkteur({ name: "Test lnb", drole: "lnb" }); });
  afterAll(() => setVerlaufAkteur(null));

  it("① AUS (absente, « aus ») : l'objet d'hier, clé par clé → aucune ligne", async () => {
    expect(KASKADE, "ligne de la cascade introuvable").toBeGreaterThan(17000);
    expect(JSON.stringify(auswerten(ZIEL))).toBe(JSON.stringify(GESTERN));
    karte["ln:rechnung_aufheben_nr_1206"] = "aus";
    const a = auswerten(ZIEL);
    expect(JSON.stringify(a)).toBe(JSON.stringify(GESTERN));
    const n0 = (await verlauf()).length;
    await rechnungRepository.aufheben(a);
    expect((await verlauf()).length - n0).toBe(0);
  });

  it("② AN : la Nr. retirée part → UNE ligne, avec le motif du geste et la Nr.", async () => {
    karte["ln:rechnung_aufheben_nr_1206"] = "an";
    const a = auswerten(ZIEL);
    expect(a).toEqual({ ...GESTERN, nr: "RE-S1" });
    const n0 = (await verlauf()).length;
    await rechnungRepository.aufheben(a);
    const neu = await verlauf();
    expect(neu.length - n0).toBe(1);
    expect(neu[neu.length - 1]).toMatchObject({ grund: "In der Statistik manuell entfernt", ref: GESTERN.key, details: expect.objectContaining({ nr: "RE-S1" }) });
    // sans ancienne Nr. (cibles de propagateNr, auditManuell) : l'objet d'hier, même AN
    expect(JSON.stringify(auswerten({ ...ZIEL, altNr: undefined }))).toBe(JSON.stringify(GESTERN));
  });

  it("③ setKasten lit l'ancienne Nr. AVANT updateWeek et la donne à auditZuordnung ; couche RECHNUNGNR", async () => {
    const i = APP.findIndex((z) => z.includes("const setKasten=(r,nr)=>{"));
    expect(i).toBeGreaterThan(17000);
    const kopf = APP[i];
    const m = /const altNr=(clean\(\(\(\(data\.weeks\[r\.wi\]\|\|\{\}\)\.blocks\|\|\[\]\)\[r\.bi\]\|\|\{\}\)\.rechnr\|\|""\));if\(!updateWeek\)return false;/.exec(kopf);
    expect(m, "altNr lue en tête de setKasten").not.toBeNull();
    const data = { weeks: [{ blocks: [{ rechnr: "RE-0" }, { rechnr: " RE-S1 " }] }] };
    expect(new Function("clean", "data", "r", `return ${m[1]};`)(clean, data, { wi: 0, bi: 1 })).toBe("RE-S1");
    expect(new Function("clean", "data", "r", `return ${m[1]};`)(clean, { weeks: [] }, { wi: 3, bi: 0 })).toBe("");
    const bloc = APP.slice(i, i + 8).join("\n");
    expect(bloc.indexOf("const altNr=")).toBeLessThan(bloc.indexOf("updateWeek(r.wi,"));
    expect(bloc).toContain("auditZuordnung([{wtag:r.wtag,bi:r.bi,title:r.title,altNr}],clean(nr));");
    const { patchStand, GENANNT } = await import("../../modules/tagesbericht/__tests__/_patchStand.js");
    expect(GENANNT.RECHNUNGNR.app).toEqual([KASKADE + 1, i + 1, i + 7]);
    const st = patchStand();
    expect(st.fehler).toEqual([]);
    expect(st.zustand).toBe("gesetzt");
  }, 120000);   // 23.12 : patchStand rejoue toutes les couches d'App.jsx, 24 s seul ; le délai, pas la mesure
});
