// ============================================================
//  BUGS-947 / L10 · S130-4 — UNE REPONSE DEJA RANGEE DISPARAISSAIT SOUS LE
//  FIL QUE L'ECRAN TENAIT.
//
//  Le fait : `_faelle.antworten` relit le magasin (`alle`), mais ne s'en
//  servait QUE pour le garde du doublon. Le fil ecrit venait de
//  `fallBeantworten(fall, …)`, construit a partir du `fall` QUE L'APPELANT A
//  PASSE — un objet rendu a l'ecran, qui peut dater. La reponse qu'un autre
//  service venait de poser etait donc remplacee. Or l'en-tete de ce magasin
//  le dit : « une reponse est un fait humain : elle ne se recalcule pas ».
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { faelleRepository, FAELLE_KEY } from "../../../modules/einsatzsteuerung/repository.js";
import { sGet, sSet } from "../../../lib/storage.js";

const SCHLUESSEL = "fall:unterkunft:baustelle beispiel:2026-06-02";
const FALL = Object.freeze({ schluessel: SCHLUESSEL, art: "unterkunft",
  baustelle: "Baustelle Beispiel", datum: "2026-06-02", zielBereich: "unterkunft",
  status: "offen", antwort: [] });

// Ce qu'une AUTRE main a pose pendant que l'ecran tenait son `FALL` vide.
const FREMDE = { bereich: "unterkunft", wer: "Andere Sitzung",
  text: "Zwei Betten reserviert", am: "2026-06-01", vomZielbereich: true };

beforeEach(async () => {
  await sSet(FAELLE_KEY, { faeden: { [SCHLUESSEL]: { antwort: [FREMDE] } } });
});

describe("S130-4 · le fil s'ecrit sur ce qui est range", () => {
  it("la reponse deja rangee survit a une reponse venue d'un ecran perime", async () => {
    const r = await faelleRepository.antworten(FALL,
      { bereich: "einsatzleitung", wer: "Muster Planer", text: "Danke, notiert",
        am: "2026-06-02" }, "Muster Planer");
    expect(r.ok).toBe(true);
    const s = await sGet(FAELLE_KEY, {});
    const fil = s.faeden[SCHLUESSEL].antwort;
    expect(fil).toHaveLength(2);
    expect(fil[0]).toMatchObject({ wer: "Andere Sitzung", text: "Zwei Betten reserviert" });
    expect(fil[1]).toMatchObject({ wer: "Muster Planer", text: "Danke, notiert" });
  });

  it("et c'est le fil ENTIER qui est rendu a l'ecran", async () => {
    const r = await faelleRepository.antworten(FALL,
      { bereich: "einsatzleitung", wer: "Muster Planer", text: "Danke, notiert",
        am: "2026-06-02" }, "Muster Planer");
    expect(r.fall.antwort).toHaveLength(2);
    expect(r.fall.antwort.map((a) => a.wer)).toEqual(["Andere Sitzung", "Muster Planer"]);
  });

  it("le garde du doublon tient toujours : deux fois la meme chose n'est qu'une", async () => {
    const meme = { bereich: "unterkunft", wer: "Andere Sitzung",
      text: "Zwei Betten reserviert", am: "2026-06-01" };
    const r = await faelleRepository.antworten(FALL, meme, "Andere Sitzung");
    expect(r.schon).toBe(true);
    const s = await sGet(FAELLE_KEY, {});
    expect(s.faeden[SCHLUESSEL].antwort).toHaveLength(1);
  });

  it("et il regarde TOUT le fil, pas seulement sa derniere ligne", async () => {
    // Le rejeu arrive apres qu'un AUTRE a repondu : la ligne identique n'est
    // plus en derniere position. Tant que le fil de l'appelant remplacait le
    // fil range, un rejeu ecrasait ; maintenant qu'il s'ajoute, ce garde est
    // le seul qui empeche le doublon.
    const meme = { bereich: "unterkunft", wer: "Andere Sitzung",
      text: "Zwei Betten reserviert", am: "2026-06-01" };
    await sSet(FAELLE_KEY, { faeden: { [SCHLUESSEL]: { antwort: [
      FREMDE,
      { bereich: "einsatzleitung", wer: "Muster Planer", text: "Danke", am: "2026-06-02" },
    ] } } });
    const r = await faelleRepository.antworten(FALL, meme, "Andere Sitzung");
    expect(r.schon).toBe(true);
    const s = await sGet(FAELLE_KEY, {});
    expect(s.faeden[SCHLUESSEL].antwort).toHaveLength(2);
  });

  it("une autre phrase, un autre jour ou une autre main restent une reponse neuve", async () => {
    for (const neu of [
      { bereich: "unterkunft", wer: "Andere Sitzung", text: "Drei Betten reserviert", am: "2026-06-01" },
      { bereich: "unterkunft", wer: "Andere Sitzung", text: "Zwei Betten reserviert", am: "2026-06-03" },
      { bereich: "unterkunft", wer: "Dritte Sitzung", text: "Zwei Betten reserviert", am: "2026-06-01" },
    ]) {
      await sSet(FAELLE_KEY, { faeden: { [SCHLUESSEL]: { antwort: [FREMDE] } } });
      const r = await faelleRepository.antworten(FALL, neu, "x");
      expect(r.schon).toBeUndefined();
      expect((await sGet(FAELLE_KEY, {})).faeden[SCHLUESSEL].antwort).toHaveLength(2);
    }
  });

  it("un refus de la porte ne touche a rien", async () => {
    const r = await faelleRepository.antworten(FALL,
      { bereich: "unterkunft", wer: "", text: "ohne Absender", am: "2026-06-02" }, "x");
    expect(r.ok).toBe(false);
    expect(r.grund).toBe("kein_absender");
    const s = await sGet(FAELLE_KEY, {});
    expect(s.faeden[SCHLUESSEL].antwort).toHaveLength(1);
  });

  it("les fils des AUTRES cas ne sont pas emportes", async () => {
    const autre = "fall:unterkunft:baustelle andere:2026-06-03";
    await sSet(FAELLE_KEY, { faeden: {
      [SCHLUESSEL]: { antwort: [FREMDE] },
      [autre]: { antwort: [{ bereich: "", wer: "Dritte", text: "steht", am: "2026-06-01" }] },
    } });
    await faelleRepository.antworten(FALL,
      { bereich: "einsatzleitung", wer: "Muster Planer", text: "ok", am: "2026-06-02" }, "p");
    const s = await sGet(FAELLE_KEY, {});
    expect(s.faeden[autre].antwort).toHaveLength(1);
    expect(s.faeden[SCHLUESSEL].antwort).toHaveLength(2);
  });
});
