// ============================================================
//  K11 · 22.11.2026 — UN ZIEL PARTIEL NE PORTE PAS DE SCHICHT.
//
//  Défaut (mesuré sur 1b24a72e31) : une `schicht_zuweisung` /
//  `schicht_aenderung` dont le ziel existe mais ne nomme pas block ET tag
//  (`{tab:"plan"}`, `{view, weekTag, tag:null}`, `{weekTag}`) gardait
//  « Bestätigen / Ablehnen ». L'hôte (App.jsx `onEntscheidung`) rend `true`
//  sans rien écrire, la cloche acquitte : « erledigt » sans Bestätigung.
//
//  Clé AUS `notifications:schicht_ziel_teil_1122` (fiche :
//  docs/schalter/notifications-schicht-ziel-teil-1122.md).
//   ① AN : les quatre formes partielles (dont `{ view }`, la seule mesurée en prod) reçoivent le repli « Im Plan öffnen »
//      + « Erinnerung », comme un ziel absent — ROUGE sur 1b24, VERT après ;
//   ② témoin : un ziel complet (simple ou groupé) garde ses boutons ;
//   ③ consultation (`nurAnsicht`) : partiel = absent, pour les deux valeurs
//      de `notifications:postfach_ohne_ziel_kein_plan` ;
//   ④ AUS = l'empreinte de 1b24a72e31, octet pour octet (aus-empreinte.json,
//      1792 cas), pour la clé absente, "aus", et la surcharge `false` ;
//   ⑤ la vraie porte : `read_from` (absente / "aus" / "an").
//  Le témoin « aucune Bestätigung écrite ni effacée » est dans
//  schicht-ziel-teil-glocke.test.jsx (le geste passe par la cloche).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { aktionenFuer, SCHICHT_ZIEL_TEIL_SCHALTER, POSTFACH_OHNE_ZIEL_SCHALTER } from "../../modules/notifications/logic.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { JETZT, empreinte } from "./_matrix.js";

const AUS_EMPREINTE = JSON.parse(readFileSync(new URL("./aus-empreinte.json", import.meta.url), "utf8"));
const ZUKUNFT = "07.12-13.12.26";
const TEILE = [
  ["{ view } (prod : 66 schicht_zuweisung + 5 schicht_aenderung ouverts, mesure M6 du 22.11)", { view: "plan" }],
  ["{ tab: \"plan\" }", { tab: "plan" }],
  ["{ view, weekTag, tag: null }", { view: "plan", weekTag: ZUKUNFT, tag: null }],
  ["{ weekTag }", { weekTag: ZUKUNFT }],
];
const VOLL = { tab: "plan", weekTag: ZUKUNFT, block: 0, tag: 2 };
const GRUPPE = { tab: "plan", weekTag: ZUKUNFT, block: 0, tag: 1, schichten: [{ block: 0, tag: 1, pi: 0 }, { block: 1, tag: 3, pi: 0 }] };
const avis = (typ, ziel, mehr = {}) => {
  const n = { id: "k11:" + typ, an: "ma:m-1", typ, prioritaet: "wichtig", titel: "Neue Schicht", text: "",
    created_at: "2026-11-20T08:00:00.000Z", gelesen_am: null, bestaetigt_am: null, ...mehr };
  if (ziel !== undefined) n.ziel = ziel;
  return n;
};
const keys = (l) => l.map((a) => a.key);
const kinds = (l) => l.map((a) => a.kind);
const AN = { now: JETZT, zielTeil: true };
const AUS = { now: JETZT, zielTeil: false };

afterEach(() => _readFromFuerBank(null));

describe("① AN : un ziel partiel se lit comme un ziel absent", () => {
  for (const typ of ["schicht_zuweisung", "schicht_aenderung"]) for (const [nom, ziel] of TEILE) {
    it(`${typ} ${nom} : « Im Plan öffnen » + « Erinnerung », ni Bestätigen ni Ablehnen`, () => {
      const l = aktionenFuer(avis(typ, ziel), AN);
      expect(kinds(l)).not.toContain("bestaetigen");
      expect(kinds(l)).not.toContain("ablehnen");
      expect(keys(l)).toEqual(["plan", "snooze"]);
      expect(l[0]).toEqual({ key: "plan", label: "Im Plan öffnen", kind: "nav", prim: true, ziel: { tab: "plan" } });
      expect(l).toEqual(aktionenFuer(avis(typ, undefined), AN));   // le MÊME écran qu'un ziel absent
    });
  }
  it("cloche groupée dont une Schicht n'a pas de tag : repli (l'hôte ne la trouverait pas)", () => {
    const z = { ...GRUPPE, schichten: [{ block: 0, tag: 1, pi: 0 }, { block: 1, pi: 0 }] };
    expect(keys(aktionenFuer(avis("schicht_zuweisung", z), AN))).toEqual(["plan", "snooze"]);
  });
  it("le correctif change seulement les boutons : l'avis n'est ni modifié ni effacé", () => {
    const gel = (o) => { if (o && typeof o === "object") { Object.values(o).forEach(gel); Object.freeze(o); } return o; };
    for (const typ of ["schicht_zuweisung", "schicht_aenderung"]) for (const [, ziel] of TEILE) {
      const n = gel(avis(typ, JSON.parse(JSON.stringify(ziel))));
      const vorher = JSON.stringify(n);
      const l = aktionenFuer(n, AN);                       // un objet gelé : toute écriture lèverait
      expect(JSON.stringify(n)).toBe(vorher);
      l[0].ziel.tab = "anders";                            // la liste rendue est une COPIE
      expect(JSON.stringify(n)).toBe(vorher);
      expect(aktionenFuer(n, AN)[0].ziel).toEqual({ tab: "plan" });
    }
  });
  it("un type sans échéance n'est pas touché", () => {
    const n = avis("tankbeleg_fehlt", { tab: "plan" });
    expect(aktionenFuer(n, AN)).toEqual(aktionenFuer(n, AUS));
  });
});

describe("② témoin : un ziel complet garde ses boutons", () => {
  for (const opts of [AN, AUS]) for (const [nom, z] of [["simple", VOLL], ["groupé", GRUPPE]]) {
    it(`schicht_zuweisung ${nom}, zielTeil=${opts.zielTeil}`, () => {
      expect(kinds(aktionenFuer(avis("schicht_zuweisung", z), opts))).toEqual(["bestaetigen", "ablehnen", "snooze"]);
    });
    it(`schicht_aenderung ${nom}, zielTeil=${opts.zielTeil} : « Neu bestätigen » reste`, () => {
      const l = aktionenFuer(avis("schicht_aenderung", z), opts);
      expect(kinds(l)).toContain("bestaetigen");
      expect(l.find((a) => a.kind === "bestaetigen").label).toBe("Neu bestätigen");
      expect(kinds(l)).toContain("ablehnen");
    });
  }
});

describe("③ consultation : partiel = absent", () => {
  for (const ersatz of [false, true]) for (const [nom, ziel] of TEILE) {
    it(`nurAnsicht, postfach_ohne_ziel_kein_plan=${ersatz ? "AN" : "AUS"}, ${nom}`, () => {
      const o = { ...AN, an: ersatz };
      const teil = aktionenFuer(avis("schicht_zuweisung", ziel, { nurAnsicht: true }), o);
      const ohne = aktionenFuer(avis("schicht_zuweisung", undefined, { nurAnsicht: true }), o);
      expect(teil).toEqual(ohne);
      expect(keys(teil)).toEqual(ersatz ? [] : ["plan"]);
    });
  }
  it("témoin : un ziel complet garde son ouverture en consultation", () => {
    const l = aktionenFuer(avis("schicht_zuweisung", VOLL, { nurAnsicht: true }), { ...AN, an: true });
    expect(l).toEqual([{ key: "open", label: "Öffnen", kind: "nav", prim: true, ziel: VOLL }]);
  });
});

describe("④ AUS = 1b24a72e31, octet pour octet", () => {
  it("l'empreinte vient bien de la prod d'avant", () => {
    expect(AUS_EMPREINTE.quelle).toBe("1b24a72e31");
    expect(AUS_EMPREINTE.faelle).toBe(1792);
  });
  it("clé absente (read_from vide)", () => {
    _readFromFuerBank(null);
    const e = empreinte(aktionenFuer);
    expect(e.table).toEqual(AUS_EMPREINTE.table);
    expect(e.idx).toEqual(AUS_EMPREINTE.idx);
  });
  it("clé à \"aus\"", () => {
    _readFromFuerBank({ [SCHICHT_ZIEL_TEIL_SCHALTER]: "aus" });
    const e = empreinte(aktionenFuer);
    expect(e.table).toEqual(AUS_EMPREINTE.table);
    expect(e.idx).toEqual(AUS_EMPREINTE.idx);
  });
  it("surcharge d'essai `zielTeil: false`, même avec la carte à \"an\"", () => {
    _readFromFuerBank({ [SCHICHT_ZIEL_TEIL_SCHALTER]: "an" });
    const e = empreinte(aktionenFuer, { zielTeil: false });
    expect(e.table).toEqual(AUS_EMPREINTE.table);
    expect(e.idx).toEqual(AUS_EMPREINTE.idx);
  });
  it("les trois bancs du Wortlaut restent vrais sous AUS ({ tab: \"plan\" } offre Bestätigen / Ablehnen)", () => {
    for (const typ of ["schicht_zuweisung", "schicht_aenderung"])
      expect(kinds(aktionenFuer(avis(typ, { tab: "plan" }), AUS))).toEqual(["bestaetigen", "ablehnen", "snooze"]);
  });
});

describe("⑤ la vraie porte : read_from", () => {
  const n = avis("schicht_zuweisung", { tab: "plan" });
  it("absente = AUS, \"aus\" = AUS, \"an\" = AN", () => {
    _readFromFuerBank(null);
    expect(kinds(aktionenFuer(n, { now: JETZT }))).toContain("bestaetigen");
    _readFromFuerBank({ [SCHICHT_ZIEL_TEIL_SCHALTER]: "aus" });
    expect(kinds(aktionenFuer(n, { now: JETZT }))).toContain("bestaetigen");
    _readFromFuerBank({ [SCHICHT_ZIEL_TEIL_SCHALTER]: "an" });
    expect(keys(aktionenFuer(n, { now: JETZT }))).toEqual(["plan", "snooze"]);
  });
  it("la clé est bien nommée, et distincte de celle du repli en consultation", () => {
    expect(SCHICHT_ZIEL_TEIL_SCHALTER).toBe("notifications:schicht_ziel_teil_1122");
    expect(SCHICHT_ZIEL_TEIL_SCHALTER).not.toBe(POSTFACH_OHNE_ZIEL_SCHALTER);
  });
});
