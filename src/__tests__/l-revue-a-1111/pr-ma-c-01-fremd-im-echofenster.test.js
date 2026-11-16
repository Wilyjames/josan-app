// PROFILS 1111 · Mitarbeiter · collisions — PR-ma-c-01 (BLOQUANT) — repris par A.l-revue-a (rouge avant, vert après).
//
// Vu dans le navigateur (scripts/profils-1111/ma-c-chat-dispo-liest.mjs) : le Mitarbeiter envoie un message à la
// Disposition ; la Dispo a le fil ouvert et le lit dans la seconde (elle écrit `rd` dans state:msgs). Le signal temps
// réel de CETTE écriture arrive chez le Mitarbeiter moins de 1,6 s après sa propre écriture : `echtzeitPlaner`
// (src/lib/echtzeitAbgleich.js:295) le prend pour son écho et le JETTE (`if (k && eigen(k)) return;`). Rien ne le
// rattrape : 30 s plus tard la base du Mitarbeiter est toujours périmée, son message suivant reçoit 409 et se perd.
//
// La règle : un signal reçu dans la fenêtre de l'écho n'est pas « rien », c'est « plus tard ». La clé doit être relue
// une fois la fenêtre passée (l'écho relu une fois de trop ne coûte qu'une lecture ; `antwortAnwenden` protège la saisie).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { echtzeitPlaner, echtzeitSammler } from "../../lib/echtzeitAbgleich.js";

const FENSTER = 1600;   // kuerzlichGeschrieben (src/lib/storage.js:664)

function aufbau() {
  const rafale = echtzeitSammler();
  const gelesen = [];
  let letzteSchreibung = -Infinity;
  const planer = echtzeitPlaner({
    rafale, zufall: () => 0,
    ausfuehren: (r) => { const n = r.nimm(); gelesen.push({ t: Date.now(), tout: !!(n && n.tout), keys: n && n.keys ? [...n.keys] : [] }); },
    eigen: () => Date.now() - letzteSchreibung < FENSTER,
  });
  return { planer, gelesen, schreibe: () => { letzteSchreibung = Date.now(); } };
}
const relu = (gelesen, key) => gelesen.some((g) => g.tout || g.keys.includes(key));

describe("PR-ma-c-01 · un changement d'un AUTRE reçu dans la fenêtre de l'écho n'est pas perdu", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-11T08:00:00Z")); });
  afterEach(() => { vi.useRealTimers(); });

  it("garde-fou : hors fenêtre, le signal est relu (vert aujourd'hui)", () => {
    const { planer, gelesen, schreibe } = aufbau();
    schreibe();
    vi.advanceTimersByTime(3000);
    planer.planifie({ key: "state:msgs", eventType: "UPDATE" });
    vi.advanceTimersByTime(5000);
    expect(relu(gelesen, "state:msgs")).toBe(true);
  });

  it("ROUGE : j'écris à t=0, mon écho arrive à +200 ms, la Dispo écrit et son signal arrive à +600 ms → la clé est relue au plus tard 10 s après", () => {
    const { planer, gelesen, schreibe } = aufbau();
    schreibe();
    vi.advanceTimersByTime(200);
    planer.planifie({ key: "state:msgs", eventType: "UPDATE" });   // mon écho
    vi.advanceTimersByTime(400);
    planer.planifie({ key: "state:msgs", eventType: "UPDATE" });   // l'écriture de la Dispo (rd) — une VRAIE écriture distante
    vi.advanceTimersByTime(10000);
    expect(relu(gelesen, "state:msgs"), "le signal de la Dispo a été jeté : la base locale reste périmée, la prochaine écriture reçoit 409").toBe(true);
  });

  it("ROUGE : même chose sans écho préalable (le signal de l'autre arrive seul dans la fenêtre)", () => {
    const { planer, gelesen, schreibe } = aufbau();
    schreibe();
    vi.advanceTimersByTime(900);
    planer.planifie({ key: "state:ln", eventType: "UPDATE" });
    vi.advanceTimersByTime(30000);
    expect(relu(gelesen, "state:ln")).toBe(true);
  });
});
