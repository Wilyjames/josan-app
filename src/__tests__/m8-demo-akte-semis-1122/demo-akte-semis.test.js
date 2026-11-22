// ============================================================
//  M8 · 22.11.2026 · lot demo-akte-semis — BANC ROUGE PUIS VERT (mode démo en mémoire seulement).
//
//  LE DÉFAUT (banc n°526, ckl-wer-kontrast-1280) : en démo, ~1 fois sur 2, la Checkliste du Baustellen-Postfach
//  s'ouvre sur « Noch keine Akte für diese Baustelle ». LA CAUSE : deux écrivains de `state:dokumente` partent
//  ensemble au chargement de la démo —
//   · la dérivation du plan (lib/dokument/planFolger.js), lancée par App.jsx (effet « 516 ») dès que le
//     navigateur est libre (5 s au plus), range un LN et une Checkliste par grappe, SANS Akte ;
//   · la chaîne des semis (seedeDemoRest, puis seedeDemoOktober : palette, puis « dokumente »).
//  Si la dérivation arrive la première, `dokumente.demodata.js` lisait « 25 Dokument(e) schon vorhanden » et ne
//  posait RIEN, pas même l'AKTE (`aktenRepository.konsolidieren`) : `checklisteAbgleich` rend alors OHNE_AKTE.
//
//  ICI L'ORDRE EST FORCÉ (pas de hasard) : la dérivation du plan PUIS les semis ; l'horloge est figée
//  (mercredi 18.11.2026, 10 h) pour que le Kasten d'ouverture du Postfach (`postfachStartKey`) soit fixe.
//  ROUGE sur 6fbf1afa6a : le semis dit « nichts gesät », le Kasten d'ouverture est OHNE_AKTE.
//  VERT : les trois AKTEN sont posées, rien n'est doublé (une Checkliste par A-Nummer, un LN par Kasten), et
//  l'ordre d'avant (semis d'abord) rend exactement ce qu'il rendait.
//  HORS LIGNE : les magasins de mémoire (setDemo(true)), aucune porte réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { demoData } from "../../lib/demoData.js";
import { seedeDemoOktober } from "../../lib/demoWeltOktober.js";
import { seedeDemoRest } from "../../lib/demoWeltRest.js";
import { planFolgenAufGeraet } from "../../lib/dokument/planFolger.js";
import { dokumentAblage } from "../../lib/dokument/ablage.js";
import { freigabeStand } from "../../lib/dokument/vertrauen.js";
import { postfachBaustellen } from "../../modules/dateien/logic.js";
import { postfachStartKey } from "../../modules/dateien/postfachOrdnung.js";
import { gruppeAusBaustelleKey } from "../../modules/phasec/gruppe.js";
import { checklisteAbgleich, ABGLEICH, CHECKLISTE_VORLAGE } from "../../lib/checkliste.js";
import { aktenRegisterAus, AKTEN_KEY } from "../../lib/akte.js";
import { DOKUMENTATIONEN_KEY } from "../../modules/dokumentation/archiv.js";

const JETZT = new Date(2026, 10, 18, 10, 0, 0);   // mercredi de la KW 47
const GESAET = ["Kaiserslautern Hbf", "Mannheim Rbf", "Neustadt (Weinstr.)"];   // les trois grappes que le semis tranche

async function welt({ planZuerst }) {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  const d = demoData();
  await seedeDemoRest(d);
  // L'ordre que le navigateur ne garantit pas, forcé ici : la dérivation du plan, comme App.jsx la lance
  // pour la session de la Disposition (anlass « laden », sans marque d'appareil).
  if (planZuerst) await planFolgenAufGeraet(d, { ablage: dokumentAblage, von: "Disposition", wer: "master|", anlass: "laden", lager: null });
  const erg = await seedeDemoOktober(d);
  return { d, erg };
}
const register = async () => aktenRegisterAus(await sGet(AKTEN_KEY, null), await sGet(DOKUMENTATIONEN_KEY, null));
const abgleichVon = (weeks, reg, key) => { const g = gruppeAusBaustelleKey(weeks, key); return g ? checklisteAbgleich(reg, g, null).stand : "keine Gruppe"; };

// UN monde par fichier : la dérivation du plan et la porte des documents gardent des clichés de module ; un
// second monde dans le même fichier ne repartirait pas de zéro (l'ordre d'avant est dans semis-zuerst-1122).
let W;
beforeAll(async () => { vi.useFakeTimers({ toFake: ["Date"], shouldAdvanceTime: true }); vi.setSystemTime(JETZT); W = await welt({ planZuerst: true }); }, 240000);
afterAll(() => { vi.useRealTimers(); });

describe("démo : l'AKTE du semis ne dépend plus de l'ordre (plan d'abord)", () => {
  it("la dérivation du plan PUIS les semis : le semis pose ses AKTEN, le Kasten d'ouverture a son Akte", async () => {
    const { d, erg } = W;
    expect(erg.fehler).toEqual([]);
    expect(erg.stand.dokumente).not.toMatch(/nichts gesät/);
    const reg = await register();
    expect(reg.eintraege.length).toBe(3);
    const bs = postfachBaustellen(d.weeks);
    const start = postfachStartKey(bs, new Date());
    expect(start).toBe("16.11-22.11.26|0");
    expect(abgleichVon(d.weeks, reg, start), "Kasten d'ouverture du Postfach").toBe(ABGLEICH.OK);
    for (const name of GESAET) {
      const b = bs.find((x) => x.title === name);
      expect(abgleichVon(d.weeks, reg, b.key), name).toBe(ABGLEICH.OK);
    }
  }, 120000);

  it("rien n'est doublé : une Checkliste par A-Nummer, un LN par Kasten, le LN du plan est celui qui est libéré", async () => {
    const liste = await dokumentAblage.liste();
    const ck = liste.filter((x) => x.vorlage === CHECKLISTE_VORLAGE);
    const proAnr = {};
    for (const x of ck) { const a = String(x.anr || x.baustelle); proAnr[a] = (proAnr[a] || 0) + 1; }
    for (const [a, n] of Object.entries(proAnr)) expect(n, `Checklisten pour ${a}`).toBe(1);
    const ln = liste.filter((x) => /^LNW-/.test(String(x.vorlage || "")));
    const proKasten = {};
    for (const x of ln) proKasten[x.baustelle] = (proKasten[x.baustelle] || 0) + 1;
    for (const [k, n] of Object.entries(proKasten)) expect(n, `LN pour ${k}`).toBe(1);
    const frei = ln.filter((x) => freigabeStand(x));
    expect(frei.length).toBe(1);
    expect(liste.filter((x) => /^dok-demo-(checkliste|lnw)-/.test(x.id)).map((x) => x.id)).toEqual([]);   // rien de posé en double à côté du plan
  }, 120000);

  it("rejoué après un premier passage (plan d'abord) : rien de neuf, ni Akte ni pièce", async () => {
    const { d } = W;
    const vorher = { dok: JSON.stringify(await dokumentAblage.liste()), akten: JSON.stringify(await sGet(AKTEN_KEY, null)) };
    const zweit = await seedeDemoOktober(d);
    expect(zweit.fehler).toEqual([]);
    expect(JSON.stringify(await sGet(AKTEN_KEY, null))).toBe(vorher.akten);
    expect(JSON.stringify(await dokumentAblage.liste())).toBe(vorher.dok);
  }, 120000);
});
