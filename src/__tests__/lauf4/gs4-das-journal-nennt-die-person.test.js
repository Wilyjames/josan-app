// ============================================================
//  LAUF 4 · GS④ — LE JOURNAL NOMME LA PERSONNE, ET LE `feld` DEMANDE SON
//  DROIT.
//
//  Le lot GS④ du gate-sweep du 24.10.2026 tient ici le tas de l'APP : les
//  rouges dont la faute était bien dans le produit, plus la décision prise
//  par la coordination sur `dokumentAblage.korrekturAnfordern`, plus la
//  mesure consignée sur `aktenRepository.konsolidieren`. Le tas de
//  l'instrument (sept appels, deux juges) vit dans
//  `gs4-instrument-sieben-aufrufe.test.js`, à côté.
//
//  LE FIL COMMUN DES TROIS PREMIERS CAS, et c'est le n°159 : la colonne
//  `akteur` du Verlauf est celle d'une PERSONNE. Trois portes y mettaient
//  autre chose — un nom de magasin, un poste, un lieu — et le banc du
//  gate-sweep les a attrapées toutes les trois sous la même phrase :
//  « aucune entrée au nom de "<la personne qui jouait>" (vus : <autre
//  chose>) ».
//
//  CE QUE CHAQUE CAS ÉPROUVE, nommé un par un (jamais compté) :
//   ① distanzRepository.adresseGeaendert — « stammdaten », le magasin d'où
//      le changement vient. BEWEIS-BANC-2026-11-28.jsonl:269.
//   ② fuhrparkRepository.fahrzeugDokumentAnlegen — « Fuhrpark-Manager », le
//      poste, posé en dur par les quatre écrans du Postfach.
//      BEWEIS-BANC-2026-11-28.jsonl:292.
//   ③ kanalRepository.senden — « Kanal », le lieu, dernier recours d'un
//      `||` à trois branches. BEWEIS-BANC-2026-12-16.jsonl:96.
//   ④ dokumentAblage.korrekturAnfordern — le `feld` acceptait un profil de
//      bureau SANS le droit « dateien », et même un profil à qui la direction
//      venait de le retirer. BEWEIS-BANC-2026-11-29.jsonl:376 (WRONG ACTOR)
//      et -12-04.jsonl:187 (LIVE RIGHT REMOVED). Décision de la coordination
//      sous procuration : c'était un trou, pas un voulu.
//   ⑤ aktenRepository.konsolidieren — LA MESURE qui tranche l'inconclusif du
//      rapport : le droit retiré, la porte refuse et n'écrit rien. Le défaut
//      était dans l'appel du banc (cas ⑤ du banc voisin).
//
//  DONNÉES INVENTÉES : « Marek Wolf », « Dennis Baum », « Carla Ihde »,
//  « Nadine Prinz », « Musterstadt ». Les noms du monde VT2609 du lauf.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
  notificationsBackend: () => "demo",
}));

const { MEM, setDemo, sGet, sSet, sSeriell } = await import("../../lib/storage.js");
const { setVerlaufAkteur, EVENTLOG_KEY } = await import("../../lib/verlauf.js");
const { schreibRollen, setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
const { distanzRepository, DISTANZ_KEY } = await import("../../modules/einsatzsteuerung/repository.js");
const { distanzSchluessel } = await import("../../modules/einsatzsteuerung/logic.js");
const { fuhrparkRepository } = await import("../../modules/fuhrpark/repository.js");
const { kanalRepository } = await import("../../modules/ln/kanalRepository.js");
const { aktenRepository } = await import("../../modules/projekte/repository.js");
await import("jspdf");
await import("jspdf-autotable");

/** LES CAS DE CE BANC, PAR LEUR NOM. */
const CAS = [
  "distanz-adresse-la-personne-pas-le-magasin",
  "fuhrpark-dokument-la-personne-pas-le-poste",
  "kanal-senden-la-personne-pas-le-lieu",
  "korrektur-feld-exige-son-droit",
  "akten-konsolidieren-la-mesure",
];

const EL = { name: "Marek Wolf", rolle: "einsatzleiter", drole: "einsatzleiter" };
const FP = { name: "Dennis Baum", rolle: "fuhrpark", drole: "fuhrpark" };
const LNB = { name: "Carla Ihde", rolle: "lnb", drole: "lnb" };
const SCAN = { name: "P-scan-gs4.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQKQQ==" };

/** Le journal, une fois les écritures de suite posées. */
async function journal() {
  await sSeriell(EVENTLOG_KEY, async () => null);
  await sSeriell(EVENTLOG_KEY, async () => null);
  return sGet(EVENTLOG_KEY, []);
}
const zeileVon = async (aktion) => (await journal()).find((e) => e && e.aktion === aktion) || null;

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  GLOCKE.lots.length = 0;
  setSchreibRechteAktuell(null);
  setVerlaufAkteur(null);
});

describe("LAUF 4 · GS④ · le journal nomme la personne", () => {
  it("⓪ les cas de ce banc sont ceux qui sont nommés en tête", () => {
    expect(CAS.slice().sort()).toEqual([
      "akten-konsolidieren-la-mesure",
      "distanz-adresse-la-personne-pas-le-magasin",
      "fuhrpark-dokument-la-personne-pas-le-poste",
      "kanal-senden-la-personne-pas-le-lieu",
      "korrektur-feld-exige-son-droit",
    ]);
  });

  // ① ----------------------------------------------------------
  it("① adresseGeaendert : le Verlauf nomme Marek Wolf, et « stammdaten » descend dans le détail", async () => {
    setVerlaufAkteur(EL);
    const alt = "Im Hauptbahnhof, 60329 Frankfurt";
    const neu = "Hauptbahnhof Süd, 60329 Frankfurt";
    // La clé se FABRIQUE par la fonction de la maison : une clé écrite à la
    // main ne se relit pas (elle est normalisée), et le geste n'éprouverait
    // rien.
    await sSet(DISTANZ_KEY, { eintraege: {
      [distanzSchluessel({ art: "ma_bau", von: alt, nach: "VT2609-B01" })]: { km: 12, quelle: "geo" },
      [distanzSchluessel({ art: "ma_bau", von: "Musterstadt 1", nach: "VT2609-B01" })]: { km: 40, quelle: "geo" },
    } });
    // L'appel des deux écrans, mot pour mot (App.jsx:8801, :18576).
    const n = await distanzRepository.adresseGeaendert({ alt, neu }, "stammdaten");
    expect(n, "aucune case périmée : le geste n'a rien éprouvé").toBeGreaterThan(0);
    const z = await zeileVon("distanzen_veraltet");
    expect(z, "aucune entrée au journal").toBeTruthy();
    // LE ROUGE DU 23.10 : « aucune entrée au nom de "VT2609 Einsatzleitung ·
    // Marek Wolf" (vus : stammdaten) ».
    expect(z.akteur).toBe("Marek Wolf");
    expect(z.akteur).not.toBe("stammdaten");
    // Rien n'est perdu : l'endroit d'où vient le changement est à sa place.
    expect(z.details.quelle).toBe("stammdaten");
    expect(z.details.anzahl).toBe(n);
  });

  it("① bis adresseGeaendert : la colonne de la personne n'est plus négociable, quel que soit le mot reçu", async () => {
    setVerlaufAkteur(EL);
    const alt = "Im Hauptbahnhof, 60329 Frankfurt";
    await sSet(DISTANZ_KEY, { eintraege: {
      [distanzSchluessel({ art: "ma_bau", von: alt, nach: "VT2609-B01" })]: { km: 12, quelle: "geo" } } });
    // Un mot qui RESSEMBLE à une personne ne reprend pas la colonne :
    // `akteurPerson` ne sait pas distinguer « stammdaten » d'un nom, et c'est
    // pour cela que le partage se fait sur le SENS du paramètre (l'origine),
    // pas sur la forme du mot.
    await distanzRepository.adresseGeaendert({ alt, neu: "Hauptbahnhof Süd, 60329 Frankfurt" }, "Nadine Prinz");
    const z = await zeileVon("distanzen_veraltet");
    expect(z.akteur).toBe("Marek Wolf");
    expect(z.details.quelle).toBe("Nadine Prinz");
  });

  // ② ----------------------------------------------------------
  it("② fahrzeugDokumentAnlegen : le Verlauf nomme Dennis Baum, le poste reste sur la fiche", async () => {
    setVerlaufAkteur(FP);
    await sSet("state:fuhrpark", { fahrzeuge: [{ id: "vt2609-fz-08", kennzeichen: "AB-VT 2608" }], dokumente: [] });
    const neu = await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: "vt2609-fz-08", art: "fahrzeugschein", titel: "Fahrzeugschein AB-VT 2608",
      dateiId: "file-lauf4-fz08-schein", dateiName: "fahrzeugschein-AB-VT-2608.pdf",
      // Ce que les quatre écrans du Postfach posent en dur.
      wer: "Fuhrpark-Manager", rolle: "fuhrpark",
    });
    expect(neu && neu.id, "la pièce n'est pas entrée").toBeTruthy();
    const z = await zeileVon("fahrzeug_dokument_angelegt");
    expect(z, "aucune entrée au journal").toBeTruthy();
    // LE ROUGE DU 23.10 : « aucune entrée au nom de "VT2609 Fuhrpark ·
    // Dennis Baum" (vus : Fuhrpark-Manager) ».
    expect(z.akteur).toBe("Dennis Baum");
    expect(z.akteur).not.toBe("Fuhrpark-Manager");
    // La mention du dossier n'a pas bougé d'un mot, aux deux endroits où le
    // Postfach la lit.
    expect(neu.wer).toBe("Fuhrpark-Manager");
    expect(z.details.wer).toBe("Fuhrpark-Manager");
  });

  // ③ ----------------------------------------------------------
  it("③ kanalRepository.senden : le Verlauf nomme Carla Ihde, et « Kanal » n'a jamais parlé", async () => {
    setVerlaufAkteur(LNB);
    // Le geste réel du Drehbuch (2026-12-16.woche3.json) : il ne nomme pas
    // son auteur — à l'écran, c'est l'écran qui le remplit.
    const r = await kanalRepository.senden({
      text: "Bitte den InfraGO-Leistungsnachweis der KW01 2027 am 08.01 unterschreiben.",
    });
    expect(r.msg, "le message n'est pas parti").toBeTruthy();
    const z = await zeileVon("sakra_nachricht");
    expect(z, "aucune entrée au journal").toBeTruthy();
    // LE ROUGE DU 23.10 : « aucune entrée au nom de "VT2609 LN-Management ·
    // Carla Ihde" (vus : Kanal) ».
    expect(z.akteur).toBe("Carla Ihde");
    expect(z.akteur).not.toBe("Kanal");
  });

  it("③ bis kanalRepository.senden : l'auteur nommé garde sa colonne, et son rôle prend la sienne", async () => {
    setVerlaufAkteur(LNB);
    await kanalRepository.senden({ text: "Montag 06:00 Treffpunkt B08.", vonName: "Marco Lenz", vonRolle: "teamleiter" });
    const z = await zeileVon("sakra_nachricht");
    expect(z.akteur).toBe("Marco Lenz");
    // Le n°159 : un rôle passé par l'appelant rejoint `rolle`, sa vraie colonne.
    expect(z.rolle).toBe("teamleiter");
  });

  // ④ ----------------------------------------------------------
  describe("④ korrekturAnfordern : le `feld` exige son droit, et le terrain garde sa porte", () => {
    const feldAnfrage = (id) => dokumentAblage.korrekturAnfordern(id, {
      von: "Nadine Prinz", art: "feld", grund: "Die P-Pause am Montag stimmt nicht",
    });
    const papierLn = async () => {
      setVerlaufAkteur({ name: "Marek Wolf", drole: "teamleiter" });
      const p = await dokumentAblage.papierLnAnlegen({ datei: SCAN, herkunft: "Post", von: "Marek Wolf" });
      expect(p.refus, "le Papier-LN n'est pas entré").toBeUndefined();
      return p.dokument.id;
    };

    it("le bon acteur du passage (einsatzleiter, qui a « dateien ») passe encore : son vert ne bouge pas", async () => {
      const id = await papierLn();
      setVerlaufAkteur(EL);
      const r = await feldAnfrage(id);
      expect(r.refus, r.refus && r.refus.grund).toBeUndefined();
      expect(r.dokument).toBeTruthy();
    });

    it("un statistiker, qui n'a PAS « dateien », est refusé — le rouge WRONG ACTOR du 29.11", async () => {
      const id = await papierLn();
      setVerlaufAkteur({ name: "Nadine Prinz", rolle: "statistiker", drole: "statistiker" });
      const r = await feldAnfrage(id);
      expect(r.refus, "accepté sous « statistiker »").toBeTruthy();
      expect(r.refus.code).toBe("keine_berechtigung");
    });

    it("un lnb à qui la direction RETIRE « dateien » est refusé — le rouge LIVE RIGHT REMOVED du 04.12", async () => {
      const id = await papierLn();
      setVerlaufAkteur(LNB);
      // Le droit vivant, retiré comme le contrôle du banc le retire.
      setSchreibRechteAktuell({ dateien: schreibRollen("dateien", null).filter((x) => x !== "lnb") });
      const r = await feldAnfrage(id);
      expect(r.refus, "le droit « dateien » retiré, l'écriture passe encore").toBeTruthy();
      // Et avec son droit, le même homme passe : c'est le droit qui tranche,
      // pas le profil.
      setSchreibRechteAktuell(null);
      const r2 = await feldAnfrage(id);
      expect(r2.refus, r2.refus && r2.refus.grund).toBeUndefined();
    });

    it("LE TERRAIN GARDE SA PORTE : un Mitarbeiter n'est pas un profil de la matrice, la garde se tait", async () => {
      const id = await papierLn();
      setVerlaufAkteur({ name: "Erika Muster", rolle: "mitarbeiter", drole: "mitarbeiter" });
      const r = await dokumentAblage.korrekturAnfordern(id, {
        von: "Erika Muster", art: "feld", grund: "Beginn stimmt nicht",
      });
      expect(r.refus, "le terrain ne peut plus dire que les chiffres sont faux").toBeUndefined();
    });

    it("`kunde` et `papier` NE BOUGENT PAS : la décision ne porte que sur le `feld`", async () => {
      const id = await papierLn();
      setVerlaufAkteur({ name: "Nadine Prinz", rolle: "statistiker", drole: "statistiker" });
      const p = await dokumentAblage.korrekturAnfordern(id, {
        von: "Herr Bauüberwacher", art: "papier", grund: "Auf Papier unterschreiben",
        imAuftragVon: "Marek Wolf",
      });
      expect(p.refus, p.refus && p.refus.grund).toBeUndefined();
    });
  });

  // ⑤ ----------------------------------------------------------
  it("⑤ konsolidieren, LA MESURE : le droit « akte » retiré, la porte refuse et n'écrit rien", async () => {
    setVerlaufAkteur(LNB);
    setSchreibRechteAktuell({ akte: schreibRollen("akte", null).filter((x) => x !== "lnb") });
    let erreur = null;
    try {
      await aktenRepository.konsolidieren(
        { gruppe: { baustelle: "VT2609-B01 Frankfurt", namen: ["VT2609-B01 Frankfurt"], anrs: ["A9001001"], pnrs: [] },
          kunde: "DB InfraGO · RB Mitte", jahr: 2026 },
        // Le geste du Drehbuch : il ne NOMME aucun `schreibRechte`, donc la
        // porte lit l'ambiant — celui qu'on vient de changer.
        { drole: "lnb", akteur: "Carla Ihde", grund: "" });
    } catch (e) { erreur = e; }
    // LA MESURE, consignée : la porte refuse, et le monde ne bouge pas.
    expect(erreur, "la porte a écrit malgré le droit retiré").toBeTruthy();
    expect(String(erreur.message)).toMatch(/Keine Berechtigung/);
    expect(String(erreur.message)).toMatch(/lnb/);
    expect(MEM["state:akten"], "le registre a bougé").toBeFalsy();
    expect(MEM["state:dokumentationen"], "le carnet a bougé").toBeFalsy();
    expect((await journal()).map((e) => e.aktion)).not.toContain("akten_register_gesetzt");
    // Et avec son droit, le même homme ouvre bien le dossier : le refus ne
    // vient pas d'ailleurs.
    setSchreibRechteAktuell(null);
    const ok = await aktenRepository.konsolidieren(
      { gruppe: { baustelle: "VT2609-B01 Frankfurt", namen: ["VT2609-B01 Frankfurt"], anrs: ["A9001001"], pnrs: [] },
        kunde: "DB InfraGO · RB Mitte", jahr: 2026 },
      { drole: "lnb", akteur: "Carla Ihde", grund: "" });
    expect(ok.eintrag, "le dossier ne s'ouvre pas même avec le droit").toBeTruthy();
  });
});
