// ============================================================
//  M8 · 22.11.2026 · lot demo-akte-semis — CONTRE-BANC : L'ORDRE D'AVANT (les semis d'abord) INCHANGÉ.
//  Vert sur 6fbf1afa6a ET après la correction : même phrase, mêmes pièces, mêmes AKTEN (le récit ci-dessous est
//  celui du banc rouge, demo-akte-semis.test.js).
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
import { dokumentAblage } from "../../lib/dokument/ablage.js";
import { postfachBaustellen } from "../../modules/dateien/logic.js";
import { postfachStartKey } from "../../modules/dateien/postfachOrdnung.js";
import { gruppeAusBaustelleKey } from "../../modules/phasec/gruppe.js";
import { checklisteAbgleich, ABGLEICH } from "../../lib/checkliste.js";
import { aktenRegisterAus, AKTEN_KEY } from "../../lib/akte.js";
import { DOKUMENTATIONEN_KEY } from "../../modules/dokumentation/archiv.js";

const JETZT = new Date(2026, 10, 18, 10, 0, 0);   // mercredi de la KW 47

async function welt() {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  const d = demoData();
  await seedeDemoRest(d);
  const erg = await seedeDemoOktober(d);
  return { d, erg };
}
const register = async () => aktenRegisterAus(await sGet(AKTEN_KEY, null), await sGet(DOKUMENTATIONEN_KEY, null));
const abgleichVon = (weeks, reg, key) => { const g = gruppeAusBaustelleKey(weeks, key); return g ? checklisteAbgleich(reg, g, null).stand : "keine Gruppe"; };

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"], shouldAdvanceTime: true }); vi.setSystemTime(JETZT); });
afterAll(() => { vi.useRealTimers(); });

describe("démo : l'ordre d'avant (les semis d'abord) rend ce qu'il rendait", () => {
  it("même phrase, mêmes pièces, mêmes AKTEN que 6fbf1afa6a", async () => {
    const { d, erg } = await welt();
    expect(erg.stand.dokumente).toBe("3 Checkliste(n) mit Akte · 1 LN freigegeben (Karlsruhe Gbf)");
    const liste = await dokumentAblage.liste();
    expect(liste.map((x) => x.id).filter((id) => /^dok-demo-(checkliste|lnw)-/.test(id)).sort()).toEqual([
      "dok-demo-checkliste-AKTE-2026-0001-A-2301",
      "dok-demo-checkliste-AKTE-2026-0002-A-2291",
      "dok-demo-checkliste-AKTE-2026-0003-A-2314",
      "dok-demo-lnw-09.11-15.11.26|0",
    ]);
    const reg = await register();
    expect(reg.eintraege.map((e) => `${e.nummer} ${e.schluessel.join(",")}`)).toEqual([
      "AKTE-2026-0001 a:a-2301,n:mannheim rbf",
      "AKTE-2026-0002 a:a-2291,n:kaiserslautern hbf",
      "AKTE-2026-0003 a:a-2314,n:neustadt (weinstr.)",
    ]);
    expect(abgleichVon(d.weeks, reg, postfachStartKey(postfachBaustellen(d.weeks), new Date()))).toBe(ABGLEICH.OK);
    const zweit = await seedeDemoOktober(d);
    expect(zweit.stand.dokumente).toBe("5 Dokument(e) schon vorhanden: nichts gesät");
  }, 240000);
});
