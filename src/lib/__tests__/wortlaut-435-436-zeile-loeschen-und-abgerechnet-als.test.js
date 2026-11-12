// ============================================================
//  WORTLAUT 435 ET 436 (07.10.2026, le propriétaire, dans la fenêtre de coordination).
//
//  435 : « on doit egalement pouvoir löschen un baustelle..ce n est pas le
//  cas actuelement...on doit pouvoir löschen une ligne.. »
//  436 : « toutees les indications par rapport au mitarbeiter planifier doit
//  etre baser sur le mitarbeiter qui est sur abgerechnet als..tout doit
//  tourner autour du mitarbeiter qui est sur abgerechnet als..sauf le
//  doppelschicht qui regarde le gemeldet als »
//
//  Ce que le banc garde :
//   ① la cascade sait viser UNE semaine et une LISTE de Kasten (les Spuren
//     d'une ligne), sans toucher les autres semaines ni les magasins par nom ;
//   ② l'écran porte les deux gestes, sur le bandeau de la ligne et dans le
//     Kasten ouvert, et `delB` connaît la portée « nur diese Zeile » ;
//   ③ l'équipe du Vortag se reconnaît aussi à « abgerechnet als » seul, et
//     la simulation lit la personne effective ; la Doppelschicht, elle,
//     continue de lire « gemeldet als ».
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { baustellenLoeschplan } from "../baustelleCascade.js";
import { letzterTagMitTeam } from "../vortag.js";

const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const block = (titel, zeile, spur) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1", uhrzeit: "07:00-15:00" }], pers: [], mat: [], zeile, spur });

describe("Wortlaut 435 · effacer une ligne, effacer une Baustelle", () => {
  it("① une liste de Kasten dans UNE semaine : les autres semaines restent, la Baustelle n est pas nommée", () => {
    const weeks = [
      { tag: "KW1", blocks: [block("Nord", "zl-a", "F"), block("Nord", "zl-a", "S"), block("Sued")] },
      { tag: "KW2", blocks: [block("Nord", "zl-b", "F"), block("West")] },
    ];
    const plan = baustellenLoeschplan(weeks, { weekTag: "KW1", bi: 0, bis: [0, 1] });
    expect(plan.refs.map((r) => `${r.weekTag}|${r.bi}`)).toEqual(["KW1|0", "KW1|1"]);
    expect(plan.weeks[0].blocks.map((b) => b.titles[0])).toEqual(["Sued"]);
    expect(plan.weeks[1].blocks.map((b) => b.titles[0])).toEqual(["Nord", "West"]);
    // sans nom, aucun magasin par nom n est vise : la Baustelle vit encore en KW2
    expect(plan.baustelle).toBe("");
    expect(plan.baustellen).toEqual([]);
  });

  it("① bis un index seul, comme avant : `bi` reste la forme courte de `bis`", () => {
    const weeks = [{ tag: "KW1", blocks: [block("Nord"), block("Sued")] }];
    const plan = baustellenLoeschplan(weeks, { weekTag: "KW1", bi: 1 });
    expect(plan.refs.map((r) => r.bi)).toEqual([1]);
    expect(plan.weeks[0].blocks.map((b) => b.titles[0])).toEqual(["Nord"]);
  });

  it("② l écran porte les deux gestes, et delB connaît la portée de la ligne", () => {
    expect(APP).toMatch(/const delB=async\(bi,\{nurZeile=false\}=\{\}\)=>\{/);
    expect(APP).toMatch(/baustellenLoeschplan\(data\.weeks,\{weekTag:week\.tag,bi,bis:zeileBis\}\)/);
    expect(APP).toMatch(/zeilenBilden\(week\)\.find\(L=>L\.kaesten\.some\(k=>k\.bi===bi\)\)/);
    expect(APP).toMatch(/tt\("Diese Zeile wirklich löschen\?"\)/);
    // le bandeau de la ligne
    expect(APP).toMatch(/data-anker="wochenplan\.zeile-loeschen"[\s\S]{0,300}onLoeschen\(L\.kopf\.bi,true\)/);
    expect(APP).toMatch(/data-anker="wochenplan\.baustelle-loeschen"[\s\S]{0,300}onLoeschen\(L\.kopf\.bi,false\)/);
    // le Kasten ouvert
    expect(APP).toMatch(/data-anker="kasten\.zeile-loeschen"[\s\S]{0,300}delB\(bi,\{nurZeile:true\}\)/);
    expect(APP).toMatch(/data-anker="kasten\.baustelle-loeschen"/);
    // la grille reçoit la porte, et la lecture seule ne la reçoit pas
    expect(APP).toMatch(/onLoeschen=\{nurLesen\?null:\(bi,nurZeile\)=>\{delB\(bi,\{nurZeile:!!nurZeile\}\)/);
    // 16.10.2026 : la propriete est « la grille RECOIT la porte », pas « elle
    //  est le dernier parametre » — le Zwilling s est ajoute derriere elle.
    expect(APP).toMatch(/function WochenboardGrid\(\{[^}]*\bonLoeschen\b/);
  });
});

describe("Wortlaut 436 · tout se fonde sur « abgerechnet als », sauf la Doppelschicht", () => {
  it("③ une ligne substituée sans « gemeldet » est une équipe du Vortag", () => {
    const leer = { gemeldet: "", abgerechnet: "", funktion: "" };
    const blockMit = {
      days: [{ anr: "A-1", uhrzeit: "07:00-15:00" }, { anr: "A-1", uhrzeit: "07:00-15:00" }, {}],
      pers: [{ perDay: [{ ...leer, abgerechnet: "Dimitri Deumeni" }, leer, leer] }],
    };
    expect(letzterTagMitTeam(blockMit, 2)).toBe(0);
  });

  it("③ bis la simulation lit la personne effective ; la Doppelschicht lit « gemeldet »", () => {
    expect(APP).toMatch(/lesen:\(bi,pi,tag\)=>\{const z=week\.blocks\[bi\]\?\.pers\[pi\]\?\.perDay\[tag\]\|\|\{\};return effektiveZelle\(z\)\.name\|\|"";\}/);
    // 22.10, 19 h 05 — REFORMULEE PLUS ETROITE, par la decision §0 bis
    // de la coordination (O1 : la clef de `dayCount` etait rangee
    // `clean(...)` et relue BRUTE — n°321/n°393, la puce se taisait sur un
    // nom a double espace). L'assertion exige EXACTEMENT la forme
    // normalisee de la MEME colonne, et n'accepte aucune autre forme :
    // `Gemeldet als` reste la colonne du Doppel (le propriétaire, 09.10).
    expect(APP).toMatch(/const dbl=pd\.gemeldet&&dayCount\[namensSchluessel\(pd\.gemeldet\)\+"\|"\+d\]>1/);
    expect(APP, "la concatenation brute n'est plus acceptee").not.toMatch(/dayCount\[pd\.gemeldet\+/);
    expect(APP).toMatch(/doppelt:!!\(pd\.gemeldet&&dayCount\[namensSchluessel\(pd\.gemeldet\)\+"\|"\+d\]>1\)/);
    expect(APP, "et le Doppel ne se lit jamais sur abgerechnet").not.toMatch(/dayCount\[[^\]]*abgerechnet/);
  });
});
