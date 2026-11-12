// ============================================================
//  05.09.2026, correcteur — S93 « Kein Foto der Demo kommt je ins Echte ».
//
//  CE QUE LE SCÉNARIO EXIGE, MOT POUR MOT (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md,
//  tableau d'impact de S93) :
//    | Backup (porte) | 3 refus motivés : monde, version, vide | `DiagnoseView`,
//      bandeau | 3 motifs distincts, lisibles |
//    | Speicher | aucune clé réelle écrite pendant les 3 refus | 0 écriture |
//    | Verlauf | 5 lignes : 2 backups, 3 refus, auteur nommé | auteur = le propriétaire,
//      pas « Administrator » |
//  et, parmi les signatures d'échec : « aucune trace des refus dans le Verlauf ».
//
//  CE QUI ÉTAIT MESURÉ. Les deux gestes qui aboutissent laissaient leur ligne
//  depuis la ronde ABC (`backup_erstellt`, `backup_wiederhergestellt`) ; les
//  TROIS REFUS n'en laissaient aucune. `backupPruefen` rendait sa phrase,
//  `DiagnoseView` la posait dans un toast, et le toast s'éteignait : le
//  lendemain, plus rien nulle part ne disait que quelqu'un avait présenté à la
//  porte d'entrée de la maison un fichier venu de la DÉMO. Le Verlauf portait
//  2 lignes là où le scénario en attend 5.
//
//  CE QUE CE BANC TIENT :
//   ① les trois motifs de refus sont DISTINCTS et nommés (monde / version /
//      vide) — pas trois fois « ungültig » ;
//   ② chaque refus laisse UNE ligne de Verlauf, code `…_abgelehnt`, motif
//      exact dans `grund` (la colonne que l'écran affiche en clair) ;
//   ③ la ligne NOMME la personne, jamais le rôle « Administrator » (n°159) ;
//   ④ la trace n'écrit AUCUNE donnée de la maison — la cellule « Speicher :
//      0 écriture pendant les 3 refus » reste vraie, cloches comprises ;
//   ⑤ le bord du scénario (« le propriétaire retente le même refus deux fois ») laisse
//      DEUX lignes, pas une ;
//   ⑥ le code a son libellé allemand : l'écran dit le QUOI dans la langue du
//      lecteur, il ne sort pas un identifiant technique.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const PHOTO_LEER = {
  app: "josan-cockpit", typ: "backup", version: 2, welt: "real",
  erstelltAm: "2026-09-13T08:25:00.000Z", keys: { "state:msgs": [], "state:antraege": [] },
};
const PHOTO_DEMO = {
  ...PHOTO_LEER, welt: "demo",
  keys: { "state:msgs": [{ id: "m1", text: "aus der Demo" }] },
};
const PHOTO_ALTE_VERSION = {
  ...PHOTO_LEER, version: 1,
  keys: { "state:msgs": [{ id: "m1", text: "alter Stand" }] },
};

// ------------------------------------------------------------
//  ① — LES TROIS MOTIFS. Fonction pure : aucune écriture, aucun magasin.
//  Le monde par défaut est le RÉEL (ni démo locale, ni démo globale), donc la
//  frontière Q43 se mesure ici SANS jamais toucher à l'interrupteur global.
// ------------------------------------------------------------
describe("S93 ① · trois refus, trois motifs distincts et lisibles", () => {
  let backupPruefen;
  beforeEach(async () => {
    vi.resetModules();
    ({ backupPruefen } = await import("../lib/backup.js"));
  });

  it("la photo de la DÉMO est refusée, et le refus NOMME la démo", () => {
    const m = backupPruefen(PHOTO_DEMO, { leerVerbieten: true });
    expect(m, "un motif est rendu").toBeTruthy();
    expect(m).toMatch(/DEMO/);
    expect(m, "il dit où elle n'a pas le droit d'aller").toMatch(/echte Welt/);
  });

  it("la photo d'un AUTRE format est refusée, et le refus nomme la version", () => {
    const m = backupPruefen(PHOTO_ALTE_VERSION, { leerVerbieten: true });
    expect(m).toMatch(/Backup-Version 1/);
    expect(m).toMatch(/erwartet 2/);
  });

  it("la photo du VIDE est refusée, et le refus dit qu'elle est vide", () => {
    const m = backupPruefen(PHOTO_LEER, { leerVerbieten: true });
    expect(m).toMatch(/LEER/);
    // la mesure porte sur le CONTENU, jamais sur le nombre de clés : deux clés
    // présentes mais vides pèsent zéro
    expect(m).not.toMatch(/Schlüssel/);
  });

  it("les trois motifs sont bien TROIS phrases différentes", () => {
    const drei = [PHOTO_DEMO, PHOTO_ALTE_VERSION, PHOTO_LEER]
      .map((p) => backupPruefen(p, { leerVerbieten: true }));
    expect(new Set(drei).size, "trois motifs distincts").toBe(3);
    for (const m of drei) expect(String(m).length, "chacun est une phrase, pas un code").toBeGreaterThan(20);
  });
});

// ------------------------------------------------------------
//  ②③④⑤ — LA TRACE DU REFUS.
// ------------------------------------------------------------
describe("S93 ②③④⑤ · le refus laisse sa ligne, et rien d'autre", () => {
  let MEM, setDemo, sGet, sSet, EVENTLOG_KEY, backupAbgelehnt, backupPruefen;

  beforeEach(async () => {
    vi.resetModules();
    const st = await import("../lib/storage.js");
    MEM = st.MEM; setDemo = st.setDemo; sGet = st.sGet; sSet = st.sSet;
    ({ EVENTLOG_KEY } = await import("../lib/verlauf.js"));
    ({ backupAbgelehnt, backupPruefen } = await import("../lib/backup.js"));
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
  });

  it("② un refus = UNE ligne, code nommé, motif exact dans la colonne lisible", async () => {
    const motiv = "Diese Sicherung stammt aus der DEMO — sie darf nicht in die echte Welt zurück.";
    await backupAbgelehnt({ grund: motiv, datei: "josan-backup_2026-09-13_1002.json",
      wer: "le propriétaire", obj: PHOTO_DEMO });

    const log = await sGet(EVENTLOG_KEY, []);
    const zeilen = log.filter((e) => e && e.aktion === "backup_wiederherstellung_abgelehnt");
    expect(zeilen.length, "le refus n'est PAS muet").toBe(1);
    const z = zeilen[0];
    expect(z.domaene).toBe("system");
    expect(z.grund, "le motif exact, celui que l'écran a montré").toBe(motiv);
    expect(z.details.datei, "on sait QUEL fichier a été présenté").toBe("josan-backup_2026-09-13_1002.json");
    expect(z.details.welt, "et de quel monde il se réclamait").toBe("demo");
    expect(z.details.version).toBe(2);
    expect(z.details.erstelltAm).toBe(PHOTO_DEMO.erstelltAm);
  });

  it("③ la ligne nomme la PERSONNE — jamais le rôle « Administrator »", async () => {
    await backupAbgelehnt({ grund: "Backup ohne Daten (keys fehlt oder hat die falsche Form).",
      wer: "le propriétaire", obj: { app: "josan-cockpit", typ: "backup", version: 2, keys: "kaputt" } });
    const log = await sGet(EVENTLOG_KEY, []);
    const z = log.find((e) => e && e.aktion === "backup_wiederherstellung_abgelehnt");
    expect(z.akteur, "l'auteur est l'être humain qui a cliqué").toBe("le propriétaire");
    expect(z.akteur).not.toBe("Administrator");
    // un fichier dont `keys` n'est même pas un objet : la pesée le traverse
    // quand même (une chaîne est UNE feuille), elle ne jette pas
    expect(typeof z.details.gewicht, "le poids est toujours dit").toBe("number");
    expect(z.details.gewicht).toBe(1);
  });

  it("③ bis — un RÔLE présenté comme auteur n'usurpe pas la case « qui »", async () => {
    await backupAbgelehnt({ grund: "Keine Josan-Backup-Datei.", wer: "Administrator" });
    const log = await sGet(EVENTLOG_KEY, []);
    const z = log.find((e) => e && e.aktion === "backup_wiederherstellung_abgelehnt");
    expect(z.akteur, "personne ne s'est nommé : la case le dit franchement").toBe("System");
    expect(z.rolle, "le rôle rejoint SA colonne").toBe("Administrator");
  });

  it("④ les trois refus n'écrivent AUCUNE donnée de la maison (0 écriture)", async () => {
    // la maison telle qu'elle est avant que quiconque ouvre un fichier
    await sSet("state:msgs", [{ id: "m1", text: "echt" }]);
    await sSet("state:verwaltung", { maDokumente: [{ id: "d1" }], urlaubKonto: { "P-MA-01": { anspruch: 26 } } });
    await sSet("state:notifv2", []);
    const vorher = JSON.stringify(Object.fromEntries(
      Object.entries(MEM).filter(([k]) => !k.startsWith(EVENTLOG_KEY))));
    const schluesselVorher = Object.keys(MEM).filter((k) => !k.startsWith(EVENTLOG_KEY)).sort();

    for (const photo of [PHOTO_DEMO, PHOTO_ALTE_VERSION, PHOTO_LEER]) {
      const motiv = backupPruefen(photo, { leerVerbieten: true })
        // en démo locale la frontière Q43 ne joue pas : on prend alors le motif
        // que la porte rendrait dans le réel — ce banc mesure la TRACE, pas la garde
        || "Diese Sicherung stammt aus der DEMO — sie darf nicht in die echte Welt zurück.";
      await backupAbgelehnt({ grund: motiv, wer: "le propriétaire", obj: photo });
    }

    const nachher = JSON.stringify(Object.fromEntries(
      Object.entries(MEM).filter(([k]) => !k.startsWith(EVENTLOG_KEY))));
    expect(nachher, "pas un octet de la maison n'a bougé").toBe(vorher);
    expect(Object.keys(MEM).filter((k) => !k.startsWith(EVENTLOG_KEY)).sort(),
      "et aucune clé neuve n'est apparue — pas même une cloche").toEqual(schluesselVorher);
    expect((await sGet("state:notifv2", [])).length, "un fichier refusé ne sonne chez personne").toBe(0);

    const log = await sGet(EVENTLOG_KEY, []);
    expect(log.filter((e) => e && e.aktion === "backup_wiederherstellung_abgelehnt").length,
      "trois refus, trois lignes").toBe(3);
  });

  it("⑤ le même refus retenté deux fois laisse DEUX lignes", async () => {
    const motiv = "Diese Sicherung ist LEER (kein einziger Datensatz) — sie würde alle Bereiche leeren. Bitte die richtige Datei wählen.";
    await backupAbgelehnt({ grund: motiv, wer: "le propriétaire", obj: PHOTO_LEER });
    await backupAbgelehnt({ grund: motiv, wer: "le propriétaire", obj: PHOTO_LEER });
    const log = await sGet(EVENTLOG_KEY, []);
    expect(log.filter((e) => e && e.aktion === "backup_wiederherstellung_abgelehnt").length,
      "l'insistance se voit").toBe(2);
  });

  it("sans motif, rien n'est écrit : la trace ne fabrique pas d'événement", async () => {
    const r = await backupAbgelehnt({ grund: "   ", wer: "le propriétaire" });
    expect(r).toBe(null);
    expect((await sGet(EVENTLOG_KEY, [])).length).toBe(0);
  });
});

// ------------------------------------------------------------
//  ⑥ — L'ÉCRAN DIT LE QUOI.
// ------------------------------------------------------------
describe("S93 ⑥ · le code du refus a son libellé", () => {
  it("`backup_wiederherstellung_abgelehnt` n'est pas rendu comme un identifiant brut", async () => {
    const { AKTION_LABEL, aktionLabel } = await import("../modules/verlauf/aktionen.js");
    expect(AKTION_LABEL.backup_wiederherstellung_abgelehnt).toBe("Wiederherstellung abgelehnt");
    expect(aktionLabel("backup_wiederherstellung_abgelehnt")).not.toMatch(/_/);
  });
});
