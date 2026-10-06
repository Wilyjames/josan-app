// ============================================================
//  05.09.2026 · S33 — LA BRANCHE WOCHENPLAN DE LA CASCADE DE L'AUSTRITT.
//
//  CE QUE LE SCÉNARIO EXIGE (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S33,
//  tableau d'impact, verbatim) :
//
//    | Wochenplan | trois cases vidées, les autres intactes |
//      Kasten B-A2-03, KW40 | Lu/Ma/Me vides ; Do/Fr des autres inchangés |
//    | Verlauf | une entrée par conséquence, jamais une seule ligne
//      fourre-tout | `aus_schicht_entfernt` ×3 |
//
//  et, dans le même tableau, la contrainte qui interdit la solution facile :
//
//    | Lohn | la ligne orpheline garde son nom et son montant |
//      Lohn 09/2026 | « Grzegorz Wójcik », 62,50 h, montant inchangé |
//
//  CE QUI ÉTAIT MESURÉ. Rien. Le correcteur de S33 (04.09) a construit trois
//  branches — Fahrgemeinschaft, Unterkunft, Material — et rendu la quatrième
//  en `offen`, mot pour mot : « la branche WOCHENPLAN ("trois cases KW40
//  vidées, Lu/Ma/Me") n'existe toujours pas … y toucher demande une porte
//  propre côté einsatzsteuerung, pas un Edit dans le composant. C'est le
//  prochain morceau de S33. » Un homme retiré du Datencenter restait donc
//  planifié : son nom tenait des Schichten futures, la Bestätigung les
//  réclamait, et l'Einsatzleitung ne voyait aucun poste à repourvoir.
//
//  LA PORTE EST PURE — elle répond, l'écran applique et trace. Ce banc la
//  mesure sur des semaines dépliées réelles, et vérifie surtout ce qu'elle
//  NE FAIT PAS : le passé, la colonne `abgerechnet`, le poste, l'homonyme.
// ============================================================
import { describe, it, expect } from "vitest";
import { austrittSchichten, austrittZelleLeeren, AUSTRITT_PLAN_GRUND,
  leereZeile, zeileSichtbarAmTag } from "../logic.js";
import { packWeek, unpackWeek, emptyBlock, weekEinsaetze } from "../../../lib/woche.js";

const GRZEGORZ = "Grzegorz Wójcik";
const ID = "p-a2-ma2";
const DORIAN = "Dorian Frei";
const STICHTAG = "2026-09-21";   // lundi 21.09.2026, 17 h 30 — le clic

/** Une semaine dépliée, un Kasten, une ligne par homme. */
function woche(tag, montag, zellen) {
  const b = { ...emptyBlock(), titles: Array(7).fill("B-A2-03") };
  const zeilen = new Map();
  for (const z of zellen) {
    if (!zeilen.has(z.pi)) zeilen.set(z.pi, leereZeile());
    const zelle = zeilen.get(z.pi).perDay[z.tag];
    zelle.gemeldet = z.gemeldet || "";
    zelle.maId = z.maId || "";
    zelle.funktion = z.funktion || "100 SI";
    if (z.abgerechnet) zelle.abgerechnet = z.abgerechnet;
    if (z.auto) zelle.auto = z.auto;
    b.days[z.tag].uhrzeit = "07:00-15:00";
  }
  b.pers = [...zeilen.keys()].sort((a, c) => a - c).map((k) => zeilen.get(k));
  return { tag, monday: montag, blocks: [b] };
}

// KW39 : lundi 21.09 (le jour du départ) — travaillé, il reste.
const KW39 = () => woche("21.09-27.09.26", "2026-09-21T00:00:00.000Z", [
  { pi: 0, tag: 0, gemeldet: GRZEGORZ, maId: ID },
  { pi: 1, tag: 0, gemeldet: DORIAN, maId: "p-a2-ma4" },
]);
// KW40 : Lu/Ma/Me pour Grzegorz, Do/Fr pour Dorian — le cœur du scénario.
const KW40 = () => woche("28.09-04.10.26", "2026-09-28T00:00:00.000Z", [
  { pi: 0, tag: 0, gemeldet: GRZEGORZ, maId: ID, auto: "x" },
  { pi: 0, tag: 1, gemeldet: GRZEGORZ, maId: ID },
  { pi: 0, tag: 2, gemeldet: GRZEGORZ, maId: ID, funktion: "150 SA" },
  { pi: 1, tag: 3, gemeldet: DORIAN, maId: "p-a2-ma4" },
  { pi: 1, tag: 4, gemeldet: DORIAN, maId: "p-a2-ma4" },
]);
const plan = (weeks = [KW39(), KW40()], opt = {}) =>
  austrittSchichten(weeks, { name: GRZEGORZ, maId: ID, stichtag: STICHTAG, ...opt });

describe("S33 · ce qu'un Austritt emporte au Wochenplan, et ce qu'il laisse", () => {
  it("① LES TROIS CASES KW40, et elles seules", () => {
    const r = plan();
    expect(r.entfernen).toHaveLength(3);
    expect(r.entfernen.map((e) => [e.weekTag, e.tag]),
      "Lu/Ma/Me de KW40 — le tableau d'impact, à la case près")
      .toEqual([["28.09-04.10.26", 0], ["28.09-04.10.26", 1], ["28.09-04.10.26", 2]]);
    expect(r.entfernen.map((e) => e.datum))
      .toEqual(["2026-09-28", "2026-09-29", "2026-09-30"]);
    // Chaque conséquence se NOMME : de quoi écrire sa ligne de Verlauf.
    expect(r.entfernen[2]).toMatchObject({ baustelle: "B-A2-03", funktion: "150 SA", name: GRZEGORZ });
  });

  it("② LE PASSÉ RESTE — sinon les 62,50 h de septembre disparaîtraient", () => {
    const r = plan();
    expect(r.behalten.map((e) => e.datum),
      "le jour du départ est travaillé : il lui appartient").toEqual(["2026-09-21"]);
    expect(r.entfernen.every((e) => e.datum > STICHTAG),
      "signature d'échec : une ligne de paie qui devient 0,00 €").toBe(true);
  });

  it("③ le voisin n'est jamais touché", () => {
    const r = plan();
    // Le rapport ne parle QUE de celui qui part : le voisin n'y figure ni
    // dans `entfernen`, ni dans `behalten`, ni dans `gesperrt`. Ce n'est pas
    // un oubli — un rapport qui listerait les cases des autres invite à les
    // toucher.
    for (const liste of [r.entfernen, r.behalten, r.gesperrt])
      expect(liste.some((e) => e.name === DORIAN)).toBe(false);
    // Et après application, ses cases sont là, mot pour mot.
    const w = KW40();
    for (const e of austrittSchichten([w], { name: GRZEGORZ, maId: ID, stichtag: STICHTAG }).entfernen)
      austrittZelleLeeren(w, e);
    expect(w.blocks[0].pers[1].perDay[3].gemeldet).toBe(DORIAN);
    expect(w.blocks[0].pers[1].perDay[4].gemeldet).toBe(DORIAN);
  });

  it("④ HOMONYMES : l'identifiant tranche, jamais le nom seul", () => {
    const w = woche("28.09-04.10.26", "2026-09-28T00:00:00.000Z", [
      { pi: 0, tag: 0, gemeldet: GRZEGORZ, maId: ID },
      { pi: 1, tag: 0, gemeldet: GRZEGORZ, maId: "p-a2-zwilling" },
    ]);
    const r = austrittSchichten([w], { name: GRZEGORZ, maId: ID, stichtag: STICHTAG });
    expect(r.entfernen.map((e) => e.pi), "seul le vrai partant s'en va").toEqual([0]);
  });

  it("⑤ …et une cellule ANCIENNE, sans identifiant, se lit par le nom", () => {
    const w = woche("28.09-04.10.26", "2026-09-28T00:00:00.000Z", [
      { pi: 0, tag: 0, gemeldet: "grzegorz  wójcik" },   // casse et espaces : n°320
    ]);
    const r = austrittSchichten([w], { name: GRZEGORZ, maId: ID, stichtag: STICHTAG });
    expect(r.entfernen).toHaveLength(1);
  });

  it("⑥ SANS STICHTAG, la porte ne vide RIEN", () => {
    expect(plan([KW39(), KW40()], { stichtag: "" }).entfernen,
      "on ne purge pas un plan sur une date qu'on ne connaît pas").toEqual([]);
    expect(austrittSchichten([KW40()], { name: "", maId: "", stichtag: STICHTAG }).entfernen)
      .toEqual([]);
    expect(austrittSchichten(null, { name: GRZEGORZ, maId: ID, stichtag: STICHTAG }).entfernen)
      .toEqual([]);
  });

  it("⑦ un mois clos ne se touche jamais — il est NOMMÉ, pas silencieusement sauté", () => {
    const r = plan([KW40()], { gesperrt: (d) => d.startsWith("2026-09") });
    expect(r.entfernen.map((e) => e.datum), "octobre reste vide ici — tout KW40 est en septembre")
      .toEqual([]);
    expect(r.gesperrt).toHaveLength(3);
  });

  it("⑧ APPLIQUÉ : la case se vide, le POSTE reste ouvert", () => {
    const w = KW40();
    const r = austrittSchichten([w], { name: GRZEGORZ, maId: ID, stichtag: STICHTAG });
    for (const e of r.entfernen) expect(austrittZelleLeeren(w, e)).toBe(true);
    const z = w.blocks[0].pers[0].perDay[2];
    expect(z.gemeldet, "le nom s'en va").toBe("");
    expect(z.maId, "et son identifiant avec lui").toBe("");
    expect(w.blocks[0].pers[0].perDay[0].auto, "la case « mit Auto » aussi").toBe("");
    expect(z.funktion, "le poste reste à repourvoir — doctrine de `dupB`").toBe("150 SA");
    expect(zeileSichtbarAmTag(z), "la ligne reste visible : il y a du travail à faire").toBe(true);
    // Et l'homme n'est plus planifié nulle part après son départ.
    expect(weekEinsaetze(w).some((e) => e.name === GRZEGORZ)).toBe(false);
    expect(weekEinsaetze(w).filter((e) => e.name === DORIAN), "les Do/Fr du voisin").toHaveLength(2);
  });

  // 07.10.2026 · Wortlaut 378 — « Austritt : Oui, les deux colonnes ». La
  // règle ⑨ d'origine (« abgerechnet ne se touche pas, c'est un fait
  // d'argent ») est renversée pour les cases APRÈS le Stichtag : personne ne
  // les a travaillées ni facturées, et « abgerechnet als » est l'homme qui va
  // au chantier (376). Le jour du départ et ceux d'avant restent (② et ③).
  it("⑨ (Wortlaut 378) l'homme parti quitte AUSSI la colonne « abgerechnet als »", () => {
    const w = woche("28.09-04.10.26", "2026-09-28T00:00:00.000Z", [
      { pi: 0, tag: 3, gemeldet: DORIAN, abgerechnet: GRZEGORZ, auto: "x" },
    ]);
    const r = austrittSchichten([w], { name: GRZEGORZ, maId: ID, stichtag: STICHTAG });
    expect(r.entfernen.length, "trouvé par sa colonne « abgerechnet als »").toBe(1);
    expect(r.entfernen[0].spalten).toEqual(["abgerechnet"]);
    expect(r.entfernen[0].name).toBe(GRZEGORZ);
    expect(austrittZelleLeeren(w, r.entfernen[0])).toBe(true);
    const z = w.blocks[0].pers[0].perDay[3];
    expect(z.abgerechnet, "son nom part").toBe("");
    expect(z.gemeldet, "le nom annoncé reste, il redevient l'homme qui part").toBe(DORIAN);
    expect(z.auto, "la voiture était celle de l'homme parti").toBe("");
  });

  it("⑨bis (Wortlaut 378) retirer « gemeldet als » sous l'abgerechnet d'un autre ne lui ôte pas sa voiture", () => {
    const w = woche("28.09-04.10.26", "2026-09-28T00:00:00.000Z", [
      { pi: 0, tag: 3, gemeldet: GRZEGORZ, maId: ID, abgerechnet: DORIAN, auto: "x" },
    ]);
    const r = austrittSchichten([w], { name: GRZEGORZ, maId: ID, stichtag: STICHTAG });
    expect(r.entfernen[0].spalten).toEqual(["gemeldet"]);
    austrittZelleLeeren(w, r.entfernen[0]);
    const z = w.blocks[0].pers[0].perDay[3];
    expect(z.gemeldet).toBe("");
    expect(z.abgerechnet).toBe(DORIAN);
    expect(z.auto, "la voiture est celle de Dorian, qui part toujours").toBe("x");
  });

  it("⑨ter le jour du départ garde l'homme dans les deux colonnes", () => {
    const w = woche("21.09-27.09.26", "2026-09-21T00:00:00.000Z", [
      { pi: 0, tag: 0, gemeldet: GRZEGORZ, maId: ID, abgerechnet: GRZEGORZ },
    ]);
    const r = austrittSchichten([w], { name: GRZEGORZ, maId: ID, stichtag: STICHTAG });
    expect(r.entfernen).toEqual([]);
    expect(r.behalten.length).toBe(1);
    expect(w.blocks[0].pers[0].perDay[0].abgerechnet).toBe(GRZEGORZ);
  });

  it("⑩ IDEMPOTENT — un second passage ne trouve plus rien à faire", () => {
    const w = KW40();
    const r1 = austrittSchichten([w], { name: GRZEGORZ, maId: ID, stichtag: STICHTAG });
    for (const e of r1.entfernen) austrittZelleLeeren(w, e);
    const r2 = austrittSchichten([w], { name: GRZEGORZ, maId: ID, stichtag: STICHTAG });
    expect(r2.entfernen, "bord (1) de S33 : un second clic ne détruit pas un deuxième homme")
      .toEqual([]);
    expect(austrittZelleLeeren(w, r1.entfernen[0]), "et l'application non plus").toBe(false);
    // Une case qui ne désigne personne : rien n'est détruit (bord (3)).
    expect(austrittZelleLeeren(w, { block: 9, tag: 0, pi: 0 })).toBe(false);
  });

  it("⑪ la semaine vidée se relit sans perte — l'aller-retour du magasin", () => {
    const w = KW40();
    const r = austrittSchichten([w], { name: GRZEGORZ, maId: ID, stichtag: STICHTAG });
    for (const e of r.entfernen) austrittZelleLeeren(w, e);
    const relu = unpackWeek(packWeek(w));
    expect(relu.blocks[0].pers[0].perDay[2].funktion).toBe("150 SA");
    expect(relu.blocks[0].pers[0].perDay[2].gemeldet).toBe("");
    expect(relu.blocks[0].pers[1].perDay[3].gemeldet, "les Do/Fr du voisin, intacts").toBe(DORIAN);
  });

  it("⑫ le motif de la cascade a UN mot, et il nomme le fait", () => {
    expect(AUSTRITT_PLAN_GRUND).toBe("Mitarbeiter wurde aus dem Datencenter entfernt");
  });
});
