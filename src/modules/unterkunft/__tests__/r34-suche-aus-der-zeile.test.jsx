// ============================================================
//  R34 · UNTERKUNFT — « on remplissait les infos et on était redirigé vers
//  Airbnb ou Booking… pourquoi ce n'est plus possible ? » (propriétaire).
//  La ligne « UNTERKUNFT SUCHEN » de l'Übersicht montrait la tâche sans geste.
//   ① plan → « Unterkunft suchen lassen » → la ligne → Booking/Airbnb avec le
//     lieu du Kasten, l'arrivée et le départ du dossier, une personne ;
//   ② aucun nom de personne dans un lien, deux domaines seulement (30.09) ;
//   ③ lieu inconnu : la phrase, jamais un bouton qui manque en silence ;
//   ④ l'onglet Entscheidung porte le même cas (même chantier, même homme,
//     même premier jour).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { bedarfDossierVomPlan, bedarfTageImKasten, bedarfMelden } from "../planBedarf.js";
import { planFreigaben, ortDesDossiers, ORT_FEHLT_TEXT } from "../planFreigabe.js";
import { unterkunftEntscheidungRepository } from "../repository.js";
import { faelleAusPlan } from "../pruefung.js";
import { SucheAufgabenTafel } from "../components/UnterkunftSucheAufgaben.jsx";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const MONTAG = "2026-11-02";
const kasten = (addr) => ({
  titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5 ? "ECRAN-TEST" : "")),
  days: [0, 1, 2, 3, 4, 5, 6].map(() => ({ uhrzeit: "07:00-15:30" })),
  addr,
  pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5 ? { gemeldet: "Andrei Popescu", maId: "p-vt2609-m06", abgerechnet: "Andrei Popescu", abMaId: "p-vt2609-m06", funktion: "150 SA" } : {})) }],
});
const woche = (addr) => ({ tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [kasten(addr)] });

async function zeileAusDemPlan(addr, baustellenAdr = {}) {
  const w = woche(addr);
  const dossier = bedarfDossierVomPlan({ maId: "p-vt2609-m06", name: "Andrei Popescu", baustelle: "ECRAN-TEST",
    tag: "2026-11-03", akteur: "Einsatzleitung",
    ...bedarfTageImKasten({ block: w.blocks[0], monday: MONTAG, name: "Andrei Popescu", baustelle: "ECRAN-TEST" }) });
  await bedarfMelden({ repo: unterkunftEntscheidungRepository, dossier, akteur: "Einsatzleitung" });
  const entscheidungen = await unterkunftEntscheidungRepository.liste();
  const faelle = faelleAusPlan({ weeks: [w], mitarbeiter: [{ id: "p-vt2609-m06", name: "Andrei Popescu" }], baustellenAdr });
  const { aufgaben } = planFreigaben({ entscheidungen, ortVon: (e) => ortDesDossiers(e, { faelle, baustellenAdr }) });
  return { dossier, faelle, aufgaben, html: renderToStaticMarkup(<SucheAufgabenTafel aufgaben={aufgaben} />) };
}

describe("R34 · la ligne SUCHEN ouvre la recherche Booking / Airbnb", () => {
  it("① plan → ligne → liens avec le lieu du Kasten et les dates du dossier", async () => {
    const { aufgaben, html } = await zeileAusDemPlan("Hauptstraße 1, 67346 Speyer");
    expect(aufgaben).toHaveLength(1);
    const s = aufgaben[0].suche;
    expect(s.fehlt).toBeNull();
    expect(s.ziel).toBe("Hauptstraße 1, 67346 Speyer");
    expect(s.anreise).toBe("2026-11-02");
    expect(s.abreise).toBe("2026-11-06");           // 5 jours de jour = 4 nuits
    const booking = new URL(s.links.find((l) => l.key === "booking").url);
    expect(booking.searchParams.get("ss")).toBe("Hauptstraße 1, 67346 Speyer");
    expect(booking.searchParams.get("checkin")).toBe("2026-11-02");
    expect(booking.searchParams.get("checkout")).toBe("2026-11-06");
    expect(booking.searchParams.get("group_adults")).toBe("1");
    expect(html).toContain('data-anker="unterkunft.uebersicht.suche.booking"');
    expect(html).toContain('data-anker="unterkunft.uebersicht.suche.airbnb"');
    expect(html).toContain("airbnb.de/s/" + encodeURIComponent("Hauptstraße 1, 67346 Speyer"));
    expect(html).toContain('data-anker="unterkunft.uebersicht.suche.fiche"');
    expect(s.fiche).toContain("Anreise: 2026-11-02");
  });

  it("② deux domaines, aucun nom de personne dans un lien", async () => {
    const { aufgaben } = await zeileAusDemPlan("Hauptstraße 1, 67346 Speyer");
    for (const l of aufgaben[0].suche.links) {
      expect(["www.booking.com", "www.airbnb.de"]).toContain(new URL(l.url).host);
      expect(decodeURIComponent(l.url)).not.toMatch(/Andrei|Popescu|p-vt2609/);
    }
  });

  it("③ lieu inconnu : la phrase, aucun lien", async () => {
    const { aufgaben, html } = await zeileAusDemPlan("");
    expect(aufgaben[0].suche.fehlt).toBe("ort");
    expect(html).toContain(ORT_FEHLT_TEXT);
    expect(html).toContain('data-anker="unterkunft.uebersicht.suche.fehlt-ort"');
    expect(html).not.toContain("booking.com");
  });

  it("③ le carnet des Baustellen sert quand le Kasten n'a pas d'adresse", async () => {
    const { aufgaben } = await zeileAusDemPlan("", { "ECRAN-TEST": "Bahnhofstraße 1, 55232 Alzey" });
    expect(aufgaben[0].suche.ziel).toBe("Bahnhofstraße 1, 55232 Alzey");
    expect(aufgaben[0].suche.links).toHaveLength(2);
  });

  it("④ l'onglet Entscheidung porte le même cas", async () => {
    const { dossier, faelle } = await zeileAusDemPlan("Hauptstraße 1, 67346 Speyer");
    const fall = faelle.find((f) => f.baustelle === "ECRAN-TEST" && f.mitarbeiterName === "Andrei Popescu");
    expect(fall).toBeTruthy();
    expect([...fall.tage].sort()[0]).toBe(dossier.von);
  });
});
