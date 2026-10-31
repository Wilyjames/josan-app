// ============================================================
//  31.10.2026 · FEHLER 71 — BANC · « CE QUE `abwesenheitTor.erfassen` POSE,
//  `abwesenheitTor.entscheiden` LE REPREND ».
//
//  CE QUI ETAIT MESURE. `gate-sweep --rot` portait, sur chaque tete et sur la
//  base de prod, la ligne
//      RÜCKWEG  R1  abwesenheitTor.erfassen  src/modules/abwesenheit/repository.js:110
//  « Kein symmetrisches Tor in diesem Repository ». Le controle ⑪ cherche une
//  soeur DU MEME OBJET dont le NOM dit « retour ». L'objet porte trois portes
//  (`liste`, `entscheiden`, `erfassen`) et aucun de ces noms ne le dit.
//
//  LA SOEUR EXISTE POURTANT, DANS LE MEME OBJET. L'ecran de la Disposition
//  (`setStatus`, App.jsx) passe par `abwesenheitTor.entscheiden` pour
//  « → ablehnen » (demande ouverte) et « → stornieren » (absence accordee,
//  motif obligatoire). Les deux statuts n'occupent plus aucun jour
//  (`abwesenheitUeberschneidung`), la ligne reste : une marque, jamais une
//  suppression, avec le droit qui existe deja (`darfEntscheiden`). Il ne
//  manquait que la DECLARATION `@rueckweg entscheiden`, que ⑪ verifie
//  (la soeur doit etre dans l'objet).
//
//  CE QUE CE BANC TIENT :
//   ① l'instrument : la porte est verte, et la marque PORTE ce vert (sans
//     elle, ou avec une soeur d'un autre objet, la porte redevient rouge) ;
//   ② le geste : `entscheiden` defait vraiment ce que `erfassen` a pose,
//     pour les trois chemins d'ecriture de `erfassen` (depot, saisie bureau
//     accordee, Krankmeldung « zu klären » sans ecran) ;
//   ③ l'ecran : le chemin vers cette soeur existe, sous le droit qui existe.
//
//  CE QUE CE BANC NE FAIT PAS : il n'ouvre pas la recherche de soeurs au-dela
//  de l'objet (Weg B, ferme) et n'ajoute aucune porte, aucun droit, aucun
//  schalter. Rien n'est ecrit en dehors de tmpdir.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, mkdtempSync, cpSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../repository.js";
import { balayen, rueckwegErklaert, RUECKWEG_WORT, SRC } from "../../../../scripts/v10/gardes/gate-sweep.mjs";

const MODUL = join(SRC, "modules", "abwesenheit");
const REPO = join(MODUL, "repository.js");
const APP = readFileSync(join(SRC, "legacy", "App.jsx"), "utf8");

/** Le verdict ⑪ de `erfassen`, balaye sur un dossier (le module, ou sa copie). */
const rueckwegVon = (wurzel) => {
  const t = balayen(wurzel).find((x) => x.porte === "abwesenheitTor.erfassen");
  expect(t, "la porte est balayee").toBeTruthy();
  expect(t.schreibend, "elle ECRIT — sinon ⑪ ne la jugerait pas").toBe(true);
  return t.kontrollen["RÜCKWEG"];
};

/** Le module copie sous tmpdir, la marque remplacee par `ersatz`. */
const mitMarke = (ersatz) => {
  const bac = mkdtempSync(join(tmpdir(), "fehler71-"));
  cpSync(MODUL, join(bac, "abwesenheit"), { recursive: true, filter: (p) => !p.includes("__tests__") });
  const f = join(bac, "abwesenheit", "repository.js");
  const alt = readFileSync(f, "utf8");
  expect(alt, "la copie porte la marque a remplacer").toContain("@rueckweg entscheiden");
  writeFileSync(f, alt.replace("@rueckweg entscheiden", ersatz));
  try { return rueckwegVon(bac); } finally { rmSync(bac, { recursive: true, force: true }); }
};

// ------------------------------------------------------------
describe("① l'instrument — `erfassen` a son retour, et la marque le porte", () => {
  it("⑪ rend VERT, et nomme la soeur `entscheiden`", () => {
    const k = rueckwegVon(MODUL);
    expect(k.stand, "la ligne rouge de FEHLER 71 tombe").toBe("gruen");
    expect(k.beleg).toBe(RUECKWEG_WORT + "entscheiden");
  });

  it("la marque est lue au-dessus de `erfassen`, et pas au-dessus d'une autre porte", () => {
    const zeilen = readFileSync(REPO, "utf8").split("\n");
    const zeile = (re) => zeilen.findIndex((z) => re.test(z)) + 1;
    expect(rueckwegErklaert(zeilen, zeile(/^\s*async erfassen\(/))).toBe("entscheiden");
    expect(rueckwegErklaert(zeilen, zeile(/^\s*async entscheiden\(/)), "la marque ne deborde pas").toBe("");
    expect(rueckwegErklaert(zeilen, zeile(/^\s*async liste\(/))).toBe("");
  });

  it("sans la marque, la porte redevient ROUGE (R1) : le vert vient de la declaration, pas d'un hasard de forme", () => {
    const k = mitMarke("");
    expect(k.stand).toBe("rot");
    expect(k.grund).toBe("R1");
  });

  it("une marque vers une soeur d'un AUTRE objet ne vaut rien (Weg B reste ferme)", () => {
    const k = mitMarke("@rueckweg abwesenheitZuruecknehmen");
    expect(k.stand, "zeitbefundRepository.abwesenheitZuruecknehmen n'est pas dans abwesenheitTor").toBe("rot");
    expect(k.grund).toBe("R1");
  });
});

// ------------------------------------------------------------
const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
const urlaub = (id, status = "eingereicht") => ({ id, typ: "urlaub", name: "Adem Kılıç",
  status, von: "2026-11-09", bis: "2026-11-13", erstellt: "2026-10-31T08:00:00.000Z" });
const magazin = () => sGet(ABWESENHEIT_KEY, []);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(ABWESENHEIT_KEY, []);
});

describe("② le geste — `entscheiden` defait ce que `erfassen` a pose, sans rien effacer", () => {
  it("depot ouvert → abgelehnt : la ligne reste, ses jours se liberent", async () => {
    expect((await abwesenheitTor.erfassen({ neu: urlaub("u-1"), schreibe })).ok).toBe(true);
    const besetzt = await abwesenheitTor.erfassen({ neu: urlaub("u-2"), schreibe });
    expect(besetzt.konflikt && besetzt.konflikt.id, "avant le retour, les jours sont pris").toBe("u-1");

    const r = await abwesenheitTor.entscheiden({ id: "u-1", status: "abgelehnt", grund: "Banc FEHLER 71", schreibe });
    expect(r.ok).toBe(true);
    const l = await magazin();
    expect(l.map((x) => x.id), "une marque, jamais une suppression").toEqual(["u-1"]);
    expect(l[0].status).toBe("abgelehnt");
    expect(l[0].grund).toBe("Banc FEHLER 71");
    expect(l[0].entschieden, "la decision est datee").toBeTruthy();

    const frei = await abwesenheitTor.erfassen({ neu: urlaub("u-2"), schreibe });
    expect(frei.konflikt, "apres le retour, les memes jours se deposent").toBeNull();
    expect(frei.ok).toBe(true);
  });

  it("saisie bureau accordee → storniert : la ligne reste, son motif aussi, ses jours se liberent", async () => {
    expect((await abwesenheitTor.erfassen({ neu: urlaub("b-1", "genehmigt"), schreibe })).ok).toBe(true);
    const r = await abwesenheitTor.entscheiden({ id: "b-1", status: "storniert", grund: "falsch erfasst", schreibe });
    expect(r.ok).toBe(true);
    const [a] = await magazin();
    expect([a.id, a.status, a.grund]).toEqual(["b-1", "storniert", "falsch erfasst"]);
    const frei = await abwesenheitTor.erfassen({ neu: urlaub("b-2", "genehmigt"), schreibe });
    expect(frei.konflikt).toBeNull();
    expect((await magazin()).map((x) => x.id)).toEqual(["b-1", "b-2"]);
  });

  it("Krankmeldung « zu klären » sans ecran (`schreibe: \"direkt\"`) → abgelehnt : meme retour", async () => {
    const krank = { id: "k-1", typ: "krank", name: "Adem Kılıç", status: "eingereicht",
      von: "2026-11-02", bis: "2026-11-02" };
    expect((await abwesenheitTor.erfassen({ neu: krank, schreibe: "direkt", akteur: "Banc" })).ok).toBe(true);
    const r = await abwesenheitTor.entscheiden({ id: "k-1", status: "abgelehnt", grund: "doch gearbeitet", schreibe });
    expect(r.ok).toBe(true);
    const [a] = await magazin();
    expect([a.id, a.status]).toEqual(["k-1", "abgelehnt"]);
    const neu = await abwesenheitTor.erfassen({ neu: { ...krank, id: "k-2" }, schreibe });
    expect(neu.konflikt).toBeNull();
  });
});

// ------------------------------------------------------------
describe("③ l'ecran — le chemin vers la soeur existe, sous le droit qui existe", () => {
  it("`setStatus` passe par `abwesenheitTor.entscheiden` avec l'ecrivain unique", () => {
    expect(APP).toContain("abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege})");
  });

  it("« → stornieren » demande un motif obligatoire, « → ablehnen » existe, et les deux vivent sous `darfEntscheiden`", () => {
    const i = APP.indexOf("{darfEntscheiden(a.typ)&&<span className=\"no-print\"");
    expect(i, "le bloc des boutons de decision").toBeGreaterThan(0);
    const block = APP.slice(i, APP.indexOf("{tt(\"→ offen\")}", i));
    expect(block).toContain("onClick={()=>antragAblehnen(a)}");
    expect(block).toMatch(/eingabe:\{label:tt\("Grund \(Pflicht\)"\),pflicht:true\}/);
    expect(block).toContain("setStatus(a.id,\"storniert\",(r.text||\"\").trim())");
  });
});
