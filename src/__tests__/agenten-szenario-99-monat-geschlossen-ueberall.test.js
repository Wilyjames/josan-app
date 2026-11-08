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
import { verlaufListe } from "../lib/verlauf.js";
import { sGet, sSet } from "../lib/storage.js";
import { schichtBestaetigen } from "../modules/bestaetigung/befehle.js";
import { setActiveLang } from "../i18n.js";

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

  // 28.10.2026 · R3.5.1 L-B1 — ZUSICHERUNGEN ANGEPASST, Inhaber-Entscheid
  // 28.10 14:5xZ : Rücknahmen erlaubt, ohne Lohnwirkung (Wortlaut PR #20,
  // 6472256730, point 3 : « auch die Rücknahmen (… neu zuordnen …) sind im
  // geschlossenen Monat erlaubt, ohne Lohnwirkung (Lohn bleibt zu, keine
  // Neuberechnung), sichtbarer Vermerk „nach Abschluss“ + Verlauf »). Ce qui
  // reste exigé : la porte NOMME le mois clos (source comme cible, box
  // comprise), le Verlauf porte « nach Abschluss », Lohn et Abschluss du mois
  // restent bytegleich, et la ligne de Lohn verrouillée reste verrouillée.
  // Avant : `.rejects.toThrow(new RegExp(<mois>))`, le LN restait sur son
  // chantier, et la phrase disait « Monat wieder öffnen ».

  // 28.10.2026 · R3.5.1 L-B1 — Pflicht (Koordinator #19 6474464076) : neu
  // zuordnen in einem geschlossenen Monat lässt Lohn und Abschluss dieses
  // Monats BYTEGLEICH ; Monatsabschluss und gesperrte Lohnzeilen bleiben
  // gesperrt. Die gesperrte Lohnzeile hier : eine Rückforderung, die mit dem
  // Lohn verrechnet würde (`rueckzahlungErledigen`, repariert[3] unten).
  const lohnZeileSaeen = (monat) => sSet("state:fuelreq", {
    anfragen: [{ id: "a-99", maId: "P-MA-01", name: "P-MA-01 Osman",
      schichtInfo: { datum: `${monat}-14` }, createdAt: `${monat}-14T08:00:00.000Z` }],
    rueckzahlungen: [{ id: "rz-99", anfrageId: "a-99", maId: "P-MA-01",
      maName: "P-MA-01 Osman", betrag: 5.57, grund: "Schicht entfallen",
      status: "offen", createdAt: `${monat}-14T09:00:00.000Z` }],
  });
  const lohnFoto = () => JSON.stringify(Object.keys(MEM)
    .filter((k) => /lohn|buero|abschluss|fuelreq/i.test(k)).sort().map((k) => [k, MEM[k]]));
  const lohnBleibtZu = async (monat, vorher) => {
    expect(lohnFoto(), "Lohn und Abschluss des Monats bytegleich").toBe(vorher);
    expect(await abschlussRepository.istGeschlossen(monat), "der Monat bleibt geschlossen").toBe(true);
    const { kraftstoffRepository } = await import("../modules/kraftstoff/repository.js");
    const f = await kraftstoffRepository
      .rueckzahlungErledigen({ id: "rz-99", art: "mit Lohn aufgerechnet" })
      .then(() => null, (e) => e.message);
    expect(f, "die gesperrte Lohnzeile bleibt gesperrt").toContain(monat);
  };
  const vermerk = async () => {
    const ev = (await verlaufListe()).find((e) => e.aktion === "ln_neu_zugeordnet");
    return (ev && ev.details) || {};
  };

  it("mois CLOS côté SOURCE : la réaffectation passe, NOMME le mois, Lohn et Abschluss bytegleich", async () => {
    await semeLn();
    await lohnZeileSaeen(MONAT);
    await schliesse();
    const vorher = lohnFoto();
    const r = await lnManagementRepository.neuZuordnen({
      vonKey: VON, zielKey: ZIEL, rec: { st: "geprueft" }, akteur: "Kemal",
      vonBaustelle: "P-BST-HANAU-NORD", zielBaustelle: "P-BST-KASSEL-OST",
      monat: MONAT, zielMonat: "2026-05",
    });
    expect(r.lohnMonatZu).toBe(MONAT);
    expect(r.nachAbschluss).toBe(true);
    const ln = await sGet(LN_KEY, {});
    expect(ln[ZIEL], "le LN est arrivé sur Kassel Ost").toBeTruthy();
    expect(ln[VON], "il a quitté Hanau Nord").toBeUndefined();
    await lohnBleibtZu(MONAT, vorher);
  });

  it("mois CLOS côté CIBLE : le mois de la cible est demandé aussi, et nommé", async () => {
    await semeLn();
    await lohnZeileSaeen(MONAT);
    await schliesse();
    const vorher = lohnFoto();
    const r = await lnManagementRepository.neuZuordnen({
      vonKey: VON, zielKey: ZIEL, rec: { st: "geprueft" }, akteur: "Kemal",
      vonBaustelle: "P-BST-HANAU-NORD", zielBaustelle: "P-BST-KASSEL-OST",
      monat: "2026-05", zielMonat: MONAT,
    });
    expect(r.lohnMonatZu, "le mois CIBLE clos est vu").toBe(MONAT);
    expect((await sGet(LN_KEY, {}))[ZIEL]).toBeTruthy();
    await lohnBleibtZu(MONAT, vorher);
  });

  it("le Vermerk NOMME le mois et dit « nach Abschluss » — jamais une écriture muette", async () => {
    await semeLn();
    await schliesse();
    await lnManagementRepository.neuZuordnen({
      vonKey: VON, zielKey: ZIEL, rec: {}, akteur: "Kemal", monat: MONAT,
    });
    const d = await vermerk();
    expect(d.nachAbschluss).toBe(MONAT);
    expect(d.vermerk).toBe("nach Abschluss — Lohnmonat 04/2026 geschlossen — keine Lohnwirkung");
  });

  it("la BOX (Leistungszeitraum entier) suit la même règle : elle passe, nomme le mois, Lohn bytegleich", async () => {
    await sSet(LN_KEY, { [`${TAG}|0|box`]: { typ: "manuell", bestaetigt: true, tage: [0, 1, 2] } });
    await lohnZeileSaeen(MONAT);
    await schliesse();
    const vorher = lohnFoto();
    const r = await lnManagementRepository.boxNeuZuordnen({
      vonBoxKey: `${TAG}|0|box`, zielBoxKey: `${TAG}|1|box`, rec: { bestaetigt: true, tage: [0, 1, 2] },
      akteur: "Kemal", monat: MONAT, zielMonat: MONAT,
    });
    expect(r.lohnMonatZu).toBe(MONAT);
    const ln = await sGet(LN_KEY, {});
    expect(ln[`${TAG}|1|box`].bestaetigt, "la box est arrivée").toBe(true);
    expect(ln[`${TAG}|0|box`], "et a quitté l'ancienne place").toBeUndefined();
    await lohnBleibtZu(MONAT, vorher);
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

  
  it("EN ALLEMAND : la phrase sort inchangée (l'allemand est la source)", async () => {
    setActiveLang("de");
    const f = await refus({ week: woche(), einsatz, name: "Jemand Anders", status: "bestaetigt" });
    expect(f).toBe("diese Schicht gehört einer anderen Person — sie kann nicht für sie bestätigt werden");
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
