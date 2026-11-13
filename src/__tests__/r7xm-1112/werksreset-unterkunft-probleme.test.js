// ============================================================
//  r7xm · FAUTE demo/global.js:465 — M2.fautes-serveur, 12.11.2026 (posé par M1.ba-01 sur m1/t03-1112).
//
//  CAUSE : T03 (m1/t03-1112, src/modules/unterkunft/problemFall.js) crée la clé
//  « state:unterkunft_probleme » : les cas signalés d'un logement (statut, réponse du bureau,
//  vu par le bureau et par le MA). C'est de la SAISIE d'exploitation, comme sa sœur
//  « state:fahrgemeinschaft_probleme » qui est dans KOMPLETT_LEEREN. Elle n'y était pas :
//  après la sortie d'usine, une maison neuve montrait encore les cas d'avant.
//  CORRECTIF : la clé entre dans KOMPLETT_LEEREN, à côté de sa sœur.
//  Sans le correctif, ① est ROUGE ; ② (la photo d'avant le ménage la porte) dépend de la
//  sauvegarde (src/lib/backup.js:279, M1.ba-01 sur m1/t03-1112, OUI A.chef-lib …tcfm).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { werksReset, WERKSRESET_BACKUP_KEY, KOMPLETT_LEEREN } from "../../modules/demo/global.js";

const KEY = "state:unterkunft_probleme";
const FALL = { probleme: [{ id: "up-r7xm", maId: "ma-r7xm", von: "Probe R7xm", text: "Heizung kalt", status: "offen" }] };

describe("r7xm · la sortie d'usine vide aussi les cas signalés des logements", () => {
  beforeEach(async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    await sSet(KEY, FALL);
    await sSet("state:fahrgemeinschaft_probleme", { probleme: [{ id: "fp-r7xm" }] });
  });

  it("① après werksReset, state:unterkunft_probleme est vide (comme sa sœur fahrgemeinschaft_probleme), et lisible", async () => {
    await werksReset("Administrator", "master");
    const v = await sGet(KEY, null);
    expect(v, "jamais null : la forme reste lisible").toBeTruthy();
    expect(Array.isArray(v.probleme) ? v.probleme : [], "aucun cas d'avant").toEqual([]);
    expect(Object.keys(v)).toHaveLength(0);
    expect(Object.keys(await sGet("state:fahrgemeinschaft_probleme", null))).toHaveLength(0);
    expect(KOMPLETT_LEEREN).toContain(KEY);
  });

  it("② la photo prise AVANT le ménage porte les cas : l'acte reste réversible", async () => {
    await werksReset("Administrator", "master");
    const bk = await sGet(WERKSRESET_BACKUP_KEY, null);
    expect(bk.keys[KEY]).toEqual(FALL);
  });
});
