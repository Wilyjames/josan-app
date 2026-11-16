// VERT depuis la correction (était ROUGE VOULU) : après chaque Richtigstellung, le Verlauf montre deux lignes « Mitteilung gesendet » écrites en codes
// internes : « typ: verlauf_richtiggestellt · an: dispo:master · prioritaet: info » — à verdir par la correction dans
// src/lib/konsequenzen.js (`bezugText` → `paarLesbar`, l. 185-199) : `typ` lu par son libellé allemand
// (« Verlauf-Eintrag richtiggestellt », déjà le `nachher` de la ligne), `an` par le libellé du profil
// (`dispo:master` → « Administrator », DROLE_LABEL), `prioritaet` par son mot (« Info »).
// La ligne est posée par src/modules/notifications/repository.js:952-958 (details { typ, an, prioritaet }).
//
// PARCOURS 020 (Teamleiter, bureau 1366×768, 11.11.2026), monde de banc local : Verlauf › Richtigstellung ›
// « Korrektur eintragen » → deux lignes « 11.11.2026, 00:38 • NOTIFICATIONS Mitteilung gesendet ·
// typ: verlauf_richtiggestellt · an: dispo:master · prioritaet: info ».
import { describe, it, expect } from "vitest";
import { bezugText } from "../../lib/konsequenzen.js";

const zeile = (an) => ({
  aktion: "notification_gesendet", domaene: "notifications",
  ref: "6b1f3c2e-0a4d-4c55-9a7e-2f1d0c9b8a77",
  nachher: "Verlauf-Eintrag richtiggestellt",
  details: { typ: "verlauf_richtiggestellt", an, prioritaet: "info" },
});

describe("PARCOURS 020 · une ligne « Mitteilung gesendet » se lit sans codes internes", () => {
  it("pas de code de type brut", () => { expect(bezugText(zeile("dispo:master"))).not.toMatch(/verlauf_richtiggestellt/); });
  it("pas d'adresse brute « dispo:<profil> »", () => { expect(bezugText(zeile("dispo:master"))).not.toMatch(/dispo:master/); });
  it("pas de clé « prioritaet » non traduite", () => { expect(bezugText(zeile("dispo:teamleiter"))).not.toMatch(/prioritaet/); });
  it("témoin : la ligne garde une prise courte sur la Mitteilung (#8 signes)", () => {
    expect(bezugText(zeile("dispo:master"))).toContain("#6b1f3c2e");
  });
});
