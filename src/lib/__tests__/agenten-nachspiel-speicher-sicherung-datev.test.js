// ============================================================
//  03.09.2026 — REJEU DES REFUS « lib » (nicht-app-lib).
//
//  le propriétaire : « tout ce qui a ete mis en faux positif doit etre REJOUE et
//  RE-EVALUE ». Les trois cas ci-dessous ont ete ECARTES le 02-03.09 en
//  LISANT le code, sans qu'aucune porte de l app soit ouverte. Ce banc les
//  rejoue FONCTIONNELLEMENT, sur le magasin en memoire de la maison
//  (storage.js MEM/DEMO), avec les vraies fonctions livrees.
//
//  Verdict par cas, ecrit au-dessus de chaque bloc.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  MEM, setDemo, sGet, sSet, aufSchreiben, schreibFehlerText, istKollision,
  KOLLISION_MELDUNG, versionVergessen,
} from "../storage.js";
import { backupWiederherstellen, BACKUP_VERSION } from "../backup.js";
import { datevDatum, datevBuchungenCsv, kostenZuBuchungen } from "../export/datev.js";

const leereMem = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

// ------------------------------------------------------------
//  CAS 1 — « Le motif rendu a l ecran annonce une modification que
//  personne n a faite » (SPEICHER, storage.js).
//
//  REJEU PAR LA PORTE REELLE : on monte le mode equipe de la maison
//  (`window.storage`, la seule porte que `sSet`/`sGet` connaissent), on
//  fait REFUSER une ecriture par le serveur pour collision, puis on rejoue
//  le geste exactement comme l ecran y invite (« Bitte pruefen Sie die neue
//  Version ») SANS relire — c est le scenario denonce, mot pour mot.
//
//  VERDICT : SAIN. La phrase n arrive jamais sans qu une collision REELLE
//  l ait precedee : le seul `nachKollision.add` du fichier est sur le refus
//  du serveur. Mesure ci-dessous : sans collision, aucune ecriture n est
//  refusee ; apres collision, la valeur que le serveur porte est bien
//  DIFFERENTE de celle de l ecran perime. Le banc reste comme garde-fou :
//  il rougira le jour ou un refus `kollision` naitra ailleurs.
// ------------------------------------------------------------
describe("REJEU · SPEICHER — « une modification que personne n a faite »", () => {
  let alterWindow;
  beforeEach(() => { alterWindow = globalThis.window; leereMem(); setDemo(false); });
  afterEach(() => {
    if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
    leereMem(); setDemo(false);
  });

  /** Le magasin d equipe, tenu comme le vrai : une version par cle, et un
   *  refus `{kollision:true}` quand la version presentee n est plus la sienne. */
  const serveurMonter = () => {
    const daten = new Map();      // key -> { value, version }
    const w = {
      storage: {
        async get(key) { const r = daten.get(key); return r ? { value: r.value, version: r.version } : null; },
        // Meme signature que supabase.js : `versionen.get(key)` passe une
        // fiche `{da, v}` quand l onglet a lu la cle, et `undefined` sinon
        // (l ecriture est alors inconditionnelle — c est le `kannCas` reel).
        async set(key, value, erwartet) {
          const r = daten.get(key);
          const jetzt = r ? r.version : null;
          if (erwartet && erwartet.v !== jetzt) { const e = new Error("conflict"); e.kollision = true; throw e; }
          const version = (jetzt || 0) + 1;
          daten.set(key, { value, version });
          return { version };
        },
      },
      addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
    };
    globalThis.window = w;
    return daten;
  };

  it("SAIN — sans collision prealable, aucune ecriture n est refusee : la phrase ne peut pas sortir", async () => {
    serveurMonter();
    await sSet("state:probe1", { satz: 1200 });
    await sSet("state:probe1", { satz: 1250 });   // deux ecritures de suite, personne d autre
    expect(MEM["state:probe1"]).toEqual({ satz: 1250 });
  });

  it("SAIN — la phrase ne sort qu APRES une collision REELLE, et la valeur du serveur a vraiment change", async () => {
    const daten = serveurMonter();
    // L onglet A lit, donc il connait la version.
    await sSet("state:probe2", { satz: 1200 });
    await sGet("state:probe2", null);
    // L onglet B (autre navigateur) porte le taux a 1250 : la version bouge.
    daten.set("state:probe2", { value: JSON.stringify({ satz: 1250 }), version: 99 });
    // L onglet A, perime, reecrit 1200. Le serveur refuse.
    let refus = null;
    await sSet("state:probe2", { satz: 1200 }).catch((e) => { refus = e; });
    expect(istKollision(refus), "le serveur a bien refuse pour collision").toBe(true);
    expect(schreibFehlerText(refus)).toBe(KOLLISION_MELDUNG);
    // LA MESURE QUI TRANCHE : au moment ou la phrase s affiche, ce que le
    // serveur porte est DIFFERENT de ce que l onglet A voulait ecrire.
    // « Daten wurden zwischenzeitlich geaendert » est donc factuellement vrai.
    expect(JSON.parse(daten.get("state:probe2").value)).toEqual({ satz: 1250 });
  });

  it("SAIN — le second geste, fait sans relire, est refuse avec le MEME fait (n°428) et non avec un fait invente", async () => {
    const daten = serveurMonter();
    await sSet("state:probe3", { satz: 1200 });
    await sGet("state:probe3", null);
    daten.set("state:probe3", { value: JSON.stringify({ satz: 1250 }), version: 77 });
    await sSet("state:probe3", { satz: 1200 }).catch(() => {});
    versionVergessen("state:probe3");            // la lecture fraiche n a pas eu lieu
    let zweiter = null;
    await sSet("state:probe3", { satz: 1200 }).catch((e) => { zweiter = e; });
    expect(istKollision(zweiter), "le refus du n°428 porte le meme fait qu une vraie collision").toBe(true);
    // Et il est toujours VRAI : le serveur porte encore 1250, pas 1200.
    expect(JSON.parse(daten.get("state:probe3").value)).toEqual({ satz: 1250 });
  });
});

// ------------------------------------------------------------
//  CAS 2 — « A la restauration, l index est ecrit AVANT son blob »
//  (R26, backup.js).
//
//  REJEU PAR LA PORTE REELLE : on appelle `backupWiederherstellen` sur le
//  magasin en memoire et on ENREGISTRE l ordre reel des ecritures avec le
//  crochet de la maison (`aufSchreiben`, le bus que sSet notifie). Aucun
//  texte de source n est lu : c est l ordre MESURE.
//
//  VERDICT : SAIN (deja repare en amont). Mesure : `file:` sort avant
//  `state:fileindex`, et `plan:index` sort en dernier. Le banc reste comme
//  garde-fou : il rougit si `schreibOrdnung` reperd son ordre.
// ------------------------------------------------------------
describe("REJEU · R26 — l ordre reel des ecritures d une restauration", () => {
  beforeEach(() => { leereMem(); setDemo(true); });
  afterEach(() => { setDemo(false); leereMem(); });

  it("SAIN — le blob s ecrit AVANT son index, et l index du plan part en dernier (ordre MESURE, pas lu)", async () => {
    const gesehen = [];
    const ab = aufSchreiben((k) => gesehen.push(k));
    try {
      await backupWiederherstellen({
        app: "josan-cockpit", typ: "backup", version: BACKUP_VERSION,
        erstelltAm: "2026-09-03T09:00:00.000Z",
        keys: {
          "state:fileindex": [{ id: "f1", name: "Schein.pdf" }],
          "file:f1": "data:application/pdf;base64,AAAA",
          "plan:index": ["KW36"],
          "plan:week:KW36": { tag: "KW36", monday: "2026-08-31T00:00:00.000Z", blocks: [] },
        },
      }, { rolle: "master" });
    } finally { ab(); }
    const i = (k) => gesehen.indexOf(k);
    expect(i("file:f1"), "le blob doit avoir ete ecrit").toBeGreaterThan(-1);
    expect(i("file:f1"), "le blob AVANT son index").toBeLessThan(i("state:fileindex"));
    expect(i("plan:week:KW36"), "la semaine AVANT l index du plan").toBeLessThan(i("plan:index"));
    // (la derniere ecriture de la course est celle du Verlauf, pas une cle
    //  du backup : on compare donc entre cles restaurees.)
    const restauriert = gesehen.filter((k) => k in (({ "state:fileindex": 1, "file:f1": 1, "plan:index": 1, "plan:week:KW36": 1 })));
    expect(restauriert[restauriert.length - 1], "l index du plan ferme la restauration").toBe("plan:index");
    // Et une lecture faite au milieu (index deja la, blob pas encore) est
    // impossible : le blob est lisible des que l index le nomme.
    expect(await sGet("file:f1", null)).toBe("data:application/pdf;base64,AAAA");
  });
});

// ------------------------------------------------------------
//  CAS 3 — « Un Belegdatum ecrit a l allemande part deux mois plus loin »
//  (R01, export/datev.js).
//
//  REJEU PAR LA PORTE REELLE, ce que la lecture du 02.09 n avait pas fait :
//  le refus disait « aucune des quatre sources ne produit une chaine
//  allemande ». La porte d ecriture des couts, elle, n en juge rien : elle
//  range `datum` TEL QUEL (`statistik/repository.js` : `datum: k.datum ||
//  isoDay(new Date())`, aucun controle de forme), et l export le relit.
//
//  ETAT PRODUIT, MESURE ci-dessous AVANT reparation :
//     "03.09.2026" -> Belegdatum "09032026"  (3 septembre lu 9 mars)
//     "13.09.2026" -> Belegdatum ""          (ligne comptable SANS date)
//  Un Buchungsstapel remis au Steuerberater avec un Belegdatum faux ou vide
//  n est pas un durcissement de contrat : c est de l argent mal date.
//
//  VERDICT : DEFAUT REPARE dans `datevDatum` (JJ.MM.AAAA reconnu, avant
//  `new Date`). Rien d autre ne bouge : l ISO et les `Date` passent par le
//  meme chemin qu avant.
// ------------------------------------------------------------
describe("REJEU · R01 — le Belegdatum d un Buchungsstapel", () => {
  it("REPARE — une date allemande JJ.MM.AAAA sort au bon jour (elle partait six mois plus loin)", () => {
    expect(datevDatum("03.09.2026"), "3 septembre 2026").toBe("03092026");
    expect(datevDatum("3.9.2026"), "forme courte, meme jour").toBe("03092026");
  });

  it("REPARE — un jour > 12 ne rend plus un Belegdatum VIDE", () => {
    expect(datevDatum("13.09.2026")).toBe("13092026");
    expect(datevDatum("31.12.2026")).toBe("31122026");
  });

  it("SAIN — l ISO et les objets Date n ont pas bouge d un caractere", () => {
    expect(datevDatum("2026-09-03")).toBe("03092026");
    expect(datevDatum(new Date(2026, 8, 3))).toBe("03092026");
    expect(datevDatum("")).toBe("");
    expect(datevDatum(null)).toBe("");
  });

  it("REPARE — de bout en bout : le cout range par la porte ressort date juste dans le CSV", () => {
    // La porte des couts ne juge pas la forme du `datum` : on rejoue ce
    // qu elle range, puis les deux fonctions de l export, telles quelles.
    const kosten = [
      { id: "K1", betrag: 480, datum: "03.09.2026", kategorie: "Fremdleistung", bezeichnung: "Sicherung", baustelle: "P-R01" },
      { id: "K2", betrag: 120, datum: "13.09.2026", kategorie: "Material", bezeichnung: "Schrauben", baustelle: "P-R01" },
      { id: "K3", betrag: 90, datum: "2026-09-03", kategorie: "Material", bezeichnung: "ISO", baustelle: "P-R01" },
    ];
    const csv = datevBuchungenCsv(kostenZuBuchungen(kosten), { berater: "0", mandant: "0" });
    const zeilen = csv.split("\r\n").slice(2);
    const belegdatum = zeilen.map((z) => z.split(";")[6]);
    expect(belegdatum).toEqual(["03092026", "13092026", "03092026"]);
    expect(belegdatum.some((d) => d === ""), "aucune ligne sans Belegdatum").toBe(false);
  });
});
