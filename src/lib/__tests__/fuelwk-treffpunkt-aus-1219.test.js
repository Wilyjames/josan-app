// ============================================================
//  BANCS AUS §7 · lot 2 (DOSSIER, 19.12.2026) — flotte:fuelwk_treffpunkt (« an » en prod 0602), KS-12 F-01/F-02,
//  lue par src/lib/geld.js#calcFuelWeek (paramètre `schalterEin`, lecteur pur lib/schalterKarte.js). Aucun banc ne la citait.
//   ① lecteur : absente, « aus », « AN », « true », « » (vide), « ein » → false ; seul « an » → true.
//   ② helpers sous AUS : fuelVerbrauch(sd, false) = sd.verbrauch tel quel (vide, 0, texte compris) — l'expression d'avant.
//   ③ geld.js : calcFuelWeek lit la clé par défaut ; sous AUS, la destination = `basis` = l'expression d'avant KS-12
//      (861dcdca96^ : `const zl=clean(week.blocks[e.block]?.addr)||baustellenAdresse(sd.baustellenAdr,e.baustelle)`),
//      et le Treffpunkt n'est cherché que sous la clé ; les litres = `km2*fuelVerbrauch(sd,schalterEin)/100` (avant : `km2*sd.verbrauch/100`).
//  Lecture de texte pour ③ : calcFuelWeek appelle un service de distance ; rien n'est exécuté, aucun réseau. Aucun fichier de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen, schalterAn } from "../schalterKarte.js";
import { FLOTTE_FUELWK_SCHALTER, fuelVerbrauch } from "../fuelwkTreffpunkt.js";

const KLAR = "flotte:fuelwk_treffpunkt";
const WURZEL = path.resolve(__dirname, "../../..");
const GELD = fs.readFileSync(path.join(WURZEL, "src/lib/geld.js"), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

describe("§7 lot 2 · flotte:fuelwk_treffpunkt · AUS = le calcul d'avant", () => {
  it("① lecteur : seul « an » allume", () => {
    expect(FLOTTE_FUELWK_SCHALTER).toBe(KLAR);
    karte({}); expect(schalterAn(KLAR)).toBe(false);
    for (const w of ["aus", "AN", "true", "", "ein"]) { karte({ [KLAR]: w }); expect(schalterAn(KLAR), w).toBe(false); }
    karte({ [KLAR]: "an" }); expect(schalterAn(KLAR)).toBe(true);
  });
  it("② fuelVerbrauch sous AUS = sd.verbrauch tel quel", () => {
    for (const v of [undefined, null, "", 0, "0", "7.5", 9, "abc"]) expect(fuelVerbrauch({ verbrauch: v }, false), String(v)).toBe(v);
    expect(fuelVerbrauch({}, false)).toBe(undefined);
    expect(fuelVerbrauch({ verbrauch: "" }, true)).toBe(8);   // contre-épreuve : la clé change bien quelque chose
  });
  it("③ geld.js : la clé par défaut ; sous AUS, destination et litres = les expressions d'avant KS-12", () => {
    const kopf = GELD.match(/export async function calcFuelWeek\((.*?)\)\{/);
    expect(kopf && kopf[1]).toBe("data,sd,wt,fuelwk,setFuelwk,toast,schalterEin=fuelwkSchalterAn(FLOTTE_FUELWK_SCHALTER)");
    expect(GELD).toMatch(/import \{ schalterAn as fuelwkSchalterAn \} from "\.\/schalterKarte\.js"/);
    const start = GELD.indexOf("export async function calcFuelWeek("); const koerper = GELD.slice(start, GELD.indexOf("\nexport ", start + 10));
    expect(koerper).toContain("const basis=clean(week.blocks[e.block]?.addr)||baustellenAdresse(sd.baustellenAdr,e.baustelle),zl=schalterEin?await fuelZielMitTreffpunkt(week,e,basis):basis;");
    expect(koerper).toContain("const l=km2*fuelVerbrauch(sd,schalterEin)/100;");
    expect(koerper.match(/fuelZielMitTreffpunkt\(/g).length).toBe(1);
    expect(koerper.match(/\bschalterEin\b/g).length).toBe(3);   // le paramètre + les deux usages ci-dessus, rien d'autre
  });
});
