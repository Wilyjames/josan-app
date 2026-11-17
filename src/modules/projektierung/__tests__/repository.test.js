// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU MAGASIN
//
//  ① un dossier se range, se recharge tel quel et se liste sans être chargé ;
//  ② le PDF n'entre pas, et un dossier qui ne sort pas de `dossier.js` non plus ;
//  ③ pas d'écrasement silencieux : ce qui a changé depuis le chargement refuse ;
//  ④ le second clic et le rejeu ne réécrivent rien ;
//  ⑤ supprimer exige un motif et le stand chargé ;
//  ⑥ l'index se refait depuis les dossiers rangés ;
//  ⑦ les réglages de la maison : hors bornes refusé, version comparée ;
//  ⑧ chaque écriture laisse sa ligne au Verlauf ; le droit se juge à la porte ;
//  ⑨ en mode équipe (magasin simulé, versions comprises) : la course entre
//     deux navigateurs, l'index heurté, la lecture qui n'atteint pas le serveur.
//
//  Le magasin est la mémoire de banc (MEM, mode démo) ; pour ⑨, une doublure
//  de `window.storage` qui tient ses versions comme le vrai. Aucune base,
//  aucun réseau. Personnes et plan inventés.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, versionVergessen } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { siplaModell } from "../siplaModell.js";
import { DOSSIER_ANGABEN_FREI, ZUSTAND, alsExportiertMarkieren, dossierAnlegen, kopfAngaben, optionSetzen, planVon, pruefungAbschliessen, zurPruefungGeben } from "../dossier.js";
import { geltung } from "../wochenplan.js";
import { PARAMETER_WEITERE } from "../weitereProjektierungen.js";
import { regelwerk } from "../regelwerk.js";
import { schulfall } from "./siplaFixture.js";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import {
  DOSSIER_MAX_ZEICHEN, PROJEKTIERUNG_DOMAENE, PROJEKTIERUNG_DOSSIER_PRAEFIX, PROJEKTIERUNG_FEHLER, PROJEKTIERUNG_INDEX_KEY, PROJEKTIERUNG_REGELWERK_KEY,
  dossierIdGueltig, dossierIdNeu, dossierKey, projektierungBackend, projektierungRepository as repo,
} from "../repository.js";

const PLANER = { id: "u-1", name: "A. Planer" };
const PRUEFER = { id: "u-2", name: "B. Pruefer" };
const T = (n) => `2026-03-0${n}T10:00:00.000Z`;
// Le cas d'école roule à la vitesse locale : aucune alerte à acquitter.
const OHNE_LA = { tabellen: { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } } };
const ok = (r) => { expect(r.fehler).toBeUndefined(); return r; };
const neu = (id = "d-1", nummer) => dossierAnlegen({
  id, modell: siplaModell(schulfall(nummer ? { ...OHNE_LA, kopf: { nummer } } : OHNE_LA)),
  datei: { name: "plan.pdf", sha256: "abc" }, akteur: PLANER, zeit: T(1),
}).dossier;
const zurPruefung = (d, n = 2) => ok(zurPruefungGeben(d, { akteur: PLANER, zeit: T(n) })).dossier;
const geprueft = (d, n = 3) => ok(pruefungAbschliessen(d, { akteur: PRUEFER, zeit: T(n), ergebnis: "geprueft" })).dossier;
const zeilen = async (aktion) => (await verlaufListe(PROJEKTIERUNG_DOMAENE)).filter((e) => e.aktion === aktion);

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur(null);
});

describe("① un dossier se range, se recharge et se liste", () => {
  it("rangé puis rechargé : le même dossier, et son stand", async () => {
    const d = neu();
    const r = ok(await repo.speichern({ dossier: d, akteur: PLANER, zeit: T(1) }));
    expect(r.stand).toEqual({ revision: 1, version: 1, geaendert: T(1) });
    const g = ok(await repo.laden("d-1"));
    expect(g.dossier).toEqual(d);
    expect(g.stand).toEqual(r.stand);
    expect(g.frisch).toBe(true);
    // Le calcul se refait du dossier rechargé comme du dossier d'origine.
    expect(planVon(g.dossier)).toEqual(planVon(d));
    // Ce qui est rendu n'est pas ce qui est rangé : le modifier ne salit pas le magasin.
    g.dossier.nummer = "sali";
    expect(ok(await repo.laden("d-1")).dossier.nummer).toBe(d.nummer);
  });

  it("l'index porte ce qu'il faut pour lister, et rien du plan lu", async () => {
    const d = neu();
    const r = ok(await repo.speichern({ dossier: d, akteur: PLANER, zeit: T(1) }));
    expect(r.eintrag).toEqual({
      id: "d-1", nummer: d.nummer, zustand: "entwurf", version: 1, angelegt: T(1), geaendert: T(1),
      planer: PLANER, pruefer: null, revision: 1, gespeichert: T(1),
      // L'en-tête (`kopfAngaben`), la validité (`geltung`) et les deux dates du Kopf.
      ...kopfAngaben(d),
      geltung: { von: "2026-03-09", bis: "2026-03-20", vonZeit: "08:00", bisZeit: "17:00" },
      inKraft: { datum: "09.03.2026", uhrzeit: "08:00" }, ausserKraft: { datum: "20.03.2026", uhrzeit: "17:00" },
    });
    expect(r.eintrag).toMatchObject({ gueltigVon: { datum: "09.03.2026", uhrzeit: "08:00" }, gueltigBis: { datum: "20.03.2026", uhrzeit: "17:00" }, lesung: 1, vorgaengerId: null, versionenGeprueft: 0 });
    expect("beispiel" in r.eintrag).toBe(false);
    expect(MEM[PROJEKTIERUNG_INDEX_KEY]).toEqual([r.eintrag]);
    expect(JSON.stringify(MEM[PROJEKTIERUNG_INDEX_KEY])).not.toContain("gleise");
  });

  it("la liste se lit sans charger un seul dossier, la dernière modification d'abord", async () => {
    ok(await repo.speichern({ dossier: neu("d-1", "XX9-26-00001"), akteur: PLANER, zeit: T(1) }));
    const zwei = zurPruefung(neu("d-2", "XX9-26-00002"));
    ok(await repo.speichern({ dossier: zwei, akteur: PLANER, zeit: T(2) }));
    for (const k of Object.keys(MEM)) if (k.startsWith(PROJEKTIERUNG_DOSSIER_PRAEFIX)) delete MEM[k];
    const alle = await repo.auflisten();
    expect(alle.eintraege.map((e) => [e.id, e.nummer, e.zustand])).toEqual([["d-2", "XX9-26-00002", "zur_pruefung"], ["d-1", "XX9-26-00001", "entwurf"]]);
    expect((await repo.auflisten({ nummer: "XX9-26-00001" })).eintraege.map((e) => e.id)).toEqual(["d-1"]);
    expect((await repo.auflisten({ zustand: ZUSTAND.ZUR_PRUEFUNG })).eintraege.map((e) => e.id)).toEqual(["d-2"]);
    expect((await repo.auflisten({ nummer: "gibt-es-nicht" })).eintraege).toEqual([]);
  });

  it("le parcours entier : chaque étape se range sur le stand de la précédente, le Planprüfer entre dans l'index", async () => {
    let d = neu();
    let r = ok(await repo.speichern({ dossier: d, akteur: PLANER, zeit: T(1) }));
    d = zurPruefung(d);
    r = ok(await repo.speichern({ dossier: d, stand: r.stand, akteur: PLANER, zeit: T(2) }));
    d = geprueft(d);
    r = ok(await repo.speichern({ dossier: d, stand: r.stand, akteur: PRUEFER, zeit: T(3) }));
    expect(r.stand).toEqual({ revision: 3, version: 1, geaendert: T(3) });
    expect(r.eintrag).toMatchObject({ zustand: "geprueft", planer: PLANER, pruefer: PRUEFER });
    // Le calcul figé au contrôle est celui qui revient du magasin.
    const g = ok(await repo.laden("d-1"));
    expect(g.dossier.gepruefterPlan).toEqual(d.gepruefterPlan);
    d = ok(alsExportiertMarkieren(g.dossier, { akteur: PLANER, zeit: T(4) })).dossier;
    r = ok(await repo.speichern({ dossier: d, stand: g.stand, akteur: PLANER, zeit: T(4) }));
    expect(r.eintrag.zustand).toBe("exportiert");
  });

  it("rien de rangé, identifiant impossible : un code, jamais un dossier inventé", async () => {
    expect(await repo.laden("d-9")).toEqual({ fehler: "nicht_gefunden", frisch: true });
    for (const id of ["", "a b", "a%", "../x", null, 7, "x".repeat(81)]) expect((await repo.laden(id)).fehler).toBe("id_ungueltig");
    expect(await repo.auflisten()).toEqual({ eintraege: [], frisch: true });
    MEM[dossierKey("d-3")] = { revision: 1, dossier: { id: "anderer" } };
    expect(await repo.laden("d-3")).toEqual({ fehler: "dossier_unlesbar" });
  });

  it("un identifiant neuf entre dans un nom de clef ; le domaine se lit dans le KV", () => {
    const id = dossierIdNeu();
    expect(dossierIdGueltig(id)).toBe(true);
    expect(dossierKey(id)).toBe(PROJEKTIERUNG_DOSSIER_PRAEFIX + id);
    expect(dossierIdNeu()).not.toBe(id);
    expect(projektierungBackend()).toBe("kv");
  });
});

describe("⓪ les refus ont un catalogue, et il est complet", () => {
  const quelle = fs.readFileSync(fileURLToPath(new URL("../repository.js", import.meta.url)), "utf8");

  it("chaque code est écrit une fois, en minuscules, et chaque refus du fichier vient du catalogue", () => {
    const codes = Object.values(PROJEKTIERUNG_FEHLER);
    expect(new Set(codes).size).toBe(codes.length);
    for (const c of codes) expect(c).toMatch(/^[a-z][a-z0-9_]*$/);
    // Un nom mal tapé rendrait un refus sans code : chaque `F.NOM` du fichier existe.
    const benutzt = new Set([...quelle.matchAll(/\bF\.([A-Z_]+)\b/g)].map((m) => m[1]));
    expect([...benutzt].filter((n) => !(n in PROJEKTIERUNG_FEHLER))).toEqual([]);
    expect(Object.keys(PROJEKTIERUNG_FEHLER).filter((n) => !benutzt.has(n))).toEqual([]);
    // Et aucun refus n'est écrit en dehors du catalogue.
    expect([...quelle.matchAll(/fehler: (?!F\.)[^,}\s]+/g)].map((m) => m[0])).toEqual([]);
  });

  it("le même refus garde le nom que dossier.js lui donne", () => {
    expect(PROJEKTIERUNG_FEHLER).toMatchObject({ AKTEUR_FEHLT: "akteur_fehlt", GRUND_FEHLT: "grund_fehlt",
      PLANER_PRUEFT: "planer_darf_nicht_pruefen", WERT_AUSSERHALB: "wert_ausserhalb_regel" });
  });
});

describe("② ce qui ne se range pas", () => {
  const nichtGeschrieben = () => expect(Object.keys(MEM).filter((k) => /^(state:projektierung|projektierung:)/.test(k))).toEqual([]);

  it("le PDF n'entre pas : `datei` ne porte que le nom et l'empreinte", async () => {
    const d = { ...neu(), datei: { name: "plan.pdf", sha256: "abc", data: "JVBERi0x" } };
    expect(await repo.speichern({ dossier: d, akteur: PLANER, zeit: T(1) })).toEqual({ fehler: "datei_inhalt_nicht_erlaubt" });
    nichtGeschrieben();
    ok(await repo.speichern({ dossier: { ...neu(), datei: null }, akteur: PLANER, zeit: T(1) }));
  });

  it("sans auteur, sans dossier, avec un champ qui ne sort pas de dossier.js : refusé, rien d'écrit", async () => {
    const d = neu();
    expect(await repo.speichern({ dossier: d, akteur: null })).toEqual({ fehler: "akteur_fehlt" });
    expect(await repo.speichern({ dossier: d, akteur: { name: "sans id" } })).toEqual({ fehler: "akteur_fehlt" });
    expect(await repo.speichern({ dossier: null, akteur: PLANER })).toEqual({ fehler: "dossier_ungueltig", feld: "dossier" });
    expect(await repo.speichern({ dossier: { ...d, id: "a b" }, akteur: PLANER })).toEqual({ fehler: "id_ungueltig" });
    const faelle = [["nummer", ""], ["zustand", "fertig"], ["version", 0], ["version", "1"], ["modell", null], ["modell", {}],
      ["angelegt", null], ["geaendert", ""], ["planer", null], ["spur", null]];
    for (const [feld, wert] of faelle)
      expect(await repo.speichern({ dossier: { ...d, [feld]: wert }, akteur: PLANER }), `${feld}=${JSON.stringify(wert)}`).toEqual({ fehler: "dossier_ungueltig", feld });
    nichtGeschrieben();
  });

  it("un dossier « geprueft » sans Planprüfer, ou contrôlé par son Planer, ne se range pas", async () => {
    const g = geprueft(zurPruefung(neu()));
    expect(await repo.speichern({ dossier: { ...g, pruefer: null }, akteur: PLANER })).toEqual({ fehler: "dossier_ungueltig", feld: "pruefer" });
    expect(await repo.speichern({ dossier: { ...g, gepruefterPlan: null }, akteur: PLANER })).toEqual({ fehler: "dossier_ungueltig", feld: "pruefer" });
    expect(await repo.speichern({ dossier: { ...g, pruefer: { ...PLANER, name: "Anderer Name", zeit: T(3) } }, akteur: PLANER }))
      .toEqual({ fehler: "planer_darf_nicht_pruefen" });
    nichtGeschrieben();
  });

  it("un dossier anormalement lourd est refusé avec son poids", async () => {
    const d = neu();
    const schwer = { ...d, modell: { ...d.modell, texte: { ballast: "x".repeat(DOSSIER_MAX_ZEICHEN) } } };
    const r = await repo.speichern({ dossier: schwer, akteur: PLANER, zeit: T(1) });
    expect(r).toMatchObject({ fehler: "zu_gross", grenze: DOSSIER_MAX_ZEICHEN });
    expect(r.zeichen).toBeGreaterThan(DOSSIER_MAX_ZEICHEN);
    nichtGeschrieben();
    // Le cas d'école contrôlé reste très loin de la borne.
    const g = geprueft(zurPruefung(d));
    expect(JSON.stringify(g).length).toBeLessThan(DOSSIER_MAX_ZEICHEN / 10);
  });
});

describe("③ pas d'écrasement silencieux", () => {
  it("deux écrans chargent le même dossier : le second à ranger est refusé, le premier reste", async () => {
    ok(await repo.speichern({ dossier: neu(), akteur: PLANER, zeit: T(1) }));
    const a = ok(await repo.laden("d-1"));
    const b = ok(await repo.laden("d-1"));
    const vonA = ok(optionSetzen(a.dossier, { feld: "planKmAbsteigend", wert: true, akteur: PLANER, zeit: T(2) })).dossier;
    const rA = ok(await repo.speichern({ dossier: vonA, stand: a.stand, akteur: PLANER, zeit: T(2) }));
    const vonB = ok(optionSetzen(b.dossier, { feld: "abstandWarngeberM", wert: 25, akteur: PRUEFER, zeit: T(3) })).dossier;
    expect(await repo.speichern({ dossier: vonB, stand: b.stand, akteur: PRUEFER, zeit: T(3) }))
      .toEqual({ fehler: "konflikt", gespeichert: rA.stand });
    expect(ok(await repo.laden("d-1")).dossier).toEqual(vonA);
    expect(MEM[PROJEKTIERUNG_INDEX_KEY]).toEqual([rA.eintrag]);
    // Après relecture, le geste se refait sur l'état rangé et passe.
    const frisch = ok(await repo.laden("d-1"));
    const nochmal = ok(optionSetzen(frisch.dossier, { feld: "abstandWarngeberM", wert: 25, akteur: PRUEFER, zeit: T(3) })).dossier;
    expect(ok(await repo.speichern({ dossier: nochmal, stand: frisch.stand, akteur: PRUEFER, zeit: T(3) })).stand.revision).toBe(3);
  });

  it("le stand se juge sur version ET geaendert ; revision se compare quand elle est rendue", async () => {
    const r = ok(await repo.speichern({ dossier: neu(), akteur: PLANER, zeit: T(1) }));
    const d2 = ok(optionSetzen(neu(), { feld: "planKmAbsteigend", wert: true, akteur: PLANER, zeit: T(2) })).dossier;
    for (const stand of [{ version: 2, geaendert: T(1) }, { version: 1, geaendert: T(2) }, { revision: 7, version: 1, geaendert: T(1) }, {}, "1"])
      expect(await repo.speichern({ dossier: d2, stand, akteur: PLANER }), JSON.stringify(stand)).toEqual({ fehler: "konflikt", gespeichert: r.stand });
    // Sans revision, version et geaendert suffisent.
    ok(await repo.speichern({ dossier: d2, stand: { version: 1, geaendert: T(1) }, akteur: PLANER, zeit: T(2) }));
  });

  it("un dossier déjà rangé ne se « crée » pas une seconde fois ; un stand sans rien de rangé n'écrit rien", async () => {
    const r = ok(await repo.speichern({ dossier: neu(), akteur: PLANER, zeit: T(1) }));
    const anderer = ok(optionSetzen(neu(), { feld: "planKmAbsteigend", wert: true, akteur: PRUEFER, zeit: T(2) })).dossier;
    expect(await repo.speichern({ dossier: anderer, akteur: PRUEFER })).toEqual({ fehler: "konflikt", gespeichert: r.stand });
    expect(await repo.speichern({ dossier: neu("d-2"), stand: r.stand, akteur: PLANER })).toEqual({ fehler: "nicht_gefunden" });
    expect(MEM[dossierKey("d-2")]).toBeUndefined();
  });

  it("un dossier ne change ni de plan ni de version vers l'arrière", async () => {
    const r = ok(await repo.speichern({ dossier: neu(), akteur: PLANER, zeit: T(1) }));
    expect(await repo.speichern({ dossier: { ...neu(), nummer: "XX9-26-00777", geaendert: T(1) }, stand: r.stand, akteur: PLANER }))
      .toEqual({ fehler: "dossier_ungueltig", feld: "nummer" });
    const v2 = { ...neu(), version: 2, geaendert: T(2) };
    const r2 = ok(await repo.speichern({ dossier: v2, stand: r.stand, akteur: PLANER, zeit: T(2) }));
    expect(await repo.speichern({ dossier: { ...neu(), geaendert: T(3) }, stand: r2.stand, akteur: PLANER }))
      .toEqual({ fehler: "dossier_ungueltig", feld: "version" });
  });
});

describe("④ le second clic et le rejeu", () => {
  it("ranger deux fois le même contenu : une écriture, une ligne au Verlauf, « unveraendert »", async () => {
    const d = neu();
    const r1 = ok(await repo.speichern({ dossier: d, akteur: PLANER, zeit: T(1) }));
    const r2 = ok(await repo.speichern({ dossier: d, akteur: PLANER, zeit: T(2) }));
    expect(r2).toEqual({ ...r1, unveraendert: true });
    expect(ok(await repo.laden("d-1")).stand.revision).toBe(1);
    expect(await zeilen("projektierung_dossier_gespeichert")).toHaveLength(1);
  });

  it("le dossier est rangé mais l'index ne l'a pas su : le geste rejoué ne remet que l'index", async () => {
    const r1 = ok(await repo.speichern({ dossier: neu(), akteur: PLANER, zeit: T(1) }));
    const d2 = zurPruefung(neu());
    const r2 = ok(await repo.speichern({ dossier: d2, stand: r1.stand, akteur: PLANER, zeit: T(2) }));
    MEM[PROJEKTIERUNG_INDEX_KEY] = [r1.eintrag];              // l'écriture d'index d'alors est tombée
    const r3 = ok(await repo.speichern({ dossier: d2, stand: r1.stand, akteur: PLANER, zeit: T(5) }));
    expect(r3.unveraendert).toBeUndefined();
    expect(r3.stand).toEqual(r2.stand);                       // le dossier n'a pas été réécrit
    expect(MEM[PROJEKTIERUNG_INDEX_KEY]).toEqual([r2.eintrag]);
    const [zeile] = await zeilen("projektierung_dossier_gespeichert");
    expect(zeile.details).toMatchObject({ wiederholt: true, revision: 2 });
    expect(zeile.vorher).toBe("entwurf/v1");
    expect(zeile.nachher).toBe("zur_pruefung/v1");
  });
});

describe("⑤ supprimer", () => {
  it("motif et stand obligatoires ; le dossier quitte le magasin et la liste", async () => {
    const r = ok(await repo.speichern({ dossier: neu(), akteur: PLANER, zeit: T(1) }));
    ok(await repo.speichern({ dossier: neu("d-2"), akteur: PLANER, zeit: T(1) }));
    expect(await repo.loeschen({ id: "d-1", stand: r.stand, grund: "  ", akteur: PLANER })).toEqual({ fehler: "grund_fehlt" });
    expect(await repo.loeschen({ id: "d-1", stand: r.stand, grund: "doppelt angelegt" })).toEqual({ fehler: "akteur_fehlt" });
    expect(await repo.loeschen({ id: "a b", stand: r.stand, grund: "doppelt angelegt", akteur: PLANER })).toEqual({ fehler: "id_ungueltig" });
    expect(await repo.loeschen({ id: "d-1", grund: "doppelt angelegt", akteur: PLANER })).toEqual({ fehler: "konflikt", gespeichert: r.stand });
    expect(await repo.loeschen({ id: "d-1", stand: { ...r.stand, geaendert: T(9) }, grund: "doppelt angelegt", akteur: PLANER }))
      .toEqual({ fehler: "konflikt", gespeichert: r.stand });
    expect(ok(await repo.laden("d-1")).stand).toEqual(r.stand);

    const weg = ok(await repo.loeschen({ id: "d-1", stand: r.stand, grund: " doppelt angelegt ", akteur: PLANER, rolle: "einsatzleiter" }));
    expect(weg.geloescht).toEqual(r.eintrag);
    expect(await repo.laden("d-1")).toEqual({ fehler: "nicht_gefunden", frisch: true });
    expect((await repo.auflisten()).eintraege.map((e) => e.id)).toEqual(["d-2"]);
    const [zeile] = await zeilen("projektierung_dossier_geloescht");
    expect(zeile).toMatchObject({ ref: "d-1", grund: "doppelt angelegt", akteur: PLANER.name, vorher: "entwurf/v1", nachher: null });
    expect(zeile.details).toMatchObject({ nummer: r.eintrag.nummer, datei: { name: "plan.pdf", sha256: "abc" } });
  });

  it("le second clic ne supprime rien et n'écrit pas de seconde ligne", async () => {
    const r = ok(await repo.speichern({ dossier: neu(), akteur: PLANER, zeit: T(1) }));
    ok(await repo.loeschen({ id: "d-1", stand: r.stand, grund: "doppelt angelegt", akteur: PLANER }));
    expect(await repo.loeschen({ id: "d-1", stand: r.stand, grund: "doppelt angelegt", akteur: PLANER })).toEqual({ fehler: "nicht_gefunden" });
    expect(await zeilen("projektierung_dossier_geloescht")).toHaveLength(1);
  });

  it("le dossier est parti mais l'index le liste encore : le geste rejoué retire la ligne", async () => {
    const r = ok(await repo.speichern({ dossier: neu(), akteur: PLANER, zeit: T(1) }));
    MEM[dossierKey("d-1")] = null;
    expect(ok(await repo.loeschen({ id: "d-1", stand: r.stand, grund: "doppelt angelegt", akteur: PLANER })).geloescht).toEqual(r.eintrag);
    expect(MEM[PROJEKTIERUNG_INDEX_KEY]).toEqual([]);
  });

  it("l'identifiant d'un dossier supprimé peut resservir : rien de rangé, donc un dossier neuf", async () => {
    const r = ok(await repo.speichern({ dossier: neu(), akteur: PLANER, zeit: T(1) }));
    ok(await repo.loeschen({ id: "d-1", stand: r.stand, grund: "doppelt angelegt", akteur: PLANER }));
    expect(ok(await repo.speichern({ dossier: neu(), akteur: PLANER, zeit: T(4) })).stand.revision).toBe(1);
  });
});

describe("⑥ l'index se refait depuis les dossiers rangés", () => {
  it("index perdu : refait, sans les dossiers supprimés ni les valeurs illisibles", async () => {
    const r1 = ok(await repo.speichern({ dossier: neu("d-1"), akteur: PLANER, zeit: T(1) }));
    const r2 = ok(await repo.speichern({ dossier: zurPruefung(neu("d-2")), akteur: PLANER, zeit: T(2) }));
    const r3 = ok(await repo.speichern({ dossier: neu("d-3"), akteur: PLANER, zeit: T(1) }));
    ok(await repo.loeschen({ id: "d-3", stand: r3.stand, grund: "doppelt angelegt", akteur: PLANER }));
    MEM[dossierKey("d-4")] = { quatsch: true };
    delete MEM[PROJEKTIERUNG_INDEX_KEY];
    expect((await repo.auflisten()).eintraege).toEqual([]);

    const r = ok(await repo.indexNeuAufbauen({ akteur: PLANER }));
    expect(r.eintraege).toEqual([r2.eintrag, r1.eintrag]);
    expect((await repo.auflisten()).eintraege).toEqual([r2.eintrag, r1.eintrag]);
    const [zeile] = await zeilen("projektierung_index_neu_aufgebaut");
    expect(zeile.details).toEqual({ vorher: 0, nachher: 2, unlesbar: 1 });

    expect(await repo.indexNeuAufbauen({ akteur: PLANER })).toEqual({ eintraege: r.eintraege, unveraendert: true });
    expect(await zeilen("projektierung_index_neu_aufgebaut")).toHaveLength(1);
    expect(await repo.indexNeuAufbauen({})).toEqual({ fehler: "akteur_fehlt" });
  });
});

describe("⑦ les réglages de la maison", () => {
  it("rien de rangé : aucun réglage, version 0, les valeurs par défaut valent", async () => {
    const r = await repo.regelwerkLesen();
    expect(r).toEqual({ werte: {}, version: 0, geaendert: null, von: null, frisch: true });
    expect(regelwerk(r.werte).werte.sicherheitszuschlagS).toBe(25);
  });

  it("rangés puis relus : la couche de la maison entre dans regelwerk()", async () => {
    const r = ok(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 15, asVerfahren: "stufe", raeumzeitAglS: null }, version: 0, akteur: PLANER, zeit: T(1) }));
    expect(r).toEqual({ werte: { sicherheitszuschlagS: 15, asVerfahren: "stufe" }, version: 1, geaendert: T(1), von: PLANER });
    const g = await repo.regelwerkLesen();
    expect(g).toEqual({ ...r, frisch: true });
    const wirksam = regelwerk(g.werte, {}, { abstandWarngeberM: 25 });
    expect(wirksam.verstoesse).toEqual([]);
    expect(wirksam.werte).toMatchObject({ sicherheitszuschlagS: 15, asVerfahren: "stufe", abstandWarngeberM: 25 });
    expect(wirksam.herkunft).toMatchObject({ sicherheitszuschlagS: 1, abstandWarngeberM: 3, stufeKmh: 0 });
  });

  it("une valeur hors bornes, une clef inconnue, un objet qui n'en est pas un : refusés, rien d'écrit", async () => {
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 5 }, version: 0, akteur: PLANER }))
      .toEqual({ fehler: "wert_ausserhalb_regel", verstoesse: [{ code: "parameter_ausserhalb_regel", parameter: "sicherheitszuschlagS", wert: 5 }] });
    expect((await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { asVerfahren: "geraten" }, version: 0, akteur: PLANER })).fehler).toBe("wert_ausserhalb_regel");
    expect((await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: "15" }, version: 0, akteur: PLANER })).fehler).toBe("wert_ausserhalb_regel");
    // Une bonne valeur à côté d'une mauvaise ne passe pas à moitié.
    expect((await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { abstandWarngeberM: 25, raeumzeitMaxSipoS: 25 }, version: 0, akteur: PLANER })).fehler).toBe("wert_ausserhalb_regel");
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { zuschlagS: 15 }, version: 0, akteur: PLANER })).toEqual({ fehler: "parameter_unbekannt", parameter: "zuschlagS" });
    // L'aide KI en option : un seul réglage admis, { an: true|false } ; toute autre forme est refusée.
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { ki: { an: true, anbieter: "x" } }, version: 0, akteur: PLANER })).toEqual({ fehler: "werte_ungueltig", parameter: "ki" });
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { ki: "an" }, version: 0, akteur: PLANER })).toEqual({ fehler: "werte_ungueltig", parameter: "ki" });
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { constructor: 15 }, version: 0, akteur: PLANER })).toEqual({ fehler: "parameter_unbekannt", parameter: "constructor" });
    for (const werte of [null, [], "x"]) expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte, version: 0, akteur: PLANER })).toEqual({ fehler: "werte_ungueltig" });
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 15 }, version: 0 })).toEqual({ fehler: "akteur_fehlt" });
    expect(MEM[PROJEKTIERUNG_REGELWERK_KEY]).toBeUndefined();
  });

  it("la version chargée doit être celle qui est rangée ; le même contenu ne réécrit rien", async () => {
    const r1 = ok(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 15 }, version: 0, akteur: PLANER, zeit: T(1) }));
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 20 }, version: 0, akteur: PRUEFER }))
      .toEqual({ fehler: "konflikt", gespeichert: { version: 1, geaendert: T(1) } });
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 20 }, akteur: PRUEFER })).toMatchObject({ fehler: "konflikt" });
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 15 }, version: 0, akteur: PRUEFER, zeit: T(2) })).toEqual({ ...r1, unveraendert: true });
    const r2 = ok(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 20 }, version: 1, akteur: PRUEFER, zeit: T(2) }));
    expect(r2).toMatchObject({ version: 2, von: PRUEFER });
    const lignes = await zeilen("projektierung_regelwerk_gespeichert");
    expect(lignes).toHaveLength(2);
    expect(lignes.find((z) => z.details.version === 2)).toMatchObject({ vorher: "{\"sicherheitszuschlagS\":15}", nachher: "{\"sicherheitszuschlagS\":20}" });
  });

  it("le chemin de retour : motif obligatoire, la maison revient aux valeurs par défaut, la version monte", async () => {
    expect(await repo.regelwerkZuruecksetzen({ version: 0, grund: "Probe", akteur: PLANER })).toMatchObject({ werte: {}, version: 0, unveraendert: true });
    ok(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 15 }, version: 0, akteur: PLANER, zeit: T(1) }));
    expect(await repo.regelwerkZuruecksetzen({ version: 1, grund: " ", akteur: PLANER })).toEqual({ fehler: "grund_fehlt" });
    expect(await repo.regelwerkZuruecksetzen({ version: 0, grund: "Probe", akteur: PLANER })).toMatchObject({ fehler: "konflikt" });
    expect(ok(await repo.regelwerkZuruecksetzen({ version: 1, grund: "Probe beendet", akteur: PLANER, zeit: T(2) })))
      .toEqual({ werte: {}, version: 2, geaendert: T(2), von: PLANER });
    expect(regelwerk((await repo.regelwerkLesen()).werte).werte.sicherheitszuschlagS).toBe(25);
    expect((await zeilen("projektierung_regelwerk_zurueckgesetzt"))[0]).toMatchObject({ grund: "Probe beendet" });
  });

  it("une valeur rangée qui n'est pas un jeu de réglages se dit illisible, et ne s'écrase pas", async () => {
    MEM[PROJEKTIERUNG_REGELWERK_KEY] = { werte: [], version: 1 };
    expect(await repo.regelwerkLesen()).toEqual({ fehler: "regelwerk_unlesbar" });
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 15 }, version: 1, akteur: PLANER })).toEqual({ fehler: "regelwerk_unlesbar" });
  });
});

describe("⑧ la trace et le droit", () => {
  it("ranger laisse une ligne : auteur, objet, avant et après, les gestes du dossier", async () => {
    let d = neu();
    const r = ok(await repo.speichern({ dossier: d, akteur: PLANER, rolle: "einsatzleiter", zeit: T(1) }));
    d = zurPruefung(ok(optionSetzen(d, { feld: "planKmAbsteigend", wert: true, akteur: PLANER, zeit: T(2) })).dossier, 3);
    ok(await repo.speichern({ dossier: d, stand: r.stand, akteur: PLANER, rolle: "einsatzleiter", zeit: T(3) }));
    const lignes = await zeilen("projektierung_dossier_gespeichert");
    expect(lignes).toHaveLength(2);
    const erste = lignes.find((z) => z.details.revision === 1);
    expect(erste).toMatchObject({ domaene: "projektierung", ref: "d-1", akteur: PLANER.name, rolle: "einsatzleiter", vorher: null, nachher: "entwurf/v1" });
    expect(erste.details).toMatchObject({ neu: true, wiederholt: false, schritte: ["angelegt"] });
    const zweite = lignes.find((z) => z.details.revision === 2);
    expect(zweite).toMatchObject({ vorher: "entwurf/v1", nachher: "zur_pruefung/v1" });
    expect(zweite.details.schritte).toEqual(["option_gesetzt", "zur_pruefung"]);
  });

  it("un profil qui n'écrit pas le Wochenplan est refusé à la porte, en valeur ; il lit quand même", async () => {
    ok(await repo.speichern({ dossier: neu(), akteur: PLANER, zeit: T(1) }));
    setVerlaufAkteur({ name: "C. Lohn", rolle: "Lohnbuchhaltung", drole: "lohn" });
    const r = await repo.speichern({ dossier: neu("d-2"), akteur: { id: "u-3", name: "C. Lohn" }, zeit: T(2) });
    expect(r.fehler).toBe("keine_berechtigung");
    expect(typeof r.grund).toBe("string");
    expect((await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 15 }, version: 0, akteur: { id: "u-3", name: "C. Lohn" } })).fehler).toBe("keine_berechtigung");
    expect(MEM[dossierKey("d-2")]).toBeUndefined();
    expect(MEM[PROJEKTIERUNG_REGELWERK_KEY]).toBeUndefined();
    expect((await repo.auflisten()).eintraege.map((e) => e.id)).toEqual(["d-1"]);
    expect(ok(await repo.laden("d-1")).dossier.id).toBe("d-1");

    setVerlaufAkteur({ name: "A. Planer", rolle: "Einsatzleitung", drole: "einsatzleiter" });
    ok(await repo.speichern({ dossier: neu("d-2"), akteur: PLANER, zeit: T(2) }));
  });
});

// ─────────────────────────────────────────────────────────────────────
//  ⑨ LE MODE ÉQUIPE. Une doublure de `window.storage` : une ligne par
//  clef, une version qui monte à chaque écriture, le refus du serveur
//  quand la version attendue n'est plus la sienne (`kollision`).
// ─────────────────────────────────────────────────────────────────────
function serverDoublure() {
  const reihen = new Map();                    // clef → { value, version }
  const geschrieben = [];
  const vorSet = new Map();                    // clef → geste d'un AUTRE navigateur, joué une fois juste avant notre écriture
  const kollision = (key) => Object.assign(new Error("Kollision: " + key), { kollision: true });
  const fremd = (key, wert) => {
    const r = reihen.get(key);
    reihen.set(key, { value: JSON.stringify(wert), version: r ? r.version + 1 : 1 });
  };
  let offline = false;
  const storage = {
    kontoId: () => null,
    async get(key) {
      if (offline) throw Object.assign(new Error("Failed to fetch"), { name: "TypeError" });
      const r = reihen.get(key);
      return r ? { value: r.value, version: r.version, da: true } : null;
    },
    async set(key, value, erwartung) {
      if (offline) throw Object.assign(new Error("Failed to fetch"), { name: "TypeError" });
      const anderer = vorSet.get(key);
      if (anderer) { vorSet.delete(key); anderer(); }
      const r = reihen.get(key);
      if (erwartung && erwartung.da && erwartung.v != null && (!r || r.version !== erwartung.v)) throw kollision(key);
      if (erwartung && erwartung.da === false && r) throw kollision(key);
      const version = r ? r.version + 1 : 1;
      reihen.set(key, { value, version });
      geschrieben.push(key);
      return { version };
    },
    async getPraefix(praefix) {
      if (offline) throw Object.assign(new Error("Failed to fetch"), { name: "TypeError" });
      const liste = [...reihen].filter(([k]) => k.startsWith(praefix)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, r]) => ({ key, value: r.value }));
      return { zeilen: liste, abgeschnitten: false };
    },
  };
  return {
    storage, geschrieben, fremd,
    wert: (key) => (reihen.has(key) ? JSON.parse(reihen.get(key).value) : undefined),
    vorSchreiben: (key, geste) => vorSet.set(key, geste),
    trennen: () => { offline = true; },
  };
}

describe("⑨ mode équipe : la course, l'index heurté, la lecture qui n'arrive pas", () => {
  let echt, server, nr = 0;
  // Un identifiant par clause : les versions lues par cette page survivent d'un banc à l'autre.
  const frischeId = () => `team-${Date.now().toString(36)}-${++nr}`;

  beforeEach(() => {
    setDemo(false);
    for (const k of Object.keys(MEM)) delete MEM[k];
    for (const k of [PROJEKTIERUNG_INDEX_KEY, PROJEKTIERUNG_REGELWERK_KEY, "state:eventlog", "state:eventlog_stand"]) versionVergessen(k);
    echt = globalThis.window && globalThis.window.storage;
    server = serverDoublure();
    globalThis.window = globalThis.window || {};
    globalThis.window.storage = server.storage;
  });
  afterEach(() => {
    if (globalThis.window) globalThis.window.storage = echt;
    setDemo(true);
  });

  it("le dossier et l'index partent au serveur sous leurs deux clefs, et reviennent", async () => {
    const id = frischeId();
    const d = neu(id);
    const r = ok(await repo.speichern({ dossier: d, akteur: PLANER, zeit: T(1) }));
    expect(server.geschrieben.filter((k) => /^(state:projektierung|projektierung:)/.test(k))).toEqual([dossierKey(id), PROJEKTIERUNG_INDEX_KEY]);
    expect(server.wert(dossierKey(id))).toEqual({ format: 1, revision: 1, gespeichert: T(1), dossier: d });
    expect(server.wert(PROJEKTIERUNG_INDEX_KEY)).toEqual([r.eintrag]);
    expect(ok(await repo.laden(id))).toEqual({ dossier: d, stand: r.stand, frisch: true });
  });

  it("un autre navigateur a rangé entre notre chargement et notre geste : konflikt, sa version reste", async () => {
    const id = frischeId();
    const r = ok(await repo.speichern({ dossier: neu(id), akteur: PLANER, zeit: T(1) }));
    const g = ok(await repo.laden(id));
    const vomAnderen = ok(optionSetzen(g.dossier, { feld: "abstandWarngeberM", wert: 25, akteur: PRUEFER, zeit: T(2) })).dossier;
    const huelleDesAnderen = { format: 1, revision: 2, gespeichert: T(2), dossier: vomAnderen };
    server.fremd(dossierKey(id), huelleDesAnderen);
    const unserer = ok(optionSetzen(g.dossier, { feld: "planKmAbsteigend", wert: true, akteur: PLANER, zeit: T(3) })).dossier;
    expect(await repo.speichern({ dossier: unserer, stand: r.stand, akteur: PLANER, zeit: T(3) }))
      .toEqual({ fehler: "konflikt", gespeichert: { revision: 2, version: 1, geaendert: T(2) } });
    expect(server.wert(dossierKey(id))).toEqual(huelleDesAnderen);
  });

  it("la course au dernier instant : le serveur refuse notre écriture, la porte relit et rend konflikt", async () => {
    const id = frischeId();
    const r = ok(await repo.speichern({ dossier: neu(id), akteur: PLANER, zeit: T(1) }));
    const g = ok(await repo.laden(id));
    const vomAnderen = ok(optionSetzen(g.dossier, { feld: "abstandWarngeberM", wert: 25, akteur: PRUEFER, zeit: T(2) })).dossier;
    const huelleDesAnderen = { format: 1, revision: 2, gespeichert: T(2), dossier: vomAnderen };
    // L'autre passe APRÈS notre lecture dans la porte, juste avant notre écriture.
    server.vorSchreiben(dossierKey(id), () => server.fremd(dossierKey(id), huelleDesAnderen));
    const unserer = ok(optionSetzen(g.dossier, { feld: "planKmAbsteigend", wert: true, akteur: PLANER, zeit: T(3) })).dossier;
    expect(await repo.speichern({ dossier: unserer, stand: r.stand, akteur: PLANER, zeit: T(3) }))
      .toEqual({ fehler: "konflikt", gespeichert: { revision: 2, version: 1, geaendert: T(2) } });
    expect(server.wert(dossierKey(id))).toEqual(huelleDesAnderen);
    expect(server.wert(PROJEKTIERUNG_INDEX_KEY)).toEqual([r.eintrag]);
  });

  it("deux dossiers différents au même instant : l'index heurté se rejoue, aucune ligne ne se perd", async () => {
    const id = frischeId(), andereId = frischeId();
    const fremderEintrag = { id: andereId, nummer: "XX9-26-00002", zustand: "entwurf", version: 1, angelegt: T(1), geaendert: T(1),
      planer: PRUEFER, pruefer: null, revision: 1, gespeichert: T(1) };
    server.vorSchreiben(PROJEKTIERUNG_INDEX_KEY, () => server.fremd(PROJEKTIERUNG_INDEX_KEY, [fremderEintrag]));
    const r = ok(await repo.speichern({ dossier: neu(id), akteur: PLANER, zeit: T(2) }));
    expect(r.stand.revision).toBe(1);                         // le dossier n'a été écrit qu'une fois
    expect(server.geschrieben.filter((k) => k === dossierKey(id))).toHaveLength(1);
    expect(server.wert(PROJEKTIERUNG_INDEX_KEY)).toEqual([fremderEintrag, r.eintrag]);
    const lignes = (await zeilen("projektierung_dossier_gespeichert")).filter((z) => z.ref === id);
    expect(lignes).toHaveLength(1);
    expect(lignes[0].details.wiederholt).toBe(true);
  });

  it("la lecture n'atteint pas le serveur : rien ne s'écrit, et la porte le dit", async () => {
    const id = frischeId();
    const r = ok(await repo.speichern({ dossier: neu(id), akteur: PLANER, zeit: T(1) }));
    const avant = server.geschrieben.length;
    server.trennen();
    const d2 = ok(optionSetzen(neu(id), { feld: "planKmAbsteigend", wert: true, akteur: PLANER, zeit: T(2) })).dossier;
    expect(await repo.speichern({ dossier: d2, stand: r.stand, akteur: PLANER, zeit: T(2) })).toEqual({ fehler: "nicht_frisch_gelesen" });
    expect(await repo.loeschen({ id, stand: r.stand, grund: "doppelt angelegt", akteur: PLANER })).toEqual({ fehler: "nicht_frisch_gelesen" });
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { sicherheitszuschlagS: 15 }, version: 0, akteur: PLANER })).toEqual({ fehler: "nicht_frisch_gelesen" });
    expect(await repo.indexNeuAufbauen({ akteur: PLANER })).toEqual({ fehler: "nicht_frisch_gelesen" });
    expect(server.geschrieben.length).toBe(avant);
    // La lecture, elle, rend le dernier état connu de cette page — et dit qu'il n'est pas frais.
    expect((await repo.laden(id)).frisch).toBe(false);
  });

  it("l'index se refait par la lecture de famille du serveur", async () => {
    const id = frischeId();
    const r = ok(await repo.speichern({ dossier: neu(id), akteur: PLANER, zeit: T(1) }));
    server.fremd(PROJEKTIERUNG_INDEX_KEY, []);
    expect(ok(await repo.indexNeuAufbauen({ akteur: PLANER })).eintraege).toEqual([r.eintrag]);
    expect(server.wert(PROJEKTIERUNG_INDEX_KEY)).toEqual([r.eintrag]);
  });
});

describe("⑩ la ligne d'index porte l'en-tête et la validité (16.11.2026)", () => {
  const mitKopf = (id = "d-1") => {
    const d = neu(id);
    return { ...d, modell: { ...d.modell, beispiel: true, abschnitte1: [{ betriebsstelle: "Bf Musterstadt", strecke: "VzG-Strecke: 9999" }] },
      vorgaenger: { id: "d-0", nummer: d.nummer }, versionen: [{ version: 1, zeit: T(1) }] };
  };

  it("Betriebsstelle, Strecke, validité, cas d'école : sous les noms que la liste, le tableau de bord et la puce lisent", async () => {
    const d = mitKopf();
    const e = ok(await repo.speichern({ dossier: d, akteur: PLANER, zeit: T(1) })).eintrag;
    // components/DossierListe.jsx : betriebsstelle, strecke, betra, gueltigVon / gueltigBis ({ datum, uhrzeit }).
    expect(e).toMatchObject({ betriebsstelle: "Bf Musterstadt", strecke: "VzG-Strecke: 9999", betra: d.modell.kopf.betra || null,
      gueltigVon: { datum: "09.03.2026", uhrzeit: "08:00" }, gueltigBis: { datum: "20.03.2026", uhrzeit: "17:00" },
      vorgaengerId: "d-0", versionenGeprueft: 1, beispiel: true });
    // wochenplanBindung.js `tafel` et verbindung.js : `geltung` = geltung(kopf), { von, bis } en ISO ; `inKraft` / `ausserKraft` relisibles par geltung().
    expect(e.geltung).toEqual(geltung(d.modell.kopf));
    expect(geltung({ inKraft: e.inKraft, ausserKraft: e.ausserKraft })).toEqual(e.geltung);
    expect(e.geltung.von).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect((await repo.auflisten()).eintraege).toEqual([e]);
    expect(JSON.stringify(e)).not.toContain("gleise");
  });

  it("un Kopf sans dates : la ligne sort quand même, sans validité", async () => {
    const d = neu();
    const ohne = { ...d, modell: { ...d.modell, kopf: { ...d.modell.kopf, inKraft: null, ausserKraft: null } } };
    const e = ok(await repo.speichern({ dossier: ohne, akteur: PLANER, zeit: T(1) })).eintrag;
    expect(e).toMatchObject({ geltung: null, inKraft: null, ausserKraft: null, gueltigVon: null, gueltigBis: null });
  });

  it("indexNeuAufbauen rafraîchit une ligne d'avant, et speichern aussi au geste rejoué", async () => {
    const r = ok(await repo.speichern({ dossier: mitKopf(), akteur: PLANER, zeit: T(1) }));
    const { id, nummer, zustand, version, angelegt, geaendert, planer, pruefer, revision, gespeichert } = r.eintrag;
    const alteZeile = { id, nummer, zustand, version, angelegt, geaendert, planer, pruefer, revision, gespeichert };
    MEM[PROJEKTIERUNG_INDEX_KEY] = [alteZeile];
    const neuGebaut = ok(await repo.indexNeuAufbauen({ akteur: PLANER }));
    expect(neuGebaut.unveraendert).toBeUndefined();
    expect(neuGebaut.eintraege).toEqual([r.eintrag]);
    expect(MEM[PROJEKTIERUNG_INDEX_KEY]).toEqual([r.eintrag]);
    expect(await repo.indexNeuAufbauen({ akteur: PLANER })).toEqual({ eintraege: [r.eintrag], unveraendert: true });
    // Le même dossier rangé de nouveau sur une ligne d'avant : seul l'index se remet.
    MEM[PROJEKTIERUNG_INDEX_KEY] = [alteZeile];
    const wieder = ok(await repo.speichern({ dossier: mitKopf(), stand: r.stand, akteur: PLANER, zeit: T(2) }));
    expect(wieder.stand).toEqual(r.stand);
    expect(MEM[PROJEKTIERUNG_INDEX_KEY]).toEqual([r.eintrag]);
  });
});

describe("⑪ les réglages : motif obligatoire à l'écriture, et les paramètres des autres Projektierungen", () => {
  it("regelwerkSpeichern sans motif : refusé comme loeschen, rien d'écrit ; avec motif : la ligne du Verlauf le porte", async () => {
    for (const grund of [undefined, "", "   "])
      expect(await repo.regelwerkSpeichern({ werte: { sicherheitszuschlagS: 15 }, version: 0, grund, akteur: PLANER })).toEqual({ fehler: "grund_fehlt" });
    expect(await repo.loeschen({ id: "d-1", grund: " ", akteur: PLANER })).toEqual({ fehler: "grund_fehlt" });
    expect(MEM[PROJEKTIERUNG_REGELWERK_KEY]).toBeUndefined();
    expect(await zeilen("projektierung_regelwerk_gespeichert")).toHaveLength(0);
    ok(await repo.regelwerkSpeichern({ werte: { sicherheitszuschlagS: 15 }, version: 0, grund: "  Vorgabe der Hausleitung ", akteur: PLANER, zeit: T(1) }));
    expect((await zeilen("projektierung_regelwerk_gespeichert"))[0]).toMatchObject({ grund: "Vorgabe der Hausleitung" });
    ok(await repo.regelwerkZuruecksetzen({ version: 1, grund: "Probe beendet", akteur: PLANER, zeit: T(2) }));
    expect((await zeilen("projektierung_regelwerk_zurueckgesetzt"))[0]).toMatchObject({ grund: "Probe beendet" });
  });

  it("une clef de PARAMETER_WEITERE entre, avec le même contrôle de bornes", async () => {
    const k = "sicherheitsraumNebenGleisM";
    expect(PARAMETER_WEITERE[k]).toMatchObject({ wert: 0.5, min: 0.5 });
    expect(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { [k]: 0.3 }, version: 0, akteur: PLANER }))
      .toEqual({ fehler: "wert_ausserhalb_regel", verstoesse: [{ code: "parameter_ausserhalb_regel", parameter: k, wert: 0.3 }] });
    expect((await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { [k]: "0.7" }, version: 0, akteur: PLANER })).fehler).toBe("wert_ausserhalb_regel");
    // Une valeur de PARAMETER hors bornes à côté d'une valeur de PARAMETER_WEITERE juste : toujours refusé.
    expect((await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { [k]: 0.7, sicherheitszuschlagS: 5 }, version: 0, akteur: PLANER })).fehler).toBe("wert_ausserhalb_regel");
    expect(MEM[PROJEKTIERUNG_REGELWERK_KEY]).toBeUndefined();
    const r = ok(await repo.regelwerkSpeichern({ grund: "Hausregel", werte: { [k]: 0.7, sicherheitszuschlagS: 15, sicherheitsraumHoeheM: null }, version: 0, akteur: PLANER, zeit: T(1) }));
    expect(r.werte).toEqual({ [k]: 0.7, sicherheitszuschlagS: 15 });
    expect((await repo.regelwerkLesen()).werte).toEqual({ [k]: 0.7, sicherheitszuschlagS: 15 });
  });
});

describe("⑫ aller-retour : rien de ce que le dossier porte n'est filtré", () => {
  it("herkunft, beispiel, versionen, uebernahme, vorgaenger, zeichnungen et les 16 champs libres reviennent tels quels", async () => {
    expect(DOSSIER_ANGABEN_FREI).toHaveLength(16);
    const d = neu();
    const frei = Object.fromEntries(DOSSIER_ANGABEN_FREI.map((f, i) => [f, i % 2 ? [{ nr: i, text: `Angabe ${f}`, auto: true }] : { feld: f, liste: [i, null, "x"], tief: { an: false, zahl: 0.5 } }]));
    const voll = {
      ...d,
      modell: { ...d.modell, beispiel: true, herkunft: { art: "import", quelle: "austausch", format: 1 } },
      herkunft: { art: "import", datei: "beispiel.json", zeit: T(1), von: PLANER },
      versionen: [{ version: 1, zustand: "geprueft", zeit: T(1), pruefer: PRUEFER, plan: { hinweise: [] } }],
      uebernahme: { von: "d-0", uebernommen: [{ art: "angabe", feld: "betra" }], offen: [{ art: "zeichnung", blatt: 1, code: "uebernahme_zeichnung_blatt_geaendert" }], planende: [] },
      vorgaenger: { id: "d-0", nummer: d.nummer, version: 2 },
      zeichnungen: { "blatt-1": { referenzen: [{ x: 10, y: 20, km: "12,345" }, { x: 300, y: 20, km: "12,945" }], objekte: [{ id: "o-1", art: "posten", x: 5, y: 6, auto: true }, { id: "o-2", art: "text", text: "Sp", auto: false }] } },
      optionen: { ...d.optionen, ...frei },
    };
    const r = ok(await repo.speichern({ dossier: voll, akteur: PLANER, zeit: T(1) }));
    expect(r.dossier).toEqual(voll);
    const g = ok(await repo.laden("d-1"));
    expect(g.dossier).toEqual(voll);
    expect(MEM[dossierKey("d-1")].dossier).toEqual(voll);
    for (const f of DOSSIER_ANGABEN_FREI) expect(g.dossier.optionen[f]).toEqual(frei[f]);
    expect(g.dossier.zeichnungen["blatt-1"].objekte[0].auto).toBe(true);
    expect(g.dossier.modell).toMatchObject({ beispiel: true, herkunft: { art: "import" } });
    // Une seconde écriture (stand rendu) ne perd rien non plus, et le second clic ne réécrit rien.
    const zwei = { ...g.dossier, geaendert: T(2), optionen: { ...g.dossier.optionen, manuell: { notiz: "neu" } } };
    const r2 = ok(await repo.speichern({ dossier: zwei, stand: g.stand, akteur: PLANER, zeit: T(2) }));
    expect(ok(await repo.laden("d-1")).dossier).toEqual(zwei);
    expect(await repo.speichern({ dossier: zwei, stand: r2.stand, akteur: PLANER })).toMatchObject({ unveraendert: true });
    expect(r2.eintrag).toMatchObject({ beispiel: true, vorgaengerId: "d-0", versionenGeprueft: 1 });
  });
});
