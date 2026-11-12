// ============================================================
//  03.09.2026 · R14 FAHRGEMEINSCHAFT — BATTERIE V10,
//  AXES A1 / A4 / A10 / A12 / A14 / A15.
//
//  A1  « LES DROITS DU LIEU » : qui constitue un equipage, qui accepte une
//      proposition, qui change un conducteur ; le Mitarbeiter voit SON
//      equipage — et rien de plus.
//  A4  « LES DECLENCHEURS » : la proposition NAIT DU PLAN (qui va au meme
//      endroit le meme jour) ; le changement de plan re-declenche ; la
//      cascade se joue A LA PORTE, pas a l'ouverture d'un ecran (famille iii).
//  A10 « ORPHELINS ET CASCADES » : le vehicule retire et son equipage ; le
//      conducteur disparu ; la Schicht annulee et le trajet — l'etalon n186
//      (un Ausfall PAYE ne propose plus de covoiturage).
//  A12 « LE TEMPS » : le changement en cours de semaine ; le permis juge A LA
//      DATE DU TRAJET.
//  A14 « LE POIDS » : soixante-neuf hommes, tous les chantiers d'une semaine.
//  A15 « SES CLAUSES DU WORTLAUT » : 113 (la version intelligente et l'impact
//      Unterkunft) et 170 (le conducteur au permis), lues VERBATIM A LA SOURCE
//      (loi anti-simplification 1bis) puis JOUEES par les portes du module.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository } from "../repository.js";
import {
  fgAnalyse, fgAktualitaet, fahrtenOhneSchicht, fahrtStornoWirkung, maFgStatusAm,
  fahrbereitAm, amTagDatum, fuehrerscheinPruefen, fgStornoWirkung,
} from "../logic.js";
import { darfSchreiben, schreibRollen, ansichtenVon, SCHREIB_BEREICHE } from "../../../lib/roles.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const doku = (p) => readFileSync(join(RACINE, "docs", p), "utf8");

const TAG = "2026-09-07";        // lundi
const FREITAG = "2026-09-11";
const ZIEL = "Worms Hbf";
const ZIEL_ADR = "Bahnhofstr. 1, 67547 Worms";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// Une distance en ligne droite, deterministe : deux PLZ identiques = 0 km.
const PLZ = (a) => { const m = String(a || "").match(/\b(\d{5})\b/); return m ? +m[1] : null; };
const dist = (a, b) => {
  const x = PLZ(a), y = PLZ(b);
  if (x == null || y == null) return null;
  return Math.round(Math.abs(x - y) / 100) / 10;   // ~0,1 km par centaine de PLZ
};

const SCHEIN = (bis, extra = {}) => ({ nummer: "B", klasse: "B", gueltigBis: bis, ...extra });

// ------------------------------------------------------------
//  A1 — LES DROITS DU LIEU
// ------------------------------------------------------------
describe("R14 · A1 — qui a le droit d'ecrire ici, et qui voit quoi", () => {
  it("LA LISTE DES ECRIVAINS du lieu est nommee, et elle est courte", () => {
    expect(SCHREIB_BEREICHE.fahrgemeinschaft.standard)
      .toEqual(["master", "chefin", "einsatzleiter", "fuhrpark", "fahrgemeinschaft"]);
    for (const r of ["master", "chefin", "einsatzleiter", "fuhrpark", "fahrgemeinschaft"])
      expect(darfSchreiben("fahrgemeinschaft", r)).toBe(true);
    // Ceux dont ce n'est PAS le metier n'ecrivent pas ici.
    for (const r of ["lohn", "material", "lnb", "statistiker", "verwaltung", "kraftstoff",
      "unterkunft", "projektmanager", "teamleiter"])
      expect(darfSchreiben("fahrgemeinschaft", r)).toBe(false);
    expect(schreibRollen("fahrgemeinschaft")).toEqual(SCHREIB_BEREICHE.fahrgemeinschaft.standard);
  });

  it("LE PROFIL DU LIEU voit son ecran ; il ne voit ni la paie ni le materiel", () => {
    const vues = ansichtenVon("fahrgemeinschaft");
    expect(vues).toContain("fahrgemeinschaft");
    expect(vues).toContain("unterkunft");     // frontiere R13 : qui dort ou
    expect(vues).toContain("fzliste");        // frontiere R12 : le parc, en LECTURE
    for (const interdite of ["lohn", "loehne", "lohnmonat", "material", "ln", "finanzen"])
      expect(vues).not.toContain(interdite);
  });

  it("LE MITARBEITER VOIT SON EQUIPAGE — et l'equipage confirme ne transporte AUCUNE adresse privee (§12)", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen({
      datum: TAG, baustelle: ZIEL, plaetze: 4, treffpunkt: "Lager Groß-Gerau",
      fahrer: { maId: "ma-anna", name: "Anna", start: "Musterweg 3, 64283 Darmstadt" },
      mitfahrer: [{ maId: "ma-bernd", name: "Bernd", start: "Hinterhof 9, 64283 Darmstadt" }],
    }, "EL");
    // §12 : ni le conducteur ni les passagers n'emportent leur domicile.
    expect(fg.fahrer.start).toBeUndefined();
    expect(fg.mitfahrer[0].start).toBeUndefined();
    expect(fg.treffpunkt).toBe("Lager Groß-Gerau");
    const alle = await fahrgemeinschaftenRepository.liste();
    // Chacun lit SON role dans SON equipage…
    expect(maFgStatusAm({ fahrgemeinschaften: alle, maIdOderName: "ma-anna", datum: TAG }).stufe)
      .toBe("fahrer");
    expect(maFgStatusAm({ fahrgemeinschaften: alle, maIdOderName: "ma-bernd", datum: TAG }).stufe)
      .toBe("mitfahrer");
    // …et celui qui n'en est pas ne se voit attribuer aucun trajet.
    expect(maFgStatusAm({ fahrgemeinschaften: alle, maIdOderName: "ma-fremd", datum: TAG }).stufe)
      .toBe("nicht_organisiert");
    // Un autre JOUR ne rend pas l'equipage d'aujourd'hui.
    expect(maFgStatusAm({ fahrgemeinschaften: alle, maIdOderName: "ma-anna", datum: FREITAG }).stufe)
      .toBe("nicht_organisiert");
  });
});

// ------------------------------------------------------------
//  A4 — LES DECLENCHEURS
// ------------------------------------------------------------
describe("R14 · A4 — la proposition NAIT du plan, et le plan la retire", () => {
  const PLAN = (statusAnna = "") => ([
    { name: "Anna", baustelle: ZIEL, von: "07:00", bis: "16:00", status: statusAnna },
    { name: "Bernd", baustelle: ZIEL, von: "07:00", bis: "16:00", status: "" },
  ]);
  const MA = [{ id: "ma-anna", name: "Anna", start: "Musterweg 3, 64283 Darmstadt" },
    { id: "ma-bernd", name: "Bernd", start: "Hinterhof 9, 64283 Darmstadt" }];
  const SCHEINE = { "ma-anna": SCHEIN("2030-01-01", { privatAuto: true, privatAutoSitze: 5 }) };

  it("QUI VA AU MEME ENDROIT LE MEME JOUR : l'analyse propose Anna au volant, Bernd a cote", () => {
    const a = fgAnalyse({ datum: TAG, baustelle: ZIEL, baustellenAdr: ZIEL_ADR,
      eintraege: PLAN(), mitarbeiter: MA, fuehrerscheine: SCHEINE, dist });
    expect(a.vorschlaege).toHaveLength(1);
    const v = a.vorschlaege[0];
    expect(v.fahrer.name).toBe("Anna");
    expect(v.mitfahrer.map((m) => m.name)).toEqual(["Bernd"]);
    expect(v.fahrzeugArt).toBe("privat");           // clause 113 : les voitures personnelles
    // Regle 2/TEST 95 : une proposition est CHIFFREE et EXPLIQUEE, jamais nue.
    expect(v.kmErsparnis).not.toBe(null);
    expect(v.score.punkte.length).toBeGreaterThan(0);
    expect(v.score.punkte.every((p) => typeof p.grund === "string" && p.grund.length)).toBe(true);
    expect(["Sehr gut geeignet", "Gut geeignet", "Möglich", "Zu prüfen"]).toContain(v.score.stufe);
  });

  it("LE PLAN CHANGE, L'ANALYSE RE-DECLENCHE : Anna stornierte → plus de proposition, et personne n'est cache", () => {
    const a = fgAnalyse({ datum: TAG, baustelle: ZIEL, baustellenAdr: ZIEL_ADR,
      eintraege: PLAN("Storniert"), mitarbeiter: MA, fuehrerscheine: SCHEINE, dist });
    expect(a.vorschlaege).toEqual([]);
    // n186 : la Schicht annulee ne produit NI proposition NI conducteur fantome ;
    // Bernd, lui, reste NOMME dans « alleine » — jamais efface en silence.
    expect(a.alleine.map((p) => p.name)).toEqual(["Bernd"]);
    expect(a.alleine[0].grund).toBeTruthy();
  });

  it("ETALON n186 — un AUSFALL PAYE ne propose plus de covoiturage non plus", () => {
    const a = fgAnalyse({ datum: TAG, baustelle: ZIEL, baustellenAdr: ZIEL_ADR,
      eintraege: PLAN("Ausfallschicht bezahlt"), mitarbeiter: MA, fuehrerscheine: SCHEINE, dist });
    expect(a.vorschlaege).toEqual([]);
    expect(a.alleine.map((p) => p.name)).toEqual(["Bernd"]);
  });

  it("QUI ROULE DEJA ne se fait pas proposer une seconde voiture — et le module le DIT", () => {
    const dejaLa = [{ id: "f1", datum: TAG, baustelle: "Mainz Hbf", fahrerId: "ma-bernd",
      fahrerName: "Bernd", plaetze: 3, mitfahrer: [] }];
    const a = fgAnalyse({ datum: TAG, baustelle: ZIEL, baustellenAdr: ZIEL_ADR,
      eintraege: PLAN(), mitarbeiter: MA, fuehrerscheine: SCHEINE, fahrten: dejaLa, dist });
    expect(a.bereitsUnterwegs.map((p) => p.name)).toEqual(["Bernd"]);
    expect(a.bereitsUnterwegs[0].grund).toBe("fährt an diesem Tag schon mit");
  });

  it("SANS ADRESSE, on ne devine pas : « Adresse prüfen » nomme l'homme au lieu de l'ecarter", () => {
    const a = fgAnalyse({ datum: TAG, baustelle: ZIEL, baustellenAdr: ZIEL_ADR,
      eintraege: PLAN(), mitarbeiter: [MA[0], { id: "ma-bernd", name: "Bernd", start: "" }],
      fuehrerscheine: SCHEINE, dist });
    expect(a.adressePruefen.map((p) => p.name)).toEqual(["Bernd"]);
    expect(a.adressePruefen[0].grund).toContain("Adresse prüfen");
  });

  it("LE DECLENCHEUR DE LA CASCADE EST LA PORTE, pas l'ouverture d'un ecran", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen({
      datum: TAG, baustelle: ZIEL, plaetze: 4,
      fahrer: { maId: "ma-anna", name: "Anna" },
      mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }] }, "EL");
    // Le geste d'annulation appelle la cascade — aucun ecran n'a ete ouvert.
    const w = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: ZIEL,
      eintraege: [{ name: "Anna", baustelle: ZIEL, status: "Storniert" },
        { name: "Bernd", baustelle: ZIEL, status: "Storniert" }] }, "EL");
    expect(w).toEqual([{ id: fg.id, wirkung: "aufloesen" }]);
    expect((await fahrgemeinschaftenRepository.liste())[0].status).toBe("Beendet");
  });
});

// ------------------------------------------------------------
//  A10 — ORPHELINS ET CASCADES
// ------------------------------------------------------------
describe("R14 · A10 — ce que la disparition d'un objet laisse derriere elle", () => {
  const FG = () => ({ datum: TAG, baustelle: ZIEL, plaetze: 4, fahrzeugId: "fz-1",
    fahrer: { maId: "ma-anna", name: "Anna" },
    mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }], status: "Bestätigt" });
  const PLAN_OK = [{ name: "Anna", baustelle: ZIEL }, { name: "Bernd", baustelle: ZIEL }];

  it("LE VEHICULE RETIRE DU FUHRPARK (frontiere R12) est nomme comme probleme, jamais avale", () => {
    const p = fgAktualitaet(FG(), { eintraege: PLAN_OK, fahrzeuge: [{ id: "fz-9", kennzeichen: "DA-XY 1" }] });
    expect(p.map((x) => x.typ)).toEqual(["fahrzeug_problem"]);
    expect(p[0].text).toBe("Fahrzeug existiert nicht mehr im Fuhrpark");
    // Une liste de parc encore VIDE (chargement) ne fabrique pas de faux disparu.
    expect(fgAktualitaet(FG(), { eintraege: PLAN_OK, fahrzeuge: [] })).toEqual([]);
  });

  it("LE CONDUCTEUR QUI N'EST PLUS PLANIFIE fait tomber l'equipage — et le passager est nomme a part", () => {
    const p = fgAktualitaet(FG(), { eintraege: [{ name: "Bernd", baustelle: ZIEL }],
      fahrzeuge: [{ id: "fz-1", kennzeichen: "DA-AB 1" }] });
    expect(p.map((x) => x.typ)).toContain("fahrer_ausgefallen");
    expect(p.find((x) => x.typ === "fahrer_ausgefallen").text).toContain("Anna");
  });

  it("LE CONDUCTEUR QUI PERD SON PERMIS APRES COUP est nomme AU JOUR DU TRAJET (frontiere R12)", () => {
    const p = fgAktualitaet(FG(), { eintraege: PLAN_OK,
      fahrzeuge: [{ id: "fz-1", kennzeichen: "DA-AB 1" }],
      fuehrerscheine: { "ma-anna": SCHEIN("2026-09-01") } });
    const f = p.find((x) => x.typ === "fahrer_ausgefallen");
    expect(f.text).toContain("darf nicht fahren");
    expect(f.text).toContain(TAG);          // « Stand 2026-09-07 » : la date jugee
  });

  it("LA SCHICHT ANNULEE ET LA FAHRT MANUELLE : elle n'a pas de statut, alors on la SIGNALE", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerId: "ma-anna", fahrerName: "Anna", plaetze: 3 }, "EL");
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL");
    const fahrten = await fahrgemeinschaftRepository.liste();
    const eintraege = [{ name: "Anna", baustelle: ZIEL, status: "Storniert" },
      { name: "Bernd", baustelle: ZIEL, status: "Storniert" }];
    expect(fahrtStornoWirkung(fahrten[0], { eintraege }).wirkung).toBe("aufloesen");
    const idx = fahrtenOhneSchicht({ fahrten, eintraege });
    expect(idx.get(f.id).wirkung).toBe("aufloesen");
    // La Fahrt n'est PAS supprimee d'office : le fait est dit, la decision reste a l'homme.
    expect(await fahrgemeinschaftRepository.liste()).toHaveLength(1);
  });

  it("LE CIBLAGE EST EXACT : annuler le lundi ne touche ni au vendredi ni au chantier voisin", async () => {
    const lundi = await fahrgemeinschaftenRepository.bestaetigen({ ...FG(), fahrzeugId: null }, "EL");
    const vendredi = await fahrgemeinschaftenRepository.bestaetigen({ ...FG(),
      fahrzeugId: null, datum: FREITAG }, "EL");
    await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: ZIEL,
      eintraege: [{ name: "Anna", baustelle: ZIEL, status: "Storniert" },
        { name: "Bernd", baustelle: ZIEL, status: "Storniert" }] }, "EL");
    const alle = await fahrgemeinschaftenRepository.liste();
    expect(alle.find((x) => x.id === lundi.id).status).toBe("Beendet");
    expect(alle.find((x) => x.id === vendredi.id).status).toBe("Bestätigt");
  });

  it("IL EN RESTE UN : la FG n'est pas dissoute, elle passe « a reorganiser »", () => {
    const w = fgStornoWirkung(FG(), { eintraege: [{ name: "Bernd", baustelle: ZIEL }] });
    expect(w.wirkung).toBe("pruefen");
    expect(w.weg.map((p) => p.name)).toEqual(["Anna"]);
    expect(w.bleiben.map((p) => p.name)).toEqual(["Bernd"]);
  });
});

// ------------------------------------------------------------
//  A12 — LE TEMPS
// ------------------------------------------------------------
describe("R14 · A12 — la seule date qui compte est celle ou la voiture roule", () => {
  it("`amTagDatum` fixe le jour juge, et `fahrbereitAm` bascule EXACTEMENT a l'expiration", () => {
    expect(amTagDatum(null)).toBeUndefined();
    expect(amTagDatum("pas-une-date")).toBeUndefined();
    const fs = SCHEIN("2026-09-09");
    expect(fahrbereitAm(fs, "2026-09-08").fahrbereit).toBe(true);
    expect(fahrbereitAm(fs, "2026-09-09").fahrbereit).toBe(true);
    expect(fahrbereitAm(fs, "2026-09-10").fahrbereit).toBe(false);
  });

  it("LA PORTE REFUSE A LA DATE DU TRAJET, pas a la date du clic", () => {
    const scheine = { "ma-frank": SCHEIN("2026-09-09") };
    expect(() => fuehrerscheinPruefen("ma-frank", scheine, TAG)).not.toThrow();
    expect(() => fuehrerscheinPruefen("ma-frank", scheine, FREITAG)).toThrow(/abgelaufen/);
  });

  it("LE CHANGEMENT EN COURS DE SEMAINE (TEST 78) passe la porte du permis — dans les DEUX sens", async () => {
    const scheine = { "ma-anna": SCHEIN("2030-01-01"), "ma-boris": SCHEIN("2026-01-01") };
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerId: "ma-anna", fahrerName: "Anna", plaetze: 3, fuehrerscheine: scheine }, "EL");
    // ① le conducteur au permis perime est refuse AU CHANGEMENT comme a la creation
    await expect(fahrgemeinschaftRepository.aendern(f.id,
      { fahrerId: "ma-boris", fahrerName: "Boris", fuehrerscheine: scheine }, "EL"))
      .rejects.toThrow(/abgelaufen/);
    // ② l'absent du dossier refuse comme le perime (Wortlaut 170)
    await expect(fahrgemeinschaftRepository.aendern(f.id,
      { fahrerId: "ma-neu", fahrerName: "Neu", fuehrerscheine: scheine }, "EL"))
      .rejects.toThrow(/ohne Führerschein im Dossier/);
    // ③ un conducteur en regle passe, et la table des permis n'est PAS stockee
    const neu = await fahrgemeinschaftRepository.aendern(f.id,
      { fahrerId: "ma-anna", fahrerName: "Anna Neu", fuehrerscheine: scheine }, "EL");
    expect(neu.fahrerName).toBe("Anna Neu");
    expect(neu.fuehrerscheine).toBeUndefined();
    expect(neu.fahrzeuge).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  A14 — LE POIDS
// ------------------------------------------------------------
describe("R14 · A14 — soixante-neuf hommes, cinq chantiers, une semaine", () => {
  it("l'optimiseur repond, place tout le monde, et ne met personne dans deux voitures", () => {
    const JOURS = ["2026-09-07", "2026-09-08", "2026-09-09", "2026-09-10", "2026-09-11"];
    const CHANTIERS = [["Worms Hbf", "Bahnhofstr. 1, 67547 Worms"],
      ["Mainz Hbf", "Bahnhofplatz 1, 55116 Mainz"], ["Speyer Bf", "Bahnstr. 2, 67346 Speyer"],
      ["Karlsruhe Gbf", "Rheinhafenstr. 9, 76189 Karlsruhe"],
      ["Frankfurt Süd", "Diesterwegplatz 1, 60594 Frankfurt"]];
    // 69 hommes, quatre zones de domicile, un permis sur trois avec voiture privee.
    const ZONEN = ["64283 Darmstadt", "67547 Worms", "55116 Mainz", "68159 Mannheim"];
    const mitarbeiter = Array.from({ length: 69 }, (_, i) => ({
      id: "ma-" + i, name: "MA " + i, start: `Weg ${i}, ${ZONEN[i % ZONEN.length]}` }));
    const fuehrerscheine = {};
    for (const m of mitarbeiter)
      fuehrerscheine[m.id] = SCHEIN("2030-01-01",
        { privatAuto: (+m.id.slice(3)) % 3 === 0, privatAutoSitze: 5 });

    const t0 = Date.now();
    let vorschlaege = 0, platziert = 0;
    for (const datum of JOURS) {
      const paarungen = new Map();     // nom → nombre de voitures ce jour-la
      for (let c = 0; c < CHANTIERS.length; c++) {
        const [baustelle, adr] = CHANTIERS[c];
        // Chaque chantier recoit ~14 hommes ce jour-la ; la rotation change chaque jour.
        const eintraege = mitarbeiter
          .filter((_, i) => (i + c + JOURS.indexOf(datum)) % CHANTIERS.length === 0)
          .map((m) => ({ name: m.name, baustelle, von: "07:00", bis: "16:00", status: "" }));
        const a = fgAnalyse({ datum, baustelle, baustellenAdr: adr, eintraege,
          mitarbeiter, fuehrerscheine, dist });
        vorschlaege += a.vorschlaege.length;
        for (const v of a.vorschlaege) {
          platziert += 1 + v.mitfahrer.length;
          for (const p of [v.fahrer, ...v.mitfahrer])
            paarungen.set(p.name, (paarungen.get(p.name) || 0) + 1);
        }
        // Personne ne se perd : chaque homme du plan est soit dans un vorschlag,
        // soit nomme dans une des trois listes ouvertes.
        const nommes = new Set([...a.vorschlaege.flatMap((v) => [v.fahrer.name, ...v.mitfahrer.map((m) => m.name)]),
          ...a.alleine.map((p) => p.name), ...a.adressePruefen.map((p) => p.name),
          ...a.bereitsUnterwegs.map((p) => p.name),
          ...a.ohneFahrer.flatMap((o) => o.mitglieder.map((m) => m.name))]);
        for (const e of eintraege) expect(nommes.has(e.name)).toBe(true);
      }
      // A5/A14 : le meme homme n'est jamais propose dans deux voitures le meme jour.
      for (const [, n] of paarungen) expect(n).toBe(1);
    }
    expect(vorschlaege).toBeGreaterThan(0);
    expect(platziert).toBeGreaterThan(0);
    // Le poids ne fait pas ramper l'optimiseur : 25 analyses restent sous 5 s.
    expect(Date.now() - t0).toBeLessThan(5000);
  });
});

// ------------------------------------------------------------
//  A15 — LES CLAUSES DU WORTLAUT, VERBATIM PUIS JOUEES
// ------------------------------------------------------------
describe("R14 · A15 — clauses 113 et 170, lues a la source et tenues par le code", () => {
  const WORTLAUT = () => doku("ANFORDERUNGEN-WORTLAUT.md");

  it("CLAUSE 113 · la source dit ce que le module doit faire — reconnaitre, suggerer, ne rien decider", () => {
    const t = WORTLAUT();
    expect(t).toContain("[→ (113) FAHRGEMEINSCHAFT INTELLIGENTE + UNTERKUNFT-IMPAKT.");
    // Les cinq engagements de la clause, mot pour mot dans la source :
    for (const clause of [
      "l'app RECONNAÎT — depuis le PLAN — les",
      "Mitarbeiter qui habitent la même zone",
      "vont au MÊME chantier ou à des",
      "avec les mêmes heures",
      "les voitures personnelles sont utilisables",
      "Rien d'automatique : la machine propose, l'homme",
    ]) expect(t).toContain(clause);
  });

  it("CLAUSE 113 · JOUEE — meme zone + meme chantier + memes heures → suggestion ; jamais une decision", async () => {
    const eintraege = [
      { name: "Anna", baustelle: ZIEL, von: "07:00", bis: "16:00" },
      { name: "Bernd", baustelle: ZIEL, von: "07:20", bis: "16:00" },   // ±60 min
      { name: "Cem", baustelle: ZIEL, von: "07:00", bis: "16:00" },
    ];
    const mitarbeiter = [
      { id: "ma-anna", name: "Anna", start: "Musterweg 3, 64283 Darmstadt" },
      { id: "ma-bernd", name: "Bernd", start: "Hinterhof 9, 64283 Darmstadt" },
      { id: "ma-cem", name: "Cem", start: "Feldstr. 2, 64283 Darmstadt" },
    ];
    const a = fgAnalyse({ datum: TAG, baustelle: ZIEL, baustellenAdr: ZIEL_ADR, eintraege,
      mitarbeiter, fuehrerscheine: { "ma-anna": SCHEIN("2030-01-01", { privatAuto: true, privatAutoSitze: 5 }) },
      dist });
    expect(a.vorschlaege).toHaveLength(1);
    expect(a.vorschlaege[0].mitfahrer.map((m) => m.name).sort()).toEqual(["Bernd", "Cem"]);
    // La voiture PERSONNELLE est utilisable — clause 113 in fine.
    expect(a.vorschlaege[0].fahrzeugId).toBe("privat");
    // « Rien d'automatique » : l'analyse n'a RIEN ecrit dans le magasin.
    expect(await fahrgemeinschaftenRepository.liste()).toEqual([]);
    expect(await fahrgemeinschaftRepository.liste()).toEqual([]);
  });

  it("CLAUSE 113 · L'IMPACT UNTERKUNFT (frontiere R13) : qui dort ensemble part ensemble, depuis le logement", () => {
    const unterkuenfte = [{ id: "uk-1", name: "Pension Rhein", adresse: "Rheinstr. 5, 67547 Worms",
      belegungen: [{ maId: "ma-anna", von: "2026-09-01", bis: "2026-09-30" },
        { maId: "ma-bernd", von: "2026-09-01", bis: "2026-09-30" }] }];
    const a = fgAnalyse({ datum: TAG, baustelle: ZIEL, baustellenAdr: ZIEL_ADR,
      eintraege: [{ name: "Anna", baustelle: ZIEL, von: "07:00" },
        { name: "Bernd", baustelle: ZIEL, von: "07:00" }],
      mitarbeiter: [{ id: "ma-anna", name: "Anna", start: "Musterweg 3, 64283 Darmstadt" },
        { id: "ma-bernd", name: "Bernd", start: "Woanders 1, 68159 Mannheim" }],
      unterkuenfte,
      fuehrerscheine: { "ma-anna": SCHEIN("2030-01-01", { privatAuto: true, privatAutoSitze: 5 }) },
      dist });
    expect(a.vorschlaege).toHaveLength(1);
    const v = a.vorschlaege[0];
    // Le point de depart vient du LOGEMENT, pas du domicile (§5C) — et le
    // Treffpunkt annonce se substitue aux adresses privees (§12).
    expect(v.fahrer.startQuelle).toBe("unterkunft");
    expect(v.mitfahrer[0].startQuelle).toBe("unterkunft");
    expect(v.treffpunkt).toBe("Pension Rhein");
    expect(v.mitfahrer[0].umweg).toBe(0);   // meme porte : aucun detour
  });

  it("CLAUSE 170 · la source tranche — l'absent refuse COMME le perime, et la Fahrgemeinschaft s'aligne", () => {
    const t = WORTLAUT();
    expect(t).toContain("[→ (170) PAS DE ZUORDNUNG SANS PERMIS AU DOSSIER — L'ABSENT REFUSE");
    for (const clause of [
      "COMME LE PÉRIMÉ. Réponse de le propriétaire à Q16 : branche (a), qui",
      "LA RÈGLE : un salarié dont le permis n'est PAS au dossier ne reçoit",
      "La Fahrgemeinschaft, seule exception mesurée, s'ALIGNE :",
      "personne ne conduit pour l'entreprise sans permis au dossier.]",
    ]) expect(t).toContain(clause);
  });

  it("CLAUSE 170 · JOUEE — l'absent, le perime, et le refus qui NOMME l'endroit ou completer", async () => {
    const scheine = { "ma-anna": SCHEIN("2030-01-01"), "ma-boris": SCHEIN("2026-01-01") };
    const base = { datum: TAG, baustelle: ZIEL, plaetze: 3, fuehrerscheine: scheine };
    // ① le perime : refuse, et le refus dit POURQUOI.
    await expect(fahrgemeinschaftRepository.anlegen({ ...base,
      fahrerId: "ma-boris", fahrerName: "Boris" }, "EL")).rejects.toThrow(/abgelaufenem Führerschein/);
    // ② l'absent : refuse AUSSI, et le refus dit OU completer (Wortlaut 170).
    await expect(fahrgemeinschaftRepository.anlegen({ ...base,
      fahrerId: "ma-nichts", fahrerName: "Niemand" }, "EL"))
      .rejects.toThrow(/Im Fuhrpark ▸ Führerschein-Datenbank hinterlegen \(Wortlaut 170\)/);
    // ③ LE PASSAGER SANS PERMIS RESTE LIBRE — un passager ne conduit pas.
    const f = await fahrgemeinschaftRepository.anlegen({ ...base,
      fahrerId: "ma-anna", fahrerName: "Anna" }, "EL");
    const voll = await fahrgemeinschaftRepository.einsteigen(f.id,
      { maId: "ma-nichts", name: "Niemand" }, "EL");
    expect(voll.mitfahrer.map((m) => m.maId)).toEqual(["ma-nichts"]);
    // ④ rien n'a ete ecrit par les deux refus : un seul trajet existe.
    expect(await fahrgemeinschaftRepository.liste()).toHaveLength(1);
  });

  it("CLAUSE 170 · l'analyse ne PROPOSE pas davantage un conducteur sans permis", () => {
    const a = fgAnalyse({ datum: TAG, baustelle: ZIEL, baustellenAdr: ZIEL_ADR,
      eintraege: [{ name: "Boris", baustelle: ZIEL, von: "07:00" },
        { name: "Bernd", baustelle: ZIEL, von: "07:00" }],
      mitarbeiter: [{ id: "ma-boris", name: "Boris", start: "Musterweg 3, 64283 Darmstadt" },
        { id: "ma-bernd", name: "Bernd", start: "Hinterhof 9, 64283 Darmstadt" }],
      fuehrerscheine: { "ma-boris": SCHEIN("2026-01-01", { privatAuto: true }) }, dist });
    expect(a.vorschlaege).toEqual([]);
    // Le groupe n'est pas efface : il est nomme « personne ne peut conduire ».
    expect(a.ohneFahrer).toHaveLength(1);
    expect(a.ohneFahrer[0].grund).toBe("niemand in dieser Gruppe hat ein nutzbares Fahrzeug");
    expect(a.ohneFahrer[0].mitglieder.map((m) => m.name).sort()).toEqual(["Bernd", "Boris"]);
  });
});
