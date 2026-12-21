// ============================================================
//  Z4 — LES TROIS VIEILLES PLUMES PASSENT PAR LES PORTES.
//  29.09.2026 · phase C bis, clause 226 : « les écritures passent par les
//  commandes du repository ».
//
//  CE QUE CE BANC MESURE, ET POURQUOI IL EXISTE.
//
//  `setIst`, `setAnwesen` et `mutiereAnwesen` (src/legacy/App.jsx) écrivaient
//  `state:ist` et `state:anwesen` par `sSet` NU : pas de garde de droit
//  nommée, pas de ligne de Verlauf, pas de serrure de mois clos, pas de
//  provenance. Z1 a posé les sept commandes qui tiennent ces cinq règles, et
//  personne ne les appelait — [[le-declencheur-manquant]], mot pour mot.
//
//  Z4 branche l'appel. La traduction « une clé d'hier → une identité de Z1 »
//  ne pouvait PAS vivre dans App.jsx : une règle écrite dans un fichier de
//  seize mille lignes n'a pas de banc, donc pas de preuve. Elle vit dans
//  `einbindung.js`, et ce fichier-ci la joue — aux deux étages.
//
//  ÉTAGE UNITÉ : ce que le module DÉCIDE, sans magasin ni réseau. Les trois
//  silences qu'il ne confond pas, les deux portes de la présence, et la borne
//  « une case changée, pas vingt ».
//
//  ÉTAGE CHAÎNE : ce que l'ordre FAIT, mesuré DANS le magasin par un faux
//  serveur (MEM) — jamais par le retour de la fonction
//  ([[un-bouton-qui-ouvre-une-question]]). La chaîne entière est jouée :
//     carte d'hier → différence → ordre → commande de Z1 → magasin relu.
//
//  ET L'ÉGALITÉ, qui est le cœur : ce que la porte écrit dans `state:anwesen`
//  et `state:ist` doit être CE QUE LA PLUME D'HIER Y ÉCRIVAIT — sinon la
//  Präsenz-Kontrolle, le board et la paie liraient autre chose du jour au
//  lendemain. Le gain n'est pas la valeur : c'est ce qui l'accompagne (droit,
//  trace, serrure, provenance).
//
//  DONNÉES INVENTÉES ET DITES TELLES : chantier « Z4-PRÜFSTAND Gleis 4 »,
//  semaine du 21.09.2026, trois noms de fantaisie. Rien de personnel n'entre.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { emptyBlock } from "../../../lib/woche.js";
import { eKey } from "../adapter.js";
import { zeitbefundRepository } from "../repository.js";
import {
  einsatzFinden, ortAus, anwesenAuftrag, istAuftrag, anwesenWert,
  karteUnterschied, einzelneAenderung, FAHRT_STATUS,
  OHNE_SCHLUESSEL, OHNE_WOCHEN, OHNE_EINSATZ, OHNE_ZEITBEFUND_STATUS,
} from "../einbindung.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21).toISOString();
const MONTAG_ISO = "2026-09-21";
const SID = "S-Z4-0001";
const BAUSTELLE = "Z4-PRÜFSTAND Gleis 4";
const NORA = "Nora Falkenbach";
const TOMASZ = "Tomasz Wierzbicki";
const SELIN = "Selin Aydemir";
const ERFUNDEN = [NORA, TOMASZ, SELIN];

/** Une semaine inventée : trois personnes, le lundi, sur un seul Kasten.
 *  Le `sid` est POSÉ dans le plan — sans lui, `ortAus` rendrait "" et le banc
 *  mesurerait un décor au lieu d'une identité. */
function woche() {
  const b = emptyBlock();
  b.titles[0] = BAUSTELLE;
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:00", kunde: "Prüfkunde",
    anr: "A-0004", sid: SID };
  b.pers = ERFUNDEN.map((nom) => ({
    perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d === 0 ? "150 SA" : "",
      gemeldet: d === 0 ? nom : "", abgerechnet: "", auto: "" })),
  }));
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}
const W = woche();
const WOCHEN = [W];
const K_NORA = eKey(TAG, 0, 0, 0);
const K_TOMASZ = eKey(TAG, 0, 0, 1);
const K_SELIN = eKey(TAG, 0, 0, 2);

const anwesen = () => sGet("state:anwesen", {});
const istZeiten = () => sGet("state:ist", {});
const sidecar = () => sGet("state:zeitbefunde", {});
const eventlog = () => sGet("state:eventlog", []);

/** Le monde de départ, posé DANS le magasin — jamais passé à la main. */
async function weltPosen() {
  await sSet("state:anwesen", {
    [K_TOMASZ]: { st: "abwesend", grund: "Krank (AU)",
      ts: "2026-09-21T09:34:00.000Z", name: TOMASZ },
  });
  await sSet("state:ist", {});
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null);
  setSchreibRechteAktuell(null);
  await weltPosen();
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

// ============================================================
//  ① UNITÉ — RETROUVER LA CASE, OU DIRE POURQUOI ON NE PEUT PAS.
// ============================================================
describe("Z4 ① une clé d'hier se retrouve, ou son silence se nomme", () => {
  it("la clé d'un Einsatz planifié rend sa semaine et son Einsatz", () => {
    const t = einsatzFinden(WOCHEN, K_TOMASZ);
    expect(t, "la case existe dans la semaine chargée").toBeTruthy();
    expect(t.e.name).toBe(TOMASZ);
    expect(t.week.tag).toBe(TAG);
  });

  it("une clé inconnue rend null — et ce null n'est pas le même que l'autre", () => {
    expect(einsatzFinden(WOCHEN, TAG + "_9_9_9")).toBe(null);
    expect(einsatzFinden(null, K_NORA), "aucune semaine chargée").toBe(null);
    expect(einsatzFinden(WOCHEN, ""), "aucune clé").toBe(null);
  });

  it("`ortAus` rend l'identité COMPLÈTE que les commandes de Z1 demandent", () => {
    const o = ortAus(WOCHEN, K_NORA);
    expect(o.sid, "le sid vient du plan, il n'est pas fabriqué").toBe(SID);
    expect(o.tag).toBe(MONTAG_ISO);
    expect(o.person).toEqual({ name: NORA, maId: null });
    expect(o.ort).toEqual({ weekTag: TAG, bi: 0, d: 0, pi: 0 });
    expect(o.baustelle).toBe(BAUSTELLE);
  });

  it("une semaine SANS sid ne s'en invente pas un", () => {
    const sans = woche();
    delete sans.blocks[0].days[0].sid;
    expect(ortAus([sans], K_NORA).sid,
      "un identifiant inventé se rangerait et ne retrouverait rien").toBe("");
  });

  it("`anwesenWert` lit les DEUX formes du magasin, et garde null pour null", () => {
    expect(anwesenWert(null), "un magasin muet ne se lit pas « anwesend »").toBe(null);
    expect(anwesenWert("anwesend").st, "l'entrée ancienne est une chaîne nue").toBe("anwesend");
    expect(anwesenWert({ st: "abwesend", grund: "Krank" }).grund).toBe("Krank");
  });
});

// ============================================================
//  ② UNITÉ — LES TROIS SILENCES, NOMMÉS SÉPARÉMENT.
//
//  Un seul motif pour trois causes serait pire que pas de motif : celui qui
//  le lit ne saurait pas s'il doit charger une semaine, corriger une clé ou
//  laisser faire ([[refus-motif-obligatoire]]).
// ============================================================
describe("Z4 ② trois silences, trois motifs", () => {
  it("sans clé, sans semaine, sans Einsatz : trois refus distincts", () => {
    expect(anwesenAuftrag({ wochen: WOCHEN, id: "", wert: { st: "anwesend" } }).fehlt)
      .toBe(OHNE_SCHLUESSEL);
    expect(anwesenAuftrag({ wochen: null, id: K_NORA, wert: { st: "anwesend" } }).fehlt)
      .toBe(OHNE_WOCHEN);
    expect(anwesenAuftrag({ wochen: WOCHEN, id: TAG + "_9_9_9", wert: { st: "anwesend" } }).fehlt)
      .toBe(OHNE_EINSATZ);
    // …et les trois textes diffèrent vraiment.
    expect(new Set([OHNE_SCHLUESSEL, OHNE_WOCHEN, OHNE_EINSATZ]).size).toBe(3);
  });

  it("les trois statuts de DÉPLACEMENT restent à l'ancienne plume, et le disent", () => {
    for (const st of FAHRT_STATUS) {
      const a = anwesenAuftrag({ wochen: WOCHEN, id: K_NORA, wert: { st } });
      expect(a.fehlt, `« ${st} » n'est ni une présence ni une absence`)
        .toBe(OHNE_ZEITBEFUND_STATUS);
      expect(a.befehl, "…et aucune commande n'est préparée").toBeUndefined();
    }
  });

  it("TÉMOIN POSITIF : les trois statuts que Z1 connaît, eux, passent", () => {
    for (const st of ["anwesend", "abwesend", "offen"]) {
      const wert = st === "abwesend" ? { st, grund: "Krank (AU)" } : { st };
      const a = anwesenAuftrag({ wochen: WOCHEN, id: K_NORA, wert });
      expect(a.fehlt, `« ${st} » est un statut du Zeitbefund`).toBeUndefined();
      expect(a.befehl).toBe("qualifizieren");
    }
  });

  it("une valeur effacée (null) vaut « offen » — pas un refus, pas un « anwesend »", () => {
    const a = anwesenAuftrag({ wochen: WOCHEN, id: K_NORA, wert: null });
    expect(a.befehl).toBe("qualifizieren");
    expect(a.args.status).toBe("offen");
  });
});

// ============================================================
//  ③ UNITÉ — DEUX PORTES POUR LA PRÉSENCE, ET LE CHOIX N'EST PAS DE CONFORT.
// ============================================================
describe("Z4 ③ le Sakra MELDE, l'Einsatzleitung QUALIFIE", () => {
  it("`von:\"sakra\"` mène à `melden`, avec son équipe et son jour", () => {
    const a = anwesenAuftrag({ wochen: WOCHEN, id: K_TOMASZ,
      wert: { st: "abwesend", von: "sakra", name: NORA },
      heute: MONTAG_ISO, melderTeam: BAUSTELLE });
    expect(a.befehl).toBe("melden");
    expect(a.args.schichtTeam, "l'équipe vient du PLAN, pas de l'appelant").toBe(BAUSTELLE);
    expect(a.args.melderTeam).toBe(BAUSTELLE);
    expect(a.args.heute).toBe(MONTAG_ISO);
  });

  it("le motif n'est JAMAIS recopié vers `melden` — la porte le reconduit seule", () => {
    const a = anwesenAuftrag({ wochen: WOCHEN, id: K_TOMASZ,
      wert: { st: "abwesend", von: "sakra", grund: "Krank (AU)" } });
    expect(a.args.grund,
      "un motif passé à `melden` la ferait refuser (SAKRA_QUALIFIZIERT_NICHT)").toBe("");
  });

  it("sans `von`, c'est `qualifizieren`, et le motif de l'appelant voyage", () => {
    const a = anwesenAuftrag({ wochen: WOCHEN, id: K_TOMASZ,
      wert: { st: "abwesend", grund: "unentschuldigt · nicht erschienen" },
      akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
    expect(a.befehl).toBe("qualifizieren");
    expect(a.args.grund).toBe("unentschuldigt · nicht erschienen");
    expect(a.args.akteur).toBe("Einsatzleitung (erfunden)");
    expect(a.args.rolle).toBe("einsatzleiter");
  });
});

// ============================================================
//  ④ UNITÉ — LES HEURES RÉELLES, ET LE NET DU PLAN QU'ON N'INVENTE PAS.
// ============================================================
describe("Z4 ④ l'ordre des heures porte ce que la case sait, et rien de plus", () => {
  it("von, bis, la marque tranchée et le net du plan", () => {
    const a = istAuftrag({ wochen: WOCHEN, id: K_NORA,
      wert: { von: "06:00", bis: "14:40", st: "ok" },
      akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
    expect(a.befehl).toBe("istSetzen");
    expect(a.args.von).toBe("06:00");
    expect(a.args.bis).toBe("14:40");
    expect(a.args.abgleich, "`st` de la case est la marque tranchée de Z1").toBe("ok");
    expect(a.args.planNetto, "le net vient de l'Einsatz quand la case n'en porte pas")
      .toBe(ortAus(WOCHEN, K_NORA).planNetto);
  });

  it("une case vidée passe von/bis à \"\" — c'est un effacement, pas un refus", () => {
    const a = istAuftrag({ wochen: WOCHEN, id: K_NORA, wert: null });
    expect(a.befehl).toBe("istSetzen");
    expect(a.args.von).toBe("");
    expect(a.args.bis).toBe("");
  });

  it("une pause absente reste `null` — jamais 0", () => {
    const a = istAuftrag({ wochen: WOCHEN, id: K_NORA, wert: { von: "06:00", bis: "14:00" } });
    expect(a.args.pause, "0 se lirait « aucune pause mesurée »").toBe(null);
  });
});

// ============================================================
//  ⑤ UNITÉ — CE QUI A CHANGÉ, ET LA BORNE DES VINGT CASES.
// ============================================================
describe("Z4 ⑤ une case changée, pas vingt", () => {
  it("`karteUnterschied` rend null quand il n'a pas pu comparer — jamais []", () => {
    expect(karteUnterschied(null, { a: 1 }),
      "« pas de carte de départ » n'est pas « rien n'a changé »").toBe(null);
    expect(karteUnterschied({ a: 1 }, null)).toBe(null);
    // TÉMOIN POSITIF : deux cartes vraies et identiques rendent bien [].
    expect(karteUnterschied({ a: 1 }, { a: 1 })).toEqual([]);
  });

  it("une case posée, une case changée, une case retirée", () => {
    const d = karteUnterschied({ a: { st: "anwesend" }, b: { st: "offen" } },
      { a: { st: "anwesend" }, b: { st: "abwesend" }, c: { st: "anwesend" } });
    expect(d.map((x) => x.id).sort()).toEqual(["b", "c"]);
    const weg = karteUnterschied({ a: 1 }, {});
    expect(weg.length).toBe(1);
    expect(weg[0].wert, "une case retirée vaut null, pas undefined").toBe(null);
  });

  it("`einzelneAenderung` ne rend une case que quand il y en a EXACTEMENT une", () => {
    expect(einzelneAenderung({ a: 1 }, { a: 2 }).id).toBe("a");
    expect(einzelneAenderung({ a: 1 }, { a: 1 }), "rien n'a bougé").toBe(null);
    expect(einzelneAenderung({ a: 1, b: 1 }, { a: 2, b: 2 }),
      "deux cases : une restauration ou un semis, pas une saisie").toBe(null);
    expect(einzelneAenderung(null, { a: 1 })).toBe(null);
  });
});

// ============================================================
//  ⑥ CHAÎNE — L'ORDRE JOUÉ, MESURÉ DANS LE MAGASIN.
// ============================================================
describe("Z4 ⑥ la chaîne entière : carte d'hier → différence → porte → magasin", () => {
  it("une présence qualifiée arrive dans `state:anwesen` AVEC sa trace", async () => {
    setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
    const vorher = await anwesen();
    const nachher = { ...vorher, [K_SELIN]: { st: "anwesend", name: SELIN } };
    const einzeln = einzelneAenderung(vorher, nachher);
    expect(einzeln.id).toBe(K_SELIN);

    const a = anwesenAuftrag({ wochen: WOCHEN, id: einzeln.id, wert: einzeln.wert,
      akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
    await zeitbefundRepository[a.befehl](a.args);

    const A = await anwesen();
    expect(A[K_SELIN].st, "la case est dans le magasin d'hier — les lecteurs la voient")
      .toBe("anwesend");
    expect(A[K_TOMASZ].grund, "et la qualification du voisin n'a pas bougé").toBe("Krank (AU)");
    const log = await eventlog();
    expect(log.some((e) => e.aktion === "zeitbefund_qualifiziert"),
      "ce que la plume d'hier n'écrivait PAS : une ligne de Verlauf").toBe(true);
  });

  it("les heures arrivent dans `state:ist`, et leur PROVENANCE dans le sidecar", async () => {
    setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
    const vorher = await istZeiten();
    const nachher = { ...vorher, [K_NORA]: { von: "06:00", bis: "14:40", st: "ok" } };
    const einzeln = einzelneAenderung(vorher, nachher);
    const a = istAuftrag({ wochen: WOCHEN, id: einzeln.id, wert: einzeln.wert,
      akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
    await zeitbefundRepository.istSetzen(a.args);

    const I = await istZeiten();
    expect(I[K_NORA], "ÉGALITÉ : la valeur est celle que la plume d'hier écrivait")
      .toMatchObject({ von: "06:00", bis: "14:40", st: "ok" });
    const Z = await sidecar();
    const eintrag = Object.values(Z)[0];
    expect(eintrag.quellen.ist.kanal,
      "ce que la plume d'hier ne savait PAS dire : d'où vient cette valeur")
      .toBe("einsatzleiter");
    expect(eintrag.quellen.ist.wer).toBe("Einsatzleitung (erfunden)");
  });

  it("la Meldung du Sakra RECONDUIT le motif que l'Einsatzleitung a consigné", async () => {
    setVerlaufAkteur({ name: NORA, drole: "mitarbeiter" });
    const a = anwesenAuftrag({ wochen: WOCHEN, id: K_TOMASZ,
      wert: { st: "abwesend", von: "sakra", name: NORA },
      akteur: NORA, rolle: "mitarbeiter", heute: MONTAG_ISO, melderTeam: BAUSTELLE });
    expect(a.befehl).toBe("melden");
    await zeitbefundRepository.melden(a.args);

    const A = await anwesen();
    expect(A[K_TOMASZ].grund,
      "S05 · KONF2 ④ : l'homme qu'on plaint ne redevient pas l'homme qu'on sanctionne")
      .toBe("Krank (AU)");
    expect(A[K_TOMASZ].st).toBe("abwesend");
  });

  it("le Sakra d'un AUTRE chantier est refusé — et la case ne bouge pas", async () => {
    setVerlaufAkteur({ name: SELIN, drole: "mitarbeiter" });
    const a = anwesenAuftrag({ wochen: WOCHEN, id: K_TOMASZ,
      wert: { st: "anwesend", von: "sakra", name: SELIN },
      akteur: SELIN, rolle: "mitarbeiter", heute: MONTAG_ISO,
      melderTeam: "Z4-PRÜFSTAND Gleis 9" });
    await expect(zeitbefundRepository.melden(a.args)).rejects.toThrow(/eigene Team|anderen Baustelle/);
    expect((await anwesen())[K_TOMASZ].st, "rien n'a traversé le refus").toBe("abwesend");
  });

  it("UN MOIS CLOS REFUSE CE QUI PASSAIT HIER SANS RIEN DEMANDER", async () => {
    await sSet("state:monatsabschluss", { "2026-09": { status: "geschlossen",
      ts: "2026-10-01T08:00:00.000Z", akteur: "Lohn (erfunden)" } });
    setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
    const a = istAuftrag({ wochen: WOCHEN, id: K_NORA,
      wert: { von: "06:00", bis: "15:00", st: "ok" },
      akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
    // Le motif est ÉPINGLÉ : `rejects.toThrow()` nu passerait aussi pour un
    // argument mal formé, et le banc commenterait alors un désastre
    // ([[un-pass-qui-commente-le-desastre]]). C'est la phrase de
    // `korrekturPruefen` (§5.2) qu'on attend, et elle seule.
    await expect(zeitbefundRepository.istSetzen(a.args)).rejects.toThrow(/Profil|Grund/);
    expect(await istZeiten(), "la serrure du mois vaut enfin pour cette saisie-là").toEqual({});
  });

  it("TÉMOIN POSITIF : le même geste, mois OUVERT, passe et se range", async () => {
    setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
    const a = istAuftrag({ wochen: WOCHEN, id: K_NORA,
      wert: { von: "06:00", bis: "15:00", st: "ok" },
      akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
    await zeitbefundRepository.istSetzen(a.args);
    expect((await istZeiten())[K_NORA].bis).toBe("15:00");
  });

  it("UN PROFIL SANS LE DOMAINE EST REFUSÉ — ce que `sSet` nu ne savait pas faire", async () => {
    setVerlaufAkteur({ name: "Material (erfunden)", drole: "material" });
    const a = anwesenAuftrag({ wochen: WOCHEN, id: K_SELIN, wert: { st: "anwesend" },
      akteur: "Material (erfunden)", rolle: "material" });
    await expect(zeitbefundRepository.qualifizieren(a.args)).rejects.toThrow(/Berechtigung/);
    expect((await anwesen())[K_SELIN], "rien n'a traversé la garde").toBeUndefined();
  });
});

// ============================================================
//  Z4 ⑦ — LES CINQ PORTES PORTENT UNE ANCRE, ET LA RECETTE PEUT VISER.
//
//  Clause 232 : « tout écran que tu livres porte des ancres stables
//  (data-anker ou id sur chaque zone et chaque geste) ». Les cinq entrées de
//  la Zeiterfassung sont des GESTES : on clique un onglet pour l'ouvrir.
//
//  POURQUOI CE BANC EXISTE. Sans lui, les ancres vivent dans le JSX et rien
//  ne les tient : la recette que l'intégrateur enregistre au registre des 191
//  pages (F7) viserait un attribut que le prochain remaniement peut retirer
//  sans un rouge. Une recette qui ne vise plus rien ne rougit pas — elle
//  cesse de mesurer, ce qui est pire [[un-pass-qui-commente-le-desastre]].
//
//  ET ELLES NE SE VISENT PAS PAR LEUR LIBELLÉ. « Zeiterfassung », « Präsenz »
//  passent par `tt()` : en turc ou en polonais le mot change, et une recette
//  bâtie sur lui ne trouve plus son bouton. L'ancre, elle, ne se traduit pas
//  (digue n°337, vue de l'autre côté).
// ============================================================
describe("Z4 ⑦ les cinq portes de la Zeiterfassung sont visables", () => {
  const lire = (p) => readFileSync(new URL(p, import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const APP = quelle();
  const LNV = lire("../../ln/components/LnManagementView.jsx");

  /** Chaque porte : son ancre, le fichier qui la porte, et son nom d'écran. */
  const PORTES = [
    { anker: "df-volet-zeit", src: () => APP, nom: "Durchführung" },
    { anker: "abw-volet-zeit", src: () => APP, nom: "Abwesenheiten" },
    { anker: "lm-volet-zeit", src: () => APP, nom: "Lohn-Monat" },
    { anker: "ma-sakra-zeit", src: () => APP, nom: "Sakra-Mappe" },
    { anker: "ln-volet-praesenz", src: () => LNV, nom: "LN · Präsenz" },
  ];

  it("l'instrument lit bien les deux écrans — sinon tout ce qui suit est vert pour rien", () => {
    // Le garde-fou du garde-fou : deux fichiers vides rendraient les
    // `toContain` ci-dessous faux, mais un `readFileSync` qui rend "" ne
    // lèverait pas. On mesure d'abord qu'on a quelque chose à mesurer.
    expect(APP.length).toBeGreaterThan(500000);
    expect(LNV.length).toBeGreaterThan(10000);
  });

  it("chaque porte porte son ancre, écrite en clair", () => {
    for (const p of PORTES) {
      expect(p.src(),
        `${p.nom} : l'ancre « ${p.anker} » a disparu — la recette du registre F7 ne vise plus rien`)
        .toContain(`data-anker="${p.anker}"`);
    }
  });

  it("les quatre vues de la clause 226 sont toutes montées", () => {
    // Si l'une disparaissait, une famille entière perdrait la saisie
    // centralisée sans qu'aucun autre banc ne le dise.
    for (const sicht of ["durchfuehrung", "ln", "lohn", "sakra"]) {
      const trouve = APP.includes(`sicht="${sicht}"`) || LNV.includes(`sicht="${sicht}"`);
      expect(trouve, `aucun écran ne monte la Zeiterfassung avec sicht="${sicht}"`).toBe(true);
    }
  });

  it("la ZONE de la Präsenz du LN est visable, pas seulement son onglet", () => {
    // L'onglet ouvre ; l'ancre de la zone dit que l'écran est bien arrivé.
    // Sans elle, une recette clique et ne peut pas lire ce qu'elle a ouvert.
    expect(LNV).toContain('data-anker="ln-praesenz-zeit"');
    expect(LNV, "la zone ancrée doit bien contenir la Zeiterfassung du LN")
      .toMatch(/data-anker="ln-praesenz-zeit"[\s\S]{0,400}<Zeiterfassung week=\{week\} sicht="ln"/);
  });
});
