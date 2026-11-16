// ============================================================
//  LAUF 4 · D-IDEM ㉕ · PORTE `faelleRepository.antworten`
//  (fiche confiée par A, venue de K4)
//  GARDE : `src/modules/einsatzsteuerung/repository.js:188-190` (« gleich »).
//  LE GESTE QUI DOUBLE : la même réponse au même Planungs-Fall, envoyée deux
//  fois (double clic sur « Antworten », rejeu de file).
//
//  ① à ③ — LE DOUBLE ENVOI : VERT dès la pose de ce banc. L'écran
//  (`App.jsx:11705`) frappe `am = isoDay(new Date())` : un même envoi porte
//  la même main, le même texte, le même jour et le même domaine, et le garde
//  du 23.09 / 16.10 rend le fil tel quel (`schon: true`). Le second envoi est
//  donc IGNORÉ — la forme (a) est tenue par l'identité de l'envoi.
//
//  ④ — LE BANC ROUGE DE CETTE FICHE : LE GARDE REFUSAIT TROP. Il comparait
//  aussi les réponses RETIRÉES (`zurueckgezogen`). Une réponse retirée par
//  erreur, puis redite le même jour par la même personne, était prise pour
//  un double envoi : rien n'était écrit, et la porte rendait `ok: true` —
//  l'écran affichait « Antwort festgehalten » pour une réponse qui n'existait
//  pas. Le chemin de retour (`antwortZuruecknehmen`, « @rueckweg antworten —
//  ce qu'une réponse retirait de silence, une nouvelle réponse le redit »)
//  promettait l'inverse. Mesuré à 39f14f7cc : 0 réponse vivante, 1 attendue.
//  Correctif : le garde ne compare que les réponses VIVANTES. Le retrait,
//  lui, choisit déjà la ligne vivante (l.226-227) : les deux restent d'accord.
//  Mutant : remettre les lignes retirées dans le garde → ④ rougit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { faelleRepository } from "../../modules/einsatzsteuerung/repository.js";
import { monde, journal } from "./_didem-banc.js";

const PORTE = "faelleRepository.antworten";
const FALL = { schluessel: "fall:VT2609-B01:2026-11-26:unterkunft", baustelle: "VT2609-B01",
  datum: "2026-11-26", zielBereich: "unterkunft", status: "offen", antwort: [] };
const ANTWORT = { bereich: "unterkunft", wer: "dispo", text: "Zimmer ist reserviert.", am: "2026-11-26" };

const vivantes = async () => (((await faelleRepository.lesen())[FALL.schluessel] || {}).antwort || [])
  .filter((x) => x && !x.zurueckgezogen);

describe(`LAUF 4 · D-IDEM ㉕ · ${PORTE} — deux envois, une réponse ; une réponse retirée se redit`, () => {
  beforeEach(() => monde());

  it("① le même envoi, deux fois : UNE réponse au fil", async () => {
    await faelleRepository.antworten({ ...FALL }, { ...ANTWORT }, "dispo");
    const deux = await faelleRepository.antworten({ ...FALL }, { ...ANTWORT }, "dispo");
    expect(deux.schon, `${PORTE} : le second envoi n'a pas été reconnu`).toBe(true);
    expect((await vivantes()).length, `${PORTE} : 💬 compte deux réponses pour une`).toBe(1);
  });

  it("② et UNE ligne « fall_beantwortet » au Verlauf", async () => {
    await faelleRepository.antworten({ ...FALL }, { ...ANTWORT }, "dispo");
    await faelleRepository.antworten({ ...FALL }, { ...ANTWORT }, "dispo");
    expect((await journal("einsatzsteuerung", "fall_beantwortet")).length).toBe(1);
  });

  it("③ RIEN DE LÉGITIME N'EST REFUSÉ : une autre phrase est une seconde réponse", async () => {
    await faelleRepository.antworten({ ...FALL }, { ...ANTWORT }, "dispo");
    await faelleRepository.antworten({ ...FALL }, { ...ANTWORT, text: "Und Frühstück inklusive." }, "dispo");
    expect((await vivantes()).length).toBe(2);
  });

  it("④ UNE RÉPONSE RETIRÉE SE REDIT : la redire le même jour l'écrit et la trace", async () => {
    await faelleRepository.antworten({ ...FALL }, { ...ANTWORT }, "dispo");
    await faelleRepository.antwortZuruecknehmen({ schluessel: FALL.schluessel, ...ANTWORT,
      grund: "Am falschen Fall gepostet — doch richtig, wird neu gesagt." }, "dispo");
    expect((await vivantes()).length, "le retrait a bien retiré").toBe(0);
    const r = await faelleRepository.antworten({ ...FALL }, { ...ANTWORT }, "dispo");
    expect(r.schon, `${PORTE} : la réponse redite a été prise pour un double envoi`).toBeFalsy();
    expect((await vivantes()).length, `${PORTE} : « Antwort festgehalten » affiché, aucune réponse au fil`).toBe(1);
    expect((await journal("einsatzsteuerung", "fall_beantwortet")).length).toBe(2);
    // Et le fil garde la trace du retrait : la ligne retirée reste, marquée.
    const tout = ((await faelleRepository.lesen())[FALL.schluessel] || {}).antwort || [];
    expect(tout.filter((x) => x.zurueckgezogen).length).toBe(1);
  });

  it("⑤ la réponse redite, envoyée deux fois, n'est encore qu'UNE", async () => {
    await faelleRepository.antworten({ ...FALL }, { ...ANTWORT }, "dispo");
    await faelleRepository.antwortZuruecknehmen({ schluessel: FALL.schluessel, ...ANTWORT, grund: "Irrtum." }, "dispo");
    await faelleRepository.antworten({ ...FALL }, { ...ANTWORT }, "dispo");
    const r = await faelleRepository.antworten({ ...FALL }, { ...ANTWORT }, "dispo");
    expect(r.schon).toBe(true);
    expect((await vivantes()).length).toBe(1);
  });
});
