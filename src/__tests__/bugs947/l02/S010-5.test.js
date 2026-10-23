// ============================================================
//  BUGS-947 · L02 · S010-5 (MEDIUM)
//  UN IMPORT DE TRADUCTIONS RATÉ NE SE REDEMANDAIT JAMAIS.
//
//  LE FAIT. `uebersetzungenLaden` garde le morceau en vol dans `autoLaufend`
//  pour ne le demander qu'une fois :
//
//      if (!autoLaufend) {
//        autoLaufend = import("./i18n.auto.js")
//          .then((m) => uebersetzungenEinmischen(m && m.default))
//          .catch(() => false);
//      }
//      return autoLaufend;
//
//  Le `.catch` ne LIBÈRE PAS le verrou : il transforme `autoLaufend` en une
//  promesse qui tient `false` pour toujours. La garde `if (!autoLaufend)`
//  voit alors une promesse — donc vraie — et le morceau ne repart plus.
//
//  CE QUE ÇA COÛTE. 841 ko de traductions arrivent par ce seul chemin depuis
//  le 13.09. Un réseau coupé une seconde au démarrage — le cas NORMAL sur un
//  chantier — et l'écran reste en allemand jusqu'au prochain rechargement
//  complet de la page, pour un Polonais comme pour un Roumain. Changer de
//  langue dans le sélecteur n'y change rien : `setActiveLang` rappelle
//  `uebersetzungenLaden`, qui rend la même promesse morte.
//
//  LA RÉPARATION : le verrou revient à `null` dans le `.catch`. Le prochain
//  appel redemande.
//
//  COMMENT CE BANC MESURE SANS RÉSEAU. On ne peut pas faire échouer un
//  `import()` statique du vrai fichier. On joue donc la MÉCANIQUE DU VERROU
//  à l'identique — c'est elle, et elle seule, qui portait le défaut — puis on
//  vérifie sur la SOURCE livrée que le `.catch` libère bien.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const I18N_SRC = fs.readFileSync(path.resolve(process.cwd(), "src/i18n.js"), "utf8");

/** La mécanique de `uebersetzungenLaden`, dans ses deux versions, avec un
 *  chargeur qu'on peut faire échouer. */
function fabrique({ libere }) {
  let autoLaufend = null;
  let appels = 0;
  const laden = (holen) => {
    if (!autoLaufend) {
      appels += 1;
      autoLaufend = holen()
        .then(() => true)
        .catch(() => (libere ? ((autoLaufend = null), false) : false));
    }
    return autoLaufend;
  };
  return { laden, appels: () => appels };
}

const kaputt = () => Promise.reject(new Error("Failed to fetch"));
const gut = () => Promise.resolve({ default: { fr: {} } });

// ------------------------------------------------------------
//  ① TÉMOIN — L'ANCIEN VERROU NE SE REND JAMAIS.
// ------------------------------------------------------------
describe("① TÉMOIN — un échec et l'écran reste en allemand pour la vie de la page", () => {
  it("l'ancien `.catch(() => false)` ne redemande JAMAIS, même après dix essais", async () => {
    const f = fabrique({ libere: false });
    expect(await f.laden(kaputt)).toBe(false);
    for (let i = 0; i < 10; i++) expect(await f.laden(gut), "le réseau est revenu…").toBe(false);
    expect(f.appels(), "…et pourtant un seul appel a jamais été tenté").toBe(1);
  });
});

// ------------------------------------------------------------
//  ② LA RÉPARATION — LE VERROU SE REND, ET SEULEMENT SUR ÉCHEC.
// ------------------------------------------------------------
describe("② le verrou corrigé", () => {
  it("⭐ après un échec, l'appel suivant REDEMANDE et réussit", async () => {
    const f = fabrique({ libere: true });
    expect(await f.laden(kaputt)).toBe(false);
    expect(await f.laden(gut), "le retour du réseau est enfin pris").toBe(true);
    expect(f.appels()).toBe(2);
  });

  it("une suite d'échecs redemande à CHAQUE fois — rien ne s'use", async () => {
    const f = fabrique({ libere: true });
    for (let i = 0; i < 4; i++) expect(await f.laden(kaputt)).toBe(false);
    expect(f.appels()).toBe(4);
    expect(await f.laden(gut)).toBe(true);
    expect(f.appels()).toBe(5);
  });

  it("⭐ le SUCCÈS garde son verrou : les 841 ko ne partent pas deux fois", async () => {
    // C'est tout l'objet du verrou, et la réparation ne doit pas l'abîmer.
    const f = fabrique({ libere: true });
    expect(await f.laden(gut)).toBe(true);
    for (let i = 0; i < 5; i++) expect(await f.laden(gut)).toBe(true);
    expect(f.appels(), "un seul téléchargement").toBe(1);
  });

  it("deux appels SIMULTANÉS pendant le vol partagent la même promesse", async () => {
    const f = fabrique({ libere: true });
    const [a, b] = await Promise.all([f.laden(gut), f.laden(gut)]);
    expect([a, b]).toEqual([true, true]);
    expect(f.appels()).toBe(1);
  });
});

// ------------------------------------------------------------
//  ③ LA SOURCE LIVRÉE — le `.catch` libère bien le verrou.
// ------------------------------------------------------------
describe("③ `src/i18n.js` : le verrou est rendu dans le `.catch`", () => {
  it("⭐ plus de `.catch(() => false)` nu", () => {
    expect(I18N_SRC).not.toMatch(/\.catch\(\(\)\s*=>\s*false\)/);
  });

  it("le `.catch` remet `autoLaufend` à `null` et rend toujours `false`", () => {
    expect(I18N_SRC).toContain(".catch(() => { autoLaufend = null; return false; });");
  });

  it("la garde et la mise en cache n'ont pas bougé", () => {
    // La réparation ne touche QUE le chemin d'échec.
    expect(I18N_SRC).toContain("if (!autoLaufend) {");
    expect(I18N_SRC).toContain("return autoLaufend;");
    expect(I18N_SRC).toContain('autoLaufend = import("./i18n.auto.js")');
    expect(I18N_SRC).toContain("if (autoEingemischt) return Promise.resolve(true);");
  });
});
