// ============================================================
//  S99 — « Der geschlossene Monat, überall zugleich » (SZENARIEN-100-TERRAIN)
//
//  CE QUE LA MESURE DU 05.09 A RENDU. Le mesureur n'a jamais pu fermer
//  septembre 2026 : fermer le mois RÉEL de la maison en exploitation est un
//  geste GLOBAL, interdit par la règle 4 de la vague. Six cellules du tableau
//  d'impact sont donc revenues ROUGE « non jouée » — dont deux qui nomment
//  une PORTE précise :
//
//    · porte 2 — « Kemal (lnb) tente de re-zuordnen P-LN-HANAU-37 à un autre
//      chantier — refus motivé » (LnManagementView, bouton « Neu zuordnen »,
//      localisé au code, jamais exercé) ;
//    · porte 6 — « Osman, hors ligne, confirme une Schicht du 14.09 : au
//      retour réseau elle est refusée — l'écran d'Osman doit le dire, EN
//      TURC, pas l'avaler ». Signature d'échec nommée par le scénario : « le
//      refus affiché en allemand à un profil turc ».
//
//  CE BANC FERME LES DEUX, en machine, sur un mois de banc — jamais sur
//  2026-09, qui appartient à l'exploitation.
//
//  ① LA RÉAFFECTATION LN NE DEMANDAIT LE MOIS À PERSONNE. Les trois reprises
//     voisines du même repository (`akzeptanzZuruecknehmen`, `entkoppeln`,
//     `boxZuordnungAufheben`) appellent `lnMonatVerriegelt` ; `neuZuordnen`
//     et `boxNeuZuordnen` — les deux gestes qui DÉPLACENT un Nachweis d'un
//     jour à un autre — ne la posaient nulle part. Un LN sortait d'un mois
//     clos, ou entrait dedans, sans un mot.
//
//  ② LE REFUS ÉTAIT TRADUIT ET SORTAIT EN ALLEMAND. Le banc voisin
//     `agenten-axe-r09-a8-sechs-sprachen-der-logik.test.js` prouve que les
//     phrases de refus de la Bestätigung sont au dictionnaire dans les cinq
//     langues — il pèse le DICTIONNAIRE. Personne ne pesait le CÂBLE :
//     `befehle.js` rendait la phrase en allemand brut, `App.jsx` l'affichait
//     par `toast(err.message)`. Une traduction que rien n'appelle n'est pas
//     une traduction.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { LN_KEY } from "../modules/ln/repository.js";
import { sGet, sSet } from "../lib/storage.js";
import { schichtBestaetigen } from "../modules/bestaetigung/befehle.js";
import { setActiveLang } from "../i18n.js";
import auto from "../i18n.auto.js";

// Un mois de BANC, jamais le mois réel de la maison : S99 se joue sur des
// chiffres à nous. La règle 4 de la vague interdit de fermer 2026-09.
const MONAT = "2026-04";
const TAG = "20.04-26.04";
const CHEFIN = "P-DP-CH Chefin";

const schliesse = () => abschlussRepository.schliessen({
  monat: MONAT, akteur: CHEFIN, rolle: "chefin", notiz: "S99 · banc" });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});
afterEach(() => setActiveLang("de"));

// ============================================================
//  ① LA PORTE 2 — RE-ZUORDNUNG D'UN LN SUR UN MOIS CLOS
// ============================================================
describe("S99 ① — le LN ne change plus de chantier dans un mois clos", () => {
  const VON = `${TAG}|0|0`;
  const ZIEL = `${TAG}|1|0`;

  const semeLn = () => sSet(LN_KEY, {
    [VON]: { st: "geprueft", quelle: "sakra", fileId: "f-99", wer: "P-MA-01 Osman" },
  });

  it("mois OUVERT : la réaffectation passe, comme avant (rien n'est cassé)", async () => {
    await semeLn();
    const r = await lnManagementRepository.neuZuordnen({
      vonKey: VON, zielKey: ZIEL, rec: { st: "geprueft" }, akteur: "Kemal",
      vonBaustelle: "P-BST-HANAU-NORD", zielBaustelle: "P-BST-KASSEL-OST",
      monat: MONAT, zielMonat: MONAT,
    });
    expect(r.ln[ZIEL], "le LN est arrivé sur le nouveau chantier").toBeTruthy();
    expect(r.ln[VON], "il a quitté l'ancien").toBeUndefined();
  });

  it("mois CLOS côté SOURCE : refus motivé, et le LN reste où il est", async () => {
    await semeLn();
    await schliesse();
    await expect(lnManagementRepository.neuZuordnen({
      vonKey: VON, zielKey: ZIEL, rec: { st: "geprueft" }, akteur: "Kemal",
      vonBaustelle: "P-BST-HANAU-NORD", zielBaustelle: "P-BST-KASSEL-OST",
      monat: MONAT, zielMonat: "2026-05",
    })).rejects.toThrow(new RegExp(MONAT));
    const ln = await sGet(LN_KEY, {});
    expect(ln[VON], "le LN n'a pas bougé de Hanau Nord").toBeTruthy();
    expect(ln[ZIEL], "et rien n'est arrivé sur Kassel Ost").toBeUndefined();
  });

  it("mois CLOS côté CIBLE : on ne fabrique pas une preuve que la clôture n'a pas vue", async () => {
    await semeLn();
    await schliesse();
    await expect(lnManagementRepository.neuZuordnen({
      vonKey: VON, zielKey: ZIEL, rec: { st: "geprueft" }, akteur: "Kemal",
      vonBaustelle: "P-BST-HANAU-NORD", zielBaustelle: "P-BST-KASSEL-OST",
      monat: "2026-05", zielMonat: MONAT,
    })).rejects.toThrow(new RegExp(MONAT));
    expect((await sGet(LN_KEY, {}))[ZIEL]).toBeUndefined();
  });

  it("le refus NOMME le mois et dit la sortie — jamais un bouton gris sans motif", async () => {
    await semeLn();
    await schliesse();
    const f = await lnManagementRepository.neuZuordnen({
      vonKey: VON, zielKey: ZIEL, rec: {}, akteur: "Kemal", monat: MONAT,
    }).catch((e) => e.message);
    expect(f).toContain(MONAT);
    expect(f, "la phrase dit comment sortir").toContain("Monat wieder öffnen");
  });

  it("la BOX (Leistungszeitraum entier) porte le même verrou", async () => {
    await sSet(LN_KEY, { [`${TAG}|0|box`]: { typ: "manuell", bestaetigt: true, tage: [0, 1, 2] } });
    await schliesse();
    await expect(lnManagementRepository.boxNeuZuordnen({
      vonBoxKey: `${TAG}|0|box`, zielBoxKey: `${TAG}|1|box`, rec: { bestaetigt: true },
      akteur: "Kemal", monat: MONAT, zielMonat: MONAT,
    })).rejects.toThrow(new RegExp(MONAT));
    expect((await sGet(LN_KEY, {}))[`${TAG}|0|box`].bestaetigt, "la box d'origine tient").toBe(true);
  });

  it("un mois INCONNU ne fabrique pas d'interdit — le doute ne refuse jamais", async () => {
    await semeLn();
    await schliesse();
    const r = await lnManagementRepository.neuZuordnen({
      vonKey: VON, zielKey: ZIEL, rec: {}, akteur: "Import",
      monat: null, zielMonat: "",
    });
    expect(r.ln[ZIEL], "l'appelant qui ne sait pas dater écrit comme avant").toBeTruthy();
  });
});

// ============================================================
//  ② LA PORTE 6 — LE REFUS DIT À OSMAN DANS SA LANGUE
// ============================================================
describe("S99 ② — le refus de la Bestätigung parle la langue de qui le lit", () => {
  const MONTAG = new Date("2026-04-20T00:00:00.000Z").toISOString();
  // Une semaine minimale : un homme, une Schicht, et rien d'autre.
  const woche = () => ({ tag: TAG, monday: MONTAG, blocks: [] });
  const einsatz = { id: "e-99", name: "P-MA-01 Osman", tag: 0, block: 0,
    baustelle: "P-BST-HANAU-NORD", von: "07:00", bis: "15:00", net: 480 };

  const refus = async (args) => schichtBestaetigen(args).then(() => null, (e) => e.message);

  it("le geste d'un AUTRE est refusé — et la phrase existe en turc au dictionnaire", () => {
    const clef = "diese Schicht gehört einer anderen Person — sie kann nicht für sie bestätigt werden";
    expect(auto.tr[clef], "la traduction turque est au dictionnaire").toBeTruthy();
    expect(auto.tr[clef], "…et ce n'est pas l'allemand recopié").not.toBe(clef);
  });

  it("EN ALLEMAND : la phrase sort inchangée (l'allemand est la source)", async () => {
    setActiveLang("de");
    const f = await refus({ week: woche(), einsatz, name: "Jemand Anders", status: "bestaetigt" });
    expect(f).toBe("diese Schicht gehört einer anderen Person — sie kann nicht für sie bestätigt werden");
  });

  it("EN TURC : Osman lit son refus en turc, pas en allemand — S99, porte 6", async () => {
    setActiveLang("tr");
    const f = await refus({ week: woche(), einsatz, name: "Jemand Anders", status: "bestaetigt" });
    expect(f, "le refus est arrivé en allemand sur un écran turc")
      .not.toBe("diese Schicht gehört einer anderen Person — sie kann nicht für sie bestätigt werden");
    expect(f).toBe(auto.tr["diese Schicht gehört einer anderen Person — sie kann nicht für sie bestätigt werden"]);
  });

  it("le §3.4 — « la Schicht est finie » — parle turc lui aussi", async () => {
    const clef = "Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.";
    // La Schicht du 20.04 est finie depuis longtemps : le MA ne signe plus seul.
    setActiveLang("de");
    const de = await refus({ week: woche(), einsatz, name: einsatz.name, status: "bestaetigt" });
    expect(de).toBe(clef);
    setActiveLang("tr");
    const tr = await refus({ week: woche(), einsatz, name: einsatz.name, status: "bestaetigt" });
    expect(tr).toBe(auto.tr[clef]);
    expect(tr).not.toBe(de);
  });

  it("le motif de refus obligatoire parle turc — la porte ET le magasin", async () => {
    const clef = "Ablehnungsgrund ist Pflicht — ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen";
    // Le magasin est appelé DIRECTEMENT par la cloche du Mitarbeiter : il
    // traduit lui aussi, sinon la moitié des chemins reste allemande.
    const { bestaetigungRepository } = await import("../modules/bestaetigung/repository.js");
    setActiveLang("tr");
    const f = await bestaetigungRepository.antwort({
      tag: TAG, name: einsatz.name, schichtKey: "0|0", status: "abgelehnt", grund: "",
    }).then(() => null, (e) => e.message);
    expect(f, "un refus sans motif doit être refusé").toBeTruthy();
    expect(auto.tr[clef], "la phrase est au dictionnaire").toBeTruthy();
    expect(f, "…et elle arrive traduite").toBe(auto.tr[clef]);
  });
});

// ============================================================
//  ③ LA PORTE 3 — « RÜCKFORDERUNG 5,57 € FIGÉE » (tableau d'impact S99)
//
//  L'asymétrie mesurée : ROUVRIR une Rückzahlung soldée demandait le mois ;
//  la SOLDER ne le demandait pas. Or « mit Lohn aufgerechnet » prend l'argent
//  SUR LA PAIE — donc sur le mois que la clôture vient de figer.
// ============================================================
describe("S99 ③ — la Rückforderung ne se solde plus dans un mois clos", () => {
  const ANFRAGE = { id: "a-99", maId: "P-MA-01", name: "P-MA-01 Osman",
    schichtInfo: { datum: `${MONAT}-14` }, createdAt: `${MONAT}-14T08:00:00.000Z` };
  const RZ = { id: "rz-99", anfrageId: "a-99", maId: "P-MA-01", maName: "P-MA-01 Osman",
    betrag: 5.57, grund: "Schicht entfallen", status: "offen",
    createdAt: `${MONAT}-14T09:00:00.000Z` };

  const seme = () => sSet("state:fuelreq", { anfragen: [ANFRAGE], rueckzahlungen: [RZ] });
  const lies = async () => ((await sGet("state:fuelreq", {})).rueckzahlungen || [])[0];

  it("mois OUVERT : la quittance se pose, comme avant", async () => {
    await seme();
    const { kraftstoffRepository } = await import("../modules/kraftstoff/repository.js");
    await kraftstoffRepository.rueckzahlungErledigen({ id: "rz-99", art: "zurückgezahlt" });
    expect((await lies()).status).toBe("erledigt");
  });

  it("mois CLOS : refus qui NOMME le mois, et les 5,57 € restent offen", async () => {
    await seme();
    await schliesse();
    const { kraftstoffRepository } = await import("../modules/kraftstoff/repository.js");
    const f = await kraftstoffRepository
      .rueckzahlungErledigen({ id: "rz-99", art: "mit Lohn aufgerechnet" })
      .then(() => null, (e) => e.message);
    expect(f, "solder sur un mois clos doit être refusé").toBeTruthy();
    expect(f).toContain(MONAT);
    const rz = await lies();
    expect(rz.status, "la Rückforderung est FIGÉE, pas soldée").toBe("offen");
    expect(rz.betrag, "et son montant n'a pas bougé").toBe(5.57);
  });
});
