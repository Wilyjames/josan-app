// ============================================================
//  RETEST 3.5 · B1 (Staging 28.10, Kreislauf 3 Unterkunft) — Andrei Popescu
//  dormait déjà au « ECRAN-TEST Haus » 02→03.11 ; « Haus zuordnen » depuis la
//  ligne SUCHEN posait un SECOND séjour sans un mot, la cloche « Zweimal
//  Miete » ne venait qu'après. Décision du coordinateur (#20) : la même
//  autorité que la marque « ⚠ AUCH » (`hausKonflikte`) parle AVANT ; aucun
//  second séjour sans « trotzdem zuordnen » + raison ; avec, exactement UNE
//  écriture et la raison au Verlauf. La ligne se marque, elle ne disparaît pas.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const spuren = vi.hoisted(() => []);
vi.mock("../../../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, logEreignis: async (e) => { spuren.push(e); return e; } };
});

import { MEM, setDemo } from "../../../lib/storage.js";
import { unterkunftRepository } from "../repository.js";
import { unterkunftZuordnen } from "../../../lib/befehle.metier.js";
import { hausZuordnenAblauf, sucheUnterbringung } from "../sucheUnterbringung.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); spuren.length = 0; });

const BELEGUNG = { maId: "p-vt2609-m06", name: "Andrei Popescu", von: "2026-11-02", bis: "2026-11-03" };
const suche = { belegung: BELEGUNG };
async function welt() {
  const alt = await unterkunftRepository.anlegen({ name: "ECRAN-TEST Haus", plaetze: 2 }, "banc");
  await unterkunftRepository.belegen(alt.id, { ...BELEGUNG, clientRequestId: "r-alt" }, "banc");
  const neu = await unterkunftRepository.anlegen({ name: "RETEST35 Haus", plaetze: 2 }, "banc");
  return { alt, neu, haeuser: await unterkunftRepository.liste() };
}
const zaehle = async (id) => ((await unterkunftRepository.liste()).find((u) => u.id === id).belegungen || []).length;
const zuordnen = (x) => unterkunftZuordnen(x);

describe("RETEST 3.5 · B1 — pas de second séjour silencieux", () => {
  it("déjà logé ces nuits-là : on DEMANDE ; refus → rien n'est écrit", async () => {
    const { neu, haeuser } = await welt();
    const fragen = vi.fn(async () => ({ ok: false }));
    const r = await hausZuordnenAblauf({ suche, haus: neu.id, haeuser, akteur: "banc", drole: "unterkunft",
      ruf: "r-b1-1", fragen, zuordnen });
    expect(fragen).toHaveBeenCalledTimes(1);
    expect(fragen.mock.calls[0][0].text).toContain("ECRAN-TEST Haus");
    expect(r.zugeordnet).toBe(false);
    expect(await zaehle(neu.id)).toBe(0);
  });

  it("une raison vide ne vaut pas confirmation", async () => {
    const { neu, haeuser } = await welt();
    const r = await hausZuordnenAblauf({ suche, haus: neu.id, haeuser, akteur: "banc", drole: "unterkunft",
      ruf: "r-b1-2", fragen: async () => ({ ok: true, text: "   " }), zuordnen });
    expect(r.zugeordnet).toBe(false);
    expect(await zaehle(neu.id)).toBe(0);
  });

  it("« trotzdem zuordnen » + raison : exactement UNE écriture, la raison au Verlauf", async () => {
    const { neu, haeuser } = await welt();
    const schreiben = vi.fn(zuordnen);
    spuren.length = 0;
    const r = await hausZuordnenAblauf({ suche, haus: neu.id, haeuser, akteur: "banc", drole: "unterkunft",
      ruf: "r-b1-3", fragen: async () => ({ ok: true, text: "Umzug wegen Baustelle" }), zuordnen: schreiben });
    expect(r.zugeordnet).toBe(true);
    expect(schreiben).toHaveBeenCalledTimes(1);
    expect(await zaehle(neu.id)).toBe(1);
    const belegt = spuren.filter((e) => e.aktion === "belegt" && e.ref === neu.id);
    expect(belegt).toHaveLength(1);
    expect(belegt[0].grund).toContain("trotzdem zuordnen");
    expect(belegt[0].grund).toContain("ECRAN-TEST Haus (2026-11-02–2026-11-03)");
    expect(belegt[0].grund).toContain("Umzug wegen Baustelle");
  });

  it("pas logé ailleurs : aucune question, une écriture, pas de raison", async () => {
    const neu = await unterkunftRepository.anlegen({ name: "RETEST35 Haus", plaetze: 2 }, "banc");
    const fragen = vi.fn();
    const r = await hausZuordnenAblauf({ suche, haus: neu.id, haeuser: await unterkunftRepository.liste(),
      akteur: "banc", drole: "unterkunft", ruf: "r-b1-4", fragen, zuordnen });
    expect(fragen).not.toHaveBeenCalled();
    expect(r.zugeordnet).toBe(true);
    expect(spuren.find((e) => e.aktion === "belegt").grund).toBeUndefined();
  });

  it("« untergebracht » vaut quand CHAQUE nuit est couverte", async () => {
    const { haeuser } = await welt();
    expect(sucheUnterbringung(haeuser, BELEGUNG).voll).toBe(true);
    expect(sucheUnterbringung(haeuser, { ...BELEGUNG, bis: "2026-11-05" }).voll).toBe(false);
  });
});
