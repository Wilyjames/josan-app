// L9 · SCHICHT-KERN (compte 3, 21.12.2026) — banc de PAIE (l'original chargé : il ne tourne qu'avec la paie réelle, PAIE_ECHT=1, comme
//  tous les bancs lohn-*). Accord COORD3 21.12 (copie mot pour mot de statusWirkung, lib/lohn.js intouché) :
//   ① la COPIE lib/schichtKern.js#statusWirkung = l'ORIGINAL lib/lohn.js#statusWirkung, sur tous les statuts connus et des valeurs inconnues
//     ou vides — une copie qui dérive rougit ici ;
//   ② le NOUVEAU chemin (lib/woche.js → schichtKern.weekEinsaetzeKern ; bestaetigung/logic.js → alleSchichtenVonKern) rend, à l'octet, la
//     sortie de l'ANCIEN (référence fixtures/schicht-kern-1221-alt.json, relevée avant l'extraction) : sans porte, avec la porte de
//     confirmation, avec le constat de Durchführung. Données INVENTÉES (./schicht-kern-1221.daten.js). À rejouer en TZ=UTC et TZ=Europe/Berlin.
import { describe, it, expect } from "vitest";
import ALT from "./fixtures/schicht-kern-1221-alt.json";
import * as K from "../schichtKern.js";
import { statusWirkung as originalStatusWirkung } from "../lohn.js";
import { weekEinsaetze, schnappschuss, effektiveZelle, setBestaetigungsTor, setDurchfuehrung } from "../woche.js";
import { alleSchichtenVon, gehoertZu, sKey } from "../../modules/bestaetigung/logic.js";
import { WOCHEN, STATUS, TOR, DURCHFUEHRUNG, NAMEN, WER } from "./schicht-kern-1221.daten.js";
// L9b statusVon (21.12, décision du Chef) : les fonctions de confirmation déplacées
import ALT_B from "./fixtures/schicht-kern-1221b-alt.json";
import { fingerprint, gleicherFingerprint, normZeit, normOrt, normFeld } from "../woche.js";
import { leseLegacyConf, statusFuer, vergleicheSchnappschuss, wochenStatus } from "../../modules/bestaetigung/logic.js";
import { bestaetigungErneutNoetig } from "../../modules/bestaetigung/versionierung.js";
import { messenB } from "./schicht-kern-1221b.messen.js";

const json = (x) => JSON.parse(JSON.stringify(x));

describe("① la copie de statusWirkung = l'original de lib/lohn.js", () => {
  it("chaque statut connu, chaque valeur inconnue ou vide : même Wirkung, champ pour champ", () => {
    for (const s of [...STATUS, "Ausfallschicht  nicht  bezahlt", " AUSFALLSCHICHT ", "x", "-", {}, []]) expect(K.statusWirkung(s), JSON.stringify(s)).toEqual(originalStatusWirkung(s));
  });
});

describe("② le nouveau chemin = l'ancien, à l'octet", () => {
  it("weekEinsaetze, alleSchichtenVon, schnappschuss, sKey, gehoertZu, effektiveZelle, statusWirkung : la référence de l'ancien chemin", () => {
    const welt = (name, vor) => { vor(); const r = WOCHEN.map((w) => weekEinsaetze(w)); const a = WOCHEN.map((w) => NAMEN.map((n) => [alleSchichtenVon(w, n), alleSchichtenVon(w, n, "ma-a"), alleSchichtenVon(w, n, "ma-z")])); return { name, r, a }; };
    try {
      const neu = {
        status: STATUS.map((s) => originalStatusWirkung(s)),
        zelle: [{}, null, { gemeldet: " X (erfunden) ", maId: " m1 " }, { gemeldet: "X (erfunden)", abgerechnet: "Y (erfunden)", abMaId: "m2" }].map((z) => effektiveZelle(z)),
        welten: [
          welt("ohne", () => { setBestaetigungsTor(null); }),
          welt("tor", () => { setBestaetigungsTor(null); setBestaetigungsTor(TOR); }),
          welt("tor+durchfuehrung", () => { setBestaetigungsTor(null); setBestaetigungsTor(TOR); setDurchfuehrung(DURCHFUEHRUNG); }),
        ],
      };
      neu.snap = WOCHEN.flatMap((w) => weekEinsaetze(w).map((e) => [schnappschuss(e, w.monday), sKey(e), WER.map((x) => gehoertZu(e, x))]));
      expect(JSON.stringify(json(neu))).toBe(JSON.stringify(ALT));
    } finally { setBestaetigungsTor(null); setDurchfuehrung({}); }
  });
});

describe("③ L9b statusVon : le nouveau chemin = l'ancien, à l'octet (normalisations, empreintes, statusFuer, wochenStatus)", () => {
  it("la référence de l'ancien chemin (fixtures/schicht-kern-1221b-alt.json)", () => {
    const neu = messenB({ weekEinsaetze, schnappschuss, fingerprint, gleicherFingerprint, normZeit, normOrt, normFeld, leseLegacyConf, statusFuer, vergleicheSchnappschuss, bestaetigungErneutNoetig, wochenStatus });
    expect(JSON.stringify(neu)).toBe(JSON.stringify(ALT_B));
  });
});
