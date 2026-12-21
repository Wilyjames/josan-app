// ============================================================
//  P1 P43 (train 41, couloir LU) — l'opération du compte de congés a une
//  identité (`urlaub:op_id_einmal`, AUS par défaut) ; le compte manquant et la
//  liste qui n'en est pas une se nomment. Bancs repris de l4c-d3 (d3-19 et
//  d3-05, LAUF 4 lot D3), posés sur la base du train 39 : les clauses ①–⑦
//  tiennent déjà sur la base (garde zielErreicht) et restent vertes AUS ;
//  ⑧ (le rejeu en retard) est l'apport de la clé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { luSchalterSetzen, LU_SCHALTER } from "../../abwesenheit/luSchalter.js";
import { urlaubOpId, urlaubOpWahl, urlaubOpJeton } from "../urlaubOp.js";
import { urlaubAnspruchAusFiche, URLAUB_SAISIE_FEST_SCHALTER } from "../urlaubSaisieFest.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const MA = "p43-ma";
const QUI = "Verwaltung";
const K = LU_SCHALTER.OP_ID_EINMAL;

async function konto() {
  const S = (await sGet(VERWALTUNG_KEY, null)) || {};
  return (S.urlaubKonto || {})[MA] || null;
}
async function spuren() {
  return (await verlaufListe("verwaltung")).filter((e) => e.aktion === "urlaubkonto_korrigiert");
}
async function poser(anspruch = 30) {
  await verwaltungRepository.urlaubSpeichern(MA, { anspruch, genommen: 0, uebertrag: 0, jahr: 2026 }, QUI);
}
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await poser(30);
});

describe("P1 P43 · AUS : la base, inchangée", () => {
  beforeEach(() => luSchalterSetzen(K, null));
  it("la clé est urlaub:op_id_einmal ; AUS, le rejeu EN RETARD (A, B, A) s'applique encore (le défaut d'aujourd'hui)", async () => {
    expect(K).toBe("urlaub:op_id_einmal");
    const A = { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026, basis: { anspruch: 30, genommen: 0, uebertrag: 0 } };
    const B = { anspruch: 35, genommen: 0, uebertrag: 0, jahr: 2026, basis: { anspruch: 32, genommen: 0, uebertrag: 0 } };
    await verwaltungRepository.urlaubSpeichern(MA, { ...A }, QUI);
    await verwaltungRepository.urlaubSpeichern(MA, { ...B }, QUI);
    await verwaltungRepository.urlaubSpeichern(MA, { ...A }, QUI);
    expect((await konto()).anspruch).toBe(37);
    expect((await konto()).urlaubOps, "AUS : rien n'est mémorisé").toBeUndefined();
  });
});

describe("P1 P43 · AN", () => {
  beforeEach(() => luSchalterSetzen(K, true));
  afterEach(() => luSchalterSetzen(K, null));
  it("l'identité porte l'avertissement U2 (P37) : deux avertissements différents sont deux opérations", () => {
    const b = { anspruch: 24, genommen: 0, uebertrag: 5 };
    expect(urlaubOpId("m", 2027, b, { ...b, uebertragHinweisAm: "2027-02-01" })).not.toBe(urlaubOpId("m", 2027, b, { ...b, uebertragHinweisAm: "2027-03-01" }));
    expect(urlaubOpId("m", 2027, null, b)).toBeNull();
  });
  describe("d3-19 · l'opération du compte de congés a une identité", () => {
    it("① l'état de départ est bien celui que je crois — mesuré, pas supposé", async () => {
      const k = await konto();
      expect(k && k.anspruch).toBe(30);
      expect((await spuren()).length, "une pose, une ligne").toBe(1);
    });

    it("② DEUX APPELS SÉQUENTIELS DU MÊME FORMULAIRE NE FONT QU'UN SEUL EFFET", async () => {
      const envoi = { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
        basis: { anspruch: 30, genommen: 0, uebertrag: 0 } };
      await verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI);
      expect((await konto()).anspruch, "le premier envoi applique la différence").toBe(32);
      await verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI);
      expect((await konto()).anspruch,
        "rejouée, une écriture en delta ajoutait une deuxième fois").toBe(32);
    });

    it("③ DEUX CLICS EN VOL N'ÉGALENT PAS DEUX OPÉRATIONS", async () => {
      const envoi = { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
        basis: { anspruch: 30, genommen: 0, uebertrag: 0 } };
      await Promise.all([
        verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI),
        verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI),
      ]);
      expect((await konto()).anspruch, "le magasin sérialise, l'identité dédouble").toBe(32);
    });

    it("④ UNE OPÉRATION NEUVE AVEC LA MÊME DIFFÉRENCE S'APPLIQUE — "
      + "une identité n'est pas un plafond", async () => {
      await verwaltungRepository.urlaubSpeichern(MA,
        { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
          basis: { anspruch: 30, genommen: 0, uebertrag: 0 } }, QUI);
      expect((await konto()).anspruch).toBe(32);
      // L'écran est RELU : sa base est maintenant 32, et il resaisit +2.
      await verwaltungRepository.urlaubSpeichern(MA,
        { anspruch: 34, genommen: 0, uebertrag: 0, jahr: 2026,
          basis: { anspruch: 32, genommen: 0, uebertrag: 0 } }, QUI);
      expect((await konto()).anspruch, "une autre opération, le même delta : elle passe").toBe(34);
    });

    it("⑤ UN ÉCRAN PÉRIMÉ APPLIQUE ENCORE SA DIFFÉRENCE — la décision du "
      + "03.09 est intacte", async () => {
      // Une approbation concurrente a bougé le compte APRÈS que l'écran l'a lu.
      await verwaltungRepository.urlaubSpeichern(MA,
        { anspruch: 31, genommen: 0, uebertrag: 0, jahr: 2026 }, "urlaubVerbuchen (concurrent)");
      expect((await konto()).anspruch).toBe(31);
      // L'écran, lui, avait lu 30 et saisit 32 : sa différence est +2.
      await verwaltungRepository.urlaubSpeichern(MA,
        { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
          basis: { anspruch: 30, genommen: 0, uebertrag: 0 } }, QUI);
      expect((await konto()).anspruch,
        "la différence s'applique à la valeur FRAÎCHE : 31 + (32 − 30)").toBe(33);
    });

    it("⑥ UNE OPÉRATION RECONNUE N'ÉCRIT NI CHIFFRE NI LIGNE — "
      + "un rejeu ne grossit pas le Verlauf", async () => {
      const envoi = { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
        basis: { anspruch: 30, genommen: 0, uebertrag: 0 } };
      await verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI);
      const apres = (await spuren()).length;
      await verwaltungRepository.urlaubSpeichern(MA, { ...envoi }, QUI);
      expect((await spuren()).length,
        "la règle 19 : une ré-émission identique rend l'entrée d'origine").toBe(apres);
    });

    it("⑦ SANS `basis`, RIEN NE CHANGE — le chemin des appelants anciens reste "
      + "celui du 03.09 : la saisie fait foi", async () => {
      await verwaltungRepository.urlaubSpeichern(MA,
        { anspruch: 40, genommen: 2, uebertrag: 1, jahr: 2026 }, QUI);
      expect((await konto()).anspruch).toBe(40);
      // Et deux fois le même chiffre absolu laissent le même monde : ce chemin
      // n'a jamais eu besoin d'identité.
      await verwaltungRepository.urlaubSpeichern(MA,
        { anspruch: 40, genommen: 2, uebertrag: 1, jahr: 2026 }, QUI);
      const k = await konto();
      expect([k.anspruch, k.genommen, k.uebertrag]).toEqual([40, 2, 1]);
    });

    it("⑧ une opération ANCIENNE rejouée en retard est encore reconnue — "
      + "A, B, puis A de nouveau", async () => {
      const A = { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026,
        basis: { anspruch: 30, genommen: 0, uebertrag: 0 } };
      const B = { anspruch: 35, genommen: 0, uebertrag: 0, jahr: 2026,
        basis: { anspruch: 32, genommen: 0, uebertrag: 0 } };
      await verwaltungRepository.urlaubSpeichern(MA, { ...A }, QUI);
      await verwaltungRepository.urlaubSpeichern(MA, { ...B }, QUI);
      expect((await konto()).anspruch).toBe(35);
      // La file hors-ligne relivre A. Une identité qui ne retient que la
      // DERNIÈRE opération laisserait passer celle-ci.
      await verwaltungRepository.urlaubSpeichern(MA, { ...A }, QUI);
      expect((await konto()).anspruch, "A est déjà faite, même après B").toBe(35);
    });
  });

  describe("d3-05 · ce qui manque se nomme", () => {
    it("`urlaubSpeichern` : le compte manquant se nomme, il ne casse plus ; « Mitarbeiter wählen » reste premier", async () => {
      await expect(verwaltungRepository.urlaubSpeichern("m15", undefined, QUI)).rejects.toThrow("Urlaubskonto fehlt");
      await expect(verwaltungRepository.urlaubSpeichern("", { anspruch: 30 }, QUI)).rejects.toThrow("Mitarbeiter wählen");
    });
    it("`dokumentAblaufMelden` REFUSE une liste qui n'en est pas une ; absente, elle garde son défaut []", async () => {
      await expect(verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: "{m01 à m15}", now: new Date("2026-11-26T08:00:00+01:00") })).rejects.toThrow("Mitarbeiterliste fehlt");
      await expect(verwaltungRepository.dokumentAblaufMelden({ now: new Date("2026-11-26T08:00:00+01:00") })).resolves.toBeTruthy();
    });
  });
});

describe("P1 P43 v2 · AN — un jeton par envoi (4 yeux paie)", () => {
  beforeEach(() => luSchalterSetzen(K, true));
  afterEach(() => luSchalterSetzen(K, null));
  const saisie = (genommen, von, opId) => ({ anspruch: 30, genommen, uebertrag: 0, jahr: 2026, basis: { anspruch: 30, genommen: von, uebertrag: 0 }, ...(opId ? { opId } : {}) });
  it("le jeton prime sur le contenu ; deux jetons tirés diffèrent", () => {
    expect(urlaubOpWahl("m", 2026, { genommen: 1 }, { genommen: 2, opId: "x" })).toBe("uk:m:t:x");
    expect(urlaubOpWahl("m", 2026, { genommen: 1 }, { genommen: 2 })).toBe(urlaubOpId("m", 2026, { genommen: 1 }, { genommen: 2 }));
    expect(urlaubOpJeton()).not.toBe(urlaubOpJeton());
  });
  it("la répétition VOULUE (10 → 12 → 10 → 12, un jeton par clic) s'applique à chaque fois", async () => {
    await verwaltungRepository.urlaubSpeichern(MA, saisie(10, 0, "c1"), QUI);
    await verwaltungRepository.urlaubSpeichern(MA, saisie(12, 10, "c2"), QUI);
    await verwaltungRepository.urlaubSpeichern(MA, saisie(10, 12, "c3"), QUI);
    const r = await verwaltungRepository.urlaubSpeichern(MA, saisie(12, 10, "c4"), QUI);
    expect(r.schonGetan).toBeUndefined();
    expect((await konto()).genommen).toBe(12);
  });
  it("le REJEU (même jeton, file hors ligne, en retard) ne s'applique pas, et le dit", async () => {
    const A = saisie(12, 10, "c-a");
    await verwaltungRepository.urlaubSpeichern(MA, saisie(10, 0, "c0"), QUI);
    await verwaltungRepository.urlaubSpeichern(MA, { ...A }, QUI);
    await verwaltungRepository.urlaubSpeichern(MA, saisie(11, 12, "c-b"), QUI);
    const r = await verwaltungRepository.urlaubSpeichern(MA, { ...A }, QUI);
    expect(r.schonGetan).toBe(true);
    expect((await konto()).genommen).toBe(11);
  });
  it("repli sans jeton : la garde se dit (`schonGetan: true`), jamais un succès muet ; le jeton n'est pas écrit sur le compte", async () => {
    const A = { anspruch: 32, genommen: 0, uebertrag: 0, jahr: 2026, basis: { anspruch: 30, genommen: 0, uebertrag: 0 } };
    const B = { anspruch: 35, genommen: 0, uebertrag: 0, jahr: 2026, basis: { anspruch: 32, genommen: 0, uebertrag: 0 } };
    await verwaltungRepository.urlaubSpeichern(MA, { ...A }, QUI);
    await verwaltungRepository.urlaubSpeichern(MA, { ...B, opId: "c-x" }, QUI);
    expect((await verwaltungRepository.urlaubSpeichern(MA, { ...A }, QUI)).schonGetan).toBe(true);
    expect((await konto()).opId).toBeUndefined();
  });
  it("l'écran tire un jeton par clic sous la clé et montre « Bereits gebucht »", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    expect(src).toContain("...(luAn(LU_SCHALTER.OP_ID_EINMAL) ? { opId: urlaubOpJeton() } : {})");
    expect(src).toContain('if (erg && erg.schonGetan) { toast && toast(tt("Bereits gebucht — nichts geändert"), "warn");');
  });
});

describe("P1 P43 v2 · AN — la saisie de la fiche (urlaubAnspruchAusFiche) porte aussi son jeton", () => {
  beforeEach(() => { luSchalterSetzen(K, true); _readFromFuerBank({ [URLAUB_SAISIE_FEST_SCHALTER]: "ein" }); });
  afterEach(() => { luSchalterSetzen(K, null); _readFromFuerBank(null); });
  it("fiche 25 → 26 → 25 → 26 : chaque saisie s'applique, le droit finit à 26", async () => {
    for (const t of [25, 26, 25, 26]) {
      const r = await urlaubAnspruchAusFiche(MA, t, QUI);
      expect(r && r.schonGetan, `saisie ${t}`).toBeFalsy();
    }
    expect((await konto()).anspruch).toBe(26);
    expect((await konto()).opId).toBeUndefined();
  });
});
