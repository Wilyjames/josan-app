// ============================================================
//  V10 · PHASE D — LES QUATRE ORGANES DU MONDE ET DE L'AVENIR,
//  SOUS BANC (concept 8, 9, 10).
//
//  Le Confronteur : l'age avoue, la tournee demande, la derive
//  s'inscrit — et le module n'a AUCUNE fonction de correction.
//  Le Vigile : les murs dates avec leur geste, le journal qui ne
//  repete pas et qui dit quand c'est regle — et il ne touche a rien.
//  Le Juge : le docket nait des annexes, le verdict s'ecrit au
//  registre, la regle ratee devient une QUESTION — jamais un
//  amendement (prouve sur la source : aucun chemin d'ecriture).
//  L'Executeur : liste blanche vide = tout refuse ; l'interdit refuse
//  MEME liste ; sans regle, sans retour, sans clarte — refuse.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const bac = mkdtempSync(join(tmpdir(), "josan-v10-phased-"));
process.env.JOSAN_V10_REGISTER_DIR = bac;

const { beweisalterMaterial, tournee, derivemelden, tourneeOhneOffene } =
  await import("../../scripts/v10/confronteur/confronteur.mjs");
const { mauern, morgenlage } = await import("../../scripts/v10/vigile/vigile.mjs");
const { prognosen, docket, urteile } = await import("../../scripts/v10/richter/richter.mjs");
const { darfAusfuehren, VERBOTENE_KATEGORIEN, weissliste } = await import("../../scripts/v10/executeur/executeur.mjs");
const { REGISTER } = await import("../../scripts/v10/greffier/register.mjs");

beforeEach(() => {
  for (const { datei } of Object.values(REGISTER))
    try { rmSync(join(bac, datei), { force: true }); } catch { }
});

const JETZT = new Date("2026-08-27T12:00:00Z");
const vorTagen = (n) => new Date(+JETZT - n * 86400000).toISOString();

describe("v10 · D1 — le Confronteur : l'age avoue, la tournee demande", () => {
  it("① l'age d'une position est celui de sa DERNIERE vue ; rentree, elle disparait", () => {
    const bew = [
      { artikelId: "kegel", baustelle: "T12", typ: "ausgabe", menge: 10, ts: vorTagen(40) },
      { artikelId: "kegel", baustelle: "T12", typ: "rueckgabe", menge: 3, ts: vorTagen(35) },
      { artikelId: "funk", baustelle: "T10", typ: "ausgabe", menge: 1, ts: vorTagen(5) },
      { artikelId: "bohrer", baustelle: "T10", typ: "ausgabe", menge: 2, ts: vorTagen(50) },
      { artikelId: "bohrer", baustelle: "T10", typ: "rueckgabe", menge: 2, ts: vorTagen(2) },
    ];
    const a = beweisalterMaterial(bew, JETZT);
    const kegel = a.find((x) => x.artikelId === "kegel");
    expect(kegel.menge).toBe(7);
    expect(kegel.beweisalterTage).toBe(35);
    expect(a.find((x) => x.artikelId === "funk").beweisalterTage).toBe(5);
    expect(a.find((x) => x.artikelId === "bohrer"), "tout est rentre : rien a confronter").toBeUndefined();
  });

  it("② la tournee ne demande que le vieux, adresse au bon role — le frais se tait", () => {
    const f = tournee({
      material: [
        { schluessel: "material|a|x", artikelId: "a", baustelle: "x", menge: 1, beweisalterTage: 31 },
        { schluessel: "material|b|x", artikelId: "b", baustelle: "x", menge: 1, beweisalterTage: 5 },
        { schluessel: "material|c|x", artikelId: "c", baustelle: "x", menge: 1, beweisalterTage: null },
      ],
      fahrzeuge: [{ schluessel: "fahrzeug|f1", kennzeichen: "LU-J 1", beweisalterTage: 91 }],
    });
    expect(f.map((x) => x.schluessel)).toEqual(["material|a|x", "material|c|x", "fahrzeug|f1"]);
    expect(f[0].an).toBe("dispo:material");
    expect(f[2].an).toBe("dispo:fuhrpark");
  });

  it("③ la confrontation echouee s'inscrit UNE fois — la quatrieme famille, sans doublon ni verdict", () => {
    const d = derivemelden({ schluessel: "kegel|T12", buch: 10, welt: 7, einheit: " Stk", revier: "R7" });
    expect(d.id).toBe("D-0001");
    expect(d.differenz).toBe(-3);
    expect(derivemelden({ schluessel: "kegel|T12", buch: 10, welt: 7 }), "§39 : pas de doublon").toBeNull();
    const filtre = tourneeOhneOffene([{ schluessel: "kegel|T12", an: "dispo:material", was: "x" }]);
    expect(filtre, "une derive ouverte ne se redemande pas").toHaveLength(0);
  });

  it("④ le Confronteur ne corrige RIEN : aucune fonction d'ecriture du livre n'existe", () => {
    const src = readFileSync(join(RACINE, "scripts", "v10", "confronteur", "confronteur.mjs"), "utf8");
    expect(src).not.toMatch(/sSet|repository\.(aendern|anlegen|loeschen)|korrigiere/);
  });
});

describe("v10 · D2 — le Vigile : les murs dates, le journal sans bruit", () => {
  const schnapp = {
    "state:app": { stammdaten: { mitarbeiter: [{ id: "ma1", name: "P-Vigile Mann" }], urlaubKonto: {} } },
    "state:verwaltung": {
      dokumentTypen: [{ id: "t1", name: "Prüfungsschein", pflicht: true }],
      maDokumente: [{ id: "d1", mitarbeiterId: "ma1", typId: "t1", ausgestelltAm: "2026-01-01",
        ablaufAm: vorTagen(-20).slice(0, 10), status: "gueltig" }],
    },
    "state:fuhrpark": { fahrzeuge: [{ id: "f1", kennzeichen: "LU-J 1", tuevBis: vorTagen(-10).slice(0, 10) }] },
  };

  it("⑤ chaque mur porte sa date, son homme et son GESTE — tries du plus proche", () => {
    const m = mauern(schnapp, { jetzt: JETZT });
    expect(m.length).toBeGreaterThanOrEqual(2);
    expect(m[0].tage).toBeLessThanOrEqual(m[m.length - 1].tage);
    const dok = m.find((x) => x.schluessel.startsWith("dok|"));
    expect(dok.wer).toBe("P-Vigile Mann");
    expect(dok.geste).toBeTruthy();
    expect(m.find((x) => x.schluessel === "tuev|f1")).toBeTruthy();
  });

  it("⑥ le journal : nouveau dit, deja-dit tu, regle CLOS en le disant", () => {
    const m = mauern(schnapp, { jetzt: JETZT });
    const a = morgenlage(m);
    expect(a.neu.length).toBe(m.length);
    const b = morgenlage(m);
    expect(b.neu, "une alerte deja donnee ne se repete pas").toHaveLength(0);
    expect(b.weiter.length).toBe(m.length);
    const c = morgenlage([]);
    expect(c.geloest.length, "une alerte reglee disparait EN LE DISANT").toBe(m.length);
  });

  it("⑦ prevenir n'est pas decider : le Vigile n'ecrit jamais dans l'app", () => {
    const src = readFileSync(join(RACINE, "scripts", "v10", "vigile", "vigile.mjs"), "utf8");
    // Sur les IMPORTS, pas sur les mots : la doctrine du commentaire a le
    // droit de dire « ne replanifie rien » sans declencher le garde.
    expect(src).not.toMatch(/from "[^"]*(storage|repository)/);
    expect(src).not.toMatch(/sSet\(/);
  });
});

describe("v10 · D3 — le Juge : le proces, jamais l'amendement", () => {
  it("⑧ le docket nait des annexes du Wortlaut — aucune n'existe encore, et c'est dit", () => {
    expect(prognosen()).toHaveLength(0);
    expect(docket()).toHaveLength(0);
  });

  it("⑨ un verdict s'ecrit au registre ; « verfehlt » devient une QUESTION, jamais une correction", () => {
    const u = urteile({ entscheidung: 172, bis: "2026-08-27", prognose: "moins de bruit",
      fakten: "mesure au banc n357", verdikt: "verfehlt", messgeraet: "banc" });
    expect(u.id).toBe("U-0001");
    expect(u.frage).toBe(true);
    expect(() => urteile({ entscheidung: 99999, bis: "2026-08-27", prognose: "x", fakten: "y", verdikt: "gehalten" }))
      .toThrow(/regle fantome/);
    expect(() => urteile({ entscheidung: 172, bis: "2026-08-28", prognose: "x", fakten: "y", verdikt: "presque" }))
      .toThrow(/Verdict inconnu/);
  });

  it("⑩ aucun chemin d'ecriture vers le Wortlaut n'existe chez le Juge — prouve sur la source", () => {
    const src = readFileSync(join(RACINE, "scripts", "v10", "richter", "richter.mjs"), "utf8");
    expect(src).not.toMatch(/writeFileSync|appendFileSync/);
  });
});

describe("v10 · D4 — l'Executeur borne : le refus est sa preuve de vie", () => {
  it("⑪ la liste blanche nait VIDE — et vide, elle refuse tout", () => {
    expect(weissliste()).toEqual([]);
    const r = darfAusfuehren({ art: "dokument_mahnen", kategorie: "mahnung", regel: "Wortlaut 33", umkehr: "notification retiree" });
    expect(r.erlaubt).toBe(false);
    expect(r.grund).toContain("liste blanche");
  });

  it("⑫ l'interdit refuse MEME liste — la doctrine prime sur la liste", () => {
    const liste = [{ art: "geld_ueberweisen", kategorie: "geld" }];
    const r = darfAusfuehren({ art: "geld_ueberweisen", kategorie: "geld", regel: "x", umkehr: "y" }, liste);
    expect(r.erlaubt).toBe(false);
    expect(r.grund).toContain("interdite");
    for (const kat of VERBOTENE_KATEGORIEN)
      expect(darfAusfuehren({ art: "a", kategorie: kat, regel: "x", umkehr: "y" },
        [{ art: "a", kategorie: "mahnung" }]).erlaubt).toBe(false);
  });

  it("⑬ sans regle, sans retour, ou ambigu — refuse ; l'ambigu REMONTE a un humain", () => {
    const liste = [{ art: "dokument_mahnen", kategorie: "mahnung" }];
    expect(darfAusfuehren({ art: "dokument_mahnen", umkehr: "y" }, liste).grund).toContain("regle");
    expect(darfAusfuehren({ art: "dokument_mahnen", regel: "Wortlaut 33" }, liste).grund).toContain("retour");
    const amb = darfAusfuehren({ art: "dokument_mahnen", regel: "Wortlaut 33", umkehr: "y", unklar: true }, liste);
    expect(amb.erlaubt).toBe(false);
    expect(amb.an_menschen).toBe(true);
  });

  it("⑭ le chemin heureux existe pour le jour ou le propriétaire listera — regle et retour exiges", () => {
    const liste = [{ art: "dokument_mahnen", kategorie: "mahnung" }];
    const r = darfAusfuehren({ art: "dokument_mahnen", regel: "Wortlaut 33", umkehr: "notification retiree" }, liste);
    expect(r.erlaubt).toBe(true);
    expect(r.grund).toContain("Wortlaut 33");
  });
});
