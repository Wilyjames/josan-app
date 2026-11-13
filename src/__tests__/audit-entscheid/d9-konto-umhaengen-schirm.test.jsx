// ============================================================
//  D9 (04.11.2026) · DÉCISION n°9 — l'ÉCRAN « Konto umhängen »
//  (src/modules/stammdaten/KontoUmhaengen.jsx), branché à côté de Reset /
//  Löschen dans la colonne « Konto » des Stammdaten (isAdmin seul).
//   ① les fiches proposées : sans compte, jamais celle qu'on quitte ;
//   ② la confirmation NOMME l'ancienne et la nouvelle fiche ;
//   ③ le geste part avec l'état d'avant, relit la liste ; « Nein » n'envoie rien ;
//   ④ le refus du serveur (fiche déjà prise) se dit, la liste ne bouge pas ;
//   ⑤ le bouton n'existe que pour un compte Mitarbeiter ; App.jsx le branche
//      sous `isAdmin`, ligne-neutre.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import KontoUmhaengen from "../../modules/stammdaten/KontoUmhaengen.jsx";
import { umhaengZiele, umhaengFrage, kontoUmhaengenAusfuehren } from "../../modules/stammdaten/kontoUmhaengen.js";
import { quelle, appAllein } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const MA = [
  { id: "m01", name: "Alt Akte", email: "m01@x.invalid" },
  { id: "n01", name: "Neu Akte", email: "n01@x.invalid" },
  { id: "n02", name: "Besetzt Akte", email: "n02@x.invalid" },
  { id: "n04", name: "Mail Akte", email: "per-mail@x.invalid" },
  { id: "n05", name: "Bert Frei" },
];
const KONTEN = [
  { id: "u1", role: "mitarbeiter", email: "m01@x.invalid", mitarbeiter_id: "m01" },
  { id: "u2", role: "mitarbeiter", email: "n02@x.invalid", mitarbeiter_id: "n02" },
  { id: "u3", role: "mitarbeiter", email: "per-mail@x.invalid", mitarbeiter_id: null },
  { id: "d1", role: "disposition", email: "chef@x.invalid", mitarbeiter_id: null },
];

describe("D9 · ① welche Akten angeboten werden", () => {
  it("nur Akten ohne Konto, nicht die eigene, nach Namen", () => {
    expect(umhaengZiele(MA, KONTEN, "m01").map((m) => m.id)).toEqual(["n05", "n01"]);
  });
});

describe("D9 · ② die Rückfrage nennt beide Akten", () => {
  it("alt und neu, Rolle und Rechte unverändert", () => {
    const f = umhaengFrage({ konto: KONTEN[0], von: MA[0], ziel: MA[1] });
    expect(f.titel).toBe("Konto umhängen?");
    expect(f.text).toBe("m01@x.invalid: Alt Akte → Neu Akte");
    expect(f.details).toContain("Bisherige Personalakte: Alt Akte");
    expect(f.details).toContain("Neue Personalakte: Neu Akte");
    expect(f.details).toMatch(/Rolle und Rechte bleiben unverändert/);
    expect(f.gefahr).toBe(true);
  });
});

describe("D9 · ③ der Geste", () => {
  it("Ja : ruft kontoUmhaengen mit dem Vorher, liest die Liste neu, sagt es", async () => {
    const callAdmin = vi.fn(async () => ({ ok: true, verknuepft: true }));
    const frage = vi.fn(async () => true); const toast = vi.fn(); const nachher = vi.fn(async () => {});
    const ok = await kontoUmhaengenAusfuehren({ konto: KONTEN[0], von: MA[0], ziel: MA[1], callAdmin, frage, toast, nachher });
    expect(ok).toBe(true);
    expect(callAdmin).toHaveBeenCalledWith({ action: "kontoUmhaengen", userId: "u1", mitarbeiter_id: "n01",
      vorher_mitarbeiter_id: "m01", vorher_name: "Alt Akte", ziel_name: "Neu Akte" });
    expect(nachher).toHaveBeenCalledTimes(1);
    expect(toast.mock.calls[0][0]).toBe("Konto umgehängt auf Neu Akte");
  });
  it("Nein : nichts geht weg", async () => {
    const callAdmin = vi.fn();
    expect(await kontoUmhaengenAusfuehren({ konto: KONTEN[0], von: MA[0], ziel: MA[1], callAdmin, frage: async () => false })).toBe(false);
    expect(callAdmin).not.toHaveBeenCalled();
  });
  it("Akte noch nicht am Server : der Hinweis sagt es", async () => {
    const toast = vi.fn();
    await kontoUmhaengenAusfuehren({ konto: KONTEN[0], von: MA[0], ziel: MA[1], callAdmin: async () => ({ ok: true, verknuepft: false }), frage: async () => true, toast });
    expect(toast.mock.calls[0][0]).toMatch(/noch nicht angelegt/);
  });
});

describe("D9 · ④ der Server lehnt ab", () => {
  it("die Meldung des Servers erscheint, die Liste wird nicht neu gelesen", async () => {
    const toast = vi.fn(); const nachher = vi.fn();
    const ok = await kontoUmhaengenAusfuehren({ konto: KONTEN[0], von: MA[0], ziel: MA[2], frage: async () => true, toast, nachher,
      callAdmin: async () => { throw new Error("Diese Personalakte hat bereits ein Konto — erst jenes Konto lösen oder löschen."); } });
    expect(ok).toBe(false);
    expect(toast).toHaveBeenCalledWith("Diese Personalakte hat bereits ein Konto — erst jenes Konto lösen oder löschen.", "warn");
    expect(nachher).not.toHaveBeenCalled();
  });
});

describe("D9 · ⑤ wo der Knopf steht", () => {
  it("Mitarbeiter-Konto : « Umhängen » ; Dispositions-Zugang : nichts", () => {
    const html = renderToStaticMarkup(createElement(KontoUmhaengen, { konto: KONTEN[0], von: MA[0], mitarbeiter: MA, konten: KONTEN }));
    expect(html).toContain("Umhängen");
    expect(html).toContain('data-anker="stammdaten.konto-umhaengen"');
    expect(renderToStaticMarkup(createElement(KontoUmhaengen, { konto: KONTEN[3], von: null, mitarbeiter: MA, konten: KONTEN }))).toBe("");
  });
  it("App.jsx : unter isAdmin neben Löschen, Zeilenzahl unverändert", () => {
    const app = quelle();
    expect(app).toContain('{isAdmin&&a&&<KontoUmhaengen konto={a} von={m} mitarbeiter={sd.mitarbeiter} konten={konten} callAdmin={callAdmin} frage={frage}');
    expect(app).toContain('import KontoUmhaengen from "../modules/stammdaten/KontoUmhaengen.jsx";');
    expect(appAllein().split("\n").length - 1, "wc -l").toBe(22520);   // T36 : le wc mesure App.jsx seul
  });
});
