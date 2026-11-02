// ============================================================
//  27.10.2026 · AUDIT KRAFTSTOFF, DÉFAUT 7 (F1 latent) — UN SEUL ID POUR
//  PLUSIEURS DESTINATAIRES.
//
//  Le scénario : la cloche de la Wochenschätzung boucle sur
//  `KS_SCHAETZ_EMPFAENGER` (aujourd'hui le seul profil « kraftstoff »),
//  mais l'identifiant ne portait pas le rôle : `ks-schaetzung:<semaine>:
//  <maId>`. Le jour où un second profil est ajouté (par ex. la chefin),
//  les deux avis partent dans le même lot sous le MÊME id — `sendeAlle`
//  remplace par id, et seul le dernier destinataire garde sa cloche. Le
//  rôle entre dans l'id et dans un préfixe de rôle ; le profil historique
//  « kraftstoff » garde son id d'hier (aucune cloche vivante ne change
//  d'id), et le balayage de la semaine retire toujours les anciens ids.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import {
  wochenVerbrauch, verbrauchAlarmGlocken, ksSchaetzGlockenId, ksSchaetzPraefixDerWoche,
  ksSchaetzPraefixDerRolle, VERBRAUCH_PRUEF_TYP,
} from "../verbrauchSchaetzung.js";
import { matrixSchreiben, MATRIX_ART, LAGE } from "../../einsatzsteuerung/logic.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

// Le monde du lot G 455 : Anna, 24 € estimés, seuil 20 %.
const MA = [{ id: "ma-1", name: "Anna Fahrer", start: "Hauptstr. 1, 67346 Speyer" }];
const BAU = "Bahnhofstr. 5, 76131 Karlsruhe";
const tagX = (gemeldet, maId, auto = "X") => ({ gemeldet, maId, auto, funktion: "SAKRA" });
const leer = {};
const woche = () => ({ tag: "KW41-2026", monday: "2026-10-05", blocks: [{
  titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
  days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, { uhrzeit: "06:00-14:00", status: "Erfolgreich" }, leer, leer, leer, leer, leer],
  pers: [{ perDay: [tagX("Anna Fahrer", "ma-1"), tagX("Anna Fahrer", "ma-1"), {}, {}, {}, {}, {}] }] }] });
const matrix = matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: MA[0].start, nach: BAU },
  { km: 50, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" });
const basis = { week: woche(), mitarbeiter: MA, matrix, fahrzeuge: [{ id: "fz-1", mitarbeiterId: "ma-1", verbrauch: 6 }], preisEurL: 2 };
const ANFRAGE = { id: "a1", maId: "ma-1", name: "Anna Fahrer", status: "angenommen", schichtId: "KW41-2026_0_0_0", betragFreigegeben: 30 };
const ZWEI = ["kraftstoff", "chefin"];

async function sentinelle(wochen, empfaenger) {
  const g = verbrauchAlarmGlocken(wochen, { empfaenger });
  if (g.lot.length) await notificationsRepository.sendeAlle(g.lot);
  for (const w of g.jeWoche)
    await notificationsRepository.raeumeAuf({ praefix: w.praefix, typen: [VERBRAUCH_PRUEF_TYP], sollIds: w.sollIds });
  return g;
}
const alle = async () => (await notificationsRepository.meldungenVomTyp([VERBRAUCH_PRUEF_TYP]));

describe("Défaut 7 · la cloche de la Wochenschätzung, un id par destinataire", () => {
  it("deux profils destinataires : deux ids distincts, deux cloches qui restent", async () => {
    const w = wochenVerbrauch({ ...basis, anfragen: [ANFRAGE] });
    const g = await sentinelle([w], ZWEI);
    expect(new Set(g.lot.map((n) => n.id)).size, "un id par destinataire").toBe(2);
    const n = await alle();
    expect(n.map((x) => x.an).sort()).toEqual(["dispo:chefin", "dispo:kraftstoff"]);
  });

  it("le rôle est dans l'id et dans son préfixe ; le profil historique garde l'id d'hier", () => {
    expect(ksSchaetzGlockenId("KW41-2026", "ma-1", "chefin").startsWith(ksSchaetzPraefixDerRolle("KW41-2026", "chefin"))).toBe(true);
    expect(ksSchaetzPraefixDerRolle("KW41-2026", "chefin").startsWith(ksSchaetzPraefixDerWoche("KW41-2026"))).toBe(true);
    expect(ksSchaetzGlockenId("KW41-2026", "ma-1", "kraftstoff")).toBe("ks-schaetzung:KW41-2026:ma-1");
  });

  it("l'écart résorbé retire les cloches des deux rôles, anciens ids compris", async () => {
    await notificationsRepository.sende({ id: "ks-schaetzung:KW41-2026:ma-9", an: "dispo:kraftstoff",
      typ: VERBRAUCH_PRUEF_TYP, titel: "ancien", text: "x" });
    await sentinelle([wochenVerbrauch({ ...basis, anfragen: [ANFRAGE] })], ZWEI);
    expect((await alle()).map((x) => x.id)).not.toContain("ks-schaetzung:KW41-2026:ma-9");
    await sentinelle([wochenVerbrauch({ ...basis, anfragen: [{ ...ANFRAGE, betragFreigegeben: 20 }] })], ZWEI);
    expect(await alle()).toEqual([]);
  });
});
