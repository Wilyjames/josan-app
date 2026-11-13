// AUDIT2-1113 · A2-ma-03 (MAJEUR) — Team › Anträge & Belege › Vorschuss, sur le téléphone du Mitarbeiter.
// Le formulaire promet : « Pro Tag ist ein offener Vorschuss-Antrag möglich » (ma-einreichen/MaC2Einreichen.jsx:477).
// Le dépôt du téléphone passe par MaC2Antrag → submit d'App.jsx (l.19658) → abwesenheitTor.erfassen (abwesenheit/repository.js:121),
// qui ne connaît que la date, le doublon par id et le chevauchement Urlaub/Krank. La règle du jour (antraege/timeline.js
// offenerVorschussAmTag, décision 9) n'est appliquée que dans antraegeRepository.antragStellen (l.362) — un autre chemin.
// Résultat : deux Vorschüsse « eingereicht » du même homme, le même jour, deux lignes et deux séries de cloches chez Lohn/Verwaltung.
// ROUGE sur ee18deeb2c ; VERT quand la porte du dépôt MA refuse le second Vorschuss non décidé du même jour. Cas inventé (démo, MEM).
import { describe, it, expect, beforeEach, vi, beforeAll, afterAll } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../../modules/abwesenheit/repository.js";

beforeAll(() => { vi.useFakeTimers({ now: new Date("2026-11-13T09:00:00.000Z"), toFake: ["Date"] }); });
afterAll(() => { vi.useRealTimers(); });

const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
// la forme exacte que le submit d'App.jsx écrit pour un Vorschuss du téléphone (neu = {id,typ,name,status,erstellt,...payload})
const vorschuss = (id, betrag, erstellt) => ({ id, typ: "vorschuss", name: "MA-TEST", status: "eingereicht", erstellt, betrag, detail: "Vorschuss" });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(ABWESENHEIT_KEY, []);
});

describe("A2-ma-03 · un seul Vorschuss ouvert par jour, comme le formulaire le dit", () => {
  it("le premier Vorschuss du jour passe", async () => {
    const r = await abwesenheitTor.erfassen({ neu: vorschuss("a1", 300, "2026-11-13T08:10:00.000Z"), schreibe });
    expect(r.ok).toBe(true);
  });
  it("un second Vorschuss, même homme, même jour, encore non décidé : refusé, rien n'est écrit", async () => {
    await abwesenheitTor.erfassen({ neu: vorschuss("a1", 300, "2026-11-13T08:10:00.000Z"), schreibe });
    const r2 = await abwesenheitTor.erfassen({ neu: vorschuss("a2", 200, "2026-11-13T08:55:00.000Z"), schreibe });
    expect(r2.ok).toBe(false);
    const l = await sGet(ABWESENHEIT_KEY, []);
    expect(l.filter((x) => x.typ === "vorschuss")).toHaveLength(1);
  });
});
