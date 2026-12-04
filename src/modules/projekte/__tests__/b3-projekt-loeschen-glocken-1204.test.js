// ============================================================
//  04.12.2026 · M10-B3 — SUPPRIMER UN PROJET LAISSAIT SONNER LES CLOCHES DE SES NACHTRÄGE NON DÉCIDÉS.
//  Règle NUIT-1121 (§11.1) : la cloche meurt avec son fait. `loeschen` envoie les Nachträge non décidés au Papierkorb
//  mais ne retirait aucune cloche : la GF et le Statistiker gardaient « Nachtrag eingereicht: N-… », qui menait à un
//  Nachtrag introuvable. Sous projekte:nachtrag_glocken_1121 AN seulement (AUS : la pose d'avant, aucun retrait).
//  Les Nachträge DÉCIDÉS sont archivés (G25) et restent facturables : leur « abrechenbar » reste.
//  ROUGE sur ecb654f141, VERT après. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { projekteRepository, NACHTRAG_EINGEREICHT_EMPFAENGER, NACHTRAG_ABRECHENBAR_EMPFAENGER } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const SCHALTER = "projekte:nachtrag_glocken_1121";
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); _readFromFuerBank({ [SCHALTER]: "an" }); });
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank({}); setDemo(false); });
const ruhe = () => new Promise((r) => setTimeout(r, 30));
const glocken = async (drole) => { await ruhe(); return (await notificationsRepository.list({ art: "dispo", drole })).map((n) => String(n.id)).filter((id) => id.startsWith("nt-")); };
const welt = async () => {
  const p = await projekteRepository.anlegen({ titel: "B3-Projekt Weg", kunde: "B3-Kunde" }, "B3-Planerin");
  const a = await projekteRepository.nachtragErfassen({ projektId: p.id, betreff: "B3 Mehrstunden", betrag: 500 }, "B3-Planerin");
  await projekteRepository.nachtragStatus(a.id, "pruefung", "B3-Planerin", ""); await projekteRepository.nachtragStatus(a.id, "eingereicht", "B3-Planerin", "");
  const g = await projekteRepository.nachtragErfassen({ projektId: p.id, betreff: "B3 Zusatz", betrag: 300 }, "B3-Planerin");
  await projekteRepository.nachtragStatus(g.id, "pruefung", "B3-Planerin", ""); await projekteRepository.nachtragStatus(g.id, "eingereicht", "B3-Planerin", "");
  await projekteRepository.nachtragStatus(g.id, "genehmigt", "B3-GF", "ok", { istGf: true });
  return { p, a, g };
};

describe("B3 · projet supprimé : ses cloches « eingereicht » s'éteignent", () => {
  it("un Nachtrag eingereicht du projet supprimé : plus de « eingereicht » chez la GF ni le Statistiker (avant : elle restait)", async () => {
    const { p, a } = await welt();
    for (const d of NACHTRAG_EINGEREICHT_EMPFAENGER) expect(await glocken(d), "témoin").toContain(`nt-ein:${d}:${a.id}`);
    await projekteRepository.loeschen(p.id, "B3-GF", "B3 Projekt doppelt angelegt");
    for (const d of NACHTRAG_EINGEREICHT_EMPFAENGER) expect(await glocken(d)).not.toContain(`nt-ein:${d}:${a.id}`);
  });
  it("le Nachtrag genehmigt archivé reste facturable : sa cloche « abrechenbar » reste (G25)", async () => {
    const { p, g } = await welt();
    await projekteRepository.loeschen(p.id, "B3-GF", "B3 Projekt doppelt angelegt");
    for (const d of NACHTRAG_ABRECHENBAR_EMPFAENGER) expect(await glocken(d)).toContain(`nt-abr:${d}:${g.id}`);
  });
  it("clé AUS : aucun retrait (la pose d'avant, mot pour mot)", async () => {
    _readFromFuerBank({});
    const { p, a } = await welt();
    const spion = vi.spyOn(notificationsRepository, "zurueckziehenAlle");
    await projekteRepository.loeschen(p.id, "B3-GF", "B3 Projekt doppelt angelegt"); await ruhe();
    expect(spion).not.toHaveBeenCalled();
    for (const d of NACHTRAG_EINGEREICHT_EMPFAENGER) expect(await glocken(d)).toContain(`nt-ein:${d}:${a.id}`);
  });
});
