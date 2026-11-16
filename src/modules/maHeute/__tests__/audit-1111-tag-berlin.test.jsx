// ============================================================
//  11.11.2026 · audit maHeute (H2) — « gesendet am Mo., 02.11. » POUR UN ENVOI DU MARDI 00:30.
//  tagKurz coupait les dix premiers caractères : pour un INSTANT (« …T23:30:00.000Z », ce que
//  le Kraftstoff écrit dans gesendetAm), c'est le jour d'UTC. Entre 00:00 et 01:00 (02:00 l'été)
//  à Berlin, la ligne « Tankbeleg » et la Frist d'Unterweisung montraient la VEILLE.
//  Un jour nu (« 2026-11-10 ») se lit comme avant.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { tagKurz, teamUnterweisung, useHeuteAufgaben } from "../aufgabenQuellen.js";

describe("H2 · le jour court se lit à Berlin", () => {
  it("un instant juste après minuit (hiver, UTC+1) : le jour de Berlin", () => {
    expect(tagKurz("2026-11-02T23:30:00.000Z")).toBe("Di., 03.11.");   // avant : « Mo., 02.11. »
    expect(tagKurz("2026-11-02T22:30:00.000Z")).toBe("Mo., 02.11.");
  });
  it("l'été (UTC+2), fin de mois et fin d'année", () => {
    expect(tagKurz("2026-06-30T22:30:00Z")).toBe("Mi., 01.07.");       // avant : « Di., 30.06. »
    expect(tagKurz("2026-12-31T23:15:00+00:00")).toBe("Fr., 01.01.");
  });
  it("un jour nu, une valeur vide ou illisible : comme avant", () => {
    expect(tagKurz("2026-11-10")).toBe("Di., 10.11.");
    expect(tagKurz("")).toBe(""); expect(tagKurz(null)).toBe(""); expect(tagKurz("bald")).toBe("bald");
  });
  it("la Frist d'une Unterweisung posée à 23:59 de Berlin reste ce jour-là ; à 00:00, c'est le lendemain", () => {
    const g = (frist) => teamUnterweisung({ gruppen: [{ id: "g1", typ: "unterweisung", offen: 1, thema: "Gleisbereich", frist }] }).due;
    expect(g("2026-11-10T22:59:00Z")).toBe("bis Di., 10.11.");
    expect(g("2026-11-10T23:00:00Z")).toBe("bis Mi., 11.11.");        // avant : « bis Di., 10.11. »
  });
  it("la ligne Tankbeleg de la liste : « gesendet am » au jour de Berlin", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, enabled: false } } });
    qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []); qc.setQueryData(["ln", "state"], {});
    const me = { id: "ma-1", name: "Erika Muster" };
    const anfrage = { id: "a1", mitarbeiterId: "ma-1", status: "gesendet", betrag: 68.4, createdAt: "2026-11-01T08:00:00.000Z",
      transaktion: { id: "t1", anfrageId: "a1", betrag: 68.4, gesendetAm: "2026-11-02T23:30:00.000Z" } };
    qc.setQueryData(["kraftstoff", "uebersicht", "ma-1"], { anfragen: [anfrage], transaktionen: [anfrage.transaktion], belege: [] });
    let out = null;
    function Sonde() { out = useHeuteAufgaben({ basis: [], me, name: me.name, heute: [], jetzt: new Date("2026-11-09T11:00:00"), nurLesen: true }); return null; }
    renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(Sonde)));
    const z = out.liste.find((x) => x.id === "tankbeleg");
    expect(z && z.sub).toContain("gesendet am Di., 03.11.");            // avant : « gesendet am Mo., 02.11. »
  });
});
