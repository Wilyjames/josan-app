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
//  LA CORRECTION, POSÉE PAR LE LOT D3 LE 14.10.2026 (BEFUNDE-M4 ①,
//  « reparatur » : `monatSperrePruefen(ende.slice(0,7), "Auszug")`, et le
//  même sur `belegungAendern` quand le patch porte `von`/`bis`).
//
//  CE BANC EST DONC RETOURNÉ, dans l'ordre que Wilfrid impose : il a d'abord
//  été rendu ROUGE sur le code non corrigé — il exigeait le refus que la
//  porte ne savait pas prononcer — puis la cause a été corrigée, puis il est
//  VERT. Il ne constate plus l'absence du verrou : il EXIGE sa présence, et
//  il garde ses deux témoins contraires, pour que le vert ne tienne pas à un
//  montage de banc.
//
//  CE QUI A ÉTÉ CORRIGÉ DANS L'APP, et rien de plus :
//    · `freigeben` (l'Auszug) demande le verrou du mois AVANT d'écrire, sur
//      le mois où la fin ARRIVE **et** sur celui qu'elle QUITTE — l'idiome
//      que le fichier applique déjà aux Zahlungen (l.1465-1466) ;
//    · `belegungAendern` fait de même pour chaque borne que le patch
//      déplace (`von`, `bis`) : c'est l'autre chemin de l'écran
//      (UnterkunftHaeuser.jsx:283/513), et une garde qui ne tient qu'une
//      porte sur deux n'est pas une garde.
//
//  CE QUI N'A PAS ÉTÉ TOUCHÉ, et pourquoi : aucun chiffre, aucun plafond,
//  aucun contournement ; le verrou existant (`monatSperrePruefen`, l.56) est
//  APPELÉ, pas réécrit. Le repli du registre sur la DÉFINITION d'un garde
//  — l'autre moitié du constat — appartient au moteur du Gate Sweep, pas à
//  l'app : `unterkunftRepository.mitarbeiterEntfernt` reste vert sur la
//  définition, et ce banc le MESURE sans le corriger (§③).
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

// ------------------------------------------------------------
//  LE REGISTRE SE RECALCULE, IL NE SE RELIT PAS.
//
//  Ce banc lisait `src/diagnose/gate-sweep.json`, le fichier committé. Or
//  cet artefact ne naît qu'À LA POSE, chez la coordinatrice : entre deux
//  poses, il décrit le code d'HIER. Un banc qui exige une correction de
//  l'app ne peut pas la mesurer dans une photo prise avant elle — il aurait
//  été vert sur le défaut et rouge sur le correctif, exactement à l'envers.
//  On rebalaye donc le code du jour avec le MÊME moteur que
//  `src/__tests__/gate-sweep.test.js` (2,6 s mesurées).
// ------------------------------------------------------------
const { balayen } = await import("../../../scripts/v10/gardes/gate-sweep.mjs");
const SWEEP = { tore: balayen() };

/** Novembre 2026 est le mois du LAUF 4 ; il est CLOS dans ce banc. */
const MONAT_ZU = "2026-11";
const VON = "2026-11-02";
const AUSZUG = "2026-11-20";

/** Ferme un mois SANS passer par `schliessen` : ce banc n'éprouve pas la
 *  clôture (elle a son propre banc), il éprouve ce que la clôture INTERDIT. */
async function monatSchliessen(monat) {
  await S.sSet(ABSCHLUSS_KEY, { [monat]: { monat, status: "geschlossen",
    von: "Wilfrid", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

/** Une maison et un homme logé depuis le 02.11, séjour encore OUVERT. */
async function hausMitOffenerBelegung() {
  const haus = await unterkunftRepository.anlegen({
    name: "M4 Haus Nord", adresse: "Bahnhofstr. 4", plaetze: 4, kostenMonat: 1200,
    betten: ["B1", "B2", "B3", "B4"],
  }, "Wilfrid");
  await unterkunftRepository.belegen(haus.id, {
    maId: "M01", name: "Hasan Yildiz", von: VON, bett: "B1",
  }, "Wilfrid");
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
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LA LIGNE D'AUJOURD'HUI (clause 546 : le code fait foi)
// ------------------------------------------------------------
describe("① La ligne citée, relue dans le code d'aujourd'hui", () => {
  it("le garde est toujours défini l.56, et la porte vit APRÈS lui dans le fichier", () => {
    const lignes = REPO_SRC.split("\n");
    // Le garde n'a pas bougé : la correction l'APPELLE, elle ne le réécrit pas.
    expect(lignes[55]).toContain("async function monatSperrePruefen(monat, was)");
    // La porte, elle, a glissé de quelques lignes en recevant l'appel : on la
    // retrouve par son nom, jamais par un numéro figé — c'est ce numéro figé
    // qui avait fait peindre le registre en vert sur la définition.
    const ligneDerPorte = lignes.findIndex((l) =>
      l.includes("async freigeben(id, belegungId, bis, akteur)"));
    expect(ligneDerPorte).toBeGreaterThan(55);
  });

  it("le CORPS de `freigeben` APPELLE `monatSperrePruefen` (la correction)", () => {
    const debut = REPO_SRC.indexOf("async freigeben(id, belegungId, bis, akteur)");
    // La porte suivante du même objet : `belegungWiederOeffnen`.
    const fin = REPO_SRC.indexOf("async belegungWiederOeffnen(", debut);
    expect(debut).toBeGreaterThan(0);
    expect(fin).toBeGreaterThan(debut);
    const corps = REPO_SRC.slice(debut, fin);
    // LE COEUR DE LA CORRECTION : l'appel vit DANS le corps de la porte.
    expect(corps).toMatch(/await monatSperrePruefen\(/);
    // Et il juge les DEUX mois : celui où la fin arrive, celui qu'elle quitte.
    expect(corps).toMatch(/monatSperrePruefen\(ende\.slice\(0, 7\), "Auszug"\)/);
    expect(corps).toMatch(/altMonat !== ende\.slice\(0, 7\)/);
    // Et la porte voisine, elle, l'appelle — la différence n'est pas un hasard
    // de lecture : le même fichier sait le faire vingt lignes plus bas.
    const voisine = REPO_SRC.slice(fin, fin + 4000);
    expect(voisine).toMatch(/await monatSperrePruefen\(String\(b\.bis\)\.slice\(0, 7\), "Auszug zurücknehmen"\)/);
  });
});

// ------------------------------------------------------------
//  ② LA PORTE JOUÉE — L'AUSZUG TOMBE DANS UN MOIS CLOS
// ------------------------------------------------------------
describe("② L'Auszug daté d'un mois CLOS, poussé par la porte", () => {
  it("freigeben REFUSE, et nomme le mois — rien n'est écrit", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitOffenerBelegung();
    expect(belegung.bis).toBe("");

    // La porte est poussée. Le verrou du mois existe : ceci lève.
    await expect(unterkunftRepository.freigeben(
      haus.id, belegung.id, AUSZUG, "Wilfrid",
    )).rejects.toThrow(/Monat 2026-11 ist geschlossen/);

    // ET LE MAGASIN N'A PAS CHANGÉ : le séjour est resté OUVERT.
    const apres = await belegungLesen(haus.id, belegung.id);
    expect(apres.bis).toBe("");
    expect(await abschlussRepository.istGeschlossen(MONAT_ZU)).toBe(true);
  });

  it("le refus porte le mois dans `monatGeschlossen`, comme les treize autres portes", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitOffenerBelegung();
    // LOT 524 : un appelant qui parcourt plusieurs mois doit distinguer ce
    // refus d'une autre panne. Le garde pose le mois sur l'erreur ; la porte
    // ne le remplace pas par un message à elle.
    const fehler = await unterkunftRepository.freigeben(
      haus.id, belegung.id, AUSZUG, "Wilfrid",
    ).then(() => null, (e) => e);
    expect(fehler).toBeInstanceOf(Error);
    expect(fehler.monatGeschlossen).toBe(MONAT_ZU);
    expect(fehler.message).toContain("Erst den Monatsabschluss öffnen");
  });

  it("aucune trace de Verlauf : le refus précède l'écriture, il ne la rattrape pas", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitOffenerBelegung();
    await expect(unterkunftRepository.freigeben(
      haus.id, belegung.id, AUSZUG, "Wilfrid",
    )).rejects.toThrow();
    const spur = (await verlaufListe()).filter((e) => e.aktion === "freigegeben");
    expect(spur).toHaveLength(0);
  });

  it("et aucune cloche : l'homme n'apprend pas une fin de séjour qui n'a pas eu lieu", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitOffenerBelegung();
    await expect(unterkunftRepository.freigeben(
      haus.id, belegung.id, AUSZUG, "Wilfrid",
    )).rejects.toThrow();
    expect(GESENDET.some((n) => n.typ === "unterkunft_beendet")).toBe(false);
  });

  it("NON-RÉGRESSION : dans un mois OUVERT, l'Auszug passe comme avant", async () => {
    // La correction est un VERROU, pas un mur : la porte doit garder tout ce
    // qu'elle faisait quand le mois n'est pas arrêté — sinon on aurait
    // échangé un défaut d'argent contre un blocage du travail de tous les
    // jours. Novembre reste OUVERT ici : rien n'est fermé.
    const { haus, belegung } = await hausMitOffenerBelegung();
    expect(await abschlussRepository.istGeschlossen(MONAT_ZU)).toBe(false);

    const r = await unterkunftRepository.freigeben(haus.id, belegung.id, AUSZUG, "Wilfrid");
    expect(r).toBe(true);
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe(AUSZUG);
    const spur = (await verlaufListe()).filter((e) => e.aktion === "freigegeben");
    expect(spur).toHaveLength(1);
    expect(spur[0].nachher).toBe(AUSZUG);
    expect(GESENDET.some((n) => n.typ === "unterkunft_beendet")).toBe(true);
  });

  it("LE MOIS QUITTÉ compte aussi : raccourcir DEPUIS un mois clos est refusé", async () => {
    // L'argent ne part pas seulement vers le mois d'arrivée. Une fin posée
    // au 20.11 (mois ensuite CLOS) qu'on ramène au 05.12 retire neuf nuits
    // d'un mois DÉJÀ PAYÉ. Le fichier juge déjà les deux mois pour les
    // Zahlungen (l.1465-1466) ; la borne d'un séjour ne vaut pas moins.
    const { haus, belegung } = await hausMitOffenerBelegung();
    await unterkunftRepository.freigeben(haus.id, belegung.id, AUSZUG, "Wilfrid");
    await monatSchliessen(MONAT_ZU);

    await expect(unterkunftRepository.freigeben(
      haus.id, belegung.id, "2026-12-05", "Wilfrid",
    )).rejects.toThrow(/Monat 2026-11 ist geschlossen/);
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe(AUSZUG);
  });

  it("TÉMOIN CONTRAIRE : sa voisine `belegungWiederOeffnen` REFUSE le même mois", async () => {
    // Le mois est d'abord OUVERT : on borne le séjour normalement.
    const { haus, belegung } = await hausMitOffenerBelegung();
    await unterkunftRepository.freigeben(haus.id, belegung.id, AUSZUG, "Wilfrid");
    // Puis on ferme le mois et on tente de reprendre le même `bis`.
    await monatSchliessen(MONAT_ZU);
    await expect(unterkunftRepository.belegungWiederOeffnen(
      haus.id, belegung.id, "Irrtum", "Wilfrid",
    )).rejects.toThrow(new RegExp(MONAT_ZU));
    // Le refus a tenu : le `bis` est toujours là.
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe(AUSZUG);
  });

  it("L'AUTRE CHEMIN DE L'ÉCRAN : le champ `bis` (`belegungAendern`) REFUSE aussi", async () => {
    // UnterkunftHaeuser.jsx:513 pose `bis` à la main par `periodeSetzen`
    // (l.283 → `belegungAendern`). Le bouton « ↩ auszieht heute » (l.518)
    // passe par `freigeben` avec la date du jour ; le champ, lui, prend
    // N'IMPORTE QUELLE date, donc celle d'un mois arrêté.
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitOffenerBelegung();
    await expect(unterkunftRepository.belegungAendern(
      haus.id, belegung.id, { bis: AUSZUG }, "Wilfrid",
    )).rejects.toThrow(/Monat 2026-11 ist geschlossen/);
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe("");
    // ET C'EST BIEN LÀ QUE LE VERROU DOIT VIVRE : l'écran ne pose pas la
    // question à sa place — il ne lit jamais `istGeschlossen` (aucune
    // occurrence dans UnterkunftHaeuser.jsx, mesuré ici). Une garde posée à
    // l'écran se contournerait par l'autre bouton ; posée au magasin, elle
    // tient pour les deux chemins.
    const ECRAN = readFileSync(
      new URL("../../modules/unterkunft/components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");
    expect(ECRAN).not.toMatch(/istGeschlossen/);
  });

  it("`belegungAendern` garde tout le reste : un déplacement hors mois clos passe", async () => {
    // Même exigence que pour `freigeben` : le verrou ne doit pas manger le
    // geste ordinaire. Le mois ARRÊTÉ ici est OCTOBRE — aucune borne du
    // séjour ne le touche, ni avant ni après le geste —, et le séjour se
    // déplace librement dans novembre et décembre, qui sont ouverts.
    await monatSchliessen("2026-10");
    const { haus, belegung } = await hausMitOffenerBelegung();
    const nb = await unterkunftRepository.belegungAendern(
      haus.id, belegung.id, { bis: "2026-12-20" }, "Wilfrid");
    expect(nb.bis).toBe("2026-12-20");
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe("2026-12-20");
  });

  it("`belegungAendern` juge AUSSI le `von` : sortir un début d'un mois clos est refusé", async () => {
    // Le début d'un séjour décide des mêmes nuits que sa fin. Novembre est
    // arrêté, le séjour commence le 02.11 : le pousser au 05.12 retirerait
    // tout novembre d'un mois déjà payé.
    const { haus, belegung } = await hausMitOffenerBelegung();
    await monatSchliessen(MONAT_ZU);
    await expect(unterkunftRepository.belegungAendern(
      haus.id, belegung.id, { von: "2026-12-05" }, "Wilfrid",
    )).rejects.toThrow(/Monat 2026-11 ist geschlossen/);
    expect((await belegungLesen(haus.id, belegung.id)).von).toBe(VON);
  });

  it("TÉMOIN CONTRAIRE : le garde qui EXISTE dans `freigeben` refuse bien (fin avant début)", async () => {
    const { haus, belegung } = await hausMitOffenerBelegung();
    await expect(unterkunftRepository.freigeben(
      haus.id, belegung.id, "2026-10-01", "Wilfrid",
    )).rejects.toThrow(/Ende liegt vor dem Beginn/);
    // La porte sait donc refuser : ce n'est pas le banc qui avale les refus.
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe("");
  });
});

// ------------------------------------------------------------
//  ③ LE REGISTRE — CE QU'IL AFFICHE POUR CETTE PORTE
// ------------------------------------------------------------
describe("③ Le Gate Sweep : le vert de cette porte se lit maintenant sur un APPEL", () => {
  const tor = () => SWEEP.tore.find((t) => t.porte === "unterkunftRepository.freigeben");

  it("la porte est au registre, et son CLOSED MONTH est « gruen »", () => {
    const t = tor();
    expect(t).toBeTruthy();
    expect(t.datei).toBe("src/modules/unterkunft/repository.js");
    expect(t.kontrollen["CLOSED MONTH"].stand).toBe("gruen");
  });

  it("LA PREUVE A CHANGÉ DE NATURE : elle cite un APPEL, DANS le corps de la porte", () => {
    const t = tor();
    const preuve = t.kontrollen["CLOSED MONTH"];
    // Avant la correction : l.56, la DÉFINITION, 473 lignes AVANT la porte —
    // un vert que personne n'avait écrit. Maintenant : une ligne APRÈS le
    // début de la porte, et c'est un `await`, pas une déclaration.
    expect(preuve.beleg).toContain("await monatSperrePruefen");
    expect(preuve.beleg).not.toContain("async function");
    expect(preuve.zeile).toBeGreaterThan(t.zeile);
  });

  it("TÉMOIN CONTRAIRE : la voisine qui appelle vraiment le garde a sa preuve DANS son corps", () => {
    const voisine = SWEEP.tore.find((t) => t.porte === "unterkunftRepository.belegungWiederOeffnen");
    expect(voisine).toBeTruthy();
    const p = voisine.kontrollen["CLOSED MONTH"];
    expect(p.stand).toBe("gruen");
    // Elle, le registre la juge sur l'APPEL, à l'intérieur de son corps : le
    // balayage SAIT distinguer les deux cas. Quand l'appel manque, il se
    // rabat sur la définition et peint vert quand même — c'est le mécanisme
    // du faux vert, pas un accident de lecture.
    //
    //  Aucun numéro de ligne n'est figé ici : la correction du constat ① en a
    //  décalé plusieurs, et un banc qui épingle un numéro rougit au premier
    //  commentaire ajouté au-dessus. Ce qui se mesure, c'est la RELATION —
    //  la preuve tombe APRÈS le début de la porte, donc dans son corps.
    expect(p.zeile).toBeGreaterThan(voisine.zeile);
    expect(p.beleg).toContain("await monatSperrePruefen");
    expect(p.beleg).toContain("Auszug zurücknehmen");
  });

  it("L'EMPREINTE : plus AUCUNE porte n'est verte sur la DÉFINITION dans ce module", () => {
    const uk = SWEEP.tore.filter((t) => t.datei === "src/modules/unterkunft/repository.js");
    // 12.10 : quarante-trois depuis que « unterkunft.problemMelden » est entrée
    // au registre (constat K5, les 9 portes de domaine lues une à une).
    expect(uk).toHaveLength(43);
    const surDieDefinition = uk.filter((t) => {
      const c = t.kontrollen["CLOSED MONTH"];
      return c && c.stand === "gruen" && c.zeile === 56;
    }).map((t) => t.porte).sort();
    // 15.10.2026 — LA LISTE EST VIDE, et il faut dire exactement pourquoi.
    // Le constat ① nommait DEUX portes peintes vertes sur la DÉFINITION du
    // garde (l.56), faute d'appel dans leur corps : `freigeben`, corrigée le
    // 14.10, et `mitarbeiterEntfernt`, corrigée le 15.10 par le lot D3 — la
    // seconde refuse de réécrire un mois clos et SONNE au profil Unterkunft au
    // lieu de laisser le lit ouvert en silence (banc
    // `gardien-unterkunft-austritt-monat-geschlossen.test.js`). Les deux corps
    // appellent désormais `monatSperrePruefen`, donc le balayage a un APPEL à
    // citer pour chacune.
    //
    // CE QUI N'EST PAS CORRIGÉ POUR AUTANT : le REPLI du moteur. Il se rabat
    // toujours sur la définition d'un garde quand le corps d'une porte ne
    // l'appelle pas, et peint vert quand même ; ce défaut vit dans
    // `scripts/v10/gardes/gate-sweep.mjs` (registre = lot K12), PAS dans
    // l'app, et aucune correction d'app ne le touche. Cette clause ne le
    // masque donc pas : elle devient sa SENTINELLE — toute porte de ce module
    // qui naîtrait sans appeler son garde réapparaîtrait ici, et la liste
    // cesserait d'être vide.
    expect(surDieDefinition).toEqual([]);
  });
});
