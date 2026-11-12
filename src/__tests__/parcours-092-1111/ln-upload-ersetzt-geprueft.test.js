// ROUGE VOULU : « LN selbst hochladen » écrase un Leistungsnachweis déjà GEPRÜFT (statut ramené à « hochgeladen », Prüfung perdue, fichier à la corbeille) sans une question ni un mot — à verdir par la correction dans src/modules/ln/managementRepository.js (`lnHochladen`, l. 848-870) et src/modules/ln/hooks.js (`lnSelbstHochladen`, l. 797-800)
// ============================================================
//  PARCOURS 092 (11.11.2026) · Administrator (master) · Leistungsnachweise.
//
//  GESTE JOUÉ (build de prod local, monde de banc PGlite, Playwright,
//  1366×768, compte master) : Leistungsnachweise › KW 46 › Zuordnung ›
//  « Ohne LN (Zeitraum) » › box Karlsruhe Gbf (puces « Mo ✓ Di ✓ Do LN? So ✓ »).
//  La box affiche « ⏳ Wartet auf den Leistungsnachweis des Sakra — Kein LN
//  hochgeladen » alors que le lundi porte DÉJÀ un LN `st: "geprueft"`
//  (fichier, Sakra, pruefer « LN-Management ») : `boxHatUpload`
//  (LnManagementView.jsx l. 478) ne regarde que « eingereicht » et
//  « abgelehnt ». « 🗂 LN selbst hochladen » › un PDF :
//   · `lnSelbstHochladen` (hooks.js l. 800) écrit sur le PREMIER jour de la
//     box (`${week.tag}|${box.bi}|${d0}`), c.-à-d. le lundi déjà geprüft ;
//   · `lnHochladen` remplace le rec : `st` « geprueft » → « hochgeladen »,
//     l'ancien fichier part en `dateiPapierkorb`, l'ancienne Prüfung ne
//     survit que dans `ersetzt` ;
//   · aucune boîte de confirmation ; le seul toast dit « LN hochgeladen ·
//     Karlsruhe Gbf — jetzt Zeitraum zuordnen » — rien sur le LN remplacé.
//  Le commentaire de la porte dit pourtant « ce qui est remplacé se dit ».
//
//  CORRECTION PROPOSÉE :
//   ① porte (managementRepository.js, `lnHochladen`) : si `alt.st` est un
//     statut décidé (« geprueft », « akzeptiert », « whatsapp »), refuser
//     sans `ersetzenBestaetigt: true` (« Für diesen Tag liegt bereits ein
//     geprüfter Leistungsnachweis vor — ersetzen? ») ;
//   ② écran (hooks.js `lnSelbstHochladen`) : avant l'envoi, si la clé cible
//     porte un tel rec, `frage()` « Geprüften LN ersetzen? Der bisherige
//     kommt in den Papierkorb » puis renvoyer avec le drapeau ; et le toast
//     nomme le remplacement ;
//   ③ (mineur) `boxHatUpload` compte aussi un jour déjà geprüft, pour que
//     la box ne dise plus « Kein LN hochgeladen ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { setActiveLang } from "../../i18n.js";
import { LN_KEY } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";

vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const KEY = "09.11-15.11.26|0|0";
const GEPRUEFT = { st: "geprueft", wer: "Muster, Sakra (erfunden)", pruefer: "LN-Management",
  ts: "2026-11-10T08:00:00.000Z", pruefTs: "2026-11-10T08:00:00.000Z",
  fileId: "f-alt-geprueft", fname: "LN_alt.pdf" };

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  await sSet(LN_KEY, { [KEY]: GEPRUEFT });
});

const hochladen = (extra = {}) => lnManagementRepository.lnHochladen({ key: KEY, fileId: "f-neu",
  fname: "ln-neu.pdf", akteur: "Master (erfunden)", baustelle: "Baustelle (erfunden)",
  von: "2026-11-09", bis: "2026-11-15", tage: [0, 1, 3, 6], ...extra });

describe("PARCOURS 092 · un LN geprüft ne se remplace pas en silence", () => {
  it("sans confirmation : refusé, le LN geprüft reste tel quel", async () => {
    await expect(hochladen()).rejects.toThrow(/geprüft|ersetzen/i);
    expect((await sGet(LN_KEY, {}))[KEY]).toMatchObject({ st: "geprueft", fileId: "f-alt-geprueft" });
  });

  it("confirmé : le remplacement passe, l'ancien fichier va à la corbeille (comportement d'aujourd'hui)", async () => {
    const r = await hochladen({ ersetzenBestaetigt: true });
    expect(r.rec).toMatchObject({ st: "hochgeladen", fileId: "f-neu" });
    expect(r.rec.dateiPapierkorb.fileId).toBe("f-alt-geprueft");
  });
});
