// ============================================================
//  LAUF 4 · LOT M4 · CONSTAT ⑤ · n°466 (classe A) — LE VERROU DU MOIS NE
//  JUGE QUE LE DÉBUT DE LA PÉRIODE, JAMAIS SA FIN.
//
//  LE CONSTAT, tel que BEFUNDE.jsonl l'inscrit (ligne 89, 12.10.2026, lot K7,
//  vérifié par la coordination) — ET LES LIGNES D'AUJOURD'HUI, parce que le
//  correctif n°465 du même lot est arrivé sur le socle entre-temps et a
//  DÉPLACÉ les deux appels (clause 546) :
//    · `bestaetigen` l.122, citée l.104 → `rechnungMonatVerriegelt(zrVon)` ;
//    · `zeitraumZuordnen` l.163, citée l.140 → `rechnungMonatVerriegelt(von)` ;
//    · et le garde lui-même réduit son argument au mois par `slice(0, 7)`
//      (l.80, inchangée), ce qui confirme qu'UN SEUL mois est jugé.
//  Le correctif n°465 ne touche pas ce constat : il fait passer le test de
//  RÉPÉTITION devant le verrou (un geste rejoué à l'identique n'écrit rien,
//  donc n'a rien à protéger) ; il ne donne pas la FIN de la période au garde.
//  La section ① le mesure dans les deux sens.
//  `bis` / `zrBis` ne sont jamais passés au garde. Une période qui COMMENCE
//  dans un mois ouvert et FINIT dans un mois clos passe donc les deux portes,
//  et de l'argent se rattache à un mois déjà arrêté.
//
//  CE BANC JOUE LE CONSTAT, IL NE LE RÉPARE PAS. Décision de Wilfrid du
//  12.10.2026 : resserrer ce verrou change ce que l'app REFUSE sur de
//  l'argent, donc la facturation d'une entreprise en service. Le constat est
//  traité APRÈS le LAUF 4. Ce banc est donc VERT en prouvant ce que l'app
//  ACCEPTE aujourd'hui — il documente, il ne corrige pas. Le jour où le
//  verrou se resserrera, ce sont les clauses ② et ③ qui tomberont, et elles
//  disent ce qu'il faudra écrire à la place.
//
//  LE GESTE DU DREHBUCH. Le 03.12 clôt novembre ; le 07.12, le LN-Manager
//  rattache une facture dont le Leistungszeitraum enjambe cette clôture
//  (28.10 → 30.11). Octobre est ouvert, novembre est CLOS.
//
//  MÉTHODE. Les deux portes sont JOUÉES sur le magasin en mémoire (MEM/DEMO),
//  jamais lues : on regarde ce que le sidecar contient APRÈS. Chaque règle a
//  son témoin contraire — une période qui COMMENCE dans le mois clos est
//  refusée avec son motif, sinon ce banc ne prouverait que l'absence de
//  garde, pas sa moitié manquante.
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
const { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } = await import("../../modules/ln/rechnungRepository.js");

const SRC = readFileSync(new URL("../../modules/ln/rechnungRepository.js", import.meta.url), "utf8");

/** Le 03.12 a clos NOVEMBRE. Octobre reste ouvert. */
const MONAT_ZU = "2026-11";
const MONAT_OFFEN = "2026-10";
/** Le Leistungszeitraum qui ENJAMBE la clôture : il commence en octobre. */
const ZR_VON = "2026-10-28";
const ZR_BIS = "2026-11-30";
/** La même période, mais commençant DANS le mois clos — le témoin contraire. */
const ZR_VON_ZU = "2026-11-05";

const NR = "RK-2026-77";
const KASTEN_OKT = "26.10-01.11.26|0";
const KASTEN_NOV = "23.11-29.11.26|0";
const AKTEUR = "LN-Management";

async function monatSchliessen(monat) {
  await S.sSet(ABSCHLUSS_KEY, { [monat]: { monat, status: "geschlossen",
    von: "Wilfrid", ts: "2026-12-03T17:00:00.000Z" } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

const sidecar = () => S.sGet(RECHNUNG_ZUORDNUNG_KEY, {});

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LES LIGNES D'AUJOURD'HUI (clause 546)
// ------------------------------------------------------------
describe("① n°466 · les trois lignes citées, relues dans le code d'aujourd'hui", () => {
  it("le garde juge `zrVon` et `von`, et réduit au mois par slice(0, 7) — les trois lignes se dérivent du contenu", () => {
    const l = SRC.split("\n");
    // BEFUNDE cite l.104 et l.140 ; les correctifs des 16 et 18.10 les ont
    // déplacées DEUX fois. 18.10 : un numéro de ligne cité appartient à une
    // branche — le banc dérive désormais les positions du contenu, et
    // n'affirme que l'EXISTENCE et l'ORDRE, qui sont le constat.
    const zBest = l.findIndex((z) => z.includes("const zuBest = await rechnungMonatVerriegelt(zrVon);"));
    const zZeit = l.findIndex((z) => z.includes("const zuZeitraum = await rechnungMonatVerriegelt(von);"));
    const zMon = l.findIndex((z) => z.includes('const m = String(datum || "").slice(0, 7);'));
    expect(zMon, "la réduction au mois a disparu").toBeGreaterThanOrEqual(0);
    expect(zBest, "le garde de bestaetigen a disparu").toBeGreaterThan(zMon);
    expect(zZeit, "le garde de zeitraumZuordnen a disparu").toBeGreaterThan(zBest);
  });

  it("le correctif n°465 est bien là : la RÉPÉTITION passe devant le verrou", () => {
    const i1 = SRC.indexOf("if (altBest && altBest.bestaetigt");
    const i2 = SRC.indexOf("const zuBest = await rechnungMonatVerriegelt(zrVon);");
    expect(i1).toBeGreaterThan(0);
    expect(i2).toBeGreaterThan(i1);          // l'inverse de l'ordre d'avant
    expect(SRC).toMatch(/n°465/);
    // Et il ne donne toujours pas la FIN au garde : le constat n°466 tient.
    expect(SRC).not.toMatch(/rechnungMonatVerriegelt\(zrBis\)/);
    expect(SRC).not.toMatch(/rechnungMonatVerriegelt\(bis\)/);
  });

  it("le garde n'est JAMAIS appelé avec la fin de la période", () => {
    // Tous les appels du fichier, et leur argument.
    const appels = [...SRC.matchAll(/rechnungMonatVerriegelt\(([^)]*)\)/g)]
      .map((m) => m[1].trim())
      .filter((a) => a !== "datum");           // la définition elle-même
    // TROIS appels, et pas un ne porte une FIN de période : les deux de
    // l'aller jugent le DÉBUT du Leistungszeitraum, et le troisième — celui
    // de `ablehnen` (l.210 aujourd'hui, l.186 avant le correctif n°465) — juge le mois du KASTEN, dérivé de sa clé.
    expect(appels).toEqual(["tag", "zrVon", "von"]); // 16.10 BUGS-947 (L09, tranche 2) : le mois du Kasten se derive de lnMonatAusKey — l appel au gabarit est remplace par l aide qui juge `tag` ; toujours AUCUNE fin de periode
    expect(appels.join(" ")).not.toMatch(/bis/i);
    // Et le garde ne prend qu'UN argument de date : il ne pourrait pas juger
    // deux mois même si on le voulait.
    expect(SRC).toMatch(/async function rechnungMonatVerriegelt\(datum\) \{/);
  });
});

// ------------------------------------------------------------
//  ② `bestaetigen` — LA PÉRIODE QUI ENJAMBE LA CLÔTURE PASSE
// ------------------------------------------------------------
describe("② bestaetigen : un Leistungszeitraum 28.10 → 30.11 avec novembre CLOS", () => {
  it("PASSE — et la fin, dans le mois arrêté, est écrite au sidecar", async () => {
    await monatSchliessen(MONAT_ZU);
    expect(await abschlussRepository.istGeschlossen(MONAT_OFFEN)).toBe(false);

    const r = await rechnungRepository.bestaetigen({
      key: KASTEN_OKT, nr: NR, betrag: 4800, akteur: AKTEUR,
      baustelle: "B01 Mainz", manuell: true, zrVon: ZR_VON, zrBis: ZR_BIS,
    });
    expect(r.rec.bestaetigt).toBe(true);
    expect(r.rec.zr_von).toBe(ZR_VON);
    expect(r.rec.zr_bis).toBe(ZR_BIS);
    // La fin tombe dans le mois clos, et personne ne l'a demandé au garde.
    expect(r.rec.zr_bis.slice(0, 7)).toBe(MONAT_ZU);
    expect((await sidecar())[KASTEN_OKT].zr_bis).toBe(ZR_BIS);
  });

  it("et l'acte part comme un geste ordinaire : trace et deux cloches", async () => {
    await monatSchliessen(MONAT_ZU);
    await rechnungRepository.bestaetigen({
      key: KASTEN_OKT, nr: NR, betrag: 4800, akteur: AKTEUR,
      baustelle: "B01 Mainz", manuell: true, zrVon: ZR_VON, zrBis: ZR_BIS,
    });
    const spur = (await verlaufListe()).filter((e) => e.aktion === "rechnung_manuell_zugeordnet");
    expect(spur).toHaveLength(1);
    expect(spur[0].details).toMatchObject({ von: ZR_VON, bis: ZR_BIS });
    expect(GESENDET.filter((n) => n.typ === "rechnung_zugeordnet").map((n) => n.an).sort())
      .toEqual(["dispo:chefin", "dispo:projektmanager"]);
    // Aucun refus n'a été écrit : rien ne dit qu'un mois était arrêté.
    expect((await verlaufListe()).some((e) =>
      /geschlossen/i.test(String(e.grund || "") + String(e.nachher || "")))).toBe(false);
  });

  it("TÉMOIN CONTRAIRE : la MÊME période commençant dans le mois clos est refusée, avec son motif", async () => {
    await monatSchliessen(MONAT_ZU);
    await expect(rechnungRepository.bestaetigen({
      key: KASTEN_NOV, nr: NR, betrag: 4800, akteur: AKTEUR,
      baustelle: "B01 Mainz", manuell: true, zrVon: ZR_VON_ZU, zrBis: ZR_BIS,
    })).rejects.toThrow(/Monat 2026-11 ist geschlossen/);
    expect((await sidecar())[KASTEN_NOV]).toBeUndefined();
  });

  it("TÉMOIN CONTRAIRE : sans Leistungszeitraum, il n'y a pas de mois à juger (et c'est voulu)", async () => {
    await monatSchliessen(MONAT_ZU);
    const r = await rechnungRepository.bestaetigen({
      key: KASTEN_NOV, nr: NR, betrag: 4800, akteur: AKTEUR,
      baustelle: "B01 Mainz", manuell: true,
    });
    expect(r.rec.bestaetigt).toBe(true);
    expect(r.rec.zeitraum).toBeUndefined();
    // L'en-tête du garde le dit (l.73-78) : « sans zeitraum, il n'y a pas de
    // mois à juger, et une absence de donnée n'est jamais une preuve de
    // faute ». Ce n'est donc pas la même question que celle du constat.
  });
});

// ------------------------------------------------------------
//  ③ `zeitraumZuordnen` — LE LOT ENTIER PASSE, NOVEMBRE COMPRIS
// ------------------------------------------------------------
describe("③ zeitraumZuordnen : le lot de Kästen qui enjambe la clôture", () => {
  it("PASSE — et des Kästen de NOVEMBRE reçoivent la Rechnungs-Nr", async () => {
    await monatSchliessen(MONAT_ZU);
    const { zuordnung } = await rechnungRepository.zeitraumZuordnen({
      keys: [KASTEN_OKT, KASTEN_NOV], nr: NR, betrag: 4800,
      von: ZR_VON, bis: ZR_BIS, akteur: AKTEUR,
      baustellen: ["B01 Mainz", "B07 Sontra"],
    });
    for (const k of [KASTEN_OKT, KASTEN_NOV]) {
      expect(zuordnung[k], k).toBeTruthy();
      expect(zuordnung[k].nr, k).toBe(NR);
      expect(zuordnung[k].bestaetigt, k).toBe(true);
      expect(zuordnung[k].zeitraum, k).toBe(true);
    }
    // Le Kasten de novembre est le mois arrêté lui-même.
    expect(KASTEN_NOV).toContain("11.26");
    const spur = (await verlaufListe()).filter((e) => e.aktion === "rechnung_zeitraum_zugeordnet");
    expect(spur).toHaveLength(1);
    expect(spur[0].details).toMatchObject({ nr: NR, von: ZR_VON, bis: ZR_BIS,
      anzahlBaustellen: 2 });
  });

  it("TÉMOIN CONTRAIRE : le même lot dont la période COMMENCE en novembre est refusé", async () => {
    await monatSchliessen(MONAT_ZU);
    await expect(rechnungRepository.zeitraumZuordnen({
      keys: [KASTEN_NOV], nr: NR, betrag: 4800,
      von: ZR_VON_ZU, bis: ZR_BIS, akteur: AKTEUR, baustellen: ["B01 Mainz"],
    })).rejects.toThrow(/Monat 2026-11 ist geschlossen/);
    expect(Object.keys(await sidecar())).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  ④ LE TROISIÈME APPEL — L'ALLER ET LE RETOUR NE JUGENT PAS LE MÊME MOIS
// ------------------------------------------------------------
describe("④ n°466 · sur le MÊME Kasten de novembre clos : poser passe, refuser est interdit", () => {
  it("`ablehnen` juge le mois du KASTEN (l.210) et refuse", async () => {
    await monatSchliessen(MONAT_ZU);
    await expect(rechnungRepository.ablehnen({
      key: KASTEN_NOV, nr: NR, betrag: 4800, akteur: AKTEUR,
      baustelle: "B01 Mainz", grund: "doppelt",
    })).rejects.toThrow(/Monat 2026-11 ist geschlossen/);
  });

  it("tandis que `bestaetigen` sur ce même Kasten, sans période, ÉCRIT", async () => {
    await monatSchliessen(MONAT_ZU);
    const r = await rechnungRepository.bestaetigen({
      key: KASTEN_NOV, nr: NR, betrag: 4800, akteur: AKTEUR,
      baustelle: "B01 Mainz", manuell: true,
    });
    expect(r.rec.bestaetigt).toBe(true);
    expect((await sidecar())[KASTEN_NOV].nr).toBe(NR);
    // C'est le motif ⑫ que la maison connaît (S30, 06.09 : « le retour est
    // mieux gardé que l'aller »), ici sur la même clé et le même argent :
    // l'aller ne demande le mois qu'à la période, le retour le demande au
    // Kasten. Les deux questions sont justes ; c'est de n'en poser qu'une à
    // chaque porte qui laisse passer.
  });
});

// ------------------------------------------------------------
//  ⑤ CE QU'IL FAUDRAIT ÉCRIRE — DIT, PAS FAIT
// ------------------------------------------------------------
describe("⑤ n°466 · la moitié manquante du verrou, nommée pour l'après-LAUF 4", () => {
  it("le garde, appelé À LA MAIN sur la FIN, refuserait — la règle existe déjà, seul l'appel manque", async () => {
    await monatSchliessen(MONAT_ZU);
    // On n'appelle pas le garde privé (il n'est pas exporté) : on pose sa
    // question à sa source, `abschlussRepository.istGeschlossen`, sur le mois
    // de la FIN. Elle répond oui. Rien d'autre ne manque qu'un second appel
    // à l.104 et à l.140 — par exemple
    // `await rechnungMonatVerriegelt(zrBis)`.
    expect(await abschlussRepository.istGeschlossen(ZR_BIS.slice(0, 7))).toBe(true);
    expect(await abschlussRepository.istGeschlossen(ZR_VON.slice(0, 7))).toBe(false);
  });
});
