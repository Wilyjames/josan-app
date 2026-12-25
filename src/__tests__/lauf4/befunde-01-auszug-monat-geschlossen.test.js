// ============================================================
//  LAUF 4 · LOT M4 · CONSTAT ① — L'AUSZUG ET LE MOIS CLOS.
//
//  CE QU'UN AUTRE LOT A LU DANS LE CODE. `unterkunftRepository.freigeben`
//  (src/modules/unterkunft/repository.js:529) n'appelle pas
//  `monatSperrePruefen` (défini l.56), alors que ses voisines l'appellent :
//  l.488 (`zahlungErfassen`), l.513 (`zahlungLoeschen`), l.587
//  (`belegungWiederOeffnen`), et dix autres portes du même fichier. Le
//  registre du Gate Sweep (src/diagnose/gate-sweep.json) donne pourtant
//  CLOSED MONTH « gruen » à cette porte, avec pour preuve la ligne 56 — soit
//  la DÉFINITION de la fonction, pas son APPEL dans la porte.
//
//  POURQUOI C'EST DE L'ARGENT. Le `bis` d'une Belegung décide quelles NUITS
//  comptent. Raccourcir un séjour dans un mois CLOS retire des nuits d'un
//  mois dont la paie et la répartition des loyers ont déjà été lues : le
//  loyer du logement se redistribue sur moins de têtes, l'Abrechnung du mois
//  arrêté n'est plus celle qu'on a payée. C'est exactement le motif que le
//  fichier lui-même écrit en tête (l.40-43 : « Une Zahlung de loyer d'un mois
//  CLOS ne se retire plus en silence ») et que sa voisine
//  `belegungWiederOeffnen` applique l.587 avec le même argument, dans l'autre
//  sens (« la fin qu'on efface appartient à un mois qui peut être payé »).
//
//  MÉTHODE (clause 546 : le code d'aujourd'hui fait foi). La porte est JOUÉE
//  sur le magasin en mémoire (MEM/DEMO), pas lue : on ferme un mois, on
//  pousse l'Auszug dedans, et on regarde ce que le magasin contient APRÈS.
//  La porte voisine qui refuse est jouée dans le même banc, pour que le
//  verdict ne tienne pas à un montage de banc : si le verrou fonctionnait,
//  les deux refuseraient.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

// Les cloches sont interceptées : on veut les LIRE, pas les livrer.
const GESENDET = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");

const REPO_SRC = readFileSync(new URL("../../modules/unterkunft/repository.js", import.meta.url), "utf8");
const SWEEP = JSON.parse(readFileSync(new URL("../../diagnose/gate-sweep.json", import.meta.url), "utf8"));

/** Novembre 2026 est le mois du LAUF 4 ; il est CLOS dans ce banc. */
const MONAT_ZU = "2026-11";
const VON = "2026-11-02";
const AUSZUG = "2026-11-20";

/** Ferme un mois SANS passer par `schliessen` : ce banc n'éprouve pas la
 *  clôture (elle a son propre banc), il éprouve ce que la clôture INTERDIT. */
async function monatSchliessen(monat) {
  await S.sSet(ABSCHLUSS_KEY, { [monat]: { monat, status: "geschlossen",
    von: "Proprietaire", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

/** Une maison et un homme logé depuis le 02.11, séjour encore OUVERT. */
async function hausMitOffenerBelegung() {
  const haus = await unterkunftRepository.anlegen({
    name: "M4 Haus Nord", adresse: "Bahnhofstr. 4", plaetze: 4, kostenMonat: 1200,
    betten: ["B1", "B2", "B3", "B4"],
  }, "Proprietaire");
  await unterkunftRepository.belegen(haus.id, {
    maId: "M01", name: "Hasan Yildiz", von: VON, bett: "B1",
  }, "Proprietaire");
  const liste = await unterkunftRepository.liste();
  const u = liste.find((x) => x.id === haus.id);
  return { haus: u, belegung: u.belegungen[0] };
}

const belegungLesen = async (hausId, belegungId) => {
  const liste = await unterkunftRepository.liste();
  const u = liste.find((x) => x.id === hausId);
  return (u.belegungen || []).find((b) => b.id === belegungId);
};

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LA LIGNE D'AUJOURD'HUI (clause 546 : le code fait foi)
// ------------------------------------------------------------
describe("① La ligne citée, relue dans le code d'aujourd'hui", () => {
  it("`freigeben` est bien à la ligne 584 (16.10 : déplacée par la fusion des seize), et `monatSperrePruefen` à la ligne 56", () => {
    const lignes = REPO_SRC.split("\n");
    //  16.10, a la fonte (regle de L04 et L11, interdit de L13) : l ancre cite
    //  la PROPRIETE, jamais le numero de ligne - un commit etranger deplacait
    //  l adresse sans toucher le geste, et chaque fonte payait a la main.
    expect(lignes.findIndex((zPropre) => zPropre.includes("async freigeben(id, belegungId, bis, akteur)")),
      "le geste a disparu du fichier : " + "async freigeben(id, belegungId, bis, akteur)").toBeGreaterThanOrEqual(0);
    expect(lignes.findIndex((zPropre) => zPropre.includes("async function monatSperrePruefen(monat, was)")),
      "le geste a disparu du fichier : " + "async function monatSperrePruefen(monat, was)").toBeGreaterThanOrEqual(0);
  });

  // 18.10.2026 · train 4 — LE CONSTAT EST MORT PAR RÉPARATION, sur l'ordre de
  // Proprietaire (« répare les 5 verrous du mois troués maintenant, avec témoins
  // et mesure »). Le corps de `freigeben` appelle désormais le garde pour le
  // mois de la NOUVELLE fin ET celui de l'ancienne ; ce banc bascule de
  // constat du trou en témoin du verrou, clause par clause.
  it("le CORPS de `freigeben` appelle `monatSperrePruefen` — le constat est mort par réparation", () => {
    const debut = REPO_SRC.indexOf("async freigeben(id, belegungId, bis, akteur)");
    // La porte suivante du même objet : `belegungWiederOeffnen`.
    const fin = REPO_SRC.indexOf("async belegungWiederOeffnen(", debut);
    expect(debut).toBeGreaterThan(0);
    expect(fin).toBeGreaterThan(debut);
    const corps = REPO_SRC.slice(debut, fin);
    expect(corps).toMatch(/await monatSperrePruefen\(m, "Auszug"\)/);
    // Et la porte voisine l'appelle toujours, dans l'autre sens.
    //
    //  23.10.2026 · O6 — CE TÉMOIN FIGEAIT UNE EXPRESSION, IL FIGE MAINTENANT
    //  L'ACTE. Il exigeait `monatSperrePruefen(String(b.bis).slice(0, 7),
    //  "Auszug zurücknehmen")` au caractère près. La porte de retour a été
    //  RENFORCÉE ce jour-là (ÉTENDUES, §0 bis du 23.10 à 02 h 37, coordinateur
    //  cloud par délégation) : effacer la fin d'un séjour ne rend pas UNE nuit,
    //  il en rend TOUTES jusqu'à aujourd'hui, et elle demande donc désormais
    //  CHAQUE mois concerné. L'expression a changé ; LA GARANTIE DU TÉMOIN,
    //  elle, est plus forte qu'avant. Je n'ai pas écrit de code pour satisfaire
    //  une expression régulière : j'ai réécrit le témoin pour qu'il juge l'acte
    //  — le verrou demandé, sous le bon nom, sur le mois de la fin effacée —
    //  et il juge en plus l'étendue, que l'ancien ne voyait pas.
    const voisine = REPO_SRC.slice(fin);
    expect(voisine, "la porte de retour ne demande plus le verrou")
      .toMatch(/await monatSperrePruefen\(m, "Auszug zurücknehmen"\)/);
    expect(voisine, "et le mois vient toujours de la fin qu'on efface")
      .toMatch(/wiederOeffnenMonate\(\{ bis: b\.bis \}\)/);
  });
});

// ------------------------------------------------------------
//  ② LA PORTE JOUÉE — L'AUSZUG TOMBE DANS UN MOIS CLOS
// ------------------------------------------------------------
describe("② L'Auszug daté d'un mois CLOS, poussé par la porte", () => {
  it("freigeben REFUSE l'Auszug d'un mois clos, et le magasin ne bouge pas", async () => {
    // TRAIN 5 · porte ⑪ (décision déléguée) : `belegen` refuse désormais un séjour posé
    // DANS un mois clos. Le séjour se pose donc AVANT la clôture — ce banc éprouve
    // l'Auszug d'un mois clos, pas la pose ; la garantie du témoin est inchangée.
    const { haus, belegung } = await hausMitOffenerBelegung();
    await monatSchliessen(MONAT_ZU);
    expect(belegung.bis).toBe("");

    // La porte est poussée. Le verrou du mois existe désormais : elle lève.
    await expect(unterkunftRepository.freigeben(haus.id, belegung.id, AUSZUG, "Proprietaire"))
      .rejects.toThrow(new RegExp(MONAT_ZU));

    // ET LE MAGASIN N'A PAS CHANGÉ : le séjour reste ouvert.
    const apres = await belegungLesen(haus.id, belegung.id);
    expect(apres.bis).toBe("");
    expect(await abschlussRepository.istGeschlossen(MONAT_ZU)).toBe(true);
  });

  it("aucune ligne « freigegeben » au Verlauf : le refus n'écrit pas l'acte", async () => {
    // TRAIN 5 · porte ⑪ (décision déléguée) : `belegen` refuse désormais un séjour posé
    // DANS un mois clos. Le séjour se pose donc AVANT la clôture — ce banc éprouve
    // l'Auszug d'un mois clos, pas la pose ; la garantie du témoin est inchangée.
    const { haus, belegung } = await hausMitOffenerBelegung();
    await monatSchliessen(MONAT_ZU);
    await unterkunftRepository.freigeben(haus.id, belegung.id, AUSZUG, "Proprietaire").catch(() => {});
    const spur = (await verlaufListe()).filter((e) => e.aktion === "freigegeben");
    expect(spur).toHaveLength(0);
  });

  it("et l'homme ne reçoit AUCUN avis « Aufenthalt beendet » pour un mois clos", async () => {
    // TRAIN 5 · porte ⑪ (décision déléguée) : `belegen` refuse désormais un séjour posé
    // DANS un mois clos. Le séjour se pose donc AVANT la clôture — ce banc éprouve
    // l'Auszug d'un mois clos, pas la pose ; la garantie du témoin est inchangée.
    const { haus, belegung } = await hausMitOffenerBelegung();
    await monatSchliessen(MONAT_ZU);
    await unterkunftRepository.freigeben(haus.id, belegung.id, AUSZUG, "Proprietaire").catch(() => {});
    expect(GESENDET.some((n) => n.typ === "unterkunft_beendet")).toBe(false);
  });

  it("TÉMOIN CONTRAIRE : sa voisine `belegungWiederOeffnen` REFUSE le même mois", async () => {
    // Le mois est d'abord OUVERT : on borne le séjour normalement.
    const { haus, belegung } = await hausMitOffenerBelegung();
    await unterkunftRepository.freigeben(haus.id, belegung.id, AUSZUG, "Proprietaire");
    // Puis on ferme le mois et on tente de reprendre le même `bis`.
    await monatSchliessen(MONAT_ZU);
    await expect(unterkunftRepository.belegungWiederOeffnen(
      haus.id, belegung.id, "Irrtum", "Proprietaire",
    )).rejects.toThrow(new RegExp(MONAT_ZU));
    // Le refus a tenu : le `bis` est toujours là.
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe(AUSZUG);
  });

  it("L'AUTRE CHEMIN DE L'ÉCRAN : le champ `bis` (`belegungAendern`) refuse aussi le mois clos", async () => {
    // UnterkunftHaeuser.jsx pose `bis` à la main par `periodeSetzen`
    // (→ `belegungAendern`), avec N'IMPORTE QUELLE date. Depuis la réparation,
    // la porte garde les mois des bornes CHANGÉES : la date d'un mois arrêté
    // est refusée, celle d'un mois ouvert passe.
    // TRAIN 5 · porte ⑪ (décision déléguée) : `belegen` refuse désormais un séjour posé
    // DANS un mois clos. Le séjour se pose donc AVANT la clôture — ce banc éprouve
    // l'Auszug d'un mois clos, pas la pose ; la garantie du témoin est inchangée.
    const { haus, belegung } = await hausMitOffenerBelegung();
    await monatSchliessen(MONAT_ZU);
    await expect(unterkunftRepository.belegungAendern(haus.id, belegung.id, { bis: AUSZUG }, "Proprietaire"))
      .rejects.toThrow(new RegExp(MONAT_ZU));
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe("");
    // L'écran, lui, ne lit toujours pas `istGeschlossen` : c'est la PORTE qui
    // garde, pas le composant — et c'est la règle de la maison.
    const ECRAN = readFileSync(
      new URL("../../modules/unterkunft/components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");
    expect(ECRAN).not.toMatch(/istGeschlossen/);
  });

  it("TÉMOIN CONTRAIRE : le garde qui EXISTE dans `freigeben` refuse bien (fin avant début)", async () => {
    const { haus, belegung } = await hausMitOffenerBelegung();
    await expect(unterkunftRepository.freigeben(
      haus.id, belegung.id, "2026-10-01", "Proprietaire",
    )).rejects.toThrow(/Ende liegt vor dem Beginn/);
    // La porte sait donc refuser : ce n'est pas le banc qui avale les refus.
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe("");
  });
});

// ------------------------------------------------------------
//  ③ LE REGISTRE — CE QU'IL AFFICHE POUR CETTE PORTE
// ------------------------------------------------------------
describe("③ Le Gate Sweep affiche CLOSED MONTH vert sur une preuve qui n'est pas un appel", () => {
  const tor = () => SWEEP.tore.find((t) => t.porte === "unterkunftRepository.freigeben");

  it("la porte est au registre, et son CLOSED MONTH est « gruen »", () => {
    const t = tor();
    expect(t).toBeTruthy();
    expect(t.datei).toBe("src/modules/unterkunft/repository.js");
    expect(t.kontrollen["CLOSED MONTH"].stand).toBe("gruen");
  });

  it("la preuve du vert pointe désormais l'APPEL, dans le corps de la porte", () => {
    // 18.10.2026 · train 4 — le constat est mort par réparation : le vert de
    // freigeben se prouve sur `await monatSperrePruefen(m, "Auszug")` DANS son
    // corps, comme chez sa voisine. Le mécanisme du faux vert (repli sur la
    // définition quand l'appel manque) reste documenté par la clause suivante.
    const t = tor();
    const preuve = t.kontrollen["CLOSED MONTH"];
    //  16.10, a la fonte (regle de L04 et L11, interdit de L13 sur CE banc) :
    //  les positions se DERIVENT du contenu de la source, le temoin ne porte
    //  plus d adresse en dur.
    const q = REPO_SRC.split("\n");
    const porteZeile = q.findIndex((z) => z.includes("async freigeben(id, belegungId, bis, akteur)")) + 1;
    expect(porteZeile, "la porte freigeben a disparu de la source").toBeGreaterThan(0);
    expect(t.zeile).toBe(porteZeile);
    const appelZeile = q.findIndex((z, i) => i + 1 > porteZeile && z.includes('await monatSperrePruefen(m, "Auszug")')) + 1;
    expect(appelZeile, "l appel du garde a disparu du corps de freigeben").toBeGreaterThan(porteZeile);
    expect(preuve.zeile).toBe(appelZeile);
    expect(preuve.beleg).toContain("await monatSperrePruefen");
    expect(preuve.zeile).toBeGreaterThan(t.zeile);
  });

  it("TÉMOIN CONTRAIRE : la voisine qui appelle vraiment le garde a sa preuve DANS son corps", () => {
    const voisine = SWEEP.tore.find((t) => t.porte === "unterkunftRepository.belegungWiederOeffnen");
    expect(voisine).toBeTruthy();
    const p = voisine.kontrollen["CLOSED MONTH"];
    expect(p.stand).toBe("gruen");
    // Elle, le registre la juge sur l'APPEL, à l'intérieur de son corps
    // (porte l.580, preuve l.587) : le balayage SAIT distinguer les deux
    // cas. Quand l'appel manque, il se rabat sur la définition et peint vert
    // quand même — c'est le mécanisme du faux vert, pas un accident de
    // lecture.
    //  Meme regle : les deux positions se derivent du contenu.
    const q2 = REPO_SRC.split("\n");
    const voisineZeile = q2.findIndex((z) => z.includes("async belegungWiederOeffnen(")) + 1;
    expect(voisineZeile, "la voisine a disparu de la source").toBeGreaterThan(0);
    expect(voisine.zeile).toBe(voisineZeile);
    const appelZeile = q2.findIndex((z, i) => i + 1 > voisineZeile && z.includes("await monatSperrePruefen")) + 1;
    expect(appelZeile, "l appel du garde a disparu du corps de la voisine").toBeGreaterThan(voisineZeile);
    expect(p.zeile).toBe(appelZeile);
    expect(p.zeile).toBeGreaterThan(voisine.zeile);
    expect(p.beleg).toContain("await monatSperrePruefen");
  });

  // ------------------------------------------------------------
  //  23.10.2026 · train 6 — LE DERNIER TÉMOIN DU FAUX VERT EST MORT PAR
  //  RÉPARATION, et la clause s'inverse au lieu de s'affaiblir.
  //
  //  CE QUI A CHANGÉ, LU DANS LA SOURCE ET NON DÉDUIT. Le train 5 (porte ⑶,
  //  3d57a5021) a posé dans le corps de `mitarbeiterEntfernt` l'appel qui
  //  manquait — `await monatSperrePruefen(m, "Auszug")`, le geste de
  //  `freigeben` — et son propre commentaire le dit : « c'est L'APPEL qui
  //  manquait ». Le balayage juge donc cette porte sur SON appel, plus sur la
  //  définition du garde. Vérifié à la main avant d'écrire cette clause : la
  //  ligne que le registre désigne porte bien l'appel, ce n'est pas un vert
  //  peint à côté.
  //
  //  AUCUN CONSTAT TENU OUVERT N'EST TOUCHÉ, et c'est vérifié et non supposé
  //  (règle du 18.10 : lire BEFUNDE-M4.jsonl avant de corriger un rouge du
  //  Prüfstand). Le constat ① de BEFUNDE-M4 nomme `freigeben`, pas
  //  `mitarbeiterEntfernt`, et `freigeben` est réparé depuis le 18.10 :
  //  `mitarbeiterEntfernt` n'était pas un constat, seulement le dernier
  //  exemple VIVANT que cette clause utilisait comme témoin.
  //
  //  LA CLAUSE NE BAISSE PAS D'UN CRAN, elle monte. Elle exigeait UNE porte
  //  nommée sur la définition ; elle en exige ZÉRO, donc toute porte qui y
  //  retomberait la fait rougir — y compris une porte neuve. Et elle exige en
  //  plus que la porte réparée soit jugée sur l'appel DANS son corps. Les
  //  deux positions se DÉRIVENT du contenu de la source (règle de la fonte du
  //  16.10) : plus aucun numéro de ligne en dur, donc plus de fausse
  //  accusation le jour où le fichier bouge.
  //
  //  CE QU'ELLE NE PROUVE PLUS, dit en clair plutôt que tu : que le repli du
  //  balayage sur la définition existe encore. Il n'a plus de porte vivante
  //  dans ce fichier pour le montrer. La réparation côté BALAYAGE (refuser de
  //  peindre vert sans appel) n'est donc ni prouvée faite ni prouvée due par
  //  ce banc — elle reste à la charge du Gate Sweep, et personne ne doit lire
  //  le vert d'ici comme sa quittance.
  // ------------------------------------------------------------
  it("L'EMPREINTE : AUCUNE porte sur quarante-trois ne reste verte sur la DÉFINITION", () => {
    const uk = SWEEP.tore.filter((t) => t.datei === "src/modules/unterkunft/repository.js");
    // 12.10 : quarante-trois depuis que « unterkunft.problemMelden » est entrée
    // au registre (constat K5).
    // R33 · 27.10.2026 : quarante-quatre — « unterkunftVertragRepository.stornieren » (décision c de la
    // coordination) ; son CLOSED MONTH est « ohne M2 », pas vert, donc rien à juger ici.
    // Train 24 · 07.11.2026 : quarante-cinq — « unterkunftZahlungRepository.planAbgleichen » (lot
    // unterkunft-f2, F2 : le plan de paiement aligné sur le contrat) ; jugée par la suite de ce banc.
    // Train 41 · 14.11.2026 (DIAG) : quarante-six — « unterkunftEntscheidungRepository.beides », entrée au
    // registre par la régénération ordonnée du 41 (752 → 762 portes, dix entrées, aucune sortie). Porte NON
    // écrivante (repository.js:2060) : son CLOSED MONTH est « ohne L », donc rien à juger ici non plus.
    // Train 43 · 25.12.2026 (A6) : quarante-sept — « unterkunftRepository.stilleMelden » (un séjour posé sans avis est dit
    // à la personne) ; son CLOSED MONTH est « ohne M2 », donc rien à juger ici.
    expect(uk).toHaveLength(47);

    const q = REPO_SRC.split("\n");
    const ligneDe = (motif, quoi) => {
      const i = q.findIndex((z) => z.includes(motif));
      expect(i, `${quoi} a disparu de la source`).toBeGreaterThanOrEqual(0);
      return i + 1;
    };
    const definition = ligneDe("async function monatSperrePruefen(monat, was)", "la définition du garde");

    const surDieDefinition = uk.filter((t) => {
      const c = t.kontrollen["CLOSED MONTH"];
      return c && c.stand === "gruen" && c.zeile === definition;
    }).map((t) => t.porte).sort();
    expect(surDieDefinition,
      "une porte d'unterkunft est peinte verte sur la DÉFINITION du garde, pas sur un appel")
      .toEqual([]);

    // ET LA PORTE QUI Y RESTAIT JUSQU'AU 23.10 EST JUGÉE SUR SON APPEL : sans
    // ce second volet, « zéro sur la définition » serait aussi vrai d'un
    // registre qui aurait simplement perdu la porte de vue.
    const me = uk.find((t) => t.porte === "unterkunftRepository.mitarbeiterEntfernt");
    expect(me, "mitarbeiterEntfernt a quitté le registre").toBeTruthy();
    expect(me.zeile).toBe(ligneDe(
      "async mitarbeiterEntfernt(maId, akteur = null, stichtag = null)", "la porte mitarbeiterEntfernt"));
    const c = me.kontrollen["CLOSED MONTH"];
    expect(c.stand).toBe("gruen");
    //  L'appel se cherche APRES la ligne de la porte : le MEME texte vit aussi
    //  dans le corps de `freigeben` (repare le 18.10), et prendre la premiere
    //  occurrence de l'arbre accuserait mitarbeiterEntfernt avec la preuve de
    //  sa voisine. Mesure : 687 pour freigeben, 838 ici.
    const iAppel = q.findIndex((z, i) => i + 1 > me.zeile && z.includes('await monatSperrePruefen(m, "Auszug")'));
    expect(iAppel, "l'appel du garde a disparu du corps de mitarbeiterEntfernt").toBeGreaterThanOrEqual(0);
    const appel = iAppel + 1;
    expect(c.zeile, "le vert de mitarbeiterEntfernt ne se prouve pas sur l'appel de son corps")
      .toBe(appel);
    // Les quarante-deux autres sont jugées sur un appel ou déclarées « ohne ».
  });
});
