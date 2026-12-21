// L9b · SCHICHT-KERN statusVon (compte 3, 21.12.2026) — banc d'égalité ANCIEN / NOUVEAU, sans la paie (bouchon de la suite).
//  Décision du Chef 21.12 (« Tant que c'est dans le concept, ça doit être accepté. »), ordre COORD3 (lot statusVon). La référence
//  fixtures/schicht-kern-1221b-alt.json est la sortie de l'ANCIEN chemin (lib/woche.js, bestaetigung/logic.js, versionierung.js AVANT
//  l'extraction, vraie paie chargée, UTC = Europe/Berlin) sur les données INVENTÉES de ./schicht-kern-1221b.daten.js. Ici : les fonctions
//  déplacées dans lib/schichtKern.js rendent la même sortie. À rejouer en TZ=UTC et TZ=Europe/Berlin.
import { describe, it, expect } from "vitest";
import ALT from "./fixtures/schicht-kern-1221b-alt.json";
import * as K from "../schichtKern.js";
import * as LOGIK from "../../modules/bestaetigung/logic.js";
import * as VERS from "../../modules/bestaetigung/versionierung.js";
import { messenB } from "./schicht-kern-1221b.messen.js";
import { WOCHEN, CONF, CONF2 } from "./schicht-kern-1221b.daten.js";

const ohneWoche = (x) => { const { woche, ...r } = x; return r; };

describe("① les fonctions déplacées : même sortie que l'ancien chemin", () => {
  it("normZeit, normOrt, normFeld, fingerprint, gleicherFingerprint, leseLegacyConf, vergleicheSchnappschuss, bestaetigungErneutNoetig, statusFuer", () => {
    const neu = messenB({ ...K, weekEinsaetze: K.weekEinsaetzeOhnePaie, bestaetigungErneutNoetig: VERS.bestaetigungErneutNoetig });
    expect(JSON.stringify(neu)).toBe(JSON.stringify(ohneWoche(ALT)));
  });
  it("les anciens fichiers réexportent les MÊMES fonctions (logic.js, versionierung.js)", () => {
    for (const n of ["leseLegacyConf", "statusFuer", "vergleicheSchnappschuss"]) expect(LOGIK[n], n).toBe(K[n]);
    for (const n of ["normZeit", "normOrt", "normFeld", "gleicherFingerprint"]) expect(VERS[n], n).toBe(K[n]);
  });
});

describe("② wochenStatus sans la paie : les statuts de la référence ; le cas que seule la copie du plan juge → « nicht gelesen »", () => {
  it("chaque Schicht : le même statut, ou « nicht gelesen » pour un refus ancien sans empreinte (jamais un faux statut)", () => {
    const neu = JSON.parse(JSON.stringify(WOCHEN.map((w) => [...K.wochenStatusOhnePaie(w, CONF, CONF2).entries()])));
    expect(neu.map((w) => w.map(([id]) => id))).toEqual(ALT.woche.map((w) => w.map(([id]) => id)));
    let gleich = 0, ng = 0;
    neu.forEach((w, i) => w.forEach(([id, st], j) => {
      const alt = ALT.woche[i][j][1];
      if (st.st === K.NICHT_GELESEN_STATUS) { ng += 1; expect(["abgelehnt", "pendeln", "offen"], id).toContain(alt.st); }
      else { gleich += 1; expect(st, id).toEqual(alt); }
    }));
    expect(gleich).toBeGreaterThan(5);
    expect(ng).toBeGreaterThan(0);
  });
  it("altesNeinOhnePaie : seul un refus (ou pendeln) ancien, horodaté, sans empreinte, n'est pas jugé", () => {
    expect(K.altesNeinOhnePaie(null, null, { st: "abgelehnt", ts: "t" })).toBe(K.NICHT_BEURTEILT);
    expect(K.altesNeinOhnePaie(null, null, { st: "pendeln", ts: "t" })).toBe(K.NICHT_BEURTEILT);
    for (const E of [null, { st: "bestaetigt", ts: "t" }, { st: "abgelehnt" }, { st: "abgelehnt", ts: "t", v: "x", snap: {} }]) expect(K.altesNeinOhnePaie(null, null, E)).toBe(false);
  });
});
