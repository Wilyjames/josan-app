// ============================================================
//  03.09.2026 — NACHSPIEL (rejeu) · « Un objectif ATTEINT redevient offen
//  quand on corrige son titre » (src/modules/koordination/repository.js:372).
//
//  POURQUOI CE BANC EXISTE, ET CE QU'IL AJOUTE. Le cas a ete ecarte le 02.09
//  en LISANT les ecrans : « aucun ecran ne peut re-enregistrer un Ziel
//  existant, ZieleTab.save() part toujours de LEER_ZIEL, qui n'a pas d'id ».
//  Le banc frere (agenten-nachspiel-ziel-bleibt-erreicht.test.js) a rejoue les
//  chemins de L'ECRAN et les a trouves sains. Celui-ci joue l'AUTRE porte que
//  la consigne de le propriétaire nomme au meme rang que les composants : le
//  REPOSITORY. On ne demande donc plus « un ecran le fait-il ? » mais « la
//  porte le permet-elle ? », et on le TENTE, sur le magasin en memoire.
//
//  CE QUI EST MESURE : ce que `state:koordination` porte VRAIMENT apres un
//  second `zielSpeichern` sur le meme id, et ce que `uebersicht` en fait.
//
//  LE VERDICT, ecrit ici pour qui relira : la porte PERMET la regression.
//  Ce n'est pas un scenario inexistant, c'est un scenario SANS APPELANT — la
//  nuance compte, parce qu'un appelant peut naitre demain (un ecran d'edition,
//  un import, un script de reprise) et que rien dans la porte ne l'arretera.
//  Le banc fixe donc l'etat REEL, sans le maquiller : si quelqu'un repare
//  `zielSpeichern` comme `todoSpeichern` l'a ete (reprise de l'existant), ce
//  fichier rougira EXACTEMENT sur les deux lignes marquees « ETAT ACTUEL »,
//  et c'est ce qu'on veut : la reparation doit se voir.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { koordinationRepository } from "../repository.js";

const KEY = "state:koordination";
const zieleAus = () => ((MEM[KEY] || {}).ziele) || [];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // le banc de la maison : tout reste en memoire
});

const neuesZiel = () => koordinationRepository.zielSpeichern({
  periode: "woche", datum: "2026-09-01", titel: "Umsatz 120k",
  beschreibung: "Ziel des Monats", rolle: "teamleiter",
});

describe("NACHSPIEL koordination · la porte du REPOSITORY, tentee pour de vrai", () => {
  it("un Ziel naissant porte bien son role et son statut de depart", async () => {
    await neuesZiel();
    const [z] = zieleAus();
    expect(z, "le Ziel a bien ete ecrit").toBeTruthy();
    expect(z.status).toBe("offen");
    expect(z.rolle).toBe("teamleiter");
  });

  it("le statut ATTEINT resiste aux gestes que le produit offre — zielStatus, et un AUTRE Ziel", async () => {
    await neuesZiel();
    const id = zieleAus()[0].id;
    await koordinationRepository.zielStatus({ id, status: "erreicht" });
    expect(zieleAus().find((x) => x.id === id).status).toBe("erreicht");

    // Creer un second Ziel ne touche pas le premier.
    await koordinationRepository.zielSpeichern({
      periode: "woche", datum: "2026-09-02", titel: "Zweites Ziel", rolle: "gf",
    });
    const erste = zieleAus().find((x) => x.id === id);
    expect(erste.status, "l'atteint reste atteint").toBe("erreicht");
    expect(erste.rolle).toBe("teamleiter");
  });

  // 03.09.2026 — LE BANC SE RETOURNE. La porte est reparee (repository.js,
  // `zielSpeichern` reprend desormais l'existant comme `todoSpeichern`) : ce
  // qui etait ecrit « ETAT ACTUEL » est devenu l'ETAT ATTENDU, en sens
  // inverse. Un titre corrige ne rend plus un objectif ATTEINT a « offen »,
  // et ne perd plus son role.
  it("REPARE — la porte, appelee avec l'id, GARDE le Ziel atteint et son role", async () => {
    await neuesZiel();
    const id = zieleAus()[0].id;
    await koordinationRepository.zielStatus({ id, status: "erreicht" });

    // Le geste denonce, joue tel quel : « on corrige le titre ». C'est ce
    // qu'un ecran d'edition enverrait, et ce qu'un import enverrait.
    await koordinationRepository.zielSpeichern({
      id, periode: "woche", datum: "2026-09-01", titel: "Umsatz 125k",
      beschreibung: "Ziel des Monats",
    });
    const z = zieleAus().find((x) => x.id === id);
    expect(z.titel, "le titre a bien ete corrige").toBe("Umsatz 125k");
    // ETAT ATTENDU, mesure et non suppose : ce que l'appelant ne NOMME pas
    // est conserve. Le jugement (« atteint ») n'appartient pas au formulaire
    // de titre.
    expect(z.status, "l'atteint survit a la correction du titre").toBe("erreicht");
    expect(z.rolle, "le role survit a la correction du titre").toBe("teamleiter");
    // … et ce qu'on efface EXPLICITEMENT s'efface bien.
    await koordinationRepository.zielSpeichern({
      id, periode: "woche", datum: "2026-09-01", titel: "Umsatz 125k", rolle: null,
    });
    expect(zieleAus().find((x) => x.id === id).rolle,
      "un null explicite efface, lui").toBe(null);
  });

  it("… et personne ne l'appelle ainsi aujourd'hui : c'est un scenario SANS APPELANT, pas un scenario impossible", async () => {
    // La difference se mesure : la porte accepte un id, donc elle est
    // atteignable. Ce qui manque, c'est un appelant — pas une garde.
    await neuesZiel();
    const id = zieleAus()[0].id;
    const r = await koordinationRepository.zielSpeichern({
      id, periode: "woche", datum: "2026-09-01", titel: "Umsatz 130k",
    });
    expect(r, "la porte ne refuse pas l'id : elle le reconnait et ecrit dessus").toBeTruthy();
    expect(zieleAus().filter((x) => x.id === id).length,
      "un seul Ziel — c'est bien une MISE A JOUR, pas une creation").toBe(1);
  });
});
