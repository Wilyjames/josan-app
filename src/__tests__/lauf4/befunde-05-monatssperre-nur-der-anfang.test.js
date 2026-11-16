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
//  CE BANC JOUE LE CONSTAT, IL NE LE RÉPARE PAS. Décision de Proprietaire du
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
//
//  28.10.2026 · EXT-05b — LE CONSTAT EST TRANCHÉ PAR L'INHABER, ET CE BANC EST
//  ADAPTÉ (daté, clause par clause). Inhaber-Entscheid du 28.10.2026
//  (Koordinator PR #6) : « Eine Rechnung darf auch einem abgeschlossenen
//  Lohnmonat zugeordnet (bestätigt) werden, denn die Rechnung ändert keinen
//  Lohn. Der Vorgang wird im Verlauf vermerkt („nach Abschluss zugeordnet“).
//  `ablehnen` und `aufheben` folgen derselben Regel. » Il n'y a donc plus de
//  verrou à resserrer : les quatre portes ÉCRIVENT dans le mois clos, et elles
//  NOTENT chaque mois de paie clos qu'elles touchent — le DÉBUT, la FIN et le
//  mois du Kasten (`geschlosseneMonate(zrVon, zrBis, tagVonKey(key))`). La
//  moitié manquante du n°466 (la FIN) est désormais lue, pour le Vermerk.
//  Les témoins contraires « refusé avec son motif » deviennent « passe, et
//  noté » ; ce qu'ils prouvaient avant est rappelé à chaque clause.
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
    von: "Proprietaire", ts: "2026-12-03T17:00:00.000Z" } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

const sidecar = () => S.sGet(RECHNUNG_ZUORDNUNG_KEY, {});

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LES LIGNES D'AUJOURD'HUI (clause 546)
// ------------------------------------------------------------
describe("① n°466 · les trois lignes citées, relues dans le code d'aujourd'hui", () => {
  it("le lecteur juge `zrVon`/`zrBis` et `von`/`bis`, et réduit au mois par slice(0, 7) — les trois lignes se dérivent du contenu", () => {
    const l = SRC.split("\n");
    // BEFUNDE cite l.104 et l.140 ; les correctifs des 16 et 18.10 les ont
    // déplacées DEUX fois. 18.10 : un numéro de ligne cité appartient à une
    // branche — le banc dérive désormais les positions du contenu, et
    // n'affirme que l'EXISTENCE et l'ORDRE, qui sont le constat.
    // 28.10.2026 · EXT-05b — les trois lignes d'aujourd'hui : le garde est
    // devenu le lecteur du Vermerk (`geschlosseneMonate`), et il reçoit la FIN.
    // 28.10.2026 (2) · EXT-05b, Abgleich — les arguments se lisent par
    // `monateZwischen` (tous les mois de la période) et `tageDesKastens` (les
    // jours du Kasten) : mesuré sur VT2609, le lundi de la semaine 30.11–06.12
    // notait novembre pour un Kasten qui ne travaille qu'en décembre.
    const zBest = l.findIndex((z) => z.includes("const zuBest = await geschlosseneMonate(...monateZwischen(zrVon, zrBis), ...tageDesKastens(key, tage));"));
    const zZeit = l.findIndex((z) => z.includes("const zuZeitraum = await geschlosseneMonate(...(von || bis ? monateZwischen(von, bis) : keys.map((k) => tagVonKey(k))));"));
    const zMon = l.findIndex((z) => z.includes('tage.map((t) => String(t || "").slice(0, 7))'));
    expect(zMon, "la réduction au mois a disparu").toBeGreaterThanOrEqual(0);
    expect(zBest, "le garde de bestaetigen a disparu").toBeGreaterThan(zMon);
    expect(zZeit, "le garde de zeitraumZuordnen a disparu").toBeGreaterThan(zBest);
  });

  it("le correctif n°465 est bien là : la RÉPÉTITION passe devant le verrou", () => {
    const i1 = SRC.indexOf("if (altBest && altBest.bestaetigt");
    const i2 = SRC.indexOf("const zuBest = await geschlosseneMonate(");
    expect(i1).toBeGreaterThan(0);
    expect(i2).toBeGreaterThan(i1);          // l'inverse de l'ordre d'avant
    expect(SRC).toMatch(/n°465/);
    // 28.10.2026 · EXT-05b — avant : « il ne donne toujours pas la FIN au
    // garde » (not.toMatch zrBis / bis). Depuis l'Inhaber-Entscheid, la FIN
    // est lue — pour le Vermerk, plus pour un refus.
    // 28.10.2026 (2) · Abgleich : la FIN passe par `monateZwischen` (le mois du
    // milieu d'une période sur trois mois compte aussi).
    expect(SRC).toMatch(/geschlosseneMonate\(\.\.\.monateZwischen\(zrVon, zrBis\)/);
    expect(SRC).toMatch(/monateZwischen\(von, bis\)/);
    expect(SRC).not.toMatch(/rechnungMonatVerriegelt/);
  });

  // 28.10.2026 · EXT-05b — CLAUSE INVERSÉE, datée (Inhaber-Entscheid). Avant :
  // « le garde n'est JAMAIS appelé avec la fin de la période » — trois appels
  // ["tag", "zrVon", "von"], aucun `bis`, un seul argument de date. Aujourd'hui
  // le lecteur prend PLUSIEURS jours, et les deux portes de l'aller lui
  // donnent la FIN.
  //
  // 28.10.2026 (2) · EXT-05b, Abgleich — CLAUSE ADAPTÉE, datée. Le Kasten se dit
  // par SES JOURS (`tageDesKastens`, le lundi seulement à défaut) aux quatre
  // portes d'un Kasten ; le lot par sa période (ses Kästen sont, par
  // construction, ceux dont un jour y tombe : hooks.js#baustellenImZeitraum),
  // par ses Kästen sans période. `aufheben` lit aussi la période de la
  // Zuordnung qui se détache. L'extraction lit l'appel jusqu'à la fin de sa
  // ligne (les arguments portent eux-mêmes des parenthèses).
  it("le lecteur reçoit la fin de la période aux deux portes de l'aller, et le Kasten partout", () => {
    const appels = [...SRC.matchAll(/await geschlosseneMonate\((.*)\);$/gm)].map((m) => m[1].trim());
    expect(appels).toEqual([
      "...monateZwischen(zrVon, zrBis), ...tageDesKastens(key, tage)",
      "...(von || bis ? monateZwischen(von, bis) : keys.map((k) => tagVonKey(k)))",
      "...tageDesKastens(key, tage)", "...tageDesKastens(key, tage)",
      "...monateZwischen(alt.zr_von, alt.zr_bis), ...tageDesKastens(key, tage)",
      // 14.11.2026 · TRAIN 41 · P3 P40 (F-PLAN-08) — RÉÉCRITURE DÉCLARÉE : une 5e porte,
      // `zuruecksetzen` (le retour arrière quand le plan refuse), lit la période de l'état
      // qu'elle REMET et le Kasten par ses jours — la même règle que `aufheben` ci-dessus.
      "...monateZwischen(vorher && vorher.zr_von, vorher && vorher.zr_bis), ...tageDesKastens(key, tage)"]);
    expect(SRC).toMatch(/async function geschlosseneMonate\(\.\.\.tage\) \{/);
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
    // La fin tombe dans le mois clos. 28.10.2026 · EXT-05b — avant : « et
    // personne ne l'a demandé au garde ». Depuis l'Inhaber-Entscheid, la
    // Zuordnung NOTE ce mois.
    expect(r.rec.zr_bis.slice(0, 7)).toBe(MONAT_ZU);
    expect((await sidecar())[KASTEN_OKT].zr_bis).toBe(ZR_BIS);
    expect(r.rec.nach_abschluss).toEqual([MONAT_ZU]);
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
    // Aucun refus n'a été écrit. 28.10.2026 · EXT-05b — avant : « rien ne dit
    // qu'un mois était arrêté ». Depuis l'Inhaber-Entscheid, le Verlauf le dit.
    expect((await verlaufListe()).some((e) =>
      /geschlossen/i.test(String(e.grund || "") + String(e.nachher || "")))).toBe(false);
    expect(spur[0].details).toMatchObject({ nachAbschluss: [MONAT_ZU], vermerk: "nach Abschluss zugeordnet" });
  });

  // 28.10.2026 · EXT-05b (Inhaber-Entscheid) — avant : refusée, rien au sidecar.
  it("TÉMOIN : la MÊME période commençant dans le mois clos passe aussi, et elle est notée", async () => {
    await monatSchliessen(MONAT_ZU);
    const r = await rechnungRepository.bestaetigen({
      key: KASTEN_NOV, nr: NR, betrag: 4800, akteur: AKTEUR,
      baustelle: "B01 Mainz", manuell: true, zrVon: ZR_VON_ZU, zrBis: ZR_BIS,
    });
    expect((await sidecar())[KASTEN_NOV]).toMatchObject({ nr: NR, bestaetigt: true });
    expect(r.rec.nach_abschluss).toEqual([MONAT_ZU]);
  });

  it("TÉMOIN CONTRAIRE : sans Leistungszeitraum, il n'y a pas de mois à juger (et c'est voulu)", async () => {
    await monatSchliessen(MONAT_ZU);
    const r = await rechnungRepository.bestaetigen({
      key: KASTEN_NOV, nr: NR, betrag: 4800, akteur: AKTEUR,
      baustelle: "B01 Mainz", manuell: true,
    });
    expect(r.rec.bestaetigt).toBe(true);
    expect(r.rec.zeitraum).toBeUndefined();
    // L'en-tête du garde le disait : « sans zeitraum, il n'y a pas de mois à
    // juger ». 28.10.2026 · EXT-05b — c'était la porte du Vorschlag 1:1, qui
    // entrait STILL dans un mois clos. Depuis l'Inhaber-Entscheid, le mois
    // vient du KASTEN (le lundi de sa semaine, S161-1), et il est noté.
    expect(r.rec.nach_abschluss).toEqual([MONAT_ZU]);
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
    // 28.10.2026 · EXT-05b (Inhaber-Entscheid) : le lot NOTE novembre clos.
    expect(spur[0].details).toMatchObject({ nachAbschluss: [MONAT_ZU], vermerk: "nach Abschluss zugeordnet" });
    expect(zuordnung[KASTEN_NOV].nach_abschluss).toEqual([MONAT_ZU]);
  });

  // 28.10.2026 · EXT-05b (Inhaber-Entscheid) — avant : refusé, sidecar vide.
  it("TÉMOIN : le même lot dont la période COMMENCE en novembre passe aussi, noté", async () => {
    await monatSchliessen(MONAT_ZU);
    const { zuordnung } = await rechnungRepository.zeitraumZuordnen({
      keys: [KASTEN_NOV], nr: NR, betrag: 4800,
      von: ZR_VON_ZU, bis: ZR_BIS, akteur: AKTEUR, baustellen: ["B01 Mainz"],
    });
    expect(zuordnung[KASTEN_NOV]).toMatchObject({ nr: NR, bestaetigt: true, nach_abschluss: [MONAT_ZU] });
  });
});

// ------------------------------------------------------------
//  ④ LE TROISIÈME APPEL — L'ALLER ET LE RETOUR NE JUGENT PAS LE MÊME MOIS
// ------------------------------------------------------------
// 28.10.2026 · EXT-05b — avant : « poser passe, refuser est interdit » (le
// motif ⑫, le retour mieux gardé que l'aller). L'Inhaber-Entscheid fait suivre
// la MÊME règle aux deux sens : les deux passent, les deux notent le mois.
describe("④ n°466 · sur le MÊME Kasten de novembre clos : poser et refuser passent, tous deux notés", () => {
  it("`ablehnen` juge le mois du KASTEN, passe et le note", async () => {
    await monatSchliessen(MONAT_ZU);
    const r = await rechnungRepository.ablehnen({
      key: KASTEN_NOV, nr: NR, betrag: 4800, akteur: AKTEUR,
      baustelle: "B01 Mainz", grund: "doppelt",
    });
    expect(r.rec).toMatchObject({ abgelehnt: true, nach_abschluss: [MONAT_ZU] });
  });

  it("tandis que `bestaetigen` sur ce même Kasten, sans période, ÉCRIT", async () => {
    await monatSchliessen(MONAT_ZU);
    const r = await rechnungRepository.bestaetigen({
      key: KASTEN_NOV, nr: NR, betrag: 4800, akteur: AKTEUR,
      baustelle: "B01 Mainz", manuell: true,
    });
    expect(r.rec.bestaetigt).toBe(true);
    expect((await sidecar())[KASTEN_NOV].nr).toBe(NR);
    expect(r.rec.nach_abschluss, "28.10.2026 : l'aller lit maintenant le Kasten, comme le retour").toEqual([MONAT_ZU]);
    // C'était le motif ⑫ que la maison connaît (S30, 06.09 : « le retour est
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
