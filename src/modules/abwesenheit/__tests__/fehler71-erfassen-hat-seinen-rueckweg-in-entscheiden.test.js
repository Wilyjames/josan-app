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
//   ① l'instrument : la porte est verte, et la marque PORTE ce vert sur la
//     soeur toujours ouverte (`entscheiden`) ; sans elle, ⑪ s'appuierait sur
//     `zurueckziehen`, eteinte en Prod — et sans les deux, rouge comme sur
//     la base. Une soeur d'un autre objet ne compte jamais ;
//   ② le geste : `entscheiden` defait vraiment ce que `erfassen` a pose,
//     pour les trois chemins d'ecriture de `erfassen` (depot, saisie bureau
//     accordee, Krankmeldung « zu klären » sans ecran) ;
//   ③ l'ecran : le chemin vers cette soeur existe, sous le droit qui existe.
//
//   ④ la reprise PAR LE MITARBEITER LUI-MEME (`zurueckziehen`, FEHLER 71 b) :
//     derriere `read_from["abwesenheit:selbstrueckzug"]`, STANDARD AUS ;
//     allumee, seulement sa ligne, seulement non decidee, motif du, une
//     marque `storniert` et une trace — jamais une suppression.
//
//  CE QUE CE BANC NE FAIT PAS : il n'ouvre pas la recherche de soeurs au-dela
//  de l'objet (Weg B, ferme), ne touche aucun droit existant et n'allume
//  aucun schalter hors du banc. Rien n'est ecrit en dehors de tmpdir.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, readdirSync, mkdtempSync, cpSync, writeFileSync, rmSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { join } from "node:path";
import { tmpdir } from "node:os";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY, SELBSTRUECKZUG_SCHALTER } from "../repository.js";
import { abwesenheitUeberschneidung } from "../logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { balayen, rueckwegErklaert, RUECKWEG_WORT, SRC } from "../../../../scripts/v10/gardes/gate-sweep.mjs";

const MODUL = join(SRC, "modules", "abwesenheit");
const REPO = join(MODUL, "repository.js");
const APP = readFileSync(join(SRC, "legacy", "App.jsx"), "utf8");
function quellenOhneBancs(dir = "") {
  const raus = [];
  for (const e of readdirSync(join(SRC, dir), { withFileTypes: true })) {
    const rel = dir ? dir + "/" + e.name : e.name;
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") raus.push(...quellenOhneBancs(rel)); }
    else if (/\.(jsx?|mjs)$/.test(e.name) && !/\.test\./.test(e.name)) raus.push(rel);
  }
  return raus;
}
/** Les appels de `zurueckziehen` sur la porte des absences, alias et déstructuration compris. */
function appelsDeZurueckziehen(src) {
  const namen = new Set();
  for (const m of src.matchAll(/\babwesenheitTor\s+as\s+([A-Za-z_$][\w$]*)/g)) namen.add(m[1]);
  if (/\babwesenheitTor\b/.test(src)) namen.add("abwesenheitTor");
  for (let neu = true; neu;) {
    neu = false;
    for (const m of src.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*([A-Za-z_$][\w$]*)\s*[;,\n]/g))
      if (namen.has(m[2]) && !namen.has(m[1])) { namen.add(m[1]); neu = true; }
  }
  const raus = [];
  for (const n of namen) {
    // `?.` compris (MRd) : `T?.zurueckziehen(`, `T.zurueckziehen?.(`, `T?.["zurueckziehen"]?.(`.
    const re = new RegExp("\\b" + n.replace(/\$/g, "\\$") + "\\s*(?:\\??\\.\\s*zurueckziehen|(?:\\?\\.\\s*)?\\[\\s*[\"']zurueckziehen[\"']\\s*\\])\\s*(?:\\?\\.\\s*)?\\(", "g");
    for (const m of src.matchAll(re)) raus.push({ alias: n, at: m.index });
    for (const m of src.matchAll(new RegExp("\\{[^}]*\\bzurueckziehen\\b[^}]*\\}\\s*=\\s*" + n.replace(/\$/g, "\\$") + "\\b", "g")))
      raus.push({ alias: n, at: m.index, destrukturiert: true });
  }
  return raus;
}

/** Le verdict ⑪ de `erfassen`, balaye sur un dossier (le module, ou sa copie). */
const rueckwegVon = (wurzel) => {
  const t = balayen(wurzel).find((x) => x.porte === "abwesenheitTor.erfassen");
  expect(t, "la porte est balayee").toBeTruthy();
  expect(t.schreibend, "elle ECRIT — sinon ⑪ ne la jugerait pas").toBe(true);
  return t.kontrollen["RÜCKWEG"];
};

/** Le module copie sous tmpdir, la marque remplacee par `ersatz`.
 *  `ohneZwilling` : la porte `zurueckziehen` (FEHLER 71 b) est renommee en
 *  un nom qui ne dit pas « retour » — c'est l'objet tel qu'il etait sur la
 *  base, ou ⑪ ne trouvait aucune soeur par le nom. */
const mitMarke = (ersatz, { ohneZwilling = false } = {}) => {
  const bac = mkdtempSync(join(tmpdir(), "fehler71-"));
  cpSync(MODUL, join(bac, "abwesenheit"), { recursive: true, filter: (p) => !p.includes("__tests__") });
  const f = join(bac, "abwesenheit", "repository.js");
  const alt = readFileSync(f, "utf8");
  expect(alt, "la copie porte la marque a remplacer").toContain("@rueckweg entscheiden");
  expect(alt, "la copie porte le zwilling").toContain("async zurueckziehen(");
  let neu = alt.replace("@rueckweg entscheiden", ersatz);
  if (ohneZwilling) neu = neu.replace("async zurueckziehen(", "async selbstMarkieren(");
  writeFileSync(f, neu);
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

  it("sans la marque NI le zwilling `zurueckziehen` (l'objet de la base), la porte est ROUGE (R1)", () => {
    const k = mitMarke("", { ohneZwilling: true });
    expect(k.stand).toBe("rot");
    expect(k.grund).toBe("R1");
  });

  it("sans la marque, ⑪ s'appuie sur `zurueckziehen` — une porte STANDARD AUS : la marque met le vert sur la porte toujours ouverte", () => {
    const k = mitMarke("");
    expect(k.stand).toBe("gruen");
    expect(k.beleg, "le vert tomberait sur la porte eteinte en Prod").toBe(RUECKWEG_WORT + "zurueckziehen");
    expect(rueckwegVon(MODUL).beleg, "avec la marque : la soeur toujours ouverte").toBe(RUECKWEG_WORT + "entscheiden");
  });

  it("une marque vers une soeur d'un AUTRE objet ne vaut rien (Weg B reste ferme)", () => {
    const k = mitMarke("@rueckweg abwesenheitZuruecknehmen", { ohneZwilling: true });
    expect(k.stand, "zeitbefundRepository.abwesenheitZuruecknehmen n'est pas dans abwesenheitTor").toBe("rot");
    expect(k.grund).toBe("R1");
    expect(mitMarke("@rueckweg abwesenheitZuruecknehmen").beleg, "refusee, elle ne nomme jamais l'autre objet")
      .not.toBe(RUECKWEG_WORT + "abwesenheitZuruecknehmen");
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
    expect(APP).toContain("abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege}");   // P025-F7 / PR-gf-c-15 : sans la parenthèse fermante — App.jsx peut passer le 2e argument {vorher:…} ; setAntraege reste l'écrivain unique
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

// ------------------------------------------------------------
describe("④ `zurueckziehen` — le Mitarbeiter reprend SA demande ouverte, derriere un schalter STANDARD AUS", () => {
  const ADEM = "Adem Kılıç";
  const zurueck = (x) => abwesenheitTor.zurueckziehen({ grund: "Termin hat sich erledigt", schreibe,
    jetzt: "2026-10-31T09:00:00.000Z", ...x });

  it("STANDARD AUS : sans schalter allume, la porte refuse et n'ecrit RIEN", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("s-1"), schreibe });
    const vorher = JSON.stringify(await magazin());
    for (const schalter of [undefined, null, false]) {
      const r = await zurueck({ id: "s-1", wer: ADEM, schalter });
      expect(r.ok, `schalter ${schalter}`).toBe(false);
      expect(r.aus).toBe(true);
    }
    expect(JSON.stringify(await magazin()), "le magasin est intact").toBe(vorher);
    expect(SELBSTRUECKZUG_SCHALTER).toBe("abwesenheit:selbstrueckzug");
  });

  it("allume : SA demande ouverte devient `storniert` — la ligne reste, les jours se liberent, la trace part", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("s-1"), schreibe });
    const r = await zurueck({ id: "s-1", wer: " adem kılıç ", schalter: true });
    expect(r.ok).toBe(true);
    const l = await magazin();
    expect(l.map((x) => x.id), "une marque, jamais une suppression").toEqual(["s-1"]);
    expect(l[0]).toMatchObject({ status: "storniert", zurueckGrund: "Termin hat sich erledigt", // Lot 12 : son champ, `grund` intact
      zurueckgezogenVon: "adem kılıç", zurueckgezogenAm: "2026-10-31T09:00:00.000Z" });
    expect(abwesenheitUeberschneidung(l, urlaub("s-2")), "plus aucun jour occupe").toBeNull();
    const spur = (await verlaufListe("antraege")).filter((e) => e && e.aktion === "antrag_zurueckgezogen");
    expect(spur).toHaveLength(1);
    expect(spur[0]).toMatchObject({ vorher: "eingereicht", nachher: "storniert", grund: "Termin hat sich erledigt" });
    expect(spur[0].ref).toMatchObject({ antragId: "s-1", selbst: true });
    expect(AKTION_LABEL.antrag_zurueckgezogen, "un code propre, avec son libelle (k1676)").toBe("Antrag vom Mitarbeiter zurückgezogen");
  });

  it("allume : le motif est du — sans lui, rien ne bouge", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("s-1"), schreibe });
    for (const grund of [undefined, "", "   "])
      await expect(zurueck({ id: "s-1", wer: ADEM, schalter: true, grund })).rejects.toThrow(/Grund ist Pflicht/);
    expect((await magazin())[0].status).toBe("eingereicht");
  });

  it("allume : la ligne d'un AUTRE ne se reprend pas, et une ligne absente non plus", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("s-1"), schreibe });
    for (const wer of ["Marek Nowak", "", null]) {
      const r = await zurueck({ id: "s-1", wer, schalter: true });
      expect(r.ok, `wer ${wer}`).toBe(false);
      expect(r.fremd).toBe(true);
    }
    expect((await zurueck({ id: "gibt-es-nicht", wer: ADEM, schalter: true })).fehlt).toBe(true);
    expect((await magazin())[0].status).toBe("eingereicht");
  });

  it("allume : une absence DEJA DECIDEE reste a la Disposition, et un second clic ne refait rien", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("g-1", "genehmigt"), schreibe });
    const g = await zurueck({ id: "g-1", wer: ADEM, schalter: true });
    expect([g.ok, g.entschieden], "genehmigt : la reprise passe par « → stornieren » avec motif").toEqual([false, true]);
    expect((await magazin())[0].status).toBe("genehmigt");

    await sSet(ABWESENHEIT_KEY, [urlaub("s-9", "in_pruefung")]);
    expect((await zurueck({ id: "s-9", wer: ADEM, schalter: true })).ok, "in_pruefung est encore ouvert").toBe(true);
    const vorZwei = JSON.stringify(await magazin());
    let schreiber = 0;
    const zwei = await zurueck({ id: "s-9", wer: ADEM, schalter: true, schreibe: async (l) => { schreiber++; return schreibe(l); } });
    expect([zwei.ok, zwei.unveraendert, zwei.entschieden], "SA reprise est deja posee : le second clic rend ok/unveraendert").toEqual([true, true, false]);
    expect(schreiber, "le second clic n'appelle pas l'ecrivain").toBe(0);
    expect(JSON.stringify(await magazin()), "le magasin est intact").toBe(vorZwei);
    expect((await verlaufListe("antraege")).filter((e) => e && e.aktion === "antrag_zurueckgezogen")).toHaveLength(1);
  });

  it("allume : une ligne stornee par la Disposition (pas par lui) reste close — refus `entschieden`", async () => {
    await sSet(ABWESENHEIT_KEY, [urlaub("d-1", "storniert")]);
    const r = await zurueck({ id: "d-1", wer: ADEM, schalter: true });
    expect([r.ok, !!r.unveraendert, r.entschieden]).toEqual([false, false, true]);
  });

  it("R0 : le bouton « → offen » de la Disposition (`entscheiden` → eingereicht) rouvre la demande reprise", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("s-1"), schreibe });
    expect((await zurueck({ id: "s-1", wer: ADEM, schalter: true })).ok).toBe(true);
    const auf = await abwesenheitTor.entscheiden({ id: "s-1", status: "eingereicht", schreibe });
    expect(auf.ok).toBe(true);
    const l = await magazin();
    expect(l.map((x) => [x.id, x.status]), "la meme ligne, rouverte").toEqual([["s-1", "eingereicht"]]);
    expect((await zurueck({ id: "s-1", wer: ADEM, schalter: true, grund: "doch nicht" })).ok, "rouverte, elle se reprend de nouveau").toBe(true);
  });

  it("l'ecran connait cette porte, mais SEULEMENT derriere l'interrupteur (CHANGEMENT DE REGLE, K3/fn-retours 06.11.2026)", () => {
    // Avant : « App.jsx reste a 22520 lignes et sans appel » (porte d'abord,
    // bouton ensuite). Le coordinateur a decide le bouton : la regle devient une
    // borne AU MOINS AUSSI STRICTE — App.jsx n'APPELLE toujours pas la porte
    // (le mot n'y figure pas), l'appel n'existe que dans le composant du module,
    // et celui-ci ne se peint que derriere `schalterAn("abwesenheit:selbstrueckzug")`.
    // (d) Tour 3 : le juge regarde les VRAIS appelants de TOUT src/ (hors bancs), alias compris :
    //     `import { abwesenheitTor as T }`, `const U = abwesenheitTor`, `T["zurueckziehen"](`,
    //     `const { zurueckziehen } = T`. Une simple recherche de texte (l'ancienne) les manquait.
    const appelants = quellenOhneBancs().flatMap((f) => appelsDeZurueckziehen(readFileSync(join(SRC, f), "utf8"))
      .map((a) => ({ f, ...a })));
    // 24.12.2026 (Josan, ordre du Chef) : « Ja, rückgängig machen » sous une demande envoyée par Josan reprend SA demande par la même porte,
    // qui juge elle-même son interrupteur (`r.aus` se lit sur la carte) et l'identité ; l'appelant ne passe jamais `schalter:`.
    expect(appelants.map((a) => a.f), "le composant du module, et la porte de Josan pour le Mitarbeiter")
      .toEqual(["modules/abwesenheit/components/MaAntragZurueckziehen.jsx", "modules/assistent/voll1224/maTueren.js"]);
    const josan = readFileSync(join(SRC, "modules", "assistent", "voll1224", "maTueren.js"), "utf8");
    expect(josan.match(/schalter\s*:/g) || [], "Josan ne passe jamais `schalter:`").toHaveLength(0); expect(josan).toMatch(/r\.aus \?/);
    const comp = readFileSync(join(SRC, "modules", "abwesenheit", "components", "MaAntragZurueckziehen.jsx"), "utf8")
      .split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
    expect(comp.indexOf("schalterAn(SELBSTRUECKZUG_SCHALTER)"), "l'interrupteur est lu avant l'appel")
      .toBeGreaterThan(-1);
    expect(comp.indexOf("schalterAn(SELBSTRUECKZUG_SCHALTER)")).toBeLessThan(comp.indexOf("abwesenheitTor.zurueckziehen("));
    expect(comp).toMatch(/if \(!an \|\| nurLesen/);
    expect((comp.match(/schalter\s*:/g) || []), "l'ecran ne passe jamais `schalter:`").toHaveLength(0);
  });

  it("le juge des appelants voit les alias (sinon il serait aveugle)", () => {
    const vu = (src) => appelsDeZurueckziehen(src).length;
    expect(vu('import { abwesenheitTor as T } from "../x/repository.js"; T.zurueckziehen({});')).toBe(1);
    expect(vu('import { abwesenheitTor } from "r"; const U = abwesenheitTor; U["zurueckziehen"]({});')).toBe(1);
    expect(vu('import { abwesenheitTor } from "r"; const { zurueckziehen } = abwesenheitTor; zurueckziehen({});')).toBe(1);
    expect(vu('import { abwesenheitTor } from "r"; abwesenheitTor.zurueckziehen({});')).toBe(1);
    expect(vu('notificationsRepository.zurueckziehen("x"); const T = other; T.zurueckziehen(1);')).toBe(0);
    // MRd (relecture K3-t3) : le chaînage optionnel est un appel aussi.
    expect(vu('import { abwesenheitTor } from "r"; abwesenheitTor?.zurueckziehen({});')).toBe(1);
    expect(vu('import { abwesenheitTor } from "r"; abwesenheitTor.zurueckziehen?.({});')).toBe(1);
    expect(vu('import { abwesenheitTor as T } from "r"; T?.["zurueckziehen"]?.({});')).toBe(1);
    expect(vu('notificationsRepository?.zurueckziehen("x");')).toBe(0);
  });

});
