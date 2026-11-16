// ============================================================
//  05.11.2026 — LA FREIGABE APRÈS UNE REPRISE SONNE POUR DE VRAI.
//
//  MESURÉ AU BANC (LAUF 4, Gate Sweep, 06.12, geste t8-8-freigeben M01,
//  NOTIFICATION : « aucun avis n'est parti »). Le 05.11 (53ddac151), la
//  porte retirait la cloche de la reprise et l'ancienne cloche de Freigabe
//  avant d'en reposer une ; mais la nouvelle portait EXACTEMENT le même avis
//  que celle du 26.11 (même id, même titre, même texte « 2026-11 — Sabine
//  Krug »). Pour la maison elle-même (`meldungUnveraendert`, que `sende`
//  consulte), c'est le même avis : rien de neuf n'est dit à l'homme, qui ne
//  peut pas distinguer la Freigabe rétablie de celle qu'on lui a reprise.
//  La cloche d'une Freigabe rétablie le DIT donc dans son texte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { lohnRepository, freigabeSchluessel } from "../repository.js";
import { notificationsRepository, meldungUnveraendert } from "../../notifications/repository.js";

const MONAT = "2026-08", MA = "ma-lili";
const frei = () => lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: MA, name: "Lili Muster", akteur: "Irina", drole: "lohn" });
const glocke = async () => (await notificationsRepository.meldungenVomTyp(["lohn_freigabe"]))
  .find((n) => n.id === `lohn-freigabe:${freigabeSchluessel(MONAT, MA)}`) || null;

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); });

describe("lohn.freigeben après une reprise", () => {
  it("la cloche rétablie n'est pas l'avis d'avant : elle dit que la Freigabe est rétablie", async () => {
    await frei();
    const erste = await glocke();
    expect(erste).toBeTruthy();
    await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA, grund: "Eine Schicht fehlte", akteur: "Irina", drole: "lohn" });
    await frei();
    const zweite = await glocke();
    expect(zweite).toBeTruthy();
    expect(meldungUnveraendert(erste, zweite), "un avis neuf, pas l'ancien reposé").toBe(false);
    expect(zweite.text).toMatch(/erneut/);
    const zurueck = (await notificationsRepository.meldungenVomTyp(["lohn_freigabe"])).filter((n) => String(n.id).startsWith("lohn-freigabe-zurueck:"));
    expect(zurueck, "la cloche de la reprise est retirée").toHaveLength(0);
  });

  it("une première Freigabe garde son texte d'avant", async () => {
    await frei();
    expect((await glocke()).text).toBe(`${MONAT} — Irina`);
  });
});
