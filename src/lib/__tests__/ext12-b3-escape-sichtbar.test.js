// ============================================================
//  EXT-12 · B3 — Escape verwirft eine Eingabe nicht mehr STILL.
//
//  GERETTET nach R1 (Inhaber 18:42Z, #43 6530794733) aus dem verwaisten
//  Zweig `ext/kasten-hinweise-2` @ `d8b097b18` (RETTUNG.md Tabelle 4).
//  Das VERHALTEN steckt im Train — gebaut über `fix/.../r35 B3a` mit der
//  Bank `r35-b3-geduldiges-feld-escape-einsetzen` (grün). Was NICHT im
//  Train stand, sind diese Zusicherungen: der Zweig hielt sie in seiner
//  eigenen Bauform fest (ein Feld `zustand.verworfen`, eine Zeile
//  `.gf-verworfen`), und mit dem Zweig wären sie verschwunden.
//  Hier stehen sie in der Bauform des Trains — `hinweis` + `meldungen`
//  statt `verworfen`, `.gf-hinweis` statt `.gf-verworfen`. Kein
//  Produktionscode wird dafür geändert: die Bank ist auf dem Kopf grün.
//
//  Der Auftrag, der sie ausgelöst hat, Koordinator → EXT-12 (28.10, 03:16Z):
//  « Escape verwirft eine Eingabe still (ohne Hinweis) … Ziel: Escape mit
//  sichtbarem Zurücksetzen. Wert-Übernahme bei Blur/Enter bleibt so. »
//  `feldSchritt(escape)` gab den Wert des Magasins ohne ein Wort zurück:
//  wer « Fatim » getippt hatte, sah « Alzey Nord » wiederkommen und wusste
//  nicht, ob seine Eingabe weg, abgelehnt oder verloren war.
//
//  ① Escape auf GEÄNDERTEM Text: der Wert des Magasins kommt zurück, und
//    der Zustand sagt, WAS verworfen wurde;
//  ② Escape ohne Änderung: nichts zu sagen;
//  ①bis ein GELEERTES Feld sagt es auch — der Fall, den eine Falsy-Prüfung
//    verschluckt hätte; der Train vergleicht (`z.text !== z.extern`), und
//    genau das nagelt dieser Fall fest;
//  ③ der Hinweis fällt beim nächsten Tippen;
//  ③bis und NUR dann — beim Verlassen, bei Entrée und beim Klick nach außen
//    bleibt er im Train stehen. Der Zweig verlangte, dass er auch dort fällt.
//    Der Unterschied ist gemessen und festgenagelt, nicht geglättet, und er
//    ist die eine offene Frage dieser Rettung (siehe den Fall selbst);
//  ④ Escape schreibt nichts und urteilt nicht; Blur/Enter unverändert;
//  ⑤ der Schirm RENDERT ihn: eine Zeile unter dem Feld, role=status, und
//    ein Refus hat Vorrang.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { feldStart, feldSchritt, ESCAPE_HINWEIS } from "../geduldigesFeld.js";

const porte = (v) => (v === "NEIN" ? "nicht erlaubt" : "");
const opt = { pruefen: porte };
// Die Bauform des Trains: kein Feld `verworfen`, sondern ein Hinweis und ein
// Eintrag im Verlauf der Meldungen. Beides zusammen ist die Aussage.
const verworfenes = (z) => z.meldungen.filter((m) => m && m.art === "verworfen").map((m) => m.text);

describe("EXT-12 · B3 — Escape setzt sichtbar zurück (gerettet aus ext/kasten-hinweise-2)", () => {
  it("① texte changé → valeur du magasin + « verworfen »", () => {
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "tippen", text: "Fatim" }, opt);
    z = feldSchritt(z, { art: "escape" }, opt);
    expect(z.text).toBe("Alzey Nord");
    expect(z.hinweis).toBe(ESCAPE_HINWEIS);
    expect(verworfenes(z)).toEqual(["Fatim"]);
  });

  it("② rien de changé → rien à dire", () => {
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "escape" }, opt);
    expect(z.hinweis).toBe("");
    expect(verworfenes(z)).toEqual([]);
    expect(feldStart("x").hinweis).toBe("");
    expect(verworfenes(feldStart("x"))).toEqual([]);
  });

  it("①bis un champ vidé puis Escape le dit aussi", () => {
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "tippen", text: "" }, opt);
    z = feldSchritt(z, { art: "escape" }, opt);
    expect(z.text).toBe("Alzey Nord");
    expect(z.hinweis).toBe(ESCAPE_HINWEIS);
    // Der leere String IST die Aussage : « du hattest geleert, das ist weg ».
    // Eine Prüfung auf Wahrheitswert hätte hier geschwiegen.
    expect(verworfenes(z)).toEqual([""]);
  });

  it("③ der Hinweis fällt beim nächsten Tippen", () => {
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "tippen", text: "Fatim" }, opt);
    z = feldSchritt(z, { art: "escape" }, opt);
    expect(z.hinweis).toBe(ESCAPE_HINWEIS);
    z = feldSchritt(z, { art: "tippen", text: "A" }, opt);
    expect(z.hinweis).toBe("");
    // Der VERLAUF bleibt: der Hinweis fällt, die Meldung bleibt stehen. Das ist
    // die Bauform des Trains (ein angehängtes Protokoll) und kein Widerspruch
    // zum Zweig, der nur ein Feld für den letzten Verwurf hatte.
    expect(verworfenes(z)).toEqual(["Fatim"]);
  });

  it("③bis UNTERSCHIED ZUM ZWEIG, gemessen: beim Verlassen, bei Entrée und beim Klick nach außen BLEIBT er stehen", () => {
    // Der gerettete Zweig verlangte, dass der Hinweis bei ALLEN drei Folgegesten
    // fällt (sein Fall ③: « à la frappe, à la sortie, à Entrée »). Der Train
    // lässt ihn nur beim TIPPEN fallen — so steht es auch ausdrücklich in seiner
    // eigenen Bank r35-b3 (« neues Tippen löscht den Hinweis »).
    //
    // GEMESSEN am Kopf, nicht vermutet: tippen FÄLLT · verlassen BLEIBT ·
    // enter BLEIBT · aussen BLEIBT.
    //
    // Dieser Fall nagelt den Train-Zustand fest, statt ihn zu glätten. Er ist
    // KEIN Urteil darüber, welche der beiden Fassungen richtig ist: Wer die
    // Frage entscheidet, macht diesen Fall rot und liest dann hier, warum er
    // dastand. Offen bleibt die Frage, ob eine Zeile « Eingabe verworfen » unter
    // einem Feld OHNE Fokus stehen bleiben soll; der Zweig sagte nein, der Train
    // sagt ja. Ein Bauer entscheidet das nicht.
    for (const folge of [{ art: "verlassen" }, { art: "enter" }, { art: "aussen" }]) {
      let z = feldStart("Alzey Nord");
      z = feldSchritt(z, { art: "tippen", text: "Fatim" }, opt);
      z = feldSchritt(z, { art: "escape" }, opt);
      z = feldSchritt(z, folge, opt);
      expect(z.hinweis, folge.art).toBe(ESCAPE_HINWEIS);
      expect(verworfenes(z), folge.art).toEqual(["Fatim"]);
    }
  });

  it("④ Escape n'écrit ni ne juge ; Enter/Blur écrivent comme avant", () => {
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "tippen", text: "Fatim" }, opt);
    z = feldSchritt(z, { art: "escape" }, opt);
    expect(z.schreibungen).toEqual([]);
    expect(z.urteile).toBe(0);
    let e = feldStart("Alzey Nord");
    e = feldSchritt(e, { art: "tippen", text: "Fatima" }, opt);
    e = feldSchritt(e, { art: "verlassen" }, opt);
    expect(e.schreibungen).toEqual(["Fatima"]);
    expect(e.hinweis).toBe("");
    expect(verworfenes(e)).toEqual([]);
  });

  it("⑤ GeduldigesFeld rend la ligne sous le champ, et un refus passe devant", () => {
    const SRC = readFileSync(path.resolve(process.cwd(), "src/components/GeduldigesFeld.jsx"), "utf8");
    const z = SRC.split("\n").find((l) => l.includes("zustand.hinweis") && l.includes("role=\"status\""));
    expect(z, "ligne visible conditionnée à zustand.hinweis, en role=status").toBeTruthy();
    // Ein Refus hat Vorrang : zwei Stimmen unter einem Feld sind eine zu viel.
    expect(z).toMatch(/!motifSichtbar\s*&&\s*zustand\.hinweis/);
    // Eine Anzeige zeigt an. Sie schreibt nicht und urteilt nicht.
    expect(z).not.toMatch(/onCommit|schritt\(/);
  });
});
