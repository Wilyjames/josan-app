// ============================================================
//  REV-KOORDINATION 1111 · TRANCHÉ (11.11, règle générale du coordinateur) —
//  « seul le poseur efface » (todoLoeschen, BUGS-947 S144-4). La porte avait la
//  garde, mais `useKoordination().todoLoeschen` ne lui passait jamais le profil :
//  n'importe quel profil qui voyait la corbeille jetait la tâche d'un autre.
//  La garde RÉDUIT ce qu'un profil peut faire → derrière le Schalter
//  read_from["koordination:loeschen_nur_poseur"] = "an", Standard AUS.
//  DONNÉES INVENTÉES.
// ============================================================
import { createElement } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

let SCHALTER = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: undefined, isLoading: false }) }));

const { MEM, setDemo } = await import("../../lib/storage.js");
const { koordinationRepository: R } = await import("../../modules/koordination/repository.js");
const { useKoordination, LOESCHEN_NUR_POSEUR } = await import("../../modules/koordination/hooks.js");

function haken(drole) {
  let k = null;
  const Sonde = () => { k = useKoordination({ drole, akteur: drole }); return null; };
  renderToStaticMarkup(createElement(Sonde));
  return k;
}
const aufgabe = () => R.todoSpeichern({ besitzerRolle: "lohn", titel: "Abrechnung prüfen", quelle: "zugewiesen", zugewiesenVon: "teamleiter" });
const vorhanden = async (id) => (await R.uebersicht()).todos.some((t) => t.id === id);

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); SCHALTER = {}; });

describe("TRANCHÉ · seul le poseur efface — Schalter", () => {
  it("le nom du Schalter", () => { expect(LOESCHEN_NUR_POSEUR).toBe("koordination:loeschen_nur_poseur"); });
  it("AUS (Standard) : comme hier — le porteur (lohn) peut jeter la tâche que le Teamleiter lui a donnée", async () => {
    const t = await aufgabe();
    await haken("lohn").todoLoeschen(t.id, "doppelt");
    expect(await vorhanden(t.id)).toBe(false);
  });
  it("EIN : le porteur (lohn) est refusé, la tâche reste", async () => {
    SCHALTER[LOESCHEN_NUR_POSEUR] = "an";
    const t = await aufgabe();
    await expect(haken("lohn").todoLoeschen(t.id, "doppelt")).rejects.toThrow("Nur wer die Aufgabe gegeben hat");
    expect(await vorhanden(t.id)).toBe(true);
  });
  it("EIN : le poseur (teamleiter) et plus haut (chefin) jettent", async () => {
    SCHALTER[LOESCHEN_NUR_POSEUR] = "an";
    const a = await aufgabe();
    await haken("teamleiter").todoLoeschen(a.id, "doppelt");
    expect(await vorhanden(a.id)).toBe(false);
    const b = await aufgabe();
    await haken("chefin").todoLoeschen(b.id, "doppelt");
    expect(await vorhanden(b.id)).toBe(false);
  });
  it("EIN, sans profil nommé (appelant hors session) : pas jugé, comme la porte le veut", async () => {
    SCHALTER[LOESCHEN_NUR_POSEUR] = "an";
    const t = await aufgabe();
    await haken("").todoLoeschen(t.id, "doppelt");
    expect(await vorhanden(t.id)).toBe(false);
  });
});
