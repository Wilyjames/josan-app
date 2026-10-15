// ============================================================
//  LAUF 4 · LOT D2 · LES TROIS GESTES `D-MOIS-CLOS-SANS-GARDE` DE
//  `rechnungRepository` SONT MAL NOMMÉS : LA GARDE EXISTE, ELLE A ÉTÉ
//  INTERROGÉE SUR UN CHAMP QUE LE GESTE NE NOMME PAS
//
//  La file dit « le mois est clos, l'écriture passe, DONC la porte n'a pas de
//  garde ». La seconde moitié est fausse ici, et le mauvais nom fait écrire le
//  mauvais correctif : « pas de garde » fait poser un SECOND verrou à côté du
//  premier — deux gardes, deux messages, deux chemins de refus — et la vraie
//  question n'est jamais posée : POURQUOI LA PREMIÈRE N'A-T-ELLE PAS PARLÉ ?
//
//  CE QUE CE BANC MESURE, et il le joue plutôt que de le lire :
//    ① Les deux lignes citées par la file sont bien les PORTES et non des
//       façades : `:102` est `async bestaetigen(…)`, `:149` est
//       `async zeitraumZuordnen(…)`. Le verrou vit ~20 lignes dans leur corps.
//    ② Le verrou lui-même répond `null` — donc N'OPPOSE RIEN — dès que son
//       argument n'est pas une date : `if (!/^\d{4}-\d{2}$/.test(m)) return
//       null;`. C'est la règle de la maison « le doute ne refuse jamais »,
//       écrite en code.
//    ③ Et ce qu'on lui passe est OPTIONNEL : `bestaetigen` le déclare
//       `zrVon = null` dans sa signature même, et `zeitraumZuordnen` reçoit un
//       `von` sans défaut, donc `undefined` quand l'appelant se taise.
//    ④ JOUÉ, et c'est la mesure qui tranche : novembre CLOS, un Kasten DE
//       novembre, le geste SANS Leistungszeitraum — l'écriture PASSE.
//    ⑤ Le témoin contraire, sans lequel ce banc ne prouverait rien : le MÊME
//       geste, sur le MÊME mois clos, AVEC une période qui y commence, est
//       REFUSÉ avec son motif. La garde est donc là et elle mord : ce n'est
//       pas une garde absente, c'est une garde à qui on n'a rien demandé.
//    ⑥ LE REMÈDE EST DANS LE MÊME FICHIER, cinquante lignes plus bas.
//       `ablehnen` n'a AUCUN paramètre de période — et juge pourtant le mois,
//       parce qu'elle le lit dans la CLÉ DU KASTEN (`:210`). Joué : refusée.
//       Le mois était donc disponible aux trois portes depuis le début.
//    ⑦ ET MON CORRECTIF DU SOIR NE LES A PAS FERMÉES. La coordination demande
//       si le `von` à deux sens et ce verrou sont la même cause : les deux
//       mots se touchent, la cause non. Mon correctif fait INSCRIRE au geste
//       la période qu'il a employée ; il ne change rien à ce que le verrou
//       REÇOIT. Mesuré dans les deux sens en ⑦.
//
//  CE BANC NE RÉPARE PAS, ET C'EST VOULU. Resserrer ce verrou change ce que
//  l'app REFUSE sur de l'ARGENT — la facturation d'une entreprise en service.
//  C'est exactement la raison de la décision écrite de Wilfrid du 12.10.2026
//  sur n°466 (`befunde-05`) : même verrou, mêmes portes, même argent, traité
//  APRÈS le LAUF 4. Un mécanisme différent ne rouvre pas une décision prise
//  sur la conséquence. D2 mesure, nomme, et laisse poser.
//
//  CE N'EST PAS n°466. n°466 dit : la période est DONNÉE, elle commence dans
//  un mois ouvert et finit dans un mois clos, le verrou ne juge que son début.
//  Ici la période n'est PAS donnée du tout, et le verrou ne juge rien. Deux
//  mécanismes, une seule décision qui les couvre.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

// Les cloches sont interceptées : on veut les lire, pas les livrer.
const GESENDET = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } =
  await import("../../modules/ln/rechnungRepository.js");

const SRC = readFileSync(new URL("../../modules/ln/rechnungRepository.js", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");
const L = SRC.split("\n");

const MONAT_ZU = "2026-11";
/** Un Kasten DE novembre : sa clé porte son mois, comme toute clé de Kasten. */
const KASTEN_NOV = "23.11-29.11.26|0";
const NR = "RK-2026-77";
const AKTEUR = "LN-Management";

const monatSchliessen = async (monat) => {
  await S.sSet(ABSCHLUSS_KEY, { [monat]: { monat, status: "geschlossen",
    von: "Wilfrid", ts: "2026-12-03T17:00:00.000Z" } });
  expect(await abschlussRepository.istGeschlossen(monat), "le mois est bien clos").toBe(true);
};
const sidecar = () => S.sGet(RECHNUNG_ZUORDNUNG_KEY, {});

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

describe("① les lignes citées sont les PORTES, pas des façades", () => {
  it("`:102` et `:149` déclarent les portes elles-mêmes", () => {
    expect(L[101], "la file cite :102").toContain("async bestaetigen({");
    expect(L[148], "la file cite :149").toContain("async zeitraumZuordnen({");
    // une façade serait une délégation d'une ligne ; ici le corps suit
    expect(L[101]).not.toMatch(/=>\s*kv\./);
    expect(L[148]).not.toMatch(/=>\s*kv\./);
  });

  it("et le verrou vit DANS leur corps, une vingtaine de lignes plus bas", () => {
    expect(L[121], ":122").toContain("rechnungMonatVerriegelt(zrVon)");
    expect(L[162], ":163").toContain("rechnungMonatVerriegelt(von)");
  });
});

describe("② le verrou n'oppose rien à ce qui n'est pas une date", () => {
  it("« le doute ne refuse jamais », écrit en code", () => {
    expect(SRC).toContain("async function rechnungMonatVerriegelt(datum) {");
    expect(SRC).toContain('const m = String(datum || "").slice(0, 7);');
    expect(SRC).toContain("if (!/^\\d{4}-\\d{2}$/.test(m)) return null;");
  });
});

describe("③ et ce qu'on lui passe est OPTIONNEL, dans la signature même", () => {
  it("`bestaetigen` déclare `zrVon = null`, `zeitraumZuordnen` un `von` sans défaut", () => {
    expect(L[101]).toContain("zrVon = null");
    expect(L[148]).toContain("von, bis,");
    expect(L[148], "aucun défaut pour `von` : donc `undefined`").not.toContain("von = ");
  });
});

// ------------------------------------------------------------
//  ④ LA MESURE QUI TRANCHE
// ------------------------------------------------------------
describe("④ joué : mois clos, Kasten de ce mois, geste sans période → ça PASSE", () => {
  it("`bestaetigen` sans Leistungszeitraum écrit dans un mois clos", async () => {
    await monatSchliessen(MONAT_ZU);
    const r = await rechnungRepository.bestaetigen({
      key: KASTEN_NOV, nr: NR, betrag: 1234.5, akteur: AKTEUR, baustelle: "VT2609-B06",
    });                                    // ni zrVon ni zrBis : le geste se taît
    const ap = (await sidecar())[KASTEN_NOV];
    expect(ap, "l'attribution est bel et bien écrite").toBeTruthy();
    expect(ap.bestaetigt).toBe(true);
    expect(String(ap.nr)).toBe(NR);
    expect(r && r.rec, "et la porte l'a rendue sans un mot de refus").toBeTruthy();
    // et elle ne porte AUCUNE période : il n'y avait rien à juger
    expect(ap.zr_von == null && ap.zr_bis == null).toBe(true);
  });

  it("`zeitraumZuordnen` sans `von` écrit aussi, sur le même mois clos", async () => {
    await monatSchliessen(MONAT_ZU);
    await rechnungRepository.zeitraumZuordnen({
      keys: [KASTEN_NOV], nr: NR, betrag: 2000, akteur: AKTEUR,
    });                                    // ni `von` ni `bis`
    const ap = (await sidecar())[KASTEN_NOV];
    expect(ap, "le lot est posé dans un mois arrêté").toBeTruthy();
    expect(ap.bestaetigt).toBe(true);
  });
});

// ------------------------------------------------------------
//  ⑤ LE TÉMOIN CONTRAIRE : LA GARDE EST LÀ, ET ELLE MORD
// ------------------------------------------------------------
describe("⑤ la même porte, le même mois, AVEC la période : refusée", () => {
  it("`bestaetigen` avec un `zrVon` dans le mois clos est refusée, avec son motif", async () => {
    await monatSchliessen(MONAT_ZU);
    await expect(rechnungRepository.bestaetigen({
      key: KASTEN_NOV, nr: NR, betrag: 1234.5, akteur: AKTEUR,
      zrVon: "2026-11-05", zrBis: "2026-11-20",
    })).rejects.toThrow(/2026-11.*geschlossen/);
    expect((await sidecar())[KASTEN_NOV], "et rien n'a été écrit").toBeFalsy();
  });

  it("`zeitraumZuordnen` avec un `von` dans le mois clos est refusée aussi", async () => {
    await monatSchliessen(MONAT_ZU);
    await expect(rechnungRepository.zeitraumZuordnen({
      keys: [KASTEN_NOV], nr: NR, betrag: 2000, akteur: AKTEUR,
      von: "2026-11-05", bis: "2026-11-20",
    })).rejects.toThrow(/2026-11.*geschlossen/);
    expect((await sidecar())[KASTEN_NOV]).toBeFalsy();
  });
});

// ------------------------------------------------------------
//  ⑥ LE REMÈDE, DÉJÀ ÉCRIT DANS LE MÊME FICHIER
// ------------------------------------------------------------
describe("⑥ `ablehnen` n'a aucune période — et juge pourtant le mois", () => {
  it("elle le lit dans la CLÉ du Kasten", () => {
    // 15.10.2026 — CETTE CLAUSE ÉPINGLAIT `L[208]` ET `L[209]`, PAR INDEX
    // ABSOLU, et c'était la fragilité même que je reproche aux citations de
    // la file : un numéro bouge à chaque train. Ces deux lignes ont déjà
    // voyagé — 185-186 avant le correctif n°465, 209-210 depuis — et une
    // citation à 4 lignes près tombe sur DEUX LIGNES DE COMMENTAIRE, où un
    // lecteur honnête conclut « le fait n'est pas là ». On localise donc par
    // le TEXTE, et on vérifie l'APPARTENANCE à `ablehnen` par ses bornes.
    const iDecl = L.findIndex((l) => l.includes("async ablehnen({"));
    expect(iDecl, "`ablehnen` existe").toBeGreaterThan(-1);
    expect(L[iDecl], "aucune période dans sa signature").not.toContain("zrVon");
    expect(L[iDecl]).toContain("key, nr, betrag, akteur, baustelle, grund");

    const iFin = L.findIndex((l, k) => k > iDecl && /^ {2}async \w+\(/.test(l));
    const iWo = L.findIndex((l) => l.includes("const wo = /^(\\d{2})"));
    const iZuAb = L.findIndex((l) => l.includes("rechnungMonatVerriegelt(`20${wo[3]}-${wo[2]}-01`)"));
    expect(iWo, "la lecture de la clé se trouve par son texte").toBeGreaterThan(-1);
    expect(iZuAb, "et l'appel au verrou aussi").toBeGreaterThan(-1);
    expect(iZuAb, "les deux sont adjacentes").toBe(iWo + 1);
    expect(iWo, "et elles vivent DANS `ablehnen`").toBeGreaterThan(iDecl);
    expect(iZuAb, "avant la porte suivante").toBeLessThan(iFin === -1 ? L.length : iFin);
  });

  it("joué : sur le même mois clos, sans période, elle REFUSE", async () => {
    await monatSchliessen(MONAT_ZU);
    await expect(rechnungRepository.ablehnen({
      key: KASTEN_NOV, nr: NR, betrag: 1234.5, akteur: AKTEUR, grund: "falsche Baustelle",
    })).rejects.toThrow(/2026-11.*geschlossen/);
    // DONC : le mois était disponible aux trois portes depuis le début. Les
    // deux premières ont interrogé un champ optionnel ; la troisième a lu la
    // clé qu'elles avaient toutes les trois sous la main.
  });
});

// ------------------------------------------------------------
//  ⑦ MON CORRECTIF DU SOIR NE FERME PAS CES TROIS LIGNES
// ------------------------------------------------------------
describe("⑦ le `von` à deux sens et ce verrou : les mots se touchent, la cause non", () => {
  it("la maison AVERTIT elle-même des deux sens de `von`", () => {
    expect(SRC).toContain("Ne pas confondre avec `von`");
    expect(SRC).toContain("(= akteur, champ historique du sidecar)");
  });

  it("mon correctif inscrit la période EMPLOYÉE — quand il y en a une", async () => {
    await rechnungRepository.zeitraumZuordnen({
      keys: [KASTEN_NOV], nr: NR, betrag: 2000, akteur: AKTEUR,
      von: "2026-10-28", bis: "2026-10-31",
    });                                    // mois ouvert : rien ne refuse
    const ap = (await sidecar())[KASTEN_NOV];
    expect(ap.zr_von, "la période employée est inscrite").toBe("2026-10-28");
    expect(ap.zr_bis).toBe("2026-10-31");
    expect(ap.von, "et `von` du sidecar reste l'ACTEUR").toBe(AKTEUR);
  });

  it("mais il ne change RIEN à ce que le verrou reçoit : sans période, ça passe encore", async () => {
    await monatSchliessen(MONAT_ZU);
    await rechnungRepository.zeitraumZuordnen({
      keys: [KASTEN_NOV], nr: NR, betrag: 2000, akteur: AKTEUR,
    });
    const ap = (await sidecar())[KASTEN_NOV];
    expect(ap, "l'écriture passe toujours dans le mois clos").toBeTruthy();
    expect(ap.zr_von == null, "et aucune période n'est inscrite, car aucune n'a été donnée").toBe(true);
    // Les trois lignes de la file restent donc OUVERTES. Mon correctif du soir
    // ne les a pas fermées, et je ne les ferme pas ici : le remède est connu
    // (⑥), et resserrer ce verrou sur de l'argent est la décision de Wilfrid
    // du 12.10.2026, qui couvre ce mécanisme-ci par sa conséquence.
  });
});
