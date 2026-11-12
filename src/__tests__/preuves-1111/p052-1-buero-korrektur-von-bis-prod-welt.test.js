// RÉÉCRITURE DÉCLARÉE (12.11.2026, M2.fautes-app, OUI de M2 à la place d'A) : le MONDE du banc seulement.
// Le banc jouait l'interrupteur ABSENT (backendFlag `konfig` nul sous vitest → schalterAn = false), alors que la prod
// le porte à « an ». Valeur prise dans passation/A/prod/READ_FROM.md (coord/bus-1111, relevé A 2026-11-12T08:49Z, lecture
// seule) : lohn:buero_korrektur_uhr=an. Les autres interrupteurs gardent leur lecture réelle.
// Aucune assertion retirée ni changée ; seul ce bloc (vi.hoisted + vi.mock) est ajouté. Ancien nom : *.rouge.test.js.
const PROD_READ_FROM = vi.hoisted(() => ({ "lohn:buero_korrektur_uhr": "an" }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k, ...r) => (Object.prototype.hasOwnProperty.call(PROD_READ_FROM, k) ? PROD_READ_FROM[k] === "an" : echt.schalterAn(k, ...r)) };
});
// ROUGE VOULU : Lohn › Büro › « ✎ Korrigieren » — changer « bis » 16:30 → 12:00 garde 8 h payables — à verdir par la correction dans src/modules/lohn/buero.js (bearbeiten, l.422-428)
// ============================================================
//  PARCOURS 052 (Lohnbuchhaltung · heures), 11.11.2026 — mesuré au
//  navigateur (build de prod, monde de banc local) : une saisie Büro
//  08:00–16:30 (8 h) ; « Korrigieren » ; le formulaire s'ouvre PRÉREMPLI
//  avec von, bis ET « oder Std. » = 8 (BueroTab.jsx l.783-784) ; on change
//  « bis » en 12:00, motif « Nur halber Tag », « Korrektur speichern ».
//  Résultat stocké : von 08:00, bis 12:00, stunden 8 ; le Mitarbeiter reçoit
//  « 2026-11-05 · 8 h → 2026-11-05 · 8 h — Nur halber Tag ». La paie verse 8 h
//  pour une matinée de 4 h.
//
//  Ce banc rejoue EXACTEMENT la charge utile de l'écran : `korrForm`
//  initialisé comme l.783-784 (`stunden: e.stunden`), puis la frappe sur
//  « bis », puis `bueroRepository.bearbeiten({ id, ...korrForm, grund … })`.
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setActiveLang } from "../../i18n.js";
import { netMinutes } from "../../lib/lohn.js";
import { bueroRepository } from "../../modules/lohn/buero.js";

vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const MA = "p052-buero-ma";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
});

/** Ce que l'écran met dans le formulaire de correction (BueroTab.jsx l.783-784). */
const korrFormDesSchirms = (e) => ({ datum: e.datum, von: e.von || "", bis: e.bis || "",
  stunden: e.stunden, notiz: e.notiz || "" });

describe("P052-1 · corriger l'horaire d'une saisie Büro corrige ses heures", () => {
  it("08:00–16:30 corrigé en 08:00–12:00 : les heures suivent l'horaire", async () => {
    const e = await bueroRepository.eintragen({ maId: MA, datum: "2026-11-05",
      von: "08:00", bis: "16:30", notiz: "Angebote", akteur: "Lohnbüro", clientRequestId: "p052-1" });
    expect(e.stunden, "la saisie d'origine : 8 h nettes").toBe(8);

    const form = { ...korrFormDesSchirms(e), bis: "12:00" };   // le seul champ que l'utilisateur touche
    const neu = await bueroRepository.bearbeiten({ id: e.id, ...form,
      grund: "Nur halber Tag", akteur: "Lohnbüro", rolle: "lohn" });

    const soll = Math.round((netMinutes("08:00", "12:00") / 60) * 100) / 100;
    expect(neu.von).toBe("08:00");
    expect(neu.bis).toBe("12:00");
    expect(neu.stunden, "l'horaire stocké dit 08:00–12:00 : les heures payables doivent le suivre").toBe(soll);
  });

  it("garde-fou : une Std. TAPÉE (différente de l'ancienne) reste prioritaire", async () => {
    const e = await bueroRepository.eintragen({ maId: MA, datum: "2026-11-06",
      von: "08:00", bis: "16:30", akteur: "Lohnbüro", clientRequestId: "p052-1b" });
    const neu = await bueroRepository.bearbeiten({ id: e.id, ...korrFormDesSchirms(e), stunden: "6",
      grund: "Zwei Stunden Baustelle", akteur: "Lohnbüro", rolle: "lohn" });
    expect(neu.stunden).toBe(6);
  });
});
