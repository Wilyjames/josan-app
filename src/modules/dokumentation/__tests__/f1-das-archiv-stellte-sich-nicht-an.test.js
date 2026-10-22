// ============================================================
//  F1 · 29.09.2026 — L'ARCHIVE NE FAISAIT PAS LA QUEUE.
//
//  LE FAIT. Le carnet `state:dokumentationen` a deux écrivains : la porte de
//  la Dokumentation (`archivieren`), qui y range une pièce par version, et la
//  porte des AKTE (projekte/repository.js), qui y monte ses compteurs
//  « akte|<année> » dans `sSeriell(DOKUMENTATIONEN_KEY)`. `archivieren`
//  écrivait HORS de cette file, sur la lecture faite au DÉBUT, avant de
//  dessiner et de déposer le PDF. Trois conséquences :
//    · dans un même onglet, une archive tombée entre la lecture et l'écriture
//      de la porte des AKTE disparaissait sous l'écriture de celle-ci ;
//    · dans l'autre sens, l'archive faisait reculer le compteur des AKTE ;
//    · entre deux appareils, deux archives de DEUX Abteilungen se percutaient
//      et la seconde échouait, alors que rien ne les opposait.
//
//  LE CORRECTIF. L'écriture finale entre dans la file du carnet et se pose sur
//  le carnet RELU (`archivEintragEinfuegen`, archiv.js). Un seul refus : un
//  numéro ou une version qui a pu être donné entre-temps, dit comme toute
//  collision (§14.3).
//
//  DEUX ÉTAGES.
//    UNITÉ  — la règle pure, puis la porte contre un serveur versionné : le
//             VRAI storage.js ; le faux ne tient que l'entrée-sortie, comme
//             supabase.js la décrit.
//    CHAÎNE — la vraie porte des AKTE croisée avec la vraie archive dans un
//             même onglet, puis les lecteurs de l'archive et du registre.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { normArchiv, archivEintragBauen, archivEintragEinfuegen } from "../archiv.js";
import { KOLLISION_MELDUNG } from "../../../lib/storage.js";

// Le vrai client évalué en cours de fichier écraserait le magasin posé par le
// banc (voir agenten-speicher-kollision, en-tête du 05.09).
vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// Le chargement se paie AVANT la montre : le graphe est transformé ici, une
// fois ; chaque test le réévalue ensuite à neuf, sur son propre magasin.
await import("../repository.js");
await import("../../projekte/repository.js");
await import("../../../lib/files.js");
vi.resetModules();

const CARNET = "state:dokumentationen";
const AKTEN = "state:akten";
const JETZT = new Date("2026-09-29T08:00:00.000Z");
const SPANNE = { art: "monat", schluessel: "2026-09", label: "September 2026" };
const G1 = { baustelle: "Köln Süd", namen: [], anrs: ["A-4103"], pnrs: [] };
const RECHT = { drole: "projektmanager", akteur: "Projektmanager" };

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const warteBis = async (bedingung, versuche = 400) => {
  for (let i = 0; i < versuche && !bedingung(); i++) await pause(1);
  return bedingung();
};

/** Une pièce qui porte déjà son numéro : l'archive ne la redessine pas (⑮). */
const stueck = (titel, zeilen = [["Anna", "40"]]) => ({
  dok: { titel, meta: [["Nummer", "vorläufig"]], dateiname: titel + ".pdf",
    bloecke: [{ typ: "abschnitt", ebene: 1, titel: "Inhalt" }, { typ: "tabelle", zeilen }] },
  datei: { name: titel + ".pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" },
});
const archivArgs = (abteilungId, titel, extra = {}) =>
  ({ abteilungId, spanne: SPANNE, ...stueck(titel), akteur: "Chefin", drole: "chefin", jetzt: JETZT, ...extra });
/** Ce qu'un AUTRE appareil a rangé : l'archive d'une pièce, bâtie à vide. */
const fremd = (abteilungId, titel, fokus = "") =>
  archivEintragBauen(normArchiv(null), { abteilungId, art: SPANNE.art, schluessel: SPANNE.schluessel, fokus,
    dok: stueck(titel).dok, jetzt: JETZT }).archiv;

/** LE MAGASIN, tel que supabase.js le sert : CAS quand l'attente est
 *  lisible, upsert sinon. Trois faits de chantier :
 *    `vorSchreiben` / `nachSchreiben` : ce qui se passe juste avant ou juste
 *      après qu'une écriture est posée ;
 *    `dateiHalt` : le dépôt du PDF qui traîne (le réseau, un gros fichier) ;
 *    `halten` : une LECTURE dont la réponse part avant et arrive après — le
 *      serveur répond avec l'état du moment, l'onglet la reçoit plus tard. */
function welt() {
  const tisch = new Map();
  const lager = new Map();
  const zustand = { vorSchreiben: null, nachSchreiben: null, dateiHalt: null, dateiWartet: false, halten: null };
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        const r = tisch.get(key);
        const h = zustand.halten;
        if (h && h.key === key && ++h.gezaehlt === h.nr) {
          const foto = r ? { ...r } : null;
          h.aktiv = true;
          await h.warten();
          h.aktiv = false;
          return foto ? { value: foto.value, version: foto.version, da: true } : null;
        }
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value, erwartung) {
        if (key.startsWith("file:") && zustand.dateiHalt) { zustand.dateiWartet = true; await zustand.dateiHalt; }
        if (zustand.vorSchreiben) zustand.vorSchreiben(key);
        const r = tisch.get(key);
        let version;
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) {
            const k = new Error("Kollision: " + key); k.kollision = true; throw k;
          }
          version = r.version + 1;
        } else {
          version = (r ? r.version : 0) + 1;
        }
        tisch.set(key, { value, version });
        if (zustand.nachSchreiben) zustand.nachSchreiben(key);
        return { version };
      },
      subscribe() { return () => {}; },
    },
  });
  return {
    tisch, zustand,
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    andererSchreibt: (key, wert) => {
      const r = tisch.get(key);
      tisch.set(key, { value: JSON.stringify(wert), version: (r ? r.version : 0) + 1 });
    },
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    // 22.10.2026 · SIM5 — LA PORTE N'ATTEND PLUS SA LIGNE DE VERLAUF
    // (verlauf.js `ohneWarten`, la cause du blocage silencieux) : la ligne peut
    // etre ENCORE EN ROUTE quand le banc la cherche. La maison lit son journal
    // par la porte qui attend ce qui est en route ; une lecture brute de la
    // table la pose donc aussi. Rien n'est relache : une ligne qui n'est
    // jamais ecrite manque toujours a l'appel.
    spuren: async (aktion) => {
      await (await import("../../../lib/verlauf.js")).verlaufNachholen();
      const r = tisch.get("state:eventlog");
      return (r ? JSON.parse(r.value) : []).filter((e) => e.aktion === aktion);
    },
  };
}

const laden = async () => {
  const S = await import("../../../lib/storage.js");
  const { dokumentationRepository } = await import("../repository.js");
  const { aktenRepository } = await import("../../projekte/repository.js");
  return { S, doku: dokumentationRepository, gate: aktenRepository };
};

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("UNITÉ · l'entrée se pose sur le carnet RELU (archivEintragEinfuegen)", () => {
  const leer = normArchiv(null);
  const bauen = (von, titel, fokus = "", abteilungId = "verwaltung") =>
    archivEintragBauen(von, { abteilungId, art: SPANNE.art, schluessel: SPANNE.schluessel, fokus, dok: stueck(titel).dok, jetzt: JETZT });

  it("① rien n'a bougé depuis la lecture : l'entrée se pose, le compteur de son service avance", () => {
    const b = bauen(leer, "Personalbuch");
    expect(archivEintragEinfuegen(leer, { alt: leer, archiv: b.archiv, eintrag: b.eintrag }))
      .toEqual({ archiv: { eintraege: [b.eintrag], zaehler: { "2026|VW": 1 } }, konflikt: null });
  });

  it("② la porte des AKTE a monté son compteur entre-temps : il reste, et l'entrée se pose à côté", () => {
    const b = bauen(leer, "Personalbuch");
    const r = archivEintragEinfuegen({ eintraege: [], zaehler: { "akte|2026": 3 } }, { alt: leer, archiv: b.archiv, eintrag: b.eintrag });
    expect(r.konflikt).toBeNull();
    expect(r.archiv.zaehler).toEqual({ "akte|2026": 3, "2026|VW": 1 });
  });

  it("③ une AUTRE Abteilung a rangé une pièce entre-temps : les deux pièces et les deux compteurs restent", () => {
    const b = bauen(leer, "Personalbuch");
    const lohn = fremd("lohn", "Lohnbuch");
    const r = archivEintragEinfuegen(lohn, { alt: leer, archiv: b.archiv, eintrag: b.eintrag });
    expect(r.archiv.eintraege.map((e) => e.nummer)).toEqual(["DOK-2026-LO-0001", "DOK-2026-VW-0001"]);
    expect(r.archiv.zaehler).toEqual({ "2026|LO": 1, "2026|VW": 1 });
  });

  it("④ le MÊME service a tiré un numéro entre-temps : refus nommé, rien n'est posé", () => {
    const b = bauen(leer, "Personalbuch");
    const anna = fremd("verwaltung", "Personalbuch Anna", "Anna");
    expect(archivEintragEinfuegen(anna, { alt: leer, archiv: b.archiv, eintrag: b.eintrag }))
      .toEqual({ archiv: null, konflikt: "zaehler:2026|VW" });
  });

  it("⑤ la lignée a reçu une AUTRE version entre-temps : refus nommé, jamais deux « v2 »", () => {
    const v1 = bauen(leer, "Personalbuch").archiv;
    const version = (zeilen) => archivEintragBauen(v1, { abteilungId: "verwaltung", art: SPANNE.art, schluessel: SPANNE.schluessel,
      dok: stueck("Personalbuch", zeilen).dok, jetzt: JETZT });
    const ihre = version([["Berta", "38"]]);    // rangée ailleurs pendant notre dépôt
    const unsere = version([["Carl", "12"]]);
    expect([ihre.eintrag.id, unsere.eintrag.id], "les deux se disent v2 du même numéro")
      .toEqual(["DOK-2026-VW-0001-v2", "DOK-2026-VW-0001-v2"]);
    expect(archivEintragEinfuegen(ihre.archiv, { alt: v1, archiv: unsere.archiv, eintrag: unsere.eintrag }))
      .toEqual({ archiv: null, konflikt: "linie:" + unsere.eintrag.schluesselLinie });
  });

  it("⑥ l'entrée est déjà au carnet sous son identifiant : refus nommé, jamais deux fois la même pièce", () => {
    const b = bauen(leer, "Personalbuch");
    const frisch = { eintraege: [{ ...b.eintrag, schluesselLinie: "ailleurs" }], zaehler: {} };
    expect(archivEintragEinfuegen(frisch, { alt: leer, archiv: b.archiv, eintrag: b.eintrag }))
      .toEqual({ archiv: null, konflikt: "doppelt:" + b.eintrag.id });
  });
});

describe("UNITÉ · la porte d'archivage fait la queue au carnet", () => {
  it("⑦ tant que la file du carnet est tenue, l'archive n'y écrit RIEN ; elle écrit dès qu'elle est rendue", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { S, doku } = await laden();
    let frei = null;
    const tenue = S.sSeriell(CARNET, () => new Promise((r) => { frei = r; }));
    const a = doku.archivieren(archivArgs("verwaltung", "Personalbuch September 2026"));
    expect(await warteBis(() => [...U.tisch.keys()].some((k) => k.startsWith("file:"))), "la pièce est déposée").toBe(true);
    await pause(30);
    expect(U.lies(CARNET).eintraege, "la file est tenue : le carnet n'a rien reçu").toEqual([]);
    frei();
    await tenue;
    const r = await a;
    expect(U.lies(CARNET).eintraege.map((e) => e.nummer)).toEqual([r.eintrag.nummer]);
  });

  it("⑧ un autre appareil range une AUTRE Abteilung pendant le dépôt du PDF : la file relit, les deux pièces restent", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { doku } = await laden();
    let fois = 0;
    U.zustand.vorSchreiben = (key) => { if (key.startsWith("file:") && !fois++) U.andererSchreibt(CARNET, fremd("lohn", "Lohnbuch")); };
    const r = await doku.archivieren(archivArgs("verwaltung", "Personalbuch September 2026"));
    expect(r.eintrag.nummer).toBe("DOK-2026-VW-0001");
    expect(U.lies(CARNET).eintraege.map((e) => e.nummer)).toEqual(["DOK-2026-LO-0001", "DOK-2026-VW-0001"]);
    expect(U.lies(CARNET).zaehler).toEqual({ "2026|LO": 1, "2026|VW": 1 });
    expect(await U.spuren("dokumentation_archiviert")).toHaveLength(1);
  });

  it("⑨ un autre appareil tire un numéro du MÊME service pendant le dépôt : refus dit comme une collision, un seul porteur du numéro, aucune trace", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { doku } = await laden();
    let fois = 0;
    U.zustand.vorSchreiben = (key) => {
      if (key.startsWith("file:") && !fois++) U.andererSchreibt(CARNET, fremd("verwaltung", "Personalbuch Anna", "Anna"));
    };
    await expect(doku.archivieren(archivArgs("verwaltung", "Personalbuch September 2026")))
      .rejects.toMatchObject({ kollision: true, message: KOLLISION_MELDUNG, grund: "zaehler:2026|VW" });
    expect(U.lies(CARNET).eintraege.map((e) => e.nummer), "DOK-2026-VW-0001 n'a qu'un porteur").toEqual(["DOK-2026-VW-0001"]);
    expect(await U.spuren("dokumentation_archiviert")).toHaveLength(0);
  });
});

describe("CHAÎNE · la porte des AKTE et l'archive, dans le même onglet", () => {
  it("⑩ l'archive arrive pendant que la porte des AKTE relit le carnet : la pièce ET le compteur restent, et les deux lecteurs les voient", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    U.saeen(AKTEN, { eintraege: [] });
    const { doku, gate } = await laden();
    // 1. L'archive lit le carnet, puis son PDF traîne au dépôt.
    let dateiFrei = null;
    U.zustand.dateiHalt = new Promise((r) => { dateiFrei = r; });
    const archiv = doku.archivieren(archivArgs("verwaltung", "Personalbuch September 2026"));
    expect(await warteBis(() => U.zustand.dateiWartet), "le PDF est au dépôt").toBe(true);
    // 2. La porte des AKTE ouvre un dossier. Sa SECONDE lecture du carnet, celle
    //    sur laquelle elle écrit, part maintenant et revient plus tard ; pendant
    //    ce temps le PDF se libère et l'archive court vers son écriture.
    let archivSchrieb = null;
    const archivGeschrieben = new Promise((r) => { archivSchrieb = r; });
    U.zustand.nachSchreiben = (key) => { if (key === CARNET && U.zustand.halten && U.zustand.halten.aktiv) archivSchrieb(); };
    U.zustand.halten = { key: CARNET, nr: 2, gezaehlt: 0, aktiv: false,
      warten: async () => { dateiFrei(); await Promise.race([archivGeschrieben, pause(80)]); } };
    const akte = gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT);
    const [a, k] = await Promise.all([archiv, akte]);
    // 3. Rien ne s'est perdu, ni d'un côté ni de l'autre.
    const carnet = U.lies(CARNET);
    expect(carnet.eintraege.map((e) => e.nummer), "la pièce archivée est au carnet").toEqual([a.eintrag.nummer]);
    expect(carnet.zaehler, "le compteur des AKTE et celui du service").toEqual({ "akte|2026": 1, "2026|VW": 1 });
    expect(U.lies(AKTEN).eintraege.map((e) => e.nummer)).toEqual([k.eintrag.nummer]);
    // Le lecteur de l'écran Dokumentation et celui du registre des AKTE.
    expect((await doku.archivListe({ abteilungIds: ["verwaltung"] })).map((e) => e.nummer)).toEqual(["DOK-2026-VW-0001"]);
    expect((await gate.lesen()).zaehler).toEqual({ "akte|2026": 1 });
  });
});
