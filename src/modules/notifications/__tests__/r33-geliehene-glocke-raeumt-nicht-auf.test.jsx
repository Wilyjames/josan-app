// ============================================================
//  R33 · DIE GELIEHENE GLOCKE RÄUMT NICHT AUF.
//
//  Weg: Geschäftsführung/Master öffnet „Mitarbeiter-Ansicht" (viewAs) →
//  App.jsx montiert die Glocke des Mitarbeiters mit `quittiert={false}`
//  (roles.js#maAnsichtLesequittung, n°302). Die Glocke blendet dort
//  „Alle als gelesen" und alle Korrekturen aus — aber „🧹 Erledigte
//  aufräumen" blieb sichtbar: die Bedingung war nur `pf.fremd`, und die
//  eigene Box des Mitarbeiters ist nie „fremd". Der Klick zieht über
//  `aufraeumenAusfuehren` → `zurueckziehen` Meldungen ENDGÜLTIG zurück —
//  ein Schreibakt im Namen des Mitarbeiters aus einer reinen Leseansicht.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { notifKey } from "../repository.js";
import NotificationBell from "../components/NotificationBell.jsx";

const WHO = { art: "ma", id: "dorian-hellmann" };
const MELDUNG = { id: "antrag:a1", an: "ma:dorian-hellmann", typ: "antrag", prioritaet: "wichtig",
  titel: "Antrag genehmigt", text: "", created_at: new Date().toISOString(), gelesen_am: null, bestaetigt_am: null };

function rendere(quittiert) {
  queryClient.setQueryData(["notifications", notifKey(WHO)], [MELDUNG]);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(NotificationBell, { who: WHO, quittiert, toast: () => {} })));
}

beforeEach(() => {
  // Tieflink `?notif=` → die Glocke ist beim ersten Rendern offen (Panel sichtbar).
  vi.stubGlobal("window", { location: { href: "https://app.example/?notif=antrag:a1" } });
});
afterEach(() => { vi.unstubAllGlobals(); queryClient.clear(); });

describe("R33 · 🧹 in der geliehenen Mitarbeiter-Ansicht", () => {
  // R33 · Etappe 2 — die Kontrolle „die eigene Glocke des Mitarbeiters
  //  bietet 🧹“ schrieb das alte Verhalten fest: 🧹 zieht HAUSWEIT zurück
  //  (Meldungen an unerreichbare `dispo:<…>`-Adressen), ein Mitarbeiter darf
  //  das nie. Der Besen gehört seitdem nur Dispo-Profilen mit Schreibrecht
  //  „meldungen“ (r33-besen-nur-fuer-die-dispo.test.jsx). Die Kontrolle prüft
  //  nun: die eigene Glocke ist offen, zeigt ihre Meldung — und keinen Besen.
  it("die eigene Glocke des Mitarbeiters zeigt die Meldung, aber kein 🧹 (Kontrolle)", () => {
    const html = rendere(true);
    expect(html).toContain("Antrag genehmigt");
    expect(html).not.toContain("Erledigte aufräumen");
  });

  it("die geliehene Ansicht (quittiert=false) bietet KEIN 🧹 — sie schreibt nichts", () => {
    const html = rendere(false);
    expect(html, "das Panel ist offen und zeigt die Meldung").toContain("Antrag genehmigt");
    expect(html, "Alle-als-gelesen ist schon ausgeblendet").not.toContain("Alle als gelesen markieren");
    expect(html, "🧹 löscht endgültig — nicht aus fremden Augen").not.toContain("Erledigte aufräumen");
  });
});
