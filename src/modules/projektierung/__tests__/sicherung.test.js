// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA SAUVEGARDE ET DU JOURNAL
//
//  Trois fichiers partagés portent le stockage du module (accord
//  d'intégration du 16.11.2026) ; ce banc mesure ce qu'ils doivent tenir :
//  ① les deux clés fixes sont dans la sauvegarde, hors de la portée du reset ;
//  ② la famille des dossiers part dans la photo par son index, et revient ;
//  ③ à la restauration, un dossier est écrit AVANT l'index qui le désigne,
//     et un dossier né après la photo s'en va ;
//  ④ chaque geste du stockage a son libellé au Verlauf.
//  Tout est joué en mémoire ; dossiers inventés.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet, setzeSchreibBeobachter } from "../../../lib/storage.js";
import { BACKUP_KEYS, STATE_KEYS, ZUSATZ_BACKUP_KEYS, sammleBackup, backupWiederherstellen } from "../../../lib/backup.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { PROJEKTIERUNG_DOSSIER_PRAEFIX, PROJEKTIERUNG_INDEX_KEY, PROJEKTIERUNG_REGELWERK_KEY, dossierKey } from "../repository.js";

const DOSSIER = (id, nummer) => ({ format: 1, stand: 1, dossier: { id, nummer, zustand: "entwurf", version: 1 } });
const A = "pj-aaaaaaaa-0001";
const B = "pj-bbbbbbbb-0002";

async function remplir() {
  await sSet(dossierKey(A), DOSSIER(A, "AB1-26-00001"));
  await sSet(dossierKey(B), DOSSIER(B, "AB1-26-00002"));
  await sSet(PROJEKTIERUNG_INDEX_KEY, [{ id: A, nummer: "AB1-26-00001" }, { id: B, nummer: "AB1-26-00002" }]);
  await sSet(PROJEKTIERUNG_REGELWERK_KEY, { format: 1, werte: { abstandWarngeberM: 27 }, version: 1 });
}
function temoinDesEcritures() {
  const ordre = [];
  setzeSchreibBeobachter((k) => { ordre.push(k); });
  return ordre;
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await remplir();
});
afterEach(() => { setzeSchreibBeobachter(null); });

describe("① les clés fixes", () => {
  it("l'index et les réglages sont dans la sauvegarde, et le reset n'y touche pas", () => {
    for (const k of [PROJEKTIERUNG_INDEX_KEY, PROJEKTIERUNG_REGELWERK_KEY]) {
      expect(BACKUP_KEYS, k).toContain(k);
      expect(ZUSATZ_BACKUP_KEYS, k).toContain(k);
      expect(STATE_KEYS, k).not.toContain(k);
    }
    expect(PROJEKTIERUNG_INDEX_KEY).toBe("state:projektierung_index");
    expect(PROJEKTIERUNG_REGELWERK_KEY).toBe("state:projektierung_regelwerk");
  });

  it("la famille des dossiers ne porte pas le préfixe state: — elle suit son index", () => {
    expect(PROJEKTIERUNG_DOSSIER_PRAEFIX).toBe("projektierung:dossier:");
    expect(dossierKey(A)).toBe("projektierung:dossier:" + A);
  });
});

describe("② la photo", () => {
  it("emporte l'index, les réglages et chaque dossier de l'index", async () => {
    const photo = await sammleBackup();
    expect(photo.keys[PROJEKTIERUNG_INDEX_KEY]).toHaveLength(2);
    expect(photo.keys[PROJEKTIERUNG_REGELWERK_KEY].werte).toEqual({ abstandWarngeberM: 27 });
    expect(photo.keys[dossierKey(A)].dossier.nummer).toBe("AB1-26-00001");
    expect(photo.keys[dossierKey(B)].dossier.nummer).toBe("AB1-26-00002");
  });

  it("un dossier que l'index nomme mais qui n'existe plus n'entre pas dans la photo, et ne la fait pas tomber", async () => {
    await sSet(dossierKey(B), null);
    const photo = await sammleBackup();
    expect(dossierKey(A) in photo.keys).toBe(true);
    expect(dossierKey(B) in photo.keys).toBe(false);
  });

  it("sans aucun dossier, la photo se prend comme avant", async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    const photo = await sammleBackup();
    expect(Object.keys(photo.keys).filter((k) => k.startsWith(PROJEKTIERUNG_DOSSIER_PRAEFIX))).toEqual([]);
  });
});

describe("③ la restauration", () => {
  it("rend les dossiers, et écrit chaque dossier AVANT l'index qui le désigne", async () => {
    const photo = await sammleBackup();
    for (const k of Object.keys(MEM)) delete MEM[k];
    const ordre = temoinDesEcritures();
    await backupWiederherstellen(photo, { rolle: "master" });
    expect((await sGet(dossierKey(A), null)).dossier.nummer).toBe("AB1-26-00001");
    expect(await sGet(PROJEKTIERUNG_INDEX_KEY, [])).toHaveLength(2);
    expect(ordre.indexOf(dossierKey(A))).toBeGreaterThanOrEqual(0);
    expect(ordre.indexOf(dossierKey(A))).toBeLessThan(ordre.indexOf(PROJEKTIERUNG_INDEX_KEY));
    expect(ordre.indexOf(dossierKey(B))).toBeLessThan(ordre.indexOf(PROJEKTIERUNG_INDEX_KEY));
  });

  it("un dossier né après la photo part avec la restauration : l'index rendu ne le nomme plus, il ne reste pas orphelin", async () => {
    const photo = await sammleBackup();
    const C = "pj-cccccccc-0003";
    await sSet(dossierKey(C), DOSSIER(C, "AB1-26-00003"));
    await sSet(PROJEKTIERUNG_INDEX_KEY, [...(await sGet(PROJEKTIERUNG_INDEX_KEY, [])), { id: C, nummer: "AB1-26-00003" }]);
    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await sGet(dossierKey(C), null)).toBeNull();
    expect((await sGet(PROJEKTIERUNG_INDEX_KEY, [])).map((e) => e.id)).toEqual([A, B]);
    expect((await sGet(dossierKey(A), null)).dossier.id).toBe(A);
  });
});

describe("④ le Verlauf", () => {
  it("chaque geste du stockage a son libellé, en allemand", () => {
    for (const code of ["projektierung_dossier_gespeichert", "projektierung_dossier_geloescht", "projektierung_index_neu_aufgebaut", "projektierung_regelwerk_gespeichert", "projektierung_regelwerk_zurueckgesetzt"]) {
      expect(typeof AKTION_LABEL[code], code).toBe("string");
      expect(AKTION_LABEL[code], code).toMatch(/Projektierung/);
    }
  });
});

describe("⑤ la sortie d'usine", () => {
  it("ne touche pas encore aux dossiers : l'index n'est pas dans la liste des magasins vidés", async () => {
    // Le garde-fou de la maison exige qu'une clé vidée à la sortie d'usine soit nommée par une
    // migration ; ce lot n'en livre aucune. Le vidage des dossiers vient donc avec la migration
    // de droits, et ce banc rougira ce jour-là pour qu'on écrive alors le vrai essai.
    const { KOMPLETT_LEEREN } = await import("../../demo/global.js");
    expect(KOMPLETT_LEEREN).not.toContain(PROJEKTIERUNG_INDEX_KEY);
    expect(KOMPLETT_LEEREN).not.toContain(PROJEKTIERUNG_REGELWERK_KEY);
  });
});
