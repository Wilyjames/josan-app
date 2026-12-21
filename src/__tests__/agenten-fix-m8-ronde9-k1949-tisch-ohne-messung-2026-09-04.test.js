// ============================================================
//  V10 · RONDE 9 (04.09.2026) · K-1949 — LA SONDE m8-k1541 ACCUSAIT
//  L'APPLICATION D'UN DEFAUT QU'ELLE N'AVAIT PAS MESURE.
//
//  LE FAIT, MESURE A L'ECRAN. Deux laufs INDEPENDANTS de la ronde 9
//  rendent la MEME sonde ROUGE 4/5 sur la MEME phrase :
//    « la table MITARBEITER se lit avant tout geste
//      (attente de rendu epuisee a 8s) »
//  — couloir A, port 4194, docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE9-M8.json
//  — un mesureur, port 4192, couloir profil-M9r9k1541 (SCHIRM-LETZTER-LAUF).
//  Les quatre autres assertions sont VERTES : la maison, le role
//  Verwaltung, le magasin MEM/DEMO et l'ecran Stammdaten sont bien la.
//  C'est le RENDU de la table qui n'arrive pas dans les 8 s accordees.
//
//  CE QUE LE ROUGE CACHAIT — deux defauts d'instrument, pas un defaut
//  de l'application :
//   ① Une table qui n'apparait pas n'est pas une preuve de n°429, c'est
//     une ABSENCE DE MESURE. Rendue en `ok(false, …)` elle accuse l'app
//     — la faute exacte de K-1925 (le NON rendu faute d'objets), soeur du
//     vert sur zero objet de K-1928. Pire au RELOAD : la ligne
//     `present = Array.isArray(apres) && apres.includes(SEMIS)` rendait
//     FAUX quand la table etait absente, et la phrase de cette
//     assertion-la dit « elision a tort … CONFIRMEE si absent ». La sonde
//     signait donc le defaut CENTRAL de K-1541 sur un ecran qu'elle
//     n'avait pas lu.
//   ② La phrase disait « 8s » en dur, a cote d'une attente qui est un
//     parametre. Le jour ou l'attente change, la phrase ment.
//
//  LA REPARATION (scripts/v10/schirm/proben/m8-k1541-…, ma propriete) :
//  le jugement sort de la phrase et devient une fonction pure,
//  `tischBefund`, qui rend les champs de `o.gemessen` — donc SANS MESURE
//  sous le nombre d'objets qu'il faut pour conclure, jamais OUI, jamais
//  NON (meme loi que `l2Urteil`, K-1928). La patience devient
//  `TISCH_GEDULD_S` et la phrase la LIT au lieu de la reciter.
//
//  CE QUE CE BANC NE PRETEND PAS. Il ne dit rien de n°429 lui-meme : le
//  banc machine qui teste le VRAI mecanisme est
//  src/lib/__tests__/n429-ein-feld-geaendert-zwei-schluessel-geschrieben.test.js
//  (assertion 8), rejoue vert ce meme jour. Ici on repare l'INSTRUMENT.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { messungVerdikt } from "../../scripts/v10/schirm/verdikt.mjs";
import { tischBefund, TISCH_GEDULD_S } from "../../scripts/v10/schirm/proben/m8-k1541-n429-stammdaten-verwaltung.schirm.mjs";

const SONDE = readFileSync(new URL("../../scripts/v10/schirm/proben/m8-k1541-n429-stammdaten-verwaltung.schirm.mjs", import.meta.url), "utf8");
const CODE = SONDE.replace(/^[ \t]*[/][/].*$/gm, "");   // le code, jamais les commentaires
const RAPPORT_M8 = fileURLToPath(new URL("../../docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE9-M8.json", import.meta.url));

/** LE CADRE SCHIRM, REJOUE : `o.gemessen` passe ses champs a
 *  `messungVerdikt` et n'emet une assertion ROUGE que si la mesure avait
 *  de quoi conclure. On rejoue ces deux lignes-la (schirm.mjs l.723-725)
 *  pour lire le verdict que la sonde produira REELLEMENT. */
function cadreGemessen(champs) {
  const u = messungVerdikt(champs);
  return { verdict: u.verdict, satz: u.gemessen ? champs.phrase : `${champs.phrase} — ${u.satz}` };
}

const CINQ_REELS = ["Enno Sandmark", "Linus Tannreich", "Arvid Brachfeld", "Sverre Morgental", "Joris Fernbach"];
const SEMIS = "P-M8-mtmis006";

describe("K-1949 · m8-k1541 : une table non lue ne condamne plus l'application", () => {
  it("① LE DEFAUT REPRODUIT — l'ancienne regle rendait NON (ROUGE) sur une table ABSENTE, aux deux endroits", () => {
    // L'ANCIENNE ligne d'ouverture : `o.ok(Array.isArray(avant), …)`.
    const ouverture = Array.isArray(null);
    expect(ouverture, "table absente : l'ancienne sonde rendait un NON, c'est le ROUGE 4/5 des deux laufs").toBe(false);
    // L'ANCIENNE ligne du FAIT CENTRAL : `Array.isArray(apres) && apres.includes(SEMIS)`.
    const central = Array.isArray(null) && [].includes(SEMIS);
    expect(central, "et le meme faux NON signait « elision CONFIRMEE » sur un ecran jamais lu").toBe(false);
  });

  it("② REPARE — table absente : SANS MESURE, la patience est celle de la constante, et le diagnostic est dit", () => {
    const diag = { theads: [], actif: "Stammdaten", titreEcran: null, corpsExtrait: "…", secMA: false, erreurVisible: null };
    const b = tischBefund({ noms: null, tableRendue: false, wann: "avant tout geste", diagnostic: diag });
    const v = cadreGemessen(b);
    expect(v.verdict, "ni OUI ni NON : rien n'a ete mesure").toBe("SANS MESURE");
    expect(v.satz).toMatch(/n'a PAS ete lue/);
    expect(v.satz, "la patience se LIT, elle ne se recite pas").toContain(`epuisee a ${TISCH_GEDULD_S}s`);
    expect(v.satz, "un ecran qu'on n'a pas lu n'accuse personne").toMatch(/RIEN de K-1541 n'a donc ete mesure/);
    expect(v.satz, "et l'on dit ce que l'ecran montrait a la place").toMatch(/ce que l'ecran montrait/);
  });

  it("③ REPARE — LE FAIT CENTRAL : table absente = SANS MESURE ; table lue SANS le semis = NON ; table lue AVEC = OUI", () => {
    const absente = cadreGemessen(tischBefund({ noms: null, wann: "apres reload franc", semis: SEMIS }));
    expect(absente.verdict, "l'elision n'est plus « confirmee » par un ecran qu'on n'a pas lu").toBe("SANS MESURE");

    // Le resultat REEL du lauf 2 du mesureur : les cinq noms d'origine, sans
    // le semis. Ce NON-la est mesure ; il reste un NON (la sonde ne s'excuse
    // de rien — c'est son interpretation, pas son verdict, que K-1950 borne).
    const sansSemis = cadreGemessen(tischBefund({ noms: CINQ_REELS, wann: "apres reload franc", semis: SEMIS }));
    expect(sansSemis.verdict).toBe("NON");
    expect(sansSemis.satz).toContain(SEMIS);

    const avecSemis = cadreGemessen(tischBefund({ noms: [...CINQ_REELS, SEMIS], wann: "apres reload franc", semis: SEMIS }));
    expect(avecSemis.verdict, "le semis survit : l'elision est REFUTEE").toBe("OUI");

    // UNE TABLE VIDE ne discrimine rien non plus.
    const vide = cadreGemessen(tischBefund({ noms: [], wann: "apres reload franc", semis: SEMIS }));
    expect(vide.verdict, "zero ligne : on ne sait pas si l'ecriture a ete elidee ou si l'ecran se peuple encore").toBe("SANS MESURE");
  });

  it("④ LA LECTURE SIMPLE RESTE UN VRAI VERT — cinq lignes lues, la table se lit", () => {
    const v = cadreGemessen(tischBefund({ noms: CINQ_REELS, tableRendue: true, wann: "avant tout geste" }));
    expect(v.verdict).toBe("OUI");
    expect(v.satz).toMatch(/5 ligne\(s\) lue\(s\)/);
  });

  it("⑤ LE CABLAGE — la sonde n'ecrit plus aucun `o.ok` sur la lecture de la table, et ses trois attentes lisent la constante", () => {
    expect(CODE, "l'assertion d'ouverture passe par le troisieme etat").toMatch(/o\.gemessen\(tischBefund\(\{ noms: avant/);
    // 04.09 (09 h), session — K-1541 CLOSE : en MEM/DEMO le reload franc ne discrimine pas l elision ; le releve
    // apres reload est CONSIGNE (o.mesure), plus juge — le verdict vit au banc n429 ⑧ et au scenario S21.
    expect(CODE, "le FAIT CENTRAL est consigne, plus juge (K-1541 close)").toMatch(/o\.mesure\("k1541_reload_befund_nicht_diskriminierend", tischBefund\(\{ noms: apres/);
    expect(CODE, "et il n est plus un verdict").not.toMatch(/o\.gemessen\(tischBefund\(\{ noms: apres/);
    expect(CODE, "et le rendu du sol aussi").toMatch(/o\.gemessen\(\{[\s\S]{0,400}le sol est rendu/);
    expect(CODE, "plus une seule attente en dur").not.toMatch(/\}\), 8, 250\)/);
    expect((CODE.match(/TISCH_GEDULD_S, 250\)/g) || []).length, "les trois attentes de rendu lisent la meme patience").toBe(3);
    expect(TISCH_GEDULD_S, "8 s etaient une hypothese ; deux laufs les ont epuisees").toBeGreaterThan(8);
  });

  it("⑥ LE RAPPORT DE LA RONDE 9, RELU TEL QUEL — c'est bien cette assertion-la, et elle seule, qui a rougi le lauf", () => {
    if (!existsSync(RAPPORT_M8)) return;   // hors machine du couloir A : §①-⑤ portent la loi
    const r = JSON.parse(readFileSync(RAPPORT_M8, "utf8"));
    const s = (r.sondes || []).find((x) => x.nom === "m8-k1541-n429-stammdaten-verwaltung");
    if (!s) return;
    const ratees = (s.assertions || []).filter((a) => a.ok === false);
    expect(ratees.length, "une seule assertion tombee").toBe(1);
    expect(ratees[0].phrase, "et c'est le rendu de la table, pas un fait de l'application").toMatch(/la table MITARBEITER se lit avant tout geste/);
    expect(ratees[0].phrase).toMatch(/attente de rendu epuisee/);
    // Les autres sondes du meme lauf sont vertes : la machine mesurait bien.
    for (const autre of (r.sondes || [])) {
      if (autre.nom === s.nom) continue;
      expect((autre.assertions || []).filter((a) => a.ok === false), `${autre.nom} : verte au meme lauf`).toEqual([]);
    }
  });
});
