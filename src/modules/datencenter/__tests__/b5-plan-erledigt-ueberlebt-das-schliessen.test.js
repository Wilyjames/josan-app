// ============================================================
//  14.11.2026 · TRAIN 42 · B5 — « PLAN ERLEDIGT » SURVIT À LA FERMETURE.
//
//  LE DÉFAUT (preuves-k3-fn:109) : les étapes confirmées d'un plan d'action
//  vivaient dans le seul `useState` de `DatencenterSituationen`. On ouvrait le
//  plan, on faisait la première étape, on fermait l'écran — et au retour le
//  plan se présentait vierge. L'item était donc SANS EFFET : la marque ne
//  valait que le temps où l'on regardait.
//
//  CE QUI EST ATTENDU. Une étape faite reste faite, même après fermeture. La
//  marque est rangée PAR PLAN (`plan.id` : « vorschlag:… », « deckung:… »,
//  « auffaelligkeit:… ») et par profil, sur l'appareil.
//
//  CE QUE CE N'EST PAS. Ce n'est pas une preuve : la preuve d'une étape, c'est
//  le Verlauf et la porte qu'elle a franchie. C'est un repère d'écran, pour ne
//  pas refaire deux fois le même geste. D'où l'appareil, et non le serveur :
//  une marque partagée demanderait une table, donc du SQL — hors de ce couloir.
//
//  L'INTERRUPTEUR `datencenter:plan_erledigt_bleibt` est ÉTEINT au 42 :
//  éteint, l'écran repart de zéro, exactement comme aujourd'hui.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { PLAN_ERLEDIGT_SCHALTER, planErledigtKey, planErledigtAnfang,
  planErledigtMerken, planErledigtVergessen } from "../planErledigt.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

//  Le projet « baenke » n'a pas de navigateur : le stockage se tient ici, en
//  memoire, comme dans les autres bancs de la maison (chat/gruppeSeit).
const lager = new Map();
const faux = {
  getItem: (k) => (lager.has(k) ? lager.get(k) : null),
  setItem: (k, v) => { lager.set(k, String(v)); },
  removeItem: (k) => { lager.delete(k); },
  clear: () => lager.clear(),
};
beforeEach(() => { lager.clear(); Object.defineProperty(globalThis, "localStorage", { configurable: true, value: faux, writable: true }); setVerlaufAkteur({ drole: "master" }); });
afterEach(() => { setVerlaufAkteur(null); delete globalThis.localStorage; });

describe("B5 ① une étape faite reste faite", () => {
  it("ce qui est marqué se relit, plan par plan", () => {
    planErledigtMerken("vorschlag:z1", "vorschlag:z1#1");
    expect(planErledigtAnfang("vorschlag:z1", true)).toEqual(["vorschlag:z1#1"]);
    expect(planErledigtAnfang("deckung:f9", true)).toEqual([]);          // un autre plan n'hérite de rien
  });

  it("deux fois la même étape ne la compte qu'une fois", () => {
    planErledigtMerken("deckung:f9", "deckung:f9#1");
    planErledigtMerken("deckung:f9", "deckung:f9#1");
    planErledigtMerken("deckung:f9", "deckung:f9#2");
    expect(planErledigtAnfang("deckung:f9", true)).toEqual(["deckung:f9#1", "deckung:f9#2"]);
  });

  it("oublier un plan ne touche pas les autres", () => {
    planErledigtMerken("vorschlag:z1", "a"); planErledigtMerken("deckung:f9", "b");
    planErledigtVergessen("vorschlag:z1");
    expect(planErledigtAnfang("vorschlag:z1", true)).toEqual([]);
    expect(planErledigtAnfang("deckung:f9", true)).toEqual(["b"]);
  });

  it("la marque est rangée par profil : un autre profil ne lit pas la mienne", () => {
    planErledigtMerken("vorschlag:z1", "a");
    const mien = planErledigtKey();
    setVerlaufAkteur({ drole: "qm" });
    expect(planErledigtKey()).not.toBe(mien);
    expect(planErledigtAnfang("vorschlag:z1", true)).toEqual([]);
  });
});

describe("B5 ② l'interrupteur, éteint au 42", () => {
  it("le nom de l'interrupteur est celui du plan", () => {
    expect(PLAN_ERLEDIGT_SCHALTER).toBe("datencenter:plan_erledigt_bleibt");
  });

  it("ÉTEINT : l'écran repart de zéro, comme aujourd'hui", () => {
    planErledigtMerken("vorschlag:z1", "a");
    expect(planErledigtAnfang("vorschlag:z1", false)).toEqual([]);
  });
});

describe("B5 ③ rien ne casse sans stockage", () => {
  it("un stockage qui refuse ne fait pas tomber l'écran", () => {
    const vrai = faux;
    try {
      Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        get() { throw new Error("stockage refusé"); },
      });
      expect(() => planErledigtMerken("vorschlag:z1", "a")).not.toThrow();
      expect(planErledigtAnfang("vorschlag:z1", true)).toEqual([]);
    } finally {
      Object.defineProperty(globalThis, "localStorage", { configurable: true, value: vrai, writable: true });
    }
  });
});

describe("B5 ④ l'écran est câblé", () => {
  const v = lies("../components/DatencenterSituationen.jsx");

  it("l'ouverture d'un plan part de ce qui est déjà fait", () => {
    expect(v).toMatch(/setPlanErledigt\(planErledigtAnfang\(p && p\.id, b5An\)\)/);
  });

  it("une étape réussie est marquée, et l'interrupteur décide", () => {
    expect(v).toMatch(/planErledigtMerken\(plan && plan\.id, schritt\.id\)/);
    expect(v).toMatch(/schalterAn\(PLAN_ERLEDIGT_SCHALTER\)/);
  });
});
