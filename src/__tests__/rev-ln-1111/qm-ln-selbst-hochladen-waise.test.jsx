// REV-LN 1111 (repris d'un parcours, vert) — était rouge : le QM (lecteur seul) dépose un PDF par « 🗂 LN selbst hochladen » : le fichier entre au magasin (file:<id> + state:fileindex) AVANT que la porte `lnHochladen` (domaine « dateien ») ne le refuse — un binaire orphelin écrit par un profil qui n'écrit nulle part — à verdir par la correction dans src/modules/ln/hooks.js (lnSelbstHochladen, l. 797-803)
//
// PARCOURS 072 (11.11.2026) · profil QM · zone Leistungsnachweise.
// Mesuré dans l'app locale (build vite + monde PGlite scripts/r33/boot-bank,
// compte p-rolle-qm@bank.test, bureau 1366×768) : /ln → Zuordnung →
// « 🗂 LN selbst hochladen » → le sélecteur de fichier S'OUVRE, on choisit un
// PDF → app_state reçoit `file:j5243h8` et `state:fileindex` (201), puis la
// porte trace `zugriff_verweigert · dateien · lnHochladen` et l'écran dit
// « Keine Berechtigung … „Dateien & Postfach“ ». Le refus est juste ; le
// fichier, lui, reste au magasin, rattaché à rien.
//
// Ce banc rend le VRAI hook `useLnManagement` (aucune recopie), joue la porte
// en session QM et compte les écritures au magasin de fichiers.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const h = vi.hoisted(() => ({ gespeichert: [], vorbereitet: [], antwort: true, fragen: 0 }));
vi.mock("../../lib/frage.js", async (orig) => ({ ...(await orig()), frage: async () => { h.fragen++; return h.antwort; } }));   // REV-LN 1111 · P092-3

vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return {
    ...m,
    useQuery: () => leer,
    useQueries: ({ queries = [] } = {}) => queries.map(() => leer),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }),
  };
});
vi.mock("../../lib/files.js", async (orig) => {
  const m = await orig();
  return {
    ...m,
    prepFile: async (f) => { h.vorbereitet.push(f.name); return { name: f.name, type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjcK" }; },
    saveFile: async (id) => { h.gespeichert.push(id); return id; },
  };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { useLnManagement } = await import("../../modules/ln/hooks.js");

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a]);
const box = { key: "KW45|0", bi: 0, title: "Muster Gbf", anr: "A-0001", aktiveTage: [0, 1], zaehlendTage: [0, 1], von: "2026-11-09", bis: "2026-11-10" };

function mgmtFuer(toasts) {
  let mgmt = null;
  function Sonde() {
    mgmt = useLnManagement({ weeks: [], stammdaten: { mitarbeiter: [] } }, { tag: "KW45", blocks: [] }, 0,
      { lnState: {}, setLnState: () => {}, updateWeek: () => {}, akteur: "QM Test", toast: (t, art) => toasts.push([art, t]) });
    return null;
  }
  renderToStaticMarkup(createElement(Sonde));
  return mgmt;
}

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  h.gespeichert = []; h.vorbereitet = [];
});
afterEach(() => setVerlaufAkteur(null));

describe("PARCOURS 072 · QM · « LN selbst hochladen » ne laisse aucun fichier orphelin", () => {
  it("le QM est refusé AVEC motif — et rien n'entre au magasin de fichiers", async () => {
    setVerlaufAkteur({ name: "QM Test", drole: "qm" });
    const toasts = [];
    const mgmt = mgmtFuer(toasts);
    expect(typeof mgmt.lnSelbstHochladen).toBe("function");
    const r = await mgmt.lnSelbstHochladen(box, new File([PDF], "ln.pdf", { type: "application/pdf" }));
    expect(r, "la porte refuse").toBeNull();
    expect(toasts.some(([art, t]) => art === "err" && /Keine Berechtigung/.test(t)), "le motif est dit").toBe(true);
    // LE DÉFAUT : saveFile a déjà écrit `file:<id>` (+ state:fileindex) quand la porte refuse.
    expect(h.gespeichert, "aucun binaire au magasin pour un dépôt refusé").toEqual([]);
  });

  it("témoin : le LN-Management (lnb) dépose toujours — un fichier, une fois", async () => {
    setVerlaufAkteur({ name: "LNB Test", drole: "lnb" });
    const toasts = [];
    const mgmt = mgmtFuer(toasts);
    await mgmt.lnSelbstHochladen(box, new File([PDF], "ln.pdf", { type: "application/pdf" })).catch(() => null);
    expect(h.gespeichert.length).toBe(1);
    expect(toasts.some(([, t]) => /Keine Berechtigung/.test(t))).toBe(false);
  });

  // REV-LN 1111 · P092-3 (parcours 092) — l'écran demande avant de remplacer un LN geprüft, et le toast le dit.
  it("P092-3 : LN geprüft sur le jour → « Nein » : rien n'est écrit, aucun binaire", async () => {
    setVerlaufAkteur({ name: "LNB Test", drole: "lnb" });
    MEM["state:ln"] = { "KW45|0|0": { st: "geprueft", fileId: "f-alt", fname: "alt.pdf", pruefer: "LNM" } };
    h.antwort = false; h.fragen = 0;
    const toasts = [];
    const r = await mgmtFuer(toasts).lnSelbstHochladen(box, new File([PDF], "ln.pdf", { type: "application/pdf" }));
    expect(r).toBeNull();
    expect(h.fragen).toBe(1);
    expect(h.gespeichert).toEqual([]);
    expect(MEM["state:ln"]["KW45|0|0"].st).toBe("geprueft");
  });
  it("P092-3 : « Ja, ersetzen » → remplacé, le toast nomme la corbeille", async () => {
    setVerlaufAkteur({ name: "LNB Test", drole: "lnb" });
    MEM["state:ln"] = { "KW45|0|0": { st: "geprueft", fileId: "f-alt", fname: "alt.pdf", pruefer: "LNM" } };
    h.antwort = true; h.fragen = 0;
    const toasts = [];
    await mgmtFuer(toasts).lnSelbstHochladen(box, new File([PDF], "ln.pdf", { type: "application/pdf" })).catch(() => null);
    expect(h.fragen).toBe(1);
    expect(toasts.some(([, t]) => /Papierkorb/.test(t)), JSON.stringify(toasts)).toBe(true);
  });
});
