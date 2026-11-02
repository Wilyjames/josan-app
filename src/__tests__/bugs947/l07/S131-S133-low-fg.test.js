// ============================================================
//  BUGS-947 · L07 — LES LOW DU COVOITURAGE.
//
//  S131-6  le compte du titre de « NICHT OPTIMIERTE FAHRTEN » oubliait
//          `erkannt`, alors que ces cartes sont listees juste en dessous.
//  S132-2  les deux envois d « Adresse prüfen » etaient lances sans attendre
//          et leurs rejets avales : le ✓ s affichait de toute facon.
//  S132-5  `melden` courait avant `statusSetzen` : un echec du second
//          laissait le signalement et ses cloches derriere lui.
//  S132-7  la presence se jugeait sur le NOM seul : une personne qui ne porte
//          qu un `maId` etait signalee disparue a chaque passage.
//  S132-8  la fusion des groupes voisins s arretait avant le point fixe, et
//          ne comparait que la premiere ancre de chaque groupe.
//  S133-4  `statusSetzen` ressuscitait un Vorschlag REFUSE, sans motif, en
//          lui laissant son `ablehnGrund`.
//  S133-5  `mitfahrtAbsagen` n avait aucun controle d appartenance.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { bisMarke, koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fgAktualitaet, fgAnalyse } from "../../../modules/fahrgemeinschaft/logic.js";
import { fahrgemeinschaftenRepository } from "../../../modules/fahrgemeinschaft/repository.js";

const lies = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
const NICHT_OPT = lies("src/modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx");
const VORSCHLAEGE = lies("src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("S131-6 — le titre compte ce que la liste montre", () => {
  it("`erkannt` entre dans le compte, comme dans l etat vide", () => {
    const i = NICHT_OPT.indexOf('tt("NICHT OPTIMIERTE FAHRTEN")');
    expect(i).toBeGreaterThan(0);
    const zeile = bisMarke(NICHT_OPT, i, "</");
    for (const l of ["zusammen", "leer", "doppel", "erkannt", "konflikte"])
      expect(zeile, l + " doit etre compte").toMatch(new RegExp(l + "\\.length"));
  });
});

describe("S132-2 — un echec invisible n est pas un best-effort", () => {
  it("les deux envois sont ATTENDUS, et un rejet se dit dans le toast", () => {
    expect(VORSCHLAEGE).toMatch(/await Promise\.allSettled\(\[/);
    const i = VORSCHLAEGE.indexOf("await Promise.allSettled([");
    const apres = VORSCHLAEGE.slice(i, VORSCHLAEGE.indexOf(";\n", VORSCHLAEGE.indexOf("toast && ", i)) + 1);
    expect(apres).toMatch(/\.filter\(\(x\) => x\.status === "rejected"\)\.length/);
    // 16.10, troisieme tour : cette clause gelait une chaine qui n etait dans
    // AUCUN catalogue, donc le toast se lisait en allemand dans les cinq
    // langues (voir S147-3 ter). Elle mesure maintenant la propriete : le
    // toast nomme le rejet, PAR UNE CLEF TRADUITE.
    expect(apres, "le toast le nomme, par une clef qui existe dans les cinq langues")
      .toMatch(/tt\("Benachrichtigung nicht zugestellt"\)/);
    expect(apres, "et il passe en avertissement").toMatch(/stumm \? "warn"/);
  });

  it("plus un seul rejet avale sur ces deux chemins", () => {
    const i = VORSCHLAEGE.indexOf("await Promise.allSettled([");
    const bloc = VORSCHLAEGE.slice(i, VORSCHLAEGE.indexOf(";\n", VORSCHLAEGE.indexOf("toast && ", i)) + 1);
    expect(bloc).not.toMatch(/\.catch\(\(\) => \{\}\)/);
  });
});

describe("S132-5 — on n annonce pas ce qui n est pas acquis", () => {
  it("`statusSetzen` passe DEVANT `melden`", () => {
    const i = VORSCHLAEGE.indexOf('data-geste="problem-melden"');
    expect(i).toBeGreaterThan(0);
    const bloc = koerperAb(VORSCHLAEGE, VORSCHLAEGE.indexOf("onClick", i));
    const iStatus = bloc.indexOf("statusSetzen(f.id, \"Problem\"");
    const iMelden = bloc.indexOf("fgProblemRepository.melden({ fgId: f.id");
    expect(iStatus).toBeGreaterThan(0);
    expect(iMelden).toBeGreaterThan(0);
    expect(iStatus, "l etat d abord, le signalement ensuite").toBeLessThan(iMelden);
  });
});

describe("S132-7 — un homme sans nom n est pas un homme disparu", () => {
  const fg = (o) => ({ id: "fg-1", datum: "2026-09-07", baustelle: "Worms Hbf",
    status: "Bestätigt", fahrer: { maId: "ma-anna", name: "" },
    mitfahrer: [{ maId: "ma-bernd", name: "" }], ...o });

  it("un conducteur reconnu par son seul `maId` est bien present", () => {
    const eintraege = [{ maId: "ma-anna", name: "Anna", baustelle: "Worms Hbf", status: "" },
      { maId: "ma-bernd", name: "Bernd", baustelle: "Worms Hbf", status: "" }];
    const p = fgAktualitaet(fg(), { eintraege });
    expect(p.map((x) => x.typ), "personne n a disparu").toEqual([]);
  });

  it("mais un `maId` vraiment absent du plan est toujours signale", () => {
    const eintraege = [{ maId: "ma-anna", name: "Anna", baustelle: "Worms Hbf", status: "" }];
    const p = fgAktualitaet(fg(), { eintraege });
    expect(p.map((x) => x.typ)).toEqual(["passagier_offen"]);
    expect(p[0].text, "nomme par ce qu on a de lui").toMatch(/ma-bernd/);
  });

  it("le NOM continue de valoir, quand il est la", () => {
    const parNom = fg({ fahrer: { maId: null, name: "Anna" }, mitfahrer: [{ maId: null, name: "Bernd" }] });
    const eintraege = [{ name: "Anna", baustelle: "Worms Hbf", status: "" }];
    const p = fgAktualitaet(parNom, { eintraege });
    expect(p.map((x) => x.typ)).toEqual(["passagier_offen"]);
    expect(p[0].text).toMatch(/Bernd/);
  });

  it("ni nom ni id : on ne conclut RIEN — un trou n est pas une absence", () => {
    const leer = fg({ fahrer: { maId: null, name: "" }, mitfahrer: [] });
    expect(fgAktualitaet(leer, { eintraege: [{ name: "Anna", baustelle: "Worms Hbf", status: "" }] }))
      .toEqual([]);
  });
});

describe("S132-8 — la fusion va jusqu au point fixe", () => {
  // La chaine se mesure sur les POINTS DE DEPART, ou la distance est une vraie
  // fonction (`dist`) et donc PAS transitive : A–B 20 km, B–C 20 km,
  // A–C 40 km, pour un `startDistanzMaxKm` de 30. Un seul passage, en ne
  // comparant que la premiere personne de chaque pot, laissait C seul alors
  // qu il a un voisin DANS le pot de A.
  const DATUM = "2026-08-03";
  const ZIEL = "Bahnhofstr. 1, 67547 Worms";
  const A = "Weg A 1, 11111 Astadt";
  const B = "Weg B 2, 22222 Bstadt";
  const C = "Weg C 3, 33333 Cstadt";
  // Quatre points sur une ligne : A 0, B 25, C 50, le chantier a 150. Les
  // detours sont donc NULS (personne ne fait un km de trop), et seules les
  // distances entre departs decident : A–B 25, B–C 25 — sous les 30 km de
  // `startDistanzMaxKm` — mais A–C 50, au-dela. La chaine ne se ferme que si
  // la fusion compare TOUTE la population d un pot, et recommence.
  const POS = { [A]: 0, [B]: 25, [C]: 50, [ZIEL]: 150 };
  const dist = (x, y) => {
    if (POS[x] == null || POS[y] == null) return null;
    return Math.abs(POS[x] - POS[y]);
  };
  const MITARBEITER = [
    { id: "ma-a", name: "Anna", start: A },
    { id: "ma-b", name: "Bernd", start: B },
    { id: "ma-c", name: "Carla", start: C },
  ];
  const SCHEINE = Object.fromEntries(MITARBEITER.map((m, i) =>
    [m.id, { nummer: "FS-" + i, gueltigBis: "2033-12-31", privatAuto: true }]));
  const eintraege = MITARBEITER.map((m) => ({ name: m.name, maId: m.id,
    baustelle: "Worms Hbf", von: "06:00", bis: "15:00", status: "" }));

  const analyse = () => fgAnalyse({ datum: DATUM, baustelle: "Worms Hbf",
    baustellenAdr: ZIEL, eintraege, mitarbeiter: MITARBEITER,
    fuehrerscheine: SCHEINE, fahrzeuge: [], dist });

  it("les trois pots en chaine font UN groupe, pas deux et un orphelin", () => {
    const r = analyse();
    const namen = r.vorschlaege.flatMap((v) => [v.fahrer, ...(v.mitfahrer || [])])
      .filter(Boolean).map((p) => p.name).sort();
    expect(namen, "aucun des trois ne reste sur le quai")
      .toEqual(["Anna", "Bernd", "Carla"]);
    expect(r.vorschlaege, "et ils voyagent ENSEMBLE").toHaveLength(1);
    expect(r.alleine.map((p) => p.name), "personne de cote").toEqual([]);
  });

  it("la source nomme le point fixe et le liage simple", () => {
    const LOGIC = lies("src/modules/fahrgemeinschaft/logic.js");
    expect(LOGIC).toMatch(/while \(verschmolzen\)/);
    expect(LOGIC).toMatch(/while \(topfeVerschmolzen\)/);
    expect(LOGIC, "le liage ne part plus d une seule ancre")
      .not.toMatch(/const a = topfListe\[i\]\[0\], b = topfListe\[j\]\[0\];/);
  });
});

describe("S133-4 — un refus ne se leve que par sa porte", () => {
  const vorschlag = (id) => ({ id, datum: "2026-05-12", baustelle: "Speyer Bf",
    treffpunkt: "Netto", abfahrtZeit: "05:30",
    fahrer: { maId: "ma-a", name: "Anna" },
    mitfahrer: [{ maId: "ma-b", name: "Bernd" }], fahrzeugId: null, privatAuto: true });

  it("`statusSetzen(\"Bestätigt\")` refuse de ressusciter un Abgelehnt", async () => {
    const fg = await fahrgemeinschaftenRepository.ablehnen(vorschlag("vs-1"), "Zu teuer", "EL");
    expect(fg.status).toBe("Abgelehnt");
    await expect(fahrgemeinschaftenRepository.statusSetzen(fg.id, "Bestätigt", "EL", "doch"))
      .rejects.toThrow(/Ablehnung aufheben/);
    const liste = await fahrgemeinschaftenRepository.liste();
    expect((liste.find((x) => x.id === fg.id) || {}).status).toBe("Abgelehnt");
  });

  it("mais `ablehnungAufheben` le fait, avec son motif", async () => {
    const fg = await fahrgemeinschaftenRepository.ablehnen(vorschlag("vs-2"), "Zu teuer", "EL");
    const neu = await fahrgemeinschaftenRepository.ablehnungAufheben(fg.id, "Terrain dit le contraire", "EL");
    expect(neu.status).not.toBe("Abgelehnt");
    expect(neu.ablehnGrund, "le motif du refus ne survit pas").toBeFalsy();
  });

  it("et les autres retours de statut passent comme avant", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(vorschlag("vs-3"), "EL");
    await fahrgemeinschaftenRepository.statusSetzen(fg.id, "Problem", "EL", "Panne");
    const zurueck = await fahrgemeinschaftenRepository.statusSetzen(fg.id, "Bestätigt", "EL", "geklärt");
    expect(zurueck.status).toBe("Bestätigt");
  });
});

describe("S133-5 — on ne decommande que pour soi", () => {
  const daten = { id: "vs-9", datum: "2026-05-12", baustelle: "Speyer Bf",
    treffpunkt: "Netto", abfahrtZeit: "05:30",
    fahrer: { maId: "ma-a", name: "Anna" },
    mitfahrer: [{ maId: "ma-b", name: "Bernd" }], fahrzeugId: null, privatAuto: true };

  it("un etranger a l equipage est refuse", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(daten, "EL");
    await expect(fahrgemeinschaftenRepository.mitfahrtAbsagen(fg.id,
      { maId: "ma-zz", name: "Zacharias Fremd" }, "krank", "EL"))
      .rejects.toThrow(/fährt in dieser Fahrgemeinschaft nicht mit/);
    const liste = await fahrgemeinschaftenRepository.liste();
    const nach = liste.find((x) => x.id === fg.id);
    expect(nach.status, "l equipage n a pas bouge").toBe("Bestätigt");
    expect(nach.absagen, "et aucune absage n a ete ecrite").toBeFalsy();
  });

  it("un passager de l equipage, lui, peut decommander", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...daten, id: "vs-10" }, "EL");
    const neu = await fahrgemeinschaftenRepository.mitfahrtAbsagen(fg.id,
      { maId: "ma-b", name: "Bernd" }, "krank gemeldet", "EL");
    expect(neu.status).toBe("Problem");
    expect(neu.absagen["ma-b"].grund).toBe("krank gemeldet");
  });

  it("et le conducteur aussi, reconnu par son NOM", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...daten, id: "vs-11" }, "EL");
    const neu = await fahrgemeinschaftenRepository.mitfahrtAbsagen(fg.id,
      { maId: null, name: "Anna" }, "Auto kaputt", "EL");
    expect(neu.status).toBe("Problem");
  });
});
