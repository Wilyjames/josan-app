// ============================================================
//  AUDIT2-1113 · A2-outils-01 · MAJEUR — banc ROUGE sur ee18deeb2c.
//  Écran « Abweichungen & Maßnahmen » (NkRegister) : un dossier dont la
//  vérification d'efficacité est positive accepte une NOUVELLE mesure, puis
//  se ferme SANS motif d'exception alors que cette mesure est encore ouverte.
//  Règle R3.3 (Inhaber 27.10) : l'efficacité ne se juge que mesures closes.
//  Cause : nkWirksamkeitVeraltet rend false dès `wirksam === true`, et
//  l'étape « korrektur » se contente d'UNE mesure déclarée faite.
//  Vert quand la clôture refuse (ou que la mesure neuve rouvre l'efficacité).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import {
  nichtkonformitaetenRepository as NK, nkStatus,
} from "../../../lib/audit/nichtkonformitaeten.js";

const T = (d) => `2026-10-${String(d).padStart(2, "0")}T08:00:00.000Z`;
const QM = { name: "QM Test", drole: "qm" };
const EL = { name: "EL Test", drole: "einsatzleiter" };
const TL = { name: "TL Test", drole: "teamleiter" };   // droit `nichtkonformitaet_abschluss`

async function dossierWirksam() {
  setVerlaufAkteur(QM);
  const { nichtkonformitaet: n } = await NK.erfassen({ herkunft: "kontrolle", titel: "Absperrung fehlte",
    ziel: { art: "baustelle", id: "Baustelle A", bezeichnung: "Baustelle A" }, jetzt: T(1) });
  await NK.bewerten({ id: n.id, schwere: "mittel", wesentlich: false, jetzt: T(1) });
  await NK.sofortmassnahme({ id: n.id, text: "Abgesperrt", jetzt: T(1) });
  await NK.ursacheFesthalten({ id: n.id, warum: ["a", "b", "c", "d", "e"], jetzt: T(1) });
  setVerlaufAkteur(EL);
  const m1 = await NK.massnahmeHinzufuegen({ id: n.id, art: "korrektur", text: "Absperren",
    verantwortlich: "EL Test", frist: "2026-12-10", jetzt: T(2) });
  await NK.korrekturMelden({ id: n.id, massnahmeId: m1.massnahme.id, jetzt: T(3) });
  setVerlaufAkteur(QM);
  const w = await NK.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto", jetzt: T(4) });
  expect(w.refus).toBeUndefined();
  return n.id;
}

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("A2-outils-01 · une mesure ouverte empêche la clôture", () => {
  it("témoin : sans mesure neuve, la clôture passe (le décor est complet)", async () => {
    const id = await dossierWirksam();
    setVerlaufAkteur(TL);
    const r = await NK.schliessen({ id, text: "ok", jetzt: T(6) });
    expect(r.refus).toBeUndefined();
  });

  it("ROUGE : mesure M02 ajoutée après la vérification, encore ouverte → clôture refusée", async () => {
    const id = await dossierWirksam();
    setVerlaufAkteur(EL);
    const m2 = await NK.massnahmeHinzufuegen({ id, art: "vorbeugung", text: "Unterweisung",
      verantwortlich: "EL Test", frist: "2026-12-20", jetzt: T(5), clientRequestId: "zwei" });
    expect(m2.refus).toBeUndefined();
    setVerlaufAkteur(TL);
    const r = await NK.schliessen({ id, text: "fertig", jetzt: T(6) });
    // le refus doit venir de la mesure ouverte, pas d'un droit manquant
    expect(r.refus && r.refus.code, "le dossier se ferme avec une mesure ouverte").toBeTruthy();
    expect(r.refus.code).not.toBe("keine_berechtigung");
  });

  it("ROUGE : état impossible — « Wirksamkeit bestätigt » avec une mesure ouverte", async () => {
    const id = await dossierWirksam();
    setVerlaufAkteur(EL);
    await NK.massnahmeHinzufuegen({ id, art: "vorbeugung", text: "Unterweisung",
      verantwortlich: "EL Test", frist: "2026-12-20", jetzt: T(5), clientRequestId: "zwei" });
    const n = (await NK.liste()).find((x) => x.id === id);
    expect(n.massnahmen.filter((m) => !m.gemeldetAm && !m.zurueckgezogenAm)).toHaveLength(1);
    expect(nkStatus(n)).not.toBe("wirksamkeit_geprueft");
  });
});
