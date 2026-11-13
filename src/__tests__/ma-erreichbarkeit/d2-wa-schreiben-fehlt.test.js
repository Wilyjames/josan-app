// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D2 — L'ÉCRITURE DE state:wa PEUT ÉCHOUER
//  APRÈS LA MITTEILUNG, ET RIEN NE LE DISAIT.
//
//  `planAnAlleSenden` posait les Mitteilungen (verdict lu), puis appelait
//  `setWaState(...)` SANS lire son verdict, et disait « Plan an n Mitarbeiter
//  gesendet ». Si `state:wa` n'est pas écrit, la Bestätigung d'une semaine à
//  venir reste verrouillée chez le Mitarbeiter (schichtFreigegeben) alors qu'il
//  a reçu le plan. Règle : le refus (false ou exception) se dit en erreur, et
//  l'envoi est marqué « unvollständig » pour la semaine et ces personnes.
// ============================================================
process.env.TZ = "Europe/Berlin";   // m6 (tour 5) : le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect } from "vitest";
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
import { planAnAlleSenden, versandUnvollstaendig } from "../../modules/einsatzsteuerung/planSenden.js";

const WEEK = { tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [] };
const EINS = [{ id: "e1", name: "Anna Muster", maId: "ma-anna", block: 0, tag: 0 }];
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] };

async function senden(setWaState) {
  const toasts = [];
  const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [],
    eins: EINS, setMsgs: () => true, setWaState, toast: (t, k) => toasts.push({ t, k }),
    bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: null,
    statusMap: new Map() });
  return { r, toasts };
}

describe("D2 — state:wa refusé après la Mitteilung", () => {
  it("setWaState rend false → toast d'erreur « unvollständig », envoi marqué", async () => {
    const { toasts } = await senden(() => false);
    const err = toasts.filter((x) => x.k === "err");
    expect(err.length, "un toast d'erreur").toBe(1);
    expect(err[0].t).toMatch(/unvollständig/);
    expect(versandUnvollstaendig(WEEK.tag)).toEqual(["Anna Muster"]);
  });

  it("setWaState lève → même verdict", async () => {
    const { toasts } = await senden(() => { throw new Error("42501"); });
    expect(toasts.some((x) => x.k === "err" && /unvollständig/.test(x.t))).toBe(true);
    expect(versandUnvollstaendig(WEEK.tag)).toEqual(["Anna Muster"]);
  });

  it("setWaState aboutit → pas d'erreur, et la marque tombe", async () => {
    const { toasts } = await senden(() => true);
    expect(toasts.filter((x) => x.k === "err")).toEqual([]);
    expect(versandUnvollstaendig(WEEK.tag)).toEqual([]);
  });
});
