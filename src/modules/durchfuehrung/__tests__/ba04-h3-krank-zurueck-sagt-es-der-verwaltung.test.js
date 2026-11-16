// m1/ba-04-chantier-1111 (11.11.2026) — revue durchfuehrung H3 (synthèse M2, unterkunft-projekte.md:151).
//  « nicht durchgeführt — Krank gemeldet » ouvre une Krankmeldung automatique (`krank-df-…`, eingereicht, chez la
//  Verwaltung). Le même constat ensuite CORRIGÉ (« durchgeführt », autre motif) ou REPRIS (« offen ») ne disait rien :
//  la Krankmeldung restait ouverte pour un jour travaillé, et personne ne le savait.
//  Attendu (dans le module durchfuehrung, sans supprimer ni décider à la place de la Verwaltung) : la Verwaltung
//  reçoit une cloche « Krank gemeldet zurückgenommen — Krankmeldung prüfen ». Témoin : Krank → Krank ne sonne pas.
//  Le retrait automatique de la Krankmeldung est routé au propriétaire d'abwesenheit (FAUTE ba04-8). Données inventées.
import { describe, it, expect, beforeEach, vi } from "vitest";

const schalter = new Set(["durchfuehrung:krank_zurueck_melden"]);   // train 41 (LZ) : la cloche est derrière ce Schalter ; EIN ici, AUS prouvé plus bas
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) }));
vi.mock("../../abwesenheit/ausDurchfuehrung.js", () => ({ krankAusDurchfuehrung: async () => ({ angelegt: true, antrag: { id: "krank-df-x" } }) }));

import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { durchfuehrungRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";

const basis = { tag: "09.11-15.11.26", name: "BA04 Person (erfunden)", maId: "ba04", schichtKey: "b0:t0:p1", akteur: "P-Rolle-EL", rolle: "einsatzleiter",
  baustelle: "BS-BA04", datumLabel: "Mo 09.11.26", schichtDatum: "2026-11-09", notiz: "" };
let gesendet;
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setActiveLang("de"); gesendet = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); return n; }); });
const zurueck = () => gesendet.filter((n) => n && n.typ === "krank_aus_durchfuehrung_zurueck");

describe("H3 · un « Krank gemeldet » repris le dit à la Verwaltung", () => {
  it("Krank → durchgeführt : une cloche à dispo:verwaltung, vers les Anträge", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt", grundId: "krank" });
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt", grundId: "" });
    expect(zurueck()).toHaveLength(1);
    expect(zurueck()[0].an).toBe("dispo:verwaltung");
    expect(zurueck()[0].text).toMatch(/BA04 Person \(erfunden\)/);
    expect(zurueck()[0].ziel).toEqual({ view: "antr" });
  });
  it("Krank → offen (constat repris) : la cloche part aussi", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt", grundId: "krank" });
    await durchfuehrungRepository.setzen({ ...basis, status: "offen", grundId: "" });
    expect(zurueck()).toHaveLength(1);
  });
  it("témoin : durchgeführt sans Krank avant → aucune cloche", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt", grundId: "" });
    expect(zurueck()).toHaveLength(0);
  });
  it("AUS (Schalter durchfuehrung:krank_zurueck_melden absent) : aucune cloche, comme aujourd'hui", async () => {
    schalter.delete("durchfuehrung:krank_zurueck_melden");
    try {
      await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt", grundId: "krank" });
      await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt", grundId: "" });
      expect(zurueck()).toHaveLength(0);
    } finally { schalter.add("durchfuehrung:krank_zurueck_melden"); }
  });
});
