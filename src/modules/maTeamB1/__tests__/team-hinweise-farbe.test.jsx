// 09.11.2026 · FIX-TEAM — ORDRE DE LE PROPRIÉTAIRE (A 00:31Z, point 7 « plus de couleur ») : dans Für dich › Hinweise, chaque avis
// prend la couleur et le pictogramme de la Stelle dont il parle (LA table partagée src/lib/abteilungIkonen.js), la cloche
// bleue ne reste que pour l'inconnu. Sonde 412 (dorian) : Schicht → Disposition, Brett, LN, Lohn, Tank → Kraftstoff.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ABTEILUNG_IKONEN } from "../../../lib/abteilungIkonen.js";
import { hinweisStelle, mitteilungsZeilen } from "../chatsZeilen.js";
import TeamFuerDich from "../TeamFuerDich.jsx";

const JETZT = new Date("2026-11-09T09:00:00");

describe("Team · Hinweise en couleur", () => {
  it("le titre décide d'abord, puis le texte ; inconnu → null", () => {
    expect(hinweisStelle({ titel: "Neue Schicht zugewiesen" })).toBe("disposition");
    expect(hinweisStelle({ titel: "Schwarzes Brett", text: "Sicherheitsunterweisung am Montag" })).toBe("brett");
    expect(hinweisStelle({ titel: "Leistungsnachweis abgelehnt" })).toBe("ln");
    expect(hinweisStelle({ titel: "Lohnabrechnung verfügbar" })).toBe("lohn");
    expect(hinweisStelle({ titel: "Tankbeleg fehlt" })).toBe("kraftstoff");
    expect(hinweisStelle({ titel: "Hinweis", text: "Dein Urlaubsantrag wurde genehmigt" })).toBe("verwaltung");
    expect(hinweisStelle({ titel: "Hallo", text: "Willkommen" })).toBeNull();
    expect(hinweisStelle(null)).toBeNull();
  });
  it("la ligne porte la couleur et le pictogramme de la table ; l'inconnu garde la cloche bleue", () => {
    const z = mitteilungsZeilen([{ id: 1, titel: "Tankbeleg fehlt", text: "x" }, { id: 2, titel: "Hallo", text: "y" }], JETZT);
    expect(z[0]).toMatchObject({ stelle: "kraftstoff", farbe: ABTEILUNG_IKONEN.kraftstoff.farbe, ikone: ABTEILUNG_IKONEN.kraftstoff.pfad, motiv: "Zapfsäule" });
    expect(z[1].stelle).toBeUndefined();
    const h = renderToStaticMarkup(<TeamFuerDich daten={{ n: 0, ts1: [], tausch: [], gruppen: [] }} hinweise={z} />);
    expect(h).toContain(`data-stelle="kraftstoff"><span class="mx-cav" data-ikone="Zapfsäule" style="--c:${ABTEILUNG_IKONEN.kraftstoff.farbe}">`);
    expect(h).toMatch(/data-anker="ma-team-b1.mitteilung"><span class="mx-cav mx-team-c-info">/);
  });
});
