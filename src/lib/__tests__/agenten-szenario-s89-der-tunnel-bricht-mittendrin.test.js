// ============================================================
//  05.09.2026 — BANC DE SCENARIO · S89 « Die Warteschlange spielt zurück, und
//  der Tunnel bricht mittendrin ».
//
//  CE QUE LE RECIT DEMANDE, mot pour mot :
//    · 06:50 — trois entrees partent en file, hors ligne ;
//    · 07:05 — le reseau revient, le rejeu commence ;
//    · 07:05:40 — « au milieu du rejeu, le tunnel se coupe (une seule des trois
//      entrees est passee). La regle : ce qui reste RESTE EN FILE, MARQUE
//      "netz", L'ECRAN LE DIT, rien n'est envoye deux fois » ;
//    · 07:12 — retour definitif : « les deux restantes partent, une fois
//      chacune » ;
//    · ligne « Verlauf » du tableau d'impact : « la coupure est TRACEE, PAS
//      MUETTE » — et la signature d'echec nommee : « la coupure absente du
//      Verlauf ».
//
//  CE QUI ETAIT MESURE A L'ECRAN (S89, voie 5, 05.09). Deux coupures savaient
//  se dire : la session morte (n°339) et la collision (n°428). La troisieme —
//  le simple tunnel qui lache APRES le premier envoi, exactement celle du
//  recit — retombait dans le `catch` final de `ausstandSendenIntern` sans
//  motif propre : la file restait juste, le bandeau restait juste, et le
//  Verlauf ne portait AUCUNE ligne. Le rejeu partiel etait indistinguable
//  d'un rejeu complet, un jour plus tard.
//
//  LA FRONTIERE QUE CE BANC GARDE. Un tunnel qui DURE (rien ne part, tout
//  echoue) n'est PAS une coupure : il repart tout seul, et le banc ④ de
//  `agenten-bauB-abbruch-des-nachsendens` exige qu'il reste muet. Le garde est
//  `gesendet>0` : le rejeu doit avoir COMMENCE pour qu'on puisse dire qu'il
//  s'est coupe. Les deux cas sont joues cote a cote ici.
//
//  Aucune source n'est lue : on monte un vrai `storage.js` a neuf, avec un
//  serveur qu'on peut couper AU MILIEU d'un rejeu, et on demande ensuite a la
//  file, au compteur d'envois et au Verlauf ce qu'ils portent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Les trois entrees du recit : le blob de la photo, son index, puis le montant.
const FOTO = "state:dateien";
const INDEX = "state:dateiindex";
const BETRAG = "state:kraftstoff";
const VERLAUF = "state:eventlog";

/** Un « mode equipe » qu'on peut faire tomber APRES n envois reussis — la
 *  coupure du tunnel a 07:05:40, pas une coupure d'avant le depart. */
function umgebung() {
  const platte = new Map();
  const server = new Map();
  const zustand = {
    tot: false, offline: false, kollision: null,
    // `null` = pas de coupure programmee ; un nombre = le tunnel lache des que
    // ce nombre d'envois est PASSE dans ce rejeu-la.
    abbruchNach: null,
    versuche: [], gesetzt: [],
  };
  let erfolge = 0;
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
        // La coupure du tunnel a 07:05:40 : ni 401 ni collision — le reseau
        // DISPARAIT, dans les deux sens. Une simulation qui ne couperait que
        // l'ecriture serait fausse : a la station Aral, la lecture tombe aussi,
        // et c'est elle qui fait retomber le journal sur son miroir local.
        if (zustand.abbruchNach != null && erfolge >= zustand.abbruchNach)
          zustand.offline = true;
        if (zustand.offline) throw new Error("kein Netz");
        if (zustand.tot) { const e = new Error("JWT expired"); e.status = 401; throw e; }
        if (zustand.kollision === k) { const e = new Error("Version"); e.kollision = true; throw e; }
        erfolge += 1;
        zustand.gesetzt.push(k);
        server.set(k, v);
      },
    },
  });
  return { platte, server, zustand, zaehlerZurueck: () => { erfolge = 0; } };
}

let U;
beforeEach(() => { U = umgebung(); vi.resetModules(); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const laden = async () => ({ S: await import("../storage.js"), V: await import("../verlauf.js") });

/** 06:50 — les trois entrees de Dennis entrent en file dans le tunnel. */
async function dreiImTunnel(S) {
  U.zustand.offline = true;
  await S.sSet(FOTO, { blob: "tankbeleg" });
  await S.sSet(INDEX, { datei: "tankbeleg" });
  await S.sSet(BETRAG, { beleg: 68.43 });
  U.zustand.offline = false;
  expect(S.ausstehendeSchreibungen().map((x) => x.key).sort(),
    "les trois attendent le reseau").toEqual([FOTO, INDEX, BETRAG].sort());
}

const spuren = async (V, aktion) =>
  (await V.verlaufListe()).filter((e) => e.aktion === aktion);

const nurNutzer = (S) =>
  S.ausstehendeSchreibungen().map((x) => x.key).filter((k) => k !== VERLAUF);

// ------------------------------------------------------------
describe("le constat de S89 : la coupure du tunnel etait MUETTE", () => {
  it("une seule des trois passe, deux restent — et rien ne l'ecrivait nulle part", async () => {
    const { S } = await laden();
    await dreiImTunnel(S);
    U.zustand.abbruchNach = 1;                 // 07:05:40 — le tunnel lache
    const r = await S.ausstandSenden();
    expect(r.gesendet, "une seule des trois entrees est passee").toBe(1);
    expect(nurNutzer(S), "les deux autres restent — rien n'est perdu").toHaveLength(2);
  });
});

describe("① la coupure LAISSE SA LIGNE — le tunnel, motif « netz »", () => {
  it("le Verlauf porte l'arret : avant → apres, le motif, la clef, le compte", async () => {
    const { S, V } = await laden();
    await dreiImTunnel(S);
    U.zustand.abbruchNach = 1;
    const r = await S.ausstandSenden();
    const l = await spuren(V, "ausstand_nachsenden_abgebrochen");
    expect(l, "« la coupure absente du Verlauf » est la signature d'echec du recit")
      .toHaveLength(1);
    expect(l[0].domaene).toBe("system");
    expect(l[0].vorher).toBe("nachsenden");
    expect(l[0].nachher).toBe("abgebrochen");
    expect(l[0].grund, "le motif du recit, mot pour mot").toBe("netz");
    expect(l[0].ts, "jamais un nom seul : l'evenement est date (cahier §1)").toBeTruthy();
    expect(l[0].ref, "la clef sur laquelle le tunnel a lache").toBe(INDEX);
    expect(l[0].details.gesendet, "1 passee — la valeur du tableau d'impact").toBe(1);
    expect(l[0].details.offen, "2 gardees — la valeur du tableau d'impact").toBe(r.offen);
    expect(l[0].details.offen).toBe(2);
  });

  it("UNE ligne par ARRET, pas une par clef restee en file", async () => {
    const { S, V } = await laden();
    await dreiImTunnel(S);
    U.zustand.abbruchNach = 1;
    await S.ausstandSenden();
    expect(await spuren(V, "ausstand_nachsenden_abgebrochen"),
      "deux clefs sont tombees ; il n'y a eu qu'un seul arret").toHaveLength(1);
  });
});

describe("② ce qui reste est marque « netz » et repart SEUL — aucun geste exige", () => {
  it("les deux restantes portent « netz » et n'attendent aucun OK", async () => {
    const { S } = await laden();
    await dreiImTunnel(S);
    U.zustand.abbruchNach = 1;
    await S.ausstandSenden();
    const reste = S.ausstehendeSchreibungen().filter((x) => x.key !== VERLAUF);
    expect(reste.map((x) => x.grund), "le motif du recit").toEqual(["netz", "netz"]);
    expect(reste.some((x) => x.wartetAufBestaetigung),
      "une coupure reseau ne RETIENT pas : a 07:12 elles repartent seules").toBe(false);
  });

  it("07:12 — au retour definitif, les deux restantes partent UNE FOIS chacune", async () => {
    const { S } = await laden();
    await dreiImTunnel(S);
    U.zustand.abbruchNach = 1;
    await S.ausstandSenden();
    // 07:12 — retour DEFINITIF du reseau : plus aucune coupure programmee.
    U.zustand.abbruchNach = null;
    U.zustand.offline = false;
    U.zaehlerZurueck();
    const r2 = await S.ausstandSenden();
    expect(r2.gesendet, "les deux restantes").toBe(2);
    expect(nurNutzer(S), "la file est vide").toHaveLength(0);
    const fois = (k) => U.zustand.gesetzt.filter((x) => x === k).length;
    expect([fois(FOTO), fois(INDEX), fois(BETRAG)],
      "« rien n'est envoye deux fois » — 0 doublon, la signature d'echec du recit")
      .toEqual([1, 1, 1]);
  });

  it("Dennis relance le rejeu DEUX fois sous le tunnel : rien ne part en double", async () => {
    // Bord joue du recit : « repetition (Dennis relance le rejeu deux fois) ».
    const { S } = await laden();
    await dreiImTunnel(S);
    U.zustand.abbruchNach = 1;
    await S.ausstandSenden();
    await S.ausstandSenden();                  // le doigt impatient, tunnel toujours coupe
    expect(U.zustand.gesetzt.filter((x) => x === FOTO).length,
      "la premiere entree etait deja partie : elle ne repart pas").toBe(1);
    expect(nurNutzer(S), "les deux autres attendent toujours").toHaveLength(2);
  });
});

describe("③ LA FRONTIERE — un tunnel qui DURE n'est pas une coupure", () => {
  it("rien n'est parti : le Verlauf reste muet (banc ④ de la ronde ABC, tenu)", async () => {
    const { S, V } = await laden();
    await dreiImTunnel(S);
    U.zustand.abbruchNach = 0;                 // le tunnel n'a jamais rouvert
    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(0);
    expect(await spuren(V, "ausstand_nachsenden_abgebrochen"),
      "ce qui attend le reseau repart tout seul — rien a raconter").toHaveLength(0);
  });

  it("trois tentatives sous le meme tunnel : toujours zero ligne, file constante", async () => {
    const { S, V } = await laden();
    await dreiImTunnel(S);
    U.zustand.abbruchNach = 0;
    const tailles = [];
    for (let i = 0; i < 3; i++) { await S.ausstandSenden(); tailles.push(nurNutzer(S).length); }
    expect(tailles, "une file qui grossit a chaque tentative = le cycle").toEqual([3, 3, 3]);
    expect(await spuren(V, "ausstand_nachsenden_abgebrochen"),
      "trois lignes pour un tunnel qui dure noieraient le Verlauf").toHaveLength(0);
  });

  it("un rejeu COMPLET ne raconte aucune coupure", async () => {
    const { S, V } = await laden();
    await dreiImTunnel(S);
    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(3);
    expect(nurNutzer(S)).toHaveLength(0);
    expect(await spuren(V, "ausstand_nachsenden_abgebrochen")).toHaveLength(0);
  });
});

describe("④ les coupures qui RETIENNENT gardent la priorite sur le reseau", () => {
  it("session morte au milieu : le motif reste « sitzung_tot », jamais « netz »", async () => {
    const { S, V } = await laden();
    await dreiImTunnel(S);
    U.zustand.tot = true;
    await S.ausstandSenden();
    const l = await spuren(V, "ausstand_nachsenden_abgebrochen");
    expect(l).toHaveLength(1);
    expect(l[0].grund, "une session morte retient ; le reseau non").toBe("sitzung_tot");
  });

  it("collision apres un envoi reussi : le motif reste « kollision »", async () => {
    const { S, V } = await laden();
    await dreiImTunnel(S);
    U.zustand.kollision = INDEX;               // le premier passe, le second est refuse
    await S.ausstandSenden();
    const l = await spuren(V, "ausstand_nachsenden_abgebrochen");
    expect(l).toHaveLength(1);
    expect(l[0].grund, "la retenue prime : elle exige un geste, la coupure reseau non")
      .toBe("kollision");
    expect(l[0].ref).toBe(INDEX);
  });
});

describe("⑤ la trace de la coupure N'ENTRE PAS dans la file qu'elle raconte", () => {
  it("apres la coupure du tunnel, `state:eventlog` n'attend pas dans la file", async () => {
    const { S } = await laden();
    await dreiImTunnel(S);
    U.zustand.abbruchNach = 1;
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().map((x) => x.key),
      "la ligne s'y remettrait a chaque tour — la file grossirait d'un cran par tentative")
      .not.toContain(VERLAUF);
    expect(nurNutzer(S).sort(), "seules les saisies de Dennis attendent")
      .toEqual([INDEX, BETRAG].sort());
  });

  it("…et la ligne reste RELISIBLE malgre le tunnel : dite, jamais avalee", async () => {
    const { S, V } = await laden();
    await dreiImTunnel(S);
    U.zustand.abbruchNach = 1;
    await S.ausstandSenden();
    expect(await spuren(V, "ausstand_nachsenden_abgebrochen")).toHaveLength(1);
  });
});
