// ============================================================
//  LAUF 4 · sante-prod S2 (A.sante, T0 du 06.11.2026 21:46Z) — LES ERREURS
//  CLIENT N'ARRIVAIENT JAMAIS AU SERVEUR. `pushFehler` (diagnose/errorLog.js)
//  ne remplissait que le tampon local `diag:errors` : l'écran System-Health ne
//  voyait que l'appareil de l'admin. Elles remontent désormais au journal
//  (`logEreignis`, domaene « system », aktion « client_fehler »), NETTOYÉES
//  (uuid, e-mail, nombres longs), TRONQUÉES à 300, SANS la stack, PLAFONNÉES
//  (10 par session, une empreinte au plus une fois par 10 min), et RIEN en DEMO.
//  Décision §0 : par analogie avec Q-143 (« tâche serveur ») et la règle
//  « aucune donnée personnelle ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const aufrufe = [];
vi.mock("../../lib/verlauf.js", () => ({
  logEreignis: vi.fn(async (e) => { aufrufe.push(e); return e; }),
}));

import { setDemo } from "../../lib/storage.js";
import * as diag from "../../modules/diagnose/errorLog.js";
import { pushFehler, installFehlerCapture } from "../../modules/diagnose/errorLog.js";

//  Le versand est asynchrone (import paresseux du journal) : on attend sa file.
const fertig = async () => {
  if (typeof diag.serverVersandFertig === "function") await diag.serverVersandFertig();
  await new Promise((r) => setTimeout(r, 0));
};
const clientFehler = () => aufrufe.filter((e) => e && e.aktion === "client_fehler");

const UUID = "3f2b8c1e-9a4d-4e2f-b7c6-1d0e5a9f8b21";
const MAIL = "anna.muster@example.org";

beforeEach(() => {
  aufrufe.length = 0;
  setDemo(false);
  if (typeof diag._serverVersandZuruecksetzen === "function") diag._serverVersandZuruecksetzen();
});
afterEach(() => { vi.useRealTimers(); setDemo(false); });

describe("S2 · les erreurs client remontent au serveur, nettoyées et plafonnées", () => {
  it("(a) une erreur jetée → un appel client_fehler, sans stack, ni uuid, ni e-mail", async () => {
    //  Le vrai chemin : window « error » → capture → pushFehler.
    const lauscher = {};
    const win = { addEventListener: (t, f) => { lauscher[t] = f; }, removeEventListener: () => {} };
    const weg = installFehlerCapture(win);
    const err = new Error(`Zuweisung ${UUID} für ${MAIL} fehlt (Nr. 123456)`);
    err.stack = `Error: geheim\n    at Kasten (https://josan.app/assets/index-ABC.js:1:99999)\n    ${MAIL}`;
    lauscher.error({ message: err.message, filename: `https://josan.app/assets/index-ABC.js?token=${UUID}`, lineno: 12345, colno: 7, error: err });
    weg();
    await fertig();
    const l = clientFehler();
    expect(l.length).toBe(1);
    const e = l[0];
    expect(e.domaene).toBe("system");
    expect(Object.keys(e.details).sort()).toEqual(["kategorie", "message", "quelle"]);
    const roh = JSON.stringify(e);
    expect(roh).not.toMatch(/stack|geheim|at Kasten/i);
    expect(roh).not.toContain(UUID);
    expect(roh).not.toContain(MAIL);
    expect(roh).not.toMatch(/token=/);
    expect(roh).not.toMatch(/\d{4,}/);
    expect(e.details.message).toContain("{uuid}");
    expect(e.details.message).toContain("{email}");
    expect(e.details.kategorie).toBe("js");
  });

  it("(a') message tronqué à 300 caractères", async () => {
    pushFehler({ kategorie: "js", message: "x".repeat(2000), quelle: "q" });
    await fertig();
    const l = clientFehler();
    expect(l.length).toBe(1);
    expect(l[0].details.message.length).toBeLessThanOrEqual(300);
  });

  it("(b) 25 erreurs distinctes → 10 appels (plafond de la session)", async () => {
    for (let i = 0; i < 25; i++) pushFehler({ kategorie: "js", message: `Fehler ${String.fromCharCode(65 + i)}`, quelle: "q" });
    await fertig();
    expect(clientFehler().length).toBe(10);
  });

  it("(c) la même erreur 3 fois → 1 appel ; après 10 min, elle repart", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-06T22:00:00.000Z"));
    for (let i = 0; i < 3; i++) pushFehler({ kategorie: "promise", message: "Netz weg", quelle: "unhandledrejection" });
    await fertig();
    expect(clientFehler().length).toBe(1);
    vi.setSystemTime(new Date("2026-11-06T22:09:59.000Z"));
    pushFehler({ kategorie: "promise", message: "Netz weg", quelle: "unhandledrejection" });
    await fertig();
    expect(clientFehler().length).toBe(1);
    vi.setSystemTime(new Date("2026-11-06T22:10:01.000Z"));
    pushFehler({ kategorie: "promise", message: "Netz weg", quelle: "unhandledrejection" });
    await fertig();
    expect(clientFehler().length).toBe(2);
  });

  it("(c') l'empreinte se juge APRÈS nettoyage : deux uuid différents = la même erreur", async () => {
    pushFehler({ kategorie: "js", message: `Schicht ${UUID} fehlt`, quelle: "q" });
    pushFehler({ kategorie: "js", message: "Schicht 00000000-1111-4222-8333-444444444444 fehlt", quelle: "q" });
    await fertig();
    expect(clientFehler().length).toBe(1);
  });

  it("(d) DEMO → 0 appel", async () => {
    setDemo(true);
    for (let i = 0; i < 5; i++) pushFehler({ kategorie: "js", message: `Demo ${i}`, quelle: "q" });
    await fertig();
    expect(clientFehler().length).toBe(0);
  });

  it("le tampon local reste intact (la remontée s'ajoute, elle ne remplace rien)", async () => {
    const vorher = diag.getFehler().length;
    pushFehler({ kategorie: "js", message: "lokal bleibt", quelle: "q", stack: "Error\n at x" });
    expect(diag.getFehler().length).toBe(Math.min(vorher + 1, diag.DIAG_MAX));
    expect(diag.getFehler()[0].stack).toContain("at x");
  });
});
