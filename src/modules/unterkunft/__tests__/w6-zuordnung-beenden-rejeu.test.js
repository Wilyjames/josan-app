// ============================================================
//  05.11.2026 (W6) — LE REJEU DE « ⏹ Zuordnung beenden » MANGEAIT LE TERME
//  D'AVANT.
//
//  Mesuré à la sonde du 10.12 (LAUF 4, geste zuordnung-beenden U02-B03) :
//  rejouée sur une Zuordnung déjà close à la même date, la porte réécrivait
//  `beendetVorherBis` avec le `bis` qu'elle avait elle-même posé
//  (« 2026-12-31 » → « 2026-12-10 »). Ce terme d'avant est la SEULE chose que
//  `wiederOeffnen` a pour défaire la clôture : rouvrir ne rendait plus les
//  nuits du 11.12 au 31.12 au chantier. Même défaut que `_vertraege.beenden`
//  (Gate Sweep ①, 24.10), qui l'a réglé sur la pièce.
//
//  ① le second clic, même date, ne réécrit rien et ne trace rien ;
//  ② rouvrir après ce second clic rend le terme d'avant ;
//  ③ une clôture DÉLIBÉRÉE à une autre date reste un acte neuf.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { unterkunftRepository, unterkunftZuordnungRepository } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});

const aufbau = async () => {
  const u = await unterkunftRepository.anlegen({ name: "Haus W6", adresse: "Hauptstr. 1, 76133 Karlsruhe", plaetze: 4,
    kostenMonat: 1200, baustelle: "BS-W6" }, "Unterkunft");
  const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id, baustelle: "BS-W6", von: "2026-12-01", bis: "2026-12-31",
    geplant: 3, tatsaechlich: 3 }, "Unterkunft");
  return { u, z };
};
const lesen = async (id) => (await unterkunftZuordnungRepository.liste()).find((x) => x.id === id);
const beendetZeilen = async () => (await verlaufListe()).filter((e) => e && e.aktion === "zuordnung_beendet").length;

describe("Zuordnung beenden, rejouée", () => {
  it("① même date : rien ne se réécrit, aucune seconde ligne", async () => {
    const { z } = await aufbau();
    await unterkunftZuordnungRepository.beenden(z.id, "2026-12-10", "Unterkunft", "Baustelle beendet");
    const nach1 = await lesen(z.id);
    const zeilen1 = await beendetZeilen();
    await unterkunftZuordnungRepository.beenden(z.id, "2026-12-10", "Unterkunft", "Baustelle beendet");
    const nach2 = await lesen(z.id);
    expect(nach2.beendetVorherBis).toBe("2026-12-31");
    expect(nach2).toEqual(nach1);
    expect(await beendetZeilen()).toBe(zeilen1);
  });
  it("② rouvrir après le second clic rend le terme d'avant", async () => {
    const { z } = await aufbau();
    await unterkunftZuordnungRepository.beenden(z.id, "2026-12-10", "Unterkunft", "Baustelle beendet");
    await unterkunftZuordnungRepository.beenden(z.id, "2026-12-10", "Unterkunft", "Baustelle beendet");
    await unterkunftZuordnungRepository.wiederOeffnen(z.id, "irrtümlich beendet", "Unterkunft");
    const z2 = await lesen(z.id);
    expect(z2.bis).toBe("2026-12-31");
    expect(z2.beendet).toBeFalsy();
  });
  it("③ une autre date est un acte neuf : elle se trace", async () => {
    const { z } = await aufbau();
    await unterkunftZuordnungRepository.beenden(z.id, "2026-12-10", "Unterkunft", "Baustelle beendet");
    const zeilen1 = await beendetZeilen();
    await unterkunftZuordnungRepository.beenden(z.id, "2026-12-12", "Unterkunft", "Auszug später");
    expect((await lesen(z.id)).bis).toBe("2026-12-12");
    expect(await beendetZeilen()).toBe(zeilen1 + 1);
  });
});
