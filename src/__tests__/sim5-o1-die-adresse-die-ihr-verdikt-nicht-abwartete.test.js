// ===========================================================================
//  SIM5 O1 · LA SAISIE GROUPEE D ADRESSES ANNONCAIT « ENREGISTRE » SANS
//  AVOIR DEMANDE.  23.10.2026
//
//  LE DEFAUT, MOT POUR MOT. Le formulaire groupe (App.jsx:11321, la fenetre
//  « Startadressen · Baustellen-Adressen ») appelait `setStammdaten`, qui ne
//  rend RIEN : la file n°119 est un `Promise<boolean>` LU AILLEURS, et l ecran
//  partait sans attendre. Il fermait le dialogue et affichait
//  « 4 Startadressen · 2 Baustellen-Adressen » en vert, puis la porte
//  repondait 42501 et la saisie n existait pas. Celui qui l avait tapee avait
//  deja ferme sa fenetre, avec un message vert comme preuve.
//
//  DEUX DEFAUTS DANS LE MEME GESTE, et le second est pire :
//   ① le succes ne s annonce pas apres le verdict, il s annonce a la place ;
//   ② la liste ecrite etait construite sur l INSTANTANE de l ecran
//      (`data.stammdaten.mitarbeiter`), donc le geste reposait la liste telle
//      qu elle etait avant — le salarie ajoute par quelqu un d autre pendant
//      la saisie disparaissait, sans bruit et sans trace.
//
//  LE REMEDE EST LA PORTE DE LA MAISON, PAS UNE SECONDE : `mutiereStammdaten`
//  (App.jsx:2453) rend une promesse et rejoue la mutation sur une lecture
//  FRAICHE. On lui donne donc une mutation PURE, par ID
//  (`src/modules/schale/startadressen.js`), on ATTEND, et on ne ferme et
//  n annonce qu apres. Sur un refus, le dialogue RESTE OUVERT avec le motif :
//  la saisie est encore dans le formulaire, rien n est perdu, et le geste se
//  rejoue quand le droit est regle.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import auto from "../i18n.auto.js";
import { startadressenMutation, startadressenAnzahl } from "../modules/schale/startadressen.js";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const REFUS = "Stammdaten nicht gespeichert — der Server hat die Änderung abgelehnt.";

/** Le corps du gestionnaire `onSpeichern` de CETTE fenetre-la, borne par la
 *  fin du montage. Jamais une fenetre de taille fixe, et jamais un motif
 *  present deux fois : on part du montage nomme. */
function gesteDerAdressen() {
  const m = APP.indexOf("{adrOffen&&!nurLesen&&<AdressenErfassen");
  if (m < 0) return "";
  const d = APP.indexOf("onSpeichern={", m);
  if (d < 0) return "";
  const f = APP.indexOf("/>}", d);
  return f < 0 ? "" : APP.slice(d, f);
}

describe("l adresse attend son verdict", () => {
  it("⓿ PREUVE DE LECTURE — la fenetre et SON gestionnaire sont bien lus", () => {
    expect(APP.indexOf("{adrOffen&&!nurLesen&&<AdressenErfassen"),
      "le montage de la fenetre groupee").toBeGreaterThan(-1);
    expect((APP.match(/\{adrOffen&&!nurLesen&&<AdressenErfassen/g) || []).length,
      "et il n y en a qu UN — sinon ce banc lirait peut-etre l autre").toBe(1);
    const g = gesteDerAdressen();
    expect(g, "le gestionnaire a bien ete borne").toBeTruthy();
    expect(g, "et c est bien celui des deux comptes") // train 5 (remede O1 940dfed1a, S1-bureau 3c689166f) : la moitie chantiers se dit desormais « unterwegs »
      .toContain('tt("Baustellen-Adressen unterwegs")');
    expect(g.length, "borne, pas tout le fichier").toBeLessThan(3000);
  });

  it("① LE SUCCES ATTEND LE VERDICT — l attente passe AVANT la fermeture", () => {
    const g = gesteDerAdressen();
    const iAttente = g.indexOf("await ");
    const iFerme = g.indexOf("setAdrOffen(false)");
    const iVert = g.indexOf('"ok"');
    expect(iAttente, "le gestionnaire attend quelque chose").toBeGreaterThan(-1);
    expect(iFerme, "il ferme le dialogue").toBeGreaterThan(-1);
    expect(iVert, "il annonce un succes").toBeGreaterThan(-1);
    expect(iAttente, "et il attend AVANT de fermer").toBeLessThan(iFerme);
    expect(iAttente, "et AVANT d annoncer le succes").toBeLessThan(iVert);
  });

  it("② LE REFUS NE FERME RIEN — il sort avant la fermeture", () => {
    const g = gesteDerAdressen();
    const iPrise = g.indexOf("catch(");
    expect(iPrise, "le refus est pris").toBeGreaterThan(-1);
    const prise = g.slice(iPrise, g.indexOf("}", g.indexOf("return;", iPrise)) + 1);
    expect(prise, "et la prise sort du gestionnaire").toContain("return;");
    expect(prise, "sans fermer le dialogue").not.toContain("setAdrOffen(false)");
    expect(prise, "et sans annoncer un succes").not.toContain('"ok"');
    expect(g.indexOf("return;", iPrise), "la sortie est AVANT la fermeture")
      .toBeLessThan(g.indexOf("setAdrOffen(false)"));
  });

  it("③ LE MOTIF EST DIT, TRADUIT, ET UNE SEULE FOIS", () => {
    const g = gesteDerAdressen();
    expect(g, "le motif vient de la doctrine de la maison, pas d une phrase a moi")
      .toContain("schreibFehlerText(e)");
    expect(g, "et il n est pas redit si la porte l a deja dit")
      .toContain("bereitsGemeldet");
    //  La phrase que la file jette sur un refus est deja rendue en cinq
    //  langues : ce rendu ne pose aucun mot neuf.
    const manque = LANGUES.filter((l) => !auto[l] || !auto[l][REFUS]);
    expect(manque, "langues manquantes pour la phrase du refus").toEqual([]);
    for (const l of LANGUES) expect(auto[l][REFUS], "non traduite en " + l).not.toBe(REFUS);
  });

  it("④ LA PORTE QUI REND UNE PROMESSE ARRIVE JUSQU A L ECRAN", () => {
    const sig = (APP.split("\n")[6955] || "");
    expect(sig, "la signature de PlanEdit a bien ete lue").toContain("function PlanEdit({");
    expect(sig, "et elle recoit la porte qui rend une promesse")
      .toContain("mutiereStammdaten,");
    expect(gesteDerAdressen(), "que le geste appelle").toContain("mutiereStammdaten");
    //  ET ELLE ARRIVE PAR LE SAC QUI MARCHAIT DEJA : `mutiereStammdaten` voyage
    //  dans le meme objet de props que `setStammdaten`, que ce gestionnaire-la
    //  employait avant ce rendu. Ce n est donc pas une route nouvelle a croire,
    //  c est celle dont ce geste se servait.
    const sac = (APP.split("\n")[3064] || "");
    expect(sac, "le sac de props a bien ete lu").toContain("setStammdaten,");
    expect(sac, "et il porte les deux").toContain("mutiereStammdaten,");
  });

  it("⑤ CLIQUET — l instantane n est plus la source, et la file muette n y revient pas", () => {
    const g = gesteDerAdressen();
    expect(g, "plus de liste construite sur l instantane de l ecran")
      .not.toContain("data.stammdaten.mitarbeiter||[]).map");
    expect((g.match(/setStammdaten\(/g) || []).length,
      "et plus un seul appel a la file qui ne rend rien").toBe(0);
    //  Le cliquet sait lire : la forme fautive EXISTE ailleurs dans le fichier
    //  (d autres ecrans l emploient legitimement), donc son absence ICI est un
    //  fait mesure, pas un motif introuvable.
    expect((APP.match(/setStammdaten\(/g) || []).length,
      "la forme existe bien dans le fichier").toBeGreaterThan(0);
  });

  it("⑥ LA MUTATION EST PURE ET S APPLIQUE A LA VERITE FRAICHE", () => {
    //  Joue la VRAIE fonction que l ecran passe a la porte.
    const ecran = { mitarbeiter: [{ id: "a", name: "Ana" }, { id: "b", name: "Bo" }] };
    const saisie = { a: " Hauptstr. 1 ", b: "" };

    //  Entre la saisie et le verdict, la verite a bouge : Bo est parti, Cem
    //  est arrive, et Ana a change de nom. C est l etat que la porte relira.
    const frais = { mitarbeiter: [{ id: "a", name: "Ana Neu" }, { id: "c", name: "Cem" }], regel: "x" };

    const sortie = startadressenMutation(saisie)(frais);
    expect(sortie.mitarbeiter.map((m) => m.id), "la liste reste celle du serveur")
      .toEqual(["a", "c"]);
    expect(sortie.mitarbeiter[0].start, "l adresse est posee par ID").toBe("Hauptstr. 1");
    expect(sortie.mitarbeiter[0].name, "et le nom frais n est pas ecrase").toBe("Ana Neu");
    expect(sortie.regel, "le reste de la verite est conserve").toBe("x");
    expect(sortie.mitarbeiter.some((m) => m.id === "b"),
      "le parti ne revient pas d entre les morts").toBe(false);
    expect(sortie.mitarbeiter.find((m) => m.id === "c").start,
      "et l arrive n herite d aucune adresse").toBeUndefined();

    //  L instantane de l ecran n a servi a rien, et c est le but.
    expect(ecran.mitarbeiter[0].start, "l instantane n est pas touche").toBeUndefined();

    //  PURE : deux applications donnent le meme resultat, et l entree n est
    //  jamais modifiee.
    const encore = startadressenMutation(saisie)(frais);
    expect(encore).toEqual(sortie);
    expect(frais.mitarbeiter[0].start, "l entree est intacte").toBeUndefined();

    //  UN CHAMP VIDE NE TOUCHE A RIEN : effacer n est pas le geste de ce
    //  formulaire, et une case laissee vide ne doit pas vider une adresse.
    const avec = { mitarbeiter: [{ id: "a", start: "Alt 9" }] };
    expect(startadressenMutation({ a: "   " })(avec).mitarbeiter[0].start,
      "une case vide laisse l adresse en place").toBe("Alt 9");
  });

  it("⑦ LE COMPTE ANNONCE EST CELUI DES CHAMPS REELLEMENT REMPLIS", () => {
    expect(startadressenAnzahl({ a: "X", b: "  ", c: "" }), "les blancs ne comptent pas").toBe(1);
    expect(startadressenAnzahl(null), "et rien ne compte pour rien").toBe(0);
    expect(gesteDerAdressen(), "l ecran lit ce compte-la").toContain("startadressenAnzahl(");
  });

  it("⑧ LE GESTE DES CHANTIERS GARDE SA VOIX, et il vise l identite", () => {
    const g = gesteDerAdressen();
    expect(g, "les adresses de chantier sont toujours ecrites").toContain("mut(w=>");
    expect(g, "et les jours gelés sont toujours ecartes").toContain("tagGesperrt(d0)");
    expect(APP, "par la porte qui vise la semaine, pas sa place")
      .toContain("const mut=(fn)=>{if(nurLesen)return;updateWeek(weekTag,fn);};");
  });
});
