// ============================================================
//  R21 · REPARATION DU 03.09.2026 — L'INDEX DES FICHIERS TIENT SOUS LA
//  CONCURRENCE, SE PLAINT QUAND IL EST ILLISIBLE, ET LA CASCADE L'EMPORTE.
//
//  Trois defauts avaient ete MESURES a 15 h par l'agent du Revier R21 sans
//  pouvoir etre repares (les trois fichiers etaient hors de sa propriete) :
//
//   ① `src/lib/files.js` l.25-26 — l'ecriture de l'index faisait un
//      LIRE-MODIFIER-ECRIRE sans file ni version. Cent depots simultanes
//      laissaient UNE seule ligne : 99 binaires sans ligne, et l'invariant
//      du lieu (DOSSIERS/R21.md §IV, « aucune ligne sans fichier, aucun
//      fichier sans ligne ») rompu par un simple import multiple.
//   ② le meme endroit — un `try/catch` MUET. Un index corrompu (non-liste,
//      apres une restauration) faisait rendre « reussi » a des depots deja
//      perdus : l'index est le SEUL chemin vers les binaires a la
//      restauration (lib/backup.js l.189, modules/demo/global.js l.313).
//   ③ `src/lib/baustelleCascade.js` — la cascade mettait bien `file:<id>` a
//      null, mais ne touchait JAMAIS `state:fileindex` : les lignes du
//      chantier supprime restaient, « lignes sans fichier », et partaient a
//      chaque Backup.
//
//  LA DISCIPLINE POSEE est celle du voisin, `src/lib/storage.js`, et pas une
//  invention : `sSeriell(clef, fn)` — la porte que `seriellesRepository`
//  pose sur chaque magasin depuis le 25.07 — serialise sur la CLEF et rejoue
//  la mutation ENTIERE (lecture comprise) sur collision de version, dix fois
//  (`mitWiederholung`, KOLLISION_VERSUCHE).
//
//  CE BANC EST LA NON-REGRESSION : il ne mesure pas un defaut, il garde une
//  reparation. Les it() de mesure d'origine vivent dans les bancs
//  `agenten-axe-r21-*`, retournes en preuve verte le meme jour.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../storage.js";
import { saveFile, getFile, dateiIndexieren } from "../files.js";
import { fileindexAbgleich, fileindexZeilenPruefen, verwaisteDateien, FILEINDEX_KEY } from "../fileindex.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../baustelleCascade.js";
import { EVENTLOG_KEY } from "../verlauf.js";
import { emptyBlock } from "../woche.js";

const FILES_SRC = readFileSync(new URL("../files.js", import.meta.url), "utf8");
const CASCADE_SRC = readFileSync(new URL("../baustelleCascade.js", import.meta.url), "utf8");
const TAG = "15.02-21.02.27";
const blob = (n) => ({ name: n + ".jpg", type: "image/jpeg", data: "data:image/jpeg;base64," + n });

function mkWeek(...titel) {
  const mk = (t) => {
    const b = emptyBlock();
    b.titles[0] = t;
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1", status: "Erfolgreich" };
    return b;
  };
  return { tag: TAG, monday: new Date(2027, 1, 15).toISOString(), blocks: titel.map(mk) };
}

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

// ------------------------------------------------------------
describe("① l'index sous la CONCURRENCE — la porte est serialisee", () => {
  it("cent depots simultanes rendent CENT lignes, distinctes, et l'invariant tient", async () => {
    await Promise.all(Array.from({ length: 100 }, (_, i) => saveFile("k" + i, blob("k" + i))));
    const idx = await sGet(FILEINDEX_KEY, []);
    expect(idx).toHaveLength(100);
    expect(new Set(idx).size, "aucune ligne en double").toBe(100);
    const befund = await fileindexZeilenPruefen();
    expect(befund.stimmt, befund.text).toBe(true);
    expect(befund.dateien).toBe(100);
  });

  it("mille depots simultanes : la file ne perd rien et ne double rien (le poids, A14)", async () => {
    await Promise.all(Array.from({ length: 1000 }, (_, i) => saveFile("g" + i, blob("g" + i))));
    const idx = await sGet(FILEINDEX_KEY, []);
    expect(new Set(idx).size).toBe(1000);
    expect(fileindexAbgleich(idx, idx).stimmt).toBe(true);
  });

  it("le MEME id depose cent fois EN MEME TEMPS ne fait qu'UNE ligne", async () => {
    await Promise.all(Array.from({ length: 100 }, () => saveFile("einer", blob("einer"))));
    expect(await sGet(FILEINDEX_KEY, [])).toEqual(["einer"]);
  });

  it("l'index qui porte des OBJETS `{id,name}` (formes anciennes) ne prend pas une seconde ligne", async () => {
    // Les deux formes cohabitent selon les epoques (cf. fileindex.js) : la
    // comparaison passe par `fileindexIds`, sinon un fichier deja indexe sous
    // forme d'objet se re-indexerait en chaine — deux lignes pour un binaire.
    await sSet(FILEINDEX_KEY, [{ id: "alt", name: "Schein.pdf" }]);
    await saveFile("alt", blob("alt"));
    expect(await sGet(FILEINDEX_KEY, [])).toEqual([{ id: "alt", name: "Schein.pdf" }]);
    await saveFile("neu", blob("neu"));
    expect(await sGet(FILEINDEX_KEY, [])).toEqual([{ id: "alt", name: "Schein.pdf" }, "neu"]);
  });

  it("la discipline est celle du voisin, LUE A LA SOURCE — `sSeriell`, plus aucun `try/catch` muet", () => {
    expect(FILES_SRC).toMatch(/sSeriell\(FILEINDEX_KEY/);
    expect(FILES_SRC, "le catch muet du 23.07 est parti").not.toMatch(/catch\{\/\* noop \*\/\}/);
    expect(FILES_SRC, "l'index ne se lit plus par une chaine ecrite en dur")
      .not.toMatch(/sGet\("state:fileindex"/);
  });
});

// ------------------------------------------------------------
describe("② l'index ILLISIBLE se dit — un depot ne s'annonce reussi que si sa ligne est ecrite", () => {
  it("un index non-liste fait ECHOUER le depot, avec un motif nomme", async () => {
    await sSet(FILEINDEX_KEY, {});
    await expect(saveFile("nach-restore", blob("nach-restore")))
      .rejects.toThrow(/Dateiindex unlesbar/);
  });

  it("les trois formes illisibles remontent toutes, aucune n'est avalee", async () => {
    for (const kaputt of [{}, "eine-zeichenkette", 42, true]) {
      Object.keys(MEM).forEach((k) => delete MEM[k]);
      await sSet(FILEINDEX_KEY, kaputt);
      await expect(saveFile("x", blob("x")), JSON.stringify(kaputt)).rejects.toThrow(/unlesbar/);
    }
  });

  it("l'index corrompu n'est PAS ecrase au passage : on ne jette pas ce qu'on ne sait pas lire", async () => {
    await sSet(FILEINDEX_KEY, { a: 1 });
    await expect(saveFile("y", blob("y"))).rejects.toThrow();
    expect(await sGet(FILEINDEX_KEY, null)).toEqual({ a: 1 });
  });

  it("l'index redevenu lisible, le meme depot passe — l'echec n'a rien casse", async () => {
    await sSet(FILEINDEX_KEY, {});
    await expect(saveFile("z", blob("z"))).rejects.toThrow();
    await sSet(FILEINDEX_KEY, []);
    await saveFile("z", blob("z"));
    expect(await sGet(FILEINDEX_KEY, [])).toEqual(["z"]);
    expect((await getFile("z")).data).toBeTruthy();
  });

  it("un index ABSENT (premier depot de la vie de l'app) n'est PAS un index illisible", async () => {
    expect(MEM[FILEINDEX_KEY], "rien en magasin").toBe(undefined);
    await saveFile("erster", blob("erster"));
    expect(await sGet(FILEINDEX_KEY, [])).toEqual(["erster"]);
  });

  it("la porte d'indexation refuse un id vide, et ne fabrique pas une ligne creuse", async () => {
    await expect(dateiIndexieren("")).rejects.toThrow(/leer/i);
    expect(await sGet(FILEINDEX_KEY, [])).toEqual([]);
  });

  it("le binaire refuse ne laisse RIEN au fileindex (le depot interrompu, A7)", async () => {
    await expect(saveFile("leer", { name: "v.pdf", type: "application/pdf", data: "" }))
      .rejects.toThrow(/leer/i);
    expect(await sGet(FILEINDEX_KEY, [])).toEqual([]);
  });
});

// ------------------------------------------------------------
// ------------------------------------------------------------
//  05.09.2026 · S77 — CE DESCRIBE SE RESSERRE, IL NE SE DESARME PAS.
//
//  Il mesurait sa loi (« l'index perd sa ligne quand le binaire part ») sur
//  une PHOTO DE CHANTIER. Or la decision de le propriétaire du 05.09 (16 h) sur S77
//  — « les pieces d'un chantier supprime passent `archiviert` au
//  Datencenter » — retire justement la photo de la liste des choses qu'une
//  cascade detruit : le tableau d'impact du scenario ecrit « 8 pieces
//  lisibles, NON DETRUITES » et « originaux intacts », et range « les pieces
//  classees disparaissent avec le chantier » parmi ses signatures d'echec.
//
//  La loi de CE describe n'a pas bouge d'un mot ; seul son porteur change.
//  Elle se mesure desormais sur une piece jointe qui n'est PAS un document du
//  Postfach — l'annexe d'un Antrag qui nomme le chantier — et qui part donc
//  comme avant, binaire ET ligne. La photo, elle, prend sa place au ④ : meme
//  cascade, meme index, la loi lue par l'autre bout (rien ne part, donc rien
//  ne se retire, et l'archive est le lecteur qui reclame le fichier).
// ------------------------------------------------------------
describe("③ la cascade emporte les lignes d'index AVEC les binaires, et le TRACE", () => {
  const antrag = (id, fileId, baustelle) => ({ id, fileId, baustelle, typ: "sonstiges" });

  it("la ligne du chantier supprime part ; celle du voisin reste", async () => {
    const weeks = [mkWeek("Kaiserslautern Hbf", "Mannheim Rbf")];
    await saveFile("a", blob("a"));
    await saveFile("b", blob("b"));
    await sSet("state:antraege", [antrag("an-a", "a", "Kaiserslautern Hbf"),
      antrag("an-b", "b", "Mannheim Rbf")]);
    const plan = baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 });
    const audit = await baustelleSidecarsLoeschen(plan, { wer: "Sarah Kim" });
    expect(await sGet(FILEINDEX_KEY, [])).toEqual(["b"]);
    expect(await sGet("file:a", null)).toBe(null);
    expect((await sGet("file:b", null)).data).toBeTruthy();
    expect(audit.indexzeilen).toBe(1);
    expect(audit.dateien).toBe(1);
  });

  it("apres la cascade, plus d'ORPHELIN et plus de LIGNE SANS FICHIER — les deux sens du §IV", async () => {
    const weeks = [mkWeek("Kaiserslautern Hbf", "Mannheim Rbf")];
    await saveFile("a", blob("a"));
    await saveFile("b", blob("b"));
    await sSet("state:antraege", [antrag("an-a", "a", "Kaiserslautern Hbf"),
      antrag("an-b", "b", "Mannheim Rbf")]);
    await baustelleSidecarsLoeschen(baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 }), { wer: "Sarah Kim" });
    const idx = await sGet(FILEINDEX_KEY, []);
    const nochGelesen = (await sGet("state:antraege", [])).map((a) => a.fileId);
    expect(verwaisteDateien(idx, nochGelesen).verwaist).toEqual([]);
    const befund = await fileindexZeilenPruefen();
    expect(befund.stimmt, befund.text).toBe(true);
  });

  it("l'acte se TRACE : l'audit et le Verlauf comptent les lignes retirees", async () => {
    const weeks = [mkWeek("Kaiserslautern Hbf", "Mannheim Rbf")];
    await saveFile("a", blob("a"));
    await sSet("state:antraege", [antrag("an-a", "a", "Kaiserslautern Hbf")]);
    await baustelleSidecarsLoeschen(baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 }), { wer: "Sarah Kim" });
    const audit = await sGet("state:baustelle_delete_audit", []);
    expect(audit[audit.length - 1].indexzeilen).toBe(1);
    const spur = (await sGet(EVENTLOG_KEY, [])).find((e) => e && e.aktion === "baustelle_geloescht");
    expect(spur.details.indexzeilen, "une suppression muette d'index serait la faute qu'on repare").toBe(1);
    expect(spur.akteur).toBe("Sarah Kim");
  });

  it("④ S77 · la PIECE du Postfach, elle, ne part pas : rien a retirer de l'index", async () => {
    // La MEME cascade, le MEME index, la loi lue par l'autre bout. Une photo
    // de terrain est une PIECE — la preuve sur laquelle se regle un litige de
    // Nachtrag : elle est archivee, pas detruite. Il n'y a donc aucune ligne
    // a retirer, et les compteurs le disent au lieu de le taire.
    const weeks = [mkWeek("Kaiserslautern Hbf", "Mannheim Rbf")];
    await saveFile("a", blob("a"));
    await saveFile("b", blob("b"));
    await sSet("state:baustellenfotos", {
      [`${TAG}|0`]: [{ id: "foto-a", fileId: "a", name: "Kaiserslautern" }],
      [`${TAG}|1`]: [{ id: "foto-b", fileId: "b", name: "Mannheim" }],
    });
    const audit = await baustelleSidecarsLoeschen(
      baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 }), { wer: "Sarah Kim" });
    const idx = await sGet(FILEINDEX_KEY, []);
    expect(idx.slice().sort(), "les deux lignes tiennent").toEqual(["a", "b"]);
    expect((await sGet("file:a", null)).data, "l'original est intact").toBeTruthy();
    expect(audit.dateien).toBe(0);
    expect(audit.indexzeilen).toBe(0);
    expect(audit.archiviert, "une piece archivee, zero detruite").toBe(1);
    // L'invariant tient dans les deux sens : l'ARCHIVE est le lecteur qui
    // reclame le fichier que le Postfach ne porte plus.
    const archiv = await sGet("state:dateien_archiv", {});
    const nochGelesen = [...Object.values(await sGet("state:baustellenfotos", {})).flat().map((f) => f.fileId),
      ...Object.values(archiv).map((x) => x.dateiId)];
    expect(verwaisteDateien(idx, nochGelesen).verwaist).toEqual([]);
    expect((await fileindexZeilenPruefen()).stimmt).toBe(true);
  });

  it("une cascade sans aucun fichier ne touche pas l'index, et ne raconte pas de suppression", async () => {
    const weeks = [mkWeek("Kaiserslautern Hbf", "Mannheim Rbf")];
    await saveFile("fremd", blob("fremd"));
    const audit = await baustelleSidecarsLoeschen(baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 }), { wer: "Sarah Kim" });
    expect(await sGet(FILEINDEX_KEY, [])).toEqual(["fremd"]);
    expect(audit.indexzeilen).toBe(0);
  });

  it("un index ILLISIBLE ne se laisse pas purger par la cascade — le fait est dit, rien n'est jete", async () => {
    const weeks = [mkWeek("Kaiserslautern Hbf", "Mannheim Rbf")];
    await sSet(FILEINDEX_KEY, { a: "eine-alte-form" });
    await sSet("state:baustellenfotos", { [`${TAG}|0`]: [{ id: "foto-a", fileId: "a" }] });
    const audit = await baustelleSidecarsLoeschen(baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 }), { wer: "Sarah Kim" });
    expect(await sGet(FILEINDEX_KEY, null), "intact").toEqual({ a: "eine-alte-form" });
    expect(audit.indexzeilen).toBe(0);
  });

  it("la cascade passe par la MEME porte serialisee que le depot (lu a la source)", () => {
    expect(CASCADE_SRC).toMatch(/sSeriell\(FILEINDEX_KEY/);
    expect(CASCADE_SRC, "et elle lit la clef de l'organe, jamais une chaine en dur")
      .toMatch(/import \{ FILEINDEX_KEY \} from "\.\/fileindex\.js"/);
  });

  it("un depot LANCE PENDANT la cascade ne perd ni sa ligne ni celle du voisin", async () => {
    const weeks = [mkWeek("Kaiserslautern Hbf", "Mannheim Rbf")];
    await saveFile("a", blob("a"));
    // S77 : le porteur est une piece jointe d'Antrag, pas une photo — une
    // photo est ARCHIVEE et sa ligne resterait, ce qui ne mesurerait plus la
    // concurrence entre un depot et un RETRAIT de ligne.
    await sSet("state:antraege", [{ id: "an-a", fileId: "a", baustelle: "Kaiserslautern Hbf" }]);
    const plan = baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 });
    await Promise.all([
      baustelleSidecarsLoeschen(plan, { wer: "Sarah Kim" }),
      saveFile("gleichzeitig", blob("gleichzeitig")),
    ]);
    const idx = await sGet(FILEINDEX_KEY, []);
    expect(idx, "la ligne du chantier supprime est partie, la neuve est la").toEqual(["gleichzeitig"]);
    expect((await getFile("gleichzeitig")).data).toBeTruthy();
  });
});
