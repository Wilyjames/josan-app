// ============================================================
//  P027-2 · 11.11.2026 (parcours 027) — LA FRIST D'UNE MESURE SE LIT EN
//  ALLEMAND DANS L'AVIS.
//
//  Vu dans Kommunikation › Team › Meldungen et dans la cloche : « … · Tim
//  Probe · 2026-11-04 ». La maison écrit ses dates « 04.11.2026 ». La date
//  RANGÉE sur la mesure reste ISO (le suivi des retards la compare telle
//  quelle) ; seul le texte de l'avis change, et seuls les avis à venir.
//
//  Le magasin en mémoire, la porte jouée, la boîte relue. Noms inventés.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../storage.js");
S.setDemo(true);
const { notificationsRepository, _resetDemo } = await import("../../../modules/notifications/repository.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { nichtkonformitaetenRepository } = await import("../nichtkonformitaeten.js");

let nk;
const avis = async () => ((await notificationsRepository.meldungenVomTyp(null)) || []).filter((n) => String(n.id).startsWith("nk-massnahme:"));

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  _resetDemo();
  setVerlaufAkteur(null);
  const r = await nichtkonformitaetenRepository.erfassen({
    herkunft: "meldung", titel: "PSA fehlte auf Musterbaustelle",
    ziel: { art: "baustelle", id: "MUSTER-B01" }, von: "QM", drole: "qm", jetzt: "2026-11-02T08:00:00.000Z" });
  nk = r.nichtkonformitaet.id;
});

describe("P027-2 · l'avis « Maßnahme eingetragen » écrit la Frist comme la maison", () => {
  it("« 2026-11-04 » se lit « 04.11.2026 » ; la mesure garde sa date ISO", async () => {
    const r = await nichtkonformitaetenRepository.massnahmeHinzufuegen({ id: nk, art: "korrektur",
      text: "PSA-Ausgabe dokumentieren.", verantwortlich: "Tim Probe", frist: "2026-11-04",
      von: "QM", drole: "qm", jetzt: "2026-11-02T09:00:00.000Z" });
    expect(r.refus).toBeUndefined();
    const l = await avis();
    expect(l.length).toBeGreaterThan(0);
    for (const n of l) {
      expect(n.text).toBe("PSA fehlte auf Musterbaustelle · Korrektur · Tim Probe · 04.11.2026");
      expect(n.text).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    }
    const m = r.nichtkonformitaet.massnahmen[r.nichtkonformitaet.massnahmen.length - 1];
    expect(m.frist, "la donnée rangée ne change pas").toBe("2026-11-04");
  });

  it("une Frist qui n'est pas un jour ISO est rendue telle qu'elle a été saisie", async () => {
    await nichtkonformitaetenRepository.massnahmeHinzufuegen({ id: nk, art: "vorbeugung",
      text: "Unterweisung wiederholen.", verantwortlich: "Tim Probe", frist: "KW 46",
      von: "QM", drole: "qm", jetzt: "2026-11-02T09:00:00.000Z" });
    const l = await avis();
    expect(l[0].text).toBe("PSA fehlte auf Musterbaustelle · Vorbeugung · Tim Probe · KW 46");
  });
});
