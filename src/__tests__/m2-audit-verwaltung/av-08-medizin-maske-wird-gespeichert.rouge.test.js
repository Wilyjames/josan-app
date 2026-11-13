// M2.audit-verwaltung · AV-08 — BANC .ROUGE. Faute : src/modules/verwaltung/components/VerwaltungBereich.jsx:3110
// (DokumenteTab reçoit `medizinSicht(vw, rolle)`) → PlansperreJeFunktion.jsx:50-69 (`typMitStufe` puis
// dokumentTypSpeichern) et DokumentTypen ✎. Pour un profil qui ÉCRIT la Verwaltung mais n'a pas
// `personal.gesundheit_lesen`, le type médical arrive MASQUÉ (« Pflichtuntersuchung ») et c'est ce nom
// masqué qui est réécrit dans le registre, pour tous.
// ATTENDU APRÈS CORRECTION : le type enregistré garde son vrai nom (ou l'écriture est fermée sur un type masqué).
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import process from "node:process";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { medizinSicht, liestGesundheit } from "../../modules/verwaltung/medizinSicht.js";
import { typMitStufe } from "../../modules/verwaltung/plansperreFunktion.js";
import { darfSchreiben } from "../../lib/roles.js";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-08 .rouge — le nom masqué d'un type médical est enregistré", () => {
  afterEach(() => setRechteZeilen(null));
  it("Verwaltung sans gesundheit_lesen : typMitStufe garde le vrai nom", () => {
    setRechteZeilen([{ rolle: "administrator", permission: "personal.gesundheit_lesen" }]);
    expect(liestGesundheit("verwaltung")).toBe(false);
    expect(darfSchreiben("verwaltung", "verwaltung", null)).toBe(true);
    const vw = { dokumentTypen: [{ id: "g-erf", name: "Erfundene Untersuchung", kategorie: "medizinisch", pflicht: false, voraussetzungFuerFunktionen: [] }] };
    const t = medizinSicht(vw, "verwaltung").dokumentTypen[0];
    const neu = typMitStufe(t, "200", "sperrt");
    expect(neu.name).toBe("Erfundene Untersuchung");   // ROUGE aujourd'hui : « Pflichtuntersuchung »
  });
});
