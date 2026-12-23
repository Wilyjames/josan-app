// ============================================================
//  T27 — AUCUNE CLÉ BRUTE À L'ÉCRAN.
//
//  `tt()` est l'identité depuis le 26.10 : `tt(a.status)` rend le MOT-MACHINE.
//  Sur SA demande de congé, l'homme lisait « in_pruefung ».
//
//  Ce banc LIT LE RENDU, pas le code : il monte le composant avec le petit
//  moteur de hooks de la maison (le dépôt n'a ni jsdom ni @testing-library —
//  `anforderungen/__tests__/miniHooks.js`), joue les effets, et passe le TEXTE
//  rendu au détecteur. Un banc qui grepperait le source serait vert avec un
//  `tt()` déplacé d'une ligne.
//
//  Données inventées, aucun nom réel, aucun montant de paie.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";
import { rohSchluesselImRendu, istRohschluessel, statusWort, STATUS_WORT, ROH_SCHLUESSEL } from "../statusWort.js";

// `miniHooks` ne connaît pas `useSyncExternalStore` (lu par `useLeseFehler`,
// lib/leseFehlerHook.js) : on le sert tel quel, l'abonnement n'ayant rien à
// pousser pendant le rendu d'un banc.
vi.mock("react", async (orig) => {
  const m = miniReact(await orig());
  const useSyncExternalStore = (_abo, lesen) => lesen();
  return { ...m, useSyncExternalStore, default: { ...m.default, useSyncExternalStore } };
});

// Les deux lectures que `UrlaubTab` fait au montage : on les sert nous-mêmes.
const LAGER = { "state:antraege": [], "state:buero": [], "app:stammdaten": null };
vi.mock("../../../lib/storage.js", async (orig) => {
  const m = await orig();
  const sGet = async (k, d) => (k in LAGER ? LAGER[k] : d);
  return { ...m, sGet, sGetStand: async (k, d) => ({ wert: await sGet(k, d), gefallen: false }) };
});

const R = await import("react");
const { UrlaubTab } = await import("../../verwaltung/components/VerwaltungBereich.jsx");
const { ANTRAG_TIMELINE_WORT } = await import("../../antraege/timeline.js");
const { antragStatusMeldung } = await import("../../abwesenheit/logic.js");

/** Le TEXTE que l'œil lit dans l'arbre rendu — les morceaux séparés par une
 *  espace, pour que deux mots collés ne cachent pas une clé. */
function sichtbarerText(n) {
  if (Array.isArray(n)) return n.map(sichtbarerText).join(" ");
  if (n == null || n === false || n === true) return "";
  if (typeof n !== "object") return String(n);
  return (n.kinder || []).map(sichtbarerText).join(" ");
}

const MA = [{ id: "ma-1", name: "Mia Muster" }];
const VW = { urlaubKonto: { "ma-1": { jahr: 2026, anspruch: 30, genommen: 0 } }, schulungen: [] };
const ANTRAG = (id, status, von, bis) => ({
  id, typ: "urlaub", status, maId: "ma-1", name: "Mia Muster",
  von, bis, erstellt: "2026-11-01T08:00:00.000Z",
});

beforeEach(() => { zuruecksetzen(); LAGER["state:antraege"] = []; });

const rendre = async () => sichtbarerText(await rendern(
  <UrlaubTab vw={VW} mitarbeiter={MA} toast={() => {}} akteur="Verwaltung" rolle="verwaltung" />, R));

describe("T27 ① le détecteur nomme la faute, et rien d'autre", () => {
  it("le serpent et l'umlaut replié sont des clés ; l'allemand d'écran n'en est pas", () => {
    for (const k of ["in_pruefung", "zu_ergaenzen", "rueckgabe_faellig", "geprueft", "bestaetigt", "ein_tout_nouveau_statut"])
      expect(istRohschluessel(k), k).toBe(true);
    for (const w of ["Entwurf", "gesendet", "genehmigt", "Rückfrage", "In Prüfung", "Mia Muster", "12.11.2026", "—"])
      expect(istRohschluessel(w), w).toBe(false);
  });
  it("il lit le TEXTE rendu, jamais les attributs — une classe a le droit de porter la clé", () => {
    expect(rohSchluesselImRendu('<span class="st-chip in_pruefung" data-anker="x">In Prüfung</span>')).toEqual([]);
    expect(rohSchluesselImRendu('<span class="st-chip">in_pruefung</span>')).toEqual(["in_pruefung"]);
  });
  it("la table rend un mot allemand pour chacune de ses clés, et ce mot n'est plus une clé", () => {
    for (const [k, w] of Object.entries(STATUS_WORT)) {
      expect(w, k).toMatch(/^[A-ZÄÖÜ]/);
      expect(istRohschluessel(w), `${k} → ${w}`).toBe(false);
    }
    expect(statusWort("was_es_nicht_gibt")).toBe("was_es_nicht_gibt");   // on ne déguise JAMAIS un état inconnu
    expect(statusWort("")).toBe("—");
  });
});

describe("T27 ② l'écran du congé (VerwaltungBereich · UrlaubTab)", () => {
  it("les cinq états-machine de l'Antrag se lisent en clair — aucune clé brute dans le rendu", async () => {
    LAGER["state:antraege"] = [
      ANTRAG("a-1", "in_pruefung", "2026-12-01", "2026-12-03"),
      ANTRAG("a-2", "rueckfrage", "2026-12-07", "2026-12-08"),
      ANTRAG("a-3", "eingereicht", "2026-12-14", "2026-12-15"),
      ANTRAG("a-4", "kollege", "2026-12-21", "2026-12-22"),
      ANTRAG("a-5", "beantragt", "2026-12-28", "2026-12-29"),
    ];
    const gelesen = await rendre();
    expect(gelesen).toContain("In Prüfung");
    expect(gelesen).toContain("Rückfrage");
    expect(rohSchluesselImRendu(gelesen)).toEqual([]);
  });

  it("un état DÉJÀ allemand reste mot pour mot — la table ne réécrit pas ce qui se lit", async () => {
    LAGER["state:antraege"] = [ANTRAG("a-6", "genehmigt", "2026-12-01", "2026-12-03")];
    expect(await rendre()).toContain("Genehmigt");
  });
});

describe("T27 ③ UNE table, et elle sait tout ce que les autres savent", () => {
  // Quatre tables vivaient côte à côte (timeline, chat/gesendetAnsicht,
  // dispoteam/kommRubriken, components/MaSearch) et deux écrans n'en avaient
  // AUCUNE. On ne réécrit pas les quatre — on exige que la table unique
  // CONNAISSE chacune de leurs clés : un état neuf ne pourra plus atteindre
  // un écran sans son mot.
  it("les neuf mots canoniques de l'Antrag sont les siens, mot pour mot", () => {
    for (const [k, w] of Object.entries(ANTRAG_TIMELINE_WORT))
      expect(STATUS_WORT[k], `timeline.${k}`).toBe(w);
  });

  it("les mots hérités que la base porte encore ont le leur", () => {
    for (const k of ["eingereicht", "in_pruefung", "storniert"])
      expect(STATUS_WORT[k], k).toBeTruthy();
    // `antragStatusMeldung` (abwesenheit/logic.js) nomme les six états que le
    // Mitarbeiter reçoit : la table unique les connaît tous.
    for (const k of ["genehmigt", "abgelehnt", "in_pruefung", "storniert", "eingereicht", "rueckfrage"])
      expect(antragStatusMeldung(k).label, k).toBeTruthy();
    for (const k of ["genehmigt", "abgelehnt", "in_pruefung", "storniert", "eingereicht", "rueckfrage"])
      expect(STATUS_WORT[k], k).toBeTruthy();
  });

  it("toute clé déclarée brute a son mot — aucune ne reste orpheline", () => {
    for (const k of ROH_SCHLUESSEL) {
      expect(STATUS_WORT[k], k).toBeTruthy();
      expect(STATUS_WORT[k], k).not.toBe(k);
    }
  });
});
