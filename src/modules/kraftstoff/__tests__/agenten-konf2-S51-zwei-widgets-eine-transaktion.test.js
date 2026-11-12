// ============================================================
//  CONFIRMATION KONF2 · 06.09.2026 · ÉLÉMENT S51 « Ein Beleg, zweimal
//  eingereicht » — LE BANC QUI EXPLIQUE UN ROUGE D'INSTRUMENT.
//
//  CE QUI A ÉTÉ RENDU (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/
//  S51.confirm.json, voie 2) : les TROIS lignes `repariert[]` de
//  51.fix.json lues ROUGES à l'écran, avec un doute écrit par le mesureur
//  lui-même — « deux widgets BelegUpload coexistaient AVANT mon 1er envoi »
//  (`inputsAvantEnvoi=2`), « aucun refus lu au 2e envoi », « marque 1/2 · 2/2
//  absente du Postfach et du Datencenter ».
//
//  CE BANC MESURE LES TROIS LECTURES, À LA PORTE, SUR LE MAGASIN RÉEL.
//  Il ne défend pas le code : il rejoue EXACTEMENT la situation que la sonde
//  a rencontrée — un homme qui porte DEUX demandes accordées dont le Beleg
//  manque encore — et montre ce que chaque geste produit alors. Les trois
//  rouges tombent sur la même cause, et elle n'est pas dans l'app :
//
//   ① DEUX widgets AVANT le premier envoi ne sont pas un défaut : deux
//     Anfragen `belegFehlt` = deux cartes, chacune avec son dépôt. C'est le
//     témoin partagé qui portait une seconde demande, pas l'écran qui doublait.
//   ② Le second dépôt PLEIN n'a rien refusé parce qu'il a atterri sur
//     L'AUTRE transaction (sélecteur de page, jamais scopé à une carte) — et
//     là, il DOIT réussir. Sur LA MÊME transaction, la porte refuse, avec son
//     motif. L'invariant tient ; c'est la visée qui a manqué.
//   ③ La marque « 1/2 » / « 2/2 » n'existe QUE sur un Beleg à deux pièces —
//     donc seulement après `Beleg nachreichen` (belegErgaenzen). Un Beleg à
//     une pièce ne la porte pas, et c'est la règle (banc ④ de 51.fix.json).
//     La sonde a lu un Beleg à UNE pièce : il n'y avait rien à voir.
//   ④ Et le dossier de chantier ne montre un Tankbeleg que s'il est RANGÉ :
//     Zuordnung déclarée au dépôt (les Baustellen cochées par défaut dans le
//     widget), sinon posée par la Prüfung (`belegAutoZuordnen`). Sans elle, la
//     section KRAFTSTOFF & TANKBELEGE du Kasten est vide — quelle que soit la
//     réparation.
//
//  ⑤ Et la DÉCISION n°7 de le propriétaire (05.09, ENTSCHEIDUNGEN-26 · A) — « garder
//     le Kraftstoff-Konto, l'afficher AUSSI dans Rückzahlungen » — qui tranche
//     le `offen` ① de 51.fix.json : l'écart de 12,57 € se lit désormais des
//     deux côtés, sans devenir une seconde créance.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { belegFehlt, belegdifferenzFaelle, BELEGDIFFERENZ_GRUND } from "../logic.js";
import { sammleDokumente } from "../../datencenter/logic.js";
import { postfachKraftstoff } from "../../dateien/logic.js";
import { herkunftText } from "../../../lib/herkunft.js";

const TAG = "07.09-13.09.26";
const SCHICHT = `${TAG}_0_5`;                     // `${weekTag}_${bi}_${tag}`
const KASTEN = { key: `${TAG}|0`, title: "P-KETTE-S51-BAHNHOF", addr: "",
  anrs: [], weekTag: TAG, bi: 0 };
const ZUORDNUNG_KEY = "state:tankbelegzuordnung"; // sidecar Beleg → Kasten
const MA = "P-KETTE-S51-MA";

/** L'état que la sonde a RÉELLEMENT trouvé : le même homme, DEUX demandes
 *  accordées, l'argent parti sur les deux, aucun justificatif encore déposé.
 *  `annehmen` écrit exactement cette forme (repository.js) : une transaction
 *  et un Beleg `fehlt` par demande. */
const zweiOffeneAnfragen = async (etat = {}) => {
  const grund = {
    anfragen: [
      { id: "a-0413", status: "angenommen", maId: MA, name: MA, schichtId: SCHICHT,
        schichtInfo: { baustelle: KASTEN.title }, betragFreigegeben: 100,
        createdAt: "2026-09-11T05:40:00.000Z" },
      // La demande de la veille, restée sans ticket — la « pollution » du
      // témoin partagé que le mesureur a nommée dans S51.confirm.json.
      { id: "a-0377", status: "angenommen", maId: MA, name: MA, schichtId: `${TAG}_0_4`,
        schichtInfo: { baustelle: KASTEN.title }, betragFreigegeben: 60,
        createdAt: "2026-09-10T05:40:00.000Z" },
    ],
    transaktionen: [
      { id: "tx-0413", anfrageId: "a-0413", maId: MA, betrag: 100 },
      { id: "tx-0377", anfrageId: "a-0377", maId: MA, betrag: 60 },
    ],
    belege: [
      { id: "b-0413", transaktionId: "tx-0413", dateiId: null, belegBetrag: null,
        betragGesendet: 100, status: "fehlt", erinnerungsStufe: 1, verbuchtDifferenz: 0 },
      { id: "b-0377", transaktionId: "tx-0377", dateiId: null, belegBetrag: null,
        betragGesendet: 60, status: "fehlt", erinnerungsStufe: 1, verbuchtDifferenz: 0 },
    ],
    bewegungen: [], konten: {}, chats: [],
    rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
    ...etat,
  };
  await sSet(FUELREQ_KEY, grund);
};

/** Le geste du scénario : la photo dans la voiture (87,43 € pour 100,00 €
 *  versés), puis le MÊME ticket scanné au bureau — rattaché, jamais refondé.
 *  `baustellen` = ce que le widget envoie par défaut (les Schichten de la
 *  demande sont pré-cochées, MeineAnfragen.jsx). */
const fotoUndScan = async ({ mitBaustellen = true } = {}) => {
  await kraftstoffRepository.belegEinreichen({
    maId: MA, transaktionId: "tx-0413",
    dateiId: "f-foto-aral", belegBetrag: 87.43, ocrBetrag: 87.43,
    tankstelle: "Aral Hildesheim-Ost", kmStand: 84494,
    baustellen: mitBaustellen ? [{ schichtId: SCHICHT, baustelle: KASTEN.title }] : [],
  });
  await kraftstoffRepository.belegErgaenzen({
    transaktionId: "tx-0413", dateiId: "f-scan-aral", belegBetrag: 0,
  }, MA);
};

/** Ce que l'écran du Mitarbeiter rend : une carte `.kf-item` par Anfrage, et
 *  le widget `.kf-beleg` (input fichier caché) sur celles-là seulement.
 *  MeineAnfragen.jsx l.396 : `{fehlt && !nurLesen && <BelegUpload …/>}`. */
const widgetsAmSchirm = async () => {
  const lt = await kraftstoffRepository.leitstand();
  return lt.anfragen.filter((a) => belegFehlt(a)).map((a) => a.id);
};

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("S51 · KONF2 — deux widgets, une seule transaction", () => {
  it("① deux Anfragen sans ticket = DEUX widgets à l'écran AVANT tout envoi (inputsAvantEnvoi=2 n'est pas un défaut)", async () => {
    await zweiOffeneAnfragen();
    expect(await widgetsAmSchirm(),
      "la sonde a compté 2 `.kf-beleg input[type=file]` : ce sont deux CARTES, pas un doublon"
    ).toEqual(["a-0413", "a-0377"]);
  });

  it("② le 2e dépôt plein : REFUSÉ sur la même transaction, ACCEPTÉ sur l'autre — la sonde visait l'autre", async () => {
    await zweiOffeneAnfragen();
    await kraftstoffRepository.belegEinreichen({
      maId: MA, transaktionId: "tx-0413", dateiId: "f-foto-aral", belegBetrag: 87.43,
      baustellen: [{ schichtId: SCHICHT, baustelle: KASTEN.title }],
    });

    // La carte qui vient de recevoir son ticket perd son widget ; l'AUTRE le
    // garde. C'est ce widget-là que le sélecteur de page a retrouvé.
    expect(await widgetsAmSchirm(),
      "après le 1er envoi, un seul widget reste — celui de l'autre demande").toEqual(["a-0377"]);

    // Sur LA MÊME transaction, la porte refuse, avec son motif : l'invariant
    // de `repariert[2]` tient (belegEinreichen, repository.js l.537).
    await expect(kraftstoffRepository.belegEinreichen({
      maId: MA, transaktionId: "tx-0413", dateiId: "f-scan-aral", belegBetrag: 87.43,
    })).rejects.toThrow(/bereits eingereicht/);

    // Sur l'AUTRE, il DOIT réussir — et c'est là que le second envoi de la
    // sonde a atterri : aucun refus à lire, aucun défaut à constater.
    await expect(kraftstoffRepository.belegEinreichen({
      maId: MA, transaktionId: "tx-0377", dateiId: "f-scan-aral", belegBetrag: 55,
    })).resolves.toBeTruthy();

    const S = await sGet(FUELREQ_KEY, {});
    expect(S.belege, "toujours DEUX Belege : un par transaction, jamais un troisième").toHaveLength(2);
    expect(S.belege.find((b) => b.transaktionId === "tx-0413").dateien,
      "le Beleg visé n'a pas gagné la pièce du second envoi").toEqual(["f-foto-aral"]);
  });

  it("③ la marque « 1/2 » / « 2/2 » n'existe qu'APRÈS `Beleg nachreichen` — la sonde a lu un Beleg à une pièce", async () => {
    await zweiOffeneAnfragen();
    await kraftstoffRepository.belegEinreichen({
      maId: MA, transaktionId: "tx-0413", dateiId: "f-foto-aral", belegBetrag: 87.43,
      tankstelle: "Aral Hildesheim-Ost",
      baustellen: [{ schichtId: SCHICHT, baustelle: KASTEN.title }],
    });

    const einTeil = sammleDokumente({ fuelreq: await sGet(FUELREQ_KEY, {}) })
      .filter((d) => d.kategorie === "tankbeleg" && d.id.startsWith("tb:b-0413"));
    expect(einTeil, "une pièce = une ligne").toHaveLength(1);
    expect(einTeil[0].name, "aucune marque sur une pièce unique — c'est la règle")
      .not.toMatch(/\(\d+\/\d+\)/);

    // Le second fichier n'entre que par la porte du n°249.
    await kraftstoffRepository.belegErgaenzen({
      transaktionId: "tx-0413", dateiId: "f-scan-aral", belegBetrag: 0 }, MA);

    const zweiTeile = sammleDokumente({ fuelreq: await sGet(FUELREQ_KEY, {}) })
      .filter((d) => d.kategorie === "tankbeleg" && d.id.startsWith("tb:b-0413"));
    expect(zweiTeile, "deux pièces = deux lignes indexées").toHaveLength(2);
    // LA MARQUE, mot pour mot, telle que la sonde la cherchait : /\(1\/2\)/.
    expect(zweiTeile.map((d) => d.name)).toEqual([
      "Tankbeleg 87,43 € (1/2)", "Tankbeleg 87,43 € (2/2)"]);
    expect(zweiTeile.map((d) => d.id)).toEqual(["tb:b-0413", "tb:b-0413#2"]);
    expect(zweiTeile.map((d) => d.dateiId)).toEqual(["f-foto-aral", "f-scan-aral"]);
  });

  it("④ le dossier du chantier ne montre que ce qui est RANGÉ : sans Zuordnung, la section est vide", async () => {
    // (a) Dépôt sans Baustelle déclarée — le cas d'une Besonderheit, ou d'un
    //     widget dont les cases ont été décochées.
    await zweiOffeneAnfragen();
    await fotoUndScan({ mitBaustellen: false });
    const ohne = postfachKraftstoff(await sGet(FUELREQ_KEY, {}), KASTEN, await sGet(ZUORDNUNG_KEY, {}));
    expect(ohne.belege,
      "aucun Tankbeleg au dossier tant que personne ne l'a rangé — la marque est INATTEIGNABLE").toHaveLength(0);

    // (b) La Prüfung du gestionnaire range le Beleg elle-même
    //     (`belegAutoZuordnen`, Wortlaut 25.07 n°31) — et la marque paraît.
    const belegId = (await sGet(FUELREQ_KEY, {})).belege.find((b) => b.transaktionId === "tx-0413").id;
    await kraftstoffRepository.belegPruefen({ belegId, bearbeiter: "P-KETTE-KRAFTSTOFF" });
    const nachPruefung = postfachKraftstoff(
      await sGet(FUELREQ_KEY, {}), KASTEN, await sGet(ZUORDNUNG_KEY, {}));
    expect(nachPruefung.belege, "un Beleg au dossier").toHaveLength(1);
    expect(nachPruefung.belege[0].dateien,
      "les DEUX pièces ont leur chemin depuis le dossier (📎 1/2, 📎 2/2)")
      .toEqual(["f-foto-aral", "f-scan-aral"]);
    expect(nachPruefung.belege[0].belegBetrag, "une pièce de plus n'ajoute pas un euro").toBe(87.43);
  });

  it("④b et quand le widget déclare ses Baustellen (le défaut de l'écran), le dossier l'a tout de suite", async () => {
    await zweiOffeneAnfragen();
    await fotoUndScan({ mitBaustellen: true });
    const volet = postfachKraftstoff(await sGet(FUELREQ_KEY, {}), KASTEN, await sGet(ZUORDNUNG_KEY, {}));
    expect(volet.belege).toHaveLength(1);
    expect(volet.belege[0].dateien).toEqual(["f-foto-aral", "f-scan-aral"]);
    // …et rien ne se range sur un AUTRE chantier au passage.
    expect(postfachKraftstoff(await sGet(FUELREQ_KEY, {}),
      { ...KASTEN, key: `${TAG}|3`, bi: 3 }, await sGet(ZUORDNUNG_KEY, {})).belege).toHaveLength(0);
  });

  it("④c LA SEULE ZUORDNUNG SANS NOM — la ligne du dossier dit enfin QUI a rattaché le Beleg", async () => {
    await zweiOffeneAnfragen();
    await fotoUndScan({ mitBaustellen: true });
    const rec = (await sGet(ZUORDNUNG_KEY, {}))[
      (await sGet(FUELREQ_KEY, {})).belege.find((b) => b.transaktionId === "tx-0413").id];

    // Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom ET la
    // date ». `von` portait l'horodatage — le champ que `lib/herkunft.js` lit
    // comme un NOM : le dossier n'affichait que la date.
    expect(rec.von, "le nom du demandeur, pas un horodatage").toBe(MA);
    expect(rec.von).not.toMatch(/^\d{4}-\d{2}-\d{2}/);
    expect(rec.ts, "et la date, à sa place").toMatch(/^\d{4}-\d{2}-\d{2}T/);

    const volet = postfachKraftstoff(await sGet(FUELREQ_KEY, {}), KASTEN, await sGet(ZUORDNUNG_KEY, {}));
    expect(volet.belege[0].herkunft, "la ligne du Postfach nomme l'auteur ET le jour")
      .toMatch(new RegExp(`^${MA} · \\d{2}\\.\\d{2}\\.\\d{2,4}$`));

    // CONTRE-ÉPREUVE — la forme d'avant, telle qu'elle était écrite : le
    // dossier ne rendait QUE la date (le garde-fou « une date n'est pas un
    // nom » de lib/herkunft.js sauvait l'affichage, il ne rendait pas l'auteur).
    expect(herkunftText({ von: "2026-09-11T05:54:00.000Z", ts: "2026-09-11T05:54:00.000Z" }),
      "l'ancienne forme n'avait personne à nommer").toMatch(/^\d{2}\.\d{2}\.\d{2,4}$/);
  });

  it("⑤ DÉCISION n°7 — l'écart de 12,57 € reste au Konto ET se lit dans Rückzahlungen", async () => {
    await zweiOffeneAnfragen();
    await fotoUndScan({ mitBaustellen: true });
    const lt = await kraftstoffRepository.leitstand();
    const faelle = belegdifferenzFaelle({
      anfragen: lt.anfragen, bewegungen: lt.bewegungen, lohnabzuege: lt.lohnabzuege });

    expect(faelle, "un seul écart — celui du Beleg de S51").toHaveLength(1);
    const f = faelle[0];
    expect(f.gesendet, "versé").toBe(100);
    expect(f.belegBetrag, "justifié au ticket").toBe(87.43);
    expect(f.betrag, "l'écart du scénario, à l'euro près").toBe(12.57);
    expect(f.grund).toBe(BELEGDIFFERENZ_GRUND);
    expect(f.status, "offen tant que le Kraftstoff-Konto est débiteur").toBe("offen");
    expect(f.kontoSchuld).toBe(12.57);
    // Et l'argent n'est réclamé qu'UNE fois : rien n'est écrit dans
    // `rueckzahlungen` (la seconde créance que la décision n°7 interdit).
    expect((await sGet(FUELREQ_KEY, {})).rueckzahlungen,
      "aucune créance neuve : le cas est DÉRIVÉ, jamais stocké").toHaveLength(0);
  });
});
