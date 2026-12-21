// ============================================================
//  NUIT 21.11 · n°106 — le canal Disposition↔Disposition : l'ENVOI
//  (nachrichtenRepository.js#senden, l.100) et la RÉACTION (#reagieren, l.177)
//  ATTENDAIENT leur cloche. Une porte des cloches qui ne répond pas (hors ligne,
//  réseau mort) gelait le geste : le message était écrit, l'écran tournait.
//  Règle du train n°1 : un geste n'attend pas sa cloche.
//  Clé neuve AUS dispoteam:glocke_hintergrund_1121 (lue === true) : la cloche
//  part en tâche de fond ; AUS = la prod (le geste attend, glocke true/false).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// Chaque essai recharge ses modules (vi.resetModules) : un geste resté pendu tient la file
// sérialisée du dépôt, et il ne doit pas geler l'essai suivant.
let MEM, setDemo, sGet, setVerlaufAkteur, notificationsRepository, _resetDemo, dispoNachrichtenRepository, NACHRICHTEN_KEY, praesenzLeeren, _readFromFuerBank;
async function lade() {
  vi.resetModules();
  ({ MEM, setDemo, sGet } = await import("../../lib/storage.js"));
  ({ setVerlaufAkteur } = await import("../../lib/verlauf.js"));
  ({ notificationsRepository, _resetDemo } = await import("../../modules/notifications/repository.js"));
  ({ dispoNachrichtenRepository } = await import("../../modules/dispoteam/repository.js"));
  ({ NACHRICHTEN_KEY } = await import("../../modules/dispoteam/logic.js"));
  ({ praesenzLeeren } = await import("../../modules/dispoteam/praesenzSpeicher.js"));
  ({ _readFromFuerBank } = await import("../../data/backendFlag.js"));
}

const K = "dispoteam:glocke_hintergrund_1121";
const karte = (v) => _readFromFuerBank(v === undefined ? {} : { [K]: v });
const ANNIE = { email: "annie@josan.app", kontoId: "k-annie" };
const MEDARD = [{ email: "medard@josan.app", id: "k-medard" }];
const HAENGT = (ms = 1500) => new Promise((ok) => setTimeout(() => ok("HAENGT"), ms));

beforeEach(async () => {
  await lade();
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo(); praesenzLeeren(); karte(undefined);
  setVerlaufAkteur({ name: "Annie", rolle: "Geschäftsführung", drole: "chefin" });
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("n°106 · clé AN : le geste n'attend pas sa cloche", () => {
  it("senden : la porte des cloches ne répond jamais → la main revient, le message est écrit, la cloche est partie derrière", async () => {
    karte("an");
    const sende = vi.spyOn(notificationsRepository, "sende").mockReturnValue(new Promise(() => {}));
    const r = await Promise.race([dispoNachrichtenRepository.senden({ id: "h1", von: ANNIE, vonName: "Annie", an: MEDARD, text: "Bitte zurückrufen" }), HAENGT()]);
    expect(r).not.toBe("HAENGT");
    expect(r.nachricht.id).toBe("h1");
    expect((await sGet(NACHRICHTEN_KEY, [])).some((m) => m.id === "h1")).toBe(true);
    await vi.waitFor(() => expect(sende).toHaveBeenCalled());
  });
  it("senden : la cloche arrive quand même (porte saine)", async () => {
    karte("an");
    await dispoNachrichtenRepository.senden({ id: "h2", von: ANNIE, vonName: "Annie", an: MEDARD, text: "per Konto" });
    await vi.waitFor(async () => {
      const g = (await notificationsRepository.list({ art: "dispo", drole: "lohn", kontoId: "k-medard" })).find((n) => n.id === "dm:h2:konto:k-medard");
      expect(g).toBeTruthy();
    });
  });
  it("reagieren : la porte des cloches ne répond jamais → la réaction est posée, la main revient", async () => {
    karte("an");
    await dispoNachrichtenRepository.senden({ id: "h3", von: ANNIE, vonName: "Annie", an: MEDARD, text: "Frage" });
    vi.spyOn(notificationsRepository, "sende").mockReturnValue(new Promise(() => {}));
    const r = await Promise.race([dispoNachrichtenRepository.reagieren("h3", "👍", { email: "medard@josan.app", id: "k-medard", name: "Medard" }), HAENGT()]);
    expect(r).not.toBe("HAENGT");
    expect(r.gesetzt).toBe(true);
  });
});

describe("n°106 · témoin des cartes : tout sauf true = AUS = la prod (le geste attend sa cloche)", () => {
  for (const v of [undefined, "", "aus", "ein", true, "AN"]) {
    it(`clé = ${JSON.stringify(v)} : senden attend la cloche (porte muette → le geste ne revient pas), glocke true sinon`, async () => {
      karte(v);
      const ok = await dispoNachrichtenRepository.senden({ id: "w" + String(v), von: ANNIE, vonName: "Annie", an: MEDARD, text: "x" });
      expect(ok.glocke).toBe(true);
      vi.spyOn(notificationsRepository, "sende").mockReturnValue(new Promise(() => {}));
      const r = await Promise.race([dispoNachrichtenRepository.senden({ id: "m" + String(v), von: ANNIE, vonName: "Annie", an: MEDARD, text: "y" }), HAENGT(300)]);
      expect(r).toBe("HAENGT");
    });
  }
});
