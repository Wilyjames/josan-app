// ============================================================
//  LAUF 4 · K9 · L'ORDRE DES GESTES D'UN JOUR À L'ÉCRAN (Wortlaut 540, Wortlaut 541).
//
//  Le joueur de l'écran lit le même Drehbuch que le banc (liesDrehbuch) et
//  ordonne un jour par `uhr`, puis par `nach`, puis par l'ordre des sources
//  (l'histoire avant les essais), puis par le rang dans le fichier. Ce banc
//  garde cette règle, le refus d'un cycle, la journée de chaque profil d'un
//  bloc, et la retenue d'un geste dont le prédécesseur n'est pas vert.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { ordneTag, tagesplan, fensterTage, testTage, agendaNachProfil, vorgaengerOffen, ohneJ0Fensterfehler } from "../../../scripts/v10/lauf4/ecran/tagesplan.mjs";
import { FENSTER, WINTERTAGE, imFenster } from "../../../scripts/v10/lauf4/geste-schema.mjs";

/** Les jours de « von » à « bis », bornes comprises : la longueur de la
 *  fenêtre se DÉDUIT de ses bornes, elle ne se recopie pas. */
const tageZwischen = (von, bis) => Math.round((Date.parse(`${bis}T12:00:00Z`) - Date.parse(`${von}T12:00:00Z`)) / 86400000) + 1;

const g = (id, uhr, extra = {}) => ({
  id: `2026-11-26|${id}`, tag: "2026-11-26", uhr: `2026-11-26T${uhr}`, quelle: "v3",
  akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, tor: "x.y",
  erwartet: { ergebnis: "ok" }, deckt: ["tor:x.y"], text: id, ...extra,
});

describe("LAUF 4 · K9 · l'ordre d'un jour", () => {
  it("① par l'heure d'abord, puis par nach à heure égale, puis l'histoire avant les essais", () => {
    const a = g("a", "08:00");
    const b = g("b", "06:00", { quelle: "kontrolle" });
    const c = g("c", "06:00", { quelle: "v3", nach: ["2026-11-26|d"] });
    const d = g("d", "06:00", { quelle: "regression" });
    const e = g("e", "06:00", { quelle: "woche3" });
    const { plan, fehler } = ordneTag([a, b, c, d, e, { ...g("x", "06:00"), tag: "2026-11-27", id: "2026-11-27|x" }], "2026-11-26");
    expect(fehler).toEqual([]);
    expect(plan.map((x) => x.id.split("|")[1])).toEqual(["e", "b", "d", "c", "a"]);
  });

  it("② un cycle dans nach est une faute nommée, jamais un ordre deviné", () => {
    const a = g("a", "06:00", { nach: ["2026-11-26|b"] });
    const b = g("b", "06:00", { nach: ["2026-11-26|a"] });
    const { plan, fehler } = ordneTag([a, b], "2026-11-26");
    expect(plan).toEqual([]);
    expect(fehler.join()).toMatch(/cycle/);
  });

  it("③ un nach vers un autre jour n'ordonne rien ici ; un nach du jour non vert retient le geste", () => {
    const heute = new Set(["2026-11-26|a", "2026-11-26|b"]);
    expect(vorgaengerOffen(g("b", "07:00", { nach: ["2026-11-25|z"] }), new Map(), heute)).toBe(null);
    expect(vorgaengerOffen(g("b", "07:00", { nach: ["2026-11-26|a"] }), new Map([["2026-11-26|a", "PASS"]]), heute)).toBe(null);
    expect(vorgaengerOffen(g("b", "07:00", { nach: ["2026-11-26|a"] }), new Map([["2026-11-26|a", "BLOCKED"]]), heute)).toBe("2026-11-26|a");
    expect(vorgaengerOffen(g("b", "07:00", { nach: ["2026-11-26|a"] }), new Map(), heute)).toBe("2026-11-26|a");
  });

  it("④ les trois semaines sont les 21 premiers jours balayés ; la journée de chaque profil se lit d'un bloc", () => {
    const t = fensterTage();
    // LES BORNES SONT LA CHOSE, PAS LA LONGUEUR : la fenêtre est déclarée par
    // `FENSTER.von` et `FENSTER.bis`, et la longueur s'en DÉDUIT. Un littéral
    // ici rougirait le jour où la fenêtre change, en doublon des deux
    // assertions de bornes de l'épreuve ⑥, qui sont le vrai contrat.
    expect(t).toHaveLength(tageZwischen(FENSTER.von, FENSTER.bis));
    expect([t[0], t[5], t[t.length - 1]]).toEqual(["2026-11-26", "2026-12-01", "2026-12-16"]);
    const m = agendaNachProfil([g("a", "06:00"), g("b", "07:00", { akteur: { profil: "lohn", konto: "p-rolle-lohn" } }), g("c", "08:00")]);
    expect([...m.keys()]).toEqual(["einsatzleiter", "lohn"]);
    expect(m.get("einsatzleiter").map((x) => x.id)).toEqual(["2026-11-26|a", "2026-11-26|c"]);
  });

  it("⑤ un Drehbuch faux ne se joue pas : les fautes du schéma remontent avec celles de l'ordre", () => {
    const dir = mkdtempSync(join(tmpdir(), "lauf4-k9-"));
    try {
      writeFileSync(join(dir, "2026-11-26.v3.json"), JSON.stringify({ tag: "2026-11-26", quelle: "v3", gesten: [g("a", "06:00"), g("b", "05:00")] }));
      writeFileSync(join(dir, "2026-11-26.kontrolle.json"), JSON.stringify({ tag: "2026-11-26", quelle: "kontrolle", gesten: [g("k", "05:00", { quelle: "kontrolle" })] }));
      let r = tagesplan("2026-11-26", dir);
      expect(r.fehler).toEqual([]);
      expect(r.plan.map((x) => x.id.split("|")[1])).toEqual(["b", "k", "a"]);
      writeFileSync(join(dir, "2026-11-26.stoerung.json"), JSON.stringify({ tag: "2026-11-26", quelle: "stoerung", gesten: [{ ...g("s", "06:00", { quelle: "stoerung" }), erwartet: { ergebnis: "refus" } }] }));
      r = tagesplan("2026-11-26", dir);
      expect(r.fehler.join()).toMatch(/motif/);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it("⑥ les jours du test sont 28 : les 21 de la fenêtre ET les sept jours d'hiver", () => {
    // Demande du plan F1 (§4 point 5) : `imFenster` comptait déjà les jours
    // d'hiver, mais les outils de l'écran ne balayaient que les 21, si bien
    // qu'un lancement sans --tag jugeait 21 jours sur 28 et que les sept
    // derniers ne pouvaient pas être « déclarés fermés comme les autres ».
    //
    // `fensterTage()` garde ses 21 jours, et ce n'est pas un oubli :
    // `joubar.mjs:40` compose `[...fensterTage(), ...WINTERTAGE]`, donc les y
    // ajouter les lui compterait deux fois (mesuré : 35 entrées pour 28 jours).
    const fenster = fensterTage();
    expect(fenster).toHaveLength(tageZwischen(FENSTER.von, FENSTER.bis));
    const t = testTage();
    // LES IDENTITÉS, et non les nombres : les jours du test sont la fenêtre
    // PUIS les jours d'hiver, bout à bout, sans doublon. 21 + 7 = 28 au train
    // 11 ; si la fenêtre bouge, ce sont les bornes qui le disent, ici et au
    // concept, pas un littéral recopié dans un banc.
    expect(t).toHaveLength(fenster.length + WINTERTAGE.length);
    expect(t.slice(0, fenster.length)).toEqual(fenster);
    expect(t[0]).toBe(FENSTER.von);
    expect(t[fenster.length - 1]).toBe(FENSTER.bis);
    expect(t.slice(fenster.length)).toEqual([...WINTERTAGE]);
    // aucun doublon, et chaque jour balayé est bien un jour du test
    expect(new Set(t).size).toBe(t.length);
    for (const x of t) expect(imFenster(x), x).toBe(true);
    // le J0 n'en fait pas partie : il précède la fenêtre et se joue par son dossier
    expect(t).not.toContain(FENSTER.j0);
  });

  it("⑦ le jour zéro est un jour du test : sa seule faute de fenêtre est retirée, et elle seule", () => {
    // M5 l'avait nommée d'avance dans son plan (J0-PLAN.json, champ
    // `avertissement_fenetre`) : « la SEULE faute attendue, nommée et non
    // corrigée ». Le J0 est la VEILLE du jour 1, donc hors fenêtre par
    // construction.
    expect(FENSTER.j0).toBe("2026-11-25");
    expect(imFenster(FENSTER.j0)).toBe(false);          // le schéma, lui, le refuse toujours
    const faute = (tag) => `2026-11-25.deckung.json#0 [${tag}|x] : tag hors de la fenêtre 2026-11-26 à 2026-12-16 et des jours d'hiver ciblés : ${tag}`;
    expect(ohneJ0Fensterfehler([faute("2026-11-25")])).toEqual([]);
    // UNIQUEMENT cette date : un autre jour hors fenêtre reste une faute
    expect(ohneJ0Fensterfehler([faute("2026-11-24")])).toHaveLength(1);
    expect(ohneJ0Fensterfehler([faute("2027-02-01")])).toHaveLength(1);
    // UNIQUEMENT cette faute : tout le reste du schéma est jugé comme ailleurs
    const autres = [
      "2026-11-25.deckung.json#0 [a|x] : champ obligatoire absent : erwartet",
      "2026-11-25.deckung.json#0 [a|x] : profil inconnu : chef",
      "id en double (2 fois) : 2026-11-25|x",
    ];
    expect(ohneJ0Fensterfehler(autres)).toEqual(autres);

    // et de bout en bout : un dossier du J0 se lit sans faute de schéma
    const dir = mkdtempSync(join(tmpdir(), "k9-j0-"));
    try {
      const geste = {
        id: "2026-11-25|einsatzleiter|retrait|M01", tag: "2026-11-25", uhr: "2026-11-25T23:50",
        akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, quelle: "deckung",
        tor: "planungRepository.zeileEntfernen", text: "retire la ligne hors Drehbuch",
        erwartet: { ergebnis: "ok" }, deckt: ["tor:planungRepository.zeileEntfernen"], lesen: [],
      };
      writeFileSync(join(dir, "2026-11-25.deckung.json"), JSON.stringify({ tag: "2026-11-25", quelle: "deckung", gesten: [geste] }));
      const r = tagesplan("2026-11-25", dir);
      expect(r.fehler).toEqual([]);
      expect(r.plan.map((x) => x.id)).toEqual(["2026-11-25|einsatzleiter|retrait|M01"]);
      // un geste réellement hors fenêtre, dans le même dossier, est toujours refusé
      writeFileSync(join(dir, "2026-11-24.deckung.json"), JSON.stringify({ tag: "2026-11-24", quelle: "deckung", gesten: [{ ...geste, id: "2026-11-24|x|y", tag: "2026-11-24", uhr: "2026-11-24T10:00" }] }));
      expect(tagesplan("2026-11-25", dir).fehler.join()).toMatch(/tag hors de la fenêtre.*2026-11-24/);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});
