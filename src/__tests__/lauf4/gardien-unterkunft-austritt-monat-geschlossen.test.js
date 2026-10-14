// ============================================================
//  LAUF 4 · LOT D3 · `unterkunftRepository.mitarbeiterEntfernt` ET LE MOIS
//  CLOS — LA SECONDE PORTE DU CONSTAT ①.
//
//  LE CONSTAT. `RAPPORTS/M4-CLOSED-MONTH.md` (19 cas, 2 causes) : onze portes
//  n'appellent AUCUN garde de mois dans leur corps et le registre les déclare
//  pourtant `CLOSED MONTH: gruen`, parce que le balayage, ne trouvant pas
//  d'appel, se rabat sur la DÉFINITION de la fonction de garde (l.56) et peint
//  vert. `unterkunftRepository.mitarbeiterEntfernt` est l'une des DEUX portes
//  que le constat ① nomme déjà par ce mécanisme — l'autre, `freigeben`, est
//  corrigée. M4 : « l'app écrit bien dans un mois clos — c'est mesuré par le
//  rejeu ; chacune de ces 11 portes demande son propre banc avant d'être
//  nommée un défaut : il faut montrer, pour chacune, CE QUE L'ÉCRITURE COÛTE
//  dans un mois dont la paie est arrêtée. » Voici ce banc.
//
//  CE QUE L'ÉCRITURE COÛTE. La porte ferme les séjours OUVERTS d'un homme
//  retiré du Datencenter, en posant `bis`. Et `bis` décide quelles NUITS
//  comptent : le poser dans un mois CLOS retire des nuits d'un mois dont la
//  paie et la répartition du loyer ont déjà été lues — le loyer du logement se
//  redistribue sur moins de têtes que celles qu'on a payées. C'est le dommage
//  exact du constat ①, par une autre porte, et c'est le motif que ce fichier
//  écrit en tête (l.40-43).
//
//  POURQUOI UN REFUS NU SERAIT PIRE QUE LE DÉFAUT. Cette porte est une
//  CASCADE : `verwaltungRepository.mitarbeiterEntfernt` l'appelle dans un
//  `try { … } catch (err) { console.warn(…) }` qui lui est propre
//  (verwaltung/repository.js). Une exception ne casserait donc pas l'Austritt
//  — elle serait AVALÉE dans un journal de console : le séjour resterait
//  ouvert, le lit resterait compté pour la capacité, le loyer continuerait de
//  courir, et personne ne l'apprendrait. On aurait troqué un défaut d'argent
//  visible contre un défaut d'argent muet. « Un refus qui se cache n'est pas
//  un refus » (constat du 12.10 sur le Bericht-Leser).
//
//  CE QUE CE BANC EXIGE DONC, et c'est la forme de la maison (« Regel 15 :
//  melden statt blockieren », déjà suivie dans ce fichier pour le lit doublé) :
//    ① le mois clos n'est PAS réécrit — le séjour reste tel quel ;
//    ② quelqu'un qui PEUT agir l'apprend, par une cloche qui nomme le mois,
//       l'homme et la maison, avec un id déterministe (un rejeu remplace) ;
//    ③ le compte rendu de la cascade ne ment pas : il distingue les lits
//       réellement libérés de ceux qu'un mois arrêté retient ;
//    ④ et ce qui marchait marche encore — mois ouvert, séjour déjà clos,
//       bornage de la fin sur le début.
//
//  MÉTHODE. La porte est JOUÉE sur le magasin en mémoire (MEM/DEMO), et les
//  cloches sont LUES dans le dépôt réel, pas interceptées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const N = await import("../../modules/notifications/repository.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");

const REPO_SRC = readFileSync(new URL("../../modules/unterkunft/repository.js", import.meta.url), "utf8");

/** Le corps de la porte, découpé entre sa signature et la fin de l'objet. */
const PORTE_CORPS = (() => {
  const debut = REPO_SRC.indexOf("async mitarbeiterEntfernt(maId, akteur = null, stichtag = null)");
  const fin = REPO_SRC.indexOf("export const unterkunftRepository", debut);
  return debut > 0 && fin > debut ? REPO_SRC.slice(debut, fin) : "";
})();

const MONAT_ZU = "2026-11";
const MANN = "M07";
const AUSTRITT_ZU = "2026-11-20";
const AUSTRITT_AUF = "2026-12-05";

async function monatSchliessen(monat) {
  const vorher = (await S.sGet(ABSCHLUSS_KEY)) || {};
  await S.sSet(ABSCHLUSS_KEY, { ...vorher, [monat]: { monat, status: "geschlossen",
    von: "Wilfrid", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

async function hausMitBelegung({ name = "D3 Austritt Haus", von = "2026-11-02",
  bis = "", maId = MANN, bett = "B1" } = {}) {
  const haus = await unterkunftRepository.anlegen({
    name, adresse: "Feldweg 3", plaetze: 4, kostenMonat: 1200, betten: ["B1", "B2", "B3", "B4"],
  }, "Wilfrid");
  await unterkunftRepository.belegen(haus.id, {
    maId, name: "Jusuf Demir", von, bis, bett,
  }, "Wilfrid");
  const u = (await unterkunftRepository.liste()).find((x) => x.id === haus.id);
  return { haus: u, belegung: u.belegungen[0] };
}

const belegungLesen = async (hausId, belegungId) => {
  const u = (await unterkunftRepository.liste()).find((x) => x.id === hausId);
  return (u.belegungen || []).find((b) => b.id === belegungId);
};

const glocken = async (drole = "unterkunft") =>
  (await N.notificationsRepository.list({ art: "dispo", drole }))
    .filter((n) => n && String(n.id || "").startsWith("uk-austritt"));

const beendetZeilen = async () =>
  (await verlaufListe()).filter((e) => e.aktion === "belegung_beendet");

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  N._resetDemo();
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LE MOIS CLOS N'EST PAS RÉÉCRIT
// ------------------------------------------------------------
describe("① L'Austritt daté d'un mois CLOS n'écrit pas le `bis`", () => {
  it("le séjour reste OUVERT — rien n'est posé dans le mois arrêté", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung();
    await unterkunftRepository.mitarbeiterEntfernt(MANN, "Wilfrid", AUSTRITT_ZU);
    const apres = await belegungLesen(haus.id, belegung.id);
    expect(apres.bis).toBe("");
    expect(apres.beendetGrund).toBeUndefined();
  });

  it("aucune ligne `belegung_beendet` : rien n'a été terminé", async () => {
    await monatSchliessen(MONAT_ZU);
    await hausMitBelegung();
    await unterkunftRepository.mitarbeiterEntfernt(MANN, "Wilfrid", AUSTRITT_ZU);
    expect(await beendetZeilen()).toHaveLength(0);
  });

  it("LE COMPTE RENDU NE MENT PAS : zéro lit libéré, un séjour retenu", async () => {
    await monatSchliessen(MONAT_ZU);
    await hausMitBelegung();
    const r = await unterkunftRepository.mitarbeiterEntfernt(MANN, "Wilfrid", AUSTRITT_ZU);
    expect(r.belegungen).toBe(0);
    expect(r.gesperrt).toBe(1);
  });

  it("ET QUELQU'UN L'APPREND : une cloche nomme le mois, l'homme et la maison", async () => {
    await monatSchliessen(MONAT_ZU);
    await hausMitBelegung({ name: "D3 Austritt Haus" });
    await unterkunftRepository.mitarbeiterEntfernt(MANN, "Wilfrid", AUSTRITT_ZU);
    const g = await glocken();
    expect(g).toHaveLength(1);
    expect(g[0].text).toContain(MONAT_ZU);
    expect(g[0].text + g[0].titel).toContain("D3 Austritt Haus");
    expect(g[0].an).toBe("dispo:unterkunft");
    // Elle dit que le lit n'est PAS libre : c'est l'inverse de l'avis du
    // scénario S33, qui annonce « Bett frei ».
    expect(g[0].titel).not.toContain("Bett frei");
  });

  it("la cloche porte un id DÉTERMINISTE : rejouer l'Austritt ne la double pas", async () => {
    await monatSchliessen(MONAT_ZU);
    await hausMitBelegung();
    await unterkunftRepository.mitarbeiterEntfernt(MANN, "Wilfrid", AUSTRITT_ZU);
    const avant = (await glocken()).map((g) => g.id);
    await unterkunftRepository.mitarbeiterEntfernt(MANN, "Wilfrid", AUSTRITT_ZU);
    const apres = (await glocken()).map((g) => g.id);
    expect(apres).toEqual(avant);
    expect(apres).toHaveLength(1);
  });

  it("C'EST LA VALEUR ÉCRITE QUI EST JUGÉE, PAS LE STICHTAG : le bornage sur le début compte", async () => {
    // `bisFuer` borne la fin sur le début quand l'Austritt précède le séjour.
    // La date réellement posée serait donc le 02.11, dans le mois clos — même
    // si le Stichtag, lui, tombe en octobre (mois ouvert).
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung({ von: "2026-11-02" });
    const r = await unterkunftRepository.mitarbeiterEntfernt(MANN, "Wilfrid", "2026-10-01");
    expect(r.belegungen).toBe(0);
    expect(r.gesperrt).toBe(1);
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe("");
  });
});

// ------------------------------------------------------------
//  ② CE QUI MARCHAIT MARCHE ENCORE
// ------------------------------------------------------------
describe("② Les bornes : ce que le verrou ne retient pas", () => {
  it("mois OUVERT : le séjour se ferme à la date, comme le scénario S33 l'exige", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung({ von: "2026-12-01" });
    const r = await unterkunftRepository.mitarbeiterEntfernt(MANN, "Wilfrid", AUSTRITT_AUF);
    expect(r.belegungen).toBe(1);
    expect(r.haeuser).toBe(1);
    expect(r.gesperrt || 0).toBe(0);
    const apres = await belegungLesen(haus.id, belegung.id);
    expect(apres.bis).toBe(AUSTRITT_AUF);
    expect(apres.beendetGrund).toBe("Mitarbeiter entfernt");
    expect(await beendetZeilen()).toHaveLength(1);
    const g = await glocken();
    expect(g).toHaveLength(1);
    expect(g[0].titel).toContain("Bett frei");
  });

  it("PARTIEL : le lit libérable se libère, celui que le mois arrêté retient reste", async () => {
    await monatSchliessen(MONAT_ZU);
    const a = await hausMitBelegung({ name: "D3 Haus Nord", von: "2026-11-02", bett: "B1" });
    const b = await hausMitBelegung({ name: "D3 Haus Süd", von: "2026-12-01", bett: "B2" });
    // Stichtag en octobre : le séjour de novembre se bornerait sur son début
    // (mois CLOS), celui de décembre sur le sien (mois OUVERT).
    const r = await unterkunftRepository.mitarbeiterEntfernt(MANN, "Wilfrid", "2026-10-01");
    expect(r.belegungen).toBe(1);
    expect(r.gesperrt).toBe(1);
    expect((await belegungLesen(a.haus.id, a.belegung.id)).bis).toBe("");
    expect((await belegungLesen(b.haus.id, b.belegung.id)).bis).toBe("2026-12-01");
  });

  it("un séjour DÉJÀ clos n'est ni rouvert ni redaté — c'est de l'histoire", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung({ von: "2026-11-02", bis: AUSTRITT_ZU });
    const r = await unterkunftRepository.mitarbeiterEntfernt(MANN, "Wilfrid", AUSTRITT_AUF);
    expect(r.belegungen).toBe(0);
    expect(r.gesperrt || 0).toBe(0);
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe(AUSTRITT_ZU);
    expect(await glocken()).toHaveLength(0);
  });

  it("sans `maId`, la porte ne fait rien et ne sonne pas", async () => {
    await monatSchliessen(MONAT_ZU);
    await hausMitBelegung();
    const r = await unterkunftRepository.mitarbeiterEntfernt(null, "Wilfrid", AUSTRITT_ZU);
    expect(r).toMatchObject({ belegungen: 0, haeuser: 0 });
    expect(await glocken()).toHaveLength(0);
  });

  it("TÉMOIN CONTRAIRE : sans clôture, l'Austritt de novembre ferme comme avant", async () => {
    const { haus, belegung } = await hausMitBelegung();
    const r = await unterkunftRepository.mitarbeiterEntfernt(MANN, "Wilfrid", AUSTRITT_ZU);
    expect(r.belegungen).toBe(1);
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe(AUSTRITT_ZU);
  });
});

// ------------------------------------------------------------
//  ③ LA FORME : LE REGISTRE AURA UN APPEL À CITER
// ------------------------------------------------------------
describe("③ Le corps de la porte lit la clôture", () => {
  it("LA FORME EST RECONNUE : le corps se lit et porte son bornage de fin", () => {
    expect(PORTE_CORPS.length).toBeGreaterThan(200);
    expect(PORTE_CORPS).toMatch(/bisFuer/);
  });

  it("le corps nomme un garde de mois que le balayage reconnaît", () => {
    // Le faux vert du registre vient de ce que le corps ne nommait AUCUN de
    // ces gardes ; il en nomme un désormais, et la preuve du vert pourra être
    // un APPEL au lieu de la définition de la l.56.
    expect(PORTE_CORPS).toMatch(/monatSperrePruefen|istGeschlossen|monatZu|monatsWache|monatGesperrt/);
  });
});
