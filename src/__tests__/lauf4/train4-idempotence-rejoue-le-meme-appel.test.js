// ============================================================
//  TRAIN 4 · 18.10.2026 — LE REJEU D'IDEMPOTENCE EST LE MÊME APPEL,
//  PAS UN APPEL REFAIT.
//
//  LE DÉFAUT, mesuré au jour 26.11 (espion K2_SPION, monde scratch) : le
//  contrôle rebâtissait l'entrée par `argumenteBauen`, dont les phrases
//  descriptives se résolvent sur la liste que la porte tient ELLE-MÊME, en
//  prenant LE DERNIER candidat (`satzWaehlen`). Or l'appel principal vient
//  d'allonger cette liste : fgProblemRepository.melden#kontrolle résolvait
//  fgId=28865533… à l'aller et fgId=c768c70c… au rejeu — la garde `schon`
//  de la porte (même fgId, même texte) ne pouvait pas reconnaître un appel
//  qu'on avait changé sous elle, et le banc fabriquait le rouge. Pire chez
//  unterkunftRepository.loeschen : la phrase re-résolue après la suppression
//  désignait UNE AUTRE maison, et le rejeu en détruisait une seconde.
//
//  LA DOCTRINE : l'idempotence éprouve LA MÊME SOUMISSION arrivée deux fois
//  (F5, formulaire renvoyé) — le formulaire porte les mêmes identifiants et
//  la même clef. C'est `k.built`, l'appel réellement joué, exactement ce que
//  DOUBLE CLICK rejoue déjà. Refaire le geste depuis un écran frais est un
//  second acte délibéré, pas une idempotence.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { PRUEFER, rufen } from "../../../scripts/v10/lauf4/banc/pruefer.mjs";
import { zustandNehmen, zustandSetzen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { sGet, sSet } from "../../lib/storage.js";

const KEY = "state:train4_temoin_idem";
const AKTEUR = { profil: "master", konto: "p-temoin", name: "Témoin du rejeu", drole: "master" };

/** Une porte-témoin à garde de rejeu : la même `clef` rend l'entrée existante
 *  (le comportement que la maison attend d'un formulaire renvoyé), une clef
 *  neuve ajoute. Elle ANNOTE son entrée (`vu`), comme le font les portes qui
 *  normalisent leur objet en place — c'est la raison de la copie profonde. */
function torMitGarde(journal) {
  return {
    name: "temoin.mitGarde", methode: "mitGarde",
    fn: async (eingabe) => {
      journal.push(JSON.parse(JSON.stringify(eingabe)));
      eingabe.vu = true;
      const liste = (await sGet(KEY, [])) || [];
      const schon = liste.find((x) => x.clef === eingabe.clef);
      if (schon) return schon;
      const neu = { clef: eingabe.clef, text: eingabe.text || null };
      await sSet(KEY, [...liste, neu]);
      return neu;
    },
  };
}

/** Une porte-témoin SANS garde : chaque appel ajoute. Le vrai défaut d'app
 *  que le contrôle doit continuer de voir. */
const torOhneGarde = {
  name: "temoin.ohneGarde", methode: "ohneGarde",
  fn: async (eingabe) => {
    const liste = (await sGet(KEY, [])) || [];
    const neu = { clef: eingabe.clef, n: liste.length + 1 };
    await sSet(KEY, [...liste, neu]);
    return neu;
  },
};

/** Le k minimal que PRUEFER.IDEMPOTENCE lit : geste, acteur, appel joué,
 *  monde d'avant et d'après. `eingabe` porte une PHRASE descriptive piégée :
 *  si le contrôle rebâtissait l'appel, il tenterait de la résoudre au lieu
 *  de rejouer `built.args`. */
async function kBauen(tor, built, vor, nach) {
  return {
    torName: tor.name, tor, akteur: AKTEUR, built, vor, nach,
    haupt: { ergebnis: "ok" },
    geste: {
      id: `temoin|${tor.name}`, uhr: "2026-11-26T12:00",
      eingabe: { clef: "{la derniere entree de la liste du temoin}" },
    },
    ctx: { tag: "2026-11-26", akteur: AKTEUR, geste: { id: `temoin|${tor.name}` } },
    erwartet: "ok",
    param: () => ({}),
  };
}

let SOCKEL = null;
beforeAll(async () => {
  await sSet(KEY, []);
  SOCKEL = await zustandNehmen();
});

describe("LAUF 4 · banc · le rejeu d'IDEMPOTENCE est le même appel", () => {
  it("① une porte à garde de rejeu passe : le rejeu porte la MÊME clef, pas une clef re-résolue", async () => {
    await zustandSetzen(SOCKEL);
    const journal = [];
    const tor = torMitGarde(journal);
    const vor = await zustandNehmen();
    const built = { args: [{ clef: "A", text: "première soumission" }], modus: "explizit" };
    // L'appel principal passe par `rufen`, comme au banc : le monde d'après
    // porte alors les mêmes traces de session que celui du rejeu.
    await rufen(tor, AKTEUR, { args: [JSON.parse(JSON.stringify(built.args[0]))] });
    const nach = await zustandNehmen();
    const k = await kBauen(tor, built, vor, nach);
    const r = await PRUEFER.IDEMPOTENCE(k);
    expect(r.verdict, r.grund || r.motif).toBe("PASS");
    // Le rejeu a frappé LA MÊME clef que l'appel principal — pas la phrase.
    const rejoue = journal[journal.length - 1];
    expect(rejoue.clef).toBe("A");
    expect(journal.length).toBe(2);
    // Et la liste n'a pas grossi : une soumission, une entrée.
    expect(((await sGet(KEY, [])) || []).length, "le monde est rendu tel qu'après le geste").toBe(1);
  });

  it("② le rejeu reçoit une COPIE : les annotations de la porte ne voyagent pas", async () => {
    await zustandSetzen(SOCKEL);
    const journal = [];
    const tor = torMitGarde(journal);
    const vor = await zustandNehmen();
    const built = { args: [{ clef: "B" }], modus: "explizit" };
    await rufen(tor, AKTEUR, { args: [JSON.parse(JSON.stringify(built.args[0]))] });
    const nach = await zustandNehmen();
    const k = await kBauen(tor, built, vor, nach);
    await PRUEFER.IDEMPOTENCE(k);
    // La porte pose `vu` sur ce qu'elle reçoit : si le rejeu partageait
    // l'objet de `built`, l'annotation du rejeu vivrait dans l'appel gardé.
    expect(built.args[0].vu).toBeUndefined();
  });

  it("③ une porte sans garde reste ROUGE : le vrai défaut ne se maquille pas", async () => {
    await zustandSetzen(SOCKEL);
    const vor = await zustandNehmen();
    const built = { args: [{ clef: "C" }], modus: "explizit" };
    await rufen(torOhneGarde, AKTEUR, { args: [JSON.parse(JSON.stringify(built.args[0]))] });
    const nach = await zustandNehmen();
    const k = await kBauen(torOhneGarde, built, vor, nach);
    const r = await PRUEFER.IDEMPOTENCE(k);
    expect(r.verdict).toBe("FAIL");
    expect(String(r.grund || r.motif || "")).toContain("rejoué");
  });
});
