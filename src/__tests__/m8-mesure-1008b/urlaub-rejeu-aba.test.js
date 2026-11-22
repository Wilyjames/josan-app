// ============================================================
//  M8 · MESURE n°1008 (b) « d3-19 » — 22.11.2026, base prod 444f0ee967.
//  Constat : un REJEU TARDIF « A-B-A » de `urlaubSpeichern` recompterait
//  +2 jours de congé (solde diminué de 2 jours de trop).
//
//  MESURE SEULE : aucun fichier applicatif touché. MA FICTIF, aucune donnée
//  réelle. La clé `urlaub:op_id_einmal` est posée par la CARTE
//  (`_readFromFuerBank`, chemin réel backendFlag → schalterKarte → luAn),
//  pas forcée par `luSchalterSetzen` : on mesure ce que la carte de prod
//  (valeur « an », lecture M3 carte 1058, cartes cibles s7) donne.
//
//  Écriture par ÉVÉNEMENT : `urlaubSpeichern` applique la DIFFÉRENCE
//  saisie − basis à la valeur fraîche (repository.js:2058-2066). Sans
//  identité d'opération, A rejouée après B ré-applique sa différence.
//  Garde : `urlaubOpWahl` / `urlaubOpSchonGetan` / `urlaubOpMerken`
//  (urlaubOp.js), sous la clé, mémoire bornée aux 20 dernières opérations.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { verlaufListe } from "../../lib/verlauf.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { urlaubRest } from "../../modules/verwaltung/logic.js";
import { luSchalterSetzen, LU_SCHALTER } from "../../modules/abwesenheit/luSchalter.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const MA = "mesure-1008b-ma-fiktiv";
const QUI = "Banc M8 · Verwaltung fictive";
const K = LU_SCHALTER.OP_ID_EINMAL;
const JETZT = new Date("2026-11-22T12:00:00+01:00");

async function konto() {
  const S = (await sGet(VERWALTUNG_KEY, null)) || {};
  return (S.urlaubKonto || {})[MA] || null;
}
const rest = async () => urlaubRest(await konto(), JETZT);
async function spuren() {
  return (await verlaufListe("verwaltung")).filter((e) => e.aktion === "urlaubkonto_korrigiert");
}
const speichern = (k) => verwaltungRepository.urlaubSpeichern(MA, { ...k }, QUI);
// genommen : A mène 0 → 2, B mène 2 → 3 (fiche relue après A).
const gA = (opId) => ({ anspruch: 24, genommen: 2, uebertrag: 0, jahr: 2026,
  basis: { anspruch: 24, genommen: 0, uebertrag: 0 }, ...(opId ? { opId } : {}) });
const gB = (opId) => ({ anspruch: 24, genommen: 3, uebertrag: 0, jahr: 2026,
  basis: { anspruch: 24, genommen: 2, uebertrag: 0 }, ...(opId ? { opId } : {}) });
// anspruch (forme du banc d3-19 d'origine, « +2 jours ») : 24 → 26 puis 26 → 28.
const aA = { anspruch: 26, genommen: 0, uebertrag: 0, jahr: 2026, basis: { anspruch: 24, genommen: 0, uebertrag: 0 } };
const aB = { anspruch: 28, genommen: 0, uebertrag: 0, jahr: 2026, basis: { anspruch: 26, genommen: 0, uebertrag: 0 } };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  luSchalterSetzen(K, null);
  _readFromFuerBank(null);
  // état de départ, sans basis (« la saisie fait foi ») : Anspruch 24, rien pris.
  await speichern({ anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
});
afterEach(() => { _readFromFuerBank(null); luSchalterSetzen(K, null); });

describe("1008b · carte SANS la clé (AUS) — le défaut existe dans le code", () => {
  it("ÉCART MESURÉ : A, B puis A tardive → genommen 5 au lieu de 3, solde 19 au lieu de 21 (−2 jours)", async () => {
    await speichern(gA()); await speichern(gB());
    expect((await konto()).genommen).toBe(3);
    expect(await rest()).toBe(21);
    await speichern(gA());                       // rejeu tardif de A
    expect((await konto()).genommen, "AUS : A ré-applique sa différence +2").toBe(5);
    expect(await rest(), "AUS : solde 2 jours trop bas").toBe(19);
  });
  it.fails("ATTENDU (échoue sous AUS) : le rejeu tardif de A laisse genommen à 3", async () => {
    await speichern(gA()); await speichern(gB()); await speichern(gA());
    expect((await konto()).genommen).toBe(3);
  });
  it("ÉCART MESURÉ, forme d3-19 : anspruch 24 → 26 → 28, A tardive → 30 (+2 jours accordés à tort)", async () => {
    await speichern(aA); await speichern(aB); await speichern(aA);
    expect((await konto()).anspruch).toBe(30);
  });
});

describe("1008b · carte de prod (urlaub:op_id_einmal = « an ») — le défaut est absent", () => {
  beforeEach(() => _readFromFuerBank({ [K]: "an" }));

  it("chemin de la carte réel : sans forçage, luAn lit « an »", async () => {
    const { luAn } = await import("../../modules/abwesenheit/luSchalter.js");
    expect(luAn(K)).toBe(true);
  });

  it("écran (un jeton par clic) : A, B, puis A tardive (même jeton) → genommen 3, solde 21, schonGetan", async () => {
    await speichern(gA("tok-a")); await speichern(gB("tok-b"));
    const n = (await spuren()).length;
    const r = await speichern(gA("tok-a"));
    expect(r.schonGetan).toBe(true);
    expect((await konto()).genommen).toBe(3);
    expect(await rest()).toBe(21);
    expect((await spuren()).length, "aucune ligne de Verlauf pour le rejeu").toBe(n);
  });

  it("repli sans jeton (identité par contenu) : A, B, A tardive → genommen 3 ; forme d3-19 : anspruch reste 28", async () => {
    await speichern(gA()); await speichern(gB());
    expect((await speichern(gA())).schonGetan).toBe(true);
    expect((await konto()).genommen).toBe(3);
    await speichern(aA); await speichern(aB); await speichern(aA);
    expect((await konto()).anspruch).toBe(28);
  });

  it("deux rejeux de A EN VOL après B → toujours 3", async () => {
    await speichern(gA("tok-a")); await speichern(gB("tok-b"));
    await Promise.all([speichern(gA("tok-a")), speichern(gA("tok-a"))]);
    expect((await konto()).genommen).toBe(3);
  });

  it("témoin contraire : A-B-A VOULU (trois clics, trois jetons : 0→2, 2→0, 0→2) s'applique → genommen 2", async () => {
    await speichern(gA("c1"));
    await speichern({ anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026, basis: { anspruch: 24, genommen: 2, uebertrag: 0 }, opId: "c2" });
    const r = await speichern(gA("c3"));
    expect(r.schonGetan).toBeUndefined();
    expect((await konto()).genommen).toBe(2);
  });

  it("LIMITE MESURÉE (borne 20) : A rejouée après 21 opérations nouvelles sur le même compte se ré-applique (+2)", async () => {
    await speichern(gA("tok-a"));
    let g = 2;
    for (let i = 0; i < 21; i++) {             // 21 corrections réelles 2→3→2→3… (finit à 3)
      const z = g === 2 ? 3 : 2;
      await speichern({ anspruch: 24, genommen: z, uebertrag: 0, jahr: 2026, basis: { anspruch: 24, genommen: g, uebertrag: 0 }, opId: "n" + i });
      g = z;
    }
    expect((await konto()).genommen).toBe(3);
    expect((await konto()).urlaubOps.length).toBe(20);
    expect((await konto()).urlaubOps.some((x) => x.endsWith(":t:tok-a")), "tok-a est sorti de la mémoire").toBe(false);
    // (à 2, la garde `zielErreicht` couvrirait encore : la cible serait déjà atteinte)
    await speichern(gA("tok-a"));
    expect((await konto()).genommen, "au-delà de 20 opérations, le rejeu n'est plus reconnu").toBe(5);
  });
});

describe("1008b · témoin : le chemin des Anträge (genehmigt → storniert → genehmigt) suit l'ÉTAT", () => {
  // urlaubVerbuchen / urlaubStornieren sont indexés par antragId (gebuchteAntraege).
  const V = { maId: MA, antragId: "antrag-fiktiv-1", von: "2026-12-07", bis: "2026-12-08", akteur: QUI, art: "urlaub" };
  it("V, V (rejeu) → 2 jours ; V, S, V → 2 jours ; S, S → 0 : aucun double décompte", async () => {
    await verwaltungRepository.urlaubVerbuchen({ ...V });
    expect((await verwaltungRepository.urlaubVerbuchen({ ...V })).schonGebucht).toBe(true);
    expect((await konto()).genommen).toBe(2);
    await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: V.antragId, akteur: QUI, grund: "banc" });
    expect((await konto()).genommen).toBe(0);
    await verwaltungRepository.urlaubVerbuchen({ ...V });
    expect((await konto()).genommen).toBe(2);
    await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: V.antragId, akteur: QUI, grund: "banc" });
    expect((await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: V.antragId, akteur: QUI, grund: "banc" })).schon).toBe(true);
    expect((await konto()).genommen).toBe(0);
  });
});
