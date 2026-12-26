// A6 26.12.2026 — Un Nachtrag accordé quitte la liste au même instant (hier : 15 à 17 s, le temps de publier puis de relire).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { zustandSetzen, zustandStand, zustandVersion, zustandErledigt, zustandAbonnieren, _zustandZuruecksetzen } from "../../modules/zwillingZustand/zustand.js";

import { MONAT_AB_TAG } from "../../modules/zwillingNeu/kern/teilweise.js"; import { LOHN_ABSCHLUSS_AB_TAG } from "../../lib/vorschau/lohn.js";
it("der Tag, ab dem der Monat geprüft wird, ist überall derselbe", () => expect(MONAT_AB_TAG).toBe(LOHN_ABSCHLUSS_AB_TAG));
const f = (id, daten = {}) => ({ id, regel: id.split(":")[1], quelle: "kompass", titel: "x", daten });
const file = () => ({ ich: ["chefin"], fakten: [f("kompass:nachtrag_wartet:nt-alt"), f("kompass:nachtrag_wartet:nt-zwei"), f("kompass:lv_alarm:p1"),
  { ...f("vorwarnung:1:x", { quelle_fakt: "kompass:nachtrag_wartet:nt-alt" }), quelle: "vorwarnung" }] });
const ids = () => zustandStand().fakten.map((x) => x.id);
beforeEach(() => { vi.useFakeTimers({ now: new Date("2026-12-26T10:00:00Z") }); _zustandZuruecksetzen(); zustandSetzen(file()); });
afterEach(() => { _zustandZuruecksetzen(); vi.useRealTimers(); });

describe("réglé ici, parti tout de suite", () => {
  it("le fait et sa pré-alerte sortent, les autres restent, l'écran est prévenu", () => {
    const h = vi.fn(), halt = zustandAbonnieren(h), v = zustandVersion();
    zustandErledigt("nachtrag_wartet:NT-ALT"); halt();
    expect(ids()).toEqual(["kompass:nachtrag_wartet:nt-zwei", "kompass:lv_alarm:p1"]);
    expect(zustandStand().roh.map((x) => x.id)).toEqual(ids()); expect(h).toHaveBeenCalledTimes(1); expect(zustandVersion()).toBe(v + 1);
  });
  it("une relecture partie avant la publication ne le ramène pas ; après une minute, le serveur a raison", () => {
    zustandErledigt("nachtrag_wartet:nt-alt"); vi.advanceTimersByTime(20000); zustandSetzen(file()); expect(ids()).not.toContain("kompass:nachtrag_wartet:nt-alt");
    vi.advanceTimersByTime(41000); zustandSetzen(file()); expect(ids()).toContain("kompass:nachtrag_wartet:nt-alt");
  });
  it("revenu en arrière : la ligne revient à la relecture suivante", () => {
    zustandErledigt("nachtrag_wartet:nt-alt"); zustandErledigt("nachtrag_wartet:nt-alt", { offen: true }); zustandSetzen(file()); expect(ids()).toContain("kompass:nachtrag_wartet:nt-alt");
  });
  it("sans file lue, sans identifiant : rien ne casse", () => { zustandSetzen(null); zustandErledigt("nachtrag_wartet:nt-alt"); zustandErledigt(""); expect(zustandStand()).toBe(null); });
});
