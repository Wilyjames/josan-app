// ============================================================
//  R25 / R26 · LES QUATRE « RÉFUTÉS » DU 02.09 REJOUÉS SUR LE BANC DE LA MAISON.
//
//  POURQUOI CE BANC EXISTE (03.09.2026, ordre de le propriétaire). Quatre graves ont
//  été écartés en LISANT le code, jamais en tentant de produire l'état :
//   · R25 « le Werksreset se croit dans le réel : sa garde lit le drapeau
//     SERVEUR, ses écritures suivent le drapeau LOCAL » — réfuté au motif
//     que le bouton de la DiagnoseView est désactivé par le drapeau local ;
//   · R26 « à la restauration, l'index est écrit AVANT son blob » — réfuté
//     (« la sortie fausse n'est produite nulle part ») ;
//   · R26 « dashboardsZuruecksetzen efface le catalogue des QUALIFICATIONS »
//     — réfuté (« une portée de reset décidée et écrite ») ;
//   · R26 « adminProtokolleLoeschen emporte l'audit des remises à zéro » —
//     réfuté (« comportement conforme et documenté »).
//
//  ICI, RIEN N'EST LU : chaque cas est REJOUÉ sur le magasin en mémoire
//  (`src/lib/storage.js`, MEM + DEMO), par les portes réelles —
//  `werksReset`, `dashboardsZuruecksetzen`, `adminProtokolleLoeschen`,
//  `backupWiederherstellen` — et l'on regarde l'état RÉELLEMENT produit,
//  puis ce qu'un LECTEUR de l'app (`getFile`) en obtient.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  MEM, setDemo, setGlobalDemo, istGlobalDemo, sGet, sSet, setzeSchreibBeobachter,
} from "../lib/storage.js";
import { getFile } from "../lib/files.js";
import { werksReset, GLOBAL_DEMO_KEY } from "../modules/demo/global.js";
import {
  sammleBackup, backupWiederherstellen, dashboardsZuruecksetzen,
  dashboardResetAudit, adminProtokolleLoeschen,
} from "../lib/backup.js";

const MONTAG = "2026-08-10";

/** L'entreprise la veille du geste — ce que la maison a vraiment en base. */
async function remplir() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
  await sSet("plan:index", ["KW33"]);
  await sSet("plan:week:KW33", { tag: "KW33", monday: MONTAG, blocks: [{ id: "b1" }] });
  await sSet("state:qualis", [{ id: "q1", maId: "m1", name: "150 SA", ablauf: "2027-05-01" }]);
  await sSet("state:dispoprofiles", { "chef@josan.de": { name: "Chef" } });
  await sSet("state:lohnkonfig", { nachtzuschlag: 25 });
  await sSet("state:verwaltung", {
    dokumentTypen: [{ id: "t1", name: "Bahnarzt-Untersuchung" }],
    maDokumente: [{ id: "d1", maId: "m1", typ: "t1", gueltigBis: "2027-01-01" }],
    urlaubKonto: { m1: { jahr: 2026, anspruch: 30, uebertrag: 5, genommen: 12 } },
    psaArtikel: [{ id: "psa1" }], schulungen: [{ id: "s1" }],
    kostenPositionen: [], medizinischZugriffe: [], psaBestellungen: [],
  });
  await sSet("state:wa", { "KW33|0|0": { gemeldet: "Anna" } });
  await sSet("state:eventlog", [{ id: "ev1", aktion: "essai" }]);
  await sSet("state:fileindex", ["f1"]);
  await sSet("file:f1", { name: "tankbeleg.jpg", data: "…" });
  await sSet("state:chatindex", ["k1"]);
  await sSet("chat:konv:k1", { messages: [{ t: "salut" }] });
}

beforeEach(async () => {
  setDemo(true);
  setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await remplir();
});
afterEach(() => { setzeSchreibBeobachter(null); setGlobalDemo(false); });

// ============================================================
//  CAS 1 (R25) — « LE WERKSRESET SE CROIT DANS LE RÉEL ».
//
//  LE SCÉNARIO, joué et non supposé : la page a le drapeau LOCAL levé
//  (`istGlobalDemo()` vrai — c'est lui qui met le préfixe `demo:` devant
//  chaque écriture) pendant que le drapeau DURABLE `app:demoglobal`, celui
//  que la garde lit, dit « éteint ». Cet écart existe dans la vie : le
//  drapeau durable est écrit par un AUTRE poste (le master débranche la
//  démo depuis son téléphone) et cette page ne le rattrape qu'au message
//  temps réel suivant ou au prochain boot ; entre les deux, la garde lit
//  « réel » et les écritures partent dans la copie.
//
//  L'ÉTAT DÉNONCÉ : « le Werksreset se croit dans le réel » — c'est-à-dire
//  qu'il RASERAIT le réel en croyant être en démo, ou l'inverse.
//
//  CE QUE LA MESURE DONNE, et pourquoi le code n'a PAS changé. Dans l'écart,
//  le reset ne touche jamais le monde réel : les 82 lignes de ménage
//  obéissent au même drapeau LOCAL que tout le reste, donc elles restent
//  derrière le mur `demo:`. Aucune donnée réelle n'est perdue. Ce qui reste
//  — un compte-rendu de succès pour un acte qui n'a pas eu lieu là où le
//  bouton l'annonce — est un mot à l'écran, pas une destruction : la
//  DiagnoseView n'est pas de ce territoire et la décision revient à le propriétaire
//  (voir `offen`). Le banc voisin `src/modules/demo/__tests__/
//  agenten-nachspiel-werksreset-zwei-fahnen.test.js` mesure la même porte ;
//  on ne la referme pas à deux mains.
// ============================================================
describe("R25 · le Werksreset, sa garde et ses écritures — le même mur ou deux", () => {
  it("① SAIN — drapeau LOCAL levé, drapeau SERVEUR éteint : le RÉEL n'est pas touché, tout part derrière le mur `demo:`", async () => {
    // Le drapeau durable dit « éteint » (il vit dans le réel : aucun préfixe).
    await sSet(GLOBAL_DEMO_KEY, { aktiv: false, von: "chef", ts: "2026-09-03T06:00:00Z" });
    // …mais CETTE page se croit encore en démo : l'écart exact du scénario.
    setGlobalDemo(true);
    expect(istGlobalDemo(), "l'écart est bien en place").toBe(true);
    // Ce que la page voit du réel avant le geste (elle lit `demo:` — vide).
    const r = await werksReset("le propriétaire", "master");
    setGlobalDemo(false);

    // Le monde RÉEL est intact : rien de ce qui compte n'a été détruit.
    expect(await sGet("state:wa", null), "le réel est intact").toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
    expect(await sGet("plan:week:KW33", null), "les semaines réelles sont là").toBeTruthy();
    expect((await sGet("state:eventlog", [])) || [], "le journal réel n'a pas été vidé").toHaveLength(1);
    // Et TOUT ce que le geste a écrit est derrière le mur, sauvegarde comprise.
    expect(MEM["demo:state:wa"], "c'est la copie qui a été vidée").toBeDefined();
    expect(MEM["demo:backup:werksreset:latest"], "…et la photo est partie dans la copie, elle aussi").toBeDefined();
    expect(MEM["backup:werksreset:latest"], "aucune photo n'a été posée dans le réel").toBeUndefined();
    // Ce qui reste ouvert, mesuré et non supposé : le compte-rendu ne dit pas
    // dans quel monde l'acte a eu lieu — l'écran affichera « Werksreset
    // ausgeführt ✓ » pour un réel qui n'a pas bougé.
    expect(Object.prototype.hasOwnProperty.call(r, "welt"),
      "constat (voir `offen`) : le compte-rendu ne nomme pas le monde").toBe(false);
  });

  it("② SAIN — drapeau SERVEUR levé : le refus d'origine tient toujours, mot pour mot", async () => {
    await sSet(GLOBAL_DEMO_KEY, { aktiv: true, von: "chef", ts: "2026-09-03T06:00:00Z" });
    await expect(werksReset("le propriétaire", "master")).rejects.toThrow(/globale Demo/i);
  });

  it("③ SAIN — les deux drapeaux baissés : le Werksreset fait bien son travail, dans le RÉEL", async () => {
    await sSet(GLOBAL_DEMO_KEY, { aktiv: false, von: "chef", ts: "2026-09-03T06:00:00Z" });
    const r = await werksReset("le propriétaire", "master");
    expect(r && r.backup, "il rend la clef de sa photo").toBeTruthy();
    expect(await sGet("state:wa", null), "les saisies d'essai partent").toEqual({});
    const v = await sGet("state:verwaltung", {});
    expect(v.maDokumente, "les papiers RESTENT").toHaveLength(1);
    expect(v.urlaubKonto.m1.anspruch, "le DROIT à congé reste").toBe(30);
    expect(await sGet("state:qualis", null), "les qualifications restent").toHaveLength(1);
  });

  it("④ SAIN — un non-master ne peut rien, quel que soit l'état des drapeaux", async () => {
    await expect(werksReset("Anna", "verwaltung")).rejects.toThrow(/Master/i);
  });
});

// ============================================================
//  CAS 2 (R26) — « À LA RESTAURATION, L'INDEX EST ÉCRIT AVANT SON BLOB ».
//  Rejoué par la porte : on prend une photo, on vide, on restaure, et l'on
//  regarde l'ORDRE RÉEL des écritures — puis ce qu'un LECTEUR obtient
//  quand la restauration est COUPÉE au pire moment.
// ============================================================
describe("R26 · la restauration, ses blobs et ses index", () => {
  it("⑤ SAIN — le blob `file:f1` est écrit AVANT `state:fileindex`, et la conversation avant son index", async () => {
    const photo = await sammleBackup();
    for (const k of ["file:f1", "state:fileindex", "chat:konv:k1", "state:chatindex"]) await sSet(k, null);
    const ordre = [];
    setzeSchreibBeobachter((k) => ordre.push(k));
    await backupWiederherstellen(photo, { rolle: "master" });
    setzeSchreibBeobachter(null);
    expect(ordre.indexOf("file:f1"), "le blob d'abord").toBeGreaterThanOrEqual(0);
    expect(ordre.indexOf("file:f1")).toBeLessThan(ordre.indexOf("state:fileindex"));
    expect(ordre.indexOf("chat:konv:k1")).toBeLessThan(ordre.indexOf("state:chatindex"));
    expect(ordre.indexOf("plan:week:KW33")).toBeLessThan(ordre.indexOf("plan:index"));
  });

  it("⑥ SAIN — coupée N'IMPORTE OÙ, la restauration ne laisse aucune référence morte", async () => {
    // UNE restauration, et l'on photographie le magasin APRÈS CHAQUE écriture :
    // l'observateur d'écriture est appelé juste après `MEM[key] = val`
    // (storage.js, sSet), et en démo `MEM` EST le magasin. Chaque photo est
    // donc l'état exact d'une restauration coupée à cet endroit — l'état réel,
    // et non plus reconstruit en rejouant tout puis en effaçant les clés
    // écrites ensuite (244 restaurations complètes : ~10 s seul, et le banc
    // passait les 20 s du testTimeout sous la charge d'une tranche).
    // Après CHAQUE arrêt, la porte de lecture de l'app (`getFile`) doit
    // trouver tout ce que l'index annonce.
    const photo = await sammleBackup();
    const vide = async () => {
      for (const k of Object.keys(MEM)) delete MEM[k];
      await sSet("state:fileindex", []);
      await sSet("state:chatindex", []);
    };
    await vide();
    const coupures = [];
    setzeSchreibBeobachter(() => { coupures.push(structuredClone(MEM)); });
    try { await backupWiederherstellen(photo, { rolle: "master" }); } finally { setzeSchreibBeobachter(null); }
    expect(coupures.length).toBeGreaterThan(0);

    for (let n = 1; n <= coupures.length; n++) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      Object.assign(MEM, structuredClone(coupures[n - 1]));
      for (const id of (await sGet("state:fileindex", [])) || []) {
        expect(await getFile(id), "coupure après " + n + " écritures — blob manquant : " + id).toBeTruthy();
      }
      for (const id of (await sGet("state:chatindex", [])) || []) {
        expect(await sGet("chat:konv:" + id, null), "coupure après " + n + " écritures — conversation : " + id).toBeTruthy();
      }
    }
  });

  it("⑦ SAIN — restauration complète : chaque entrée de l'index a bien son blob, lu par `getFile`", async () => {
    const photo = await sammleBackup();
    await sSet("file:f1", null);
    await sSet("state:fileindex", []);
    await backupWiederherstellen(photo, { rolle: "master" });
    const idx = await sGet("state:fileindex", []);
    expect(idx).toContain("f1");
    for (const id of idx) expect(await getFile(id)).toBeTruthy();
  });
});

// ============================================================
//  CAS 3 (R26) — « dashboardsZuruecksetzen EFFACE LE CATALOGUE DES
//  QUALIFICATIONS ». Rejoué par la porte, avec le motif que l'écran exige.
// ============================================================
describe("R26 · la remise à zéro des tableaux et ce qui se PARAMÈTRE", () => {
  it("⑧ SAIN — les qualifications, le droit à congé et les papiers survivent au bouton", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "Vor dem Echtstart" });
    expect(await sGet("state:qualis", null), "le catalogue des qualifications RESTE").toHaveLength(1);
    const v = await sGet("state:verwaltung", {});
    expect(v.maDokumente, "les papiers RESTENT").toHaveLength(1);
    expect(v.urlaubKonto.m1.anspruch, "le droit annuel RESTE").toBe(30);
    expect(v.urlaubKonto.m1.uebertrag, "le report RESTE").toBe(5);
    expect(await sGet("state:dispoprofiles", null)).toBeTruthy();
    expect(await sGet("state:lohnkonfig", null)).toEqual({ nachtzuschlag: 25 });
  });

  it("⑨ SAIN — …et ce qui se SAISIT part bien : le geste sert toujours à quelque chose", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "Vor dem Echtstart" });
    expect(await sGet("state:wa", null)).toEqual({});
    const v = await sGet("state:verwaltung", {});
    expect(v.schulungen, "les formations d'essai partent").toEqual([]);
    expect(v.urlaubKonto.m1.genommen, "les jours PRIS d'essai partent").toBe(0);
  });

  it("⑩ SAIN — un motif vide est refusé et n'écrit RIEN, blancs compris", async () => {
    for (const grund of ["", "   ", undefined]) {
      await expect(dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund })).rejects.toThrow();
    }
    expect(await sGet("state:wa", null), "aucune donnée touchée").toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
    expect(await dashboardResetAudit(), "aucune trace d'un acte qui n'a pas eu lieu").toEqual([]);
  });
});

// ============================================================
//  CAS 4 (R26) — « adminProtokolleLoeschen EMPORTE L'AUDIT DES REMISES À
//  ZÉRO ». Rejoué dans l'ordre où la vie le produit : une remise à zéro
//  d'abord (elle laisse sa trace), l'effacement des protocoles ensuite.
// ============================================================
describe("R26 · l'effacement des protocoles et ce qu'il laisse derrière lui", () => {
  it("⑪ SAIN — l'audit des remises à zéro SURVIT à l'effacement des protocoles", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "Vor dem Echtstart" });
    expect(await dashboardResetAudit(), "la trace existe avant").toHaveLength(1);

    await adminProtokolleLoeschen({ rolle: "master",  wer: "le propriétaire", grund: "Protokolle der Testphase" });
    const audit = await dashboardResetAudit();
    const actions = audit.map((e) => e.aktion);
    expect(actions, "la remise à zéro d'hier est toujours là").toContain("dashboards_zurueckgesetzt");
    expect(audit.length, "…et l'effacement s'est ajouté, il ne s'est pas substitué").toBeGreaterThan(1);
    // Le QUI est une personne, jamais un rôle (n°159).
    for (const e of audit) expect(e.wer, JSON.stringify(e)).not.toBe("Administrator");
  });

  it("⑫ SAIN — le journal vidé s'ouvre sur l'acte qui l'a vidé : il ne repart pas innocent", async () => {
    await adminProtokolleLoeschen({ rolle: "master",  wer: "le propriétaire", grund: "Protokolle der Testphase" });
    const journal = (await sGet("state:eventlog", [])) || [];
    expect(journal.length, "le journal neuf porte son acte fondateur").toBeGreaterThan(0);
    expect(JSON.stringify(journal)).toMatch(/le propriétaire/);
  });

  it("⑬ SAIN — un motif vide est refusé ici aussi, et rien n'est effacé", async () => {
    await expect(adminProtokolleLoeschen({ rolle: "master",  wer: "le propriétaire", grund: "  " })).rejects.toThrow();
    expect(await sGet("state:eventlog", null), "le journal est intact").toHaveLength(1);
  });
});
