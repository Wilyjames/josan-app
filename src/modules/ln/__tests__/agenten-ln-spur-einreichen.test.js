// ============================================================
//  AGENT LN · 03.09.2026 — LE DÉPÔT D'UN NACHWEIS N'ENTRAIT PAS AU JOURNAL.
//
//  DÉCISION DE PROPRIETAIRE (« corrige tout », 03.09.2026). La garde n°158 nommait
//  DEUX portes pour ce module (liste BEKANNT) : `einreichen` et `entfernen`.
//
//  ÉTAT MESURÉ CE MATIN. `entfernen` a reçu sa trace au banc SPUR (A10, les
//  suppressions) : retirer un Leistungsnachweis, c'est retirer la preuve d'une
//  journée de travail, et le module a reçu pour l'occasion son helper `spure`.
//  `einreichen`, la porte SYMÉTRIQUE — celle qui MET cette journée en
//  paiement — restait muette. Le module savait donc dire ce qu'il efface, pas
//  ce qu'il accepte.
//
//  CE QUE LA TRACE DOIT DISTINGUER. Le second dépôt d'une même clé n'est pas
//  un premier dépôt : c'est la CORRECTION d'un refus, le deuxième contrôle du
//  §S-085. La cloche du LN-Management le dit depuis le 10.08
//  (`ln_korrigiert` — « Leistungsnachweis korrigiert — n. Prüfung ») ; le
//  Verlauf, lui, ne disait rien du tout. Les deux nomment maintenant la même
//  chose, et le journal porte le numéro du contrôle.
//
//  Le banc agit par la porte réelle (`lnRepository`) et relit le journal avec
//  le lecteur RÉEL de l'écran Verlauf (`verlaufListe`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { lnRepository, LN_KEY } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const spuren = () => verlaufListe("ln");
const KEY = "2027-02-15|0|1";

describe("LN · le dépôt d'un Leistungsnachweis laisse un témoin", () => {
  it("le socle tient : rien n'a été déposé, le journal est vide", async () => {
    expect(await spuren()).toHaveLength(0);
  });

  it("déposer laisse UNE trace, avec QUI, la clé, l'état d'arrivée et le fichier", async () => {
    await lnRepository.einreichen({
      key: KEY, fileId: "f-ln", fname: "LN_Kaiserslautern.pdf", wer: "Sverre Morgental",
    });
    const v = await spuren();
    expect(v, "un dépôt sans témoin").toHaveLength(1);
    expect(v[0].domaene).toBe("ln");
    expect(v[0].aktion).toBe("ln_eingereicht");
    expect(v[0].akteur).toBe("Sverre Morgental");
    expect(v[0].ref).toBe(KEY);
    // Aucun rec avant : l'« avant » est vide, pas inventé.
    expect(v[0].vorher).toBe(null);
    expect(v[0].nachher).toBe("hochgeladen");
    // n°129 : le journal nomme le binaire — le Nachweis se relit plus tard.
    expect(v[0].dateien).toEqual(["f-ln"]);
    expect(v[0].details.quelle).toBe("sakra");
    expect(v[0].details.runde).toBe(1);
  });

  it("S-085 · la CORRECTION après refus porte son nom et le numéro du contrôle", async () => {
    // L'état de départ : un Nachweis refusé une fois, comme le pose le
    // LN-Management (`ablehnen` compte ses refus dans le rec).
    await sSet(LN_KEY, {
      [KEY]: { st: "abgelehnt", quelle: "sakra", wer: "Sverre Morgental",
        anzahlAblehnungen: 1, fileId: "f-alt", fname: "alt.pdf" },
    });
    await lnRepository.einreichen({
      key: KEY, fileId: "f-neu", fname: "LN_neu.pdf", wer: "Sverre Morgental",
    });
    const v = await spuren();
    expect(v).toHaveLength(1);
    expect(v[0].aktion, "une correction se lit comme un premier dépôt").toBe("ln_korrigiert");
    expect(v[0].vorher).toBe("abgelehnt");
    expect(v[0].nachher).toBe("hochgeladen");
    // Le contrôle qui vient est le DEUXIÈME — le compte de refus survit au
    // dépôt suivant (S-085), le journal le dit.
    expect(v[0].details.runde).toBe(2);
  });

  it("Wortlaut 57 · plusieurs fichiers pour un Nachweis : le journal les nomme tous", async () => {
    await lnRepository.einreichen({
      key: KEY, wer: "Sverre Morgental", quelle: "mitarbeiter",
      dateien: [{ fileId: "f-1", fname: "a.pdf" }, { fileId: "f-2", fname: "b.pdf" }],
      zeitraum: { von: "2027-02-09", bis: "2027-02-15" },
    });
    const v = await spuren();
    expect(v[0].dateien).toEqual(["f-1", "f-2"]);
    expect(v[0].details.anzahlDateien).toBe(2);
    expect(v[0].details.quelle).toBe("mitarbeiter");
    expect(v[0].details.zeitraum).toEqual({ von: "2027-02-09", bis: "2027-02-15" });
  });

  it("KETTE · déposer puis retirer : les deux portes parlent, dans l'ordre", async () => {
    await lnRepository.einreichen({ key: KEY, fileId: "f-ln", fname: "LN.pdf", wer: "Sverre Morgental" });
    await lnRepository.entfernen({ key: KEY, grund: "Banc: Nachweis zurückgezogen" });
    const v = await spuren();
    expect(v.map((e) => e.aktion)).toEqual(["ln_entfernt", "ln_eingereicht"]);
    expect(v[0].vorher).toBe("hochgeladen");
    expect(v[0].nachher).toBe(null);
  });

  it("SAIN · un retrait REFUSÉ (Nachweis déjà jugé) n'écrit rien du tout", async () => {
    await sSet(LN_KEY, { [KEY]: { st: "geprueft", wer: "Sverre Morgental" } });
    const res = await lnRepository.entfernen({ key: KEY, grund: "Banc: Nachweis zurückgezogen" });
    expect(res.verweigert).toBe(true);
    expect(await spuren(), "un refus n'est pas un acte").toHaveLength(0);
  });

  it("SAIN · la trace suit le fait : le magasin porte vraiment ce que le témoin dit", async () => {
    const { rec } = await lnRepository.einreichen({
      key: KEY, fileId: "f-ln", fname: "LN.pdf", wer: "Sverre Morgental",
    });
    expect(rec.st).toBe("hochgeladen");
    expect((await lnRepository.list())[KEY].fileId).toBe("f-ln");
    expect((await spuren())[0].nachher).toBe(rec.st);
  });

  it("SAIN · deux dépôts sur DEUX clés donnent deux lignes, la plus récente en tête", async () => {
    await lnRepository.einreichen({ key: "T|0|1", fileId: "f-1", fname: "a.pdf", wer: "A" });
    await lnRepository.einreichen({ key: "T|0|2", fileId: "f-2", fname: "b.pdf", wer: "B" });
    const v = await spuren();
    expect(v).toHaveLength(2);
    expect(v.map((e) => e.ref)).toEqual(["T|0|2", "T|0|1"]);
  });
});
