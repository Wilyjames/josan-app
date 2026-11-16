// ============================================================
//  04.11.2026 · Business-Audit, lot C — AUD-D15-007.
//  (1) « Verantwortlich » était un texte libre (input + datalist) : n'importe
//  quel mot passait pour une personne. Le panneau choisit désormais dans
//  l'annuaire (JosanWahl), texte libre seulement quand l'annuaire n'est pas lu.
//  (2) n'importe quel porteur du droit pouvait « Erledigt melden » à la place
//  du Verantwortlich, sans trace. La déclaration faite par un AUTRE porte
//  `gemeldetStellvertretend` et le dit au Verlauf — sans rien interdire (même
//  règle que les quatre yeux de wirksamkeitPruefen : signaler, pas imposer).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as REG } from "../nichtkonformitaeten.js";

const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
  setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" }); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

const anlegen = async () => {
  const n = (await REG.erfassen({ herkunft: "kontrolle", herkunftRef: "KON-7", ziel: ZIEL,
    titel: "AUDIT-C Bake", jetzt: "2026-11-01T08:00:00.000Z" })).nichtkonformitaet;
  const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "Bake nachstellen", verantwortlich: "Theo Muster", frist: "2026-11-10" });
  return { n, m: m.massnahme };
};

describe("AUD-D15-007 · Verantwortlich et déclaration stellvertretend", () => {
  it("un autre que le Verantwortlich déclare : c'est marqué « stellvertretend »", async () => {
    const { n, m } = await anlegen();
    const r = await REG.korrekturMelden({ id: n.id, massnahmeId: m.id, text: "erledigt" });
    const x = r.nichtkonformitaet.massnahmen.find((y) => y.id === m.id);
    expect(x.gemeldetVon).toBe("Gerda Muster");
    expect(x.gemeldetStellvertretend, "la déclaration à la place du Verantwortlich ne se lit nulle part").toBe(true);
  });
  it("le Verantwortlich lui-même : pas de marque", async () => {
    const { n, m } = await anlegen();
    setVerlaufAkteur({ name: "Theo Muster", drole: "teamleiter" });
    const r = await REG.korrekturMelden({ id: n.id, massnahmeId: m.id });
    const x = r.nichtkonformitaet.massnahmen.find((y) => y.id === m.id);
    expect(x.gemeldetStellvertretend).toBe(false);
  });
  it("le panneau choisit le Verantwortlich dans l'annuaire", () => {
    const src = readFileSync(new URL("../../../modules/audit/components/NkRegister.jsx", import.meta.url), "utf8");
    const feld = src.slice(src.indexOf('anker="nk.panel.verantwortlich"'), src.indexOf('anker="nk.panel.frist"'));
    expect(feld).toMatch(/<JosanWahl/);
    expect(feld).not.toMatch(/<datalist/);
  });
});
