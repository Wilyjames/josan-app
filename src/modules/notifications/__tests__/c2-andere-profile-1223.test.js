// C2-EINSTELLEN K1 (23.12.2026, glocke:alle_profile_1223) — les messages des autres profils du compte. Données inventées.
// La cloche montée, ses clics et ses largeurs : scripts/c2-einstellen-1223/andere-profile.mjs (vrai navigateur).
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import AndereProfile from "../components/AndereProfile.jsx";
import NotificationBell from "../components/NotificationBell.jsx";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { andereAuswahl, andereProfileVon, ANDERE_LEER } from "../andereProfile.js";

const n = (id, an, o = {}) => ({ id, an, typ: "x", prioritaet: "wichtig", titel: "T " + id, text: "", ziel: { view: "plan" }, created_at: "2026-12-20T08:00:00Z", gelesen_am: null, bestaetigt_am: null, ...o });
const WER = { art: "dispo", drole: "material", kontoId: "k1" };
afterEach(() => { schalterLeserSetzen(null); queryClient.clear(); });

describe("K1 · la sélection", () => {
  it("les autres profils du compte : connus, sans doublon ; jamais pour un Mitarbeiter", () => {
    expect(andereProfileVon(WER, ["material", "fuhrpark", "fuhrpark", "nix"])).toEqual(["fuhrpark"]);
    expect(andereProfileVon({ art: "ma", id: "m1" }, ["fuhrpark"])).toEqual([]);
    expect(andereProfileVon(WER, null)).toEqual([]);
  });
  it("non lus de ce profil seulement ; lus, personnels, déjà montrés et d'un autre profil restent dehors ; un message une fois", () => {
    const g = andereAuswahl(WER, {
      fuhrpark: [n("a", "dispo:fuhrpark"), n("b", "dispo:fuhrpark", { gelesen_am: "2026-12-21T08:00:00Z" }), n("c", "konto:k1"), n("d", "dispo"), n("e", "dispo:lohn"), n("s", "dispo:fuhrpark"), n("i", "dispo:fuhrpark", { prioritaet: "info" })],
      kraftstoff: [n("f", "dispo:kraftstoff", { prioritaet: "kritisch", gelesen_am: "2026-12-21T08:00:00Z" }), n("a", "dispo:kraftstoff")],
    }, [n("s", "dispo:fuhrpark")]);
    expect(g.map((x) => [x.profil, x.list.map((y) => y.id), x.anzahl, x.wichtig])).toEqual([["fuhrpark", ["a", "i"], 2, 1], ["kraftstoff", ["f"], 1, 1]]);
  });
  it("la diffusion que le profil actif ne reçoit pas compte chez l'autre", () => {
    expect(andereAuswahl(WER, { lohn: [n("x", "dispo", { ziel: { view: "loehne" } })] })[0].list.map((y) => y.id)).toEqual(["x"]);
  });
});

describe("K1 · l'écran", () => {
  const male = (stand) => renderToStaticMarkup(createElement(AndereProfile, { stand, onWechseln: () => {}, onOeffnen: () => {} }));
  it("rien à dire : rien ; le profil, son nombre et « Profil wechseln » ; une panne se dit", () => {
    expect(male(ANDERE_LEER)).toBe("");
    const h = male({ ...ANDERE_LEER, gruppen: andereAuswahl(WER, { fuhrpark: [n("a", "dispo:fuhrpark")] }), anzahl: 1 });
    expect(h).toContain("Fuhrpark"); expect(h).toContain("1 ungelesen · 1 wichtig"); expect(h).toContain("Profil wechseln");
    expect(male({ ...ANDERE_LEER, fehler: new Error("Netz") })).toContain("gerade nicht erreichbar");
  });
  it("clé AUS : la cloche n'interroge aucun autre profil ; clé AN : une lecture pour eux", () => {
    const abfragen = (karte) => {
      schalterLeserSetzen(() => karte); queryClient.clear();
      renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(NotificationBell, { who: WER, droles: ["material", "fuhrpark"], onAnderes: () => {} })));
      return queryClient.getQueryCache().getAll().filter((q) => q.queryKey[1] === "andere").map((q) => q.queryKey[3]);
    };
    expect(abfragen({})).toEqual([]);
    expect(abfragen({ "glocke:alle_profile_1223": "an" })).toEqual(["fuhrpark"]);
  });
});
