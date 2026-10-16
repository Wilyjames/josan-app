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

  it("le CORPS de `freigeben` n'appelle PAS `monatSperrePruefen`", () => {
    const debut = REPO_SRC.indexOf("async freigeben(id, belegungId, bis, akteur)");
    // La porte suivante du même objet : `belegungWiederOeffnen`.
    const fin = REPO_SRC.indexOf("async belegungWiederOeffnen(", debut);
    expect(debut).toBeGreaterThan(0);
    expect(fin).toBeGreaterThan(debut);
    const corps = REPO_SRC.slice(debut, fin);
    expect(corps).not.toMatch(/monatSperrePruefen/);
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
  it("freigeben ÉCRIT le `bis` dans un mois clos — aucun refus", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitOffenerBelegung();
    expect(belegung.bis).toBe("");

    // La porte est poussée. Si le verrou du mois existait, ceci lèverait.
    const r = await unterkunftRepository.freigeben(haus.id, belegung.id, AUSZUG, "Wilfrid");
    expect(r).toBe(true);

    // ET LE MAGASIN A CHANGÉ : le séjour est borné dans le mois arrêté.
    const apres = await belegungLesen(haus.id, belegung.id);
    expect(apres.bis).toBe(AUSZUG);
    expect(apres.bis.slice(0, 7)).toBe(MONAT_ZU);
    expect(await abschlussRepository.istGeschlossen(MONAT_ZU)).toBe(true);
  });

  it("la trace du Verlauf porte l'écriture — le mois clos ne l'a pas arrêtée", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitOffenerBelegung();
    await unterkunftRepository.freigeben(haus.id, belegung.id, AUSZUG, "Wilfrid");
    const spur = (await verlaufListe()).filter((e) => e.aktion === "freigegeben");
    expect(spur).toHaveLength(1);
    expect(spur[0].nachher).toBe(AUSZUG);
    // Et aucune ligne de refus n'a été écrite.
    expect((await verlaufListe()).some((e) =>
      /geschlossen/i.test(String(e.nachher || "") + String(e.grund || "")))).toBe(false);
  });

  it("l'homme reçoit même l'avis « Aufenthalt beendet » pour un mois clos", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitOffenerBelegung();
    await unterkunftRepository.freigeben(haus.id, belegung.id, AUSZUG, "Wilfrid");
    expect(GESENDET.some((n) => n.typ === "unterkunft_beendet")).toBe(true);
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

  it("L'AUTRE CHEMIN DE L'ÉCRAN : le champ `bis` (`belegungAendern`) écrit aussi dans un mois clos", async () => {
    // UnterkunftHaeuser.jsx:513 pose `bis` à la main par `periodeSetzen`
    // (l.283 → `belegungAendern`). Le bouton « ↩ auszieht heute » (l.518)
    // passe par `freigeben` avec la date du jour ; le champ, lui, prend
    // N'IMPORTE QUELLE date, donc celle d'un mois arrêté.
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitOffenerBelegung();
    await unterkunftRepository.belegungAendern(haus.id, belegung.id, { bis: AUSZUG }, "Wilfrid");
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe(AUSZUG);
    // Et l'écran ne pose pas la question à sa place : il ne lit jamais
    // `istGeschlossen` (aucune occurrence dans UnterkunftHaeuser.jsx).
    const ECRAN = readFileSync(
      new URL("../../modules/unterkunft/components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");
    expect(ECRAN).not.toMatch(/istGeschlossen/);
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
describe("③ Le Gate Sweep affiche CLOSED MONTH vert sur une preuve qui n'est pas un appel", () => {
  const tor = () => SWEEP.tore.find((t) => t.porte === "unterkunftRepository.freigeben");

  it("la porte est au registre, et son CLOSED MONTH est « gruen »", () => {
    const t = tor();
    expect(t).toBeTruthy();
    expect(t.datei).toBe("src/modules/unterkunft/repository.js");
    expect(t.kontrollen["CLOSED MONTH"].stand).toBe("gruen");
  });

  it("la preuve du vert pointe la DÉFINITION (l.56), hors du corps de la porte", () => {
    const t = tor();
    const preuve = t.kontrollen["CLOSED MONTH"];
    //  16.10, a la fonte (regle de L04 et L11, interdit de L13 sur CE banc) :
    //  les positions se DERIVENT du contenu de la source, le temoin ne porte
    //  plus d adresse en dur - un commit etranger les deplacait sans toucher
    //  au mecanisme que ce temoin garde (la preuve AVANT la porte).
    const q = REPO_SRC.split("\n");
    const defZeile = q.findIndex((z) => z.includes("async function monatSperrePruefen")) + 1;
    expect(defZeile, "la definition du garde a disparu de la source").toBeGreaterThan(0);
    expect(preuve.zeile).toBe(defZeile);
    expect(preuve.beleg).toContain("async function monatSperrePruefen");
    const porteZeile = q.findIndex((z) => z.includes("async freigeben(id, belegungId, bis, akteur)")) + 1;
    expect(porteZeile, "la porte freigeben a disparu de la source").toBeGreaterThan(0);
    expect(t.zeile).toBe(porteZeile);
    expect(preuve.zeile).toBeLessThan(t.zeile);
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

  it("L'EMPREINTE : deux portes sur quarante-trois sont vertes sur la DÉFINITION", () => {
    const uk = SWEEP.tore.filter((t) => t.datei === "src/modules/unterkunft/repository.js");
    // 12.10 : quarante-trois depuis que « unterkunft.problemMelden » est entrée
    // au registre (constat K5, les 9 portes de domaine lues une à une). Elle ne
    // change pas ce constat-ci : son CLOSED MONTH est « ohne » (M2), et les DEUX
    // portes jugées sur la définition sont les mêmes, remesurées.
    expect(uk).toHaveLength(43);
    const surDieDefinition = uk.filter((t) => {
      const c = t.kontrollen["CLOSED MONTH"];
      return c && c.stand === "gruen" && c.zeile === 56;
    }).map((t) => t.porte).sort();
    expect(surDieDefinition).toEqual([
      "unterkunftRepository.freigeben",
      "unterkunftRepository.mitarbeiterEntfernt",
    ]);
    // Les quarante et une autres sont jugées sur un appel ou déclarées « ohne ».
  });
});
