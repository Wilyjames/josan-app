// ============================================================
//  BUGS-947 · L01 · JOSAN-V2-R05 — MINUIT ETAIT UNE HEURE INVALIDE.
//
//  `parseHM` rend des MINUTES depuis minuit, donc `parseHM("00:00")`
//  vaut 0 — et 0 est falsy. `saveIst` se gardait sur
//  `!parseHM(von)||!parseHM(bis)` : une saisie de nuit qui commence ou
//  finit à 00:00 était refusée avec « Zeiten im Format HH:MM », alors que
//  le format était juste. Le relevé de l'homme ne pouvait pas être saisi.
//
//  Ce banc rejoue `parseHM` pour de vrai (lib/format.js s'importe) puis
//  mesure, sur le texte, que la garde de `saveIst` distingue bien « zéro »
//  de « illisible ».
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parseHM } from "../../../lib/format.js";
import { quelle } from "../../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();

describe("JOSAN-V2-R05 · 00:00 est une heure, pas une absence d'heure", () => {
  it("parseHM rend 0 pour minuit et null pour l'illisible — le piege est reel", () => {
    expect(parseHM("00:00")).toBe(0);
    expect(!parseHM("00:00")).toBe(true);        // le piege, mot pour mot
    expect(parseHM("")).toBe(null);
    expect(parseHM("abc")).toBe(null);
    // La garde neuve, rejouee ici : elle laisse passer minuit…
    expect(parseHM("00:00") == null || parseHM("06:00") == null).toBe(false);
    // … et refuse toujours l'illisible.
    expect(parseHM("abc") == null || parseHM("06:00") == null).toBe(true);
  });

  it("saveIst ne se garde plus sur la vacuite de la valeur", () => {
    expect(APP).not.toContain("if(!parseHM(von)||!parseHM(bis))return toast(");
    // S031-1, plus tard dans ce meme lot, a resserre la garde : elle juge
    // desormais la CHAINE (istHM) et refuse aussi « 25:99 » et « 08:00xyz ».
    // Ce que R05 garde — minuit passe — est assure par istHM("00:00"), que
    // le banc de S031-1 mesure. On epingle ici l intention, pas la forme.
    expect(APP).toContain('if(!istHM(von)||!istHM(bis))return toast(tt("Zeiten im Format HH:MM"),"warn");');
    expect(APP).not.toContain("if(!parseHM(von)");
  });
});
