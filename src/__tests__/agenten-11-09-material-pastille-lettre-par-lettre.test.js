// ============================================================
//  11.09.2026 — DEFAUT D'ECRAN RAPPORTE PAR WILFRID (capture a l'appui) :
//  dans le Wochenplan, la table MATERIAL d'un Kasten (colonnes MATERIAL,
//  MENGE, EINHEIT, STATUS, STANDORT, puis une colonne d'action), le bouton
//  rouge « ✕ NICHT IM BESTAND » s'affichait empile LETTRE PAR LETTRE
//  (« NI / CHT / IM / BEST / AN / D ») au lieu de revenir a la ligne entre
//  deux MOTS.
//
//  LE MECANISME MESURE (lecture du code, pas de navigateur) :
//   · App.jsx (Kasten > table.k2-team.k2-mat) met la croix de suppression
//     (.edp-del) ET, si le materiel ne correspond a aucun article de
//     l'inventaire, un jeton `<span className="wchip red">` ("nicht im
//     Bestand" / "fehlt X") dans la MEME derniere colonne, de classe "c".
//   · styles.js donnait a CETTE colonne une largeur FIXE — ".k2-team
//     th.c/td.c{width:46px}" — pensee pour la seule croix. .wchip porte
//     "overflow-wrap:anywhere" (deliberement, pour ne JAMAIS tronquer un
//     statut trop long — cf. le commentaire de styles.js l.213). Combines,
//     une largeur FIXE de 46px et un overflow-wrap qui autorise la coupure
//     DANS un mot font retomber la mise en page du tableau (table-layout
//     auto) sur son minimum : le mot se replie caractere par caractere.
//
//  LE CORRECTIF (CSS seul, aucun JS, aucun libelle traduit touche) :
//   · ".k2-team th.c/td.c" passe de "width" (une largeur FIGEE) a
//     "min-width" (un PLANCHER) — exactement le motif deja utilise par
//     ".absenz-tbl td.c,.absenz-tbl th.c{min-width:52px}" plus bas dans le
//     meme fichier. La colonne peut desormais grandir jusqu'au mot le plus
//     long ; les lignes qui n'ont que la croix ne changent pas de largeur.
//   · ".k2-mat td.c .wchip{display:block}" met la pastille sur sa PROPRE
//     ligne, sous la croix, au lieu de partager la meme ligne qu'elle.
//
//  CE QUE CE BANC PROUVE : les regles CSS existent, ciblent la bonne table
//  (celle qui porte VRAIMENT k2-mat), n'abregent aucun libelle, et aucune
//  AUTRE colonne ".c" du depot ne porte plus une largeur figee combinee a
//  un texte qui peut s'allonger (audit rejouable — un futur ".c" a largeur
//  figee ferait echouer le dernier bloc).
//  CE QUE CE BANC NE PROUVE PAS : le rendu pixel dans un vrai navigateur —
//  seule une sonde d'ecran (hors de portee ici, aucun navigateur ouvert)
//  peut confirmer que le mot ne se replie plus DU TOUT sur l'ecran de
//  Wilfrid. Le reste : couloir A / prochaine campagne.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const styles = lire("src/styles.js");
const app = lire("src/legacy/App.jsx");

describe("11.09 — la colonne d'action du Material grandit au lieu de replier un mot en morceaux", () => {
  it("la colonne '.c' de k2-team (croix + pastille) porte un PLANCHER (min-width), plus une largeur figee", () => {
    expect(styles).toMatch(/\.k2-team th\.c\{text-align:center;min-width:46px\}/);
    expect(styles).toMatch(/\.k2-team td\.c\{text-align:center;min-width:46px\}/);
    // Verrou de non-regression : l'ancienne forme figee ne doit plus exister.
    expect(styles).not.toMatch(/\.k2-team th\.c\{text-align:center;width:46px\}/);
    expect(styles).not.toMatch(/\.k2-team td\.c\{text-align:center;width:46px\}/);
  });

  it("la pastille rouge du Material passe sur sa PROPRE ligne, sous la croix de suppression", () => {
    // 11.09.2026, 17 h 20 (mesure d'écran sur le staging, recette rz-el-css-pastille-und-side-nav) :
    // la pastille tenait encore sur 2,8 lignes dans une colonne de 108 px. Elle ne se coupe plus
    // (white-space:nowrap) : c'est la colonne qui grandit, le mot reste entier.
    expect(styles).toMatch(/\.k2-mat td\.c \.wchip\{display:block;margin:4px 0 0;white-space:nowrap\}/);
  });

  it("le precedent copie (.absenz-tbl) reste intact — meme motif, deja en place ailleurs dans le fichier", () => {
    expect(styles).toMatch(/\.absenz-tbl td\.c,\.absenz-tbl th\.c\{min-width:52px\}/);
  });

  // ============================================================
  //  13.09.2026 — CE CONTROLE DISAIT « le trou n'etait PAS le jeton lui-meme
  //  mais la colonne trop etroite ». C'ETAIT LA MAUVAISE MOITIE DE LA CAUSE,
  //  et la maison l'a repaye deux fois depuis.
  //
  //  Le 11.09 on a elargi la colonne du Material. Le meme jour on a force
  //  white-space:nowrap sur la pastille de covoiturage. Le 13.09, Wilfrid
  //  envoie une capture de la matrice des documents : « GESPERR / T FUR /
  //  BUP ». Trois colonnes etroites differentes, un seul coupable commun.
  //
  //  Ce coupable est overflow-wrap:anywhere sur le jeton. Il ne se contente
  //  pas d'autoriser la coupure de secours : il rend la largeur MINIMALE de la
  //  pastille egale a UN CARACTERE, donc n'importe quelle colonne etroite peut
  //  l'ecraser a une lettre par ligne. break-word autorise la meme coupure de
  //  secours mais garde la largeur du PLUS LONG MOT : la colonne doit lui
  //  laisser cette place. Le statut n'est toujours jamais tronque — c'etait le
  //  vrai souci de ce banc — et il n'est plus emiette.
  // ============================================================
  it("la regle .wchip coupe en SECOURS sans jamais emietter un mot (aucune regression sur les AUTRES jetons de l'app)", () => {
    expect(styles).toMatch(/\.wchip\{font-size:var\(--fs-xxs\);font-weight:900;padding:3px 8px;border-radius:9px;text-transform:uppercase;letter-spacing:\.3px;max-width:100%;overflow-wrap:break-word\}/);
  });

  it("le tableau du Material porte bien les DEUX classes visees par le correctif (k2-team ET k2-mat)", () => {
    expect(app).toMatch(/<table className="k2-team k2-mat">/);
  });

  it("la croix de suppression et la pastille 'nicht im Bestand' / 'fehlt' vivent dans la MEME colonne d'action (td className=\"c\")", () => {
    const bloc = (app.match(/<td className="c">\{kannMaterial&&<button className="edp-del"[\s\S]{0,400}?<\/td>/) || [""])[0];
    expect(bloc, "la croix, puis le jeton 'nicht im Bestand', puis le jeton 'fehlt' dans le meme <td className=\"c\">").toContain('button className="edp-del"');
    expect(bloc).toContain('<span className="wchip red">{tt("nicht im Bestand")}</span>');
    expect(bloc).toMatch(/<span className="wchip red">\{tt\("fehlt"\)\}/);
  });

  it("les libelles ecran n'ont pas bouge — aucune abreviation introduite (Wortlaut : jamais un mot qui perdrait son sens)", () => {
    expect(app).toContain('tt("nicht im Bestand")');
    expect(app).toContain('tt("fehlt")');
    // Le libelle porte ses six traductions — aucune ligne perdue dans i18n.auto.js.
    const i18n = lire("src/i18n.auto.js");
    expect((i18n.match(/"nicht im Bestand":/g) || []).length).toBeGreaterThanOrEqual(5);
  });

  it("AUDIT — aucune colonne '.c' du depot (croisement statut+action) ne garde une largeur FIGEE (hors min-/max-width)", () => {
    // Rejoue l'audit qui a servi a trouver le seul coupable (k2-team) : liste
    // toute regle dont le selecteur se termine par la classe '.c', et refuse
    // qu'elle porte encore un "width:NNpx" qui ne soit pas un min-/max-width.
    const regles = styles.match(/[^{}\n,]*\.c(?:,[^{]*)?\{[^}]*\}/g) || [];
    expect(regles.length, "au moins les quatre regles connues (k2-team x2, .c generique, .absenz-tbl)").toBeGreaterThanOrEqual(4);
    const figees = regles.filter((r) => /(?<!min-)(?<!max-)width:\d+px/.test(r));
    expect(figees, "une nouvelle colonne '.c' a largeur figee referait courir le meme risque").toEqual([]);
  });
});
