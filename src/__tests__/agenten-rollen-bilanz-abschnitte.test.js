// ============================================================
//  ROLLEN · LA BILANZ NE CONNAISSAIT QUE CINQ PROFILS, ET DONNAIT TOUT AUX
//  NEUF AUTRES. — RÉPARÉ LE 03.09.2026.
//
//  CE QUI L'A FAIT NAÎTRE (mesure du 02.09). `BILANZ_SECS` (src/lib/roles.js)
//  est une vraie case de la matrice : elle découpe les neuf blocs de la
//  Wochenbilanz profil par profil. Elle nommait cinq profils, et elle les
//  nommait différemment — l'Einsatzleitung n'a pas le bloc « 04 », la
//  Lohnbuchhaltung n'en a que cinq (01, 02, 03, 05, 09). Quelqu'un avait donc
//  décidé, bloc par bloc, ce que chacun a le droit de lire.
//
//  L'ÉCRAN, lui, lisait ceci (src/legacy/App.jsx, `Bilanz`) :
//
//      const showSec=(id)=>(BILANZ_SECS[drole]||BILANZ_SECS.master).includes(id);
//
//  Le repli d'un profil ABSENT de la table n'était ni « rien », ni « le socle
//  commun » : c'était la liste du MASTER, les neuf blocs. Or `bilanz`
//  appartient à `STATS_BASE`, le socle de lecture commun à TOUS les profils
//  Dispo (Wortlaut §8/§21). Neuf profils voyaient donc l'écran Bilanz sans
//  figurer dans la table qui le découpe : teamleiter, unterkunft,
//  fahrgemeinschaft, kraftstoff, fuhrpark, verwaltung, material, lnb,
//  projektmanager. La Materialwirtschaft ouvrait le Wochenplan → Bilanz,
//  `BILANZ_SECS.material` valait `undefined`, `showSec("04")` rendait `true` :
//  elle lisait le bloc « 04 · AUTO · KRAFTSTOFF » — le seul qui porte des
//  euros (km × l/100 × €/l) — celui que la matrice REFUSE explicitement au
//  profil qui planifie. Même chemin pour le Fuhrpark, le LN-Management,
//  l'Unterkunft.
//
//  CE QUI A ÉTÉ FAIT LE 03.09, et rien de plus :
//   ① les neuf profils oubliés sont NOMMÉS dans la table, au `BILANZ_SOCKEL`
//     — le plus petit découpage DÉJÀ écrit par la matrice (celui de la
//     Lohnbuchhaltung : 01, 02, 03, 05, 09). Pas un euro, pas les listes de
//     manque (06/07/08). Aucun droit nouveau n'est inventé.
//   ② le repli d'un nom inconnu n'est plus le Master : `bilanzAbschnitte`
//     rend [] — même doctrine que Q06/Q41 du 02.09 (un profil que la matrice
//     ignore ne retombe jamais sur le plus puissant).
//
//  CE QUI RESTE À LE PROPRIÉTAIRE, et que ce banc n'invente pas : ÉLARGIR un profil
//  bloc par bloc (le Material lit-il « 06 · Material im Einsatz » ? le
//  LN-Management lit-il « 07 · ohne LN » et « 08 · ohne RE » ? le Kraftstoff
//  lit-il les euros du « 04 » dans la Bilanz, alors qu'il a déjà sa vue
//  `fuel` ?). A11 : « les portes d'argent n'obéissent qu'aux profils
//  autorisés » — un profil non tranché n'est pas un profil autorisé.
//  Aucun profil ne perd sa VUE métier : material garde `material` et
//  `matverfolgung`, lnb garde `ln`, kraftstoff garde `fuel`.
//
//  CE QUI EST MESURÉ ICI — les constantes de src/lib/roles.js et la ligne
//  réelle d'App.jsx, jamais une supposition sur l'écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { BILANZ_SECS, BILANZ_SOCKEL, bilanzAbschnitte, DISPO_ALLOW, STATS_BASE } from "../lib/roles.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** Ce que l'écran calcule vraiment — la fonction même que `Bilanz` appelle. */
const showSec = (drole, id) => bilanzAbschnitte(drole).includes(id);

/** Les profils qui voient l'écran Bilanz (socle commun compris). */
const SIEHT_BILANZ = Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("bilanz"));

describe("ROLLEN · garde-fou du banc — l'écran calcule bien comme on le dit", () => {
  it("la ligne mesurée est celle d'aujourd'hui : App.jsx demande le découpage à roles.js", () => {
    expect(APP).toContain("const showSec=(id)=>bilanzAbschnitte(drole).includes(id);");
  });

  it("le repli mesuré le 02.09 (`||BILANZ_SECS.master`) a disparu d'App.jsx", () => {
    expect(APP).not.toContain("BILANZ_SECS[drole]||BILANZ_SECS.master");
    // La table elle-même n'est plus lue par l'écran : ce qu'il en reste ne
    // vit que dans le commentaire qui raconte l'état disparu.
    const codeZeilen = APP.split("\n")
      .filter((z) => z.includes("BILANZ_SECS") && !z.trim().startsWith("//"));
    expect(codeZeilen).toEqual([]);
  });

  it("SAIN — `bilanz` est bien dans le socle commun : tout le monde voit l'écran", () => {
    expect(STATS_BASE).toContain("bilanz");
    expect(SIEHT_BILANZ).toEqual(Object.keys(DISPO_ALLOW));
  });

  it("SAIN — la table découpe VRAIMENT, elle n'est pas décorative", () => {
    expect(BILANZ_SECS.einsatzleiter).not.toContain("04");
    expect(BILANZ_SECS.lohn).toEqual(["01", "02", "03", "05", "09"]);
  });
});

describe("ROLLEN · la Bilanz, bloc par bloc", () => {
  it("① RÉPARÉ — tout profil qui voit l'écran est nommé dans la table qui le découpe", () => {
    const ohneZeile = SIEHT_BILANZ.filter((d) => !BILANZ_SECS[d]);
    expect(ohneZeile).toEqual([]);
  });

  it("② RÉPARÉ — le bloc 04, refusé à l'Einsatzleitung, ne s'offre pas au voisin", () => {
    // Le profil qui PLANIFIE ne l'a pas ; ceux qui ne planifient pas ne l'ont plus.
    expect(showSec("einsatzleiter", "04")).toBe(false); // tenu depuis toujours
    expect(showSec("material", "04")).toBe(false);
    expect(showSec("lnb", "04")).toBe(false);
    expect(showSec("unterkunft", "04")).toBe(false);
  });

  it("③ RÉPARÉ — un profil inconnu ne reçoit pas les droits du Master", () => {
    const inconnu = "profil_qui_nexiste_pas";
    const alles = BILANZ_SECS.master;
    expect(alles.filter((id) => showSec(inconnu, id))).toEqual([]);
    // R06 : un héritage d'Object n'est pas un profil — et ne lit rien non plus.
    expect(bilanzAbschnitte("toString")).toEqual([]);
    expect(bilanzAbschnitte("unterkunft ")).toEqual([]); // l'espace collée d'un tableau
  });

  it("③ bis — le socle donné aux neuf oubliés ne porte AUCUNE porte d'argent", () => {
    // Le 04 est le seul bloc de la Bilanz qui affiche des euros (FuelSec).
    expect(BILANZ_SOCKEL).not.toContain("04");
    // Personne n'a reçu, au passage, un bloc que la matrice refuse déjà au
    // profil qui planifie.
    // 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q17, Q18, Q19) : chacun lit le bloc de son
    // propre metier. Le 04 (les euros) va au carburant et au parc, dont c est la
    // matiere ; le materiel lit le 06, le LN les 07 et 08 ; le Teamleiter monte a
    // huit blocs sans le 04. Les profils non tranches restent au socle.
    for (const d of ["unterkunft", "fahrgemeinschaft", "verwaltung", "projektmanager"])
      expect(BILANZ_SECS[d], d).toEqual(BILANZ_SOCKEL);
    expect(BILANZ_SECS.kraftstoff).toEqual([...BILANZ_SOCKEL, "04"].sort());
    expect(BILANZ_SECS.fuhrpark).toEqual([...BILANZ_SOCKEL, "04"].sort());
    expect(BILANZ_SECS.material).toEqual([...BILANZ_SOCKEL, "06"].sort());
    expect(BILANZ_SECS.lnb).toEqual([...BILANZ_SOCKEL, "07", "08"].sort());
    expect(BILANZ_SECS.teamleiter).toEqual(["01", "02", "03", "05", "06", "07", "08", "09"]);
    // et personne d autre que les trois profils de tete ne voit l argent, hors metier
    for (const d of ["teamleiter", "unterkunft", "fahrgemeinschaft", "verwaltung", "material", "lnb", "projektmanager"])
      expect(BILANZ_SECS[d], d + " ne lit pas les euros").not.toContain("04");
  });
});
