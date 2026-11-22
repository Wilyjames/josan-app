// ============================================================
//  M3.w7 · 22.11.2026, base prod 444f0ee967 — LA MÉMOIRE BORNÉE (20) DES
//  OPÉRATIONS URLAUB. Défaut mesuré par M8 (n°1008b, it.fails « LIMITE
//  MESURÉE ») : sous `urlaub:op_id_einmal` = an, un envoi A rejoué APRÈS 21
//  opérations neuves du même compte n'est plus reconnu et ré-applique sa
//  différence (+2 jours pris).
//
//  Correctif sous la clé NEUVE `urlaub:op_gedaechtnis_1122` (AUS par défaut) :
//  le compte porte un numéro d'opération (`urlaubOpsNr`), l'écran l'envoie
//  dans `basis.opsNr` ; un jeton INCONNU préparé avant les 21 dernières
//  opérations (ou sans numéro alors que la mémoire est pleine) est REFUSÉ
//  (« veraltet, bitte neu laden »), jamais ré-appliqué en aveugle.
//  MA FICTIF, aucune donnée réelle. Clés posées par la CARTE (_readFromFuerBank).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { verlaufListe } from "../../lib/verlauf.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { luSchalterSetzen, LU_SCHALTER } from "../../modules/abwesenheit/luSchalter.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const MA = "m3w7-ma-fiktiv";
const QUI = "Banc M3.w7 · Verwaltung fictive";
const K = LU_SCHALTER.OP_ID_EINMAL;
const G = "urlaub:op_gedaechtnis_1122";

async function konto() {
  const S = (await sGet(VERWALTUNG_KEY, null)) || {};
  return (S.urlaubKonto || {})[MA] || null;
}
async function spuren() {
  return (await verlaufListe("verwaltung")).filter((e) => e.aktion === "urlaubkonto_korrigiert");
}
const speichern = (k) => verwaltungRepository.urlaubSpeichern(MA, { ...k }, QUI);
// l'écran : basis = ce qu'il a LU (dont le numéro d'opération du compte, si présent)
const envoi = (k, von, nach, opId, mitNr = true) => ({ anspruch: 24, genommen: nach, uebertrag: 0, jahr: 2026,
  basis: { anspruch: 24, genommen: von, uebertrag: 0, ...(mitNr ? { opsNr: +k.urlaubOpsNr || 0 } : {}) }, ...(opId ? { opId } : {}) });
async function nNeue(n, start, prefix = "n") {   // n corrections réelles 2↔3, chacune relit le compte
  let g = start;
  for (let i = 0; i < n; i++) {
    const z = g === 2 ? 3 : 2;
    await speichern(envoi(await konto(), g, z, prefix + i)); g = z;
  }
  return g;
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  luSchalterSetzen(K, null); luSchalterSetzen(G, null);
  _readFromFuerBank(null);
  await speichern({ anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
});
afterEach(() => { _readFromFuerBank(null); luSchalterSetzen(K, null); luSchalterSetzen(G, null); });

describe("w7 · carte prod + clé neuve AN — un envoi plus ancien que la mémoire n'est jamais ré-appliqué", () => {
  beforeEach(() => _readFromFuerBank({ [K]: "an", [G]: "an" }));

  it("ROUGE sur 444f : A (préparée au numéro 0) rejouée après 21 opérations → REFUS « veraltet », genommen reste 3", async () => {
    const vorA = await konto();
    const A = envoi(vorA, 0, 2, "tok-a");
    await speichern(A);
    expect(await nNeue(21, 2)).toBe(3);
    expect((await konto()).urlaubOps.some((x) => x.endsWith(":t:tok-a")), "tok-a est sorti de la mémoire").toBe(false);
    const n = (await spuren()).length;
    await expect(speichern(A)).rejects.toThrow(/veraltet.*neu laden/i);
    expect((await konto()).genommen, "le rejeu ne s'applique pas").toBe(3);
    expect((await spuren()).length, "aucune ligne de Verlauf pour le refus").toBe(n);
  });

  it("ROUGE sur 444f : même rejeu SANS numéro (écran d'avant) et mémoire pleine → REFUS, genommen reste 3", async () => {
    const A = envoi(await konto(), 0, 2, "tok-a", false);
    await speichern(A);
    await nNeue(21, 2);
    await expect(speichern(A)).rejects.toThrow(/veraltet/i);
    expect((await konto()).genommen).toBe(3);
  });

  it("borne exacte : un envoi NEUF préparé avant 20 opérations s'applique (il n'a pas pu être oublié)", async () => {
    const vor = await konto();
    await nNeue(20, 0);                           // finit à 0 (pair)
    const r = await speichern({ ...envoi(vor, 0, 0, "neu-x"), uebertrag: 1, basis: { ...envoi(vor, 0, 0).basis } });
    expect(r.schonGetan).toBeUndefined();
    expect((await konto()).uebertrag).toBe(1);
  });

  it("un envoi neuf préparé avant 21 opérations est refusé (prudent), puis appliqué après relecture", async () => {
    const vor = await konto();
    await nNeue(21, 0);                           // finit à 2
    await expect(speichern({ ...envoi(vor, 0, 0, "alt-y"), uebertrag: 1, basis: { ...envoi(vor, 0, 0).basis } })).rejects.toThrow(/veraltet/i);
    const frisch = await konto();
    await speichern({ ...envoi(frisch, 2, 2, "neu-y"), uebertrag: 1 });
    expect((await konto()).uebertrag).toBe(1);
    expect((await konto()).genommen).toBe(2);
  });

  it("rejeu dans la mémoire : toujours `schonGetan`, sans écriture ni Verlauf", async () => {
    const A = envoi(await konto(), 0, 2, "tok-a");
    await speichern(A); await speichern(envoi(await konto(), 2, 3, "tok-b"));
    const n = (await spuren()).length;
    expect((await speichern(A)).schonGetan).toBe(true);
    expect((await konto()).genommen).toBe(3);
    expect((await spuren()).length).toBe(n);
  });

  it("aucune écriture en double : deux départs du même envoi en vol → une seule ligne, un seul numéro", async () => {
    const n = (await spuren()).length; const nr = +(await konto()).urlaubOpsNr || 0;
    const A = envoi(await konto(), 0, 2, "tok-a");
    await Promise.all([speichern(A), speichern(A)]);
    expect((await konto()).genommen).toBe(2);
    expect((await spuren()).length).toBe(n + 1);
    expect((await konto()).urlaubOpsNr).toBe(nr + 1);
  });
});

describe("w7 · envoi normal : AUCUN compteur Urlaub ne change entre clé neuve AUS et AN", () => {
  async function ablauf() {
    await speichern(envoi(await konto(), 0, 2, "a1"));
    await nNeue(30, 2, "s");
    await speichern({ ...envoi(await konto(), 2, 2, "u1"), uebertrag: 3 });
    const k = await konto(); await speichern({ anspruch: 26, genommen: k.genommen, uebertrag: k.uebertrag, jahr: 2026,
      basis: { anspruch: 24, genommen: k.genommen, uebertrag: k.uebertrag, opsNr: +k.urlaubOpsNr || 0 }, opId: "z1" });
    const e = await konto();
    return { anspruch: e.anspruch, genommen: e.genommen, uebertrag: e.uebertrag, jahr: e.jahr, ops: e.urlaubOps, spuren: (await spuren()).map((s) => s.nachher) };
  }
  it("même anspruch / genommen / uebertrag / mémoire / Verlauf", async () => {
    _readFromFuerBank({ [K]: "an" });
    const aus = await ablauf();
    for (const k of Object.keys(MEM)) delete MEM[k];
    await speichern({ anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
    _readFromFuerBank({ [K]: "an", [G]: "an" });
    const an = await ablauf();
    expect(an).toEqual(aus);
    expect(an.genommen).toBe(2); expect(an.anspruch).toBe(26); expect(an.uebertrag).toBe(3);
  });
});

describe("w7 · clé neuve AUS — le code d'aujourd'hui", () => {
  it("absente de la carte : aucun champ neuf, et la limite mesurée par M8 reste telle quelle (5)", async () => {
    _readFromFuerBank({ [K]: "an" });
    const A = envoi(await konto(), 0, 2, "tok-a");
    await speichern(A); await nNeue(21, 2);
    await speichern(A);
    const k = await konto();
    expect(k.genommen).toBe(5);
    expect("urlaubOpsNr" in k).toBe(false);
    expect(k.urlaubOps.length).toBe(20);
  });
  it("valeur autre que « an » → AUS", async () => {
    _readFromFuerBank({ [K]: "an", [G]: "ja" });
    await speichern(envoi(await konto(), 0, 2, "tok-a"));
    expect("urlaubOpsNr" in (await konto())).toBe(false);
  });
});
