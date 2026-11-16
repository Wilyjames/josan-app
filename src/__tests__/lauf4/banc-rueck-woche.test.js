// ============================================================
//  LAUF 4 · banc · les décisions sur un retour (validieren, zuruecknehmen)
//  reçoivent la SEMAINE DU MAGASIN, comme à l'écran (16.11.2026, train 43,
//  remède 3 de DIAG, OUI M4 75yd : « (1) adaptateur avec un banc rouge d'abord »).
//
//  L'écran passe à rueckRepository.validieren / zuruecknehmen la semaine qu'il
//  affiche, avec ses blocs (bestaetigung/befehle.js:338, :375). Le banc, sans
//  adaptateur, passait l'entrée du geste : `week = { tag, monday }`, SANS
//  `blocks`. weekEinsaetze(week) était donc vide, aucune Schicht n'était jamais
//  couverte, et la garde rückwirkend ne parlait jamais (mesure M5 / DIAG du
//  15.11 au 03.12 : angewendet, uebersprungen, vorbeiAusgelassen tous vides).
//  Défaut d'INSTRUMENT, pas d'app.
//  `verwerfen` ne prend pas de semaine (UnbestaetigtBoard.jsx:498) : rien à faire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { packWeek } from "../../lib/woche.js";
import { AUFRUFER } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";

const TAG = "30.11-06.12.26";
const WOCHE = { tag: TAG, monday: "2026-11-30", blocks: [{ titles: ["B01", "", "", "", "", "", ""], days: [{ sid: "s1" }, {}, {}, {}, {}, {}, {}], pers: [{ perDay: [{ maId: "m07", name: "M07" }, null, null, null, null, null, null] }] }] };
const ctx = { tag: "2026-12-03", akteur: { name: "Einsatzleitung", drole: "einsatzleiter" }, geste: { id: "essai", uhr: "2026-12-03T19:20" } };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("banc · rueckRepository · la semaine vient du magasin", () => {
  for (const tor of ["rueckRepository.validieren", "rueckRepository.zuruecknehmen"]) {
    it(`${tor} : la porte reçoit la semaine avec ses blocs, pas { tag, monday }`, async () => {
      await sSet("plan:week:" + TAG, packWeek(WOCHE));
      const a = AUFRUFER[tor];
      expect(typeof a, `${tor} doit avoir un adaptateur`).toBe("function");
      const r = await a({ id: "wr-1", week: { tag: TAG, monday: "2026-11-30" }, entschiedenVon: "Einsatzleitung", grund: "essai" }, ctx);
      const arg = r.args[0];
      expect(arg.id).toBe("wr-1");
      expect(arg.week.tag).toBe(TAG);
      expect(Array.isArray(arg.week.blocks)).toBe(true);
      expect(arg.week.blocks.length, "la semaine du magasin, avec son Kasten").toBe(1);
    });
    it(`${tor} : une semaine absente du magasin est un fait du MONDE, pas une semaine vide inventée`, async () => {
      const r = await AUFRUFER[tor]({ id: "wr-1", week: { tag: TAG, monday: "2026-11-30" }, entschiedenVon: "Einsatzleitung" }, ctx);
      expect(r.monde).toMatch(/semaine/);
    });
  }
});

// ------------------------------------------------------------
//  La saisie d'un retour (rueckRepository.erfassen) : le nom du Mitarbeiter
//  peut être un GABARIT « {{ma:m09.name}} » (16.11.2026, remède 3 pas 2).
//  B12 retire les noms de personne du dépôt ; le monde, lui, garde les noms
//  (namen-rollen.mjs). La validation apparie le retour aux cellules du plan
//  PAR LE NOM (gleicherName, repository.js validieren) : un retour qui porte
//  « Mitarbeiter 9 » ne couvre aucune Schicht. Le gabarit se résout au monde,
//  et aucun nom n'est écrit ici. Une entrée sans gabarit passe telle quelle.
// ------------------------------------------------------------
import { maVon } from "../vt2609/welt/welt.js";

describe("banc · rueckRepository.erfassen · le nom du retour se résout au monde", () => {
  const rueck = (name) => ({ id: "wr-2", tag: TAG, name, umfang: "woche", schichtKey: null, antwort: "bestaetigt", grund: "essai", quelle: "telefon", st: "offen" });
  const optionen = { week: { tag: TAG, monday: "2026-11-30" }, istEinsatzleiter: true };
  it("un gabarit {{ma:m09.name}} devient le nom que le monde porte", async () => {
    const r = await AUFRUFER["rueckRepository.erfassen"]({ rueck: rueck("{{ma:m09.name}}"), optionen }, ctx);
    expect(maVon("m09")).toBeTruthy();
    expect(r.args[0].name).toBe(maVon("m09").name);
    expect(r.args[0].name).not.toMatch(/\{\{/);
  });
  it("une entrée sans gabarit passe telle quelle", async () => {
    const r = await AUFRUFER["rueckRepository.erfassen"]({ rueck: rueck("Mitarbeiter 7"), optionen }, ctx);
    expect(r.args[0].name).toBe("Mitarbeiter 7");
    expect(r.args[1]).toEqual({ week: optionen.week, istEinsatzleiter: true });
  });
});
