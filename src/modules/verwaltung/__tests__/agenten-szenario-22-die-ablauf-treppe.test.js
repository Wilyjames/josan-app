// ============================================================
//  05.09.2026 · S22 « DIE ABLAUF-TREPPE : 60, 30, 7 TAGE »
//
//  MESURE A L'ECRAN (S22, remesure du 05.09, voie2) — UNE cellule ROUGE :
//  le scenario attend TROIS franchissements datés pour le Sicherungsposten-
//  Schein d'Adem Kılıç (échéance 30.09.2026) — le 01.08 (J-60), le 31.08
//  (J-30) et le 23.09 (J-7). Le mesureur a lu, à l'écran, deux paliers et
//  deux seulement : « LÄUFT AB · 30 TAGE » puis « … · 7 TAGE ».
//
//  DIAGNOSTIC. Le mécanisme n'était pas le fautif : `warnStufe` rend depuis
//  le 03.09 (R07·A4) le palier ATTEINT pour un nombre quelconque de seuils,
//  `dokumentAblaufMelden` fait sonner UNE cloche par palier (identifiant
//  déterministe, jamais deux fois), et `state:verwaltung` porte `warnungTage`
//  sur CHAQUE type depuis l'origine. Ce qui manquait était la MAIN : le
//  formulaire du registre des Dokumenttypen n'offrait que Name / Kategorie /
//  Pflicht. Aucun écran de la maison n'écrivait jamais `warnungTage` — donc
//  tout type naissait et mourait à [30, 7], et la marche des 60 jours était
//  injoignable en exploitation. Un réglage qu'aucune main ne peut poser
//  n'existe pas.
//
//  REPARE : `warnungTageParsen` / `warnungTageText` (logic, la grammaire du
//  champ), le champ « Warnung (Tage vor Ablauf) » + la colonne du registre
//  (VerwaltungBereich), la normalisation et la trace à la porte
//  (`dokumentTypSpeichern`).
//
//  Tout par les PORTES REELLES, sur le magasin en mémoire (MEM / setDemo).
//  Prefixes P-KETTE : aucun des 66 Mitarbeiter reels n'est acteur ici.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { warnungTageParsen, warnungTageText, warnStufe, WARNUNG_STANDARD } from "../logic.js";

const MA = [{ id: "P-KETTE-S22-ma", name: "P-KETTE-S22, Adem" }];
const VERW = { art: "dispo", drole: "verwaltung" };
// On ne compte JAMAIS « toutes les cloches » : seulement celles de CE
// document — leur identifiant est déterministe, donc retrouvable.
const glocken = async (dokId) => (await notificationsRepository.list(VERW))
  .filter((m) => String(m.id || "").startsWith(`dok-ablauf:${dokId}:`));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  ① LA GRAMMAIRE DU CHAMP — DU TEXTE D'UNE MAIN VERS LES SEUILS
// ============================================================
describe("S22 ① — « 60, 30, 7 » tapé à l'écran devient trois marches", () => {
  it("lit la virgule, l'espace, le point-virgule, la barre — tout séparateur", () => {
    expect(warnungTageParsen("60, 30, 7")).toEqual([60, 30, 7]);
    expect(warnungTageParsen("60/30/7")).toEqual([60, 30, 7]);
    expect(warnungTageParsen("60 30 7")).toEqual([60, 30, 7]);
    expect(warnungTageParsen("60;30;7 Tage")).toEqual([60, 30, 7]);
  });

  it("range du plus large au plus serré, sans doublon — l'ordre de la saisie n'engage personne", () => {
    expect(warnungTageParsen("7, 60, 30, 30, 7")).toEqual([60, 30, 7]);
  });

  it("refuse ce qui n'est pas une marche : 0, le négatif, l'absurde, le vide", () => {
    expect(warnungTageParsen("0")).toEqual([]);
    expect(warnungTageParsen("-5")).toEqual([5]);          // le signe n'est pas un chiffre
    expect(warnungTageParsen("99999")).toEqual([]);        // au-delà de dix ans
    expect(warnungTageParsen("")).toEqual([]);
    expect(warnungTageParsen(null)).toEqual([]);
    expect(warnungTageParsen("bald")).toEqual([]);
  });

  it("accepte aussi un tableau déjà écrit — le magasin se relit sans se salir", () => {
    expect(warnungTageParsen([7, 30, 60])).toEqual([60, 30, 7]);
  });

  it("le retour à l'écran est le texte de la saisie, et le vide montre la règle par défaut", () => {
    expect(warnungTageText([60, 30, 7])).toBe("60, 30, 7");
    expect(warnungTageText(null), "vide ≠ silence : l'écran montre 30, 7").toBe("30, 7");
    expect(warnungTageText([])).toBe(WARNUNG_STANDARD.join(", "));
  });
});

// ============================================================
//  ② LA PORTE ECRIT CE QUE LA MAIN A TAPE
// ============================================================
describe("S22 ② — la porte du registre accepte le texte et n'écrit que des entiers", () => {
  it("« 60, 30, 7 » saisi au formulaire est enregistré [60, 30, 7]", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-KETTE-S22 SiPO-Schein", kategorie: "schein", pflicht: true, warnungTage: "60, 30, 7" });
    expect(t.warnungTage).toEqual([60, 30, 7]);
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen.find((x) => x.id === t.id).warnungTage,
      "et c'est bien le magasin qui le porte, pas le retour de la porte").toEqual([60, 30, 7]);
  });

  it("champ laissé vide = la règle de la maison, jamais « aucune alerte »", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-KETTE-S22 leer", kategorie: "schein", warnungTage: "" });
    expect(t.warnungTage).toEqual(WARNUNG_STANDARD);
  });

  it("réenregistrer sans toucher au champ ne perd pas les marches déjà posées", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-KETTE-S22 stabil", kategorie: "schein", warnungTage: "60, 30, 7" });
    const t2 = await verwaltungRepository.dokumentTypSpeichern({
      ...t, name: "P-KETTE-S22 stabil (umbenannt)" });
    expect(t2.warnungTage).toEqual([60, 30, 7]);
  });

  it("la bascule Pflicht (n°402) ne rabote pas les marches", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-KETTE-S22 pflicht", kategorie: "schein", pflicht: false, warnungTage: "60, 30, 7" });
    const t2 = await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-KETTE-VW");
    expect(t2.pflicht).toBe(true);
    expect(t2.warnungTage).toEqual([60, 30, 7]);
  });
});

// ============================================================
//  ③ LA TRACE — CHANGER LES MARCHES CHANGE QUAND LA MAISON EST PREVENUE
// ============================================================
describe("S22 ③ — le changement de paliers laisse sa ligne au Verlauf (n°158)", () => {
  it("dit l'avant et l'après, en jours", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-KETTE-S22 spur", kategorie: "schein", warnungTage: "30, 7" });
    await verwaltungRepository.dokumentTypSpeichern({ ...t, warnungTage: "60, 30, 7", akteur: "P-KETTE-VW" });
    const zeilen = await verlaufListe("verwaltung");
    const l = zeilen.find((z) => z.aktion === "dokumenttyp_warnstufen_geaendert" && z.ref === t.id);
    expect(l, "une ligne nommée pour ce geste").toBeTruthy();
    expect(l.vorher).toBe("30, 7 Tage");
    expect(l.nachher).toBe("60, 30, 7 Tage");
    expect(l.details.warnungTage).toEqual([60, 30, 7]);
  });

  it("un simple renommage garde son ancien nom d'action — on ne renomme pas les gestes voisins", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-KETTE-S22 name", kategorie: "schein", warnungTage: "30, 7" });
    await verwaltungRepository.dokumentTypSpeichern({ ...t, name: "P-KETTE-S22 name 2" });
    const zeilen = await verlaufListe("verwaltung");
    expect(zeilen.some((z) => z.aktion === "dokumenttyp_geaendert" && z.ref === t.id)).toBe(true);
  });
});

// ============================================================
//  ④ L'ESCALIER DU SCENARIO, JOUE AUX TROIS DATES DU TERRAIN
//     Echeance 30.09.2026 → J-60 = 01.08, J-30 = 31.08, J-7 = 23.09.
// ============================================================
describe("S22 ④ — trois franchissements datés, trois cloches, jamais quatre", () => {
  async function boden() {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-KETTE-S22 T1 Sicherungsposten-Schein", kategorie: "schein",
      pflicht: true, warnungTage: "60, 30, 7" });
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-KETTE-S22-ma", typId: t.id, ablaufAm: "2026-09-30",
      pruefung: { status: "geprueft", wer: "P-KETTE-VW" } });
    return { t, d };
  }

  it("le 01.08 la marche des 60 jours est franchie — et elle sonne", async () => {
    const { d } = await boden();
    expect(warnStufe("2026-09-30", [60, 30, 7], new Date("2026-08-01T06:00:00"))).toBe(60);
    const r = await verwaltungRepository.dokumentAblaufMelden({
      mitarbeiter: MA, now: new Date("2026-08-01T06:00:00") });
    expect(r.gesendet).toBe(1);
    expect((await glocken(d.id)).length).toBe(1);
  });

  it("la veille du 01.08 rien ne sonne — un escalier ne se monte pas avant la marche", async () => {
    await boden();
    const r = await verwaltungRepository.dokumentAblaufMelden({
      mitarbeiter: MA, now: new Date("2026-07-31T06:00:00") });   // 61 jours
    expect(r.gesendet).toBe(0);
  });

  it("01.08 → 31.08 → 23.09 : trois cloches, une par marche, dans cet ordre", async () => {
    const { d } = await boden();
    for (const tag of ["2026-08-01", "2026-08-31", "2026-09-23"])
      await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date(tag + "T06:00:00") });
    const g = await glocken(d.id);
    expect(g.length, "60, 30 et 7 — jamais quatre").toBe(3);
    expect(g.map((m) => String(m.id).split(":").pop()).sort()).toEqual(["30", "60", "7"]);
  });

  it("les jours ENTRE deux marches ne sonnent pas — pas une cloche par jour", async () => {
    const { d } = await boden();
    for (const tag of ["2026-08-01", "2026-08-02", "2026-08-15", "2026-08-30"])
      await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date(tag + "T06:00:00") });
    expect((await glocken(d.id)).length, "un seul palier franchi, une seule cloche").toBe(1);
  });

  it("rejouer le 23.09 deux fois (bord du scénario) ne fait pas naître deux cloches", async () => {
    const { d } = await boden();
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-09-23T06:00:00") });
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-09-23T18:00:00") });
    expect((await glocken(d.id)).length).toBe(1);
  });

  it("le type resté à [30, 7] ne connaît QUE deux marches — la mesure du 05.09 était juste", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-KETTE-S22 zwei", kategorie: "schein", pflicht: true });
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-KETTE-S22-ma", typId: t.id, ablaufAm: "2026-09-30",
      pruefung: { status: "geprueft", wer: "P-KETTE-VW" } });
    for (const tag of ["2026-08-01", "2026-08-31", "2026-09-23"])
      await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date(tag + "T06:00:00") });
    expect((await glocken(d.id)).length,
      "sans réglage, 30 et 7 — c'est la valeur par défaut, plus une fatalité").toBe(2);
  });
});

// ============================================================
//  ⑤ L'ECRAN — LE CHAMP EXISTE, ET LE REGISTRE MONTRE LES MARCHES
// ============================================================
describe("S22 ⑤ — la main est à l'écran, pas seulement au magasin", () => {
  const src = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");

  it("le formulaire du registre porte le champ « Warnung (Tage vor Ablauf) »", () => {
    expect(src).toContain('data-testid="dokumenttyp-warnstufen"');
    expect(src).toContain('tt("Warnung (Tage vor Ablauf)")');
  });

  it("le champ part au magasin (il est dans le `form` que Speichern envoie)", () => {
    expect(src).toMatch(/setForm\(\{ \.\.\.form, warnungTage: e\.target\.value \}\)/);
  });

  it("ouvrir un type existant remplit le champ avec ses marches (✎), et « ＋ Typ » avec la règle", () => {
    expect(src).toMatch(/warnungTage: warnungTageText\(t\.warnungTage\)/);
    expect(src).toMatch(/warnungTage: warnungTageText\(null\)/);
  });

  it("le registre AFFICHE les marches de chaque type — on lit le réglage sans ouvrir le formulaire", () => {
    expect(src).toContain('data-testid={"dokumenttyp-stufen-" + t.id}');
  });
});
