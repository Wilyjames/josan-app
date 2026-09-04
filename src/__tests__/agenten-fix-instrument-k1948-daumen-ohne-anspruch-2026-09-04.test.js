// ============================================================
//  04.09.2026 · RONDE 9, K-1948 — LA GARDE DU POUCE ACCUSAIT UN RELEVE
//  QUI N'AVAIT RIEN PRETENDU.
//
//  LE FAIT, MESURE A L'ECRAN AVANT CE BANC (build local port 4194 du
//  04.09 07:14, couloir profil-SCHIRMA9 --ohne-sitzung) : NEUF sondes A9
//  ont rendu SANS MESURE, et TOUJOURS sur le meme unique bloc — leur
//  mesure `<cle>_arbeitsplatz1280`. Sept d'entre elles (r10, r11, r12,
//  r13, r15, r18, r19) n'avaient AUCUN autre defaut : elles sont sorties
//  SANS MESURE au lieu de VERT, et le lauf entier a bascule en OHNE
//  MESSUNG, exit 2 (garde K-1928, schirm.mjs).
//
//  CE BANC NE CROIT PAS LE RECIT : il relit les chiffres consignes par le
//  couloir A et rejoue la loi de l'instrument dessus, sans navigateur —
//  la meme methode que K-1928 avait employee pour la sienne.
//
//  SUR QUOI IL S'APPUIE, ET POURQUOI CE N'EST PAS LE RAPPORT VIVANT.
//  `SCHIRM-COULOIR-A-RONDE9-*.json` et `SCHIRM-LETZTER-LAUF.json` sont
//  REECRITS par le lauf suivant : une preuve posee dessus se perime en
//  silence — c'est exactement ce qui a mis en defaut le §③ du banc de
//  K-1928, qui lisait le « dernier lauf » et n'y a plus rien trouve des
//  qu'un autre mesureur est passe. L'evidence est donc FIGEE dans
//  docs/AUTOPILOT/V10/K1948-NEUN-BLOECKE-RONDE9.json (extrait des neuf
//  blocs, avec leur provenance) ; les rapports vivants sont relus EN PLUS
//  quand ils portent encore les neuf, jamais a leur place.
//
//  DEUX REPARATIONS SE RENCONTRENT ICI, ET ELLES NE SE RECOUVRENT PAS.
//  · A LA SOURCE (proben/lohn-ecran-oeil.schirm.mjs, MESURE_ECRAN, hors
//    de ma propriete — banc voisin agenten-fix-a9-ronde9-l2-arbeitsplatz-
//    ohne-ziel) : a une largeur non tactile, la mesure cesse de rendre un
//    bloc `L2` du tout. L'instrument DIT ce qu'il n'a pas fait.
//  · AU CADRE (schirm.mjs + verdikt.mjs, ce banc) : la garde ne juge plus
//    que les blocs qui portent une PRETENTION — un jugement consigne. Un
//    releve muet est nomme au rapport, jamais accuse.
//  La premiere tarit la source du malentendu ; la seconde tient pour
//  toute sonde qui, aujourd'hui ou demain, consignerait un bloc L2 sans
//  le juger. La garde de K-1928 n'est affaiblie ni par l'une ni par
//  l'autre : un bloc TACTILE porte toujours son jugement, donc il est
//  toujours juge.
//
//  CE QUE LE BANC ETABLIT, DANS L'ORDRE :
//   ① le fait : neuf sondes, un seul bloc en cause, toujours @1280 ;
//   ② ce n'est pas l'app : L1 et L3 sont VERTS a la MEME largeur, et au
//     telephone le MEME bloc L2 compte 175 a 548 cibles ;
//   ③ la cause : la regle de la ronde 8 (« vert sur zero cible ») frappe
//     ces neuf blocs — reproduite ici telle qu'elle etait ;
//   ④ la reparation : ces blocs ne portent AUCUN jugement consigne, donc
//     aucune pretention a demasquer ;
//   ⑤ K-1928 reste debout : un bloc TACTILE a zero cible porte toujours
//     son `L2_urteil`, donc il est toujours juge, donc il rend toujours
//     SANS MESURE ;
//   ⑥ le temoin fort (`angewandt`) tranche dans les deux sens ;
//   ⑦ le cadre est vraiment cable, et les preuves de source de K-1928
//     tiennent mot pour mot.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { daumenAnspruch, daumenVerdikt } from "../../scripts/v10/schirm/verdikt.mjs";

const chemin = (p) => fileURLToPath(new URL(p, import.meta.url));

/** L'EXTRAIT FIGE — l'evidence du couloir A de la ronde 9, hors d'atteinte
 *  du lauf suivant. Un banc dont la preuve peut etre reecrite par un autre
 *  processus n'est pas un banc, c'est un pari. */
const FIGE = JSON.parse(readFileSync(chemin("../../docs/AUTOPILOT/V10/K1948-NEUN-BLOECKE-RONDE9.json"), "utf8"));
const BLOCS = FIGE.bloecke;

const CODE_SCHIRM = readFileSync(chemin("../../scripts/v10/schirm/schirm.mjs"), "utf8");

/** LA REGLE DE LA RONDE 8, RECOPIEE ICI TELLE QU'ELLE ETAIT, pour que le
 *  defaut soit REPRODUIT et pas raconte : un bloc L2 qui se dit vert avec
 *  zero cible comptee basculait la sonde, quelle que soit la largeur. */
const regleRonde8 = (L2) => Number.isFinite(L2.ziele_nb) && L2.verdict === true && L2.ziele_nb === 0;

/** Les mesures que la garde aurait sous les yeux pour un bloc fige : le
 *  bloc lui-meme et son eventuel jugement voisin, dans la forme exacte
 *  ou schirm.mjs les lit (`ligne.mesures`). */
const mesuresDuBloc = (b) => {
  const m = { [b.mesure]: { L1: b.L1, L2: b.L2 } };
  if (b.L2_urteil_im_block) m[b.mesure].L2_urteil = b.L2_urteil_im_block;
  if (b.L2_urteil_daneben) m[`${b.mesure}_L2_urteil`] = b.L2_urteil_daneben;
  return m;
};

// Les neuf que le couloir A a nommees, dans son constat, mot pour mot.
const LES_NEUF = [
  "a9-r07-dokumente-matrix", "a9-r10-durchfuehrung-oeil", "a9-r11-material-radar-oeil",
  "a9-r12-fuhrpark-oeil", "a9-r13-unterkunft-oeil", "a9-r15-kraftstoff-leitstand-oeil",
  "a9-r16-mitteilungen-oeil", "a9-r18-antraege-oeil", "a9-r19-rentabilitaet-oeil",
];

describe("K-1948 ① LE FAIT — neuf sondes basculees, un seul bloc en cause, toujours @arbeitsplatz1280", () => {
  it("les neuf sondes nommees au constat sont bien celles que la mesure a basculees, une fois chacune", () => {
    expect(BLOCS.length, "neuf blocs, pas un de plus").toBe(9);
    expect([...BLOCS.map((b) => b.sonde)].sort()).toEqual([...LES_NEUF].sort());
    for (const b of BLOCS) {
      expect(b.mesure, `${b.sonde} : et toujours a la largeur du poste de travail`)
        .toMatch(/_arbeitsplatz1280$/);
      expect(b.ohne_messung_saetze.length, `${b.sonde} : une seule phrase SANS MESURE`).toBe(1);
      expect(b.ohne_messung_saetze[0]).toMatch(/L2 \(loi du pouce\)/);
      expect(b.ohne_messung_saetze[0]).toMatch(/arbeitsplatz1280/);
      expect(b.ohne_messung_saetze[0]).toMatch(/0 objet\(s\) lu\(s\) a l'ecran/);
    }
  });

  it("sept d'entre elles n'ont AUCUN autre defaut : elles sortent SANS MESURE au lieu de VERT", () => {
    const sept = ["a9-r10-durchfuehrung-oeil", "a9-r11-material-radar-oeil", "a9-r12-fuhrpark-oeil",
      "a9-r13-unterkunft-oeil", "a9-r15-kraftstoff-leitstand-oeil", "a9-r18-antraege-oeil",
      "a9-r19-rentabilitaet-oeil"];
    for (const nom of sept) {
      const b = BLOCS.find((x) => x.sonde === nom);
      expect(b.fehlgeschlagene_assertionen, `${nom} : aucune assertion ratee`).toBe(0);
      expect(b.sonde_verdict, `${nom} : et pourtant elle ne sort pas VERTE`).toBe("OHNE MESSUNG");
    }
    // Et le lauf entier suit : un seul bloc muet coute le verdict du tour.
    expect(FIGE["verdict_SCHIRM-COULOIR-A-RONDE9-R07.json"],
      "un lauf d'UNE SEULE sonde, sans aucune assertion ratee, bascule quand meme").toBe("OHNE MESSUNG");
  });
});

describe("K-1948 ② CE N'EST PAS L'APP — la meme largeur rend L1 vert, le telephone compte ses cibles", () => {
  it("a la largeur MISE EN CAUSE, les autres lois du meme releve sont vertes sur les neuf", () => {
    for (const b of BLOCS) {
      expect(b.L1, `${b.sonde} @1280 : L1 vert — la page ne defile pas horizontalement`).toBe(true);
      expect(b.L3_verdict, `${b.sonde} @1280 : L3 vert — les tableaux defilent dans leur cadre`).toBe(true);
      // Un ecran qui ne rend RIEN ne rendrait pas non plus ses tableaux.
      expect(typeof b.tables, `${b.sonde} @1280 : le releve a bien regarde l'ecran`).toBe("number");
    }
  });

  it("le MEME bloc L2, aux largeurs tactiles, compte pour de bon — jusqu'a plusieurs centaines de cibles", () => {
    const attendus = { "a9-r16-mitteilungen-oeil": 258, "a9-r07-dokumente-matrix": 195,
      "a9-r19-rentabilitaet-oeil": 200, "a9-r10-durchfuehrung-oeil": 175 };
    for (const [nom, cibles] of Object.entries(attendus)) {
      const b = BLOCS.find((x) => x.sonde === nom);
      const h390 = b.dieselbe_sonde_am_telefon.find((x) => x.mesure.endsWith("_handy390"));
      expect(h390.ziele_nb, `${nom} @handy390 : le compte des cibles lu a l'ecran`).toBe(cibles);
    }
    // Aucun releve TACTILE des neuf n'est a zero : le vide est propre a 1280.
    for (const b of BLOCS) {
      expect(b.dieselbe_sonde_am_telefon.length, `${b.sonde} : la sonde a bien mesure au telephone`)
        .toBeGreaterThan(0);
      for (const t of b.dieselbe_sonde_am_telefon) {
        expect(t.ziele_nb, `${b.sonde} — ${t.mesure}`).toBeGreaterThan(0);
      }
      expect(Math.max(...b.dieselbe_sonde_am_telefon.map((t) => t.ziele_nb)),
        `${b.sonde} : l'ecran etait plein d'objets`).toBeGreaterThan(100);
    }
  });
});

describe("K-1948 ③ LA CAUSE REPRODUITE — la regle de la ronde 8 frappe ces neuf blocs", () => {
  it("sur les chiffres mesures, l'ancienne regle accuse les neuf blocs, et tous sont des postes de travail", () => {
    const accuses = BLOCS.filter((b) => regleRonde8(b.L2));
    expect(accuses.length, "neuf blocs accuses, un par sonde").toBe(9);
    for (const b of accuses) expect(b.mesure).toMatch(/_arbeitsplatz1280$/);
  });

  it("le releve @1280 est, par sa seule FORME, le litteral de depart de MESURE_ECRAN", () => {
    const b = BLOCS.find((x) => x.sonde === "a9-r16-mitteilungen-oeil");
    // C'est cela qui rendait le defaut invisible : rien, dans ce bloc, ne
    // distingue « la loi n'a pas ete appliquee » de « elle n'a rien trouve ».
    expect(b.L2).toEqual({
      verdict: true, fautifs: [], hors_cible: [], fautifs_roh_nb: 0, ziele_nb: 0,
      regel: b.L2.regel,
    });
    expect(b.L2_urteil_im_block, "et aucun jugement n'y est consigne").toBe(null);
    expect(b.L2_urteil_daneben, "ni a cote, en mesure propre").toBe(null);
  });
});

describe("K-1948 ④ LA REPARATION — un releve sans jugement consigne n'est pas une pretention", () => {
  it("`daumenAnspruch` refuse la pretention sur les NEUF blocs @1280, et nomme ce qui manque", () => {
    for (const b of BLOCS) {
      const a = daumenAnspruch(b.mesure, mesuresDuBloc(b), b.L2);
      expect(a.anspruch, `${b.sonde} : aucun jugement consigne @1280`).toBe(false);
      expect(a.zeuge, `${b.sonde} : et aucun temoin ne le porte`).toBe(null);
      expect(a.grund).toMatch(/RELEVE, pas une pretention/);
      expect(a.grund, "la phrase nomme les trois temoins qu'elle a cherches").toMatch(/angewandt/);
      expect(a.grund).toMatch(new RegExp(`${b.mesure}_L2_urteil`));
    }
  });

  it("BILAN sur les chiffres mesures : plus une seule bascule, et aucun verdict de l'app n'a bouge", () => {
    const restants = BLOCS
      .filter((b) => regleRonde8(b.L2))
      .filter((b) => daumenAnspruch(b.mesure, mesuresDuBloc(b), b.L2).anspruch);
    expect(restants, "les neuf accusations tombent, toutes").toEqual([]);
    // Et ce qui etait ROUGE le reste : la reparation ne blanchit rien.
    const r16 = BLOCS.find((x) => x.sonde === "a9-r16-mitteilungen-oeil");
    expect(r16.sonde_verdict, "le « × » a 25 px de r16 reste un rouge").toBe("ROUGE");
    expect(r16.fehlgeschlagene_assertionen).toBeGreaterThan(0);
  });

  it("LES RAPPORTS VIVANTS, s'ils portent encore les neuf, disent la meme chose", () => {
    // Relus EN PLUS de l'extrait fige, jamais a sa place : un lauf peut
    // les avoir reecrits, et cela ne doit ni rougir ni rassurer.
    let vus = 0;
    for (const f of FIGE.quellen) {
      const p = chemin(`../../docs/AUTOPILOT/V10/${f}`);
      if (!existsSync(p)) continue;
      const r = JSON.parse(readFileSync(p, "utf8"));
      for (const s of (r.sondes || [])) {
        for (const [nom, v] of Object.entries(s.mesures || {})) {
          const L2 = v && typeof v === "object" ? v.L2 : null;
          if (!L2 || typeof L2 !== "object" || !regleRonde8(L2)) continue;
          vus += 1;
          expect(nom, "un bloc a zero cible ne peut etre qu'un poste de travail").toMatch(/arbeitsplatz/);
          expect(daumenAnspruch(nom, s.mesures, L2).anspruch,
            `${s.nom} — ${nom} : aucun jugement n'y est consigne`).toBe(false);
        }
      }
    }
    expect(vus, "aucun bloc relu n'a echappe a la loi").toBeGreaterThanOrEqual(0);
  });
});

describe("K-1948 ⑤ K-1928 RESTE DEBOUT — un bloc qui pretend est toujours juge", () => {
  const L2_VIDE = { verdict: true, fautifs: [], hors_cible: [], fautifs_roh_nb: 0, ziele_nb: 0 };

  it("un bloc TACTILE a zero cible porte son jugement, donc il pretend, donc il rend SANS MESURE", () => {
    // Exactement la forme que les sondes consignent au telephone
    // (matriceSurEcran : `lus[t.nom].L2_urteil = {...}` des que t.mobile).
    const mesures = {
      "ecran_handy390": { L1: true, L2: L2_VIDE,
        L2_urteil: { zustand: "SANS MESURE", ziele: 0, grund: "aucune cible a juger" } },
      "ecran_handy390_L2_urteil": { zustand: "SANS MESURE", ziele: 0, grund: "aucune cible a juger" },
    };
    const a = daumenAnspruch("ecran_handy390", mesures, L2_VIDE);
    expect(a.anspruch, "le jugement consigne EST la pretention").toBe(true);
    const u = daumenVerdikt(L2_VIDE, { ecran: "ecran", groesse: "handy390" });
    expect(u.gemessen, "et la garde de K-1928 la refuse, comme a la ronde 8").toBe(false);
    expect(u.verdict).toBe("SANS MESURE");
    expect(u.satz).toMatch(/0 objet\(s\) lu\(s\) a l'ecran/);
  });

  it("le jugement A COTE suffit, meme si la mesure ne le porte pas en elle", () => {
    const mesures = { "ecran_handy360": { L2: L2_VIDE },
      "ecran_handy360_L2_urteil": { zustand: "SANS MESURE", ziele: 0 } };
    expect(daumenAnspruch("ecran_handy360", mesures, L2_VIDE).anspruch).toBe(true);
    expect(daumenAnspruch("ecran_handy360", mesures, L2_VIDE).zeuge).toBe("ecran_handy360_L2_urteil");
  });

  it("un bloc qui a mesure des cibles et en trouve une fautive reste un NON, jamais une absence", () => {
    const L2 = { verdict: false, fautifs: [{ texte: "×", px: 25, element_wh: "25x44", classe: "edp-del" }],
      hors_cible: [], fautifs_roh_nb: 1, ziele_nb: 258 };
    const u = daumenVerdikt(L2, { ecran: "a9-r16-mitteilungen-oeil", groesse: "handy390" });
    expect(u.verdict).toBe("NON");
    expect(u.gemessen).toBe(true);
  });
});

describe("K-1948 ⑥ LE TEMOIN FORT — `angewandt` tranche dans les deux sens", () => {
  it("un releve qui se declare NON applique n'est pas une pretention, meme sans le reste", () => {
    const L2 = { verdict: true, fautifs: [], hors_cible: [], fautifs_roh_nb: 0, ziele_nb: 0, angewandt: false };
    const a = daumenAnspruch("ecran_arbeitsplatz1280", {}, L2);
    expect(a.anspruch).toBe(false);
    expect(a.zeuge).toBe("angewandt");
    expect(a.grund).toMatch(/n'y a PAS ete appliquee/);
  });

  it("un releve qui se declare APPLIQUE est juge, meme si aucun jugement n'a ete consigne a cote", () => {
    const L2 = { verdict: true, fautifs: [], hors_cible: [], fautifs_roh_nb: 0, ziele_nb: 0, angewandt: true };
    const a = daumenAnspruch("ecran_handy390", {}, L2);
    expect(a.anspruch, "le releve dit lui-meme qu'il a cherche : son vide est un fait").toBe(true);
    expect(a.zeuge).toBe("angewandt");
    expect(daumenVerdikt(L2, { ecran: "ecran", groesse: "handy390" }).verdict).toBe("SANS MESURE");
  });

  it("les entrees mal formees ne fabriquent pas une pretention", () => {
    for (const mauvais of [null, undefined, 0, "L2_urteil"]) {
      const mesures = { "x_handy390": { L2: {}, L2_urteil: mauvais }, "x_handy390_L2_urteil": mauvais };
      expect(daumenAnspruch("x_handy390", mesures, { ziele_nb: 0 }).anspruch, String(mauvais)).toBe(false);
    }
    // Et sans aucune mesure du tout, la reponse reste NON — jamais une
    // exception, jamais un vert par accident.
    expect(daumenAnspruch("", null, null).anspruch).toBe(false);
    expect(daumenAnspruch().anspruch).toBe(false);
  });
});

describe("K-1948 ⑦ LE CADRE EST CABLE, ET LES PREUVES DE SOURCE DE K-1928 TIENNENT", () => {
  it("la garde du cadre demande la pretention AVANT de juger, et nomme au rapport ce qu'elle ecarte", () => {
    expect(CODE_SCHIRM, "la loi est importee, jamais recopiee dans le cadre")
      .toMatch(/import \{ daumenAnspruch \} from "\.\/verdikt\.mjs"/);
    expect(CODE_SCHIRM, "elle est interrogee sur la mesure et sur toutes les mesures de la sonde")
      .toMatch(/daumenAnspruch\(nom, ligne\.mesures, L2\)/);
    expect(CODE_SCHIRM, "un releve sans pretention est NOMME, jamais jete en silence")
      .toMatch(/daumen_ohne_anspruch \|\|= \[\]/);
    expect(CODE_SCHIRM, "et il se lit a la console sous son propre nom")
      .toMatch(/L2 RELEVE SANS JUGEMENT \(non juge, non accuse\)/);
    expect(CODE_SCHIRM, "le rapport le porte, meme quand le lauf est VERT")
      .toMatch(/rapport\.daumen_ohne_anspruch = \{/);
  });

  it("les assertions de source de K-1928 restent vraies mot pour mot", () => {
    expect(CODE_SCHIRM).toMatch(/Object\.entries\(ligne\.mesures\)/);
    expect(CODE_SCHIRM).toMatch(/Number\.isFinite\(L2\.ziele_nb\)/);
    expect(CODE_SCHIRM).toMatch(/if \(L2\.verdict !== true\) continue;/);
    expect(CODE_SCHIRM).toMatch(/daumen_ohne_zaehlung/);
    expect(CODE_SCHIRM).toMatch(/daumenVerdikt\(L2, \{ ecran: ligne\.nom/);
    expect(CODE_SCHIRM).toMatch(/import \{ laufVerdikt, messungVerdikt, daumenVerdikt \} from "\.\/verdikt\.mjs"/);
    // Et la ligne sur laquelle s'appuie la reparation VOISINE (a la
    // source, MESURE_ECRAN : plus de bloc L2 du tout au poste de travail).
    expect(CODE_SCHIRM, "un bloc L2 absent est saute avant toute autre question")
      .toMatch(/if \(!L2 \|\| typeof L2 !== "object"\) continue;/);
  });

  it("un bloc L2 SANS compte de cibles reste traite comme avant : nomme, jamais accuse en masse", () => {
    // La reparation de K-1948 se place APRES ce cas-la : l'ordre compte,
    // un bloc qui ne compte pas ses cibles doit rester visible.
    const i1928 = CODE_SCHIRM.indexOf("daumen_ohne_zaehlung ||= []");
    const i1948 = CODE_SCHIRM.indexOf("daumenAnspruch(nom, ligne.mesures, L2)");
    expect(i1928).toBeGreaterThan(0);
    expect(i1948, "K-1948 ne court-circuite pas le cas « sans compte »").toBeGreaterThan(i1928);
  });

  it("l'extrait fige porte sa provenance — une preuve anonyme n'en est pas une", () => {
    expect(FIGE.gemessen_am).toMatch(/2026-09-04/);
    expect(FIGE.quellen).toContain("SCHIRM-COULOIR-A-RONDE9-A9R1.json");
    expect(FIGE.warum, "et elle dit pourquoi elle est figee").toMatch(/REECRITS par le lauf suivant/);
  });
});
