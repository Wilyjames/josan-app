// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA SAUVEGARDE ET DU JOURNAL
//
//  Trois fichiers partagés portent le stockage du module (accord
//  d'intégration du 16.11.2026) ; ce banc mesure ce qu'ils doivent tenir :
//  ① les deux clés fixes sont dans la sauvegarde, hors de la portée du reset ;
//  ② la famille des dossiers part dans la photo par son index, et revient ;
//  ③ à la restauration, un dossier est écrit AVANT l'index qui le désigne,
//     et un dossier né après la photo s'en va ;
//  ④ chaque geste du stockage a son libellé au Verlauf ;
//  ⑤ la sortie d'usine vide l'index et chaque dossier, garde les réglages de
//     la maison, et reste réversible (migration de droits 20261116100000).
//  Tout est joué en mémoire ; dossiers inventés.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet, setzeSchreibBeobachter } from "../../../lib/storage.js";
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
  // 16.11.2026 — RETOURNÉ. Ce bloc épinglait « la sortie d'usine ne touche pas encore aux dossiers » :
  // le garde-fou des deux étages (wache2 ④) exige qu'une clé vidée soit nommée par une migration, et il
  // n'y en avait pas. La migration de droits 20261116100000 la nomme ; le vidage est posé
  // (modules/demo/global.js), et voici le vrai essai. La doctrine est celle de la maison : ce qui se
  // SAISIT part (l'index, chaque dossier), ce qui se PARAMÈTRE reste (les réglages de la maison).
  const C = "pj-cccccccc-0003";                    // une ligne d'index ORPHELINE : aucun dossier dessous
  const usine = async () => {
    const g = await import("../../demo/global.js");
    await sSet(PROJEKTIERUNG_INDEX_KEY, [...(await sGet(PROJEKTIERUNG_INDEX_KEY, [])), { id: C, nummer: "AB1-26-00003" }]);
    await g.werksReset("Banc", "master", "essai de la sortie d'usine");
    return g;
  };
  afterEach(() => { setGlobalDemo(false); });

  it("la doctrine : l'index est dans la liste des magasins vidés, les réglages de la maison n'y sont pas", async () => {
    const { KOMPLETT_LEEREN } = await import("../../demo/global.js");
    expect(KOMPLETT_LEEREN).toContain(PROJEKTIERUNG_INDEX_KEY);
    expect(KOMPLETT_LEEREN).not.toContain(PROJEKTIERUNG_REGELWERK_KEY);
    // la famille n'est pas une clé fixe : elle part par son index, pas par la liste
    expect(KOMPLETT_LEEREN.filter((k) => k.startsWith(PROJEKTIERUNG_DOSSIER_PRAEFIX))).toEqual([]);
  });

  it("le geste : l'index revient en liste VIDE, chaque dossier de l'index est effacé, les réglages restent mot pour mot", async () => {
    await usine();
    expect(await sGet(PROJEKTIERUNG_INDEX_KEY, null), "une liste vide, pas un objet : repository.js lit une liste").toEqual([]);
    expect(await sGet(dossierKey(A), null)).toBeNull();
    expect(await sGet(dossierKey(B), null)).toBeNull();
    expect(await sGet(PROJEKTIERUNG_REGELWERK_KEY, null)).toEqual({ format: 1, werte: { abstandWarngeberM: 27 }, version: 1 });
  });

  it("le journal ne compte que les dossiers qui EXISTAIENT : la ligne d'index orpheline n'est pas une suppression", async () => {
    await usine();
    const log = await sGet("state:eventlog", []);
    expect(log.map((e) => e.aktion)).toEqual(["werksreset"]);
    expect(log[0].details.blobs, "deux dossiers, zéro fichier, zéro conversation").toBe(2);
  });

  it("l'acte reste réversible : les dossiers effacés étaient dans la photo du Werksreset, et la restauration les rend avec leur index", async () => {
    const { WERKSRESET_BACKUP_KEY } = await usine();
    const photo = await sGet(WERKSRESET_BACKUP_KEY, null);
    expect(photo.keys[dossierKey(A)].dossier.nummer).toBe("AB1-26-00001");
    expect(photo.keys[dossierKey(B)].dossier.nummer).toBe("AB1-26-00002");
    expect(photo.keys[PROJEKTIERUNG_INDEX_KEY].map((e) => e.id)).toEqual([A, B, C]);
    await backupWiederherstellen(photo, { rolle: "master" });
    expect((await sGet(dossierKey(A), null)).dossier.id).toBe(A);
    expect((await sGet(dossierKey(B), null)).dossier.id).toBe(B);
    expect((await sGet(PROJEKTIERUNG_INDEX_KEY, [])).map((e) => e.id)).toEqual([A, B, C]);
  });

  it("l'espace démo : la photographie copie les dossiers par leur index, et le ménage les efface par l'index des DEUX mondes", async () => {
    const g = await import("../../demo/global.js");
    await g.globalDemoAktivieren("Banc", "master");
    setGlobalDemo(false);                          // on lit le magasin à nu, comme le ménage
    expect(MEM["demo:" + dossierKey(A)].dossier.nummer, "copié à l'allumage").toBe("AB1-26-00001");
    expect(MEM["demo:" + dossierKey(B)].dossier.nummer).toBe("AB1-26-00002");
    // un dossier que seul l'index de la DÉMO nomme (né pendant la visite)
    const D = "pj-dddddddd-0004";
    MEM["demo:" + dossierKey(D)] = DOSSIER(D, "AB1-26-00004");
    MEM["demo:" + PROJEKTIERUNG_INDEX_KEY] = [{ id: D, nummer: "AB1-26-00004" }];
    await g.demoRaumLeeren();
    for (const id of [A, B, D]) expect(MEM["demo:" + dossierKey(id)] ?? null, id).toBeNull();
    expect(MEM["demo:" + PROJEKTIERUNG_INDEX_KEY] ?? null).toBeNull();
    // et le monde réel n'a pas bougé
    expect((await sGet(dossierKey(A), null)).dossier.id).toBe(A);
    expect(await sGet(PROJEKTIERUNG_INDEX_KEY, [])).toHaveLength(2);
  });
});
