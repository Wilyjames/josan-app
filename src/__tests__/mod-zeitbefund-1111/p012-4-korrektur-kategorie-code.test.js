// Repris par rev-zeitbefund 1111 (sans .rouge, VERT après correction) — constat d'origine : la « Korrektur » de la Zeiterfassung demande de TAPER la catégorie dans un champ libre, sous une
// étiquette faite des identifiants techniques (« tippfehler · falsche_person · zeit_falsch · nachgemeldet · … »).
// Qui tape le mot de la maison (« Uhrzeit war falsch erfasst », ou « Zeit falsch ») passe la 1re boîte, écrit sa
// Begründung dans la 2e, puis tout est refusé « Unbekannte Kategorie » et les deux saisies sont perdues — à verdir
// par la correction dans src/modules/zeitbefund/logic.js (`korrekturFehler` + une `korrekturKategorieId(eingabe)`
// qui reconnaît id OU libellé, casse et espaces indifférents) et src/modules/zeitbefund/repository.js (`korrigieren`
// range l'id normalisé) ; côté écran (Zeiterfassung.jsx:415-418), la boîte doit offrir un CHOIX des libellés
// (KORREKTUR_KATEGORIEN[].label), jamais les ids.
//
// PARCOURS 012 (Teamleiter · correction des heures) — 11.11.2026, mesuré au navigateur, monde de banc local :
// Durchführung › 🕐 Zeiterfassung › ligne › « Korrektur » → boîte à icône 🗑 « Welche Kategorie? », étiquette en ids.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { emptyBlock } from "../../lib/woche.js";
import { KORREKTUR_KATEGORIEN, korrekturFehler, ZEITBEFUND_KEY } from "../../modules/zeitbefund/logic.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const TAG = "09.11-15.11.26";
const AKTEUR = "P-Teamleiter (erfunden)";
const SID = emptyBlock().days[0].sid;
const korrigieren = (kategorie) => zeitbefundRepository.korrigieren({ sid: SID, tag: "2026-11-09",
  person: { name: "Arvid Brachfeld (erfunden)" }, ort: { weekTag: TAG, bi: 0, d: 0, pi: 1 },
  kategorie, text: "Sakra hat 18:00 statt 15:00 gemeldet", akteur: AKTEUR, rolle: "teamleiter", clientRequestId: "r-" + kategorie });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ person: AKTEUR, drole: "teamleiter" }); setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("parcours 012 · ④ la catégorie d'une Korrektur se dit avec les mots de la maison", () => {
  it("témoin : l'id technique passe la porte et se range (comportement d'aujourd'hui, à garder)", async () => {
    expect(korrekturFehler({ kategorie: "zeit_falsch", text: "x" })).toBe("");
    await korrigieren("zeit_falsch");
    const k = Object.values((await sGet(ZEITBEFUND_KEY, {})) || {}).flatMap((z) => (z && z.korrekturen) || []);
    expect(k.map((x) => x.kategorie)).toEqual(["zeit_falsch"]);
  });
  it("chaque LIBELLÉ du catalogue est reçu comme sa catégorie", () => {
    for (const k of KORREKTUR_KATEGORIEN) {
      expect(korrekturFehler({ kategorie: k.label, text: "x" }), `« ${k.label} »`).toBe("");
    }
  });
  it("la casse et les espaces ne font pas une catégorie inconnue", () => {
    expect(korrekturFehler({ kategorie: " Zeit_Falsch ", text: "x" })).toBe("");
  });
  it("la porte range l'id, pas le texte tapé (le Verlauf et la paie lisent l'id)", async () => {
    await korrigieren("Uhrzeit war falsch erfasst");
    const alle = Object.values((await sGet(ZEITBEFUND_KEY, {})) || {});
    const k = alle.flatMap((z) => (z && z.korrekturen) || []);
    expect(k.map((x) => x.kategorie)).toEqual(["zeit_falsch"]);
  });
});
