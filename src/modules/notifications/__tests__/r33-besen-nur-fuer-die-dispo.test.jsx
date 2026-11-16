// ============================================================
//  R33 · ETAPPE 2 — DER BESEN GEHÖRT DER DISPOSITION.
//
//  Weg: Mitarbeiter öffnet seine eigene Glocke → „🧹 Erledigte aufräumen“ →
//  `aufraeumenAusfuehren` → zweite Passe `meldungenVomTyp()` (HAUSWEIT) →
//  `zurueckziehenAlle` zieht jede Meldung an `dispo:<unbekannt>` zurück.
//  `torWache("meldungen")` schweigt ohne Dispo-Profil (drole "mitarbeiter"
//  oder keiner) — der Mitarbeiter zog FREMDE Meldungen endgültig zurück.
//  Schirm: 🧹 nur für Dispo-Profile mit Schreibrecht „meldungen“.
//  Wache: `aufraeumenAusfuehren` verweigert ohne dieses Recht.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { notifKey, notificationsRepository, _resetDemo } from "../repository.js";
import { aufraeumenAusfuehren } from "../aufraeumen.js";
import NotificationBell from "../components/NotificationBell.jsx";

const TOT = { id: "aufgabe:R33-A1:erinnerung", an: "dispo:hausmeister",
  typ: "aufgabe_erinnerung", titel: "Fremde Aufgabe", text: "x" };
const istNochDa = async () =>
  (await notificationsRepository.meldungenVomTyp()).some((n) => n.id === TOT.id);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("R33 · Wache: aufraeumenAusfuehren zieht ohne Dispo-Schreibrecht nichts zurück", () => {
  it("Mitarbeiter-Sitzung (drole \"mitarbeiter\") → verweigert, die fremde Meldung bleibt", async () => {
    await notificationsRepository.sende(TOT);
    setVerlaufAkteur({ name: "Dorian Hellmann", drole: "mitarbeiter" });
    await expect(aufraeumenAusfuehren([])).rejects.toThrow(/Keine Berechtigung/);
    expect(await istNochDa(), "ein Mitarbeiter zieht nie Fremdes zurück").toBe(true);
  });

  it("ohne Sitzung → verweigert, die fremde Meldung bleibt", async () => {
    await notificationsRepository.sende(TOT);
    setVerlaufAkteur(null);
    await expect(aufraeumenAusfuehren([])).rejects.toThrow(/Keine Berechtigung/);
    expect(await istNochDa()).toBe(true);
  });

  it("Dispo-Profil OHNE Schreibrecht „meldungen“ → verweigert", async () => {
    await notificationsRepository.sende(TOT);
    setSchreibRechteAktuell({ meldungen: ["verwaltung"] });
    setVerlaufAkteur({ name: "Lohn", drole: "lohn" });
    await expect(aufraeumenAusfuehren([])).rejects.toThrow(/Keine Berechtigung/);
    expect(await istNochDa()).toBe(true);
  });

  it("Kontrolle: Dispo-Profil MIT Schreibrecht räumt die unerreichbare Meldung auf", async () => {
    await notificationsRepository.sende(TOT);
    setVerlaufAkteur({ name: "Verwaltung", drole: "verwaltung" });
    const r = await aufraeumenAusfuehren([]);
    expect(r.unerreichbar).toBe(1);
    expect(await istNochDa()).toBe(false);
  });
});

const MELDUNG = { id: "antrag:a1", typ: "antrag", prioritaet: "wichtig",
  titel: "Antrag genehmigt", text: "", created_at: new Date().toISOString(), gelesen_am: null, bestaetigt_am: null };
function glocke(who) {
  queryClient.setQueryData(["notifications", notifKey(who)], [{ ...MELDUNG,
    an: who.art === "ma" ? "ma:" + who.id : "dispo:" + who.drole }]);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(NotificationBell, { who, toast: () => {} })));
}

describe("R33 · Schirm: 🧹 nur für Dispo-Profile mit Schreibrecht „meldungen“", () => {
  beforeEach(() => {
    vi.stubGlobal("window", { location: { href: "https://app.example/?notif=antrag:a1" } });
  });
  afterEach(() => { vi.unstubAllGlobals(); queryClient.clear(); });

  it("die eigene Glocke eines Mitarbeiters bietet KEIN 🧹", () => {
    const html = glocke({ art: "ma", id: "dorian-hellmann" });
    expect(html, "das Panel ist offen").toContain("Antrag genehmigt");
    expect(html).not.toContain("Erledigte aufräumen");
  });

  it("Dispo-Profil ohne Schreibrecht „meldungen“ bietet KEIN 🧹", () => {
    setSchreibRechteAktuell({ meldungen: ["verwaltung"] });
    const html = glocke({ art: "dispo", drole: "lohn" });
    expect(html).toContain("Antrag genehmigt");
    expect(html).not.toContain("Erledigte aufräumen");
  });

  it("Kontrolle: Dispo-Profil mit Schreibrecht bietet 🧹", () => {
    const html = glocke({ art: "dispo", drole: "verwaltung" });
    expect(html).toContain("Erledigte aufräumen");
  });
});
