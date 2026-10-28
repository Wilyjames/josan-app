// ============================================================
//  14.08 · DÉFAUT n°149 — UN LIT AILLEURS S'AFFICHAIT COMME UN LIT ICI.
//
//  MESURÉ EN PRODUCTION, TEST 50, KW 07/2027. Terrain du TEST 49 :
//  `P-TEST49-Unterkunft`, Bahnhofstr. 12 Speyer, **rattachée à T12-C**,
//  Belegung T4-MA-STORNO du 2027-02-01 au 2027-03-31. Le même Mitarbeiter
//  est planifié la même semaine sur T12-B, T12-C et T12-D-APRES.
//
//  Relevé de la cellule 🏠 de sa ligne, sur les trois cartes dépliées —
//  couleur de bordure lue dans le style calculé :
//
//      carte T12-B        rgb(62,122,76)  VERT   🏠 P-TEST49-Unterkunft
//      carte T12-C        rgb(62,122,76)  VERT   🏠 P-TEST49-Unterkunft
//      carte T12-D-APRES  rgb(62,122,76)  VERT   🏠 P-TEST49-Unterkunft
//
//  IDENTIQUES. L'indicateur ne distinguait pas le chantier du logement de
//  deux autres chantiers. Or le Wortlaut du TEST 50 demande que l'app
//  « mette à jour l'affectation pertinente, OU signale clairement que
//  l'Unterkunft existante n'est plus adaptée ». Elle ne faisait ni l'un ni
//  l'autre : elle affichait le même vert rassurant.
//
//  CAUSE, famille (i) — UNE PORTE DE TROP EN AMONT.
//
//      // App.jsx
//      const hausStufeVon=(nmw,uh,bAdr)=>{
//        if(uh)return "vorhanden";          // <- ne regarde jamais OÙ
//        return maHausStatus({...}).stufe;
//      };
//      // unterkunft/logic.js — maHausStatus
//      const hat = maUnterkunftAm(...);
//      if (hat) return { stufe: "vorhanden", ... };   // <- la même porte
//
//  La même porte à DEUX étages : dès qu'un lit existe quelque part, le
//  jugement s'arrête. `baustellenAdr` n'était consulté que lorsqu'il N'Y
//  AVAIT PAS de logement — c'est-à-dire précisément quand il n'y a rien à
//  juger.
//
//  ET L'INFORMATION ÉTAIT DÉJÀ LÀ : l'infobulle du select disait
//  « … · Baustelle: T12-C · … ». Écrite, juste, et invisible — une
//  infobulle n'existe pas sous un doigt. Le fait se lit désormais en
//  couleur ET en toutes lettres.
//
//  ON NOMME, ON NE CONDAMNE PAS (leçon du n°145). Un logement à Speyer peut
//  légitimement servir deux chantiers voisins — c'est même son intérêt.
//  D'où l'AMBRE : ni vert (tout va bien), ni rouge (il manque un lit). Il en
//  a un ; il est ailleurs. La Verwaltung tranche.
//
//  SOURCE DU SOLL : Wortlaut TEST 50 (« … OU signale clairement que
//  l'Unterkunft existante n'est plus adaptée »), et la notion de « logement
//  DE cette Baustelle » que le module portait déjà dans
//  `unterkunftFuerBaustelle` (logic.js ~236 : `u.baustelle` comparé à la
//  Baustelle visée). La règle existait ; l'état 🏠 ne l'appelait pas.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { maHausStatus, unterkunftPasstZuBaustelle } from "../logic.js";

const SRC = path.resolve(process.cwd(), "src");
const LOGIC = fs.readFileSync(path.join(SRC, "modules/unterkunft/logic.js"), "utf8");
const APP = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");

/** Le terrain mesuré en production, aux valeurs près. */
const UK = { id: "u1", name: "P-TEST49-Unterkunft", baustelle: "T12-C",
  adresse: "Bahnhofstr. 12, 67346 Speyer", plaetze: 4,
  belegungen: [{ id: "b1", maId: "74mhuf0", name: "T4-MA-STORNO",
    von: "2027-02-01", bis: "2027-03-31" }] };
const ARGS = { unterkuenfte: [UK], maIdOderName: "T4-MA-STORNO", datum: "2027-02-16" };

describe("n°149 · un lit ailleurs n'est pas un lit ici", () => {
  it("① sur SA Baustelle, rien ne change — vorhanden", () => {
    expect(maHausStatus({ ...ARGS, baustelle: "T12-C" }).stufe).toBe("vorhanden");
  });

  it("② sur une AUTRE Baustelle, le fait est nommé", () => {
    for (const b of ["T12-B", "T12-D-APRES"]) {
      const r = maHausStatus({ ...ARGS, baustelle: b });
      expect(r.stufe, b).toBe("andere_baustelle");
      expect(r.eigeneBaustelle, "et on dit LAQUELLE").toBe("T12-C");
      expect(r.unterkunft, "le logement reste joint — il existe").toBeTruthy();
    }
  });

  it("③ les trois cartes du relevé ne peuvent plus rendre le même état", () => {
    // C'est la mesure de production, transformée en garde-fou.
    const stufen = ["T12-B", "T12-C", "T12-D-APRES"]
      .map((b) => maHausStatus({ ...ARGS, baustelle: b }).stufe);
    expect(new Set(stufen).size, `relevé : ${stufen.join(" · ")}`).toBeGreaterThan(1);
  });

  it("④ sans Baustelle, le comportement d'hier est INTACT", () => {
    // Le paramètre est optionnel : les appelants qui ne le passent pas
    // gardent exactement ce qu'ils avaient.
    expect(maHausStatus(ARGS).stufe).toBe("vorhanden");
    expect(maHausStatus({ ...ARGS, baustelle: "" }).stufe).toBe("vorhanden");
  });

  it("⑤ on n'invente pas un doute quand il n'y a rien à comparer", () => {
    expect(unterkunftPasstZuBaustelle({ baustelle: "" }, "T12-B")).toBe(true);
    expect(unterkunftPasstZuBaustelle({ baustelle: "T12-C" }, "")).toBe(true);
    expect(unterkunftPasstZuBaustelle(null, "T12-B")).toBe(true);
  });

  it("⑥ la comparaison ignore casse et espaces — pas la Baustelle", () => {
    expect(unterkunftPasstZuBaustelle({ baustelle: " t12-c " }, "T12-C")).toBe(true);
    expect(unterkunftPasstZuBaustelle({ baustelle: "T12-C" }, "T12-CD")).toBe(false);
  });

  it("⑦ les quatre états d'origine survivent", () => {
    expect(maHausStatus({ maStart: "10115 Berlin", baustellenAdr: "67655 KL" }).stufe).toBe("fehlt");
    expect(maHausStatus({ maStart: "", baustellenAdr: "67655 KL" }).stufe).toBe("pruefung");
    expect(maHausStatus({ maStart: "67655 KL", baustellenAdr: "67655 KL" }).stufe).toBe("nicht_notwendig");
  });
});

describe("n°149 · la porte est refermée aux DEUX étages", () => {
  it("⑧ le module ne rend plus « vorhanden » sans regarder où", () => {
    expect(LOGIC, "le court-circuit d'origine a disparu")
      .not.toMatch(/if \(hat\) return \{ stufe: "vorhanden", unterkunft: hat\.unterkunft, belegung: hat\.belegung \};/);
    expect(LOGIC).toMatch(/if \(!unterkunftPasstZuBaustelle\(hat\.unterkunft, baustelle\)\)/);
  });

  it("⑨ l'écran ne réécrit PAS la règle — il l'appelle", () => {
    // Le commentaire de `hausStufeVon` dit lui-même pourquoi : deux calculs
    // pour un même objet finissent toujours par ne plus dire pareil.
    expect(APP).toMatch(/const hausStufeVon=\(nmw,uh,bAdr,bName\)=>\{/);
    expect(APP).toMatch(/if\(uh\)return unterkunftPasstZuBaustelle\(uh\.unterkunft,bName\)\?"vorhanden":"andere_baustelle";/);
    expect(APP, "plus de retour sec").not.toMatch(/if\(uh\)return "vorhanden";/);
  });

  it("⑩ l'écran reçoit vraiment le nom de la Baustelle", () => {
    // Une signature élargie qu'aucun appelant ne nourrit ne corrige rien.
    expect(APP).toMatch(/hausStufeVon\(nmw,uh,b\.addr,title\)/);
  });

  it("⑪ le fait se lit sans la couleur", () => {
    // Une couleur disparaît à l'impression et n'existe pas pour un daltonien.
    expect(APP).toMatch(/andere_baustelle:tt\("Unterkunft gehört zu einer anderen Baustelle"\)/);
    expect(APP).toMatch(/⚠ \{uh2\.unterkunft\.baustelle\}/);
    // 29.10.2026 : la table HAUS_FARBE (ambre) n'était lue par aucun écran —
    // EXT-34 l'a retirée au lint (22cd72876). L'ambre n'a donc jamais atteint
    // l'écran ; ce qui s'y lit est le « ⚠ » ci-dessus. Le banc garde la trace
    // du retrait au lieu d'affirmer une couleur que personne ne voit.
    expect(APP, "pas de table de couleurs morte").not.toMatch(/const HAUS_FARBE=/);
    expect(APP).toMatch(/la table de couleurs HAUS_FARBE n'était lue nulle part/);
  });
});
