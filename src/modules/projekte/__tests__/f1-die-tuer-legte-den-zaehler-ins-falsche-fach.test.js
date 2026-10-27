// ============================================================
//  F1 · 29.09.2026 — LA PORTE RANGEAIT LE COMPTEUR DANS LE MAUVAIS TIROIR.
//
//  LE FAIT, mesuré sur 9d3b1a0d. `aktenRepository.setzen` écrivait le
//  registre ENTIER dans `state:akten`, compteur compris. Les deux écrans
//  (PhaseCSchirme, AkteAnsicht) ne lisent le compteur qu'au carnet des
//  documentations, `state:dokumentationen`, sous « akte|<année> »
//  (`aktenRegisterAus`, lib/akte.js). Un numéro tiré puis rangé par la porte
//  n'aurait jamais été relu : le dossier suivant reprenait AKTE-2026-0001. Et
//  rien ne tirait de numéro : `akteKonsolidieren` n'avait aucun appelant
//  hors des bancs.
//
//  LE CORRECTIF. La porte coud les deux magasins elle-même : le compteur
//  d'abord, au carnet, relu frais et jamais en recul ; les entrées ensuite,
//  dans `state:akten`, sans compteur. Elle consolide aussi, dans la file de
//  sa clé. Et `naechsteAkteNummer` ne réémet jamais un numéro qu'une entrée
//  porte déjà.
//
//  DEUX ÉTAGES.
//    UNITÉ  — la porte contre un serveur versionné. Le VRAI storage.js
//             (versions, collisions, file par clé) ; le faux ne tient que
//             l'entrée-sortie, comme supabase.js la décrit (même magasin que
//             agenten-speicher-kollision-und-wiederherstellung).
//    CHAÎNE — les vrais voisins : la couture que lisent les deux écrans, la
//             porte de la Dokumentation qui écrit le même carnet, et la
//             sortie d'usine qui vide les entrées et garde le compteur.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

// Le vrai client évalué en cours de fichier écraserait le magasin posé par
// le banc (voir agenten-speicher-kollision, en-tête du 05.09).
vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// Le chargement se paie AVANT la montre : le graphe est transformé ici, une
// fois ; chaque test le réévalue ensuite à neuf, sur son propre magasin.
await import("../repository.js");
await import("../../dokumentation/repository.js");
await import("../../demo/global.js");
vi.resetModules();

const AKTEN = "state:akten";
const CARNET = "state:dokumentationen";
const JETZT = new Date("2026-09-29T08:00:00.000Z");
const G1 = { baustelle: "Köln Süd", namen: [], anrs: ["A-4103"], pnrs: [] };
const G2 = { baustelle: "Bonn Hbf", namen: [], anrs: ["A-5120"], pnrs: [] };
const G3 = { baustelle: "Siegburg", namen: [], anrs: ["A-6001"], pnrs: [] };
const RECHT = { drole: "projektmanager", akteur: "Projektmanager" };

const ohneKommentare = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

/** LE MAGASIN, tel que supabase.js le sert : CAS quand l'attente est
 *  lisible, upsert sinon. `verweigertAuf` : la RLS qui dit non sur UNE clé.
 *  `vorSchreiben` : ce qu'un autre appareil fait juste avant notre écriture. */
function welt() {
  const tisch = new Map();
  const lager = new Map();
  const zustand = { verweigertAuf: new Set(), vorSchreiben: null };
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
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value, erwartung) {
        if (zustand.vorSchreiben) zustand.vorSchreiben(key);
        if (zustand.verweigertAuf.has(key)) {
          const v = new Error("permission denied for table app_state");
          v.status = 403; v.code = "42501"; throw v;
        }
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) {
            const k = new Error("Kollision: " + key); k.kollision = true; throw k;
          }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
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
    version: (key) => { const r = tisch.get(key); return r ? r.version : 0; },
  };
}

const laden = async () => {
  const { aktenRepository } = await import("../repository.js");
  const akte = await import("../../../lib/akte.js");
  return { gate: aktenRepository, akte };
};

/** Le mode démo : `MEM` pour magasin, comme le banc werksreset.rien-ne-casse. */
const demoLaden = async () => {
  const S = await import("../../../lib/storage.js");
  S.setDemo(true);
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  const { gate } = await laden();
  return { S, gate };
};

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("UNITÉ · la porte range le compteur au carnet, et nulle part ailleurs", () => {
  it("① setzen : les entrées dans state:akten SANS compteur, le compteur « akte|… » au carnet, les documentations intactes", async () => {
    const U = welt();
    const piece = { id: "DOK-2026-VW-0001-v1", nummer: "DOK-2026-VW-0001" };
    U.saeen(CARNET, { eintraege: [piece], zaehler: { "2026|VW": 1 } });
    const { gate } = await laden();
    const e1 = { nummer: "AKTE-2026-0001", schluessel: ["a:a-4103"], baustelle: "Köln Süd" };
    const r = await gate.setzen({ eintraege: [e1], zaehler: { "akte|2026": 1 } }, RECHT);
    expect(U.lies(AKTEN)).toEqual({ eintraege: [e1] });
    expect(U.lies(CARNET)).toEqual({ eintraege: [piece], zaehler: { "2026|VW": 1, "akte|2026": 1 } });
    expect(r).toEqual({ eintraege: [e1], zaehler: { "akte|2026": 1 } });
  });

  it("② le compteur ne recule jamais : un registre en retard ne rend pas un numéro sorti", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: { "akte|2026": 5 } });
    const { gate } = await laden();
    const r = await gate.setzen({ eintraege: [], zaehler: { "akte|2026": 2 } }, RECHT);
    expect(U.lies(CARNET).zaehler).toEqual({ "akte|2026": 5 });
    expect(U.version(CARNET), "rien ne monte, donc rien ne s'écrit au carnet").toBe(1);
    expect(r.zaehler).toEqual({ "akte|2026": 5 });
  });

  it("③ konsolidieren tire le numéro au compteur de la maison ; la même grappe retrouve son dossier sans rien écrire", async () => {
    const U = welt();
    const { gate } = await laden();
    const a = await gate.konsolidieren({ gruppe: G1, kunde: "DB InfraGO", jetzt: JETZT }, RECHT);
    const b = await gate.konsolidieren({ gruppe: G2, kunde: "DB InfraGO", jetzt: JETZT }, RECHT);
    expect([a.neu, a.eintrag.nummer]).toEqual([true, "AKTE-2026-0001"]);
    expect([b.neu, b.eintrag.nummer]).toEqual([true, "AKTE-2026-0002"]);
    expect(U.lies(CARNET).zaehler).toEqual({ "akte|2026": 2 });
    expect(U.lies(AKTEN).eintraege.map((e) => e.nummer)).toEqual(["AKTE-2026-0001", "AKTE-2026-0002"]);
    expect(U.lies(AKTEN), "state:akten ne porte que des entrées").not.toHaveProperty("zaehler");
    const vorher = [U.version(AKTEN), U.version(CARNET)];
    const c = await gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT);
    expect([c.neu, c.eintrag.nummer]).toEqual([false, "AKTE-2026-0001"]);
    expect([U.version(AKTEN), U.version(CARNET)]).toEqual(vorher);
  });

  it("④ deux dossiers touchés : la porte rend les deux numéros et n'écrit RIEN", async () => {
    const U = welt();
    const { gate } = await laden();
    await gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT);
    await gate.konsolidieren({ gruppe: G2, jetzt: JETZT }, RECHT);
    const vorher = [U.version(AKTEN), U.version(CARNET)];
    const beide = { baustelle: "Köln Süd", namen: [], anrs: ["A-4103", "A-5120"], pnrs: [] };
    const m = await gate.konsolidieren({ gruppe: beide, jetzt: JETZT }, RECHT);
    expect(m).toEqual({ neu: false, mehrdeutig: ["AKTE-2026-0001", "AKTE-2026-0002"], eintrag: null });
    expect([U.version(AKTEN), U.version(CARNET)]).toEqual(vorher);
  });

  it("⑤ le compteur d'abord : une entrée refusée laisse un numéro SAUTÉ, jamais un numéro donné deux fois", async () => {
    const U = welt();
    const { gate } = await laden();
    U.zustand.verweigertAuf.add(AKTEN);
    await expect(gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT)).rejects.toThrow(/permission denied/);
    expect(U.lies(CARNET).zaehler, "le compteur est parti le premier").toEqual({ "akte|2026": 1 });
    expect(U.lies(AKTEN), "l'entrée, elle, n'est jamais arrivée").toBeNull();
    U.zustand.verweigertAuf.clear();
    const r = await gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT);
    expect(r.eintrag.nummer, "0001 a pu partir ailleurs : il ne revient pas").toBe("AKTE-2026-0002");
  });

  it("⑥ un autre appareil consolide entre notre lecture et notre écriture : la file rejoue la LECTURE, aucune entrée perdue, aucun numéro deux fois", async () => {
    const U = welt();
    // Le registre existe déjà : sa version s'oppose à l'écriture (CAS). Une
    // clé jamais écrite n'a rien à opposer, supabase.js l'écrit sans condition.
    U.saeen(AKTEN, { eintraege: [] });
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { gate, akte } = await laden();
    let fois = 0;
    U.zustand.vorSchreiben = (key) => {
      if (key !== AKTEN || fois++) return;
      // Le bureau ouvre, à la même seconde, le dossier de G2 : même compteur
      // lu, AKTE-2026-0001 tiré, et il gagne la course au registre.
      U.andererSchreibt(AKTEN, { eintraege: [{ nummer: "AKTE-2026-0001", schluessel: akte.akteSchluessel(G2), baustelle: "Bonn Hbf" }] });
    };
    const r = await gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT);
    expect(fois, "la course a bien eu lieu, et notre écriture a été rejouée").toBe(2);
    expect(r.eintrag.nummer).toBe("AKTE-2026-0002");
    expect(U.lies(AKTEN).eintraege.map((e) => [e.nummer, e.baustelle])).toEqual([
      ["AKTE-2026-0001", "Bonn Hbf"], ["AKTE-2026-0002", "Köln Süd"]]);
    expect(U.lies(CARNET).zaehler).toEqual({ "akte|2026": 2 });
  });

  it("⑦ ouvrir un dossier est aux quatorze profils (domaine « akte », Wortlaut 243), écrire le registre entier reste à « projekte » ; un refus dit son motif et le serveur ne voit RIEN", async () => {
    const U = welt();
    const { gate } = await laden();
    const { ALLE_PROFILE, darfSchreiben } = await import("../../../lib/roles.js");
    // 27.10.2026 R3.3 Inhaber-Entscheid : QM verliert `akte` (Migration 20261029144000) ; les quatorze autres le gardent.
    for (const p of ALLE_PROFILE) expect(darfSchreiben("akte", p, null), p).toBe(p !== "qm");
    await expect(gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, { drole: "mitarbeiter", akteur: "MA" }))
      .rejects.toThrow("Keine Berechtigung: das Anlegen einer Akte ist für dieses Profil nicht freigegeben (mitarbeiter)");
    // La Geschäftsführung retire un profil du domaine comme de tout autre.
    await expect(gate.konsolidieren({ gruppe: G1, jetzt: JETZT },
      { drole: "einsatzleiter", schreibRechte: { akte: ["master", "chefin", "teamleiter"] } }))
      .rejects.toThrow("(einsatzleiter)");
    await expect(gate.setzen({ eintraege: [], zaehler: { "akte|2026": 9 } }, { drole: "einsatzleiter" }))
      .rejects.toThrow("Keine Berechtigung: das AKTE-Register schreibt nur, wer projekte schreiben darf (einsatzleiter)");
    expect([...U.tisch.keys()]).toEqual([]);
  });

  it("⑧ l'ouverture d'un dossier entre au Verlauf avec son numéro ; retrouver un dossier n'y écrit rien", async () => {
    const U = welt();
    const { gate } = await laden();
    await gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, { ...RECHT, grund: "Erste Konsolidierung" });
    const spuren = () => (U.lies("state:eventlog") || []).filter((e) => e.aktion === "akten_register_gesetzt");
    expect(spuren()).toHaveLength(1);
    expect(spuren()[0]).toMatchObject({ domaene: "projekte", ref: "AKTE-2026-0001", vorher: "0", nachher: "1",
      grund: "Erste Konsolidierung" });
    await gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT);
    expect(spuren(), "aucune écriture, aucune trace").toHaveLength(1);
  });

  it("⑨ un numéro qu'une entrée porte n'est jamais réémis ; ni une autre année ni un numéro posé à la main ne comptent", async () => {
    const { akte } = await laden();
    expect(akte.naechsteAkteNummer({ eintraege: [{ nummer: "AKTE-2026-0003" }], zaehler: { "akte|2026": 1 } }, "2026"))
      .toEqual({ nummer: "AKTE-2026-0004", zaehlerKey: "akte|2026", n: 4 });
    expect(akte.naechsteAkteNummer({ eintraege: [{ nummer: "AKTE-2025-0009" }, { nummer: "AKTE 38" }], zaehler: {} }, "2026").nummer)
      .toBe("AKTE-2026-0001");
    expect(akte.naechsteAkteNummer({ eintraege: [{ nummer: "AKTE-2026-0002" }], zaehler: { "akte|2026": 7 } }, "2026").n,
      "le compteur plus haut l'emporte toujours").toBe(8);
  });

  it("⑩ une photo d'avant les AKTE, restaurée, remet le carnet à zéro : la porte repart après le plus haut numéro porté", async () => {
    const U = welt();
    U.saeen(AKTEN, { eintraege: [{ nummer: "AKTE-2026-0003", schluessel: ["a:a-9999"], baustelle: "Alt" }] });
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { gate } = await laden();
    const r = await gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT);
    expect(r.eintrag.nummer).toBe("AKTE-2026-0004");
    expect(U.lies(CARNET).zaehler).toEqual({ "akte|2026": 4 });
  });
});

describe("CHAÎNE · les voisins lisent ce que la porte écrit, et la porte lit ce qu'ils écrivent", () => {
  it("⑪ les deux écrans recousent le registre au carnet : ils relisent le numéro que la porte vient de tirer", async () => {
    const U = welt();
    const { gate, akte } = await laden();
    await gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT);
    await gate.konsolidieren({ gruppe: G2, jetzt: JETZT }, RECHT);
    // La couture des écrans, sur ce que le serveur porte vraiment.
    const vu = akte.aktenRegisterAus(U.lies(AKTEN), U.lies(CARNET));
    expect(vu.zaehler).toEqual({ "akte|2026": 2 });
    expect(akte.akteFuerGruppe(vu, G2).nummer).toBe("AKTE-2026-0002");
    expect(await gate.lesen()).toEqual(vu);
    // Les deux écrans lisent bien là, et recousent par la même fonction.
    for (const f of ["../../phasec/PhaseCSchirme.jsx", "../components/AkteAnsicht.jsx"]) {
      const src = ohneKommentare(readFileSync(new URL(f, import.meta.url), "utf8"));
      expect(src, f).toMatch(/queryKey: \["akten", "zaehler"\], queryFn: \(\) => sGet\(DOKUMENTATIONEN_KEY, null\)/);
      expect(src, f).toMatch(/aktenRegisterAus\(aktenQ\.data, /);
    }
    // Et la porte invalide la racine que ces deux lectures partagent.
    const porte = ohneKommentare(readFileSync(new URL("../repository.js", import.meta.url), "utf8"));
    expect(porte).toMatch(/invalidateQueries\(\{ queryKey: \["akten"\] \}\)/);
  });

  it("⑫ la Dokumentation archive dans le même carnet : le compteur des AKTE y survit, et la porte ne touche à aucune pièce", async () => {
    const { S, gate } = await demoLaden();
    const { dokumentationRepository } = await import("../../dokumentation/repository.js");
    await gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT);
    await gate.konsolidieren({ gruppe: G2, jetzt: JETZT }, RECHT);
    // La VRAIE porte de l'archive ; la pièce porte déjà son numéro, le PDF
    // n'est donc pas redessiné (repository.js, décision ⑮).
    const dok = { titel: "Personalbuch September 2026", meta: [["Nummer", "vorläufig"]], dateiname: "Personalbuch.pdf",
      bloecke: [{ typ: "abschnitt", ebene: 1, titel: "Personal" }, { typ: "tabelle", zeilen: [["Anna", "40"]] }] };
    const a = await dokumentationRepository.archivieren({ abteilungId: "verwaltung",
      spanne: { art: "monat", schluessel: "2026-09", label: "September 2026" }, dok, akteur: "Chefin", drole: "chefin",
      datei: { name: "Personalbuch.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" }, jetzt: JETZT });
    expect([a.neu, a.eintrag.nummer]).toEqual([true, "DOK-2026-VW-0001"]);
    // En démo, la lecture rend l'objet du magasin lui-même : on fige une copie,
    // sinon une mutation sur place passerait pour « rien n'a bougé ».
    const nachArchiv = JSON.parse(JSON.stringify(await S.sGet(CARNET, null)));
    expect(nachArchiv.zaehler, "l'archive garde le compteur qu'elle ne connaît pas")
      .toEqual({ "akte|2026": 2, "2026|VW": 1 });
    // Retour : la porte des AKTE tire la suite, sans toucher la pièce ni son compteur.
    const c = await gate.konsolidieren({ gruppe: G3, jetzt: JETZT }, RECHT);
    expect(c.eintrag.nummer).toBe("AKTE-2026-0003");
    const danach = await S.sGet(CARNET, null);
    expect(danach.eintraege).toEqual(nachArchiv.eintraege);
    expect(danach.zaehler).toEqual({ "akte|2026": 3, "2026|VW": 1 });
    S.setDemo(false);
  });

  it("⑬ la sortie d'usine vide les dossiers et garde le compteur : la maison neuve ne réémet aucun numéro sorti", async () => {
    const { S, gate } = await demoLaden();
    const { werksReset } = await import("../../demo/global.js");
    await gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT);
    await gate.konsolidieren({ gruppe: G2, jetzt: JETZT }, RECHT);
    await werksReset("Administrator", "master", "Banc F1");
    const leer = await gate.lesen();
    expect(leer.eintraege, "les dossiers sont partis").toEqual([]);
    expect(leer.zaehler, "le compteur est resté").toEqual({ "akte|2026": 2 });
    const neu = await gate.konsolidieren({ gruppe: G1, jetzt: JETZT }, RECHT);
    expect(neu.eintrag.nummer, "AKTE-2026-0001 est peut-être sur une Checkliste imprimée").toBe("AKTE-2026-0003");
    S.setDemo(false);
  });
});
