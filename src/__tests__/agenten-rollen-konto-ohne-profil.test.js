// ============================================================
//  ROLLEN · LE COMPTE QU'ON RÉTROGRADE DEVIENT ADMINISTRATOR.
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R6 pose deux bords à la rubrique A5 :
//  « un compte sans profil » et « le dernier master de la maison » ; et à la
//  rubrique A3, le cycle de vie : « ce que perd un homme rétrogradé, à
//  l'instant où il l'est ». Les deux étalons fondateurs du territoire disent
//  la même chose dans l'autre sens : n°155, « un paramètre d'URL accordait le
//  rôle master sans session » ; n°156, « huit profils sur treize ouvraient
//  l'app chez le voisin ».
//
//  CE QUI EST MESURÉ ICI, à la source, et rien d'autre. `droleListe`
//  (src/lib/roles.js l.455-463) construit la liste des profils d'un compte,
//  filtre les rôles inconnus, puis :
//
//      return out.length ? out : ["master"];                    (l.462)
//
//  Le repli n'est pas neutre : c'est le rôle le PLUS puissant de la maison.
//  Et App.jsx s'en sert deux fois de suite, l.452 et l.454 :
//
//      let start=account.drole||droleList[0]||"master";
//      if(!droleList.includes(start))start=droleList[0]||"master";
//      setSession({role:"dispo",drole:start});
//
//  LE SCÉNARIO, entrées → sortie fausse. Proprietaire retire son profil à un
//  compte — il vide `profiles.drole`, ou il le met à un nom qui n'est plus
//  dans `DISPO_ALLOW` (un profil renommé, un profil supprimé, une faute de
//  frappe, `"gast"`, `"einsatzplaner"` — ce dernier est nommé dans la
//  migration Q23 du 02.09 : « aucun profil ne le porte en production »).
//  Le compte se reconnecte. `droleListe` filtre le rôle inconnu, la liste
//  est vide, elle rend `["master"]` ; App.jsx pose `session.drole="master"` ;
//  `DISPO_ALLOW.master` ouvre les 60 vues, `diagnose` compris — le seul
//  écran que le Wortlaut 161 réserve nommément à l'Administrator ;
//  `istAdmin("master")` rend vrai ; `startAnsicht("master")` ouvre le
//  Datencenter. Le compte à qui l'on venait de TOUT retirer reçoit TOUT.
//
//  Le sens de la panne est celui qui coûte : la même ligne, retournée
//  (`: []` au lieu de `: ["master"]`), donnerait un compte sans menu — un
//  ennui. Dans ce sens-là, elle donne l'Administrator à qui n'a plus rien.
//
//  CE QUE CE BANC NE TRANCHE PAS. Le repli EST documenté : `roles.test.js`
//  l.31 le mesure en toutes lettres sous le nom « repli sûr ["master"] ».
//  C'est donc une décision, pas un oubli — et une décision de DROITS (qui a
//  le droit, quand), donc de Proprietaire. Ce banc mesure ce que la décision
//  produit quand le compte est rétrogradé au lieu d'être neuf, et il pose la
//  question qu'elle laisse ouverte : le repli d'un compte SANS profil
//  doit-il être le profil le plus fort, ou aucun ?
//
//  RÈGLE MÉTIER : OUI.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { droleListe, DISPO_ALLOW, istAdmin, startAnsicht } from "../lib/roles.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const LIB = readFileSync(new URL("../lib/profil-laden.js", import.meta.url), "utf8");

describe("ROLLEN · garde-fou du banc — la porte est bien celle-là", () => {
  it("les deux lignes mesurées existent encore telles quelles dans App.jsx", () => {
    // 03.09.2026 — PROPRIETAIRE TRANCHE (renvoi (a) de la vague 3) : LES REPLIS
    // LITTERAUX « master » DE LA PORTE D'ENTREE SONT PARTIS. Ce banc epinglait
    // l'ETAT D'AVANT, pour que la question reste mesurable ; la question est
    // tranchee, et un banc n'a pas le droit d'interdire ce qui l'a ete. La
    // regle qu'il protege ne change pas d'un mot — un profil inconnu ne recoit
    // pas le trousseau de l'Administrator — seul le FOND DU FILET change :
    // KEIN_PROFIL (0 vue) au lieu de "master" (le trousseau le plus large,
    // `diagnose` comprise). Les lignes d'avant sont citees en negatif : elles
    // ne doivent pas revenir par megarde.
    // 13.10.2026 — LA RÈGLE A CHANGÉ D'ADRESSE, PAS D'UN MOT. La double
    // casquette (Dimitri, Nya, Arthur : Disposition UND Mitarbeiter) a fait
    // descendre le calcul de `start` dans lib/profil-laden.js
    // (`profilEinstieg`), lisible sans DOM ; App.jsx ne pose plus que son
    // résultat. Les deux lignes sont citées à leur nouvelle adresse, et les
    // lignes d'avant restent citées en négatif — dans les DEUX fichiers.
    expect(LIB).toContain("const start = liste.includes(kontoDrole) ? kontoDrole : (liste[0] || keinProfil);");
    expect(LIB).toContain('return { ziel: "dispo", drole: start };');
    expect(APP).toContain("const ein=profilEinstieg({droleList:droleListEigen,akte:eigeneFiche,gemerkt:rem,kontoDrole:account.drole,keinProfil:KEIN_PROFIL});");   // K3 (23.12.2026) : les profils du COMPTE (droleListe), sans le remplacement du jour
    expect(APP).toContain('setSession({role:"dispo",drole:ein.drole});');
    expect(APP).not.toContain('let start=account.drole||droleList[0]||"master";');
    expect(APP).not.toContain('if(!droleList.includes(start))start=droleList[0]||"master";');
    expect(LIB).not.toContain('|| "master"');
  });

  it("SAIN — un compte à un seul profil connu garde exactement ce profil", () => {
    expect(droleListe({ drole: "lohn" })).toEqual(["lohn"]);
    expect(droleListe({ droles: ["lohn", "verwaltung"] })).toEqual(["lohn", "verwaltung"]);
  });

  it("SAIN — le choix de profil, lui, est bien validé contre la liste (chooseDrole)", () => {
    expect(APP).toContain("const chooseDrole=(d)=>{if(!droleList.includes(d))return;");
  });

  it("SAIN — `master` reste le profil le plus fort : c'est bien lui qu'on distribue", () => {
    expect(DISPO_ALLOW.master).toContain("diagnose");
    expect(DISPO_ALLOW.chefin).not.toContain("diagnose"); // Wortlaut 161, l'exception nommée
    expect(istAdmin("master")).toBe(true);
  });
});

describe("ROLLEN · A3/A5 — le compte rétrogradé, à l'instant où il l'est", () => {
  // 02.09.2026 — décision de Proprietaire, les 245 : la question que ce banc
  // posait est tranchée. \`droleListe\` replie sur KEIN_PROFIL, jamais sur
  // master ; les trois preuves passent en \`it\` ordinaires.
  it("① un compte dont le profil a été VIDÉ n'hérite pas de l'Administrator", () => {
    expect(droleListe({ role: "disposition", email: "p-rolle@josan-test.invalid" }))
      .not.toContain("master");
  });

  it("② un compte dont le profil n'existe plus n'hérite pas de l'Administrator", () => {
    // « einsatzplaner » : nommé par la migration Q23 du 02.09 comme un rôle
    // que « aucun profil ne porte en production ».
    expect(droleListe({ drole: "einsatzplaner" })).not.toContain("master");
    expect(droleListe({ droles: ["gast", "praktikant"] })).not.toContain("master");
  });

  it("③ et l'app n'ouvre pas le Datencenter du Master à ce compte-là", () => {
    const liste = droleListe({ role: "disposition", drole: "einsatzplaner" });
    const start = liste.includes("einsatzplaner") ? "einsatzplaner" : liste[0] || "master";
    expect(istAdmin(start)).toBe(false);
    expect(DISPO_ALLOW[start] || []).not.toContain("diagnose");
    expect(startAnsicht(start)).not.toBe("datencenter");
  });
});
