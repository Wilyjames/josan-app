// ============================================================
//  DÉCISION 38 du 06.09.2026 (ENTSCHEIDUNGEN-26-2026-09-05.md, § « Décisions
//  32 à 44 ») — mot pour mot :
//
//    « 38 | La Meldung du Sakra (S05) — marquer un absent depuis le téléphone
//      | TRACE OUI (n°158), MOTIF FACULTATIF : chaque Meldung laisse une ligne
//      de Verlauf (qui, quand, qui est absent) ; le motif reste à
//      l'Einsatzleitung. »
//
//  CE QUI ÉTAIT MESURÉ (S05, KONF2 ④, 05.09 au soir). Le pointage du Sakra
//  (« ⭐ Team melden (Sakra) », l'écran du Mitarbeiter) écrivait la MÊME case
//  que la Präsenz-Kontrolle — `anwesen[tag_bi_d_pi]` — et RIEN d'autre : pas
//  une ligne de journal. Un fait qui commande la paie (Piotr absent le
//  vendredi à 05:55) n'avait ni auteur, ni heure, ni nom au Verlauf, et
//  personne ne pouvait dire une semaine plus tard qui l'avait déclaré. La
//  garde n°158 — « kein Akt ohne Spur » — s'arrêtait à cette porte.
//
//  CE QUE CE BANC MESURE, banc n°158 : il n'ouvre pas la source pour juger le
//  fond. Il APPELLE la porte réelle du dépôt (`durchfuehrungRepository`), sur
//  le magasin en mémoire, puis relit le journal par son LECTEUR d'écran
//  (`verlaufListe`) et y cherche la ligne : domaine, action, auteur, heure,
//  et le nom de l'homme qui manque.
//
//  ET LES DEUX MOITIÉS DE LA DÉCISION, chacune à sa place :
//   · le motif est FACULTATIF ici — le Sakra constate, il ne qualifie pas —
//     tandis que `praesenzGrundFehler`, la porte de l'Einsatzleitung, garde
//     son Pflicht intact ;
//   · la qualification déjà écrite (« abwesend · Krank (AU) ») n'est JAMAIS
//     effacée par la Meldung (réparé le 05.09 — le banc se resserre ici en
//     jugeant la règle par sa FONCTION, plus par le seul texte de l'écran).
//
//  Aucun réseau : magasin en mémoire (MEM/DEMO de lib/storage.js).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe, EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { durchfuehrungRepository } from "../repository.js";
import { sakraGrund, anwesenVorher, praesenzGrundFehler, praesenzWortlaut,
  SAKRA_MELDUNG_AKTION } from "../logic.js";
import { AKTION_LABEL, aktionLabel } from "../../verlauf/aktionen.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle()
  .replace(/\r\n/g, "\n");
// ============================================================
//  29.09.2026 · Z4 — LA FENÊTRE SE FERME SUR UNE BORNE, PLUS SUR UN NOMBRE.
//
//  Elle comptait 3 400 caractères depuis le titre du bloc. Ce nombre n'a
//  jamais décrit le bloc : il décrivait sa longueur le jour où quelqu'un l'a
//  mesurée. Huit lignes de commentaire ajoutées dans le bloc (le troisième
//  argument de `mutiereAnwesen`, qui donne enfin son équipe et son jour à
//  `sakraFehler`) ont poussé l'appel à `sakraMeldung` HORS du cadre, et le
//  banc a rougi sur un code juste. Une fenêtre trop courte ne prouve rien :
//  elle interdit d'écrire un mot de plus dans le bloc qu'elle surveille.
//
//  Les deux bornes sont désormais des ANCRES du fichier : le titre du bloc,
//  et le premier élément qui le suit à l'écran (le Leistungsnachweis, qui
//  porte son `data-testid`). Le cadre suit donc le bloc quand il grandit.
//
//  ET LES DEUX SONT VÉRIFIÉES. `indexOf` rend -1 quand il ne trouve pas, et
//  `slice(a, -1)` ne rend pas « rien » : il rend TOUT LE FICHIER moins un
//  caractère. Une borne disparue transformerait ce banc en un vert qui lit
//  seize mille lignes et trouve forcément ce qu'il cherche
//  [[un-pass-qui-commente-le-desastre]]. On refuse au lieu de mesurer faux.
// ============================================================
const TEAM_VON = APP.indexOf("Team melden (Sakra):");
const TEAM_BIS = APP.indexOf('data-testid="mc-ln-nachweis"', TEAM_VON);
if (TEAM_VON < 0 || TEAM_BIS <= TEAM_VON) {
  throw new Error("Bloc « Team melden (Sakra) » introuvable dans App.jsx : "
    + `début=${TEAM_VON}, fin=${TEAM_BIS}. Le banc refuse de mesurer une fenêtre fausse.`);
}
/** Le bloc « ⭐ Team melden (Sakra) » seul — on ne juge pas le reste de l'écran. */
const TEAM = APP.slice(TEAM_VON, TEAM_BIS);

const WOCHE = "P-E38-WOCHE";
const SAKRA = "P-E38 Kevin Braun";
const FEHLT = "P-E38 Piotr Kowal";
const DATUM = "2026-09-11";

/** La Meldung telle que le téléphone l'envoie : la case, l'absent, le Sakra. */
const melden = (status, vorher = null) => durchfuehrungRepository.sakraMeldung({
  weekTag: WOCHE, bi: 0, d: 4, pi: 2, schichtDatum: DATUM,
  baustelle: "BS-KETTE-NORD", name: FEHLT, melder: SAKRA, status, vorher });

const zeilen = async () => (await verlaufListe("durchfuehrung"))
  .filter((e) => e.aktion === SAKRA_MELDUNG_AKTION);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
});

// ============================================================
//  ① LA TRACE — QUI A MELDÉ, QUAND, QUI EST ABSENT.
// ============================================================
describe("décision 38 ① — chaque Meldung du Sakra laisse sa ligne (n°158)", () => {
  it("la porte écrit au journal universel, et le lecteur d'écran la retrouve", async () => {
    const r = await melden("abwesend");
    expect(r, "la porte confirme le geste").toBeTruthy();
    expect(MEM[EVENTLOG_KEY], "le journal universel n'a pas été touché").toBeTruthy();

    const [e, ...reste] = await zeilen();
    expect(e, "aucune ligne « durchfuehrung · praesenz_sakra_gemeldet »").toBeTruthy();
    expect(reste, "une Meldung, une ligne — jamais deux").toHaveLength(0);
    // QUI A MELDÉ — n°159 : une personne, jamais un rôle.
    expect(e.akteur).toBe(SAKRA);
    // QUAND — l'horodatage du journal, et le jour de la Schicht dans la réf.
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.ref.schichtDatum).toBe(DATUM);
    // QUI EST ABSENT — le nom, et la case exacte du plan.
    expect(e.ref.name).toBe(FEHLT);
    expect(e.ref).toMatchObject({ tag: WOCHE, bi: 0, d: 4, pi: 2, baustelle: "BS-KETTE-NORD" });
    // …et ce que le journal raconte : un avant, un après.
    expect(e.vorher).toBe("—");
    expect(e.nachher).toBe("abwesend");
    expect(e.details).toMatchObject({ was: "anwesenheit", status: "abwesend", von: "sakra" });
  });

  it("le code neuf a son libellé ALLEMAND, et il passe par tt()", () => {
    expect(SAKRA_MELDUNG_AKTION).toBe("praesenz_sakra_gemeldet");
    expect(AKTION_LABEL[SAKRA_MELDUNG_AKTION]).toBe("Anwesenheit vom Sakra gemeldet");
    // Une fausse traduction : elle prouve que la chaîne EST passée par tt().
    expect(aktionLabel(SAKRA_MELDUNG_AKTION, (s) => (s ? `[xx]${s}` : s)))
      .toBe("[xx]Anwesenheit vom Sakra gemeldet");
  });

  it("un clic SANS EFFET n'archive rien — on ne journalise pas un doigt qui se repose", async () => {
    await melden("abwesend");
    expect(await zeilen()).toHaveLength(1);
    // Le même bouton, le même état : rien n'a bougé, rien ne se dit.
    const r = await melden("abwesend", { st: "abwesend", grund: null });
    expect(r).toBeNull();
    expect(await zeilen()).toHaveLength(1);
    // …mais le passage à « anwesend », lui, est un fait, et il se dit.
    await melden("anwesend", { st: "abwesend", grund: null });
    expect(await zeilen()).toHaveLength(2);
  });

  it("une porte qui ne sait pas de QUI on parle n'écrit rien du tout", async () => {
    expect(await melden("abwesend", null)).toBeTruthy();
    const avant = (await zeilen()).length;
    expect(await durchfuehrungRepository.sakraMeldung({ weekTag: WOCHE, bi: 0, d: 4,
      name: "", melder: SAKRA, status: "abwesend" })).toBeNull();
    expect(await durchfuehrungRepository.sakraMeldung({ weekTag: WOCHE, bi: 0, d: 4,
      name: FEHLT, melder: SAKRA, status: "" })).toBeNull();
    expect(await durchfuehrungRepository.sakraMeldung()).toBeNull();
    expect(await zeilen()).toHaveLength(avant);
  });
});

// ============================================================
//  ② LE MOTIF EST FACULTATIF ICI — ET PFLICHT CHEZ L'EINSATZLEITUNG.
// ============================================================
describe("décision 38 ② — le motif reste à l'Einsatzleitung", () => {
  it("le Sakra déclare un absent SANS motif, et le geste passe", async () => {
    const r = await melden("abwesend");
    expect(r.st).toBe("abwesend");
    expect(r.grund, "aucun motif demandé au téléphone").toBeNull();
    const [e] = await zeilen();
    // Le journal ne range pas un motif vide : la colonne 💬 reste muette,
    // parce qu'il n'y a rien à y lire — et non parce qu'on l'a perdu.
    expect(e.grund ?? null).toBeNull();
  });

  it("…et la porte de l'Einsatzleitung, elle, exige toujours le sien", () => {
    // Les deux régimes coexistent, et c'est la décision : le Sakra CONSTATE,
    // l'Einsatzleitung QUALIFIE. Désarmer celle-ci serait perdre S05.
    expect(praesenzGrundFehler("abwesend", "")).toBeTruthy();
    expect(praesenzGrundFehler("abwesend", "unentschuldigt · nicht erschienen")).toBe("");
    expect(praesenzGrundFehler("anwesend", "")).toBe("");
  });

  it("l'écran du téléphone ne pose AUCUNE question avant de meldre", () => {
    // « pas de frage pflicht sur le téléphone » : le bloc du Sakra n'ouvre
    // aucune boîte de dialogue — il pointe, et la porte trace.
    expect(TEAM).not.toMatch(/frage\(/);
    expect(TEAM).not.toMatch(/pflicht:\s*true/);
  });
});

// ============================================================
//  ③ LA QUALIFICATION N'EST JAMAIS EFFACÉE PAR LA MELDUNG.
// ============================================================
describe("décision 38 ③ — « abwesend · Krank (AU) » survit au pointage du Sakra", () => {
  const QUALI = { st: "abwesend", grund: "Krank (AU)" };

  it("l'homme reste absent : le motif de l'Einsatzleitung est reconduit, pas écrasé", async () => {
    const r = await melden("abwesend", QUALI);
    // Le clic ne change ni l'état ni le motif : rien à archiver, et surtout
    // rien à effacer — c'est le fond du défaut réparé le 05.09.
    expect(r).toBeNull();
    expect(sakraGrund("abwesend", QUALI)).toBe("Krank (AU)");
  });

  it("il est déclaré PRÉSENT : le motif tombe — il n'y a plus d'absence à motiver", async () => {
    const r = await melden("anwesend", QUALI);
    expect(r.grund).toBeNull();
    const [e] = await zeilen();
    // L'AVANT garde les DEUX faits : l'état ET sa qualification (S05, 09:34).
    expect(e.vorher).toBe("abwesend · Krank (AU)");
    expect(e.nachher).toBe("anwesend");
    expect(e.vorher).not.toBe(e.nachher);
  });

  it("la règle est la MÊME arithmétique que la ligne de l'écran — une seule autorité", () => {
    // L'écran écrit `grund:(s==="abwesend"&&vorher2&&vorher2.grund)||null` ;
    // la porte du journal lit `sakraGrund`. Les deux doivent dire pareil sur
    // les quatre formes que `state:anwesen` porte réellement.
    const wieDerBildschirm = (s, alt) => (s === "abwesend" && alt && alt.grund) || null;
    const faelle = [["abwesend", QUALI], ["anwesend", QUALI],
      ["abwesend", null], ["abwesend", { st: "abwesend", grund: "" }]];
    for (const [s, alt] of faelle)
      expect(sakraGrund(s, alt), `${s} / ${JSON.stringify(alt)}`)
        .toBe(wieDerBildschirm(s, alt) || null);
    // Et l'écran porte toujours cette ligne-là : le pin de S05 ne se désarme pas.
    expect(TEAM).toMatch(/grund:\(s==="abwesend"&&vorher2&&vorher2\.grund\)\|\|null/);
    expect(TEAM).toMatch(/von:"sakra"/);
  });

  it("une ancienne entrée en CHAÎNE nue ne fait pas tomber la porte", async () => {
    // `state:anwesen` porte encore des valeurs d'avant S05 : une chaîne, pas
    // un objet. Elle n'a pas de motif — elle ne doit rien casser non plus.
    expect(anwesenVorher("abwesend")).toEqual({ status: "abwesend", grund: "" });
    expect(anwesenVorher(null)).toEqual({ status: "", grund: "" });
    expect(sakraGrund("abwesend", "abwesend")).toBeNull();
    // Le même bouton sur une entrée ancienne : rien n'a bougé, donc rien ne
    // s'écrit. C'est ce que l'écran perdait en réduisant l'avant à `vorher2`
    // (null pour une chaîne) : la porte y aurait vu « — → abwesend », un
    // faux acte, et un faux avant dans le journal.
    expect(await melden("abwesend", "abwesend")).toBeNull();
    expect(await zeilen(), "un doigt qui se repose n'archive rien").toHaveLength(0);
    const r = await melden("anwesend", "abwesend");
    expect(r.st).toBe("anwesend");
    const [e, ...reste] = await zeilen();
    expect(reste).toHaveLength(0);
    expect(e.vorher).toBe(praesenzWortlaut("abwesend", ""));
  });
});

// ============================================================
//  ④ L'ÉCRAN APPELLE BIEN LA PORTE — sinon la trace n'existe qu'au banc.
// ============================================================
describe("décision 38 ④ — le téléphone appelle la porte du dépôt", () => {
  it("le bloc du Sakra appelle `sakraMeldung`, avec la case, l'absent et le melder", () => {
    expect(TEAM).toMatch(/durchfuehrungRepository\.sakraMeldung\(\{/);
    // L'AVANT part BRUT (`a2`), jamais réduit : `vorher2` jette les entrées
    // d'avant S05 — une chaîne nue — et la porte y lirait un avant vide.
    expect(TEAM).toMatch(/name:k2\.name,melder:name,status:s,vorher:a2\}\)/);
    expect(TEAM).not.toMatch(/status:s,vorher:vorher2/);
    // …et un journal muet ne reprend pas son geste au Sakra (best-effort).
    expect(TEAM).toMatch(/\.catch\(err=>console\.warn\("\[ma\] Sakra-Meldung",err\)\)/);
  });

  it("l'écran importe la porte — la règle ne se recopie pas dans le JSX", () => {
    expect(APP).toMatch(
      /import \{ durchfuehrungRepository \} from "\.\.\/modules\/durchfuehrung\/repository\.js";/);
  });

  it("la Meldung écrit toujours la MÊME case que la Präsenz-Kontrolle", () => {
    // `praesenzVergleich` lit `anwesen[tag_bi_d_pi]` = `e.id` ; le Sakra écrit
    // `anwesen[k2.id]`. Une seule et même case — c'est ce qui rend le motif
    // de l'Einsatzleitung effaçable, et donc ce qu'il fallait protéger.
    // 24.09 (n°449) : la plume s'appelle `mutiereAnwesen` et pose UNE entrée
    // par la file de `state:anwesen` — la CASE, elle, n'a pas bougé d'un octet.
    expect(TEAM).toMatch(/mutiereAnwesen\(k2\.id,\{/);
    expect(TEAM).toMatch(/if\(nurLesen\)return sperrHinweis\(\);/);
  });
});
