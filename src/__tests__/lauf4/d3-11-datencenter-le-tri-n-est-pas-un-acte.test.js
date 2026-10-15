// ============================================================
//  LAUF 4 · LOT D3 · `datencenterRepository.einstellungenSpeichern` (1 GESTE)
//  — LE SILENCE EST UNE DÉCISION, ÉCRITE AVEC SA RAISON.
//
//  D'OÙ IL VIENT. Registre `BEFUNDE-M4-PART-D-APP.jsonl` ligne 37, au nom de
//  D3 : `D-JOURNAL-MUET`, 1 geste, `datencenter/repository.js:102`.
//
//  VERDICT : **FAUSSE ACCUSATION.** Le critère de la coordination —
//  « c'est une DÉCISION quand la maison dit POURQUOI et que les portes SŒURS
//  font pareil ; la présence d'un `if` ne suffit pas » — est satisfait sur
//  ses DEUX moitiés, et la raison n'est pas déduite : elle est écrite.
//
//  ① LA MAISON DIT POURQUOI, EN CLAIR, l.55-63 du même fichier. Le bloc
//     n°158 qui précède la porte distingue nommément les deux moitiés du
//     patch :
//       · « le TRI et l'ordre des catégories — une préférence d'AFFICHAGE.
//         Elle ne se trace pas : une ligne de Verlauf par clic de colonne
//         noierait le journal, et la doctrine tient déjà les lectures
//         dehors » ;
//       · « la COUCHE DOCUMENT (`dokumente`) — renommer, re-classer, mettre
//         à la corbeille ou restaurer une pièce. Ça, c'est une décision …
//         elle change ce que TOUT LE MONDE voit du centre ».
//     La condition `if (patch && patch.dokumente)` (l.118) EST cette
//     distinction, mot pour mot. Ce n'est pas un `if` trouvé après coup : la
//     porte applique une doctrine écrite vingt lignes plus haut.
//
//  ② LES SŒURS FONT PAREIL, et ce sont celles qui passent PAR elle.
//     `dokumentSetzen` et `bearbStatusSetzen` délèguent à cette porte avec un
//     patch `dokumente` — et sont donc tracées, une ligne PAR PIÈCE qui a
//     bougé (n°129 : « le journal doit nommer LA pièce, pas dire que les
//     documents ont changé »). Le module ne porte qu'UN `spure`, et il sert
//     la couche document. Aucune sœur ne trace une préférence d'affichage.
//
//  ET LE NO-OP NE TRACE RIEN NON PLUS, par la même doctrine (Gate Sweep ⑦,
//  l.106-115) : « réenregistrer à l'identique n'est pas enregistrer ». Un
//  second clic sur la même colonne ne réécrit même pas le magasin.
//
//  CE QUE CE BANC NE FAIT PAS, ET POURQUOI. Aucune ligne de journal n'est
//  ajoutée. Tracer le tri serait écrire exactement ce que le bloc n°158
//  refuse, et noyer le journal des pièces — qui est, lui, le témoin qui
//  compte. `src/modules/datencenter/` n'est d'ailleurs pas l'un des cinq
//  domaines de ce lot (Koordination, Verwaltung, Material, Fuhrpark,
//  Unterkunft) ; le registre l'y range, et le verdict ne coûte rien puisqu'il
//  n'écrit pas une ligne de code.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const DC = await import("../../modules/datencenter/repository.js");
const SRC = readFileSync(new URL("../../modules/datencenter/repository.js", import.meta.url), "utf8");
const z = SRC.split("\n");

const R = DC.datencenterRepository;
const journal = async () => (await verlaufListe("datencenter")) || [];

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Petra Sommer", rolle: "verwaltung" });
});

describe("① la maison dit POURQUOI — et c'est écrit, pas déduit", () => {
  it("le bloc n°158 nomme les deux moitiés du patch et tranche entre elles", () => {
    // Le commentaire est replié sur plusieurs lignes : on normalise les
    // blancs avant de chercher, comme le fait la clause ⑦ de kontrollen.test.js.
    const bloc = z.slice(50, 66).join(" ").replace(/\s*\/\/\s*/g, " ").replace(/\s+/g, " ");
    expect(bloc).toContain("une préférence d'AFFICHAGE");
    expect(bloc).toContain("Elle ne se trace pas");
    expect(bloc).toContain("noierait le journal");
    expect(bloc).toContain("c'est une décision");
    expect(bloc).toContain("ce que TOUT LE MONDE voit du centre");
  });

  it("et la condition de la porte EST cette distinction, mot pour mot", () => {
    expect(SRC).toContain("if (patch && patch.dokumente) await spure(alt.dokumente, neu.dokumente, akteur);");
    // la trace part APRÈS l'écriture, et la porte le dit aussi.
    expect(SRC).toContain("La trace part APRÈS l'écriture, jamais avant");
  });

  it("le no-op ne réécrit même pas le magasin (Gate Sweep ⑦)", () => {
    expect(SRC).toContain("RÉENREGISTRER À L'IDENTIQUE N'EST PAS");
    expect(SRC).toContain("if (JSON.stringify(neu) === JSON.stringify(alt)) return alt;");
  });
});

describe("② JOUÉ : la couche document trace, la préférence d'affichage non", () => {
  it("un patch de TRI écrit le magasin et ne trace rien", async () => {
    const avant = await journal();
    const neu = await R.einstellungenSpeichern({ sortSpalte: "name", sortRichtung: "asc" }, "Petra Sommer");
    expect(neu.sortSpalte).toBe("name");
    expect(await journal()).toHaveLength(avant.length);
  });

  it("un patch de la COUCHE DOCUMENT trace, et nomme LA pièce (n°129)", async () => {
    await R.einstellungenSpeichern({
      dokumente: { "foto:d3-01": { name: "Beleg November", kategorie: "beleg" } },
    }, "Petra Sommer");
    const l = await journal();
    expect(l.length).toBeGreaterThan(0);
    const texte = JSON.stringify(l);
    expect(texte).toContain("Beleg November");
  });

  it("LE TÉMOIN CONTRAIRE : rejouer le MÊME patch document ne trace pas une seconde fois", async () => {
    const patch = { dokumente: { "foto:d3-02": { name: "Beleg Dezember", kategorie: "beleg" } } };
    await R.einstellungenSpeichern(patch, "Petra Sommer");
    const apres1 = (await journal()).length;
    await R.einstellungenSpeichern(patch, "Petra Sommer");
    expect(await journal()).toHaveLength(apres1);
  });

  it("et deux clics de tri de suite : le second ne change rien du tout", async () => {
    const patch = { sortSpalte: "datum", sortRichtung: "desc" };
    const a = await R.einstellungenSpeichern(patch, "Petra Sommer");
    const b = await R.einstellungenSpeichern(patch, "Petra Sommer");
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    expect(await journal()).toHaveLength(0);
  });
});

describe("③ les sœurs font pareil — et ce sont celles qui passent PAR elle", () => {
  it("le module ne porte QU'UN `spure`, et il sert la couche document", () => {
    expect((SRC.match(/await spure\(/g) || [])).toHaveLength(1);
    expect((SRC.match(/async function spure\(/g) || [])).toHaveLength(1);
  });

  it("`dokumentSetzen` et `bearbStatusSetzen` délèguent ICI avec un patch document", () => {
    expect(SRC).toMatch(/async dokumentSetzen\(/);
    expect(SRC).toMatch(/einstellungenSpeichern\(\s*\{\s*dokumente/);
  });

  it("aucune sœur ne trace une préférence d'affichage", () => {
    // Si une main future en ajoutait une, cette clause le dirait.
    expect(SRC).not.toMatch(/spure\([^)]*sortSpalte/);
    expect(SRC).not.toMatch(/aktion:\s*"(?:sort|tri)[a-z_]*"/);
  });
});
