//  S055-3 (LOW) — l'impression disait « oui » sans savoir.
//
//  `dokumentPdfDrucken` rendait `true` meme sans `window.open`, et meme quand
//  le navigateur BLOQUE la fenetre (`window.open` rend alors `null`) : l'ecran
//  annoncait une impression qui n'avait pas eu lieu, et personne ne proposait
//  le telechargement a la place. Et l'URL du blob n'etait jamais relachee : les
//  octets du PDF restaient en memoire jusqu'au rechargement de la page, alors
//  que sa jumelle `dokumentPdfHerunterladen` les relache deja.
//
//  L'environnement des bancs est `node` : `window` n'existe pas. On le pose
//  comme la maison le fait ailleurs (n289, b2) — `globalThis.window = {...}`,
//  retire apres — plutot que de reclamer un jsdom que le depot n'installe pas.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { dokumentPdfDrucken } from "../../../lib/dokument/pdf.js";

await import("jspdf");
await import("jspdf-autotable");

const GABARIT = {
  id: "g-druck", version: "1", titel: "Leistungsnachweis",
  kopf: [{ feld: "akte", label: "AKTE" }], abschnitte: [], unterschriften: [],
};
const DOK = { id: "d-1", wurzel: "d-1", version: 1, vorlage: "g-druck", vorlageVersion: "1",
  felder: { akte: { wert: "AKTE-1", schicht: "plan" } } };

let erzeugt, freigegeben, altesWindow, alteCreate, alteRevoke;
beforeEach(() => {
  erzeugt = []; freigegeben = [];
  alteCreate = URL.createObjectURL;
  alteRevoke = URL.revokeObjectURL;
  altesWindow = globalThis.window;
  URL.createObjectURL = () => { const u = `blob:x-${erzeugt.length}`; erzeugt.push(u); return u; };
  URL.revokeObjectURL = (u) => freigegeben.push(u);
  globalThis.window = {};
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  URL.createObjectURL = alteCreate;
  URL.revokeObjectURL = alteRevoke;
  if (altesWindow === undefined) delete globalThis.window; else globalThis.window = altesWindow;
});

describe("S055-3 — l'impression dit si la fenetre s'est vraiment ouverte", () => {
  it("fenetre ouverte : true, et l'URL du blob est relachee ensuite", async () => {
    globalThis.window.open = () => ({ focus() {} });
    expect(await dokumentPdfDrucken(GABARIT, DOK)).toBe(true);
    expect(freigegeben).toEqual([]);
    vi.advanceTimersByTime(60_000);
    expect(freigegeben).toEqual(erzeugt);
  });

  it("fenetre BLOQUEE par le navigateur : false, pas un oui", async () => {
    globalThis.window.open = () => null;
    expect(await dokumentPdfDrucken(GABARIT, DOK)).toBe(false);
  });

  it("et l'URL est relachee meme quand la fenetre a ete bloquee", async () => {
    globalThis.window.open = () => null;
    await dokumentPdfDrucken(GABARIT, DOK);
    vi.advanceTimersByTime(60_000);
    expect(freigegeben).toEqual(erzeugt);
  });

  it("sans window.open du tout : false", async () => {
    delete globalThis.window.open;
    expect(await dokumentPdfDrucken(GABARIT, DOK)).toBe(false);
  });
});
