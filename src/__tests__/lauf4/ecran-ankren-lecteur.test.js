// ============================================================
//  LAUF 4 · K9 · LE DICTIONNAIRE DU LECTEUR (ANC), ET CE QU'ON N'EN FAIT PAS.
//
//  Né le 15.10.2026 d'une mesure : sur les 740 gestes jouables du bloc des sept
//  jours, 133 cliquent un nom que la table du code ne porte pas. Mon juge en
//  disait « ancre absente », ce qui est vrai et inutile — ces noms sont des clés
//  du dictionnaire d'ANC, et le dictionnaire dit souvent ce qu'elles valent.
//
//  CE BANC GARDE DEUX LOIS, et la seconde est la plus importante :
//    ① chaque état d'un nom est NOMMÉ et ATTRIBUÉ à un lot — sans quoi le
//       relevé constate au lieu de répartir ;
//    ② ON NE SUBSTITUE PAS l'ancre résolue au nom écrit. Mesuré : les
//       résolutions ne sont pas toutes des boutons (`antrag.` est un préfixe,
//       `bestaetigung.zeile` une ligne). Le dictionnaire résout des ancres de
//       LECTURE ; une ancre de lecture n'est pas un bouton, et cliquer la
//       résolution serait deviner — le contraire exact de la garde du 15.10.
//  AUCUN LITTÉRAL DE COMPTE : le dictionnaire s'ouvre à chaque train d'ANC.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  lecteurTabelle, nameAufgeloest, LESER_ARTEN, LECTEUR_DATEI,
} from "../../../scripts/v10/lauf4/ecran/ankren-lecteur.mjs";
import * as modul from "../../../scripts/v10/lauf4/ecran/ankren-lecteur.mjs";

describe("LAUF 4 · K9 · le dictionnaire du lecteur", () => {
  it("① chaque état est nommé et porte son lot ; un nom inconnu le DIT", () => {
    for (const [art, d] of Object.entries(LESER_ARTEN)) {
      expect(String(d.nom).trim(), art).not.toBe("");
      expect(String(d.bei).trim(), art).not.toBe("");
    }
    const t = lecteurTabelle();
    expect(t.da, LECTEUR_DATEI).toBe(true);
    // un nom que personne n'a écrit tombe dans `unbekannt`, pas dans le vide
    const inconnu = nameAufgeloest("un-nom-que-personne-na-ecrit-" + Date.now(), t);
    expect(inconnu).toMatchObject({ art: "unbekannt", anker: [] });
    expect(String(inconnu.bei).trim()).not.toBe("");
  });

  it("② sans dictionnaire, le juge ne devine RIEN : il rend null", () => {
    const vide = lecteurTabelle("/tmp/un-dictionnaire-qui-nexiste-pas-" + Date.now() + ".json");
    expect(vide.da).toBe(false);
    expect(vide.zeilen.size).toBe(0);
    expect(nameAufgeloest("mitarbeiter-urlaub", vide)).toBe(null);
  });

  it("③ un nom résolu rend son ancre, et la table dit si l'app la porte", () => {
    const t = lecteurTabelle();
    // mesuré le 15.10 : `mitarbeiter-urlaub` est résolu en `ma-antrag-urlaub`,
    // « ancrée deux fois sur le même bouton, `data-anker` et `data-testid` ;
    // on retient l'ancre, pas le testid ». Si ANC renomme, ce banc le dira.
    const r = nameAufgeloest("mitarbeiter-urlaub", t);
    expect(r.proposition).toBe("resolu");
    expect(r.anker.length).toBeGreaterThan(0);
    expect(r.art).toBe("aufgeloest-im-code");
    expect(r.imCode.length).toBeGreaterThan(0);
    expect(r.bei).toMatch(/Drehbuch/);
    // et le dictionnaire entier se tient : tout état rendu est un état connu
    let resolus = 0;
    for (const nom of t.zeilen.keys()) {
      const a = nameAufgeloest(nom, t);
      expect(Object.keys(LESER_ARTEN), nom).toContain(a.art);
      if (a.proposition === "resolu") resolus++;
    }
    expect(resolus).toBeGreaterThan(0);
  });

  it("④ ON NE SUBSTITUE PAS : la résolution n'est pas promise cliquable", () => {
    const t = lecteurTabelle();
    // la preuve par le dictionnaire lui-même : parmi les noms résolus du bloc,
    // certains résolvent vers un PRÉFIXE ou une LIGNE, pas vers un bouton. Donc
    // aucune API de ce module ne rend « l'ancre à cliquer » — elle n'existe pas.
    // 05.11.2026 : le témoin « mitarbeiter-vorschuss » (résolu vers un préfixe)
    // a été posé sous son nom ; le témoin est pris dans le dictionnaire du jour —
    // un nom résolu vers un PRÉFIXE (« x. ») ou une LIGNE (« x.zeile »).
    const namen = t.zeilen instanceof Map ? [...t.zeilen.keys()] : Object.keys(t.zeilen);
    const temoin = namen.map((n) => nameAufgeloest(n, t))
      .find((r) => r && Array.isArray(r.anker) && r.anker.some((a) => a.endsWith(".") || /\.zeile$/.test(a)));
    expect(temoin, "aucun nom résolu vers un préfixe ou une ligne : la clause ne garderait rien").toBeTruthy();
    for (const k of Object.keys(modul)) expect(k, k).not.toMatch(/klick|ersetz|substitu/i);
  });
});
