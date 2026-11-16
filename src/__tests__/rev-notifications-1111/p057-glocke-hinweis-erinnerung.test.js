// (repris du parcours 057, vert depuis 15b755d165) ROUGE AVANT : la cloche offre « ⏰ Erinnerung » et « ⏰ 24 h » sur un Baustellen-Hinweis non lu ; le clic n'enregistre aucune Frist (un Hinweis n'a pas de ligne, `erinnern` ne fait que le remettre en non lu) mais écrit au Verlauf « notification_erinnerung » avec la nouvelle date — un report annoncé qui n'a pas lieu — à verdir par la correction dans src/modules/notifications/logic.js (l. 400, aktionenFuer)
// ============================================================
//  PARCOURS 057 (11.11.2026) · Lohnbuchhaltung · cloche. Vu dans l'app (monde de banc local,
//  1366×768) : cloche → « Baustellen-Hinweis · #1 — Zufahrt über Tor 3 … » avec « Öffnen »,
//  « ⏰ Erinnerung », « ⏰ 24 h » ; clic sur « 24 h » → `state:notifstatus` {g:null} et une ligne
//  de Verlauf `notification_erinnerung` (nachher = demain), aucune Frist nulle part, l'avis ne
//  bouge pas et ne reviendra pas. La copie notifv2 ne porte jamais un Hinweis (choix tenu par
//  src/__tests__/perf-0311/perf-notifv2-keine-kv-schreibung.test.js ②) : le geste ne peut rien
//  faire, donc il ne doit pas être offert (« sans handler, pas de bouton », n°302).
//  ① ROUGE aujourd'hui ; ② ③ témoins VERTS avant et après. Données ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { aktionenFuer, hinweiseZuNotifications } from "../../modules/notifications/logic.js";

const jetzt = new Date("2026-11-11T09:00:00Z");
const [hinweis] = hinweiseZuNotifications({ "0_0": "Zufahrt über Tor 3 (erfunden)." }, [{ monday: "2026-11-09T00:00:00Z", blocks: [{ titles: ["Bf Muster (erfunden)"] }] }]);
const kinds = (n) => aktionenFuer(n, { now: jetzt }).map((a) => a.kind);

describe("Parcours 057 · cloche : on n'offre pas un rappel qui ne peut pas avoir lieu", () => {
  it("① Baustellen-Hinweis non lu : « Öffnen » oui, « Erinnerung » non", () => {
    expect(hinweis.id).toMatch(/^hinweis:/);
    expect(kinds(hinweis)).toContain("nav");
    expect(kinds(hinweis)).not.toContain("snooze");
  });
  it("② témoin : un avis « wichtig » non lu garde son « Erinnerung »", () => {
    expect(kinds({ id: "e1", typ: "chat_nachricht", prioritaet: "wichtig", gelesen_am: null, ziel: { view: "msgs" } })).toContain("snooze");
  });
  it("③ témoin : un avis « info » ordinaire non lu (qui a sa ligne) garde son « Erinnerung »", () => {
    expect(kinds({ id: "x1", typ: "allgemein", prioritaet: "info", gelesen_am: null, ziel: { view: "plan" } })).toContain("snooze");
  });
});
