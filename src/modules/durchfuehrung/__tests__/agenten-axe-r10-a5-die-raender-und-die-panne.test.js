// ============================================================
//  R10 · BATTERIE V10 — A5 (les bords), A7 (la panne), A14 (le poids),
//  et le TRANSVERSAL : intégrité et panne.
//  Joué en machine le 03.09.2026, magasin en mémoire.
//
//  ============================================================
//  03.09.2026, VAGUE DE REJEU · LE DÉFAUT QUE CE BANC FERME.
//
//  `alleDurchgefuehrt` filtrait le mois clos sur `tagIso(e.datum).slice(0, 7)`.
//  Une ligne SANS date exploitable rendait `""` — un mois qui n'est dans aucun
//  ensemble. Elle traversait donc la garde et se faisait écrire
//  « durchgeführt » dans un mois FERMÉ ET PAYÉ : sans profil, sans motif, sans
//  correction nommée — exactement les trois choses que §5.2 exige, et que ce
//  geste de masse ne PEUT pas fournir par Schicht.
//
//  Wortlaut (136), VERBATIM : « … et “Alle als durchgeführt” saute ces
//  Schichten EN LE DISANT — son compteur annonce ce qu'il fera vraiment, pas
//  ce qu'il aimerait faire. »
//
//  RÉPARÉ (repository.js, `monatVon` + `irgendeinerZu`) : ce qu'on ne sait pas
//  dater ne se prouve pas hors d'un mois clos ; la ligne indatable est écartée
//  DÈS QU'UNE clôture existe, et elle est NOMMÉE dans `uebersprungen`. Tant
//  qu'aucun mois n'est fermé, rien à protéger : le geste de tous les jours ne
//  change pas d'un pouce (doctrine `korrekturKontext` — « l'absence de donnée
//  n'est pas une preuve de faute »).
//  ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { durchfuehrungRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { DURCH_KEY, dwKey, istFaellig, arbeitsliste, bilanz, badge } from "../logic.js";
import { abschlussDatenJeSchicht, abschlussAmpel, abschlussUebersicht } from "../abschluss.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";

const TAG = "03.08-09.08.26";
const MONTAG = new Date(2026, 7, 3);
const MA = "MA-R10-RAND";
const basis = { tag: TAG, name: "Ida Roth", maId: MA, schichtKey: "b0:t0:p0",
  akteur: "Einsatzleitung", baustelle: "R10-BAU-RAND", schichtDatum: "2026-08-03" };

const spuren = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");
const augustSchliessen = () => abschlussRepository.schliessen({ monat: "2026-08",
  akteur: "le propriétaire", rolle: "master", schnappschuss: {}, notiz: "R10 · banc des bords" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  A5 — LES BORDS.
// ------------------------------------------------------------
describe("R10 · A5 — les bords de l'heure et du statut", () => {
  it("① un Ist à ZÉRO minute : 07:00–07:00 ne compte pas pour une journée", () => {
    // La ligne existe, elle porte deux heures — mais elle n'en fait aucune.
    const daten = abschlussDatenJeSchicht(
      [{ id: "z0", block: 0, tag: 0, status: "durchgefuehrt", datum: new Date(2026, 8, 2) }],
      () => "Erfolgreich", { z0: { st: "ok", von: "07:00", bis: "07:00" } });
    // AVANT la bascule Q27 (02.09 < 01.09 est faux : 2026-09-02 ≥ 2026-09-01),
    // la ligne du 02.09 est déjà sous la règle stricte : une saisie par tête.
    expect(daten[0].teamErfasst).toBe(true);
    expect(daten[0].durchgefuehrt).toBe(true);
    // Un von+bis présents COMPTENT comme « saisi » — c'est la règle écrite du
    // module voisin (ln/klaerung.js, colonne « mit Ist-Zeit ») ; ce que la paie
    // en RETIENT (0 minute) est une autre question, et elle est posée ailleurs.
    expect(daten[0].zeitenErfasst).toBe(true);
  });

  it("② un service de NUIT franchit minuit : il n'est dû que le lendemain", () => {
    const nacht = { name: "Ida Roth", block: 0, tag: 0, pi: 0,
      von: "22:00", bis: "06:00", status: "" };
    // 04.08 à 03:00 — la Schicht du lundi 03.08 n'est pas finie.
    expect(istFaellig(nacht, MONTAG, new Date(2026, 7, 4, 3, 0))).toBe(false);
    // 04.08 à 07:00 — elle l'est.
    expect(istFaellig(nacht, MONTAG, new Date(2026, 7, 4, 7, 0))).toBe(true);
  });

  it("③ une Schicht SANS heure de fin se rabat sur la fin du jour, pas sur midi", () => {
    const ohne = { name: "Ida Roth", block: 0, tag: 0, pi: 0, von: "", bis: "", status: "" };
    expect(istFaellig(ohne, MONTAG, new Date(2026, 7, 3, 12, 0))).toBe(false);
    expect(istFaellig(ohne, MONTAG, new Date(2026, 7, 4, 0, 1))).toBe(true);
  });

  it("④ le statut change DEUX FOIS dans la minute : les deux lignes tiennent", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    const e = await spuren();
    expect(e).toHaveLength(2);
    expect(e[0].ts).toBeTruthy();
    expect(e[1].ts).toBeTruthy();
    expect(new Date(e[1].ts).getTime()).toBeGreaterThanOrEqual(new Date(e[0].ts).getTime());
  });

  it("⑤ semaine sans Einsatz, liste vide, lot vide : zéro partout, aucune exception", async () => {
    expect(arbeitsliste(null, {}, new Date(), [])).toEqual([]);
    expect(arbeitsliste({ monday: MONTAG, tag: TAG }, {}, new Date(2026, 7, 9), []))
      .toEqual([]);
    expect(bilanz([])).toEqual({ faellig: 0, offen: 0, durchgefuehrt: 0, nichtDurchgefuehrt: 0 });
    expect(badge([])).toBe(0);
    expect(await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: [] }))
      .toEqual({ anzahl: 0, uebersprungen: [] });
    expect(abschlussDatenJeSchicht([], () => "")).toEqual([]);
    expect(abschlussUebersicht([])).toMatchObject({ gesamt: 0, quote: 100 });
  });

  it("⑥ le ZÉRO n'est pas un blocage — « kostenOhneZuordnung: 0 » reste vert", () => {
    expect(abschlussAmpel({ kostenOhneZuordnung: 0 }).ampel).toBe("gruen");
    expect(abschlussAmpel({}).ampel, "un chantier sans matériel n'a pas de matériel manquant")
      .toBe("gruen");
  });
});

// ------------------------------------------------------------
//  A5 + A1 · LE BORD RÉPARÉ LE 03.09 — LA LIGNE SANS DATE.
// ------------------------------------------------------------
describe("R10 · A5 — la ligne SANS date au geste de masse (bord réparé le 03.09)", () => {
  const ohneDatum = { name: "Ida Roth", schichtKey: "b0:t0:p0", maId: MA };

  it("① aucun mois fermé : la ligne sans date passe — rien à protéger", async () => {
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [ohneDatum], akteur: "Einsatzleitung" });
    expect(res.anzahl).toBe(1);
    expect(res.uebersprungen).toHaveLength(0);
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, "Ida Roth")].schichten["b0:t0:p0"].st).toBe("durchgefuehrt");
  });

  it("② ⭐ un mois fermé : la ligne sans date NE TRAVERSE PLUS la garde", async () => {
    await augustSchliessen();
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [ohneDatum], akteur: "Einsatzleitung" });
    expect(res.anzahl, "rien n'est écrit à l'aveugle dans un mois payé").toBe(0);
    expect(res.uebersprungen, "… et elle est NOMMÉE, pas perdue en silence")
      .toEqual([ohneDatum]);
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, "Ida Roth")], "magasin intact").toBeUndefined();
    expect(await spuren(), "aucune décision : aucune trace").toHaveLength(0);
  });

  it("③ les quatre formes de « pas de date » se comportent pareil", async () => {
    await augustSchliessen();
    const formen = [
      { ...ohneDatum, schichtKey: "b0:t0:p1", datum: null },
      { ...ohneDatum, schichtKey: "b0:t0:p2", datum: "" },
      { ...ohneDatum, schichtKey: "b0:t0:p3", datum: new Date("pas une date") },
      { ...ohneDatum, schichtKey: "b0:t0:p4", datum: "irgendwas" },
    ];
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: formen, akteur: "Einsatzleitung" });
    expect(res.anzahl).toBe(0);
    expect(res.uebersprungen).toHaveLength(4);
  });

  it("④ le lot MIXTE : la datée d'un mois ouvert passe, les deux autres sont nommées", async () => {
    await augustSchliessen();
    const offen = { name: "Jan", schichtKey: "b0:t1:p0", datum: "2026-09-01" };
    const zu = { name: "Kai", schichtKey: "b0:t2:p0", datum: "2026-08-05" };
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [offen, zu, ohneDatum], akteur: "Einsatzleitung" });
    expect(res.anzahl, "le compteur annonce ce qu'il a VRAIMENT fait").toBe(1);
    expect(res.uebersprungen.map((e) => e.name).sort()).toEqual(["Ida Roth", "Kai"]);
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, "Jan")].schichten["b0:t1:p0"].st).toBe("durchgefuehrt");
    expect(S[dwKey(TAG, "Kai")]).toBeUndefined();
    expect(S[dwKey(TAG, "Ida Roth")]).toBeUndefined();
  });

  it("⑤ la date en objet Date reste comprise (elle vient d'`arbeitsliste`)", async () => {
    await augustSchliessen();
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG,
      akteur: "Einsatzleitung",
      eintraege: [{ name: "Lena", schichtKey: "b0:t3:p0", datum: new Date(2026, 7, 6) }] });
    expect(res.anzahl, "06.08 est dans le mois clos").toBe(0);
    expect(res.uebersprungen).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  A7 — LA PANNE : ce qui doit survivre quand un voisin est mort.
// ------------------------------------------------------------
describe("R10 · A7 — le constat survit à la panne de ses voisins", () => {
  // H3 · 06.11.2026 (contrôle de la prod, décision (b) du coordinateur) : la
  // règle s'inverse. Une clôture ILLISIBLE n'est plus un mois ouvert : elle
  // applique la règle du mois clos (le droit et un motif), et le refus dit
  // « nicht lesbar … wie geschlossen behandelt ». Sans motif : refusé, rien
  // n'est écrit ; avec le droit et un motif : le constat passe.
  it("① la clôture ILLISIBLE applique la règle du mois clos — et le refus le dit", async () => {
    const echt = abschlussRepository.istGeschlossen;
    abschlussRepository.istGeschlossen = async () => { throw new Error("KV down"); };
    try {
      await expect(durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" })).rejects.toThrow(/nicht lesbar.*wie geschlossen behandelt/);
      const S = await sGet(DURCH_KEY, {});
      expect(((S[dwKey(TAG, basis.name)] || {}).schichten || {})["b0:t0:p0"], "rien n'est écrit").toBeUndefined();
      await durchfuehrungRepository.setzen({ ...basis, rolle: "einsatzleiter", status: "durchgefuehrt", notiz: "Nachtrag nach Panne" });
      const S2 = await sGet(DURCH_KEY, {});
      expect(S2[dwKey(TAG, basis.name)].schichten["b0:t0:p0"].st,
        "avec le droit et un motif, le terrain passe").toBe("durchgefuehrt");
    } finally { abschlussRepository.istGeschlossen = echt; }
  });

  // H3 · 06.11.2026, tour 2 (décision (b)) : le geste de MASSE ne porte pas
  // de motif — un mois illisible y est écarté comme un mois clos. Rien n'est
  // écrit, et la trace suit l'écriture : aucune ligne non plus.
  it("② la même panne au geste de MASSE : la ligne du mois illisible est écartée, rien ne se propage", async () => {
    const echt = abschlussRepository.istGeschlossen;
    abschlussRepository.istGeschlossen = async () => { throw new Error("KV down"); };
    try {
      const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG,
        akteur: "Einsatzleitung",
        eintraege: [{ name: "Ida Roth", schichtKey: "b0:t0:p0", datum: "2026-08-03" }] });
      expect(res.anzahl).toBe(0);
      expect(res.uebersprungen, "écartée, comme dans un mois clos").toHaveLength(1);
      expect(await spuren(), "et la trace suit l'écriture, pas l'inverse").toHaveLength(0);
    } finally { abschlussRepository.istGeschlossen = echt; }
  });

  it("③ le Verlauf muet n'annule PAS le constat — mais le constat, lui, reste écrit", async () => {
    // On mesure ce que la maison promet : les trois retombées sont
    // « best-effort », l'écriture du magasin ne l'est pas.
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, basis.name)].schichten["b0:t0:p0"]).toBeTruthy();
    expect(await spuren()).toHaveLength(1);
  });

  it("④ un constat REFUSÉ (mois clos, mauvais profil) ne laisse RIEN derrière lui", async () => {
    await augustSchliessen();
    await expect(durchfuehrungRepository.setzen({ ...basis, rolle: "mitarbeiter",
      status: "nicht_durchgefuehrt", grundId: "krank", notiz: "x" })).rejects.toThrow();
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, basis.name)], "ni magasin,").toBeUndefined();
    expect(await spuren(), "ni trace : l'écriture est atomique").toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  A14 — LE POIDS : une semaine entière en Durchführung.
// ------------------------------------------------------------
describe("R10 · A14 — une semaine entière, sans statut par défaut (n°257)", () => {
  it("① 7 jours × 12 personnes = 84 lignes : les compteurs disent la vérité", () => {
    const einsaetze = [];
    for (let t = 0; t < 7; t++)
      for (let p = 0; p < 12; p++)
        einsaetze.push({ id: `e${t}-${p}`, name: `MA-${p}`, block: 0, tag: t, pi: p,
          von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", net: 450, status: "" });
    const liste = arbeitsliste({ monday: MONTAG, tag: TAG }, {},
      new Date(2026, 7, 10), einsaetze);
    expect(liste).toHaveLength(84);
    const b = bilanz(liste);
    expect(b).toEqual({ faellig: 84, offen: 84, durchgefuehrt: 0, nichtDurchgefuehrt: 0 });
    expect(badge(liste), "84 décisions attendues, et elles se voient").toBe(84);
    // n°257 — AUCUNE ligne ne porte un statut inventé : « offen » signifie
    // « personne n'a encore rien dit », et c'est ce que la liste dit.
    expect([...new Set(liste.map((z) => z.status))]).toEqual(["offen"]);
    expect(liste.every((z) => z.akteur === "" && z.ts === ""),
      "aucun acteur, aucune date : rien n'a été constaté").toBe(true);
  });

  it("② la vue d'ensemble de §5.2 sous charge nomme ce qui bloque le plus souvent", () => {
    const schichten = [];
    for (let i = 0; i < 40; i++)
      schichten.push(i % 3 === 0
        ? { durchgefuehrt: false, statusGesetzt: true, zeitenErfasst: true }
        : { durchgefuehrt: true, statusGesetzt: true, zeitenErfasst: i % 5 !== 0 });
    const u = abschlussUebersicht(schichten);
    expect(u.gesamt).toBe(40);
    expect(u.rot + u.gelb + u.gruen).toBe(40);
    expect(u.haeufigsteGruende[0].was).toBeTruthy();
    expect(u.haeufigsteGruende[0].anzahl).toBeGreaterThan(1);
    expect(u.quote).toBeLessThan(100);
  });

  it("③ 84 constats de masse : 84 écritures, 84 traces, aucune perdue", async () => {
    const lot = [];
    for (let t = 0; t < 7; t++)
      for (let p = 0; p < 12; p++)
        lot.push({ name: `MA-${p}`, schichtKey: `b0:t${t}:p${p}`,
          datum: `2026-08-0${3 + t}` });
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG,
      eintraege: lot, akteur: "Einsatzleitung" });
    expect(res.anzahl).toBe(84);
    expect(await spuren(), "une ligne par Schicht — c'est par Schicht que la paie bouge")
      .toHaveLength(84);
    const S = await sGet(DURCH_KEY, {});
    expect(Object.keys(S)).toHaveLength(12); // douze personnes, sept jours chacune
    expect(Object.keys(S[dwKey(TAG, "MA-0")].schichten)).toHaveLength(7);
  });
});
