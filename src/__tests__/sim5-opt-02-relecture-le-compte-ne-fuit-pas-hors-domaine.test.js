// ============================================================
//  SIM5 · TRAIN 5 · RELECTURE D'OPT-02 (c288afcba) — LE COMPTE DE L'ARCHIVE
//  NE FUIT PAS HORS DES DOMAINES MONTRÉS.
//
//  LE DÉFAUT, trouvé en relisant : `state:eventlog_archiv_stand` compte
//  l'archive ENTIÈRE, tous domaines confondus. Or VerlaufView s'ouvre aussi
//  BORNÉ à des domaines (`nurDomaenen`) : la Verwaltung, qui n'a PAS le
//  journal global (`!allow.includes("verlauf")`, legacy/App.jsx), y relit ses
//  propres écritures (verwaltung, antraege, dateien). Avant OPT-02 la tuile
//  « im Archiv » comptait `nur(arch)` — filtré à la source, comme le dit le
//  commentaire de l'effet (« ni le compteur, ni le CSV, ni la recherche ne
//  peuvent laisser fuir un domaine qu'on ne montre pas »). Depuis OPT-02 elle
//  montrait le compteur GLOBAL : un nombre faux (7 266 annoncés, une poignée
//  au clic) et la taille d'un journal que ce rôle n'a pas le droit de lire.
//
//  LA RÈGLE TENUE : dans une vue bornée, le compteur global ne dit pas le
//  compte de CE QU'ON MONTRE — il se tait (`null`, « inconnu », jamais 0),
//  sauf quand il vaut 0 : une archive vide l'est aussi pour chaque domaine.
//  Le drapeau « + » de la ligne 284 n'en change pas : il lisait déjà le même
//  compteur, et un compte global non nul y penche du côté prudent.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const CR = String.fromCharCode(13), LF = String.fromCharCode(10);
const VUE = readFileSync(new URL("../modules/verlauf/components/VerlaufView.jsx", import.meta.url),
  "utf8").split(CR + LF).join(LF);

/** Le bloc de l'effet de chargement, découpé et non cité par numéro. */
const EFFET = (() => {
  const i = VUE.indexOf("await Promise.all(");
  if (i < 0) return "";
  const debut = VUE.lastIndexOf("useEffect(() => {", i);
  const fin = VUE.indexOf("}, [", i);
  return VUE.slice(debut, VUE.indexOf("]);", fin) + 3);
})();

describe("⑤ le compteur GLOBAL ne se montre pas dans une vue bornée à des domaines", () => {
  it("l'effet ne remet pas le compteur nu à l'écran quand `nurDomaenen` borne la vue", () => {
    expect(EFFET, "l'effet lit le compteur").toMatch(/archivStandNur\(/);
    expect(EFFET, "le compteur global n'est pas posé tel quel")
      .not.toMatch(/setArchivStand\(stand\)/);
    expect(EFFET, "vue bornée : le compteur se tait, sauf s'il dit « vide »")
      .toContain("setArchivStand(nurKey && stand !== 0 ? null : stand)");
  });

  it("la règle, jouée sur les comptes qui comptent — avec l'expression TIRÉE DE L'ÉCRAN", () => {
    // Pas une copie de la règle (qui passerait quoi que fasse l'écran) : on
    // découpe l'argument réellement passé à setArchivStand dans l'effet, et
    // c'est LUI qu'on joue. Sur c288afcba (`setArchivStand(stand)`), la vue
    // bornée rend 7266 et la clause rougit.
    const m = /setArchivStand\(([^;]*)\);/.exec(EFFET);
    expect(m, "l'effet pose le compte de l'archive").not.toBeNull();
    const pose = new Function("nurKey", "stand", "return (" + m[1] + ");");
    expect(pose("", 7266), "vue globale : le compteur dit le compte").toBe(7266);
    expect(pose("", null), "vue globale, inconnu : inconnu").toBeNull();
    expect(pose("verwaltung,antraege,dateien", 7266),
      "vue bornée : le total de TOUS les domaines ne se montre pas").toBeNull();
    expect(pose("verwaltung,antraege,dateien", null), "vue bornée, inconnu : inconnu").toBeNull();
    expect(pose("verwaltung,antraege,dateien", 0),
      "vue bornée, archive VIDE : 0 est vrai pour chaque domaine").toBe(0);
  });

  it("et la vue bornée existe bien — c'est la Verwaltung, sans le journal global", () => {
    const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toMatch(/!allow\.includes\("verlauf"\)&&EIGENE_VERLAUF_DOMAENEN\[drole\]&&/);
    expect(APP).toContain("<VerlaufView toast={props.toast} nurDomaenen={EIGENE_VERLAUF_DOMAENEN[drole]}/>");
  });
});
