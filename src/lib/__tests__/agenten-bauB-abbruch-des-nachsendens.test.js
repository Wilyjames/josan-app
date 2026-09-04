// ============================================================
//  04.09.2026, ronde ABC — BANC DE CONSTRUCTION · « LA COUPURE DU REJEU SE
//  DIT, SANS SE REMETTRE DANS LA FILE QU'ELLE VIDE » (liste B, [lib]).
//
//  CE QUI ETAIT MESURE. `ausstandSendenIntern` s'ARRETE sur une session morte
//  (`break`, n°339) et RETIENT sur une collision (n°428 en differe) : deux
//  coupures qui laissent des saisies non parties. Aucune n'ecrivait de ligne
//  de Verlauf — le seul temoin etait un `console.warn` que personne ne relit,
//  et un bandeau qui compte sans dire ni QUAND ni POURQUOI le rejeu s'est
//  arrete.
//
//  ET LE PIEGE QUI EXPLIQUE POURQUOI ELLE N'Y ETAIT PAS. `logEreignis` ecrit
//  `state:eventlog` par `sSet` — le MEME chemin qui, hors ligne ou sur une
//  session morte, MET EN FILE. Tracer la coupure dans la boucle remettrait
//  donc un evenement dans la file qu'on vide : au rejeu suivant il echoue, on
//  trace, on remet — une file qui ne se vide plus, et qui GROSSIT d'un cran a
//  chaque tentative. Une trace qui fabrique la panne qu'elle raconte.
//
//  LES DEUX REGLES, jouees ici :
//   ① la ligne s'ecrit APRES la boucle, sur une file deja dans son etat
//     final — elle raconte un fait accompli ;
//   ② `state:eventlog` N'ENTRE PAS dans la file pendant cette ecriture-la :
//     la ligne reste RELISIBLE (memoire + miroir), elle ne fait pas naitre
//     le cycle, et le fait est DIT au lieu d'etre avale.
//
//  Aucune source n'est lue : on monte un vrai `storage.js` a neuf, avec un
//  serveur qu'on peut faire mourir, et on demande ensuite a la file et au
//  Verlauf ce qu'ils portent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const A = "state:lohn";
const B = "state:finanzen";
const VERLAUF = "state:eventlog";

/** Un « mode equipe » qu'on peut faire tomber, refuser, ou tuer. */
function umgebung() {
  const platte = new Map();
  const server = new Map();
  const zustand = { tot: false, offline: false, kollision: null, versuche: [] };
  vi.stubGlobal("localStorage", {
    getItem: (k) => (platte.has(k) ? platte.get(k) : null),
    setItem: (k, v) => platte.set(k, String(v)),
    removeItem: (k) => platte.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(k) {
        if (zustand.offline) throw new Error("kein Netz");
        if (zustand.tot) { const e = new Error("JWT expired"); e.status = 401; throw e; }
        return server.has(k) ? { value: server.get(k) } : null;
      },
      async set(k, v) {
        zustand.versuche.push(k);
        if (zustand.offline) throw new Error("kein Netz");
        if (zustand.tot) { const e = new Error("JWT expired"); e.status = 401; throw e; }
        if (zustand.kollision === k) { const e = new Error("Version"); e.kollision = true; throw e; }
        server.set(k, v);
      },
    },
  });
  return { platte, server, zustand };
}

let U;
beforeEach(() => { U = umgebung(); vi.resetModules(); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const laden = async () => ({ S: await import("../storage.js"), V: await import("../verlauf.js") });

/** Deux saisies dans le tunnel : elles attendent le reseau (grund « netz »). */
async function imTunnel(S) {
  U.zustand.offline = true;
  await S.sSet(A, { grundlohn: 15 });
  await S.sSet(B, { kasse: 1 });
  U.zustand.offline = false;
  expect(S.ausstehendeSchreibungen().map((x) => x.key).sort()).toEqual([B, A].sort());
}

const spuren = async (V, aktion) =>
  (await V.verlaufListe()).filter((e) => e.aktion === aktion);

describe("le constat qui a motive la construction", () => {
  it("un rejeu qui s'arrete sur une session morte laisse la file PLEINE", async () => {
    const { S } = await laden();
    await imTunnel(S);
    U.zustand.tot = true;
    const r = await S.ausstandSenden();
    expect(r.gesendet, "la session est morte : rien ne part").toBe(0);
    expect(r.offen, "et tout reste — c'est bien une coupure").toBeGreaterThan(0);
  });
});

describe("① la coupure LAISSE SA LIGNE — session morte", () => {
  it("le Verlauf porte l'arret : avant → apres, le motif, et le compte", async () => {
    const { S, V } = await laden();
    await imTunnel(S);
    U.zustand.tot = true;
    const r = await S.ausstandSenden();
    const l = await spuren(V, "ausstand_nachsenden_abgebrochen");
    expect(l, "une coupure muette est un mensonge").toHaveLength(1);
    expect(l[0].vorher).toBe("nachsenden");
    expect(l[0].nachher).toBe("abgebrochen");
    expect(l[0].grund).toBe("sitzung_tot");
    expect(l[0].domaene).toBe("system");
    expect(l[0].ts, "jamais un nom seul : l'evenement est date (cahier §1)").toBeTruthy();
    expect(l[0].details.offen, "la ligne dit combien restent").toBe(r.offen);
    expect(l[0].details.gesendet).toBe(r.gesendet);
    expect(l[0].ref, "et sur quelle clef le rejeu s'est arrete").toBeTruthy();
  });

  it("la ligne raconte un FAIT ACCOMPLI : elle est ecrite APRES le vidage", async () => {
    // Regle ① — le compte qu'elle porte est celui de la file DEJA figee.
    const { S, V } = await laden();
    await imTunnel(S);
    await S.ausstandSenden();                    // la file part entierement
    expect(S.ausstehendeSchreibungen(), "rien ne reste").toHaveLength(0);
    U.zustand.offline = true;
    await S.sSet(A, { grundlohn: 16 });
    U.zustand.offline = false;
    U.zustand.tot = true;
    await S.ausstandSenden();
    const l = await spuren(V, "ausstand_nachsenden_abgebrochen");
    expect(l[0].details.offen, "l'etat FINAL, pas un instantane du milieu").toBe(1);
  });
});

describe("② AUCUNE BOUCLE NE NAIT — la trace n'entre pas dans la file", () => {
  it("apres la coupure, `state:eventlog` n'attend PAS dans la file", async () => {
    const { S } = await laden();
    await imTunnel(S);
    U.zustand.tot = true;
    await S.ausstandSenden();
    const keys = S.ausstehendeSchreibungen().map((x) => x.key);
    expect(keys, "la ligne de la coupure s'y remettrait a chaque tour")
      .not.toContain(VERLAUF);
    expect(keys.sort(), "seules les saisies de l'utilisateur attendent").toEqual([B, A].sort());
  });

  it("trois rejeux de suite : la file ne GROSSIT pas d'un seul cran", async () => {
    const { S } = await laden();
    await imTunnel(S);
    U.zustand.tot = true;
    const tailles = [];
    for (let i = 0; i < 3; i++) {
      await S.ausstandSenden();
      tailles.push(S.ausstehendeSchreibungen().length);
    }
    expect(tailles, "une file qui grossit a chaque tentative = le cycle").toEqual([2, 2, 2]);
  });

  it("…et la ligne reste RELISIBLE malgre tout : ecrite en memoire, pas perdue", async () => {
    const { S, V } = await laden();
    await imTunnel(S);
    U.zustand.tot = true;
    await S.ausstandSenden();
    // Elle ne partira pas au serveur (la session est morte) — mais elle est
    // LA, lisible a l'ecran Verlauf. Dit, jamais avale.
    expect(await spuren(V, "ausstand_nachsenden_abgebrochen")).toHaveLength(1);
  });

  it("la fenetre est ETROITE : hors coupure, le journal repart en file comme avant", async () => {
    const { S, V } = await laden();
    U.zustand.offline = true;
    await V.logEreignis({ domaene: "system", aktion: "abc_probe" });
    U.zustand.offline = false;
    expect(S.ausstehendeSchreibungen().map((x) => x.key),
      "le garde ne vaut QUE pendant l'ecriture de la coupure").toContain(VERLAUF);
  });
});

describe("③ la COLLISION est une coupure elle aussi — elle retient une saisie", () => {
  it("la retenue laisse sa ligne, avec son motif propre", async () => {
    const { S, V } = await laden();
    await imTunnel(S);
    U.zustand.kollision = A;
    const r = await S.ausstandSenden();
    expect(r.zurueckgehalten, "la saisie refusee attend un geste (n°404)").toBe(1);
    const l = await spuren(V, "ausstand_nachsenden_abgebrochen");
    expect(l).toHaveLength(1);
    expect(l[0].grund).toBe("kollision");
    expect(l[0].ref).toBe(A);
    expect(S.ausstehendeSchreibungen().map((x) => x.key),
      "rien n'est perdu : la saisie reste").toContain(A);
  });

  it("la PREMIERE coupure fait foi — la ligne raconte l'arret, pas chaque clef", async () => {
    const { S, V } = await laden();
    U.zustand.offline = true;
    await S.sSet(A, { grundlohn: 15 });
    await S.sSet(B, { kasse: 1 });
    U.zustand.offline = false;
    U.zustand.kollision = A;
    await S.ausstandSenden();
    expect(await spuren(V, "ausstand_nachsenden_abgebrochen"),
      "une ligne par ARRET, pas une par clef").toHaveLength(1);
  });
});

describe("④ un rejeu qui REUSSIT ne raconte aucune coupure", () => {
  it("file videe, journal silencieux : on ne salit pas le Verlauf pour rien", async () => {
    const { S, V } = await laden();
    await imTunnel(S);
    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(2);
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
    expect(await spuren(V, "ausstand_nachsenden_abgebrochen"),
      "aucune coupure n'a eu lieu").toHaveLength(0);
  });

  it("un tunnel qui dure n'est pas une coupure : la saisie repart seule", async () => {
    const { S, V } = await laden();
    await imTunnel(S);
    U.zustand.offline = true;
    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(0);
    expect(await spuren(V, "ausstand_nachsenden_abgebrochen"),
      "ce qui attend le reseau repart tout seul — rien a raconter").toHaveLength(0);
  });
});
