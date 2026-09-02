// ============================================================
//  ROLLEN · LA BILANZ NE CONNAÎT QUE CINQ PROFILS, ET DONNE TOUT AUX NEUF
//  AUTRES.
//
//  CE QUI L'A FAIT NAÎTRE. `BILANZ_SECS` (src/lib/roles.js l.482) est une
//  vraie case de la matrice : elle découpe les neuf blocs de la Wochenbilanz
//  profil par profil. Elle nomme cinq profils, et elle les nomme
//  différemment — l'Einsatzleitung n'a pas le bloc « 04 », la
//  Lohnbuchhaltung n'en a que cinq (01, 02, 03, 05, 09). Quelqu'un a donc
//  décidé, bloc par bloc, ce que chacun a le droit de lire.
//
//  L'ÉCRAN, lui, lit ceci (src/legacy/App.jsx l.4708) :
//
//      const showSec=(id)=>(BILANZ_SECS[drole]||BILANZ_SECS.master).includes(id);
//
//  Le repli d'un profil ABSENT de la table n'est pas « rien », ni « le
//  socle commun » : c'est la liste du MASTER, les neuf blocs. Or `bilanz`
//  appartient à `STATS_BASE`, le socle de lecture commun à TOUS les profils
//  Dispo (Wortlaut §8/§21). Neuf profils voient donc l'écran Bilanz sans
//  figurer dans la table qui le découpe.
//
//  CE QUI EST MESURÉ ICI — les deux constantes de src/lib/roles.js et la
//  ligne réelle d'App.jsx, jamais une supposition sur l'écran. Les neuf
//  profils sans découpe, tels que la table les laisse aujourd'hui :
//  teamleiter, unterkunft, fahrgemeinschaft, kraftstoff, fuhrpark,
//  verwaltung, material, lnb, projektmanager.
//
//  LE SCÉNARIO. La Materialwirtschaft ouvre le Wochenplan → Bilanz.
//  `BILANZ_SECS.material` est `undefined` → repli `BILANZ_SECS.master` →
//  `showSec("04")` rend `true`. Elle lit le bloc 04, celui que la matrice
//  REFUSE explicitement à l'Einsatzleitung — le profil qui planifie. Même
//  chemin pour le Fuhrpark, le LN-Management, l'Unterkunft. Personne ne l'a
//  voulu : la table n'a simplement pas été relue quand `bilanz` est entré
//  dans le socle commun, puis quand les profils du 08.08 et le
//  Projektmanager sont arrivés.
//
//  RÈGLE MÉTIER — ce banc ne décide PAS quels blocs revenir à qui : c'est
//  la matrice de Wilfrid (A11, « les portes d'argent n'obéissent qu'aux
//  profils autorisés »). Il mesure une seule chose, qui n'est pas une
//  opinion : un profil qui voit l'écran doit être NOMMÉ dans la table qui
//  le découpe, et le repli d'un profil inconnu ne peut pas être le plus
//  large des droits.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { BILANZ_SECS, DISPO_ALLOW, STATS_BASE } from "../lib/roles.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** Ce que l'écran calcule vraiment, recopié de la l.4708 mesurée. */
const showSec = (drole, id) => (BILANZ_SECS[drole] || BILANZ_SECS.master).includes(id);

/** Les profils qui voient l'écran Bilanz (socle commun compris). */
const SIEHT_BILANZ = Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("bilanz"));

describe("ROLLEN · garde-fou du banc — l'écran calcule bien comme on le dit", () => {
  it("la ligne mesurée existe encore telle quelle dans App.jsx", () => {
    expect(APP).toContain("(BILANZ_SECS[drole]||BILANZ_SECS.master).includes(id)");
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
  it.fails("① tout profil qui voit l'écran est nommé dans la table qui le découpe", () => {
    const ohneZeile = SIEHT_BILANZ.filter((d) => !BILANZ_SECS[d]);
    expect(ohneZeile).toEqual([]);
  });

  it.fails("② le bloc 04, refusé à l'Einsatzleitung, ne s'offre pas au voisin", () => {
    // Le profil qui PLANIFIE ne l'a pas ; ceux qui ne planifient pas l'ont.
    expect(showSec("einsatzleiter", "04")).toBe(false); // tenu aujourd'hui
    expect(showSec("material", "04")).toBe(false);
    expect(showSec("lnb", "04")).toBe(false);
    expect(showSec("unterkunft", "04")).toBe(false);
  });

  it.fails("③ un profil inconnu ne reçoit pas les droits du Master", () => {
    const inconnu = "profil_qui_nexiste_pas";
    const alles = BILANZ_SECS.master;
    expect(alles.filter((id) => showSec(inconnu, id))).toEqual([]);
  });
});
