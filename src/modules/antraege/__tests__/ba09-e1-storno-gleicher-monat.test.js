// E1 (MAJEURE, M2.audit-lohn lohn.md §7, VT2609 vorschuss-storno-gleicher-monat) — repris par M1.ba-09 (M1 22:40Z).
// Le Lohn coupe un Vorschuss en 2026-11, se trompe, reprend la coupe (abzugStornieren) puis veut poser la coupe CORRIGÉE
// dans le même mois : refusé « fällig erst im Lohn 2026-12 », parce que la reprise repoussait l'échéance au mois suivant
// (repository.js abzugStornieren, naechsteFaelligkeit(monat)). Règle de paie touchée : interrupteur AUS
// `antraege:vorschuss_storno_gleicher_monat` (docs/schalter/antraege-vorschuss-storno-gleicher-monat.md).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
let SCHALTER = false;
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER && k === "antraege:vorschuss_storno_gleicher_monat" }));
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { sonstigeAntraegeRepository: R } = await import("../repository.js");
const { _resetDemo } = await import("../../notifications/repository.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");

async function gekuerztUndStorniert() {
  await R.antragStellen({ id: "va-1", mitarbeiterId: "ma-bertil", name: "Bertil Bornemann", typ: "vorschuss", betrag: 300, grund: "Vorschuss" });
  await R.antragBearbeiten({ id: "va-1", status: "genehmigt", notiz: "ok", bearbeitetVon: "Chefin", darfEntscheiden: true });
  await R.vorschussAbziehen({ id: "va-1", abgezogenVon: "Lohn", monat: "2026-11", betrag: 250, aenderungsGrund: "Tippfehler", verfuegbar: 900 });
  await R.abzugStornieren({ id: "va-1", abzugIndex: 0, grund: "falscher Betrag", akteur: "Lohn", rolle: "lohn" });
}
const korrektur = () => R.vorschussAbziehen({ id: "va-1", abgezogenVon: "Lohn", monat: "2026-11", verfuegbar: 900 });

// 18.11.2026 — LE BANC NE DÉPEND PLUS DU JOUR OÙ IL TOURNE. abzugFaelligkeit (logic.js:181) rend le 15 du mois
// de la décision si elle tombe le 15 au plus tard, sinon le 15 du mois suivant. Écrit le 11.11, le banc approuvait
// « aujourd'hui » : dès le 16.11 l'échéance passait en 2026-12 et la PREMIÈRE coupe de 2026-11 (dans le montage) était
// refusée — les deux cas rouges, sans rien changer au code. L'horloge est donc posée au 10.11.2026 (Date seule).
afterEach(() => { vi.useRealTimers(); });
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T09:00:00.000Z")); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "Lohn", rolle: "Lohnbuchhaltung" }); });

describe("E1 Vorschuss : coupe corrigée dans le même mois après reprise", () => {
  it("AN : la coupe corrigée passe en 2026-11 (300 €)", async () => {
    SCHALTER = true; await gekuerztUndStorniert();
    const a = await korrektur();
    expect(a.status).toBe("abgezogen");
    expect(a.abzugMonat).toBe("2026-11");
    expect(+a.abzugBetrag).toBe(300);
  });
  it("AUS (Standard) : comme aujourd'hui, refus « fällig erst im Lohn 2026-12 »", async () => {
    SCHALTER = false; await gekuerztUndStorniert();
    await expect(korrektur()).rejects.toThrow(/fällig erst im Lohn 2026-12/);
  });
});
