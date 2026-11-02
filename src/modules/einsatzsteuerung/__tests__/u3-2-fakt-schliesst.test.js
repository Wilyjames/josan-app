// ============================================================
//  E3 · U3.2 — UN FALL SE FERME QUAND LE FAIT CHANGE, JAMAIS SUR UN CLIC.
//
//  Contrat, verbatim :
//
//      « a Fall closes when the FACT changes, never on a click. the
//        Unterkunft case closes when a Belegung covers those people on those
//        dates. same doctrine as the bell: "disparait quand le probleme est
//        RESOLU — pas quand elle a ete lue". »
//
//  LA DOCTRINE EXISTE DÉJÀ dans `lib/aktionen.js`, et sa ligne la plus
//  importante est celle-ci :
//
//      if (!clean(m.typ) || !clean(m.refId)) return true;  // sans référence,
//                                                          // on ne juge pas
//
//  Un item qu'on ne sait pas juger SURVIT. C'est G2 vu depuis les cas :
//  l'inconnu n'obtient jamais le bénéfice. Et l'enjeu est plus lourd que
//  pour une cloche — fermer un cas à tort, c'est dire à un service
//  « c'est réglé » alors que quelqu'un dort dans sa voiture.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  le cas se ferme quand la Belegung APPARAÎT — pas sur un clic.
//   F2  TOUS ou personne : 3 logés sur 4 ne ferme rien. La 4ᵉ personne est
//       toujours dehors, et le service doit continuer à le voir.
//   F3  réversible : la Belegung annulée ROUVRE le cas. Ce n'est pas un
//       cliquet, c'est une fonction des faits.
//   F4  `uebernommen` survit tant que le fait tient — quelqu'un s'en occupe,
//       l'app n'a pas à défaire son engagement.
//   F5  `uebernommen` + fait disparu → `geloest`.
//   F6  `hinfaellig` ≠ `geloest` : la Schicht annulée, personne n'a rien
//       résolu. Les confondre dirait à un service « vous avez réglé ça ».
//   F7  `UNKLAR` ne touche à RIEN — ni pour fermer, ni pour rouvrir.
//   F8  la famille `abwesenheit` n'est JAMAIS fermée automatiquement : elle
//       n'a pas de vérificateur, et c'est un trou NOMMÉ, pas un oubli.
//   F9  toute bascule porte son MOTIF — un statut qui change sans motif est
//       une décision que personne ne pourra relire.
//   F10 aucun clic n'entre : la signature ne prend que des faits.
//   F11 une liste de Schichten manquante ne rend pas tout caduc d'un coup.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  FALL_ART, FALL_STATUS, FAKT, fallAnlegen, fallFakt, faelleAbgleichen,
  gegenstandslos, jugeableArten, FALL_GRUND, fallGrundText,
} from "../logic.js";

const DATUM = "2026-08-19";

/** Belegung réelle : `{ maId, name, von, bis }`, bornes incluses, `bis`
 *  facultatif (période ouverte) — forme lue dans `unterkunft/logic.js`. */
const heim = (...maIds) => [{
  id: "uk-1", name: "Pension Sonnenhof",
  belegungen: maIds.map((id) => ({ maId: id, von: "2026-08-17", bis: "2026-08-22" })),
}];

const CAS = fallAnlegen({
  art: FALL_ART.UNTERKUNFT,
  baustelle: "T4-BAU-STORNO",
  datum: DATUM,
  betroffene: ["ma-anna", "ma-bernd", "ma-carla", "ma-dirk"],
  zielBereich: "unterkunft",
  ref: { schichtKey: "b0:2" },
});

describe("U3.2 — le fait ferme le cas, pas le clic", () => {
  it("F1 · le cas se ferme quand la Belegung apparaît", () => {
    // avant : personne n'est loge
    expect(fallFakt(CAS, { unterkuenfte: heim() })).toBe(FAKT.BESTEHT);
    // apres : les quatre le sont
    const ktx = { unterkuenfte: heim("ma-anna", "ma-bernd", "ma-carla", "ma-dirk") };
    expect(fallFakt(CAS, ktx)).toBe(FAKT.WEG);

    const { faelle, aenderungen } = faelleAbgleichen([CAS], ktx);
    expect(faelle[0].status).toBe(FALL_STATUS.GELOEST);
    expect(aenderungen).toHaveLength(1);
    expect(aenderungen[0].nach).toBe(FALL_STATUS.GELOEST);
  });

  it("F2 · TOUS ou personne : trois logés sur quatre ne ferme rien", () => {
    // C'est LA raison pour laquelle `betroffene` est une liste. Un cas qui se
    // fermerait a 3/4 laisserait la quatrieme personne dehors, et le service
    // ne le saurait jamais.
    const ktx = { unterkuenfte: heim("ma-anna", "ma-bernd", "ma-carla") };
    expect(fallFakt(CAS, ktx)).toBe(FAKT.BESTEHT);
    const { faelle } = faelleAbgleichen([CAS], ktx);
    expect(faelle[0].status, "le probleme reste entier pour la 4e").toBe(FALL_STATUS.OFFEN);
  });

  it("F3 · réversible : la Belegung annulée rouvre le cas", () => {
    // « se ferme quand le fait change » vaut dans LES DEUX SENS. Ce n'est pas
    // un cliquet : le statut est recalcule depuis les faits.
    const plein = { unterkuenfte: heim("ma-anna", "ma-bernd", "ma-carla", "ma-dirk") };
    const ferme = faelleAbgleichen([CAS], plein).faelle;
    expect(ferme[0].status).toBe(FALL_STATUS.GELOEST);

    const annule = { unterkuenfte: heim("ma-anna") };   // la reservation saute
    const { faelle, aenderungen } = faelleAbgleichen(ferme, annule);
    expect(faelle[0].status, "le probleme est REVENU").toBe(FALL_STATUS.OFFEN);
    expect(aenderungen[0].grund).toBeTruthy();
  });

  it("F4 · `uebernommen` survit tant que le fait tient", () => {
    // Quelqu'un s'en occupe. L'app n'a pas a defaire son engagement en
    // remettant le cas dans la pile commune.
    const repris = [{ ...CAS, status: FALL_STATUS.UEBERNOMMEN }];
    const { faelle, aenderungen } = faelleAbgleichen(repris, { unterkuenfte: heim() });
    expect(faelle[0].status).toBe(FALL_STATUS.UEBERNOMMEN);
    expect(aenderungen, "rien n'a bouge, donc rien a raconter").toHaveLength(0);
  });

  it("F5 · `uebernommen` + fait disparu → `geloest`", () => {
    const repris = [{ ...CAS, status: FALL_STATUS.UEBERNOMMEN }];
    const ktx = { unterkuenfte: heim("ma-anna", "ma-bernd", "ma-carla", "ma-dirk") };
    const { faelle } = faelleAbgleichen(repris, ktx);
    expect(faelle[0].status).toBe(FALL_STATUS.GELOEST);
  });

  it("F6 · `hinfaellig` n'est pas `geloest` — personne n'a rien résolu", () => {
    // La Schicht a saute. Le probleme n'est pas regle : il a cesse de
    // s'appliquer. Les confondre dirait a un service « vous avez regle ca ».
    const ktx = { unterkuenfte: heim(), aktiveSchichten: new Set(["b0:5"]) };
    expect(gegenstandslos(CAS, ktx)).toBe(true);
    const { faelle, aenderungen } = faelleAbgleichen([CAS], ktx);
    expect(faelle[0].status).toBe(FALL_STATUS.HINFAELLIG);
    expect(faelle[0].status).not.toBe(FALL_STATUS.GELOEST);
    expect(aenderungen[0].grund).toBe(FALL_GRUND.GEGENSTANDSLOS);
  });

  it("F7 · `UNKLAR` ne touche à rien — ni pour fermer, ni pour rouvrir", () => {
    // « sans reference, on ne juge pas ». Le contexte n'a pas les logements :
    // on ne sait pas, donc on ne bouge pas.
    for (const statut of Object.values(FALL_STATUS)) {
      const avant = [{ ...CAS, status: statut }];
      const { faelle, aenderungen } = faelleAbgleichen(avant, {});   // aucun fait
      expect(fallFakt(CAS, {})).toBe(FAKT.UNKLAR);
      expect(faelle[0].status, `${statut} doit survivre a l'ignorance`).toBe(statut);
      expect(aenderungen).toHaveLength(0);
    }
  });

  it("F8 · la famille `abwesenheit` n'est jamais fermée automatiquement", () => {
    // Trou NOMME, pas oubli : ces cas ont un producteur vivant qui traite de
    // vraies personnes (I4), et leur fait depend d'un etat que ce module ne
    // lit pas. Un verificateur devine les fermerait a tort.
    expect(jugeableArten()).toEqual([FALL_ART.UNTERKUNFT]);
    expect(jugeableArten()).not.toContain(FALL_ART.ABWESENHEIT);

    const abs = fallAnlegen({ art: FALL_ART.ABWESENHEIT, baustelle: "T8", datum: DATUM,
      betroffene: ["ma-anna"] });
    expect(fallFakt(abs, { unterkuenfte: heim("ma-anna") })).toBe(FAKT.UNKLAR);
    const { faelle, aenderungen } = faelleAbgleichen([abs],
      { unterkuenfte: heim("ma-anna") });
    expect(faelle[0].status, "reste OUVERT").toBe(FALL_STATUS.OFFEN);
    expect(aenderungen).toHaveLength(0);
  });

  it("F9 · toute bascule porte son motif", () => {
    const ktx = { unterkuenfte: heim("ma-anna", "ma-bernd", "ma-carla", "ma-dirk") };
    const { aenderungen } = faelleAbgleichen([CAS], ktx);
    for (const a of aenderungen) {
      expect(a.grund, "un statut qui change sans motif ne se relit pas").toBeTruthy();
      expect(Object.values(FALL_GRUND), "le motif est un CODE, pas une phrase")
        .toContain(a.grund);
      expect(fallGrundText(a.grund), "…et le code sait se rendre").toBeTruthy();
      expect(a.von).toBeTruthy();
      expect(a.nach).toBeTruthy();
      expect(a.schluessel).toBeTruthy();
    }
  });

  it("F10 · aucun clic n'entre : mêmes faits, même statut, toujours", () => {
    // Premiere version de ce banc : `expect(faelleAbgleichen.length).toBe(2)`.
    // Elle est tombee — `Function.length` rend 0 des que les parametres ont
    // des valeurs par defaut. Mais elle etait surtout MAL CHOISIE : compter
    // des parametres ne prouve rien sur ce qui ferme un cas.
    //
    // Ce qui le prouve : les MEMES FAITS donnent TOUJOURS le meme statut,
    // quoi qu'ait fait qui que ce soit — et le calcul ne modifie rien.
    const ktx = { unterkuenfte: heim("ma-anna", "ma-bernd", "ma-carla", "ma-dirk") };
    const entree = [{ ...CAS }];
    const gele = JSON.stringify(entree);

    const a = faelleAbgleichen(entree, ktx);
    const b = faelleAbgleichen(entree, ktx);
    expect(a.faelle[0].status, "deterministe").toBe(b.faelle[0].status);
    expect(JSON.stringify(entree), "l'entree n'est pas mutee").toBe(gele);

    // …et rejouer sur SA PROPRE sortie ne rebascule pas (point fixe) : un
    // ecran qui rafraichit dix fois ne raconte pas dix changements.
    const c = faelleAbgleichen(a.faelle, ktx);
    expect(c.aenderungen, "deja a jour, donc rien a raconter").toHaveLength(0);

    // Ici se trouvait un grep « le mot klick n'apparait pas dans la source ».
    // Il tombait — sur MA PROPRE chaine « nicht angeklickt, gelost », le texte
    // qui ENONCE la doctrine. Un grep sur du code confond ce qui est dit avec
    // ce qui est fait. Les trois verifications ci-dessus (deterministe, sans
    // mutation, point fixe) prouvent la meme chose sans se tromper de cible.
  });

  it("F11 · une liste de Schichten manquante ne rend pas tout caduc", () => {
    // Le piege symetrique de F6 : si `aktiveSchichten` est absent, il ne faut
    // SURTOUT pas conclure que plus aucune Schicht n'existe — tous les cas
    // basculeraient `hinfaellig` d'un coup, en silence.
    expect(gegenstandslos(CAS, {})).toBe(false);
    expect(gegenstandslos(CAS, { aktiveSchichten: null })).toBe(false);
    const { faelle } = faelleAbgleichen([CAS], { unterkuenfte: heim() });
    expect(faelle[0].status).toBe(FALL_STATUS.OFFEN);
    // …et un cas SANS reference de Schicht n'est jamais caduc non plus
    const sansRef = fallAnlegen({ art: FALL_ART.UNTERKUNFT, baustelle: "T9",
      datum: DATUM, betroffene: ["ma-anna"] });
    expect(gegenstandslos(sansRef, { aktiveSchichten: new Set() })).toBe(false);
  });
});
