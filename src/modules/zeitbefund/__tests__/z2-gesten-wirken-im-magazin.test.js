// ============================================================
//  Z2 · ÉTAGE CHAÎNE — LES GESTES DE L'ÉCRAN, MESURÉS DANS LE MAGASIN.
//  29.09.2026 · update 17, clause 226 ; mission Z2 : « gestes mesurés par leur
//  effet dans le repository (faux serveur), jamais par le clic ».
//
//  POURQUOI CE BANC EXISTE À CÔTÉ DU PREMIER.
//
//  Le banc d'unité prouve ce que l'écran DÉCIDE ; celui-ci prouve ce qu'il
//  FAIT. Entre les deux il y a sept commandes, une matrice de droits, une
//  serrure de mois, un miroir vers trois anciennes clés et une file hors
//  ligne — et [[un-bouton-qui-ouvre-une-question]] dit ce que vaut un banc qui
//  mesure le clic au lieu de l'effet.
//
//  LA CHAÎNE ENTIÈRE EST JOUÉE, dans l'ordre où elle vit :
//     magasins → adaptateur (Z1) → lignes (Z2) → geste préparé (Z2)
//        → commande (Z1) → magasins → lignes relues.
//  Ce qui sort à la fin doit dire ce que le geste a vraiment posé. C'est la
//  seule preuve qui tienne contre [[un-pass-qui-commente-le-desastre]].
//
//  CE QU'IL MESURE :
//   ① « tous présents » écrit SEULEMENT les lignes muettes, et ne retourne
//     aucune qualification déjà posée ;
//   ② « heures du plan » pose le canal `nach_plan` sur chaque valeur, refuse
//     sans confirmation explicite, et n'écrase aucune mesure ;
//   ③ le chemin de RETOUR reprend ce que le geste a posé — et rien d'autre ;
//     sans motif, il refuse EN LE DISANT ;
//   ④ le constat de Kasten passe par la porte de la Durchführung, qui garde
//     SON domaine : un profil `lnb` y est refusé, et le refus le nomme ;
//   ⑤ un mois CLOS refuse chaque geste, et l'obstacle de clôture disparaît
//     quand plus rien n'est ouvert ;
//   ⑥ les deux sorties, relues APRÈS les gestes, portent ce qui a été écrit.
//
//  DONNÉES INVENTÉES ET DITES TELLES : noms de fantaisie, chantier
//  « Z2-PRÜFSTAND », semaine du 21.09.2026. Rien de personnel n'entre ici.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { emptyBlock } from "../../../lib/woche.js";
import { eKey, zeitbefundAus } from "../adapter.js";
import { zeitbefundRepository } from "../repository.js";
import {
  zeilenAus, gruppieren, kastenAnwesendAuftrag, kastenNachPlanAuftrag,
  kastenDurchfuehrungAuftrag, abschlussHindernis, fuerLnwVorbereitung, fuerNachweis,
} from "../zeiterfassung.js";

const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21).toISOString();
const MONTAG_ISO = "2026-09-21";
const BAUSTELLE = "Z2-PRÜFSTAND Gleis 7";
const NORA = "Nora Falkenbach";
const TOMASZ = "Tomasz Wierzbicki";
const SELIN = "Selin Aydemir";
const ERFUNDEN = [NORA, TOMASZ, SELIN];
const EL = { akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter", kanal: "einsatzleiter" };

function woche() {
  const b = emptyBlock();
  b.titles[0] = BAUSTELLE;
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:00", kunde: "Prüfkunde", anr: "A-0007" };
  b.pers = ERFUNDEN.map((nom) => ({
    perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d === 0 ? "150 SA" : "",
      gemeldet: d === 0 ? nom : "", abgerechnet: "", auto: "" })),
  }));
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}
const W = woche();

const anwesen = () => sGet("state:anwesen", {});
const istZeiten = () => sGet("state:ist", {});
const durchAll = () => sGet("state:durchfuehrung", {});
const sidecar = () => sGet("state:zeitbefunde", {});
const eventlog = () => sGet("state:eventlog", []);

/** Le monde de départ, posé DANS le magasin : Nora présente avec ses heures,
 *  Tomasz absent qualifié, Selin muette. C'est le magasin qui parle, jamais
 *  une liste passée à la main — sinon la chaîne n'est pas jouée. */
async function weltPosen() {
  await sSet("state:anwesen", {
    [eKey(TAG, 0, 0, 0)]: { st: "anwesend", ts: "2026-09-21T06:02:00.000Z", name: NORA },
    [eKey(TAG, 0, 0, 1)]: { st: "abwesend", grund: "Krank (AU)",
      ts: "2026-09-21T09:34:00.000Z", name: TOMASZ },
  });
  await sSet("state:ist", {
    [eKey(TAG, 0, 0, 0)]: { von: "06:00", bis: "14:40", st: "ok",
      ts: "2026-09-21T14:45:00.000Z", plan: 480 },
  });
}

/** Les lignes TELLES QUE L'ÉCRAN LES VOIT, relues depuis le magasin. */
async function lignes() {
  return zeilenAus({
    zeitbefunde: zeitbefundAus({
      anwesen: await anwesen(), ist: await istZeiten(), durchfuehrung: await durchAll(),
      antraege: await sGet("state:antraege", []), conf: await sGet("state:conf2", {}),
      week: W, zusatz: await sidecar(),
    }),
    klaerungen: [], sicht: "durchfuehrung",
  });
}
const kastenVon = (liste) => gruppieren(liste)
  .find((g) => g.baustelle === BAUSTELLE).kaesten.find((k) => k.tag === MONTAG_ISO);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null);
  setSchreibRechteAktuell(null);
  await weltPosen();
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

// ============================================================
//  ① « TOUS PRÉSENTS » — SEULEMENT CE QUI EST MUET.
// ============================================================
describe("Z2 ① « tous présents » ne retourne aucune qualification déjà posée", () => {
  it("après le geste, Selin est présente et Tomasz reste absent AVEC son motif", async () => {
    const { auftraege, uebersprungen } = kastenAnwesendAuftrag(kastenVon(await lignes()), EL);
    expect(auftraege.length, "une seule ligne muette").toBe(1);
    for (const a of auftraege) await zeitbefundRepository.qualifizieren(a);

    const A = await anwesen();
    expect(A[eKey(TAG, 0, 0, 2)], "Selin, posée par le geste")
      .toMatchObject({ st: "anwesend", name: SELIN });
    // Ce que le geste a SAUTÉ n'a pas bougé d'un signe dans le magasin.
    expect(A[eKey(TAG, 0, 0, 1)])
      .toMatchObject({ st: "abwesend", grund: "Krank (AU)", ts: "2026-09-21T09:34:00.000Z" });
    expect(A[eKey(TAG, 0, 0, 0)].ts, "la présence de Nora garde son horodatage")
      .toBe("2026-09-21T06:02:00.000Z");
    expect(uebersprungen.map((u) => u.name).sort()).toEqual([NORA, TOMASZ].sort());

    // …et l'écran relu dit la même chose que le magasin.
    const apres = await lignes();
    expect(apres.find((z) => z.person.name === SELIN).praesenz.status).toBe("anwesend");
    expect(apres.find((z) => z.person.name === TOMASZ).praesenz.grund).toBe("Krank (AU)");
  });

  it("chaque ligne posée laisse sa trace, avec sa provenance", async () => {
    const { auftraege } = kastenAnwesendAuftrag(kastenVon(await lignes()), EL);
    for (const a of auftraege) await zeitbefundRepository.qualifizieren(a);
    const lignesLog = (await eventlog()).filter((e) => e.aktion === "zeitbefund_qualifiziert");
    expect(lignesLog.length).toBe(auftraege.length);
    expect(lignesLog[0].details.kanal).toBe("einsatzleiter");
    const Z = await sidecar();
    const eintrag = Object.values(Z).find((x) => x.person && x.person.name === SELIN);
    expect(eintrag.quellen.praesenz)
      .toMatchObject({ kanal: "einsatzleiter", wer: EL.akteur });
  });
});

// ============================================================
//  ② « HEURES DU PLAN » — LE CANAL SE VOIT, ET RIEN N'EST ÉCRASÉ.
// ============================================================
describe("Z2 ② « heures du plan » porte son canal et n'écrase aucune mesure", () => {
  it("le geste pose 06:00–14:00 aux muets, saute Nora, et marque `nach_plan`", async () => {
    const vorher = await lignes();
    const { eintraege, uebersprungen } = kastenNachPlanAuftrag(kastenVon(vorher));
    expect(uebersprungen.find((u) => u.name === NORA), "Nora a déjà ses heures").toBeTruthy();
    const r = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege,
      akteur: EL.akteur, rolle: EL.rolle });
    expect(r.anzahl).toBe(2);

    const I = await istZeiten();
    // Le net du plan repart TEL QU'IL EST VENU — ce banc ne redit pas la règle
    // de pause de la maison, il vérifie qu'aucun chiffre ne se perd en route.
    const netTomasz = vorher.find((z) => z.person.name === TOMASZ).plan.netto;
    expect(netTomasz, "un net mesuré, pas zéro").toBeGreaterThan(0);
    expect(I[eKey(TAG, 0, 0, 1)])
      .toMatchObject({ von: "06:00", bis: "14:00", plan: netTomasz });
    expect(I[eKey(TAG, 0, 0, 2)]).toMatchObject({ von: "06:00", bis: "14:00" });
    // LA MESURE DE NORA EST INTACTE — le plan ne recouvre pas une mesure.
    expect(I[eKey(TAG, 0, 0, 0)])
      .toMatchObject({ von: "06:00", bis: "14:40", ts: "2026-09-21T14:45:00.000Z" });

    // Le canal est sur CHAQUE valeur posée : l'écran peut dire, ligne par
    // ligne, laquelle vient d'un homme et laquelle vient du plan.
    const Z = await sidecar();
    const tom = Object.values(Z).find((x) => x.person && x.person.name === TOMASZ);
    expect(tom.quellen.ist.kanal).toBe("nach_plan");
  });

  it("sans confirmation explicite, le geste est REFUSÉ et dit pourquoi", async () => {
    const { eintraege } = kastenNachPlanAuftrag(kastenVon(await lignes()));
    await expect(zeitbefundRepository.kastenNachPlan({ eintraege,
      akteur: EL.akteur, rolle: EL.rolle }))
      .rejects.toThrow(/Entscheidung|bestätigt/i);
    // Et rien n'a été posé : le magasin est exactement celui du départ.
    expect(Object.keys(await istZeiten())).toEqual([eKey(TAG, 0, 0, 0)]);
  });
});

// ============================================================
//  ③ LE CHEMIN DE RETOUR — CE QUE LE GESTE A POSÉ, ET RIEN D'AUTRE.
// ============================================================
describe("Z2 ③ l'annulation de la session reprend par la porte sœur", () => {
  it("elle retire les heures posées « nach Plan » et laisse la mesure de Nora", async () => {
    const { eintraege } = kastenNachPlanAuftrag(kastenVon(await lignes()));
    await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege,
      akteur: EL.akteur, rolle: EL.rolle });
    // On tente de reprendre TOUT le Kasten, Nora comprise.
    const toutes = kastenVon(await lignes()).zeilen;
    const r = await zeitbefundRepository.kastenNachPlanZuruecknehmen({
      eintraege: toutes, akteur: EL.akteur, rolle: EL.rolle,
      grund: "Falscher Kasten erwischt (erfunden)" });
    expect(r.anzahl, "les deux posées par le plan").toBe(2);
    expect(r.uebersprungen.map((u) => u.name), "la mesure de Nora est nommée, pas retirée")
      .toEqual([NORA]);
    const I = await istZeiten();
    expect(Object.keys(I)).toEqual([eKey(TAG, 0, 0, 0)]);
    expect(I[eKey(TAG, 0, 0, 0)].bis).toBe("14:40");
  });

  it("sans motif, la reprise REFUSE — et le refus le dit", async () => {
    const { auftraege } = kastenAnwesendAuftrag(kastenVon(await lignes()), EL);
    for (const a of auftraege) await zeitbefundRepository.qualifizieren(a);
    await expect(zeitbefundRepository.qualifizierungZuruecknehmen({
      ...auftraege[0], akteur: EL.akteur, rolle: EL.rolle, grund: "" }))
      .rejects.toThrow(/Grund/);
    expect((await anwesen())[eKey(TAG, 0, 0, 2)].st, "rien n'a été retiré").toBe("anwesend");
  });

  it("avec motif, la qualification redevient offen et le journal dit qui a repris", async () => {
    const { auftraege } = kastenAnwesendAuftrag(kastenVon(await lignes()), EL);
    for (const a of auftraege) await zeitbefundRepository.qualifizieren(a);
    await zeitbefundRepository.qualifizierungZuruecknehmen({
      ...auftraege[0], akteur: EL.akteur, rolle: EL.rolle,
      grund: "Doppelt gemeldet (erfunden)" });
    expect((await anwesen())[eKey(TAG, 0, 0, 2)], "la case est retirée, pas mise à « offen »")
      .toBeUndefined();
    const l = (await eventlog()).find((e) => e.aktion === "zeitbefund_qualifizierung_zurueck");
    expect(l.grund).toBe("Doppelt gemeldet (erfunden)");
    // …et l'écran relu dit « offen », pas « anwesend ».
    const apres = await lignes();
    expect(apres.find((z) => z.person.name === SELIN).praesenz.status).toBe("offen");
  });
});

// ============================================================
//  ④ LE CONSTAT DE KASTEN — LA PORTE APPELÉE GARDE SON DOMAINE.
// ============================================================
describe("Z2 ④ le constat de Kasten passe par la Durchführung, qui garde son domaine", () => {
  it("le geste pose le constat de chaque ligne encore ouverte", async () => {
    const { auftraege } = kastenDurchfuehrungAuftrag(kastenVon(await lignes()),
      { status: "durchgefuehrt", ...EL });
    for (const a of auftraege) await zeitbefundRepository.durchfuehrungSetzen(a);
    const apres = await lignes();
    for (const nom of ERFUNDEN)
      expect(apres.find((z) => z.person.name === nom).durchfuehrung.status, nom)
        .toBe("durchgefuehrt");
    const D = await durchAll();
    expect(Object.keys(D).length, "une entrée par personne").toBe(3);
  });

  it("un profil lnb est refusé par la porte interne, et le refus le NOMME", async () => {
    setVerlaufAkteur({ name: "LN-Management (erfunden)", drole: "lnb" });
    const { auftraege } = kastenDurchfuehrungAuftrag(kastenVon(await lignes()),
      { status: "durchgefuehrt", akteur: "LNB", rolle: "lnb", kanal: "lnb" });
    await expect(zeitbefundRepository.durchfuehrungSetzen(auftraege[0]))
      .rejects.toThrow(/Berechtigung|schreiben/i);
    expect(await durchAll(), "rien n'a été posé").toEqual({});
  });
});

// ============================================================
//  ⑤ LE MOIS CLOS, ET L'OBSTACLE QUI TOMBE.
// ============================================================
describe("Z2 ⑤ un mois clos refuse, et la clôture s'ouvre quand plus rien n'est offen", () => {
  it("mois clos : chaque geste de l'écran est refusé, et le magasin ne bouge pas", async () => {
    await sSet("state:monatsabschluss", { "2026-09": { status: "geschlossen",
      ts: "2026-10-01T08:00:00.000Z" } });
    const { auftraege } = kastenAnwesendAuftrag(kastenVon(await lignes()), EL);
    await expect(zeitbefundRepository.qualifizieren(auftraege[0])).rejects.toThrow();
    expect((await anwesen())[eKey(TAG, 0, 0, 2)]).toBeUndefined();
    const { eintraege } = kastenNachPlanAuftrag(kastenVon(await lignes()));
    const r = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege,
      akteur: EL.akteur, rolle: EL.rolle });
    expect(r.anzahl, "rien n'est posé").toBe(0);
    expect(r.uebersprungen.length, "et chaque saut porte le motif du mois clos")
      .toBe(eintraege.length);
    for (const u of r.uebersprungen) expect(u.grund).toBeTruthy();
  });

  it("l'obstacle NOMME ce qui reste, et disparaît quand tout est renseigné", async () => {
    const monde = async () => zeitbefundAus({ anwesen: await anwesen(), ist: await istZeiten(),
      durchfuehrung: await durchAll(), antraege: [], conf: {}, week: W, zusatz: await sidecar() });
    const avant = abschlussHindernis({ zeitbefunde: await monde(), monat: "2026-09" });
    expect(avant.erlaubt).toBe(false);
    expect(avant.namen, "les trois, chacun pour une raison différente")
      .toEqual([...ERFUNDEN].sort((a, b) => a.localeCompare(b)));

    // On remplit : présence, heures, constat — par les portes, jamais à la main.
    const { auftraege } = kastenAnwesendAuftrag(kastenVon(await lignes()), EL);
    for (const a of auftraege) await zeitbefundRepository.qualifizieren(a);
    const { eintraege } = kastenNachPlanAuftrag(kastenVon(await lignes()));
    await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege,
      akteur: EL.akteur, rolle: EL.rolle });
    const { auftraege: befunde } = kastenDurchfuehrungAuftrag(kastenVon(await lignes()),
      { status: "durchgefuehrt", ...EL });
    for (const a of befunde) await zeitbefundRepository.durchfuehrungSetzen(a);

    const apres = abschlussHindernis({ zeitbefunde: await monde(), monat: "2026-09" });
    expect(apres.namen, "Tomasz garde son absence motivée, ce n'est pas un trou").toEqual([]);
    expect(apres.erlaubt).toBe(true);
  });
});

// ============================================================
//  ⑥ LES DEUX SORTIES, RELUES APRÈS LES GESTES.
// ============================================================
describe("Z2 ⑥ ce qui part au Nachweis et à la LNW est ce que le magasin porte", () => {
  it("les heures posées « nach Plan » entrent dans la carte `ist` de la LNW", async () => {
    const { eintraege } = kastenNachPlanAuftrag(kastenVon(await lignes()));
    await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege,
      akteur: EL.akteur, rolle: EL.rolle });
    const monde = zeitbefundAus({ anwesen: await anwesen(), ist: await istZeiten(),
      durchfuehrung: await durchAll(), antraege: [], conf: {}, week: W, zusatz: await sidecar() });
    const r = fuerLnwVorbereitung(monde);
    expect(r.ist[eKey(TAG, 0, 0, 1)]).toMatchObject({ von: "06:00", bis: "14:00" });
    expect(r.offen, "plus aucune journée sans relevé").toEqual([]);
    // …mais elles ne sont PAS libérées, et c'est dit : sans `st: "ok"`, la LNW
    // retomberait sur le plan en silence.
    expect(r.nichtFreigegeben.map((x) => x.name).sort()).toEqual([SELIN, TOMASZ].sort());
  });

  it("le Nachweis reçoit le manque NOMMÉ tant qu'il reste, et rien d'inventé", async () => {
    const monde = zeitbefundAus({ anwesen: await anwesen(), ist: await istZeiten(),
      durchfuehrung: await durchAll(), antraege: [], conf: {}, week: W, zusatz: await sidecar() });
    const r = fuerNachweis(monde, { monat: "2026-09" });
    const selin = r.personen.find((p) => p.name === SELIN);
    expect(selin.fehlt[0].was, "la présence, jamais comblée par un défaut")
      .toContain("praesenz");
    expect(selin.tage[0].ist, "aucune heure inventée").toBeNull();
    expect(r.vollstaendig).toBe(false);
  });
});
