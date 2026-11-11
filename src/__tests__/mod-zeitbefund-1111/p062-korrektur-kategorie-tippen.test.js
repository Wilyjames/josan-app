// Repris par rev-zeitbefund 1111 (sans .rouge, VERT après correction) — constat d'origine : la « Korrektur » d'une Ist-Zeit fait TAPER un code technique (zeit_falsch…) ; le mot humain « Zeit falsch » passe la 1re boîte, la Begründung est saisie, puis tout est refusé « Unbekannte Kategorie » et la saisie est perdue — à verdir par la correction dans src/modules/zeitbefund/logic.js (korrekturKategorieAus + korrekturFehler) et src/modules/zeitbefund/repository.js:676-704 (stocker l'id normalisé), puis src/modules/zeitbefund/components/Zeiterfassung.jsx:415-420 (vérifier la catégorie AVANT la 2e boîte)
// ============================================================
//  PARCOURS 062 · Geschäftsführung · heures (11.11.2026).
//
//  GESTE JOUÉ AU NAVIGATEUR (build local, monde PGlite, compte chefin,
//  1366×768) : Lohn & Gehalt › Lohn-Monat › 🕐 Zeiterfassung › ligne
//  « BERTIL BORNEMANN » › « Korrektur ». La boîte demande « Welche
//  Kategorie? » et montre comme libellé du champ la liste BRUTE des
//  identifiants : « tippfehler · falsche_person · zeit_falsch · … ». La
//  Geschäftsführung tape « Zeit falsch » → « Weiter » passe → elle écrit la
//  Begründung → « Korrektur eintragen » → toast « Unbekannte Kategorie ».
//  Rien n'est écrit, la Begründung est perdue, il faut tout refaire en
//  devinant l'orthographe exacte du code.
//
//  ATTENDU : le mot que l'humain lit et tape (l'id à la casse / aux espaces
//  près, ou le libellé allemand du catalogue KORREKTUR_KATEGORIEN) donne la
//  catégorie, et c'est l'ID qui est stocké (le Verlauf la nomme par
//  `korrekturKategorieLabel`). Un mot inconnu reste refusé (Z1 ③).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { zeitbefundId, korrekturKategorieLabel } from "../../modules/zeitbefund/logic.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const TAG = "02.11-08.11.26";
const TAG_ISO = "2026-11-06";
const PERSON = { name: "Bert Erfunden" };
const SID = "sid-p062-erfunden";
const ORT = { weekTag: TAG, bi: 1, d: 4, pi: 0 };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

const korrigieren = (kategorie) => zeitbefundRepository.korrigieren({
  sid: SID, tag: TAG_ISO, person: PERSON, ort: ORT, kategorie,
  text: "Ende war 06:45 laut Sakra", akteur: "Geschäftsführung (erfunden)", rolle: "chefin" });
const gespeichert = async () => {
  const id = zeitbefundId({ sid: SID, person: PERSON });
  return ((await sGet("state:zeitbefunde", {}))[id] || {}).korrekturen || [];
};

describe("P062 · la catégorie de Korrektur se tape comme on la lit", () => {
  it("« Zeit falsch » (le code, tapé en mots) donne zeit_falsch", async () => {
    const k = await korrigieren("Zeit falsch");
    expect(k.kategorie).toBe("zeit_falsch");
    expect(korrekturKategorieLabel((await gespeichert())[0].kategorie)).toBe("Uhrzeit war falsch erfasst");
  });

  it("le libellé allemand du catalogue donne son id", async () => {
    const k = await korrigieren("Uhrzeit war falsch erfasst");
    expect(k.kategorie).toBe("zeit_falsch");
  });

  it("témoin vert : l'id exact passe, un mot inconnu reste refusé", async () => {
    expect((await korrigieren("zeit_falsch")).kategorie).toBe("zeit_falsch");
    await expect(korrigieren("erfundene_kategorie")).rejects.toThrow(/Kategorie/);
  });
});
