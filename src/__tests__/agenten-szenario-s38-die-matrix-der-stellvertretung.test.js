// ============================================================
//  S38 — « Die Matrix wird geregelt : wer bestätigt STELLVERTRETEND »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, ligne 1478)
//
//  CE QUE LE MESUREUR A RENDU (38.json, 05.09.2026) ET CE QU'IL A TROUVÉ.
//  Le rendu est ROUGE. Son cœur est vert et mesuré à l'écran : l'état de
//  départ du domaine `bestaetigung` est exact, l'octroi au Teamleiter passe,
//  master et chefin restent cochés-désactivés (unentziehbar), « Standard »
//  rend le sol, et le Verlauf porte la ligne « Schreibrecht geändert ·
//  recht-geaendert:bestaetigung ». Ce qui n'a pas pu se lire, c'est la SUITE :
//  aucune Schicht non confirmée ne vivait dans la base réelle du soir, donc
//  aucun bouton de procuration n'a pu être poussé.
//
//  ET C'EST EN CHERCHANT CE BOUTON QUE LE DÉFAUT EST APPARU — non pas à
//  l'écran, mais dans ce que l'écran AURAIT FAIT si la ligne avait existé.
//  Trois portes et un écran jugeaient le domaine `bestaetigung` sur sa liste
//  STANDARD, sans jamais lire la surcharge que la Geschäftsführung venait
//  d'écrire :
//    · UnbestaetigtBoard.jsx  — `rechteDienst.darf("bestaetigung", drole)`
//    · befehle.js ×3          — `rechte.fehler("bestaetigung", drole)`
//    · befehle.js (schreiben) — `["master","chefin","einsatzleiter"]` EN DUR,
//                               une quatrième copie de la même liste
//    · App.jsx tauschAntwortFehler — `darfSchreiben("bestaetigung", drole)`
//  Le scénario tout entier tient sur une seule promesse — « 07 h 55 : la
//  Chefin ajoute `teamleiter` ; 07 h 57 : le Teamleiter confirme » — et cette
//  promesse ne pouvait PAS être tenue : le réglage était décoratif. C'est
//  exactement le défaut que Wilfrid a tranché le 02.09 pour le domaine
//  `abschluss` (MonatsAbschluss.jsx l.83-89 : « elle rendait la matrice
//  réglable pour rien ») ; il vivait encore dans la Bestätigung.
//
//  ET LE REFUS ÉTAIT MUET. Le board écrivait `{darf && <button …>}` : pour
//  qui n'a pas le domaine, le bouton N'EXISTAIT PAS. S38 exige l'inverse, en
//  toutes lettres : « le refus doit se dire aux TROIS endroits : le bouton,
//  le message d'écran, la réponse réseau ». Seule la troisième parlait.
//
//  CE BANC NE TOUCHE AUCUNE BASE : il joue la matrice et les portes en
//  mémoire, avec les mêmes fonctions que l'écran.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  SCHREIB_BEREICHE, DARF_RECHTE_AENDERN,
  schreibRollen, darfSchreiben, schreibRechteFehler, unentziehbar,
} from "../lib/roles.js";
import { rechteDienst } from "../lib/dienste.js";
import { befehlDefinition } from "../lib/befehle.js";
import { rueckRepository } from "../modules/bestaetigung/repository.js";
import { statusFuer, wochenStatus } from "../modules/bestaetigung/logic.js";
// Les commandes ne s'enregistrent qu'à l'import de leur module.
import "../modules/bestaetigung/befehle.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const BOARD = readFileSync(
  new URL("../modules/bestaetigung/components/UnbestaetigtBoard.jsx", import.meta.url), "utf8");

// Le magasin d'overrides du scénario — en mémoire, jamais la base.
const OHNE = null;                                                    // 07 h 50
const NACH_OKTROI = { bestaetigung: ["master", "chefin", "einsatzleiter", "teamleiter"] }; // 07 h 55
const NACH_ENTZUG = OHNE;                                             // 05.10, « Standard »

afterEach(() => { vi.restoreAllMocks(); });

// ------------------------------------------------------------
//  ① 07 h 50 — L'ÉTAT DE DÉPART, ET CE QUI NE SE RETIRE PAS
// ------------------------------------------------------------
describe("S38 ① l'état de départ du domaine `bestaetigung`", () => {
  it("le standard est master · chefin · einsatzleiter — le Teamleiter n'y est PAS", () => {
    expect(schreibRollen("bestaetigung", OHNE)).toEqual(["master", "chefin", "einsatzleiter"]);
    expect(darfSchreiben("bestaetigung", "teamleiter", OHNE)).toBe(false);
    expect(darfSchreiben("bestaetigung", "einsatzleiter", OHNE)).toBe(true);
    // Le libellé que l'écran de refus NOMME (aucun mot inventé sur place).
    expect(SCHREIB_BEREICHE.bestaetigung.label).toBe("Bestätigungen (stellvertretend)");
  });

  it("master et chefin sont unentziehbar — les décocher est refusé, et le motif les nomme", () => {
    expect(unentziehbar("bestaetigung")).toEqual(["master", "chefin"]);
    expect(unentziehbar("bestaetigung").every((r) => DARF_RECHTE_AENDERN.includes(r))).toBe(true);
    const fehler = schreibRechteFehler("bestaetigung", ["einsatzleiter", "teamleiter"]);
    expect(fehler).toMatch(/^Diese Profile behalten ihr Schreibrecht: /);
    expect(fehler).toContain("Geschäftsführung");
    // Protéger n'est pas élargir : le Teamleiter CHANGE les droits, il ne
    // gagne pas pour autant celui-ci (il n'est pas au standard du domaine).
    expect(unentziehbar("bestaetigung")).not.toContain("teamleiter");
  });

  it("la liste vide ne passe pas en silence — elle retomberait sur le standard", () => {
    expect(schreibRechteFehler("bestaetigung", [])).toBe(
      "Mindestens eine Rolle wählen — eine leere Liste ändert nichts (Standard bleibt).");
    expect(schreibRollen("bestaetigung", { bestaetigung: [] })).toEqual(
      ["master", "chefin", "einsatzleiter"]);
  });
});

// ------------------------------------------------------------
//  ② 07 h 55 → 07 h 57 — L'OCTROI OUVRE VRAIMENT LES PORTES
//  (le défaut : elles ne lisaient pas la surcharge)
// ------------------------------------------------------------
describe("S38 ② les trois portes de la Bestätigung lisent la surcharge", () => {
  const portes = [
    ["rueckmeldungErfassen", { drole: "teamleiter" }],
    ["rueckmeldungValidieren", { drole: "teamleiter" }],
    ["schichtBestaetigen", { drole: "teamleiter", stellvertretend: true }],
  ];

  it("l'octroi de la Geschäftsführung se lit dans la matrice", () => {
    expect(darfSchreiben("bestaetigung", "teamleiter", NACH_OKTROI)).toBe(true);
    // master reste dans la liste même si l'écran l'omettait (garde-fou roles.js)
    expect(schreibRollen("bestaetigung", NACH_OKTROI)).toContain("master");
    expect(schreibRollen("bestaetigung", NACH_OKTROI)).toContain("chefin");
  });

  portes.forEach(([name, ctx]) => {
    it(`${name} : refus AVANT l'octroi, et le refus NOMME le profil et le domaine`, async () => {
      const def = befehlDefinition(name);
      expect(def, `commande ${name} non enregistrée`).toBeTruthy();
      const fehler = await def.rechte({ ...ctx, schreibRechte: OHNE }, rechteDienst);
      expect(fehler).toBeTruthy();
      expect(fehler).toContain("Teamleiter");
      // 01.10.2026 · clause 310 ④ : le refus nomme le domaine par le NOM de son écran (libellé de la matrice), plus par son identifiant technique.
      expect(fehler).toContain("„Bestätigungen (stellvertretend)“");
    });

    it(`${name} : APRÈS l'octroi, la porte s'ouvre — c'est la promesse de 07 h 57`, async () => {
      const def = befehlDefinition(name);
      expect(await def.rechte({ ...ctx, schreibRechte: NACH_OKTROI }, rechteDienst)).toBeNull();
    });

    it(`${name} : après le retrait du 05.10, la porte se referme`, async () => {
      const def = befehlDefinition(name);
      expect(await def.rechte({ ...ctx, schreibRechte: NACH_ENTZUG }, rechteDienst)).toBeTruthy();
    });

    it(`${name} : sans surcharge fournie, le comportement d'avant, mot pour mot`, async () => {
      const def = befehlDefinition(name);
      expect(await def.rechte({ ...ctx }, rechteDienst)).toBeTruthy();
      expect(await def.rechte({ ...ctx, drole: "einsatzleiter" }, rechteDienst)).toBeNull();
    });
  });

  it("l'Einsatzleitung garde son droit, quelle que soit la surcharge (elle est au standard)", async () => {
    const def = befehlDefinition("rueckmeldungErfassen");
    for (const ov of [OHNE, NACH_OKTROI, NACH_ENTZUG])
      expect(await def.rechte({ drole: "einsatzleiter", schreibRechte: ov }, rechteDienst)).toBeNull();
  });
});

// ------------------------------------------------------------
//  ③ LA QUATRIÈME COPIE — celle qui refusait DERRIÈRE la porte ouverte
// ------------------------------------------------------------
describe("S38 ③ `istEinsatzleiter` vient de la matrice, jamais d'une liste recopiée", () => {
  const rueck = { name: "P-KETTE-DEMIR", umfang: "woche", antwort: "bestaetigt",
    grund: "telefonisch bestätigt, Handy defekt", quelle: "telefon" };
  const week = { tag: "KW39", monday: "2026-09-21", blocks: [] };

  const spielen = async (drole, schreibRechte) => {
    const def = befehlDefinition("rueckmeldungErfassen");
    const spy = vi.spyOn(rueckRepository, "erfassen").mockResolvedValue({ id: "r1" });
    await def.schreiben({ week, rueckmeldung: rueck, drole, schreibRechte });
    return spy.mock.calls[0][1].istEinsatzleiter;
  };

  it("le Teamleiter à qui le domaine vient d'être accordé compte comme celui qui peut nachtragen", async () => {
    // AVANT la réparation : `["master","chefin","einsatzleiter"].includes(drole)`
    // rendait `false` — la porte des droits laissait entrer, et
    // `rueckwirkendFehler` refusait deux lignes plus bas avec un motif qui ne
    // parlait plus du droit qu'il venait de recevoir.
    expect(await spielen("teamleiter", NACH_OKTROI)).toBe(true);
  });

  it("sans le domaine, il ne compte pas — la règle ne s'élargit pas", async () => {
    expect(await spielen("teamleiter", OHNE)).toBe(false);
  });

  it("l'Einsatzleitung compte, avec ou sans surcharge", async () => {
    expect(await spielen("einsatzleiter", OHNE)).toBe(true);
    expect(await spielen("einsatzleiter", NACH_OKTROI)).toBe(true);
  });
});

// ------------------------------------------------------------
//  ④ LE PASSÉ NE SE RÉÉCRIT PAS — un droit retiré ne dévalide rien
// ------------------------------------------------------------
describe("S38 ④ la confirmation du 24.09 survit au retrait du 05.10", () => {
  it("l'état d'une Schicht ne consulte AUCUN droit — il n'a pas de quoi le faire", () => {
    // La signature est la preuve : `wochenStatus(week, conf, conf2)`. Aucun
    // `drole`, aucune surcharge. Un droit retiré ne peut pas atteindre le
    // passé, parce qu'il n'entre jamais dans ce calcul.
    expect(wochenStatus.length).toBe(3);
    // 4 et non 5 : `hatConf2Woche` porte une valeur par défaut.
    expect(statusFuer.length).toBe(4);
  });

  it("la marque §3.4 reste nominative dans l'entrée, avant comme après le retrait", () => {
    const eintrag = { st: "bestaetigt", ts: "2026-09-24T07:57:00.000Z",
      stellvertretend: true, erfasst_von: "Murat Öztürk", quelle: "telefon",
      grund: "telefonisch bestätigt, Handy defekt" };
    const e = { block: 0, tag: 3, pi: 0, name: "P-KETTE-DEMIR", uhrzeit: "08:00-16:00" };
    const gelesen = statusFuer(e, "2026-09-21", null, eintrag, true);
    expect(gelesen.st).toBe("bestaetigt");
    expect(gelesen.stellvertretend).toBe(true);
    // « bestätigt durch Murat Öztürk (stellvertretend) » — jamais présentée
    // comme si Yusuf avait cliqué lui-même (signature d'échec du scénario).
    expect(gelesen.erfasst_von).toBe("Murat Öztürk");
    expect(gelesen.grund).toBeTruthy();
  });

  it("la carte de la Schicht montre la marque, le nom et le §3.4", () => {
    const CARTE = readFileSync(
      new URL("../modules/bestaetigung/components/SchichtBestaetigung.jsx", import.meta.url), "utf8");
    expect(CARTE).toContain("status.stellvertretend");
    expect(CARTE).toContain("§3.4");
    expect(CARTE).toMatch(/erfasst_von/);
  });
});

// ------------------------------------------------------------
//  ⑤ LES TROIS ENDROITS OÙ LE REFUS DOIT SE DIRE
// ------------------------------------------------------------
describe("S38 ⑤ le refus parle au bouton, à l'écran et au réseau", () => {
  it("l'écran REÇOIT le réglage — sans ce fil, la matrice reste décorative", () => {
    expect(BOARD).toMatch(/rechteDienst\.darf\("bestaetigung",\s*drole \|\| "",\s*schreibRechte\)/);
    // App.jsx passe la surcharge au board (la même source que partout ailleurs).
    expect(APP).toMatch(/<UnbestaetigtBoard[\s\S]{0,400}?schreibRechte=\{/);
  });

  it("le bouton ne disparaît plus : il reste, refusé, et il PORTE la phrase", () => {
    expect(BOARD).not.toMatch(/\{darf && <button className=\{"btn-ghost sm"/);
    expect(BOARD).toMatch(/disabled=\{!darf\}\s*title=\{darf \? "" : tt\(REFUS_BEST\)\}/);
  });

  it("le message d'écran nomme le domaine et ceux qui le détiennent AUJOURD'HUI", () => {
    expect(BOARD).toMatch(/!darf && <div className="hint">/);
    expect(BOARD).toMatch(/schreibRollen\("bestaetigung",\s*schreibRechte\)/);
  });

  it("la phrase du refus est celle de la maison — déjà traduite, pas un libellé neuf", () => {
    const PHRASE = "Nachträglich bestätigt nur die Einsatzleitung — diesem Profil fehlt das Schreibrecht für Bestätigungen.";
    expect(BOARD).toContain(PHRASE);
    // Le même mot que la porte du Schichttausch (App.jsx) : un seul texte de
    // refus dans la maison, donc un refus qui ne peut pas se contredire.
    expect(APP).toContain(PHRASE);
    const I18N = readFileSync(new URL("../i18n.auto.js", import.meta.url), "utf8");
    expect(I18N).toContain(PHRASE);
  });

  it("la porte du Schichttausch lit elle aussi la surcharge", () => {
    expect(APP).toMatch(/darfSchreiben\("bestaetigung",drole,schreibRechte\)/);
    expect(APP).toMatch(/tauschAntwortFehler=\(\{drole,grund,quelle,snap,stellvertretend=true,jetzt,schreibRechte=null\}/);
  });

  it("la réponse réseau, elle, parlait déjà — et elle nomme le domaine", () => {
    expect(rechteDienst.fehler("bestaetigung", "teamleiter", OHNE))
      .toContain("Bereich „Bestätigungen (stellvertretend)“");
    expect(rechteDienst.fehler("bestaetigung", "teamleiter", NACH_OKTROI)).toBeNull();
  });
});
