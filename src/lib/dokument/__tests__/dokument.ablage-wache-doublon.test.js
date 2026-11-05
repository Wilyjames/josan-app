// ============================================================
//  01.10.2026 · clause 301 ③ — LES DEUX GARDES DE `dokumentAblage` DISENT LA
//  MÊME CHOSE, PORTE PAR PORTE ET PROFIL PAR PROFIL.
//
//  BANC DE COMPORTEMENT DU MAGASIN (aucun écran, aucun navigateur).
//
//  Le magasin porte désormais DEUX gardes, en doublon assumé : `const wache`,
//  appelée dans quinze portes, et celle de l'export, posée en option de
//  `seriellesRepository` pour que le balayage la lise. Un doublon diverge le
//  jour où quelqu'un ajoute une porte, un domaine particulier ou une
//  exception à l'une sans l'autre. Ce banc attrape les DEUX instances au
//  moment où `ablage.js` les construit (le module de garde est enveloppé, le
//  vrai `torWache` juge), puis pose la même question aux deux pour chaque
//  porte d'écriture, chaque profil, et trois états de la matrice.
//
//  Ce qui lance la règle : chaque appel d'une porte d'écriture de
//  `dokumentAblage` (la garde de l'export juge en premier, dans la file).
//  Qui reçoit son résultat : l'appelant, sous la forme `{ refus }` que ses
//  écrans et les bancs F1/F4 lisent déjà (`r.refus.code`).
//
//  Mutant montré au rapport de B1 : retirer "geoeffnet" de l'`ohneWache` de
//  l'export fait tomber ②, et le témoin ④ montre ici même qu'une garde
//  déviante est vue par le comparateur.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const INSTANZEN = [];
vi.mock("../../torwache.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    torWache: (bereich, opt) => {
      const fn = echt.torWache(bereich, opt);
      // L'APPELANT DIRECT, pas toute la pile : pendant l'import d'ablage.js,
      // les modules qu'il importe s'évaluent SOUS lui, et leurs gardes
      // (la cloche, par exemple) porteraient son nom dans la pile.
      const rufer = String(new Error().stack || "").split("\n").slice(1)
        .find((z) => !/ablage-wache-doublon\.test/.test(z)) || "";
      const ausAblage = /dokument[\\/]+ablage\.js/.test(rufer);
      const eintrag = { bereich, opt, fn, ausAblage, rufe: [] };
      const spion = (porte) => { eintrag.rufe.push(porte); return fn(porte); };
      INSTANZEN.push(eintrag);
      return spion;
    },
  };
});

const { MEM, setDemo, sGet } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { setSchreibRechteAktuell, DROLE_LABEL } = await import("../../roles.js");
const { torWache } = await import("../../torwache.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");

// Les lectures de l'export (`nurLesen`) : elles ne passent jamais par la garde
// du wrapper, la comparaison ne porte donc que sur les portes d'écriture.
const NUR_LESEN = ["liste", "kette", "aktuell", "fuerBaustelle", "fuerAkte", "revision"];

const ausAblage = INSTANZEN.filter((x) => x.ausAblage);
const INNEN = ausAblage[0];
const AUSSEN = ausAblage[ausAblage.length - 1];

const PROFILE = [...Object.keys(DROLE_LABEL), "mitarbeiter", ""];
// Trois états de la matrice : le standard, l'envoi retiré au Statistiker
// (banc F1 ⑬), « dateien » réduit à la seule GF.
const MATRIZEN = [
  ["standard", null],
  ["senden-eng", { "dokument-senden": ["chefin", "teamleiter"] }],
  ["dateien-eng", { dateien: ["chefin"] }],
];

const schreibPorten = () => Object.keys(dokumentAblage)
  .filter((n) => typeof dokumentAblage[n] === "function" && !NUR_LESEN.includes(n));

/** Toutes les divergences entre deux gardes, sur toute la grille. */
function divergenzen(innen, aussen) {
  const raus = [];
  for (const [mName, matrix] of MATRIZEN) {
    setSchreibRechteAktuell(matrix);
    for (const drole of PROFILE) {
      setVerlaufAkteur(drole ? { name: "Anna Muster", drole } : null);
      for (const porte of schreibPorten()) {
        const a = innen(porte); const b = aussen(porte);
        if (a !== b) raus.push(`${mName}/${drole || "(hors session)"}/${porte} : innen=${a} · aussen=${b}`);
      }
    }
  }
  setSchreibRechteAktuell(null);
  setVerlaufAkteur(null);
  return raus;
}

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur(null);
});

describe("dokumentAblage · la garde de l'export et la garde interne sont la même garde", () => {
  // 05.11.2026 (af7328f98) — UNE TROISIÈME GARDE, ET ELLE EST VOULUE. La
  // demande de correction du MANAGER passait par `wache("korrekturAnfordern")`,
  // qui rendait toujours null (la porte est dans `ohneWache`, pour les
  // destinataires du document) : la garde de l'art « manager » était inerte.
  // `wacheManager` la juge sous « dateien », SANS exemption ni « je ». Elle se
  // construit entre l'interne et celle de l'export ; ② compare toujours les
  // deux autres, et cette épingle-ci fixe la forme de la troisième.
  it("① ablage.js construit EXACTEMENT trois gardes : l'interne, celle du manager (sans exemption), puis celle de l'export, toutes sous « dateien »", () => {
    expect(ausAblage.length, "une quatrième garde dans ablage.js doit être comparée elle aussi").toBe(3);
    const MANAGER = ausAblage[1];
    expect(MANAGER.bereich).toBe("dateien");
    expect(MANAGER.opt, "la garde du manager n'a ni ohneWache ni je").toBeUndefined();
    expect(INNEN.bereich).toBe("dateien");
    expect(AUSSEN.bereich).toBe("dateien");
    for (const n of NUR_LESEN) expect(typeof dokumentAblage[n], `lecture ${n}`).toBe("function");
    expect(schreibPorten().length).toBeGreaterThan(15);
  });

  it("② porte par porte, profil par profil, sous trois matrices : le même verdict, au caractère près", () => {
    const d = divergenzen(INNEN.fn, AUSSEN.fn);
    expect(d, d.slice(0, 12).join("\n")).toEqual([]);
  });

  it("③ la grille n'est pas vide de sens : elle contient des refus ET des passages", () => {
    let refus = 0; let passe = 0;
    for (const [, matrix] of MATRIZEN) {
      setSchreibRechteAktuell(matrix);
      for (const drole of PROFILE) {
        setVerlaufAkteur(drole ? { name: "Anna Muster", drole } : null);
        for (const porte of schreibPorten()) (AUSSEN.fn(porte) ? refus++ : passe++);
      }
    }
    expect(refus, "aucune porte refusée : la comparaison ② ne prouverait rien").toBeGreaterThan(20);
    expect(passe).toBeGreaterThan(20);
  });

  it("④ témoin positif : une garde à qui manque une exception est VUE par le comparateur", () => {
    const opt = AUSSEN.opt;
    const deviant = torWache("dateien", {
      ...opt, ohneWache: opt.ohneWache.filter((p) => p !== "geoeffnet"),
    });
    const d = divergenzen(INNEN.fn, deviant);
    expect(d.length).toBeGreaterThan(0);
    expect(d.every((z) => z.includes("/geoeffnet"))).toBe(true);
  });

  it("⑤ un profil refusé reçoit { refus } de la garde de l'EXPORT, la garde interne n'est plus atteinte, rien n'est écrit", async () => {
    setVerlaufAkteur({ name: "P-Statistiker", drole: "statistiker" });
    INNEN.rufe.length = 0; AUSSEN.rufe.length = 0;
    const r = await dokumentAblage.entwurfAnlegen({ vorlage: "P-VORLAGE-B1", vorlageVersion: "V0", von: "P-Statistiker" });
    expect(r.refus && r.refus.code).toBe("keine_berechtigung");
    expect(r.refus.grund).toMatch(/Berechtigung/);
    expect(r.refus.grund).toMatch(/Statistik/);
    expect(AUSSEN.rufe).toEqual(["entwurfAnlegen"]);
    expect(INNEN.rufe, "la porte a été exécutée malgré le refus de l'export").toEqual([]);
    expect(await sGet(DOKUMENTE_KEY, [])).toEqual([]);
  });

  it("⑥ l'envoi garde son domaine propre : le Statistiker refusé dans « dokument-senden » reçoit { refus } qui le nomme", async () => {
    setSchreibRechteAktuell({ "dokument-senden": ["chefin", "teamleiter"] });
    setVerlaufAkteur({ name: "P-Statistiker", drole: "statistiker" });
    const r = await dokumentAblage.geteilt("dok-inexistant", { von: "P-Statistiker" });
    expect(r.refus.code).toBe("keine_berechtigung");
    expect(r.refus.grund).toContain("Dokumente in der App senden");
  });

  it("⑦ un profil autorisé passe les DEUX gardes : la porte s'exécute et juge elle-même", async () => {
    setVerlaufAkteur({ name: "Anna Muster", drole: "teamleiter" });
    INNEN.rufe.length = 0; AUSSEN.rufe.length = 0;
    const r = await dokumentAblage.entwurfAnlegen({ vorlage: "P-VORLAGE-B1", vorlageVersion: "V0", von: "Anna Muster" });
    expect(AUSSEN.rufe).toEqual(["entwurfAnlegen"]);
    expect(INNEN.rufe).toEqual(["entwurfAnlegen"]);
    expect(r && r.refus ? r.refus.code : null).not.toBe("keine_berechtigung");
  });
});
