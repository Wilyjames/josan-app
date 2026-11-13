// BA06-T2 (11.11.2026, terrain M1.ba-06) — un LN déposé HORS LIGNE par un Mitarbeiter.
// Prod 32j : `saveFile` jetait « Dateiindex gerade nicht lesbar … » après avoir posé file:<id>,
// rien ne repartait à la reconnexion. Attendu : le dépôt rend l'id, l'index n'est pas réécrit
// hors ligne, puis à la reconnexion la ligne entre UNE fois. Données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const lese = { fehlt: false };
vi.mock("../leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerFuer: (k) => (k === "state:fileindex" ? lese.fehlt : false) }));

const ls = new Map();
const horcher = {};
vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) });
vi.stubGlobal("window", { addEventListener: (t, f) => { (horcher[t] ||= []).push(f); } });
const netz = { onLine: true };
vi.stubGlobal("navigator", netz);

const { MEM, setDemo, sGet, sSet } = await import("../storage.js");
const { saveFile, dateiIndexNachholen } = await import("../files.js");

const PDF = { name: "ln.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQK" };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  ls.clear(); setDemo(true); lese.fehlt = false; netz.onLine = true;
  await sSet("state:fileindex", ["alt-1"]);
});
afterEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("BA06-T2 · dépôt de fichier hors ligne", () => {
  it("① hors ligne (index illisible) : saveFile rend l'id, l'index n'est PAS réécrit", async () => {
    netz.onLine = false; lese.fehlt = true;
    await expect(saveFile("ba06-ln-1", PDF)).resolves.toBe("ba06-ln-1");
    expect(await sGet("state:fileindex", [])).toEqual(["alt-1"]);
  });
  it("② à la reconnexion : la ligne entre une fois, sans doublon, la note est vidée", async () => {
    netz.onLine = false; lese.fehlt = true;
    await saveFile("ba06-ln-1", PDF);
    await saveFile("ba06-ln-1", PDF);
    netz.onLine = true; lese.fehlt = false;
    expect(horcher.online && horcher.online.length, "un écouteur « online » est posé").toBeTruthy();
    expect(await dateiIndexNachholen()).toEqual([]);
    expect(await sGet("state:fileindex", [])).toEqual(["alt-1", "ba06-ln-1"]);
    expect(await dateiIndexNachholen()).toEqual([]);
    expect(await sGet("state:fileindex", [])).toEqual(["alt-1", "ba06-ln-1"]);
  });
  it("③ EN LIGNE, une lecture tombée se dit comme avant (rien n'est différé)", async () => {
    lese.fehlt = true;
    await expect(saveFile("ba06-ln-2", PDF)).rejects.toThrow(/Dateiindex gerade nicht lesbar/);
    expect(ls.get("dateiindex:nachholen") ?? null).toBeNull();
  });
  it("⑤ une reprise sans rien à rattraper ne bloque pas la suivante", async () => {
    expect(await dateiIndexNachholen()).toEqual([]);
    netz.onLine = false; lese.fehlt = true;
    await saveFile("ba06-ln-5", PDF);
    netz.onLine = true; lese.fehlt = false;
    expect(await dateiIndexNachholen()).toEqual([]);
    expect(await sGet("state:fileindex", [])).toEqual(["alt-1", "ba06-ln-5"]);
  });
  it("④ reconnecté mais index encore illisible : la note reste, rien n'est écrasé", async () => {
    netz.onLine = false; lese.fehlt = true;
    await saveFile("ba06-ln-3", PDF);
    netz.onLine = true;
    expect(await dateiIndexNachholen()).toEqual(["ba06-ln-3"]);
    expect(await sGet("state:fileindex", [])).toEqual(["alt-1"]);
  });
});
