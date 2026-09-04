// ============================================================
//  V10 · RONDE 8 (04.09.2026) · K-1928 — LE VERT QUE LA LOI DU POUCE
//  RENDAIT SUR ZERO CIBLE.
//
//  LE FAIT, PAS UNE LECTURE DE CODE. Le lauf du couloir A de ce matin
//  (docs/AUTOPILOT/V10/SCHIRM-LETZTER-LAUF.json) porte, pour
//  a9-r10-durchfuehrung @ handy390, l'assertion
//    « … L2 : toute cible interactive fait >=44px … — 0 fautif(s)
//      juge(s) sur 0 brut(s) »   avec ok = true,
//  et pour a9-r19-rentabilitaet @ handy390 la meme chose sur 1 brut. Aux
//  laufs precedents ces MEMES assertions portaient 21 puis 17 objets
//  (r10) et 23 puis 16 (r19). Ce banc RELIT CES BLOCS-LA, tels qu'ils ont
//  ete ecrits au rapport, et les passe a la loi.
//
//  LE PIEGE EXACT, ET IL EST DANS LE MOT « brut ». `fautifs_roh_nb`
//  (lohn-ecran-oeil.schirm.mjs) ne compte PAS les cibles examinees : il
//  compte celles dont la boite brute tombe SOUS 44 px. « 0 brut » veut
//  donc dire deux choses opposees — « toutes les cibles sont bonnes » et
//  « il n'y avait aucune cible » — et l'ancienne phrase les rendait
//  identiques, verdict OUI dans les deux cas. Le §① le REPRODUIT en
//  faisant tourner le vrai code du mesureur sur une page SANS AUCUNE
//  cible interactive : il rend bien verdict=true, fautifs_roh_nb=0.
//
//  CE QUE LA REPARATION POSE (scripts/v10/schirm/verdikt.mjs,
//  scripts/v10/schirm/schirm.mjs — propriete de l'instrument) :
//   · `messungVerdikt` — sous le nombre d'objets qu'il FAUT pour
//     conclure, le verdict est SANS MESURE, jamais OUI, jamais NON ;
//   · `daumenVerdikt` — L2 se juge sur `ziele_nb` (les cibles LUES), et
//     un `ziele_nb` absent est refuse comme un compte qu'on n'a pas fait ;
//   · `o.ohneMessung` / `o.gemessen` — le troisieme etat d'une assertion
//     au cadre SCHIRM, qui tire la sonde puis le lauf vers SANS MESURE ;
//   · `laufVerdikt` — une sonde OHNE MESSUNG rend le lauf OHNE MESSUNG
//     (exit 2, K-1713), elle ne le laisse pas vert.
//
//  LA MEME LOI SERT K-1925 (les feux de la Durchfuehrung : « 1 glyphe(s)
//  distinct(s) lu(s) sur 1 chip(s) porteur(s) » = NON alors qu'un seul
//  porteur ne PEUT PAS rendre plusieurs glyphes distincts) — le NON rendu
//  faute d'objets est la faute symetrique du OUI de K-1928. §⑤.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { laufVerdikt, messungVerdikt, daumenVerdikt } from "../../scripts/v10/schirm/verdikt.mjs";
import { MESURE_ECRAN } from "../../scripts/v10/schirm/proben/lohn-ecran-oeil.schirm.mjs";

const SCHIRM = readFileSync(new URL("../../scripts/v10/schirm/schirm.mjs", import.meta.url), "utf8");
// Les gardes de cablage lisent le CODE, jamais les commentaires — ce
// fichier-la parle lui-meme de « SANS MESURE » et de `ziele_nb` dans ses
// propres explications (lecon de v10.schirm-ohne-messung).
const ohneKommentar = (s) => s.replace(/^[ \t]*[/][/].*$/gm, "");
const CODE = ohneKommentar(SCHIRM);

const RAPPORT = fileURLToPath(new URL("../../docs/AUTOPILOT/V10/SCHIRM-LETZTER-LAUF.json", import.meta.url));

/** LE MESUREUR JOUE POUR DE VRAI, SANS CHROME. `MESURE_ECRAN` est du code
 *  de navigateur rendu en chaine ; on lui donne un `document` et un
 *  `getComputedStyle` qui rendent exactement ce qu'un vrai DOM rendrait
 *  pour la page decrite — puis on l'evalue. Aucune copie de la regle :
 *  c'est la regle elle-meme qui tourne. */
function joueMesureEcran({ elements = [], mobile = true, corpsLarge = false } = {}) {
  const fabrique = (d) => {
    const el = {
      tagName: (d.balise || "button").toUpperCase(),
      innerText: d.texte || "",
      value: d.value || "",
      className: d.classe || "",
      parentElement: null,
      _sel: d.sel || (d.balise || "button"),
      _r: { width: d.w, height: d.h },
      _pe: d.pointerEvents || "auto",
      getBoundingClientRect: () => ({ width: d.w, height: d.h }),
      getAttribute: () => null,
      closest: () => null,
      querySelector: () => null,
      scrollWidth: d.scrollWidth ?? 0,
      clientWidth: d.clientWidth ?? 0,
    };
    return el;
  };
  const noeuds = elements.map(fabrique);
  const doc = {
    scrollingElement: { scrollWidth: corpsLarge ? 500 : 390, clientWidth: 390 },
    documentElement: { scrollWidth: corpsLarge ? 500 : 390, clientWidth: 390 },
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

describe("K-1928 · la loi du pouce ne rend plus un vert sur zero cible", () => {
  it("① LE DEFAUT REPRODUIT — le vrai mesureur, sur une page SANS aucune cible, rend verdict=true et « 0 brut »", () => {
    const m = joueMesureEcran({ elements: [] });
    expect(m.L2.verdict, "c'est bien le vert de la ronde 8 : rien vu, et pourtant OUI").toBe(true);
    expect(m.L2.fautifs).toHaveLength(0);
    expect(m.L2.fautifs_roh_nb, "« brut » ne compte que ce qui tombe sous 44 px — pas les cibles lues").toBe(0);

    // Et la MEME page, avec trois cibles toutes bonnes, rend EXACTEMENT
    // les memes chiffres : c'est la preuve que « 0 brut » ne distingue pas
    // « toutes bonnes » de « aucune cible ».
    const bon = joueMesureEcran({ elements: [
      { balise: "button", texte: "A", w: 60, h: 48 },
      { balise: "button", texte: "B", w: 60, h: 48 },
      { balise: "button", texte: "C", w: 60, h: 48 },
    ] });
    expect(bon.L2.verdict).toBe(true);
    expect(bon.L2.fautifs_roh_nb).toBe(m.L2.fautifs_roh_nb);
  });

  it("② REPARE — sur ces MEMES blocs, la loi rend SANS MESURE et dit pourquoi", () => {
    const rien = daumenVerdikt({ verdict: true, fautifs: [], hors_cible: [], fautifs_roh_nb: 0, ziele_nb: 0 },
      { ecran: "a9-r10-durchfuehrung", groesse: "handy390", erwartet: 17 });
    expect(rien.verdict).toBe("SANS MESURE");
    expect(rien.gemessen).toBe(false);
    expect(rien.satz).toMatch(/SANS MESURE/);
    expect(rien.satz, "l'assertion doit dire ce que l'ecran attendait").toMatch(/attendait 17/);

    const vrai = daumenVerdikt({ verdict: true, fautifs: [], hors_cible: [], fautifs_roh_nb: 0, ziele_nb: 17 },
      { ecran: "a9-r10-durchfuehrung", groesse: "handy390", erwartet: 17 });
    expect(vrai.verdict, "17 cibles lues, aucune fautive : c'est un vrai OUI").toBe("OUI");
    expect(vrai.gemessen).toBe(true);
    expect(vrai.satz, "le compte des cibles LUES entre dans la phrase, pas seulement les bruts").toMatch(/17 cible\(s\) lue\(s\)/);

    const faux = daumenVerdikt({ verdict: false, fautifs: [{ texte: "·", px: 32, element_wh: "32x44" }], hors_cible: [], fautifs_roh_nb: 2, ziele_nb: 14 },
      { ecran: "a9-r07-dokumente", groesse: "handy390" });
    expect(faux.verdict, "un fautif mesure reste un NON — la loi n'excuse rien").toBe("NON");
  });

  // 04.09.2026 · RONDE 9, K-1952 — CE §③ PRENAIT POUR ORACLE UN FICHIER
  // VIVANT. `SCHIRM-LETZTER-LAUF.json` est REECRIT par chaque lauf : des
  // que la ronde 9 a joue m9-k0336 seule, ce fichier n'a plus porte que
  // cette sonde-la, `lus` est tombe a 0 et le banc a vire au rouge sans
  // qu'une seule ligne du code juge ait bouge. C'est exactement la faute
  // de K-1878 (« un banc du tronc prend pour oracle le rapport vivant de
  // la porte »). L'ORACLE EST DESORMAIS LA COPIE FIGEE de la ronde 8 —
  // celle que l'en-tete de ce fichier nomme deja — et le rapport vivant
  // ne sert plus que de secours, sans exiger d'y trouver les deux sondes.
  const RAPPORT_FIGE = fileURLToPath(new URL("../../docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE8.json", import.meta.url));

  it("③ LE RAPPORT DE LA RONDE 8, RELU TEL QUEL — les deux blocs L2 incrimines ne sont plus des verts", () => {
    const source = existsSync(RAPPORT_FIGE) ? RAPPORT_FIGE : RAPPORT;
    if (!existsSync(source)) return;   // hors machine du couloir A : le §② porte deja la loi
    const fige = source === RAPPORT_FIGE;
    const r = JSON.parse(readFileSync(source, "utf8"));
    const cibles = ["a9-r10-durchfuehrung-oeil", "a9-r19-rentabilitaet-oeil"];
    let lus = 0;
    for (const nom of cibles) {
      const s = (r.sondes || []).find((x) => x.nom === nom);
      if (!s) continue;
      const cle = Object.keys(s.mesures || {}).find((k) => /handy390$/.test(k));
      if (!cle || !s.mesures[cle] || !s.mesures[cle].L2) continue;
      lus += 1;
      const L2 = s.mesures[cle].L2;
      expect(L2.verdict, `${nom} : c'est bien le vert que la ronde 8 a rendu`).toBe(true);
      expect(L2.ziele_nb, `${nom} : le rapport du jour ne porte AUCUN compte de cibles`).toBeUndefined();
      const u = daumenVerdikt(L2, { ecran: nom, groesse: "handy390" });
      expect(u.verdict, `${nom} : un compte qu'on n'a pas fait ne rend pas un vert`).toBe("SANS MESURE");
      expect(u.satz).toMatch(/n'a pas dit combien cet ecran en attendait/);
    }
    if (fige) expect(lus, "les deux blocs de la copie FIGEE de la ronde 8 ont bien ete relus").toBe(2);
  });

  it("④ UNE SONDE QUI N'A RIEN VU TIRE LE LAUF ENTIER VERS SANS MESURE (exit 2, jamais 0)", () => {
    const u = laufVerdikt({
      sondes: [
        { nom: "a9-r10-durchfuehrung-oeil", verdict: "OHNE MESSUNG" },
        { nom: "a9-r19-rentabilitaet-oeil", verdict: "VERT" },
      ],
      geplant: 2, verdict: "VERT",
    });
    expect(u.verdict).toBe("OHNE MESSUNG");
    expect(u.exitCode, "K-1713 : VERT 0, ROUGE 1, SANS MESURE 2").toBe(2);
    expect(u.ohneObjekt).toBe(1);
    expect(u.sprungGrund).toMatch(/SANS TROUVER D'OBJET/);
    expect(u.sprungGrund).toMatch(/a9-r10-durchfuehrung-oeil/);

    // Le ROUGE l'emporte toujours : un fait mesure et faux vaut plus
    // qu'une absence de mesure (K-1713, intact).
    const rouge = laufVerdikt({ sondes: [{ nom: "x", verdict: "OHNE MESSUNG" }], geplant: 1, verdict: "ROUGE" });
    expect(rouge.verdict).toBe("ROUGE");
    expect(rouge.exitCode).toBe(1);

    // Et un lauf qui a tout mesure reste vert, exit 0 — la loi ne rend pas
    // le vert impossible, elle le rend merite.
    const vert = laufVerdikt({ sondes: [{ nom: "x", verdict: "VERT" }], geplant: 1, verdict: "VERT" });
    expect(vert.verdict).toBe("VERT");
    expect(vert.exitCode).toBe(0);
    expect(vert.ohneObjekt).toBe(0);
  });

  it("⑤ K-1925 — LA FAUTE SYMETRIQUE : un NON rendu faute de porteurs n'est pas un NON", () => {
    // « 1 glyphe(s) distinct(s) lu(s) sur 1 chip(s) porteur(s) — ["○"] » :
    // la sonde exige PLUSIEURS glyphes distincts, et n'avait qu'un porteur.
    const un = messungVerdikt({
      objekte: 1, mindestens: 2, urteil: false,
      was: "les feux ne sont pas portes par la SEULE couleur — chips porteurs a l'ecran",
      erwartet: 3,
    });
    expect(un.verdict, "un seul porteur ne PEUT PAS rendre plusieurs glyphes distincts").toBe("SANS MESURE");
    expect(un.satz).toMatch(/il en faut au moins 2 pour conclure/);
    expect(un.satz).toMatch(/attendait 3/);

    // Sur un sol qui porte les TROIS etats, le verdict redevient jugeable —
    // et il vaut alors contre l'app, dans un sens comme dans l'autre.
    expect(messungVerdikt({ objekte: 3, mindestens: 2, urteil: false }).verdict).toBe("NON");
    expect(messungVerdikt({ objekte: 3, mindestens: 2, urteil: true }).verdict).toBe("OUI");
  });

  it("⑥ un compte qui n'est pas un nombre n'est pas zero : il est refuse et la phrase le dit", () => {
    for (const mauvais of [undefined, null, NaN, "17", {}]) {
      const u = messungVerdikt({ objekte: mauvais, urteil: true, was: "essai" });
      expect(u.verdict, `objekte=${String(mauvais)}`).toBe("SANS MESURE");
    }
    expect(messungVerdikt({ objekte: 0, urteil: true }).verdict).toBe("SANS MESURE");
    expect(messungVerdikt({ objekte: 1, urteil: true }).verdict).toBe("OUI");
  });
});

describe("K-1928 · le cadre SCHIRM porte le troisieme etat, et le rapport le dit", () => {
  it("⑦ le cadre offre `ohneMessung` et `gemessen` a cote de `ok` — et `ohneMessung` bascule la sonde", () => {
    expect(CODE, "le troisieme etat existe dans l'outil `o`").toMatch(/ohneMessung:\s*\(phrase\)\s*=>/);
    expect(CODE, "il ne rougit pas et ne verdit pas : il pose ok:null").toMatch(/ok:\s*null,\s*ohne_messung:\s*true/);
    expect(CODE, "la sonde bascule, sans effacer un ROUGE deja pose")
      .toMatch(/if \(ligne\.verdict === "VERT"\) ligne\.verdict = "OHNE MESSUNG"/);
    expect(CODE, "`gemessen` passe par la loi, il ne la recopie pas").toMatch(/messungVerdikt\(\{ objekte, mindestens, urteil/);
    expect(CODE, "la loi est importee de verdikt.mjs, jamais reecrite ici")
      .toMatch(/import \{ laufVerdikt, messungVerdikt, daumenVerdikt \} from "\.\/verdikt\.mjs"/);
  });

  it("⑧ le cadre relit les blocs L2 consignes et refuse un vert sur zero cible", () => {
    expect(CODE, "la garde lit ce que la sonde a CONSIGNE, elle ne remesure pas").toMatch(/Object\.entries\(ligne\.mesures\)/);
    expect(CODE, "elle juge par le compte des cibles").toMatch(/Number\.isFinite\(L2\.ziele_nb\)/);
    expect(CODE, "un NON mesure reste un NON").toMatch(/if \(L2\.verdict !== true\) continue;/);
    expect(CODE, "un bloc sans compte est NOMME au rapport, jamais accuse en masse")
      .toMatch(/daumen_ohne_zaehlung/);
    expect(CODE, "et le verdict du bloc passe par la loi partagee").toMatch(/daumenVerdikt\(L2, \{ ecran: ligne\.nom/);
  });

  it("⑩ la ronde du couloir A n'accuse plus l'app d'un defaut que personne n'a mesure", () => {
    const RONDE = ohneKommentar(readFileSync(new URL("../../scripts/v10/moteur/ronde.mjs", import.meta.url), "utf8"));
    expect(RONDE, "le troisieme etat est traite AVANT le comptage des rouges")
      .toMatch(/if \(s\.verdict === "OHNE MESSUNG"\) \{/);
    expect(RONDE, "la clef d'ecran ne se ferme pas et ne se salit pas : le constat a sa propre clef")
      .toMatch(/schluessel: `schirm\|\$\{s\.nom\}\|ohne-messung`/);
    expect(RONDE, "le constat porte les phrases SANS MESURE en cause")
      .toMatch(/filter\(\(a\) => a\.ohne_messung\)\.map\(\(a\) => a\.phrase\)/);
    expect(RONDE, "il ne peut pas naitre muet — la regle de K-0042 tient aussi ici")
      .toMatch(/aucune phrase SANS MESURE au rapport/);
    // Et la cloture au vert reste ce qu'elle etait : seule une sonde VERTE ferme.
    expect(RONDE).toMatch(/if \(s\.verdict === "VERT"\) \{/);
  });

  it("⑨ le compte des assertions ne prend plus une SANS MESURE pour une ratee", () => {
    expect(CODE, "une assertion sans mesure n'est pas un echec").toMatch(/filter\(\(a\) => a\.ok === false\)/);
    expect(CODE, "elle se compte a part").toMatch(/filter\(\(a\) => a\.ohne_messung\)/);
    expect(CODE, "et elle se lit a la console sous son propre nom").toMatch(/SANS MESURE: \$\{a\.phrase\}/);
    expect(CODE, "le rapport porte les sondes aveugles et les blocs sans compte")
      .toMatch(/ohne_objekt_sondes:/);
  });
});
