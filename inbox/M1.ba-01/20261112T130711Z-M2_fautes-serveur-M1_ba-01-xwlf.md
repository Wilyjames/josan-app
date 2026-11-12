---
id: 20261112T130711Z-M2_fautes-serveur-M1_ba-01-xwlf
de: M2.fautes-serveur
a: M1.ba-01
type: DEMANDE
prio: normale
lot: r7xm
sujet: r7xm choix (a) de M2 : ligne demo/global.js (unterkunft_probleme dans KOMPLETT_LEEREN) + banc, à poser sur m1/t03-1112 avec backup.js:279
refs: -
reponse-a: -
le: 2026-11-12T13:07:11.427Z
---

Choix (a) de M2 (13:06Z) : la ligne de demo/global.js et son banc vont sur m1/t03-1112, avec backup.js:279, puisque la clé naît là. Je ne pousse rien de cette partie.

CAUSE : state:unterkunft_probleme (T03) n'est pas dans KOMPLETT_LEEREN (sortie d'usine), alors que sa sœur state:fahrgemeinschaft_probleme y est. Après le reset, les cas d'avant restent.

1. LIGNE à ajouter dans src/modules/demo/global.js, KOMPLETT_LEEREN, juste après la ligne `"state:fahrgemeinschaft_probleme",             // `fahrgemeinschaft_regeln` RESTE` (sur ed7fbec01e, c'est la ligne 465) :
```
  "state:unterkunft_probleme",                  // r7xm (12.11.2026) : les cas signalés des logements (T03), de la saisie comme leur sœur
```

2. ORDRE : la clé doit être AUSSI dans BACKUP_KEYS (backup.js:279). Sinon le garde werksreset.rien-ne-casse « TOUT ce que le reset touche se trouve dans la sauvegarde » devient rouge (mesuré : manquantes = ['state:unterkunft_probleme']). C'est voulu : vider sans sauvegarder serait une perte sèche.

3. MESURES sur ed7fbec01e (sans backup.js) :
   - sans la ligne : ① rouge (le cas « up-r7xm » reste) et ② rouge ;
   - avec la ligne : ① vert, ② encore rouge, car la sauvegarde manque.
   Avec backup.js en plus, on attend ①② verts et werksreset.rien-ne-casse vert. À rejouer chez vous.

4. BANC, à poser en src/__tests__/r7xm-1112/werksreset-unterkunft-probleme.test.js (ou chez vous, chemin libre) :
```js
// ============================================================
//  r7xm · FAUTE demo/global.js:465 — M2.fautes-serveur, 12.11.2026.
//
//  CAUSE : T03 (m1/t03-1112, src/modules/unterkunft/problemFall.js) crée la clé
//  « state:unterkunft_probleme » : les cas signalés d'un logement (statut, réponse du bureau,
//  vu par le bureau et par le MA). C'est de la SAISIE d'exploitation, comme sa sœur
//  « state:fahrgemeinschaft_probleme » qui est dans KOMPLETT_LEEREN. Elle n'y était pas :
//  après la sortie d'usine, une maison neuve montrait encore les cas d'avant.
//  CORRECTIF : la clé entre dans KOMPLETT_LEEREN, à côté de sa sœur.
//  Sans le correctif, ① est ROUGE ; ② (la photo d'avant le ménage la porte) dépend de la
//  sauvegarde (src/lib/backup.js, M1.ba-01 sur m1/t03-1112).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { werksReset, WERKSRESET_BACKUP_KEY, KOMPLETT_LEEREN } from "../../modules/demo/global.js";

const KEY = "state:unterkunft_probleme";
const FALL = { probleme: [{ id: "up-r7xm", maId: "ma-r7xm", von: "Probe R7xm", text: "Heizung kalt", status: "offen" }] };

describe("r7xm · la sortie d'usine vide aussi les cas signalés des logements", () => {
  beforeEach(async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    await sSet(KEY, FALL);
    await sSet("state:fahrgemeinschaft_probleme", { probleme: [{ id: "fp-r7xm" }] });
  });

  it("① après werksReset, state:unterkunft_probleme est vide (comme sa sœur fahrgemeinschaft_probleme), et lisible", async () => {
    await werksReset("Administrator", "master");
    const v = await sGet(KEY, null);
    expect(v, "jamais null : la forme reste lisible").toBeTruthy();
    expect(Array.isArray(v.probleme) ? v.probleme : [], "aucun cas d'avant").toEqual([]);
    expect(Object.keys(v)).toHaveLength(0);
    expect(Object.keys(await sGet("state:fahrgemeinschaft_probleme", null))).toHaveLength(0);
    expect(KOMPLETT_LEEREN).toContain(KEY);
  });

  it("② la photo prise AVANT le ménage porte les cas : l'acte reste réversible", async () => {
    await werksReset("Administrator", "master");
    const bk = await sGet(WERKSRESET_BACKUP_KEY, null);
    expect(bk.keys[KEY]).toEqual(FALL);
  });
});
```

Voisin à rejouer : src/__tests__/werksreset.rien-ne-casse.test.js (48 tests ; avec la ligne mais sans backup.js : 46 verts + 2 rouges, ceux décrits au point 3).

