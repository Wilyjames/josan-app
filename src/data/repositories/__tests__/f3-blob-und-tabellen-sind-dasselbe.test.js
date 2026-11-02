// ============================================================
//  28.09.2026 · F3 — LE BANC D'EGALITE : LE BLOB ET LES LIGNES DISENT LA
//  MEME CHOSE, CHAMP PAR CHAMP.
//
//  CE QU'IL MESURE, et pourquoi c'est CE contrôle-là. Le relevé U14 (§4)
//  nomme trois pièces pour basculer un domaine : le déversement, le câblage,
//  le drapeau. Celle qu'on pose ici est le câblage — et un câblage ne vaut
//  que s'il rend EXACTEMENT ce que l'application lisait hier. La mesure n'est
//  donc pas « les lignes existent » mais « `normSd` rend l'identique », parce
//  que `normSd` est la porte par laquelle TOUS les écrans reçoivent les
//  Stammdaten (`lib/lohn.js` l.636, appelée quatorze fois par App.jsx).
//
//  DEUX ETAGES, comme la maison l'exige.
//   ① UNITE — le partage et le recollage, fonctions pures, sans client.
//   ② CHAINE — un faux serveur en mémoire : on écrit un jeu complet ligne par
//      ligne, on relit par les tables, on compare à la relecture par le blob.
//
//  CE QUE LE BANC NE PROUVE PAS, et le dit : la table `mitarbeiter` n'a pas
//  de colonne pour `personalnr`, `vertrag`, `steuerklasse` ni `sprache`. Le
//  contrôle ③ de l'étage ① MESURE ce manque au lieu de le contourner — un
//  banc qui prétendrait que tout passe par la table serait un faux vert.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { falscherSupabase } from "./_falscher_supabase.js";
import { normSd } from "../../../lib/lohn.js";
import {
  stammdatenTeilen, stammdatenFuegen, lohnsaetzeTeilen, lohnsaetzeFuegen,
  maZeileBauen, MA_SPALTEN, SEIT_IMMER, ficheAusZeile, maQuelle,
  stammdatenSatzLesen, stammdatenSatzSchreiben,
  maFunktionenSchreiben, maFunktionenLesen,
  fuehrerscheinZeileSchreiben, fuehrerscheinLesen,
  ansprechpartnerZeileSchreiben, ansprechpartnerLesen,
} from "../stammdatenTabellen.js";

vi.mock("../../../supabase.js", () => ({
  get supabase() { return globalThis.__f3Supabase; },
}));

beforeEach(() => { globalThis.__f3Supabase = falscherSupabase(); });
afterEach(() => { delete globalThis.__f3Supabase; });

// ---------------------------------------------------------------------------
//  LE MONDE D'ESSAI — un jeu de Stammdaten COMPLET, pas une maquette.
//  Il porte, volontairement : un salarié à tout (fonctions, permis, taux,
//  supplément propre, taux fixe par fonction), un salarié MINIMAL (aucun des
//  champs facultatifs — c'est lui qui piège les colonnes `not null`), les
//  fonctions de la maison, les Doppelfunktionen, et `dokumentRegel`.
// ---------------------------------------------------------------------------
const BLOB = () => ({
  mitarbeiter: [
    {
      id: "f3-01", name: "F3 Adrian Kessler", personalnr: "P-F3-01",
      vertrag: "vollzeit_168", steuerklasse: "3", sprache: "de",
      tel: "+49 170 0000001", email: "adrian@example.invalid",
      start: "Hanauer Landstraße 200, 60314 Frankfurt am Main",
      funktionen: ["100 SI", "150 SA", "225 ARB W"],
      eintritt: "2024-03-01", aktiv: true,
    },
    // Le minimal : ni `funktionen`, ni `aktiv`, ni `tel`. Les trois colonnes
    // `not null` de la table lui rendraient `[]`, `true`, `[]` — et `normSd`
    // ne rendrait plus l'identique.
    { id: "f3-02", name: "F3 Lena Brandt" },
  ],
  kunden: ["InfraGo", "DB Bahnbau"],
  funktionen: [
    { code: "100", kuerzel: "SI", name: "Sicherungsposten" },
    { code: "150", kuerzel: "SA", name: "Sakra" },
  ],
  doppelfunktionen: [{ erste: "150 SA", zweite: "175 SA W" }],
  nachweisSaetze: { uez: 25 },
  baustellenAdr: { "F3-B01 Frankfurt": "Hanauer Landstraße 200, 60314 Frankfurt am Main" },
  dokumentRegel: "auch_fehlend",
  pausenregel: [{ h: 5, min: 30 }, { h: 9, min: 45 }],
  urlaubTage: 25,
});

const LOHNSAETZE = () => ({
  loehne: {
    "f3-01": { std: 44.4, "150 SA": 48.5, zusaetze: { 225: 0.8 } },
    "f3-02": { std: 34.8 },
  },
  funktionsZusaetze: { 100: 0, 150: 1.2, 225: 0.8 },
  zuschlaege: { regeln: [{ id: "z-nacht", name: "Nacht", proz: 25, typ: "nacht", aktiv: true }], feiertage: ["2026-12-25"] },
  vma: { modus: "hinweis", satz: 14, schwelle: 8, gueltigAb: "2026-01-01" },
});

const FUEHRERSCHEINE = () => ({
  "f3-01": { nummer: "FS-F3-01", klasse: "B", gueltigBis: "2029-12-31",
    geprueftAm: "2026-09-20", geprueftVon: "F3 Fuhrpark", privatAuto: false },
});

const ANSPRECHPARTNER = () => [
  { name: "Herr Vogel", tel: "+49 170 0000099", email: "vogel@example.invalid", funktion: "Bauleiter" },
];

// ===========================================================================
//  ① UNITE — les fonctions pures
// ===========================================================================
describe("F3 ① unité — partager puis recoller rend l'objet de départ", () => {
  it("app:stammdaten fait l'aller-retour à l'identique, dokumentRegel et Doppelfunktionen comprises", () => {
    const sd = BLOB();
    const { satz, rest } = stammdatenTeilen(sd);
    expect(stammdatenFuegen(rest, satz)).toEqual(sd);
  });

  it("state:lohnsaetze fait l'aller-retour à l'identique, zuschlaege et vma compris", () => {
    const ls = LOHNSAETZE();
    const { satz, rest } = lohnsaetzeTeilen(ls);
    expect(lohnsaetzeFuegen(rest, satz)).toEqual(ls);
  });

  // ③ LE MANQUE, COMBLÉ LE 29.09 (migration 20260929004000). Les quatre
  // champs que la paie lit ont leur colonne : ils voyagent par la ligne et ne
  // restent PLUS au blob. Et une valeur d'un autre type que la colonne (une
  // `steuerklasse` en nombre, un 30 février) ne part pas en colonne : elle
  // reste au blob telle quelle, sinon l'aller-retour rendrait « 3 » pour 3.
  it("personalnr, vertrag, steuerklasse et sprache voyagent par la ligne — la table a la colonne", () => {
    const { satz, rest } = stammdatenTeilen(BLOB());
    const zeile = satz.mitarbeiter.find((z) => z.ref === "f3-01");
    for (const feld of ["personalnr", "vertrag", "steuerklasse", "sprache"]) {
      expect(zeile[feld], feld + " doit voyager par la ligne").toBeDefined();
      expect(Object.keys(MA_SPALTEN)).toContain(feld);
    }
    const restMa = rest.mitarbeiter.find((m) => m.id === "f3-01");
    for (const feld of ["personalnr", "vertrag", "steuerklasse", "sprache"])
      expect(Object.prototype.hasOwnProperty.call(restMa, feld), feld + " ne reste pas au blob").toBe(false);
    expect(rest.tabellenFelder["f3-01"]).toContain("steuerklasse");
  });

  it("une valeur d'un autre type que sa colonne reste au blob, à l'identique, et l'aller-retour tient", () => {
    const sd = BLOB();
    sd.mitarbeiter[0].steuerklasse = 3;
    sd.mitarbeiter[0].geburtstag = "2026-02-30";
    const t = stammdatenTeilen(sd);
    const z = t.satz.mitarbeiter.find((x) => x.ref === "f3-01");
    expect(z.steuerklasse).toBeUndefined();
    expect(z.geburtstag).toBeUndefined();
    const r = t.rest.mitarbeiter.find((m) => m.id === "f3-01");
    expect(r.steuerklasse).toBe(3);
    expect(r.geburtstag).toBe("2026-02-30");
    expect(stammdatenFuegen(t.rest, t.satz)).toEqual(sd);
  });

  // ④ LA FICHE ENTIÈRE DEPUIS SA LIGNE — ce que lira l'application le jour où
  // la ligne est la source. La ligne du déversement dit ce que la fiche
  // portait (`getragene_felder`) : une colonne not null à défaut
  // (`funktionen` = []) ne devient pas un champ que la fiche n'avait pas.
  it("ficheAusZeile rend la fiche que le déversement a reçue, weitere compris, sans champ inventé", () => {
    const row = { id: "uuid-1", source_key: "f3-07", name: "F3 Nour Haddad", tel: null, email: null,
      start_adresse: "Kaiserstraße 1, 60311 Frankfurt", geo: null, funktionen: [], eintritt: null, austritt: null,
      aktiv: true, gesperrte_funktionen: [], personalnr: null, geburtstag: "1991-05-04", sprache: "de",
      vertrag: null, steuerklasse: null, notfall_name: null, notfall_tel: null, urlaub_tage: "30", pin: null,
      setup_ok: null, weitere: { steuerklasse: 3, spitzname: "Nou" },
      getragene_felder: ["name", "start", "geburtstag", "sprache", "urlaubTage"] };
    expect(ficheAusZeile(row)).toEqual({ id: "f3-07", name: "F3 Nour Haddad",
      start: "Kaiserstraße 1, 60311 Frankfurt", geburtstag: "1991-05-04", sprache: "de", urlaubTage: 30,
      steuerklasse: 3, spitzname: "Nou" });
    // Une ligne sans la liste (semence du 17.07) se lit par ses colonnes non nulles.
    const alt = { id: "uuid-2", source_key: "f3-08", name: "F3 Ali Demir", tel: "+49 170 0000008",
      funktionen: ["100 SI"], aktiv: true, gesperrte_funktionen: [] };
    expect(ficheAusZeile(alt)).toEqual({ id: "f3-08", name: "F3 Ali Demir", tel: "+49 170 0000008",
      funktionen: ["100 SI"], aktiv: true, gesperrteFunktionen: [] });
    expect(ficheAusZeile({ id: "uuid-3", name: "sans clé" })).toBeNull();
    // La clé de pont est l'id du bloc, nu — celle que `ma_von_source` attend.
    expect(maQuelle("f3-07")).toBe("f3-07");
  });

  it("un champ ABSENT le reste — la liste des champs portés voyage avec le reste", () => {
    const { rest } = stammdatenTeilen(BLOB());
    expect(rest.tabellenFelder["f3-01"]).toContain("funktionen");
    expect(rest.tabellenFelder["f3-02"]).toEqual(["name"]);
  });

  it("la ligne d'un salarié minimal OMET les trois colonnes not null au lieu d'y poser null", () => {
    const { satz } = stammdatenTeilen(BLOB());
    const row = maZeileBauen(satz.mitarbeiter.find((z) => z.ref === "f3-02"));
    for (const spalte of ["funktionen", "aktiv", "gesperrte_funktionen"])
      expect(Object.prototype.hasOwnProperty.call(row, spalte), spalte).toBe(false);
    expect(row.tel).toBeNull();   // nullable : absent se dit `null`
    expect(row.source_key).toBe("f3-02");
  });

  it("un salarié sans nom n'entre pas dans une colonne not null sans défaut : la ligne refuse et le dit", () => {
    expect(() => maZeileBauen({ ref: "f3-99" })).toThrow(/name fehlt/);
  });

  it("les trois espèces de taux du KV deviennent trois lignes nommées par l'enum", () => {
    const { satz } = lohnsaetzeTeilen(LOHNSAETZE());
    const arten = satz.loehne.filter((z) => z.ref === "f3-01").map((z) => z.art).sort();
    expect(arten).toEqual(["eigener_zusatz", "funktionssatz", "grundlohn"]);
  });

  it("normSd rend l'identique après un aller-retour des DEUX clés", () => {
    const sd = BLOB(), ls = LOHNSAETZE();
    const t1 = stammdatenTeilen(sd), t2 = lohnsaetzeTeilen(ls);
    const zurueck = { ...stammdatenFuegen(t1.rest, t1.satz), ...lohnsaetzeFuegen(t2.rest, t2.satz) };
    expect(normSd(zurueck)).toEqual(normSd({ ...sd, ...ls }));
  });
});

// ===========================================================================
//  ② CHAINE — écrire ligne par ligne, relire par les tables, comparer
// ===========================================================================
describe("F3 ② chaîne — le jeu complet écrit par lignes se relit à l'identique", () => {
  /** Pose TOUT : les fiches, la Zuordnung, les permis, les interlocuteurs,
   *  les taux et les suppléments. Rend la carte des uuid. */
  async function alesSchreiben() {
    const sd = BLOB(), ls = LOHNSAETZE();
    const { satz } = stammdatenTeilen(sd);
    const { satz: lohnSatz } = lohnsaetzeTeilen(ls);
    const bericht = await stammdatenSatzSchreiben(satz, lohnSatz);
    expect(bericht.fehler, "aucune ligne refusée").toEqual([]);
    const gelesen = await stammdatenSatzLesen();
    for (const [ref, funktionen] of Object.entries(satz.maFunktionen))
      await maFunktionenSchreiben(gelesen.uuids[ref], funktionen);
    for (const [ref, fs] of Object.entries(FUEHRERSCHEINE()))
      await fuehrerscheinZeileSchreiben(gelesen.uuids[ref], fs);
    for (const ap of ANSPRECHPARTNER())
      await ansprechpartnerZeileSchreiben("bau-uuid-f3-b01", ap);
    return { sd, ls, uuids: gelesen.uuids };
  }

  it("normSd des deux clés relues par les TABLES égale normSd des deux clés relues par le BLOB", async () => {
    const { sd, ls } = await alesSchreiben();
    const satz = await stammdatenSatzLesen();
    const ausTabellen = {
      ...stammdatenFuegen(stammdatenTeilen(sd).rest, satz),
      ...lohnsaetzeFuegen(lohnsaetzeTeilen(ls).rest, satz),
    };
    expect(normSd(ausTabellen)).toEqual(normSd({ ...sd, ...ls }));
  });

  it("champ par champ : la fiche complète revient entière", async () => {
    const { sd } = await alesSchreiben();
    const satz = await stammdatenSatzLesen();
    const zurueck = stammdatenFuegen(stammdatenTeilen(sd).rest, satz);
    expect(zurueck.mitarbeiter.find((m) => m.id === "f3-01"))
      .toEqual(sd.mitarbeiter.find((m) => m.id === "f3-01"));
  });

  it("le salarié minimal ne repart pas avec des champs qu'il n'a jamais eus", async () => {
    const { sd } = await alesSchreiben();
    const satz = await stammdatenSatzLesen();
    const zurueck = stammdatenFuegen(stammdatenTeilen(sd).rest, satz);
    const m = zurueck.mitarbeiter.find((x) => x.id === "f3-02");
    expect(m).toEqual({ id: "f3-02", name: "F3 Lena Brandt" });
    expect(Object.prototype.hasOwnProperty.call(m, "funktionen")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(m, "aktiv")).toBe(false);
  });

  it("les fonctions maison et les Doppelfunktionen traversent — elles ne passent pas par la table", async () => {
    const { sd } = await alesSchreiben();
    const satz = await stammdatenSatzLesen();
    const zurueck = stammdatenFuegen(stammdatenTeilen(sd).rest, satz);
    expect(zurueck.funktionen).toEqual(sd.funktionen);
    expect(zurueck.doppelfunktionen).toEqual(sd.doppelfunktionen);
    expect(zurueck.dokumentRegel).toBe("auch_fehlend");
  });

  it("la Zuordnung, le permis et l'interlocuteur se relisent tels qu'ils ont été posés", async () => {
    const { uuids } = await alesSchreiben();
    expect((await maFunktionenLesen(uuids["f3-01"])).sort())
      .toEqual(["100 SI", "150 SA", "225 ARB W"]);
    expect(await fuehrerscheinLesen(uuids["f3-01"])).toEqual(FUEHRERSCHEINE()["f3-01"]);
    expect(await ansprechpartnerLesen("bau-uuid-f3-b01")).toEqual(ANSPRECHPARTNER());
  });

  it("la Zuordnung retirée disparaît, et elle seule", async () => {
    const { uuids } = await alesSchreiben();
    await maFunktionenSchreiben(uuids["f3-01"], ["100 SI", "150 SA"]);
    expect((await maFunktionenLesen(uuids["f3-01"])).sort()).toEqual(["100 SI", "150 SA"]);
  });

  it("réécrire deux fois ne double aucune ligne — la clé de pont est celle du déversement SQL", async () => {
    await alesSchreiben();
    await alesSchreiben();
    const w = globalThis.__f3Supabase.welt;
    expect(w.mitarbeiter.length).toBe(2);
    expect(w.lohn_stundensaetze.length).toBe(4);   // 44,40 + 48,50 + 0,80 + 34,80
    expect(w.lohn_funktionszusaetze.length).toBe(3);
    expect(w.ansprechpartner.length).toBe(1);
    expect(w.lohn_stundensaetze.every((r) => r.gueltig_ab === SEIT_IMMER)).toBe(true);
  });

  // La date d'effet : le blob n'en a pas, la table en a une. Un barème daté
  // demain ne doit pas s'appliquer aujourd'hui.
  it("une date d'effet future ne remplace pas le taux du jour", async () => {
    await alesSchreiben();
    globalThis.__f3Supabase.welt.lohn_stundensaetze.push({
      id: "uuid-futur", source_key: "state:lohnsaetze|loehne|f3-01|grundlohn|2099-01-01",
      mitarbeiter_ref: "f3-01", art: "grundlohn", funktion: null, satz: 99, gueltig_ab: "2099-01-01",
    });
    const satz = await stammdatenSatzLesen({ heute: "2026-09-28" });
    const grund = satz.loehne.find((z) => z.ref === "f3-01" && z.art === "grundlohn");
    expect(grund.satz).toBe(44.4);
  });

  // La leçon du n°447 : un faux plus généreux que le vrai rend le banc aveugle.
  it("le faux est aussi avare que le vrai : ni catch ni finally sur le constructeur", () => {
    const bau = globalThis.__f3Supabase.from("mitarbeiter").select("id");
    expect(typeof bau.then).toBe("function");
    expect(bau.catch).toBeUndefined();
    expect(bau.finally).toBeUndefined();
  });

  it("et il refuse une colonne not null — sans ce refus le banc ne mesurerait rien", async () => {
    const { error } = await globalThis.__f3Supabase.from("mitarbeiter")
      .upsert({ source_key: "f3-98", name: null }, { onConflict: "source_key" });
    expect(String(error && error.message)).toMatch(/23502/);
  });
});
