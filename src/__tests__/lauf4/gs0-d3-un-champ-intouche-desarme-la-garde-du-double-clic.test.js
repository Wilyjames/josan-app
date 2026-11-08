// ============================================================
//  LAUF 4 · GS-0 · D3 ④ — UN CHAMP QUE PERSONNE N'A TOUCHÉ DÉSARME LA GARDE
//  DU DOUBLE CLIC, ET LE SECOND CLIC ACCORDE DEUX JOURS DE CONGÉ.
//
//  CE QUE LA PREUVE DIT. `verwaltungRepository.urlaubSpeichern` porte DEUX
//  cellules rouges au rejeu, et les deux disent le même chiffre :
//    DOUBLE CLICK  « deux appels en vol n'égalent pas un appel :
//                    state:verwaltung.urlaubKonto.m15.anspruch : 30 → 32 »
//    IDEMPOTENCE   « le geste rejoué change le monde : … 30 → 32 »
//  (BEWEIS-BANC-2026-11-27.jsonl:354). Deux jours de congé que personne n'a
//  accordés, par clic. La fiche du registre le dit elle-même dans son `zweifel` :
//  « les contrôles verts ne sont pas fondés sur une garde de répétition ».
//
//  LA GARDE EXISTE POURTANT, ET ELLE VISAIT EXACTEMENT CE DÉFAUT. Train 4, D1,
//  17.10.2026 (BUGS-947), `repository.js:2079-2087` : « LA SAISIE DEJA APPLIQUEE
//  NE S'APPLIQUE PAS DEUX FOIS … mesure du banc : deux clics en vol faisaient
//  anspruch 30 -> 32 ». Elle rend le compte tel quel quand le compte frais porte
//  déjà la saisie, CHAMP PAR CHAMP — et c'est ce « champ par champ » qui la rend
//  inatteignable.
//
//  LES DEUX FONCTIONS NE PARLENT PAS DE LA MÊME CHOSE, et c'est la cause :
//    · `feld(name, frisch)` lit la saisie comme une DIFFÉRENCE : avec `basis`,
//      elle écrit `frisch + (saisie − basis)`. Un champ auquel personne n'a
//      touché (`saisie === basis`) laisse donc passer la valeur fraîche — c'est
//      tout le sens du dessin de `basis` (03.09.2026), et il est juste.
//    · `zielErreicht(name, frisch)` lit la MÊME saisie comme un ABSOLU : elle
//      demande `saisie === frisch`.
//  Pour le geste du 27.11 (`genommen: 6`, `basis.genommen: 6`, compte frais à 0),
//  `feld` écrit 0 — correctement — et `zielErreicht` compare 6 à 0 : jamais
//  atteint. **UN SEUL champ intouché suffit donc à désarmer la garde pour les
//  TROIS**, et la différence des autres champs se ré-applique à chaque départ du
//  même formulaire : 28 → 30 → 32.
//
//  LE CORRECTIF, MINIMAL ET DANS LA LANGUE DU FICHIER : un champ auquel
//  personne n'a touché n'a AUCUNE cible à atteindre — il est « arrivé » par
//  construction. Trois lignes dans `zielErreicht`, rien ailleurs. Le dessin de
//  `basis` n'est pas effleuré : un champ qu'on a VRAIMENT changé continue d'être
//  jugé sur la valeur fraîche, donc deux onglets qui modifient deux champs
//  différents gardent chacun le sien (clause ④).
//  Ce que je NE fais pas : poser une clef `clientRequestId` ici. Elle rendrait
//  la porte sourde au second clic sans rien dire du désaccord entre les deux
//  lectures de la saisie, et la maison a déjà écrit SA réponse à ce cas-ci,
//  deux lignes plus haut : « Une repetition DELIBEREE du meme chiffre ne change
//  rien non plus : il y est deja. » Elle était fausse ; elle devient vraie.
//
//  CE CORRECTIF NE VERDIRA PAS LES DEUX CELLULES, ET IL FAUT LE DIRE. Le joueur
//  rejoue le geste avec le MÊME `basis` qu'au premier départ, ce qui est le bon
//  essai ; la garde corrigée répond « c'est fait » et le monde ne bouge plus —
//  donc les deux cellules devraient verdir au prochain rejeu. Si elles ne
//  verdissent pas, c'est que le joueur rafraîchit `basis` entre les deux
//  appels, et la cellule appartiendra alors à K2 ; la mesure tranchera, pas moi.
//
//  CE QU'IL JOUE (MEM, démo, le compte de m15 tel que la preuve le montre) :
//   ① le défaut : deux départs du même formulaire, anspruch 28 → 30 → 32 ;
//   ② pourquoi : le champ intouché garde la valeur fraîche (dessin de `basis`) ;
//   ③ la répétition n'écrit plus de seconde ligne au Verlauf ;
//   ④ NON-RÉGRESSION : un champ vraiment modifié s'applique encore sur le frais ;
//   ⑤ deux saisies DÉLIBÉRÉMENT différentes restent deux actes (28 → 30 → 32) ;
//   ⑥ deux appels EN VOL n'écrivent qu'une application.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const V = await import("../../modules/verwaltung/repository.js");
const { verwaltungRepository, VERWALTUNG_KEY } = V;
const { verlaufListe } = await import("../../lib/verlauf.js");

const MA = "m15";
/** Le compte de m15 tel que la preuve du 27.11 le donne : la porte a rendu
 *  `{anspruch: 30, genommen: 0, uebertrag: 1}` pour une saisie `genommen: 6`,
 *  donc le compte frais portait 28 / 0 / 1. */
const DEPART = { anspruch: 28, genommen: 0, uebertrag: 1, jahr: 2026 };
/** La saisie du geste, recopiée de `kontrollen.mjs` (`eingabe.konto`). */
const SAISIE = { anspruch: 30, genommen: 6, uebertrag: 1, jahr: 2026,
  basis: { anspruch: 28, genommen: 6, uebertrag: 1 } };

const compte = async () => ((await S.sGet(VERWALTUNG_KEY, {})).urlaubKonto || {})[MA] || {};
/** La ligne du Verlauf est posée en « sans attendre » (`spure`/`ohneWarten`) :
 *  on laisse la file se vider avant de la lire, comme les bancs du LAUF 4. */
const lignes = async () => {
  await new Promise((r) => setTimeout(r, 0));
  return ((await verlaufListe("verwaltung")) || [])
    .filter((l) => l && l.aktion === "urlaubkonto_korrigiert");
};

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  await S.sSet(VERWALTUNG_KEY, { urlaubKonto: { [MA]: { ...DEPART } } });
});

describe("LAUF 4 · GS-0 · D3 ④ un champ intouché désarme la garde du double clic", () => {
  it("① deux départs du MÊME formulaire n'accordent pas deux jours de plus", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { ...SAISIE }, "Petra Sommer");
    expect((await compte()).anspruch).toBe(30);        // la correction demandée
    await verwaltungRepository.urlaubSpeichern(MA, { ...SAISIE }, "Petra Sommer");
    expect((await compte()).anspruch).toBe(30);        // et PAS 32
  });

  it("② le champ intouché garde la valeur fraîche : c'est le dessin de `basis`, et il reste", async () => {
    const r = await verwaltungRepository.urlaubSpeichern(MA, { ...SAISIE }, "Petra Sommer");
    // saisie 6, basis 6 : la différence est nulle, donc le compte frais (0) passe
    expect(r.genommen).toBe(0);
    expect(r.anspruch).toBe(30);
  });

  it("③ la répétition n'écrit pas de seconde ligne au Verlauf", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { ...SAISIE }, "Petra Sommer");
    const une = (await lignes()).length;
    expect(une).toBeGreaterThanOrEqual(1);
    await verwaltungRepository.urlaubSpeichern(MA, { ...SAISIE }, "Petra Sommer");
    expect((await lignes()).length).toBe(une);
  });

  it("④ NON-RÉGRESSION : un champ vraiment modifié s'applique encore sur la valeur FRAÎCHE", async () => {
    // Le cas du 03.09 : la fiche a été ouverte sur genommen 6, une approbation
    // a porté le compte frais à 10 entre-temps, et la Verwaltung ne corrige que
    // l'Anspruch. Les deux écritures doivent survivre.
    await S.sSet(VERWALTUNG_KEY, { urlaubKonto: { [MA]: { anspruch: 28, genommen: 10, uebertrag: 1, jahr: 2026 } } });
    const r = await verwaltungRepository.urlaubSpeichern(MA,
      { anspruch: 30, genommen: 6, uebertrag: 1, jahr: 2026, basis: { anspruch: 28, genommen: 6, uebertrag: 1 } },
      "Petra Sommer");
    expect(r.anspruch).toBe(30);                       // la correction de la Verwaltung
    expect(r.genommen).toBe(10);                       // le congé approuvé entre-temps
  });

  it("⑤ deux saisies DÉLIBÉRÉMENT différentes restent deux actes", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, { ...SAISIE }, "Petra Sommer");
    expect((await compte()).anspruch).toBe(30);
    // la fiche rouverte lit 30, et la Verwaltung demande 32 : c'est un second acte
    await verwaltungRepository.urlaubSpeichern(MA,
      { anspruch: 32, genommen: 6, uebertrag: 1, jahr: 2026, basis: { anspruch: 30, genommen: 6, uebertrag: 1 } },
      "Petra Sommer");
    expect((await compte()).anspruch).toBe(32);
  });

  it("⑥ deux appels EN VOL n'écrivent qu'une application", async () => {
    const [a, b] = await Promise.allSettled([
      verwaltungRepository.urlaubSpeichern(MA, { ...SAISIE }, "Petra Sommer"),
      verwaltungRepository.urlaubSpeichern(MA, { ...SAISIE }, "Petra Sommer"),
    ]);
    expect([a.status, b.status]).toEqual(["fulfilled", "fulfilled"]);
    expect((await compte()).anspruch).toBe(30);
  });
});
