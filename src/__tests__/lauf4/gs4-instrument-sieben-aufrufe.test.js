// ============================================================
//  LAUF 4 · GS④ — L'INSTRUMENT : SEPT APPELS ET DEUX JUGES.
//
//  Le lot GS④ du gate-sweep du 24.10.2026 a trié ses rouges en deux tas. Ce
//  banc tient le tas de l'INSTRUMENT : les cellules rouges dont la faute
//  n'était pas dans l'app mais dans la façon dont le banc appelle la porte,
//  ou dans la façon dont le juge lit sa mesure. L'autre tas — les trois
//  défauts d'app et la décision sur le `feld` — vit dans
//  `gs4-das-journal-nennt-die-person.test.js`, à côté.
//
//  CE QUE CHAQUE CAS ÉPROUVE, nommé un par un (jamais compté : un « 7 »
//  périme dès qu'un cas s'ajoute, et son rouge ne dit pas lequel manque —
//  c'est la forme de `liens.test.js` et de `banc-spielen.test.js`).
//
//   ① backup.backupWiederherstellen — mon appel portait `wer` et PAS `rolle` ;
//      `nurMaster(rolle)` refusait, et j'écrivais « refusé au bon acteur
//      (master) ». GOOD ACTOR, BEWEIS-BANC-2026-11-27.jsonl:250.
//   ② lohnRepository.nachweisErzeugt — mon appel passait « Stefan Huber
//      (M14) » sous `mitarbeiter` ; la porte veut `mitarbeiterId`, refusait
//      « Mitarbeiter ist Pflicht », et le geste entier tombait avec ses
//      quatre cellules. CLOSED MONTH, BEWEIS-BANC-2026-12-16.jsonl:35.
//   ③ qmFreigabeRepository.freigabeErteilen — ma fiche passait une MAISON
//      (« Qualitätsmanagement VT2609 ») là où l'écran passe une personne.
//      AUDIT, BEWEIS-BANC-2026-12-06.jsonl:199.
//   ④ kraftstoffRepository.einreichen — je versais la PHRASE du Drehbuch
//      dans la charge de la porte, puis je la réclamais au Verlauf. AUDIT,
//      BEWEIS-BANC-2026-12-02.jsonl:32.
//   ⑤ aktenRepository.konsolidieren — mon appel frappait un
//      `schreibRechte: null` EXPLICITE, donc la matrice d'usine, pendant que
//      LIVE RIGHT REMOVED venait de retirer le droit. L'app, elle, refuse :
//      la mesure du 24.10 est dans le banc voisin. LIVE RIGHT REMOVED,
//      BEWEIS-BANC-2026-11-28.jsonl:476.
//   ⑥ le juge du MOIS (`monatDes`) — je closais le mois du JOUR JOUÉ et
//      j'accusais la porte d'avoir écrit dans le mois qu'elle NOMME. CLOSED
//      MONTH ×2, BEWEIS-BANC-2026-12-03.jsonl:396 et -12-04.jsonl:454.
//   ⑦ le juge du MOTIF (`motivDerPorte`) — je réclamais au journal un motif
//      que l'appel n'avait jamais remis à la porte.
// ============================================================
import { describe, it, expect } from "vitest";

import { AUFRUFER } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";
import { monatDes, motivDerPorte } from "../../../scripts/v10/lauf4/banc/pruefer.mjs";

/** LES CAS DE CE BANC, PAR LEUR NOM. */
const CAS = [
  "backup-porte-son-role",
  "lohn-nachweis-nomme-l-homme",
  "qm-freigabe-nomme-la-personne",
  "kraftstoff-ne-smuggle-plus-la-phrase",
  "akten-konsolidieren-n-invente-plus-null",
  "le-mois-est-celui-que-le-geste-ecrit",
  "le-motif-reclame-est-celui-qui-est-arrive",
];

/** Le contexte minimal d'un appel, tel que `argumenteBauen` le passe. */
const ctxDe = (profil, name, drole, tag = "2026-11-28") => ({
  akteur: { profil, name, drole, rolle: drole },
  tag,
  geste: { id: `${tag}|${profil}|essai|gs4`, uhr: `${tag}T10:00` },
});

describe("LAUF 4 · GS④ · l'instrument : sept appels et deux juges", () => {
  it("⓪ les cas de ce banc sont ceux qui sont nommés en tête", () => {
    expect(CAS.slice().sort()).toEqual([
      "akten-konsolidieren-n-invente-plus-null",
      "backup-porte-son-role",
      "kraftstoff-ne-smuggle-plus-la-phrase",
      "le-mois-est-celui-que-le-geste-ecrit",
      "le-motif-reclame-est-celui-qui-est-arrive",
      "lohn-nachweis-nomme-l-homme",
      "qm-freigabe-nomme-la-personne",
    ]);
  });

  // ① ----------------------------------------------------------
  it("① backup.backupWiederherstellen : l'appel porte le RÔLE de la session, pas seulement le nom", async () => {
    const bauen = AUFRUFER["backup.backupWiederherstellen"];
    expect(typeof bauen, "l'entrée existe").toBe("function");
    const r = await bauen(
      { obj: { app: "josan-cockpit", typ: "backup", version: 2 }, optionen: { schnappschuss: true } },
      ctxDe("master", "Wilfrid Nya", "master", "2026-11-27"));
    expect(r.unspielbar, "le geste nomme son obj").toBeUndefined();
    const [, opt] = r.args;
    // La garde de la maison lit `rolle === "master"`, mot pour mot
    // (lib/backup.js:1041). C'est ce mot-là que l'appel doit porter.
    expect(opt.rolle).toBe("master");
    expect(opt.wer).toBe("Wilfrid Nya");
    expect(opt.schnappschuss).toBe(true);
  });

  // ② ----------------------------------------------------------
  it("② lohnRepository.nachweisErzeugt : « Stefan Huber (M14) » devient un mitarbeiterId et un nom", async () => {
    const bauen = AUFRUFER["lohnRepository.nachweisErzeugt"];
    expect(typeof bauen, "l'entrée existe").toBe("function");
    const r = await bauen(
      { mitarbeiter: "Stefan Huber (M14)", monat: "2026-11", bereich: "baustelle",
        datei: "Stundenzettel-2026-11-M14-Baustelle.pdf" },
      ctxDe("lohn", "Sabine Krug", "lohn", "2026-12-16"));
    expect(r.unspielbar, "le monde porte M14").toBeUndefined();
    expect(r.monde, "le monde porte M14").toBeUndefined();
    const [a] = r.args;
    // La porte refuse « Mitarbeiter ist Pflicht » sur `mitarbeiterId` vide
    // (lohn/repository.js:953) : c'est lui qu'il faut remplir, et il est
    // rempli depuis le monde, non deviné.
    expect(a.mitarbeiterId).toBeTruthy();
    expect(String(a.mitarbeiterId).toLowerCase()).toBe("m14");
    expect(a.name).toBeTruthy();
    expect(a.monat).toBe("2026-11");
    expect(a.bereich).toBe("baustelle");
    // L'écran n'envoie PAS d'acteur (NachweisTab.jsx:273) : la personne du
    // Verlauf vient de la session. L'appel du banc dit la même chose.
    expect(Object.prototype.hasOwnProperty.call(a, "akteur")).toBe(false);
    // Et le champ en prose ne descend plus dans la charge de la porte.
    expect(Object.prototype.hasOwnProperty.call(a, "mitarbeiter")).toBe(false);
  });

  // ③ ----------------------------------------------------------
  it("③ qmFreigabeRepository.freigabeErteilen : une MAISON ne signe pas, l'acteur du jour signe", async () => {
    const bauen = AUFRUFER["qmFreigabeRepository.freigabeErteilen"];
    expect(typeof bauen, "l'entrée existe").toBe("function");
    const r = await bauen(
      { vorlage: "JOS-QM-FB-IBK-001", version: "2.0", von: "Qualitätsmanagement VT2609", drole: "qm" },
      ctxDe("qm", "Nadine Prinz", "qm", "2026-12-06"));
    const [a] = r.args;
    expect(a.von).toBe("Nadine Prinz");
    expect(a.drole).toBe("qm");
    // Hors session, le `von` de la fiche sert de repli — s'il nomme quelqu'un.
    const r2 = await bauen(
      { vorlage: "JOS-QM-FB-IBK-001", version: "2.0", von: "Nadine Prinz", drole: "qm" },
      { akteur: {}, tag: "2026-12-06", geste: { id: "x", uhr: "2026-12-06T10:00" } });
    expect(r2.args[0].von).toBe("Nadine Prinz");
    // Sans vorlage, rien ne se joue : on le dit, on n'invente pas de modèle.
    const r3 = await bauen({ version: "2.0" }, ctxDe("qm", "Nadine Prinz", "qm"));
    expect(r3.unspielbar).toMatch(/vorlage/);
  });

  // ④ ----------------------------------------------------------
  it("④ kraftstoffRepository.einreichen : la phrase du Drehbuch reste sur la ligne de preuve, hors de la charge", async () => {
    const bauen = AUFRUFER["kraftstoffRepository.einreichen"];
    const phrase = "Kraftstoff B01 · Anfrage 28 · adresse invalide → refus";
    const r = await bauen(
      { name: "Lukas Brandt", maId: "m05", grund: phrase, besonderheit: true,
        betragVorschlag: 100, schichtInfo: { baustelle: "VT2609-B01 Frankfurt" } },
      ctxDe("mitarbeiter", "Lukas Brandt", "mitarbeiter", "2026-12-02"));
    expect(r.unspielbar).toBeUndefined();
    expect(r.monde).toBeUndefined();
    const [a] = r.args;
    // La porte n'a pas de `grund` : son champ de motif s'appelle
    // `besonderheitGrund` (motivFehler, kraftstoff/logic.js).
    expect(Object.prototype.hasOwnProperty.call(a, "grund")).toBe(false);
    // Elle garde tout le reste, à l'identique.
    expect(a.besonderheit).toBe(true);
    expect(a.betragVorschlag).toBe(100);
    expect(a.maId).toBeTruthy();
    // Et la phrase n'est pas perdue : elle nomme la ligne de preuve.
    expect(r.objekt.grund).toBe(phrase);
  });

  // ⑤ ----------------------------------------------------------
  it("⑤ aktenRepository.konsolidieren : la clef des droits ne se passe que si le geste la NOMME", async () => {
    const bauen = AUFRUFER["aktenRepository.konsolidieren"];
    const gruppe = { baustelle: "VT2609-B01 Frankfurt", namen: ["VT2609-B01 Frankfurt"], anrs: ["A9001001"], pnrs: [] };
    // Le geste réel du Drehbuch : il ne nomme aucun `schreibRechte`.
    const r = await bauen(
      { gruppe, kunde: "DB InfraGO · RB Mitte", jetzt: "2026-11-28T10:00:00.000Z",
        optionen: { drole: "lnb", akteur: "Carla Ihde", grund: "" } },
      ctxDe("lnb", "Carla Ihde", "lnb"));
    const [, opt] = r.args;
    // ABSENT, et non `null` : c'est la différence que la porte lit
    // (`schreibRechte === undefined ? schreibRechteAktuell() : schreibRechte`,
    // projekte/repository.js:254). Un `null` explicite lui faisait juger la
    // matrice d'usine, donc ignorer le droit que le contrôle venait de retirer.
    expect(Object.prototype.hasOwnProperty.call(opt, "schreibRechte")).toBe(false);
    expect(opt.drole).toBe("lnb");
    expect(opt.akteur).toBe("Carla Ihde");
    // Nommé par le geste, il passe — y compris `null`, s'il est voulu.
    const r2 = await bauen(
      { gruppe, optionen: { drole: "lnb", schreibRechte: { akte: ["master"] } } },
      ctxDe("lnb", "Carla Ihde", "lnb"));
    expect(r2.args[1].schreibRechte).toEqual({ akte: ["master"] });
  });

  // ⑥ ----------------------------------------------------------
  it("⑥ le juge du mois ferme le mois que le geste ÉCRIT, pas celui du jour joué", () => {
    // `bueroRepository.monatOeffnen`, joué le 03.12, rouvre « 2026-11 ».
    expect(monatDes({ tag: "2026-12-03", geste: { eingabe: { monat: "2026-11", grund: "réouverture" } } }))
      .toBe("2026-11");
    // `zeitbefundRepository.abrechnungNachtragen`, joué le 04.12, Nachtrag
    // daté du 26.11 : le mois de l'écriture est novembre.
    expect(monatDes({ tag: "2026-12-04", geste: { eingabe: { tag: "2026-11-26", minuten: 360 } } }))
      .toBe("2026-11");
    // `datum` garde sa place, et le mois NOMMÉ passe devant une date.
    expect(monatDes({ tag: "2026-12-04", geste: { eingabe: { datum: "2026-10-30" } } })).toBe("2026-10");
    expect(monatDes({ tag: "2026-12-04", geste: { eingabe: { monat: "2026-09", datum: "2026-10-30" } } }))
      .toBe("2026-09");
    // Un geste qui ne date RIEN retombe sur le jour joué — l'ancien défaut.
    expect(monatDes({ tag: "2026-12-04", geste: { eingabe: { was: "sans date" } } })).toBe("2026-12");
    expect(monatDes({ tag: "2026-12-04", geste: {} })).toBe("2026-12");
    // Et un mois mal formé ne devient pas un mois : il ne décide de rien.
    expect(monatDes({ tag: "2026-12-04", geste: { eingabe: { monat: "novembre" } } })).toBe("2026-12");
  });

  // ⑦ ----------------------------------------------------------
  it("⑦ le juge du motif ne réclame au journal qu'un motif ARRIVÉ à la porte", () => {
    const phrase = "Kraftstoff B01 · Anfrage 28 · adresse invalide → refus";
    // La phrase du Drehbuch qui ne descend pas dans l'appel : rien à exiger.
    expect(motivDerPorte({ geste: { eingabe: { grund: phrase } },
      built: { args: [{ maId: "m05", besonderheit: true }] } })).toBe(null);
    // Le même mot, remis à la porte sous un nom de motif de la maison : exigé.
    expect(motivDerPorte({ geste: { eingabe: { grund: phrase } },
      built: { args: [{ maId: "m05", grund: phrase }] } })).toBe(phrase);
    expect(motivDerPorte({ geste: { eingabe: { grund: phrase } },
      built: { args: ["dok-1", { begruendung: phrase }] } })).toBe(phrase);
    // Et sous une enveloppe (`optionen: { grund }`), l'idiome des registres.
    expect(motivDerPorte({ geste: { eingabe: { grund: phrase } },
      built: { args: [{ id: "x" }, { optionen: { grund: phrase } }] } })).toBe(phrase);
    // Un motif passé en position nue compte aussi.
    expect(motivDerPorte({ geste: { eingabe: { grund: phrase } },
      built: { args: ["dok-1", phrase] } })).toBe(phrase);
    // Pas de motif au geste : rien à chercher.
    expect(motivDerPorte({ geste: { eingabe: {} }, built: { args: [{ grund: phrase }] } })).toBe(null);
  });
});
