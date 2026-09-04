// ============================================================
//  V10 · RONDE 9 (04.09.2026) · K-1948 — LE BLOC L2 DU POSTE DE TRAVAIL
//  QUI DISAIT « ZERO CIBLE » LA OU LA LOI N'AVAIT PAS ETE APPLIQUEE.
//
//  LE FAIT, MESURE A L'ECRAN, PAS LU DANS LE CODE. Le couloir A de cette
//  ronde (docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE9-A9R1.json, verdict
//  ROUGE, et …-R07.json, verdict OHNE MESSUNG / exit 2) porte NEUF fois
//  la meme phrase, mot pour mot :
//
//    « SANS MESURE — L2 (loi du pouce) sur <sonde> @ <cle>_arbeitsplatz1280
//      — cibles interactives visibles : 0 objet(s) lu(s) a l'ecran, il en
//      faut au moins 1 pour conclure »
//
//  CE N'EST PAS L'APPLICATION. Dans le MEME rapport, la MEME sonde, au
//  telephone, lit 175 cibles (r10), 195 (r07), 200 (r19), 258 (r16), 548
//  (r12). L1 et L3 sont VERTS a 1280 px sur les neuf : l'ecran est bien
//  rendu, plein d'objets. Ce qui manque n'est pas la matiere, c'est la
//  mesure.
//
//  CE QUE CA COUTE. La garde K-1928 (schirm.mjs) refuse — a juste titre —
//  qu'un bloc L2 « verdict: true » soit rendu sur zero cible : elle
//  bascule la sonde, puis le lauf entier, en OHNE MESSUNG (exit 2). SEPT
//  sondes SANS AUCUN AUTRE DEFAUT (r10, r11, r12, r13, r15, r18, r19)
//  sortent donc SANS MESURE au lieu de VERT. La garde est juste ; ce
//  qu'elle lisait etait faux.
//
//  LA CAUSE EXACTE, ET ELLE EST DANS MA PROPRIETE
//  (scripts/v10/schirm/proben/lohn-ecran-oeil.schirm.mjs, MESURE_ECRAN) :
//  la boucle de L2 ne tourne QUE sous `estMobile`. A 1280 px elle ne
//  tourne pas — et le bloc partait quand meme au rapport avec
//  `verdict: true` et `ziele_nb: 0`, c'est-a-dire la signature EXACTE que
//  la garde cherche. « La loi n'a pas ete appliquee a cette largeur » et
//  « la loi a tourne et n'a trouve aucune cible » ne sont pas le meme
//  fait, et l'instrument les rendait identiques.
//
//  LA REPARATION. Au poste de travail, la mesure ne rend PLUS de bloc
//  `L2` du tout : elle rend `L2_nicht_angewandt`, qui nomme la largeur et
//  la raison. La garde du cadre passe son chemin (`if (!L2) continue`)
//  parce qu'il n'y a aucune pretention de mesure a juger. Au telephone,
//  RIEN ne bouge : K-1928 tient, un vert sur zero cible reste refuse.
//  On n'affaiblit pas la garde, on cesse de lui mentir.
//
//  CE BANC N'EFFACE RIEN : agenten-fix-instrument-k1928-daumen-ohne-ziel
//  et agenten-fix-instrument-k1925-k1928 gardent la loi du telephone ;
//  celui-ci ajoute la largeur du poste de travail a cote.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { daumenVerdikt } from "../../scripts/v10/schirm/verdikt.mjs";
import { MESURE_ECRAN } from "../../scripts/v10/schirm/proben/lohn-ecran-oeil.schirm.mjs";
import { l2Urteil } from "../../scripts/v10/schirm/proben/_a9-daumen.mjs";

const ohneKommentar = (s) => s.replace(/^[ \t]*[/][/].*$/gm, "");
const SCHIRM = ohneKommentar(readFileSync(new URL("../../scripts/v10/schirm/schirm.mjs", import.meta.url), "utf8"));
const NAVI = ohneKommentar(readFileSync(new URL("../../scripts/v10/schirm/proben/_a9-navi.mjs", import.meta.url), "utf8"));

const RAPPORTS = ["SCHIRM-COULOIR-A-RONDE9-A9R1.json", "SCHIRM-COULOIR-A-RONDE9-R07.json"]
  .map((f) => fileURLToPath(new URL(`../../docs/AUTOPILOT/V10/${f}`, import.meta.url)));

/** LE MESUREUR JOUE POUR DE VRAI, SANS CHROME — meme methode que le banc
 *  de K-1928 : `MESURE_ECRAN` est du code de navigateur rendu en chaine ;
 *  on lui donne un `document` et un `getComputedStyle` qui rendent ce
 *  qu'un vrai DOM rendrait, puis on l'evalue. Aucune copie de la regle :
 *  c'est la regle elle-meme qui tourne. */
function joueMesureEcran({ elements = [], mobile = true, largeur = 390 } = {}) {
  const noeuds = elements.map((d) => ({
    tagName: (d.balise || "button").toUpperCase(),
    innerText: d.texte || "",
    value: "",
    className: d.classe || "",
    parentElement: null,
    _sel: d.sel || (d.balise || "button"),
    _pe: d.pointerEvents || "auto",
    getBoundingClientRect: () => ({ width: d.w, height: d.h }),
    getAttribute: () => null,
    closest: () => null,
    querySelector: () => null,
    scrollWidth: 0,
    clientWidth: 0,
  }));
  const doc = {
    scrollingElement: { scrollWidth: largeur, clientWidth: largeur },
    documentElement: { scrollWidth: largeur, clientWidth: largeur },
    body: {},
    querySelectorAll: (sel) => noeuds.filter((n) => {
      if (sel.includes("table")) return n._sel === "table";
      if (sel.includes("td, th")) return n._sel === "td" || n._sel === "th";
      return ["button", "a", "input", "select", "textarea"].includes(n._sel);
    }),
  };
  const gcs = (e) => ({ visibility: "visible", display: "block", overflowX: "visible", pointerEvents: e._pe, textOverflow: "clip" });
  return new Function("document", "getComputedStyle", `return ${MESURE_ECRAN(mobile)};`)(doc, gcs);
}

/** LA GARDE DU CADRE, REJOUEE TELLE QU'ELLE EST CABLEE DANS schirm.mjs
 *  (les deux lignes qui decident, l.795-808). On ne la recopie pas de
 *  memoire : le §④ verifie que le cablage lu dans le fichier est bien
 *  celui-ci. Rend la liste des phrases SANS MESURE que le cadre aurait
 *  emises pour les mesures consignees. */
function gardeDuCadre(nomSonde, mesures) {
  const sorties = [];
  for (const [nom, valeur] of Object.entries(mesures)) {
    const L2 = valeur && typeof valeur === "object" ? valeur.L2 : null;
    if (!L2 || typeof L2 !== "object") continue;
    if (!Number.isFinite(L2.ziele_nb)) { sorties.push({ nom, art: "ohne_zaehlung" }); continue; }
    if (L2.verdict !== true) continue;
    const u = daumenVerdikt(L2, { ecran: nomSonde, groesse: nom });
    if (!u.gemessen) sorties.push({ nom, art: "ohne_messung", satz: u.satz });
  }
  return sorties;
}

// LES CIBLES D'UN ECRAN DE TRAVAIL REEL, prises au chiffre du rapport :
// r16 a lu 258 cibles au telephone. On en pose vingt, toutes largement
// au-dessus de 44 px — un poste de travail n'est pas un ecran vide.
const VINGT_CIBLES = Array.from({ length: 20 }, (_, i) => ({ balise: "button", texte: `B${i}`, w: 120, h: 36 }));

describe("K-1948 · la loi du pouce au poste de travail : non appliquee n'est pas « zero cible »", () => {
  it("① LE DEFAUT REPRODUIT — a 1280 px, sur un ecran PLEIN de vingt cibles, l'ancien bloc L2 disait verdict=true / ziele_nb=0, et la garde du cadre basculait la sonde en SANS MESURE", () => {
    // L'ANCIEN bloc, tel qu'il partait au rapport avant ce tick : c'est
    // exactement ce que les neuf sondes de la ronde 9 portent dans leur
    // mesure `<cle>_arbeitsplatz1280` (§③ le relit dans les fichiers).
    const ancien = { verdict: true, fautifs: [], hors_cible: [], fautifs_roh_nb: 0, ziele_nb: 0,
      regel: "cible effective : le <label> qui active, sinon l'element (Q22, 02.09.2026)" };
    const bascule = gardeDuCadre("a9-r16-mitteilungen-oeil", {
      "r16-mitteilungen_arbeitsplatz1280": { L1: true, L2: ancien, L3: { verdict: true, fautifs: [] } },
    });
    expect(bascule, "un seul bloc suffit a faire basculer la sonde entiere").toHaveLength(1);
    expect(bascule[0].art).toBe("ohne_messung");
    expect(bascule[0].satz, "la phrase du rapport, mot pour mot").toMatch(/0 objet\(s\) lu\(s\) a l'ecran/);
    expect(bascule[0].satz).toMatch(/il en faut au moins 1 pour conclure/);
    expect(bascule[0].satz).toMatch(/arbeitsplatz1280/);

    // ET LA MEME PAGE, AU TELEPHONE, AVEC LES MEMES VINGT CIBLES : la loi
    // tourne, elle compte vingt objets. La matiere etait donc bien la ;
    // seule la largeur decidait que la mesure n'aurait pas lieu.
    const handy = joueMesureEcran({ elements: VINGT_CIBLES, mobile: true, largeur: 390 });
    expect(handy.L2.ziele_nb, "vingt cibles lues au telephone").toBe(20);
  });

  it("② REPARE — a 1280 px la mesure ne rend PLUS de bloc L2 : elle rend L2_nicht_angewandt, qui nomme la largeur et la raison", () => {
    const poste = joueMesureEcran({ elements: VINGT_CIBLES, mobile: false, largeur: 1280 });
    expect(poste.L2, "aucune pretention de mesure la ou la loi n'a pas tourne").toBeNull();
    expect(poste.L2_nicht_angewandt, "l'instrument DIT ce qu'il n'a pas fait").toBeTruthy();
    expect(poste.L2_nicht_angewandt.breite, "la largeur exacte, lue et non supposee").toBe(1280);
    expect(poste.L2_nicht_angewandt.grund).toMatch(/K-1948/);
    expect(poste.L2_nicht_angewandt.grund, "ni un OUI, ni un NON, ni une cible manquante").toMatch(/ni un OUI/);
    // Les deux autres lois, elles, sont bien mesurees a cette largeur —
    // c'est ce que le rapport disait deja (« L1 et L3 sont VERTS »).
    expect(poste.L1).toBe(true);
    expect(poste.L3.verdict).toBe(true);

    // ET LA DECLARATION EXPRESSE, la ou la loi TOURNE : le bloc tactile
    // dit lui-meme « angewandt: true ». C'est le temoin le plus fort de la
    // garde du cadre (verdikt.mjs, daumenAnspruch) — un bloc qui pretend
    // reste jugeable, un releve muet ne l'est pas.
    const handy = joueMesureEcran({ elements: VINGT_CIBLES, mobile: true, largeur: 390 });
    expect(handy.L2.angewandt, "au telephone, la mesure declare que la loi y a tourne").toBe(true);
  });

  it("③ LA GARDE NE BASCULE PLUS RIEN — la MEME sonde, avec la mesure reparee, ne produit aucune phrase SANS MESURE", () => {
    const poste = joueMesureEcran({ elements: VINGT_CIBLES, mobile: false, largeur: 1280 });
    const handy = joueMesureEcran({ elements: VINGT_CIBLES, mobile: true, largeur: 390 });
    const sorties = gardeDuCadre("a9-r16-mitteilungen-oeil", {
      "r16-mitteilungen_arbeitsplatz1280": poste,
      "r16-mitteilungen_handy390": handy,
    });
    expect(sorties, "sept sondes sans autre defaut redeviennent capables de VERT").toEqual([]);
  });

  it("④ K-1928 N'EST PAS AFFAIBLIE — au TELEPHONE, un ecran reellement sans cible reste SANS MESURE, et un fautif reste un NON", () => {
    const vide = joueMesureEcran({ elements: [], mobile: true, largeur: 390 });
    expect(vide.L2, "au telephone la loi tourne : le bloc existe").toBeTruthy();
    expect(vide.L2.ziele_nb).toBe(0);
    const basculeVide = gardeDuCadre("a9-r10-durchfuehrung-oeil", { "r10_handy390": vide });
    expect(basculeVide, "un vert sur zero cible reste refuse au telephone").toHaveLength(1);
    expect(basculeVide[0].art).toBe("ohne_messung");
    expect(l2Urteil(vide.L2, { erwartetMindestens: 1 }).zustand).toBe("SANS MESURE");

    const fautif = joueMesureEcran({ elements: [
      { balise: "button", texte: "×", w: 25, h: 44, classe: "edp-del" },
      { balise: "button", texte: "OK", w: 60, h: 48 },
    ], mobile: true, largeur: 390 });
    expect(fautif.L2.ziele_nb).toBe(2);
    expect(fautif.L2.verdict, "25 px de large : la loi du pouce dit NON").toBe(false);
    expect(l2Urteil(fautif.L2, { erwartetMindestens: 1 }).zustand).toBe("NON");
    expect(gardeDuCadre("s", { m: fautif }), "un NON mesure n'est pas touche par la garde").toEqual([]);
  });

  it("⑤ LE CABLAGE — la garde du cadre saute bien un bloc L2 absent, et les sondes ne jugent L2 qu'aux largeurs mobiles", () => {
    // La garde du cadre, telle qu'elle est ecrite (code, jamais commentaires).
    expect(SCHIRM, "c'est cette ligne qui rend la reparation possible").toMatch(/if \(!L2 \|\| typeof L2 !== "object"\) continue;/);
    expect(SCHIRM).toMatch(/valeur\.L2/);
    // La matrice des sondes A9 : le jugement L2 vit sous `if (t.mobile)`.
    // Un poste de travail n'y entre pas — retirer le bloc ne perd donc
    // aucune assertion existante.
    expect(NAVI).toMatch(/if \(t\.mobile\) \{[\s\S]{0,400}l2Urteil\(m\.L2/);
  });

  it("⑥ LES RAPPORTS DE LA RONDE 9, RELUS TELS QUELS — les neuf blocs incrimines sont tous des `_arbeitsplatz1280`, et les MEMES sondes lisent des centaines de cibles au telephone", () => {
    const presents = RAPPORTS.filter((p) => existsSync(p));
    if (presents.length === 0) return;   // hors machine du couloir A : §①-④ portent la loi
    let coupables = 0;
    let posteAvecCible = 0;
    for (const p of presents) {
      const r = JSON.parse(readFileSync(p, "utf8"));
      for (const s of (r.sondes || [])) {
        for (const [nom, v] of Object.entries(s.mesures || {})) {
          const L2 = v && typeof v === "object" ? v.L2 : null;
          if (!L2 || typeof L2 !== "object" || !Number.isFinite(L2.ziele_nb)) continue;
          if (L2.ziele_nb !== 0) { if (/arbeitsplatz/.test(nom)) posteAvecCible += 1; continue; }
          coupables += 1;
          expect(nom, "TOUS les blocs a zero cible sont des postes de travail — aucun telephone").toMatch(/arbeitsplatz/);
          expect(L2.verdict, "et tous portaient le faux vert").toBe(true);
          // La MEME sonde, au telephone : la matiere etait la.
          const auTelephone = Object.entries(s.mesures || {})
            .filter(([n, x]) => /handy/.test(n) && x && x.L2 && Number.isFinite(x.L2.ziele_nb))
            .map(([, x]) => x.L2.ziele_nb);
          if (auTelephone.length) {
            expect(Math.max(...auTelephone), `${s.nom} : l'ecran n'etait pas vide`).toBeGreaterThan(100);
          }
        }
      }
    }
    expect(coupables, "les neuf blocs de la ronde 9 (r07 dans son rapport propre, huit dans l'autre)").toBeGreaterThanOrEqual(9);
    expect(posteAvecCible, "aucun poste de travail ne lisait de cible : la loi n'y tournait pas du tout").toBe(0);
  });
});
