// ============================================================
//  11.11.2026 · audit du domaine (mod-anschlaege) — LE TEXTE D'UN AUSHANG.
//
//  ① Un avis saisi sur plusieurs lignes partait en un seul pavé (`clean`
//     écrase tout blanc), alors que le champ est un <textarea> et que l'écran
//     le rend en `white-space:pre-wrap`.
//  ② ✎ rangeait le texte BRUT : une espace en fin de ligne valait changement
//     de fond et faisait tomber TOUTES les signatures.
//  ③ Le journal comptait comme « entwertet » des signatures déjà caduques, y
//     compris sur une correction qui ne touche pas le fond.
//  ④ ✎ rangeait la Zielgruppe en CHAÎNE (« sakra ») là où la création range
//     une liste : le Verlauf disait un changement de cible qui n'avait pas eu lieu.
//  ⑤ Le titre tiré du texte coupait un emoji en deux.
//  ⑥ Une entrée nulle dans le magasin blanchissait tous les écrans du Brett.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { anschlaegeRepository, ANSCHLAEGE_KEY, LESUNGEN_KEY } from "../repository.js";
import { alleAnschlaege, anschlaegeFuer, baueAnschlag, lesungenBilanz, migriereBrett } from "../logic.js";

const VON = { von: "Sabine Wagner", vonRolle: "master" };
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Sabine Wagner", rolle: "master" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

const erster = async () => (await sGet(ANSCHLAEGE_KEY, { items: [] })).items[0];
const journal = async (aktion) => (await verlaufListe()).filter((e) => e.aktion === aktion);

describe("① les sauts de ligne d'un Aushang restent", () => {
  it("cinq lignes saisies = les mêmes lignes rangées (au plus une ligne vide de suite)", async () => {
    await anschlaegeRepository.erstellen({ ...VON, titel: "Treffpunkt",
      text: "  Montag 07:00\r\nBetriebshof   Hanau \n\n\n\nHelm mitbringen\n" });
    expect((await erster()).text).toBe("Montag 07:00\nBetriebshof Hanau\n\nHelm mitbringen");
  });
  it("un texte d'une ligne se range comme avant", () => {
    expect(baueAnschlag({ text: "  Helm   und\tHandschuhe " }).text).toBe("Helm und Handschuhe");
  });
  it("que des blancs = toujours « leer »", async () => {
    expect((await anschlaegeRepository.erstellen({ ...VON, titel: " ", text: "\n\t \n" })).leer).toBe(true);
  });
});

describe("② une espace de fin de ligne n'est pas un changement de fond", () => {
  it("✎ avec le même texte + blancs : aucune signature ne tombe", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({ ...VON, titel: "PSA", text: "Helm tragen.\nImmer." });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "ma-1", wann: "2026-01-01T08:00:00.000Z" });
    const r = await anschlaegeRepository.aendern({ ...VON, id: anschlag.id, grund: "Datum",
      titel: "PSA", text: "Helm tragen. \nImmer.\n", gueltigBis: "2099-01-01" });
    expect(r.inhaltGeaendert).toBe(false);
    expect(r.anschlag.inhaltGeaendertAm).toBe(null);
    expect(r.anschlag.text).toBe("Helm tragen.\nImmer.");
    expect(lesungenBilanz(await sGet(LESUNGEN_KEY, {}), anschlag.id, 1, r.anschlag).gelesen).toBe(1);
    expect((await journal("anschlag_geaendert"))[0].details.textGeaendert).toBe(false);
  });
  it("un avis rangé BRUT avant ce jour (blanc final) : corriger la seule date ne fait rien tomber", async () => {
    await sSet(ANSCHLAEGE_KEY, { items: [{ ...baueAnschlag({ ...VON, id: "an-alt", titel: "Alt" }), text: "Zeile eins \nZeile zwei\n" }] });
    const r = await anschlaegeRepository.aendern({ ...VON, id: "an-alt", grund: "Datum",
      titel: "Alt", text: "Zeile eins \nZeile zwei\n", gueltigBis: "2099-01-01" });
    expect(r.inhaltGeaendert).toBe(false);
  });
  it("TÉMOIN : un vrai changement de texte fait toujours tomber la signature", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({ ...VON, titel: "PSA", text: "Helm tragen." });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "ma-1", wann: "2026-01-01T08:00:00.000Z" });
    const r = await anschlaegeRepository.aendern({ ...VON, id: anschlag.id, grund: "Inhalt", titel: "PSA", text: "Helm und Brille tragen." });
    expect(r.inhaltGeaendert).toBe(true);
    expect(r.entwertet).toBe(1);
    expect(lesungenBilanz(await sGet(LESUNGEN_KEY, {}), anschlag.id, 1, r.anschlag).gelesen).toBe(0);
  });
});

describe("③ « entwertet » = ce que CETTE correction rend caduc", () => {
  it("fond → 1 ; puis date seule → 0 ; puis fond à nouveau → la seule signature encore valable", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({ ...VON, titel: "PSA", text: "Helm." });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "ma-1", wann: "2026-01-01T08:00:00.000Z" });
    const a = await anschlaegeRepository.aendern({ ...VON, id: anschlag.id, grund: "Inhalt", text: "Helm und Brille." });
    expect(a.entwertet).toBe(1);
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "ma-2", wann: "2999-01-01T08:00:00.000Z" });
    const b = await anschlaegeRepository.aendern({ ...VON, id: anschlag.id, grund: "Datum", gueltigBis: "2099-01-01" });
    expect(b.inhaltGeaendert).toBe(false);
    expect(b.entwertet).toBe(0);
    const c = await anschlaegeRepository.aendern({ ...VON, id: anschlag.id, grund: "Inhalt", text: "Helm, Brille, Weste." });
    expect(c.entwertet).toBe(1);
    expect((await journal("anschlag_geaendert")).map((e) => e.details.entwerteteUnterschriften).sort()).toEqual([0, 1, 1]);
  });
});

describe("④ ✎ range la Zielgruppe comme la création", () => {
  it("« sakra » venu du sélecteur devient [\"sakra\"] — le Verlauf ne dit pas un changement qui n'a pas eu lieu", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({ ...VON, titel: "LN", text: "Frist", zielgruppe: "sakra" });
    expect(anschlag.zielgruppe).toEqual(["sakra"]);
    const r = await anschlaegeRepository.aendern({ ...VON, id: anschlag.id, grund: "Datum", zielgruppe: "sakra", gueltigBis: "2099-01-01" });
    expect(r.anschlag.zielgruppe).toEqual(["sakra"]);
    const e = (await journal("anschlag_geaendert"))[0];
    expect(e.details.zielgruppeNachher).toEqual(e.details.zielgruppeVorher);
    expect((await anschlaegeRepository.aendern({ ...VON, id: anschlag.id, grund: "Ziel", zielgruppe: "alle" })).anschlag.zielgruppe).toBe("alle");
  });
});

describe("⑤ le titre tiré du texte ne coupe pas un emoji", () => {
  it("emoji à cheval sur le 60ᵉ signe : aucun demi-signe au titre", () => {
    const t = baueAnschlag({ text: "x".repeat(59) + "😀 Rest" }).titel;
    expect(t).toBe("x".repeat(59) + "😀");
    expect(/[\uD800-\uDBFF]$/.test(t)).toBe(false);
  });
  it("✎ avec titre vidé : même règle", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({ ...VON, titel: "T", text: "kurz" });
    const r = await anschlaegeRepository.aendern({ ...VON, id: anschlag.id, grund: "g", titel: "", text: "y".repeat(59) + "🚧🚧" });
    expect(r.anschlag.titel).toBe("y".repeat(59) + "🚧");
  });
});

describe("⑥ une entrée nulle dans le magasin ne casse rien", () => {
  const A = baueAnschlag({ ...VON, id: "an-1", titel: "Bleibt", ts: "2026-11-01T08:00:00.000Z" });
  const B = baueAnschlag({ ...VON, id: "an-2", titel: "Geht", ts: "2026-11-02T08:00:00.000Z" });
  it("les listes se lisent", () => {
    expect(alleAnschlaege({ items: [A, null, B] }).map((a) => a.id)).toEqual(["an-2", "an-1"]);
    expect(anschlaegeFuer({ items: [null, A] }, ["mitarbeiter"]).length).toBe(1);
    expect(migriereBrett([{ id: "b1", text: "alt" }], {}, { items: [null, A] }).migriert).toBe(1);
  });
  it("le retrait aboutit", async () => {
    await sSet(ANSCHLAEGE_KEY, { items: [A, null, B] });
    const r = await anschlaegeRepository.loeschen({ ...VON, id: "an-2", grund: "veraltet" });
    expect(r.ok).toBe(true);
    expect((await sGet(ANSCHLAEGE_KEY, {})).items.filter(Boolean).map((a) => a.id)).toEqual(["an-1"]);
  });
});
