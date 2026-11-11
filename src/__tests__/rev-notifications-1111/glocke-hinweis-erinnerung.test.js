// (repris du parcours 087, vert depuis rev-notifications) ROUGE AVANT : cloche Dispo — un Baustellen-Hinweis offre « ⏰ Erinnerung » et « ⏰ 24 h », qui ne font rien : la porte
// `erinnern` ne trouve jamais une Hinweis-Id dans state:notifv2 (repository.js:811, « une Hinweis-Id n'est jamais dans la
// copie »), écrit seulement « non lu » (déjà le cas) et inscrit pourtant au Verlauf « notification_erinnerung »
// nachher = +24 h — à verdir par la correction dans src/modules/notifications/logic.js (ligne 400).
//
// PARCOURS 087 (11.11.2026) — Material / Lager, monde de banc (PGlite, p-rolle-material, 390 × 844) : cloche ›
// Baustellen-Hinweis › « ⏰ 24 h » → la Meldung reste, badge 1, state:notifstatus {"hinweis:0_0":{"g":null}}, et
// verlauf_anhaengen « notification_erinnerung ». Doctrine de la maison (logic.js, 24.10) : « un bouton qui ne peut rien
// faire est un mensonge d'écran ».
import { describe, it, expect } from "vitest";
import { aktionenFuer, hinweiseZuNotifications } from "../../modules/notifications/logic.js";

describe("PARCOURS 087 · Baustellen-Hinweis — pas de report offert qui ne reporte rien", () => {
  it("un Hinweis non lu : « Öffnen » oui, « Erinnerung » (snooze) non", () => {
    const [n] = hinweiseZuNotifications({ "0_0": "Zufahrt über Tor 3" }, null);
    expect(n.id).toBe("hinweis:0_0");
    const arten = aktionenFuer(n, { now: new Date("2026-11-11T08:00:00Z") }).map((a) => a.kind);
    expect(arten).toContain("nav");
    expect(arten, "snooze sur un Hinweis : le report n'a lieu nulle part").not.toContain("snooze");
  });
  it("Kontrolle : une notification ordinaire non lue garde « Erinnerung »", () => {
    const n = { id: "n-1", typ: "info", prioritaet: "info", titel: "x", text: "y", gelesen_am: null, ziel: { view: "plan" } };
    expect(aktionenFuer(n, { now: new Date("2026-11-11T08:00:00Z") }).map((a) => a.kind)).toContain("snooze");
  });
});
