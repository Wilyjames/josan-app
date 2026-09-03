// ============================================================
//  R21 · DATEIEN ET POSTFACH — BATTERIE V10 JOUEE EN MACHINE (03.09.2026)
//  A5 (les bords) · A6 (la repetition) · A7 (la panne) · A14 (le poids)
//  + TRANSVERSAL : integrite (le fileindex et les fichiers d'accord),
//    panne (le depot interrompu), repetition (le depot double).
//
//  CE QUE LA BATTERIE DEMANDE, mot pour mot (DOSSIERS/R21.md §III/§IV) :
//   A5 — « Le fichier de zero octet ; le format inconnu ; le dossier vide ;
//        cent fichiers d'un coup. »
//   A6 — « Le double depot du meme fichier (UN exemplaire ou deux versions
//        NOMMEES, jamais un ecrasement muet). »
//   A7 — « Le depot interrompu ne laisse pas un fichier fantome au
//        fileindex ; l'apercu d'un fichier corrompu se dit. »
//   A14 — « Des milliers de fichiers, le fileindex repond, les apercus
//        s'ouvrent. »
//   §IV — « Integrite : le fileindex et les fichiers reels d'accord (aucune
//        ligne sans fichier, aucun fichier sans ligne). »
//
//  L'ORGANE DE L'INVARIANT est neuf : `src/lib/fileindex.js` (R21, 03.09) —
//  la maison n'avait AUCUN moyen de dire l'ecart, alors que l'index est le
//  seul chemin vers les binaires a la restauration (lib/backup.js l.189).
//  Il rapproche et il nomme ; il n'efface rien.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { saveFile, getFile } from "../../../lib/files.js";
import { fileindexAbgleich, fileindexZeilenPruefen, verwaisteDateien, FILEINDEX_KEY } from "../../../lib/fileindex.js";
import { emptyBlock } from "../../../lib/woche.js";
import { postfachBaustellen, postfachLn } from "../logic.js";
import { qualitaet } from "../qualitaet.js";
import { dateienRepository } from "../repository.js";

const TAG = "15.02-21.02.27";
const MONDAY = new Date(2027, 1, 15).toISOString();
const blob = (n) => ({ name: n + ".jpg", type: "image/jpeg", data: "data:image/jpeg;base64," + n });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

// ------------------------------------------------------------
describe("A5 · les bords", () => {
  it("le fichier de ZERO octet est refuse, et ne laisse RIEN derriere lui", async () => {
    await expect(saveFile("leer-1", { name: "vide.pdf", type: "application/pdf", data: "" }))
      .rejects.toThrow(/leer/i);
    await expect(saveFile("leer-2", null)).rejects.toThrow(/leer/i);
    await expect(saveFile("", blob("x"))).rejects.toThrow(/leer/i);
    expect(await sGet(FILEINDEX_KEY, []), "aucune ligne pour un fichier qui n'existe pas").toEqual([]);
    expect(await getFile("leer-1")).toBe(null);
  });

  it("le FORMAT INCONNU se depose quand meme — un binaire n'est pas juge sur son type", async () => {
    await saveFile("dwg-1", { name: "Gleisplan.dwg", type: "application/x-unbekannt", data: "data:application/octet-stream;base64,QUJD" });
    await saveFile("ohne-typ", { name: "scan", type: "", data: "data:,ROH" });
    const f = await getFile("dwg-1");
    expect(f.type, "le type est GARDE tel quel, jamais reecrit").toBe("application/x-unbekannt");
    expect(await sGet(FILEINDEX_KEY, []), "et les deux sont indexes").toEqual(["dwg-1", "ohne-typ"]);
    // Ce que le module SAIT dire d'un format qu'il ne mesure pas : rien —
    // « ce qui n'est pas mesure n'est pas reproche ».
    expect(qualitaet({})).toMatchObject({ geprueft: false, stufe: "ungeprueft", text: "nicht geprüft" });
  });

  it("le DOSSIER VIDE se laisse ouvrir et ne ment pas : il n'est jamais « komplett »", async () => {
    const b = emptyBlock();
    b.titles[0] = "T12-leer";
    const week = { tag: TAG, monday: MONDAY, blocks: [b] };
    expect(postfachBaustellen([week]), "sans jour actif, aucun dossier a ouvrir").toEqual([]);
    const v = postfachLn(week, 0, {});
    expect(v).toEqual({ tage: [], ohneLn: 0, ohneRe: 0, komplett: false });
    // Et le dossier d'un Kasten qui n'existe pas ne fabrique rien.
    expect(postfachLn(week, 9, {})).toEqual({ tage: [], ohneLn: 0, ohneRe: 0, komplett: false });
    expect((await dateienRepository.fotosList())[`${TAG}|0`]).toBe(undefined);
  });

  it("cent fichiers l'un APRES l'autre : cent lignes, cent binaires, aucun perdu, aucun double", async () => {
    for (let i = 0; i < 100; i++) await saveFile("m" + i, blob("m" + i));
    const idx = await sGet(FILEINDEX_KEY, []);
    expect(new Set(idx).size, "cent lignes DISTINCTES").toBe(100);
    const befund = await fileindexZeilenPruefen();
    expect(befund.stimmt, befund.text).toBe(true);
    expect(befund.dateien).toBe(100);
  });

  it("REPARE · CENT FICHIERS D'UN COUP : cent binaires, CENT lignes d'index", async () => {
    // 03.09.2026, R21 A5 + transversal « concurrence » — MESURE.
    // `lib/files.js` l.25-26 fait un LIRE-MODIFIER-ECRIRE sur `state:fileindex`
    // SANS file d'attente : `sGet` puis `sSet([...idx, id])`. Les cent depots
    // lisent tous le MEME index (vide), puis chacun ecrit le sien : le dernier
    // gagne. Le magasin du module, lui, serialise ses ecritures depuis le 25.07
    // (`seriellesRepository`, repository.js) — le voisin qui indexe, non.
    // CONSEQUENCE : 99 binaires existent sans aucune ligne. La restauration
    // (lib/backup.js l.189) et le nettoyage de la demo (demo/global.js l.313)
    // ne passent QUE par l'index : ces 99 fichiers sont deja perdus, et rien
    // ne l'annonce. C'est l'invariant §IV du lieu — « aucun fichier sans
    // ligne » — rompu par le seul fait d'un import multiple.
    // REPARE le 03.09.2026 (R21, defaut ①) — `lib/files.js` `dateiIndexieren`.
    // L'ecriture de l'index passe par `sSeriell(FILEINDEX_KEY, …)`, la MEME
    // porte que `seriellesRepository` pose sur chaque magasin depuis le 25.07 :
    // elle serialise sur la CLE et rejoue la mutation entiere (lecture
    // comprise) sur collision de version. Les cent depots passent donc l'un
    // apres l'autre, et l'invariant §IV — « aucun fichier sans ligne » — tient
    // sous un import multiple.
    await Promise.all(Array.from({ length: 100 }, (_, i) => saveFile("m" + i, blob("m" + i))));
    const idx = await sGet(FILEINDEX_KEY, []);
    expect(idx.length, "cent depots simultanes, cent lignes").toBe(100);
    expect(new Set(idx).size, "et cent lignes DISTINCTES — aucune en double").toBe(100);
    const daten = Array.from({ length: 100 }, (_, i) => "m" + i);
    for (const id of daten) expect((await getFile(id)).data, "chaque binaire est bien ecrit").toBeTruthy();
    const b = fileindexAbgleich(idx, daten);
    expect(b.dateienOhneZeile, "plus aucun fichier sans ligne").toEqual([]);
    expect(b.stimmt, b.text).toBe(true);
    const befund = await fileindexZeilenPruefen();
    expect(befund.stimmt, befund.text).toBe(true);
  });

  it("le compte de pages au bord : 0 et negatif sont des MESURES, pas des absences", () => {
    expect(qualitaet({ lesbar: true, seiten: 0, seitenErwartet: 3 }).stufe).toBe("schlecht");
    expect(qualitaet({ lesbar: true, seiten: -2, seitenErwartet: 3 }).text).toContain("Seite fehlt");
    expect(qualitaet({ lesbar: true, seiten: 0 }).maengel.map((m) => m.art)).toEqual(["unvollstaendig"]);
    expect(qualitaet({ lesbar: true }).stufe, "un `seiten` ABSENT reste non mesure").toBe("gut");
  });
});

// ------------------------------------------------------------
describe("A6 · la repetition", () => {
  it("le MEME binaire depose deux fois = UNE ligne d'index, un exemplaire au dossier", async () => {
    await saveFile("f-1", blob("f-1"));
    await saveFile("f-1", blob("f-1"));
    expect(await sGet(FILEINDEX_KEY, []), "l'index ne double pas").toEqual(["f-1"]);
    const key = `${TAG}|0`;
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f-1", name: "Gleisbereich (vorher)", von: "Daniel Hebinger" });
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f-1", name: "Gleisbereich (vorher)", von: "Daniel Hebinger" });
    expect((await dateienRepository.fotosList())[key], "un seul exemplaire").toHaveLength(1);
  });

  it("la SECONDE VERSION est nommee, jamais un ecrasement muet : l'heure et l'auteur d'origine tiennent", async () => {
    const key = `${TAG}|0`;
    await dateienRepository.fotoHinzufuegen(key, {
      fileId: "f-2", name: "Bild", note: "roh", von: "Daniel Hebinger", ts: "2027-02-15T07:00:00.000Z" });
    await dateienRepository.fotoHinzufuegen(key, {
      fileId: "f-2", name: "Absperrung montiert", note: "Sicherung Ostseite", von: "Teddy Noumsi" });
    const [e] = (await dateienRepository.fotosList())[key];
    expect(e.name, "le nouveau nom est pris").toBe("Absperrung montiert");
    expect(e.von, "le DEPOT d'origine garde son auteur").toBe("Daniel Hebinger");
    expect(e.ts, "et son heure").toBe("2027-02-15T07:00:00.000Z");
  });

  it("deux binaires DIFFERENTS restent deux pieces, meme sous le meme nom", async () => {
    const key = `${TAG}|0`;
    await dateienRepository.fotoHinzufuegen(key, { fileId: "a", name: "Gleis", von: "A" });
    await dateienRepository.fotoHinzufuegen(key, { fileId: "b", name: "Gleis", von: "A" });
    expect((await dateienRepository.fotosList())[key].map((f) => f.fileId)).toEqual(["a", "b"]);
  });
});

// ------------------------------------------------------------
describe("A7 · la panne", () => {
  it("le depot INTERROMPU (binaire refuse) ne laisse pas un fichier fantome au fileindex", async () => {
    await saveFile("gut", blob("gut"));
    await expect(saveFile("kaputt", { name: "halb.jpg", type: "image/jpeg", data: null })).rejects.toThrow();
    const befund = await fileindexZeilenPruefen();
    expect(await sGet(FILEINDEX_KEY, [])).toEqual(["gut"]);
    expect(befund.stimmt, befund.text).toBe(true);
  });

  it("le depot interrompu APRES le binaire laisse un ORPHELIN — que l'organe sait nommer", async () => {
    // L'ecran depose (①), puis la fenetre se ferme avant que la photo soit
    // rattachee au dossier (③). Le binaire vit, il pese, il part au Backup,
    // et plus AUCUN lecteur ne le reclame.
    const key = `${TAG}|0`;
    await saveFile("halb-1", blob("halb-1"));
    await saveFile("ganz-1", blob("ganz-1"));
    await dateienRepository.fotoHinzufuegen(key, { fileId: "ganz-1", name: "Bild", von: "A" });
    const fotos = await dateienRepository.fotosList();
    const beansprucht = Object.values(fotos).flat().map((f) => f.fileId);
    const v = verwaisteDateien(await sGet(FILEINDEX_KEY, []), beansprucht);
    expect(v.verwaist, "le depot interrompu est NOMME, pas devine").toEqual(["halb-1"]);
    expect(v.text).toBe("1 verwaiste Datei(en)");
  });

  it("l'apercu d'un fichier CORROMPU se dit — et ne se laisse pas prendre pour bon", () => {
    const q = qualitaet({ lesbar: false, seiten: 0, seitenErwartet: 4 });
    expect(q.stufe).toBe("schlecht");
    expect(q.brauchbar, "un document illisible n'est pas utilisable").toBe(false);
    expect(q.maengel.map((m) => m.art)).toEqual(["unlesbar", "seite_fehlt"]);
    expect(q.text).toBe("unlesbar, Seite fehlt");
  });
});

// ------------------------------------------------------------
describe("TRANSVERSAL · integrite — aucune ligne sans fichier, aucun fichier sans ligne", () => {
  it("l'organe dit les DEUX sens, et les nomme un par un", () => {
    const b = fileindexAbgleich(["a", "b", "b", "c"], ["a", "c", "d"]);
    expect(b.zeilenOhneDatei).toEqual(["b"]);
    expect(b.dateienOhneZeile).toEqual(["d"]);
    expect(b.doppelt).toEqual(["b"]);
    expect(b.stimmt).toBe(false);
    expect(b.text).toBe("1 Zeile(n) ohne Datei, 1 Datei(en) ohne Zeile, 1 doppelte Zeile(n)");
    expect(fileindexAbgleich(["a"], ["a"]).text).toBe("1 Dateien, Index stimmt");
    // L'index a porte DEUX formes selon les epoques (chaine, puis { id, name }
    // dans la sauvegarde) : les deux se lisent, aucune n'est perdue en silence.
    expect(fileindexAbgleich([{ id: "a", name: "Schein.pdf" }], ["a"]).stimmt).toBe(true);
  });

  it("UNE LIGNE SANS FICHIER se constate par la porte reelle (relecture de chaque `file:`)", async () => {
    await saveFile("da", blob("da"));
    await saveFile("weg", blob("weg"));
    delete MEM["file:weg"];                    // purge partielle / restauration coupee
    const befund = await fileindexZeilenPruefen();
    expect(befund.zeilenOhneDatei).toEqual(["weg"]);
    expect(befund.geprueft).toBe(2);
    expect(befund.text).toBe("1 Zeile(n) ohne Datei");
  });

  it("REPARE · un index CORROMPU se DIT — et le depot ne s'annonce plus « reussi »", async () => {
    // 03.09.2026, R21 — MESURE. `lib/files.js` l.25-26 ajoute la ligne d'index
    // dans un `try/catch` muet (« best-effort »). Apres une restauration qui a
    // repose `state:fileindex` sous une AUTRE forme (un objet au lieu d'une
    // liste — la sauvegarde en connait deux), `idx.includes` jette, le catch
    // avale, et le depot rend « reussi ». Le binaire existe, aucune ligne ne le
    // designe : le Backup (lib/backup.js l.189) et le nettoyage de la demo
    // (modules/demo/global.js l.313) ne passent QUE par l'index — le fichier
    // est deja perdu, et personne ne l'a dit.
    // REPARE le 03.09.2026 (R21, defaut ②) — le `try/catch` muet est parti.
    // Un depot ne s'annonce reussi QUE si sa ligne d'index est ecrite : un
    // index illisible remonte donc l'erreur a l'appelant, qui peut le dire a
    // l'homme au lieu de lui montrer une reussite. L'index n'est PAS reecrit
    // au passage : on ne jette pas ce qu'on ne sait pas lire.
    await sSet(FILEINDEX_KEY, {});             // l'index n'est plus une liste
    await expect(saveFile("nach-restore", blob("nach-restore")))
      .rejects.toThrow(/Dateiindex unlesbar/);
    expect(await sGet(FILEINDEX_KEY, {}), "l'index corrompu est laisse INTACT, jamais ecrase").toEqual({});
    // Le binaire, lui, reste en magasin — le detruire serait perdre pour de bon
    // ce que l'appelant vient de confier. L'organe sait deja le nommer.
    const b = fileindexAbgleich(await sGet(FILEINDEX_KEY, []), ["nach-restore"]);
    expect(b.dateienOhneZeile, "l'ecart est nomme, plus jamais tu").toEqual(["nach-restore"]);
    // Et l'index redevenu lisible, le meme depot passe et s'indexe.
    await sSet(FILEINDEX_KEY, []);
    await saveFile("nach-restore", blob("nach-restore"));
    expect(await sGet(FILEINDEX_KEY, [])).toEqual(["nach-restore"]);
  });
});

// ------------------------------------------------------------
describe("A14 · le poids", () => {
  it("cinq mille fichiers : l'index repond, et l'ecart se dit juste", () => {
    const index = Array.from({ length: 5000 }, (_, i) => "f" + i);
    const daten = index.slice(0, 4990);
    const t0 = Date.now();
    const b = fileindexAbgleich(index, daten);
    const ms = Date.now() - t0;
    expect(b.zeilen).toBe(5000);
    expect(b.zeilenOhneDatei).toHaveLength(10);
    expect(b.dateienOhneZeile).toEqual([]);
    expect(ms, "lineaire, pas quadratique (un O(n²) mettrait des dizaines de secondes)").toBeLessThan(2000);
  });

  it("deux mille photos dans un dossier : le magasin reste juste, le rejeu ne double pas", async () => {
    const key = `${TAG}|0`;
    const liste = Array.from({ length: 2000 }, (_, i) => ({ id: "foto-p" + i, fileId: "p" + i, name: "Bild " + i, von: "A", ts: "2027-02-15T07:00:00.000Z" }));
    await sSet("state:baustellenfotos", { [key]: liste });
    await dateienRepository.fotoHinzufuegen(key, { fileId: "p1999", name: "Bild 1999", von: "A" });
    const nach = (await dateienRepository.fotosList())[key];
    expect(nach, "2000 photos, pas 2001").toHaveLength(2000);
    const v = verwaisteDateien(liste.map((f) => f.fileId), nach.map((f) => f.fileId));
    expect(v.verwaist).toEqual([]);
  });

  it("soixante semaines x douze Kästen : la liste des dossiers repond et reste triee", () => {
    const weeks = Array.from({ length: 60 }, (_, w) => ({
      tag: `KW${w}`, monday: new Date(2027, 0, 4 + w * 7).toISOString(),
      blocks: Array.from({ length: 12 }, (_, k) => {
        const b = emptyBlock();
        b.titles[0] = `Bau ${w}-${k}`;
        b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-" + k };
        return b;
      }),
    }));
    const t0 = Date.now();
    const alle = postfachBaustellen(weeks);
    const ms = Date.now() - t0;
    expect(alle).toHaveLength(720);
    expect(new Set(alle.map((b) => b.key)).size, "720 clefs DISTINCTES").toBe(720);
    expect(alle[0].von.getTime(), "trie par date de debut").toBeLessThanOrEqual(alle[719].von.getTime());
    expect(ms).toBeLessThan(4000);
  });
});
