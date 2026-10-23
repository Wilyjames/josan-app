// ============================================================
//  SIM5 · X05 — UN REFUS QUI PARLE ALLEMAND A QUI NE LE LIT PAS
//  N'A PARLE QU'A MOITIE.
//
//  23.10.2026, O4. Trouvé par la relecture du lot C (f9eb3bd32 ③) sur mon
//  propre correctif de cette nuit (d3af3988a), et c'est juste.
//
//  CE QUE MON CORRECTIF A FAIT, ET CE QU'IL A OUBLIE. Jusqu'a cette nuit,
//  `stammdatenSchreiben` posait `e.bereitsGemeldet = true` et App.jsx:2441
//  se taisait (`if(!e?.bereitsGemeldet) toast(tt(schreibFehlerText(e)))`).
//  La phrase « Lohnsätze nicht gespeichert — Stammdaten unverändert
//  gelassen. » n'atteignait donc JAMAIS l'ecran par ce chemin. Mon correctif
//  a retire l'affirmation : la phrase part maintenant au toast — EN
//  ALLEMAND, sur un ecran turc, polonais, roumain, francais ou anglais, car
//  `tt` retombe sur la clef quand elle n'est pas au dictionnaire.
//
//  ⚠ LA PHRASE N'EST PAS DE MOI : elle existait, mot pour mot, au meme
//  endroit (les bancs n428 et n429 la citent depuis longtemps). Ce que mon
//  lot a change, c'est qu'elle est maintenant VUE. Le trou de dictionnaire
//  est anterieur ; la visibilite est de moi. Les deux se disent.
//
//  POURQUOI CE N'EST PAS UNE QUESTION DE DOCTRINE, et c'est ce qui separe ce
//  pas de BLANC-O4-PUSH-05 (ou j'ai REFUSE d'ecrire des traductions) : les
//  DEUX AUTRES sorties de `schreibFehlerText` — `KOLLISION_MELDUNG` et le
//  repli « Speichern fehlgeschlagen » — sont deja traduites dans les CINQ
//  langues (clause ③). La maison traduit cette famille ; il manquait UNE
//  entree, dans la meme fonction, pour le meme `tt`. Il n'y a rien a
//  inventer : chaque mot de mes cinq phrases est repris d'une traduction
//  que la maison porte deja (le detail mot par mot est au fix §3).
//
//  LE PIEGE DU PLI (clause ④) : la phrase porte « — », et `ausWoerterbuch`
//  (i18n.js:3342) coupe sur ce separateur quand la clef ENTIERE manque. Mais
//  aucune des deux moities n'est au dictionnaire non plus : le pli ne peut
//  donc rien sauver, et seule la clef entiere repare. La clause le mesure
//  au lieu de le supposer.
//
//  OU VIVENT LES CINQ TRADUCTIONS : `src/i18n.js`, en fin de fichier.
//  Le dictionnaire est PRETE a O4 par ecrit (PERIMETRES-SIM5.md:115-118,
//  21.10 21 h 20 : « O4 et O7 [...] peuvent AJOUTER leurs clefs a
//  src/i18n.js, chacune les siennes, en fin de bloc, jamais une retouche des
//  clefs d'autrui »). `src/i18n.auto.js` est genere par un script qui
//  APPELLE translate.googleapis.com : je ne l'ecris pas, et je ne le lance
//  pas. La fin propre est connue et elle n'est pas de mon ressort : a la
//  fusion, la clef rejoint `i18n.auto.js` et le bloc se retire — c'est
//  exactement ce que le lot L02 de BUGS-947 a ecrit pour S007-2
//  (i18n.js:2180-2188), et je prends le meme chemin plutot que d'en
//  inventer un.
//
//  A RELIRE PAR QUI TIENT LA LANGUE : le turc, le polonais et le roumain
//  sont poses SANS LOCUTEUR, par assemblage de traductions maison. Ils sont
//  listes comme DOUTEUX au fix §3, comme l'exige la note d'ABW-X16-LANG-02.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ttFor } from "../../i18n.js";
import { schreibFehlerText, KOLLISION_MELDUNG } from "../storage.js";
import { stammdatenSchreiben } from "../lohnsaetze.js";

const CR = String.fromCharCode(13), LF = String.fromCharCode(10);
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8").split(CR + LF).join(LF);
const APP = src("../../legacy/App.jsx");

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Les cinq phrases attendues. Chaque mot vient d'une traduction maison.
 *  SIM5 T4 (23.10, tranché par la principale, prompt de reprise §14.4) : la
 *  clef vit dans son foyer `src/i18n.auto.js` (posée par O1, e0704a0b3) et le
 *  bloc O4_STAMM_REFUS a quitté i18n.js. tr/pl/ro suivent donc la source
 *  e0704a0b3. Choix de mots, pas une garde relâchée — et AUCUNE des deux
 *  formulations n'a été relue par un locuteur (§14.5) : à faire relire. */
const ATTENDU = {
  fr: "Taux horaires non enregistrés — données de base laissées inchangées.",
  en: "Wage rates not saved — master data left unchanged.",
  tr: "Ücret tarifeleri kaydedilmedi — ana veriler değiştirilmeden bırakıldı.",
  pl: "Nie zapisano stawek płac — dane podstawowe pozostawiono bez zmian.",
  ro: "Tarifele salariale nu au fost salvate — datele de bază au rămas neschimbate.",
};

/** La phrase telle que l'app la produit — jouee, jamais recopiee. */
async function phraseDerVraieQuelle() {
  let jete = null;
  try {
    await stammdatenSchreiben({ lohnsaetze: { standard: 20 }, mitarbeiter: [] },
      { schreiben: async () => false, drole: "lohn" });
  } catch (e) { jete = e; }
  if (!jete) throw new Error("le refus ne jette plus : ce banc ne mesure plus rien");
  return schreibFehlerText(jete);   // LE MEME appel qu'App.jsx:2441
}

describe("① la phrase vient du vrai chemin, pas d'une copie", () => {
  it("stammdatenSchreiben -> schreibFehlerText rend bien la phrase du refus", async () => {
    const p = await phraseDerVraieQuelle();
    expect(p).toBe("Lohnsätze nicht gespeichert — Stammdaten unverändert gelassen.");
  });

  it("et elle ATTEINT l'ecran : App.jsx la passe a tt, et plus rien ne la retient", async () => {
    // Mesure en LECTURE seule sur le fichier d'O1.
    expect(APP, "le toast traduit").toContain("toast(tt(schreibFehlerText(e)),\"err\")");
    expect(APP, "et la garde qui le taisait est toujours la").toContain("if(!e?.bereitsGemeldet)");
    let jete = null;
    try {
      await stammdatenSchreiben({ lohnsaetze: { standard: 20 }, mitarbeiter: [] },
        { schreiben: async () => false, drole: "lohn" });
    } catch (e) { jete = e; }
    expect(jete.bereitsGemeldet,
      "depuis d3af3988a l'erreur ne pretend plus avoir parle : le toast PART").toBeFalsy();
  });
});

describe("② les cinq langues disent la phrase, et la disent juste", () => {
  for (const langue of LANGUES) {
    it(`${langue} : la phrase ne retombe pas en allemand`, async () => {
      const de = await phraseDerVraieQuelle();
      expect(ttFor(langue, de), `${langue} rend encore l'allemand`).not.toBe(de);
      expect(ttFor(langue, de)).toBe(ATTENDU[langue]);
    });
  }
});

describe("③ la famille est deja traduite — il manquait UNE entree", () => {
  it("les deux AUTRES sorties de schreibFehlerText parlent les cinq langues", () => {
    // C'est la mesure qui rend ce pas evident et non doctrinal : meme
    // fonction, meme `tt`, deux soeurs traduites et une muette.
    for (const langue of LANGUES) {
      expect(ttFor(langue, KOLLISION_MELDUNG), `collision / ${langue}`).not.toBe(KOLLISION_MELDUNG);
      expect(ttFor(langue, "Speichern fehlgeschlagen"), `repli / ${langue}`)
        .not.toBe("Speichern fehlgeschlagen");
    }
  });
});

describe("④ le pli sur « — » ne pouvait rien sauver", () => {
  it("aucune des deux moities n'est au dictionnaire : seule la clef entiere repare", () => {
    // `ausWoerterbuch` coupe sur " — " quand la clef entiere manque. Si une
    // moitie y etait, l'ecran aurait rendu une ligne a MOITIE allemande —
    // pire qu'une ligne franchement allemande, parce qu'elle a l'air juste.
    for (const langue of LANGUES) {
      expect(ttFor(langue, "Lohnsätze nicht gespeichert"), `moitie 1 / ${langue}`)
        .toBe("Lohnsätze nicht gespeichert");
      expect(ttFor(langue, "Stammdaten unverändert gelassen."), `moitie 2 / ${langue}`)
        .toBe("Stammdaten unverändert gelassen.");
    }
    // Et la clef entiere, elle, gagne : le pli n'est jamais consulte.
    expect(ttFor("fr", "Lohnsätze nicht gespeichert — Stammdaten unverändert gelassen."))
      .toBe(ATTENDU.fr);
  });
});
