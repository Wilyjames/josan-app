// ============================================================
//  01.10.2026 · F3 (update 14, clauses 218 a 220 ; Wortlaut 277 et 281)
//  LE BANC DE L'ECRITURE LIGNE PAR LIGNE.
//
//  CE QU'IL MESURE, et pourquoi c'est CE controle-la. La section F3 du
//  concept de professionnalisation nomme le defaut en une phrase : « une
//  ecriture au KV suivie d'un miroir en echec montrerait la valeur d'avant ».
//  Le banc ne mesure donc pas « les lignes existent » (le banc f3-blob du
//  28.09 le fait deja) mais L'ORDRE et LE VERDICT : la ligne part AVANT le
//  bloc, et quand elle tombe, le bloc NE PART PAS et la personne l'apprend.
//
//  DEUX ETAGES, comme la maison l'exige.
//   ① UNITE — le diff, pur, sans client. C'est lui qui empeche de refaire le
//      defaut du bloc en seize requetes.
//   ② CHAINE — `stammdatenSchreiben` entier, avec un faux serveur en memoire
//      et un faux magasin : on compte les gestes et on lit leur ORDRE.
//
//  AUCUNE DONNEE REELLE. Les fiches sont « … Muster » et « … Beispiel », le
//  chantier est « Musterstadt » : les Stammdaten sont le magasin le plus
//  expose de l'app, et un banc qui citerait une vraie personne serait un
//  manquement.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { falscherSupabase } from "../../data/repositories/__tests__/_falscher_supabase.js";
import {
  stabil, zeilenUnterschied, stammdatenUnterschied, lohnUnterschied,
  maZeileNennen, satzZeileNennen, zusatzZeileNennen, zeilenZuerstSchreiben,
} from "../stammdatenZeilen.js";
import { austrittZeileBauen } from "../../data/repositories/stammdatenTabellen.js";

vi.mock("../../supabase.js", () => ({
  get supabase() { return globalThis.__f3zSupabase; },
}));

// Le faux magasin : la chaîne n'attend de `storage.js` que ces six choses —
// cinq que `lohnsaetze.js` lit pendant les gestes mesurés, plus
// `zeilenTuerSetzen` que `verlauf.js` (importé par `lohnsaetze.js`) appelle
// au chargement — et le banc les tient toutes, sinon il mesurerait le vrai reseau.
vi.mock("../storage.js", () => ({
  get DEMO() { return false; },
  sGet: (...a) => globalThis.__f3zMagazin.sGet(...a),
  schreibAbsichtMerken: (k) => globalThis.__f3zMagazin.absichten.push(k),
  // Les DEUX chemins, distincts : `tables` est le miroir du 24.07, `zeilen`
  // est l'écriture ligne par ligne de F3. Le banc les tient séparés, comme
  // `storage.js` les tient séparés.
  dualSchreiben: () => globalThis.__f3zMagazin.spiegel,
  zeilenZuerst: () => globalThis.__f3zMagazin.zeilenWeg,
  // 31.10.2026 (r363.6, wie FEHLER 130) : lohnsaetze.js importiert verlauf.js, und verlauf.js
  // meldet beim Import die eventlog-Tür am KERN an (U1 c52, zeilenTuerSetzen auf Modulebene).
  // Ohne sie im Mock fällt jeder Import von lohnsaetze.js (7/20 rot). Stub = Tür nie angemeldet,
  // also der Weg von heute ; keine Erwartung geändert.
  zeilenTuerSetzen: () => {},
}));

beforeEach(() => {
  globalThis.__f3zSupabase = falscherSupabase();
  globalThis.__f3zMagazin = {
    zeilenWeg: false,
    spiegel: false,
    absichten: [],
    werte: {},
    sGet: async (k, d) => (Object.prototype.hasOwnProperty.call(globalThis.__f3zMagazin.werte, k)
      ? globalThis.__f3zMagazin.werte[k] : d),
  };
});
afterEach(() => { delete globalThis.__f3zSupabase; delete globalThis.__f3zMagazin; });

// ---------------------------------------------------------------------------
//  LE MONDE D'ESSAI — deux fiches, un depart au registre, un bareme.
// ---------------------------------------------------------------------------
const SD = () => ({
  mitarbeiter: [
    { id: "ma-01", name: "Anton Muster", tel: "+49 170 0000001", aktiv: true,
      start: "Musterstadt", funktionen: ["100 SI"] },
    { id: "ma-02", name: "Berta Beispiel", tel: "+49 170 0000002", aktiv: true },
  ],
  austritte: {},
});
const LS = () => ({
  loehne: { "ma-01": { std: 18.5 }, "ma-02": { std: 19 } },
  funktionsZusaetze: { "100 SI": 1.25 },
});

// ===========================================================================
//  ① UNITE — le diff, et les trois etats qu'il ne confond pas.
// ===========================================================================
describe("F3 ① le diff des lignes — pur, et `null` n'est pas `[]`", () => {
  it("`stabil` ne voit pas l'ordre des clefs, et distingue `undefined` de `null`", () => {
    expect(stabil({ a: 1, b: 2 })).toBe(stabil({ b: 2, a: 1 }));
    expect(stabil({ a: [1, { y: 2, x: 1 }] })).toBe(stabil({ a: [1, { x: 1, y: 2 }] }));
    expect(stabil({ a: undefined })).not.toBe(stabil({ a: null }));
    expect(stabil([1, 2])).not.toBe(stabil([2, 1]));
  });

  it("« pas encore lu » rend `null` — et ce n'est PAS « rien n'a changé »", () => {
    expect(zeilenUnterschied(null, [{ ref: "ma-01" }], (z) => z.ref)).toBeNull();
    const rien = zeilenUnterschied([], [], (z) => z.ref);
    expect(rien).not.toBeNull();
    expect(rien.geaendert).toEqual([]);
    expect(rien.entfernt).toEqual([]);
  });

  it("une page qui n'a rien lu écrit TOUTES les lignes, et le DIT", () => {
    const d = stammdatenUnterschied(null, SD());
    expect(d.alleZeilen).toBe(true);
    expect(d.geaendert.map((z) => z.ref)).toEqual(["ma-01", "ma-02"]);
    expect(d.entfernt).toEqual([]);
  });

  it("le même objet deux fois ne change AUCUNE ligne", () => {
    const d = stammdatenUnterschied(SD(), SD());
    expect(d.alleZeilen).toBe(false);
    expect(d.geaendert).toEqual([]);
  });

  it("un champ change sur UNE fiche : UNE seule ligne part", () => {
    const neu = SD();
    neu.mitarbeiter[1].tel = "+49 170 2222222";
    const d = stammdatenUnterschied(SD(), neu);
    expect(d.geaendert.map((z) => z.ref)).toEqual(["ma-02"]);
    expect(d.geaendert[0].tel).toBe("+49 170 2222222");
  });

  it("une fiche retirée est NOMMÉE comme retirée, jamais devinée", () => {
    const neu = SD();
    neu.mitarbeiter = [neu.mitarbeiter[0]];
    const d = stammdatenUnterschied(SD(), neu);
    expect(d.geaendert).toEqual([]);
    expect(d.entfernt).toEqual(["ma-02"]);
  });

  it("les deux tables de paie se diffèrent séparément", () => {
    const neu = LS();
    neu.loehne["ma-01"].std = 20;
    const d = lohnUnterschied(LS(), neu);
    expect(d.alleZeilen).toBe(false);
    expect(d.saetze.map((z) => z.ref)).toEqual(["ma-01"]);
    expect(d.zusaetze).toEqual([]);
    const z = lohnUnterschied(LS(), { ...LS(), funktionsZusaetze: { "100 SI": 2 } });
    expect(z.saetze).toEqual([]);
    expect(z.zusaetze.map((x) => x.funktion)).toEqual(["100 SI"]);
  });

  it("la désignation d'une ligne ne fabrique jamais un nom", () => {
    expect(maZeileNennen({ ref: "ma-01", name: "Anton Muster" }))
      .toEqual({ tabelle: "mitarbeiter", id: "ma-01", name: "Anton Muster" });
    expect(maZeileNennen({ ref: "ma-09" }).name).toBeNull();
    expect(maZeileNennen({ ref: "ma-09", name: "   " }).name).toBeNull();
    expect(maZeileNennen(null)).toBeNull();
    expect(satzZeileNennen({ ref: "ma-01", art: "grundlohn" }, () => "Anton Muster"))
      .toEqual({ tabelle: "lohn_stundensaetze", id: "ma-01", name: "Anton Muster" });
    expect(satzZeileNennen({ ref: "ma-01", art: "grundlohn" }, null).name).toBeNull();
    expect(zusatzZeileNennen({ funktion: "100 SI" }).tabelle).toBe("lohn_funktionszusaetze");
  });

  // La ligne d'un départ doit être celle que `uebernahme_stammdaten()` écrit,
  // sinon le second passage du déversement la CHANGERAIT — et une recette qui
  // change quelque chose au second passage n'est pas idempotente.
  it("la ligne d'un départ suit la convention du SQL, `datum` compris", () => {
    const row = austrittZeileBauen("ma-02", {
      name: "Berta Beispiel", datum: "2026-09-30", personalnr: "", steuerklasse: "1",
      vertrag: "vollzeit_168", satz: { std: 19 },
    });
    expect(row.source_key).toBe("ma-02");
    expect(row.aktiv).toBe(false);
    expect(row.planbar).toBe(false);
    expect(row.austritt).toBe("2026-09-30");
    expect(row.getragene_felder).toEqual(["name", "datum", "personalnr", "steuerklasse", "vertrag"]);
    expect(row.weitere).toEqual({ satz: { std: 19 } });
  });

  it("un départ sans jour nu n'invente pas de date, et un départ sans nom refuse", () => {
    const row = austrittZeileBauen("ma-02", { name: "Berta Beispiel", datum: "30.09.2026" });
    expect(row.austritt).toBeUndefined();
    expect(row.getragene_felder).toEqual(["name"]);
    expect(row.weitere).toEqual({ datum: "30.09.2026" });
    expect(() => austrittZeileBauen("ma-02", { datum: "2026-09-30" })).toThrow(/name fehlt/);
  });
});

// ===========================================================================
//  ② CHAINE — l'ordre et le verdict, `stammdatenSchreiben` en entier.
// ===========================================================================
describe("F3 ② la chaîne — la ligne part avant le bloc, et son échec se dit", () => {
  /** Le point d'écriture de l'appelant, qui NOTE l'ordre des gestes. */
  function magazinSchreiber(journal, { refus = null } = {}) {
    return async (key, val, opt) => {
      journal.push({ was: "kv", key, zeile: opt && opt.zeile });
      if (refus && refus(key)) return false;
      globalThis.__f3zMagazin.werte[key] = val;
      return true;
    };
  }
  /** Les upserts du faux serveur, dans l'ordre. */
  const gesteDerLinien = () => globalThis.__f3zSupabase.protokoll
    .filter((p) => p.tat === "upsert").map((p) => p.tabelle + "|" + (p.schluessel || p.refus));

  it("chemin fermé (le défaut) : rien ne change, le bloc part comme hier", async () => {
    const { stammdatenSchreiben, lohnsaetzeVergessen } = await import("../lohnsaetze.js");
    lohnsaetzeVergessen();
    const journal = [];
    const ok = await stammdatenSchreiben(SD(), { schreiben: magazinSchreiber(journal), drole: "verwaltung" });
    expect(ok).toBe(true);
    expect(journal.map((j) => j.key)).toEqual(["app:stammdaten"]);
    expect(gesteDerLinien()).toEqual([]);   // le miroir est coupé par défaut
  });

  // Les deux valeurs du MEME drapeau ne se mélangent pas : « tables » garde
  // le miroir du 24.07 avec ses trois gardes, « zeilen » est le monde de F3.
  // Sans ce contrôle, un jour quelqu'un donnerait à « tables » le sens de
  // « zeilen » et effacerait trois gardes d'un mot.
  it("« tables » reste le miroir d'hier : le bloc d'abord, la copie ensuite", async () => {
    const { stammdatenSchreiben, lohnsaetzeVergessen } = await import("../lohnsaetze.js");
    lohnsaetzeVergessen();
    globalThis.__f3zMagazin.spiegel = true;      // v2:write_to = "tables"
    const journal = [];
    const ok = await stammdatenSchreiben(SD(), {
      schreiben: magazinSchreiber(journal, { refus: (k) => k === "app:stammdaten" }),
      drole: "verwaltung",
    });
    expect(ok).toBe(false);
    // La garde du 28.09 : « on ne pose pas dans les tables ce que le magasin
    // a rejeté ». Elle est INTACTE sur ce chemin-là.
    expect(gesteDerLinien()).toEqual([]);
  });

  it("chemin ouvert : la LIGNE part d'abord, le bloc ensuite", async () => {
    const { stammdatenSchreiben, lohnsaetzeVergessen } = await import("../lohnsaetze.js");
    lohnsaetzeVergessen();
    globalThis.__f3zMagazin.zeilenWeg = true;
    const journal = [];
    const schreiber = magazinSchreiber(journal);
    // Première saisie d'une page qui n'a rien lu : les deux lignes partent.
    await stammdatenSchreiben(SD(), { schreiben: schreiber, drole: "verwaltung" });
    expect(gesteDerLinien()).toEqual(["mitarbeiter|ma-01", "mitarbeiter|ma-02"]);
    // Et la ligne a été écrite AVANT le bloc : le premier geste du journal du
    // magasin est le bloc, et à cet instant les deux upserts étaient déjà là.
    expect(journal.map((j) => j.key)).toEqual(["app:stammdaten"]);

    // Deuxième saisie : UN seul champ change, UNE seule ligne repart.
    const neu = SD();
    neu.mitarbeiter[1].tel = "+49 170 2222222";
    await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" });
    expect(gesteDerLinien()).toEqual(["mitarbeiter|ma-01", "mitarbeiter|ma-02", "mitarbeiter|ma-02"]);
    expect(globalThis.__f3zSupabase.welt.mitarbeiter.find((r) => r.source_key === "ma-02").tel)
      .toBe("+49 170 2222222");
  });

  it("la ligne tombe : le bloc NE PART PAS, et l'erreur NOMME la ligne", async () => {
    const { stammdatenSchreiben, lohnsaetzeVergessen } = await import("../lohnsaetze.js");
    lohnsaetzeVergessen();
    globalThis.__f3zMagazin.zeilenWeg = true;
    const journal = [];
    // Une page qui a déjà lu : seul `ma-02` change, et il part sans son nom —
    // la colonne `name` est `not null`, le faux serveur refuse comme le vrai.
    const alt = SD();
    await stammdatenSchreiben(alt, { schreiben: magazinSchreiber(journal), drole: "verwaltung" });
    journal.length = 0;
    const neu = SD();
    delete neu.mitarbeiter[1].name;
    neu.mitarbeiter[1].tel = "+49 170 2222222";
    let fehler = null;
    try {
      await stammdatenSchreiben(neu, { schreiben: magazinSchreiber(journal), drole: "verwaltung" });
    } catch (e) { fehler = e; }
    expect(fehler, "un miroir avalé aurait rendu `true` : c'est le défaut de F3").not.toBeNull();
    expect(fehler.zeilenSchreibfehler).toBe(true);
    expect(fehler.zeile).toEqual({ tabelle: "mitarbeiter", id: "ma-02", name: null });
    expect(fehler.message).toMatch(/mitarbeiter/);
    // ET LE BLOC N'A PAS BOUGÉ : c'est le point entier de l'ordre inversé.
    expect(journal).toEqual([]);
  });

  // Le refus ci-dessus vient du CLIENT (`maZeileBauen` refuse une ligne sans
  // nom). Celui-ci vient du SERVEUR — RLS, réseau, contrainte : c'est le cas
  // que le miroir d'hier avalait vraiment, et il doit se dire pareil.
  it("le SERVEUR refuse la ligne : le bloc ne part pas davantage", async () => {
    const { stammdatenSchreiben, lohnsaetzeVergessen } = await import("../lohnsaetze.js");
    lohnsaetzeVergessen();
    globalThis.__f3zMagazin.zeilenWeg = true;
    const journal = [];
    const echt = globalThis.__f3zSupabase.from.bind(globalThis.__f3zSupabase);
    globalThis.__f3zSupabase.from = (t) => (t === "mitarbeiter"
      ? { upsert: () => ({ then: (a) => Promise.resolve({ error: { message: "42501 new row violates row-level security policy" } }).then(a) }) }
      : echt(t));
    let fehler = null;
    try {
      await stammdatenSchreiben(SD(), { schreiben: magazinSchreiber(journal), drole: "verwaltung" });
    } catch (e) { fehler = e; }
    expect(fehler).not.toBeNull();
    expect(fehler.zeilenSchreibfehler).toBe(true);
    expect(fehler.zeile).toEqual({ tabelle: "mitarbeiter", id: "ma-01", name: "Anton Muster" });
    expect(fehler.message).toMatch(/42501/);
    expect(journal, "aucun bloc déposé : la saisie reste dans la file").toEqual([]);
  });

  // CE QUE CE CHEMIN NE RÉPARE PAS, et le banc le DIT au lieu de le taire :
  // quand les lignes tiennent et que le BLOC est refusé (collision sur
  // `app_state`), les deux mondes divergent le temps que la file rejoue le
  // geste. L'écran lit encore le bloc, donc il montre l'ancien ; les lignes,
  // elles, portent déjà le neuf. C'est le sens de la bascule (les lignes
  // devant), mais ce n'est pas rien, et c'est écrit dans `offen`.
  it("les lignes tiennent, le bloc est refusé : la divergence est MESURÉE, pas niée", async () => {
    const { stammdatenSchreiben, lohnsaetzeVergessen } = await import("../lohnsaetze.js");
    lohnsaetzeVergessen();
    globalThis.__f3zMagazin.zeilenWeg = true;
    const journal = [];
    const ok = await stammdatenSchreiben(SD(), {
      schreiben: magazinSchreiber(journal, { refus: (k) => k === "app:stammdaten" }),
      drole: "verwaltung",
    });
    expect(ok).toBe(false);
    expect(gesteDerLinien()).toEqual(["mitarbeiter|ma-01", "mitarbeiter|ma-02"]);
    expect(globalThis.__f3zMagazin.werte["app:stammdaten"]).toBeUndefined();
    // Et le refus porte la ligne, pour que l'écran puisse la nommer.
    expect(journal[0].zeile).toEqual({ tabelle: "mitarbeiter", id: "ma-01", name: "Anton Muster" });
  });

  it("la fiche qui part : sa ligne s'éteint, elle n'est pas supprimée", async () => {
    globalThis.__f3zMagazin.zeilenWeg = true;
    const alt = SD();
    const neu = SD();
    neu.mitarbeiter = [neu.mitarbeiter[0]];
    neu.austritte = { "ma-02": { name: "Berta Beispiel", datum: "2026-09-30", satz: null } };
    await zeilenZuerstSchreiben({ altSd: null, neuSd: alt });
    const bericht = await zeilenZuerstSchreiben({ altSd: alt, neuSd: neu });
    expect(bericht.ausgetreten).toEqual(["ma-02"]);
    expect(bericht.verschwunden).toEqual([]);
    const w = globalThis.__f3zSupabase.welt.mitarbeiter;
    expect(w.length, "la ligne reste : rien n'est supprimé en aveugle").toBe(2);
    const partie = w.find((r) => r.source_key === "ma-02");
    expect(partie.aktiv).toBe(false);
    expect(partie.austritt).toBe("2026-09-30");
  });

  it("une fiche disparue SANS registre n'est pas touchée : elle est rapportée", async () => {
    globalThis.__f3zMagazin.zeilenWeg = true;
    const alt = SD();
    const neu = SD();
    neu.mitarbeiter = [neu.mitarbeiter[0]];
    await zeilenZuerstSchreiben({ altSd: null, neuSd: alt });
    const bericht = await zeilenZuerstSchreiben({ altSd: alt, neuSd: neu });
    expect(bericht.ausgetreten).toEqual([]);
    expect(bericht.verschwunden).toEqual(["ma-02"]);
    const partie = globalThis.__f3zSupabase.welt.mitarbeiter.find((r) => r.source_key === "ma-02");
    expect(partie.aktiv, "sans décision, rien ne change").toBe(true);
  });

  it("la part paie ne part que pour un profil qui règle les taux", async () => {
    globalThis.__f3zMagazin.zeilenWeg = true;
    const sd = { ...SD(), ...LS() };
    await zeilenZuerstSchreiben({ altSd: null, neuSd: sd, altLs: null, neuLs: LS(), darfLohn: false });
    expect(globalThis.__f3zSupabase.welt.lohn_stundensaetze.length).toBe(0);
    await zeilenZuerstSchreiben({ altSd: null, neuSd: sd, altLs: null, neuLs: LS(), darfLohn: true });
    expect(globalThis.__f3zSupabase.welt.lohn_stundensaetze.length).toBe(2);
    expect(globalThis.__f3zSupabase.welt.lohn_funktionszusaetze.length).toBe(1);
  });

  // Le livrable de l'update 14 : deux appareils sur DEUX LIGNES differentes
  // ne se genent plus du tout. Le banc f3-zwei-schreibende du 28.09 le mesure
  // au niveau du repository ; ici c'est le GESTE DE L'APPLICATION qui est
  // mesure, bout en bout, par `stammdatenSchreiben`.
  it("deux appareils, deux lignes : les deux gestes passent et les deux tiennent", async () => {
    const { stammdatenSchreiben, lohnsaetzeVergessen } = await import("../lohnsaetze.js");
    globalThis.__f3zMagazin.zeilenWeg = true;
    lohnsaetzeVergessen();
    const journal = [];
    await stammdatenSchreiben(SD(), { schreiben: magazinSchreiber(journal), drole: "verwaltung" });

    // L'appareil A n'ecrit QUE sa ligne, l'appareil B QUE la sienne : chacun
    // part de la meme vue d'avant, comme deux onglets ouverts ensemble.
    const a = SD(); a.mitarbeiter[0].tel = "+49 170 1111111";
    const b = SD(); b.mitarbeiter[1].tel = "+49 170 2222222";
    const vus = await Promise.allSettled([
      zeilenZuerstSchreiben({ altSd: SD(), neuSd: a }),
      zeilenZuerstSchreiben({ altSd: SD(), neuSd: b }),
    ]);
    expect(vus.map((r) => r.status)).toEqual(["fulfilled", "fulfilled"]);
    const w = globalThis.__f3zSupabase.welt.mitarbeiter;
    expect(w.find((r) => r.source_key === "ma-01").tel).toBe("+49 170 1111111");
    expect(w.find((r) => r.source_key === "ma-02").tel).toBe("+49 170 2222222");
  });
});
