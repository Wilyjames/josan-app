// ============================================================
//  15.10.2026 · LOT D3 — UNE OPÉRATION SANS IDENTITÉ SE REJOUE.
//  `verwaltungRepository.urlaubSpeichern`, la seule porte VRAIMENT manuelle
//  du compte de congés, et la seule qui écrit une DIFFÉRENCE.
//
//  CE QUI EST MESURÉ, et c'est ma prise ③ qui le dit, chiffres en main
//  (`FAKTEN-K4/prise3-durcissements.d3.json`, tête `3bfbb78ce`) : sur les dix
//  FAIL des 14 gestes rejoués, HUIT sont ce seul fait, répété par quatre
//  portes — `DOUBLE CLICK` et `IDEMPOTENCE` tombent ENSEMBLE, et le motif est
//  à chaque fois le même :
//      « deux appels en vol n'égalent pas un appel :
//        state:verwaltung.urlaubKonto.m15.anspruch : 30 → 32 »
//
//  POURQUOI, ET CE N'EST PAS UNE GARDE QUI MANQUE. Le 03.09.2026 une décision
//  a été prise et elle est juste : le formulaire écrit SA DIFFÉRENCE, pas son
//  chiffre (`repository.js`, bloc « LE FORMULAIRE ÉCRIT DÉSORMAIS SA
//  DIFFÉRENCE »). Une fiche ouverte à 9 h, une approbation passée à 9 h 02,
//  un « Speichern » à 9 h 05 : sans la différence, le compteur affiché
//  repartait en arrière. La course n'est pas entre deux écritures — le
//  repository les sérialise — elle est entre la LECTURE de l'écran et son
//  écriture. Relire ne suffit pas, il faut écrire l'INTENTION.
//
//  Mais une écriture en DELTA est intrinsèquement non idempotente : rejouée,
//  elle ajoute une deuxième fois. On ne corrige donc pas l'arithmétique —
//  elle protège un fait vrai — on rend l'OPÉRATION IDENTIFIABLE. C'est
//  l'arbitrage de la coordinatrice, et c'est la règle 19 de la maison
//  (`notifications/repository.js:319` : une ré-émission identique rend
//  l'entrée d'origine) avec son idiome déjà posé ailleurs
//  (`unterkunftProblemGlockeId`, `clientRequestId` de `dokumentSpeichern`).
//
//  L'IDENTITÉ EST DÉRIVÉE DE CE QUE L'OPÉRATION EST : qui, quelle année, ce
//  que l'écran avait SOUS LES YEUX (`basis`) et ce qu'il a SAISI. Rien de
//  tiré au hasard, rien d'horodaté — deux envois du même formulaire portent
//  la même identité, et c'est le but.
//  ET SANS `basis`, PAS D'IDENTITÉ : l'appelant ancien, le banc, l'import
//  retombent sur « la saisie fait foi » — qui est déjà idempotent, écrire
//  deux fois le même chiffre absolu laissant le même monde. La garde se pose
//  donc EXACTEMENT là où vit la non-idempotence, et nulle part ailleurs.
//
//  LES TROIS TÉMOINS CONTRAIRES EXIGÉS (③ ④ ⑤), et deux de plus (② ⑥).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { verlaufListe } from "../../lib/verlauf.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";

const MA = "d3-19-ma";
const QUI = "VT2609 Verwaltung · Petra Sommer";

/** Le compte tel que le MAGASIN le porte — jamais la valeur rendue. */
async function konto() {
  const S = (await sGet(VERWALTUNG_KEY, null)) || {};
  return (S.urlaubKonto || {})[MA] || null;
}
async function spuren() {
  return (await verlaufListe("verwaltung")).filter((e) => e.aktion === "urlaubkonto_korrigiert");
}
/** L'ÉTAT DE DÉPART : posé SANS `basis` — la saisie fait foi, c'est le chemin
 *  des appelants anciens, et il reste inchangé par ce lot. */
async function poser(anspruch = 30) {
  await verwaltungRepository.urlaubSpeichern(MA,
    { anspruch, genommen: 0, uebertrag: 0, jahr: 2026 }, QUI);
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await poser(30);
});

describe("D3 · l'opération du compte de congés a une identité", () => {
  it("① l'état de départ est bien celui que je crois — mesuré, pas supposé", async () => {
    const k = await konto();
    expect(k && k.anspruch).toBe(30);
    expect((await spuren()).length, "une pose, une ligne").toBe(1);
  });

  it("② DEUX APPELS SÉQUENTIELS DU MÊME FORMULAIRE NE FONT QU'UN SEUL EFFET", async () => {
    const envoi = { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
      basis: { anspruch: 30, genommen: 0, uebertrag: 0 } };
    await verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI);
    expect((await konto()).anspruch, "le premier envoi applique la différence").toBe(32);
    await verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI);
    expect((await konto()).anspruch,
      "rejouée, une écriture en delta ajoutait une deuxième fois").toBe(32);
  });

  it("③ DEUX CLICS EN VOL N'ÉGALENT PAS DEUX OPÉRATIONS", async () => {
    const envoi = { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
      basis: { anspruch: 30, genommen: 0, uebertrag: 0 } };
    await Promise.all([
      verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI),
      verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI),
    ]);
    expect((await konto()).anspruch, "le magasin sérialise, l'identité dédouble").toBe(32);
  });

  it("④ UNE OPÉRATION NEUVE AVEC LA MÊME DIFFÉRENCE S'APPLIQUE — "
    + "une identité n'est pas un plafond", async () => {
    await verwaltungRepository.urlaubSpeichern(MA,
      { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
        basis: { anspruch: 30, genommen: 0, uebertrag: 0 } }, QUI);
    expect((await konto()).anspruch).toBe(32);
    // L'écran est RELU : sa base est maintenant 32, et il resaisit +2.
    await verwaltungRepository.urlaubSpeichern(MA,
      { anspruch: 34, genommen: 0, uebertrag: 0, jahr: 2026,
        basis: { anspruch: 32, genommen: 0, uebertrag: 0 } }, QUI);
    expect((await konto()).anspruch, "une autre opération, le même delta : elle passe").toBe(34);
  });

  it("⑤ UN ÉCRAN PÉRIMÉ APPLIQUE ENCORE SA DIFFÉRENCE — la décision du "
    + "03.09 est intacte", async () => {
    // Une approbation concurrente a bougé le compte APRÈS que l'écran l'a lu.
    await verwaltungRepository.urlaubSpeichern(MA,
      { anspruch: 31, genommen: 0, uebertrag: 0, jahr: 2026 }, "urlaubVerbuchen (concurrent)");
    expect((await konto()).anspruch).toBe(31);
    // L'écran, lui, avait lu 30 et saisit 32 : sa différence est +2.
    await verwaltungRepository.urlaubSpeichern(MA,
      { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
        basis: { anspruch: 30, genommen: 0, uebertrag: 0 } }, QUI);
    expect((await konto()).anspruch,
      "la différence s'applique à la valeur FRAÎCHE : 31 + (32 − 30)").toBe(33);
  });

  it("⑥ UNE OPÉRATION RECONNUE N'ÉCRIT NI CHIFFRE NI LIGNE — "
    + "un rejeu ne grossit pas le Verlauf", async () => {
    const envoi = { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
      basis: { anspruch: 30, genommen: 0, uebertrag: 0 } };
    await verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI);
    const apres = (await spuren()).length;
    await verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI);
    expect((await spuren()).length,
      "la règle 19 : une ré-émission identique rend l'entrée d'origine").toBe(apres);
  });

  it("⑦ SANS `basis`, RIEN NE CHANGE — le chemin des appelants anciens reste "
    + "celui du 03.09 : la saisie fait foi", async () => {
    await verwaltungRepository.urlaubSpeichern(MA,
      { anspruch: 40, genommen: 2, uebertrag: 1, jahr: 2026 }, QUI);
    expect((await konto()).anspruch).toBe(40);
    // Et deux fois le même chiffre absolu laissent le même monde : ce chemin
    // n'a jamais eu besoin d'identité.
    await verwaltungRepository.urlaubSpeichern(MA,
      { anspruch: 40, genommen: 2, uebertrag: 1, jahr: 2026 }, QUI);
    const k = await konto();
    expect([k.anspruch, k.genommen, k.uebertrag]).toEqual([40, 2, 1]);
  });

  it("⑧ une opération ANCIENNE rejouée en retard est encore reconnue — "
    + "A, B, puis A de nouveau", async () => {
    const A = { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
      basis: { anspruch: 30, genommen: 0, uebertrag: 0 } };
    const B = { anspruch: 35, genommen: 0, uebertrag: 0, jahr: 2026,
      basis: { anspruch: 32, genommen: 0, uebertrag: 0 } };
    await verwaltungRepository.urlaubSpeichern(MA, { ...A }, QUI);
    await verwaltungRepository.urlaubSpeichern(MA, { ...B }, QUI);
    expect((await konto()).anspruch).toBe(35);
    // La file hors-ligne relivre A. Une identité qui ne retient que la
    // DERNIÈRE opération laisserait passer celle-ci.
    await verwaltungRepository.urlaubSpeichern(MA, { ...A }, QUI);
    expect((await konto()).anspruch, "A est déjà faite, même après B").toBe(35);
  });
});
